/* BEOPS v2 puls.js — „Grad misli naglas" (T2, 10.12.2026). Ruta #puls.
   Jedan stvarni prijem = jedan impuls. Čita state/puls-tokovi.json (tools/mozak_sloj.py), a po izboru
   i state/planovi.json i state/toplota_blokovi.json. Dve kazaljke: vreme merenja (disanje) i prijem
   paketa (talas). Repriza je označena REPRIZA i broji tačno onoliko impulsa koliko je merenja u prozoru;
   uživo svetli samo ono što je od poslednje provere zaista stiglo; kad dotok stane, ekran to kaže.
   Bez innerHTML; rAF se gasi kad se napusti ruta ili se kartica sakrije. */
'use strict';
(function () {
  const CONTRACT = 'state/puls-tokovi.json';
  const CACHE_KEY = 'beops-puls-tokovi';
  const REPLAY_MS = 90000;
  const POLL_MS = 30000;
  const MAX_PULSES = 2500;
  const GROUP_COLOR = { S146: '#13644d', S04: '#2b6cb0', S10: '#8a8a82' };
  const OTHER_COLOR = '#b5521f';

  let D = null, prev = null, raf = 0, poll = 0, mode = 'repriza', cleanup = null;
  let layers = { planovi: false, toplota: false }, extra = {};
  const STR = {
    sr: { title: 'Grad misli naglas', sub: 'Svaki impuls je jedno stvarno merenje koje je Beograd već objavio. Nijedno nije izmišljeno.',
      repriza: 'Repriza 24 h', uzivo: 'Uživo', planovi: 'Planovi i javni uvidi', toplota: 'Toplota blokova',
      reprizaNote: 'REPRIZA — broj impulsa po satu je stvaran; trenutak unutar sata je raspoređen. Prozor', prijem: 'nosi samo vreme prijema (prazan prsten; vreme merenja nepoznato)',
      uzivoNote: 'UŽIVO — svetli samo ono što je stiglo od poslednje provere.', impulsa: 'impulsa', od: 'od',
      stao: 'DOTOK STAO', kasni: 'dotok kasni', tece: 'dotok teče', nema: 'nema podataka', kes: 'KEŠ iz',
      sledeci: 'sledeći paket oko', tisina: 'Između paketa nema novih prijema — ekran ne glumi tok.',
      misli: 'Misli glasova', odbijena: 'odbijena', prihvacena: 'prihvaćena', vrata: 'Zatvorena vrata (dozvola nije data ili nije poznata)', disanje: 'Disanje po vremenu merenja, poslednjih 60 min',
      projektor: 'Projektor (P)', granice: 'Šta ovaj prikaz ne zna', nzKol: 'dana merenja (potrebno)', preostalo: 'preostalo', min: 'min', kraj: 'Kraj prozora', izvan: 'tokova izvan kadra', nemaMreze: 'Nema mreže — prikaz iz keša, ne uživo.', sedam: 'prihvaćeno : odbijeno, poslednjih 7 dana', reke: 'Reke', rekeVer: 'javno dobro' },
    en: { title: 'The city thinks aloud', sub: 'Every pulse is one real measurement Belgrade has already published. None is invented.',
      repriza: 'Replay 24 h', uzivo: 'Live', planovi: 'Plans and public consultations', toplota: 'Block heat',
      reprizaNote: 'REPLAY — pulses per hour are real; the moment inside the hour is distributed. Window', prijem: 'carry reception time only (hollow ring; measurement time unknown)',
      uzivoNote: 'LIVE — only what arrived since the last check lights up.', impulsa: 'pulses', od: 'of',
      stao: 'INFLOW STOPPED', kasni: 'inflow late', tece: 'inflow running', nema: 'no data', kes: 'CACHE from',
      sledeci: 'next packet in about', tisina: 'No receptions between packets — the screen does not fake a stream.',
      misli: 'Voice thoughts', odbijena: 'rejected', prihvacena: 'accepted', vrata: 'Closed doors (permission not granted or unknown)', disanje: 'Breathing by measurement time, last 60 min',
      projektor: 'Projector (P)', granice: 'What this view does not know', nzKol: 'days measured (required)', preostalo: 'left', min: 'min', kraj: 'Window end', izvan: 'streams outside the frame', nemaMreze: 'No network — cached view, not live.', sedam: 'accepted : rejected, last 7 days', reke: 'Rivers', rekeVer: 'public domain' },
  };
  const L = () => STR[(typeof LANG !== 'undefined' && LANG === 'en') ? 'en' : 'sr'];

  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function jf(p) { return (typeof jfetch === 'function') ? jfetch(p) : fetch(p, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function inRoute() { return (location.hash || '').replace('#', '') === 'puls'; }

  /* ── čiste funkcije (testirane u tools/v2/test_puls.js) ── */
  function hist(t) { if (Array.isArray(t[5])) return t[5]; const s = t[4], o = []; for (let k = 0; k < 24; k++) o.push(parseInt(s.charAt(k) || '0', 36) || 0); return o; }
  function totalImpulsa(d) { let n = 0; for (const t of d.tokovi) for (const c of hist(t)) n += c; return n; }
  /* Prozor reprize [od, do] u ms: od = najstariji sat, do = presek as_of (tekući sat je nepotpun). */
  function prozor(d) { const od = Date.parse(d.sati_kraj) - 828e5, a = Date.parse(d.as_of), pun = od + 864e5; return [od, a > od && a < pun ? a : pun]; }
  /* Repriza: f = udeo prozora; slot h pokriva svoj sat, poslednji samo do preseka; n impulsa ravnomerno uz pomak toka. */
  function reprizaDogadjaji(d) {
    const ev = [], [od, dk] = prozor(d), W = dk - od;
    for (const t of d.tokovi) {
      const h = hist(t);
      for (let s = 0; s < 24; s++) {
        const n = h[s]; if (!n) continue;
        const a = s * 36e5, len = Math.min(36e5, W - a), jit = ((t[0] * 37 + s * 101) % 97) / 97;
        for (let k = 0; k < n; k++) ev.push([(a + (k + jit) / n * len) / W, t[0]]);
      }
    }
    ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return ev;
  }
  /* Uživo: porast SVAKOG preklopljenog sata (kasne dopune se broje) + ceo novi sat. Tok = indeks samo uz isti
     tokovi_potpis; inače sid|lat|lon|redni broj (lista tokova se promenila). */
  function novoStiglo(a, b) {
    const out = [];
    if (!a || !b) return out;
    const sh = Math.round((Date.parse(b.sati_kraj) - Date.parse(a.sati_kraj)) / 36e5);
    if (!(sh >= 0)) return out;
    const isti = a.tokovi_potpis && a.tokovi_potpis === b.tokovi_potpis;
    const K = d => { const c = {}; return d.tokovi.map(t => { if (isti) return t[0]; const k = t[1] + '|' + t[2] + '|' + t[3]; c[k] = (c[k] || 0) + 1; return k + '|' + c[k]; }); };
    const ka = K(a), kb = K(b), pa = new Map(a.tokovi.map((t, j) => [ka[j], hist(t)]));
    b.tokovi.forEach((t, j) => {
      const o = pa.get(kb[j]); if (!o) return;
      const n = hist(t); let delta = 0;
      for (let s = 0; s < 24; s++) delta += s + sh < 24 ? Math.max(0, n[s] - o[s + sh]) : n[s];
      for (let k = 0; k < delta; k++) out.push(t[0]);
    });
    return out;
  }
  function formatRazlog(r) { return Array.isArray(r) ? r.filter(Boolean).join('; ') : String(r || ''); }
  function brojRazlog(r, lang) {
    const parts = Array.isArray(r) ? r : String(r || '').split(/;\s*/);
    const m = parts.map(x => /^number (\S+) belongs to (.+), not (.+)$/.exec(String(x).trim())).find(Boolean);
    return m ? (lang === 'en' ? m[0] : 'broj ' + m[1] + ' pripada ' + m[2] + ', ne ' + m[3]) : null;
  }

  function dotokStanje(d, sada) {
    if (!d) return 'nema';
    const age = (sada - Date.parse(d.generisano)) / 1000;
    if (!isFinite(age)) return 'nema';
    return age > 3600 ? 'stao' : age > 1500 ? 'kasni' : 'tece';
  }

  /* ── stilovi ── */
  let stil = false;
  function stilovi() {
    if (stil) return; stil = true;
    const s = el('style'); s.setAttribute('data-beops', 'puls');
    s.textContent = [
      '.pz{display:grid;grid-template-columns:minmax(0,2fr) minmax(260px,1fr);gap:16px;align-items:start}',
      '@media(max-width:860px){.pz{grid-template-columns:1fr}}',
      '.pz-map{position:relative;background:var(--wash,#f6f7f4);border:1px solid var(--line,#d9ddd6);border-radius:8px}',
      '.pz-map canvas{display:block;width:100%;height:auto;aspect-ratio:1.45/1}',
      '.pz-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}',
      '.pz-bar button{font:inherit;padding:6px 12px;border:1px solid var(--line,#ccc);border-radius:6px;background:var(--bg,#fff);color:var(--ink);cursor:pointer}',
      '.pz-bar button[aria-pressed=true]{background:var(--accent);color:#fff;border-color:var(--accent)}',
      '.pz-big{font-size:clamp(28px,4vw,56px);font-weight:700;line-height:1;font-variant-numeric:tabular-nums}',
      '.pz-chip{display:inline-block;padding:2px 8px;border-radius:99px;font-size:12px;margin:2px;border:1px solid var(--line,#ccc)}',
      '.pz-tece{border-color:#13644d;color:#13644d}.pz-retko,.pz-kasni{border-color:#b5521f;color:#b5521f}.pz-stao,.pz-nema{background:#b5521f;color:#fff;border-color:#b5521f}',
      '.pz-box{border:1px solid var(--line,#d9ddd6);border-radius:8px;padding:10px;margin-bottom:12px;background:var(--bg,#fff)}',
      '.pz-nz{border-left:4px solid var(--warn,#b5521f)}.pz-nz-h{font-weight:600;margin-top:8px!important}',
      '.pz-box h3{margin:0 0 6px;font-size:14px}.pz-box p,.pz-box li{font-size:13px;margin:3px 0}.pz-box ul{padding-left:16px;margin:0}',
      '.pz-th{border-left:3px solid var(--accent);padding-left:8px;margin:6px 0}.pz-th.rej{border-color:#b5521f;opacity:.8}',
      '.pz-eu{display:grid;grid-template-columns:120px 1fr 44px;gap:6px;align-items:center;font-size:12px;margin:2px 0}',
      '.pz-eu i{display:block;height:8px;background:var(--accent);border-radius:4px}.pz-eu i.o{background:#b5521f}',
      '.pz-banner{background:#b5521f;color:#fff;padding:8px 12px;border-radius:6px;margin:8px 0;font-weight:600}',
    ].join('') + ((window.BEOPS_PULS_PANELI && window.BEOPS_PULS_PANELI.css) || '');
    document.head.appendChild(s);
  }

  /* ── crtanje ── */
  /* Kadar: 8.–92. percentil + 25 % margine (jezgro grada čitljivo); tokovi izvan kadra se broje, ne kriju. */
  function projekcija(d, w, h) {
    const la = [], lo = [];
    for (const t of d.tokovi) { if (t[2] == null) continue; la.push(t[2]); lo.push(t[3]); }
    la.sort((x, y) => x - y); lo.sort((x, y) => x - y);
    const q = (arr, p) => arr[Math.min(arr.length - 1, Math.max(0, Math.round(p * (arr.length - 1))))];
    let a = q(la, 0.08), b = q(la, 0.92), c = q(lo, 0.08), e = q(lo, 0.92);
    const ma = (b - a) * 0.25 || 0.01, mc = (e - c) * 0.25 || 0.01; a -= ma; b += ma; c -= mc; e += mc;
    const k = Math.cos(((a + b) / 2) * Math.PI / 180), pad = 24;
    const sw = (e - c) * k || 1, sh = (b - a) || 1;
    const sc = Math.min((w - 2 * pad) / sw, (h - 2 * pad) / sh);
    const ox = (w - sw * sc) / 2, oy = (h - sh * sc) / 2;
    return (lat, lon) => [ox + (lon - c) * k * sc, h - oy - (lat - a) * sc];
  }
  function boja(sid) { return GROUP_COLOR[sid] || OTHER_COLOR; }

  function render(root) {
    stilovi();
    root.textContent = '';
    const T = L();
    const head = el('div'); head.appendChild(el('h2', null, T.title)); head.appendChild(el('p', 'sub', T.sub));
    root.appendChild(head);
    const banner = el('div', 'pz-banner'); banner.hidden = true; root.appendChild(banner);
    const bar = el('div', 'pz-bar');
    const bR = el('button', null, T.repriza), bU = el('button', null, T.uzivo);
    const bP = el('button', null, T.planovi), bT = el('button', null, T.toplota), bX = el('button', null, T.projektor);
    for (const b of [bR, bU, bP, bT, bX]) { b.type = 'button'; bar.appendChild(b); }
    const big = el('span', 'pz-big', '0'); const bigSub = el('span', 'sub', ''); bar.append(big, bigSub);
    root.appendChild(bar);
    const note = el('p', 'sub', ''); root.appendChild(note);
    const grid = el('div', 'pz'); root.appendChild(grid);
    const mapBox = el('div', 'pz-map'); const canvas = el('canvas'); canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', T.title); mapBox.appendChild(canvas); grid.appendChild(mapBox);
    const side = el('div', 'pz-side'); grid.appendChild(side);
    const chips = el('div', 'pz-box'); const clock = el('p', 'sub', ''); const breath = el('canvas'); breath.style.cssText = 'width:100%;height:46px';
    side.appendChild(chips);
    const bBox = el('div', 'pz-box'); bBox.appendChild(el('h3', null, T.disanje)); bBox.appendChild(breath); bBox.appendChild(clock); side.appendChild(bBox);
    const eu = el('div', 'pz-box'), ro = el('div', 'pz-box'), mi = el('div', 'pz-box'), vr = el('div', 'pz-box'), gr = el('div', 'pz-box'), nz = el('div', 'pz-box pz-nz'), plBox = el('div', 'pz-box pz-nz'); plBox.hidden = true;
    side.append(plBox, nz, eu, ro, mi, vr, gr); for (const b of [bBox, ro, vr, gr]) b.classList.add('pz-nonproj');

    const ctx = canvas.getContext('2d');
    let izvan = 0, byId = new Map(), tuS = new Set(), W = 0, H = 0, proj = null, dpr = 1, ev = [], evIdx = 0, started = 0, fired = 0, pulses = [], lastFetchOk = true, dirty = true, pj = false, tema0 = null, mapa = null, rekePut = [];
    const K = () => (pj ? 1.7 : 1);

    function fit() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth || 800; H = pj ? (canvas.clientHeight || Math.round(W / 2)) : Math.round(W / 1.45);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      proj = D ? projekcija(D, W, H) : null; dirty = true; rekeBuild();
      izvan = 0; if (proj) for (const t of D.tokovi) { if (t[2] == null) continue; const q = proj(t[2], t[3]); if (q[0] < 0 || q[0] > W || q[1] < 0 || q[1] > H) izvan++; }
    }
    function rekeBuild() {
      rekePut = []; if (!proj || !mapa) return;
      for (const f of (mapa.basemap.features || [])) {
        if (f.layer !== 'river' || !f.geometry || f.geometry.type !== 'LineString') continue;
        const p = new Path2D(); let prvi = true, lab = null;
        for (const c of f.geometry.coordinates) { const q = proj(c[1], c[0]); if (prvi) { p.moveTo(q[0], q[1]); prvi = false; } else p.lineTo(q[0], q[1]); if (!lab && q[0] > 24 && q[0] < W - 110 && q[1] > 24 && q[1] < H - 30) lab = q; }
        rekePut.push([p, f.properties.name, lab]);
      }
    }
    function fmtT(ms) { return new Date(ms).toLocaleString('sr-Latn-RS', { timeZone: 'Europe/Belgrade', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }); }
    function napomena() { const T = L(); if (mode !== 'repriza' || !D) return T.uzivoNote; const [od, dk] = prozor(D), z = D.prozor || {}; return T.reprizaNote + ' ' + fmtT(od) + ' – ' + fmtT(dk) + (z.po_prijemu ? ' · ' + z.po_prijemu + ' ' + T.prijem : ''); }

    function sideFill() {
      if (!D) return;
      chips.textContent = ''; const st = dotokStanje(D, Date.now());
      const h = el('h3', null, L()[st] || st); chips.appendChild(h);
      for (const s of D.dotok) {
        if (!s.tokova) continue;
        const c = el('span', 'pz-chip pz-' + (s.stanje === 'nema_prijema' ? 'nema' : s.stanje), s.sid + ' · ' + s.stanje);
        c.title = s.ime + (s.poslednji_rx ? ' · ' + s.poslednji_rx : ''); chips.appendChild(c);
      }
      if (window.BEOPS_PULS_PANELI) { window.BEOPS_PULS_PANELI.fill(eu, ro, nz, D, extra, pj); window.BEOPS_PULS_PANELI.fillPlanovi(plBox, extra.planovi, layers.planovi && !pj); }
      mi.textContent = ''; mi.appendChild(el('h3', null, L().misli));
      if (pj) {
        const c = extra.misli7 && extra.misli7.tok_7d && extra.misli7.tok_7d.counts;
        if (c) { mi.appendChild(el('p', 'pz-m7', c.accepted + ' : ' + c.rejected)); mi.appendChild(el('p', 'sub', L().sedam)); }
        let n = 0;
        for (const m of D.misli) {
          if (n >= 2) break; if (m.stanje !== 'rejected') continue;
          const tx = brojRazlog(m.razlog, (typeof LANG !== 'undefined' && LANG === 'en') ? 'en' : 'sr'); if (!tx) continue;
          const d = el('div', 'pz-th rej'); d.appendChild(el('b', null, (m.glas || '') + ' · ' + L().odbijena)); d.appendChild(el('p', null, tx)); mi.appendChild(d); n++;
        }
        return;
      }
      for (const m of D.misli.slice(0, 6)) {
        const rej = m.stanje === 'rejected', d = el('div', 'pz-th' + (rej ? ' rej' : ''));
        d.appendChild(el('b', null, (m.glas || '') + ' · ' + (rej ? L().odbijena : L().prihvacena)));
        d.appendChild(el('p', null, rej && m.razlog ? formatRazlog(m.razlog) : m.tekst)); mi.appendChild(d);
      }
      vr.textContent = ''; vr.appendChild(el('h3', null, L().vrata));
      const ul = el('ul'); for (const z of D.zatvorena_vrata.slice(0, 12)) ul.appendChild(el('li', null, z.sid + ' · ' + z.ime + ' · ' + z.dozvola)); vr.appendChild(ul);
      gr.textContent = ''; gr.appendChild(el('h3', null, L().granice));
      const g = el('ul'); for (const s of D.granice) g.appendChild(el('li', null, s)); gr.appendChild(g);
      if (D.izostavljeno_zbog_budzeta) gr.appendChild(el('p', 'sub', 'budžet: ' + JSON.stringify(D.izostavljeno_zbog_budzeta)));
    }

    function drawBreath(now) {
      const w = breath.clientWidth || 300, hh = 46; breath.width = w * dpr; breath.height = hh * dpr;
      const c2 = breath.getContext('2d'); c2.setTransform(dpr, 0, 0, dpr, 0, 0); c2.clearRect(0, 0, w, hh);
      if (!D) return; const a = D.minut60.S04, mx = Math.max(1, ...a), bw = w / 60;
      c2.fillStyle = boja('S04'); a.forEach((v, i) => { const bh = (v / mx) * (hh - 4); c2.fillRect(i * bw + 1, hh - bh, Math.max(1, bw - 2), bh); });
      clock.textContent = L().kraj + ': ' + D.minut60.kraj.slice(11, 16) + ' UTC · ' + a.reduce((x, y) => x + y, 0) + ' ' + L().impulsa;
    }

    function drawStatic() {
      ctx.clearRect(0, 0, W, H);
      if (!D || !proj) return;
      if (rekePut.length) {
        ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = pj ? '#4f86c6' : '#8fb4dc'; ctx.lineWidth = (pj ? 5 : 3);
        for (const r of rekePut) ctx.stroke(r[0]);
        ctx.fillStyle = pj ? '#1d4f8f' : '#3a6aa3'; ctx.font = 'italic ' + Math.round(12 * K()) + 'px sans-serif';
        for (const r of rekePut) if (r[2] && r[1]) ctx.fillText(window.BEOPS_PULS_PANELI.rekaIme(r[1]), r[2][0] + 8, r[2][1] - 8);
        const bm = mapa.basemap; ctx.fillStyle = pj ? '#333' : '#777'; ctx.font = Math.round(10 * K()) + 'px sans-serif'; ctx.textAlign = 'right';
        ctx.fillText(L().reke + ': ' + (bm.must_be_named || []).join(', ') + (bm.licence ? ' · ' + L().rekeVer : ''), W - 8, H - 8); ctx.textAlign = 'left';
      }
      for (const t of D.tokovi) { if (t[2] == null) continue; const [x, y] = proj(t[2], t[3]); ctx.globalAlpha = pj ? 0.8 : 0.35; ctx.fillStyle = boja(t[1]); ctx.beginPath(); ctx.arc(x, y, 2.2 * K(), 0, 6.3); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (izvan) { ctx.fillStyle = pj ? '#111' : '#666'; ctx.font = Math.round(11 * K()) + 'px sans-serif'; ctx.fillText('+' + izvan + ' ' + L().izvan, 10, H - 24); }
      if (layers.toplota && extra.toplota) for (const b of extra.toplota.blokovi) {
        const dv = b.day_landsat && b.day_landsat.delta_vs_kosutnjak_c; if (dv == null) continue;
        const [x, y] = proj(b.lat, b.lon); ctx.strokeStyle = '#b5521f'; ctx.fillStyle = 'rgba(181,82,31,.12)'; ctx.lineWidth = 1.5 * K();
        ctx.beginPath(); ctx.arc(x, y, (6 + Math.max(0, dv) * 2.2) * K(), 0, 6.3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = pj ? '#111' : '#52301a'; ctx.font = Math.round(11 * K()) + 'px sans-serif'; ctx.fillText('+' + dv.toFixed(1) + ' °C', x + 8, y - 8);
      }
      if (layers.planovi && extra.planovi) for (const p of extra.planovi.planovi) {
        const g = p.geo; if (!g || g.lat == null) continue; const [x, y] = proj(g.lat, g.lon), r = K();
        const sp = p.primedbe_do_sporno || (p.neslaganja && p.neslaganja.length);
        ctx.fillStyle = sp ? '#b5521f' : (p.aktivan_uvid ? '#6b2fa0' : '#9a9a9a'); ctx.beginPath(); ctx.moveTo(x, y - 7 * r); ctx.lineTo(x + 6 * r, y); ctx.lineTo(x, y + 7 * r); ctx.lineTo(x - 6 * r, y); ctx.fill();
        if (sp) { ctx.strokeStyle = '#b5521f'; ctx.lineWidth = 1.5 * r; ctx.beginPath(); ctx.arc(x, y, 10 * r, 0, 6.3); ctx.stroke(); }
      }
    }

    function spawn(i) {
      const t = byId.get(i); if (!t || t[2] == null) return;
      if (pulses.length < MAX_PULSES) pulses.push([t, performance.now()]);
    }

    function frame(now) {
      raf = 0;
      if (!inRoute() || document.hidden) return;
      const T = L();
      if (mode === 'repriza' && D) {
        const f = Math.min(1, (now - started) / REPLAY_MS);
        while (evIdx < ev.length && ev[evIdx][0] <= f) { spawn(ev[evIdx][1]); evIdx++; fired++; }
        const [od, dk] = prozor(D), virt = od + f * (dk - od);
        big.textContent = String(fired); bigSub.textContent = T.od + ' ' + ev.length + ' ' + T.impulsa + ' · ' + fmtT(virt);
        if (f >= 1 && now - started > REPLAY_MS + 4000) { started = now; evIdx = 0; fired = 0; }
      }
      drawStatic();
      const keep = [];
      for (const p of pulses) {
        const age = (now - p[1]) / 1400; if (age >= 1) continue; keep.push(p);
        const [x, y] = proj(p[0][2], p[0][3]);
        ctx.globalAlpha = 1 - age; ctx.strokeStyle = boja(p[0][1]); ctx.fillStyle = boja(p[0][1]); ctx.lineWidth = 1.5 * K();
        ctx.beginPath(); ctx.arc(x, y, (3 + age * 16) * K(), 0, 6.3); ctx.stroke();
        if (!tuS.has(p[0][0])) { ctx.beginPath(); ctx.arc(x, y, (3.2 * (1 - age) + 1.5) * K(), 0, 6.3); ctx.fill(); }
      }
      ctx.globalAlpha = 1; pulses = keep;
      if (mode === 'uzivo' && D) {
        const iv = (D.dotok.find(s => s.sid === 'S04') || {}).paket_interval_s, last = Date.parse((D.dotok.find(s => s.sid === 'S04') || {}).poslednji_rx || '');
        if (iv && isFinite(last)) { const left = Math.round((last + iv * 1000 - Date.now()) / 1000); bigSub.textContent = T.sledeci + ' ' + (left > 0 ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') : '—') + ' · ' + T.tisina; }
      }
      raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && inRoute()) raf = requestAnimationFrame(frame); }

    function setMode(m) {
      mode = m; bR.setAttribute('aria-pressed', String(m === 'repriza')); bU.setAttribute('aria-pressed', String(m === 'uzivo'));
      pulses = [];
      if (m === 'repriza' && D) { ev = reprizaDogadjaji(D); evIdx = 0; fired = 0; started = performance.now(); }
      note.textContent = napomena();
      if (m === 'uzivo' && D) { big.textContent = '0'; fired = 0; bigSub.textContent = ''; }
      kick();
    }
    function toggleLayer(k, b) {
      layers[k] = !layers[k]; b.setAttribute('aria-pressed', String(layers[k]));
      if (layers[k] && !extra[k]) jf(k === 'planovi' ? 'state/planovi.json' : 'state/toplota_blokovi.json').then(x => { extra[k] = x; sideFill(); }).catch(() => { layers[k] = false; b.setAttribute('aria-pressed', 'false'); sideFill(); });
      else sideFill();
    }
    function setProj(on) {
      pj = !!on; root.classList.toggle('pz-proj', pj); document.documentElement.style.overflow = pj ? 'hidden' : ''; bX.setAttribute('aria-pressed', String(pj));
      const html = document.documentElement;
      if (pj) { tema0 = html.dataset.theme || null; html.dataset.theme = 'light'; } else if (tema0 !== null || html.dataset.theme === 'light') { if (tema0) html.dataset.theme = tema0; else delete html.dataset.theme; tema0 = null; }
      sideFill(); fit(); drawBreath(); kick();
    }
    const onKey = (e) => { if (!inRoute() || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA') return; if (e.key === 'p' || e.key === 'P') setProj(!pj); else if (e.key === 'Escape' && pj) setProj(false); };
    window.addEventListener('keydown', onKey); bX.onclick = () => setProj(!pj); bX.setAttribute('aria-pressed', 'false');
    bR.onclick = () => setMode('repriza'); bU.onclick = () => setMode('uzivo');
    bP.onclick = () => toggleLayer('planovi', bP); bT.onclick = () => toggleLayer('toplota', bT);
    bP.setAttribute('aria-pressed', 'false'); bT.setAttribute('aria-pressed', 'false');

    function prihvati(nov, izKesa) {
      const stari = D; D = nov;
      if (stari && stari.as_of !== nov.as_of && mode === 'uzivo') for (const i of novoStiglo(stari, nov)) { fired++; spawn(i); big.textContent = String(fired); }
      const st = izKesa ? 'stao' : dotokStanje(nov, Date.now());
      banner.hidden = st !== 'stao' && !izKesa;
      banner.textContent = izKesa ? L().nemaMreze + ' ' + L().kes + ' ' + nov.generisano : L().stao + ' — ' + nov.generisano;
      byId = new Map(nov.tokovi.map(t => [t[0], t])); tuS = new Set(nov.tokovi_tu || []); note.textContent = napomena();
      if (!ev.length || !stari || stari.as_of !== nov.as_of) { ev = reprizaDogadjaji(nov); if (mode === 'repriza') { evIdx = 0; fired = 0; started = performance.now(); } }
      sideFill(); drawBreath(); fit(); kick();
    }
    function ucitaj() {
      jf(CONTRACT).then(x => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(x)); } catch (e) { /* kvota */ } lastFetchOk = true; prihvati(x, false); })
        .catch(() => { lastFetchOk = false; if (D) { banner.hidden = false; banner.textContent = L().nemaMreze; return; }
          try { const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); if (c) prihvati(c, true); else { banner.hidden = false; banner.textContent = L().nema; } } catch (e) { banner.hidden = false; banner.textContent = L().nema; } });
    }

    const onResize = () => { fit(); drawBreath(); };
    window.addEventListener('resize', onResize);
    const onVis = () => kick(); document.addEventListener('visibilitychange', onVis);
    bR.setAttribute('aria-pressed', 'true'); bU.setAttribute('aria-pressed', 'false'); note.textContent = napomena();
    fit(); ucitaj(); jf('state/rizik-opstine.json').then(x => { extra.rizik = x; sideFill(); }).catch(() => { /* panel ostaje prazan */ }); jf('state/ne-zna.json').then(x => { extra.nezna = x; sideFill(); }).catch(() => { /* kadar kaze: nepoznato */ }); jf('state/misli-7d.json').then(x => { extra.misli7 = x; sideFill(); }).catch(() => { /* bez brojke 7 dana */ }); jf('state/mapa.json').then(x => { if (!x.basemap) return; mapa = x; rekeBuild(); dirty = true; }).catch(() => { /* karta bez reka */ }); poll = setInterval(() => { if (inRoute()) ucitaj(); }, POLL_MS);
    if (cleanup) cleanup();
    cleanup = () => { if (pj) setProj(false); window.removeEventListener('keydown', onKey); cancelAnimationFrame(raf); raf = 0; clearInterval(poll); window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis); };
    window.addEventListener('hashchange', function once() { if (!inRoute()) { if (cleanup) { cleanup(); cleanup = null; } window.removeEventListener('hashchange', once); } });
    setMode('repriza');
  }

VIEWS.puls = render;   /* app.js se učitava pre ovog modula (defer redosled) */
  if (typeof window !== 'undefined') window.__PULS_T = { hist, totalImpulsa, prozor, reprizaDogadjaji, novoStiglo, dotokStanje, formatRazlog, brojRazlog };
})();
