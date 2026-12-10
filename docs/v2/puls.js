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
      reprizaNote: 'REPRIZA — broj impulsa po satu je stvaran; trenutak unutar sata je raspoređen.',
      uzivoNote: 'UŽIVO — svetli samo ono što je stiglo od poslednje provere.', impulsa: 'impulsa', od: 'od',
      stao: 'DOTOK STAO', kasni: 'dotok kasni', tece: 'dotok teče', nema: 'nema podataka', kes: 'KEŠ iz',
      sledeci: 'sledeći paket oko', tisina: 'Između paketa nema novih prijema — ekran ne glumi tok.',
      misli: 'Misli glasova', odbijena: 'odbijena', prihvacena: 'prihvaćena', eu: 'EU 2030: dani iznad dnevnog praga PM2.5 (granica 18 godišnje)',
      vrata: 'Zatvorena vrata (dozvola nije data ili nije poznata)', disanje: 'Disanje po vremenu merenja, poslednjih 60 min',
      projektor: 'Projektor (P)', granice: 'Šta ovaj prikaz ne zna', nzNaslov: 'Šta BEOPS ne zna', nzProg: 'Prognoza vazduha: kapija je zatvorena', nzProgOtv: 'Prognoza vazduha: kapija otvorena', nzKol: 'dana merenja (potrebno)', nzZadr: 'zadržano', nzStan: 'Opštine bez stanice (nepoznato, ne čisto)', nzVan: 'Van Beograda', nzGran: 'Opštine sa graničnom stanicom (opština je procena)', nzBr: 'Brojač EU 2030', nzBrTxt: 'dana sa podacima od', nzBrPre: 'dana godine pre prvog podatka', nzNepoz: 'nepoznato: izvor nije dostupan', op: 'Rizik po opštini: EU 2030 prag (PM2.5 / PM10 dana od 18)', opNote: 'Nivo opštine je njena najgora stanica. Brojke su donja granica godine; toplota je zaseban podatak, ne ulazi u nivo.', opBez: 'bez stanice (nepoznato, ne čisto)', od0: 'od', dana: 'dana', preostalo: 'preostalo', min: 'min', kraj: 'Kraj prozora', izvan: 'tokova izvan kadra', nemaMreze: 'Nema mreže — prikaz iz keša, ne uživo.' },
    en: { title: 'The city thinks aloud', sub: 'Every pulse is one real measurement Belgrade has already published. None is invented.',
      repriza: 'Replay 24 h', uzivo: 'Live', planovi: 'Plans and public consultations', toplota: 'Block heat',
      reprizaNote: 'REPLAY — pulses per hour are real; the moment inside the hour is distributed.',
      uzivoNote: 'LIVE — only what arrived since the last check lights up.', impulsa: 'pulses', od: 'of',
      stao: 'INFLOW STOPPED', kasni: 'inflow late', tece: 'inflow running', nema: 'no data', kes: 'CACHE from',
      sledeci: 'next packet in about', tisina: 'No receptions between packets — the screen does not fake a stream.',
      misli: 'Voice thoughts', odbijena: 'rejected', prihvacena: 'accepted', eu: 'EU 2030: days above the daily PM2.5 threshold (limit 18 a year)',
      vrata: 'Closed doors (permission not granted or unknown)', disanje: 'Breathing by measurement time, last 60 min',
      projektor: 'Projector (P)', granice: 'What this view does not know', nzNaslov: 'What BEOPS does not know', nzProg: 'Air forecast: gate is closed', nzProgOtv: 'Air forecast: gate open', nzKol: 'days measured (required)', nzZadr: 'withheld', nzStan: 'Municipalities without a station (unknown, not clean)', nzVan: 'Outside Belgrade', nzGran: 'Municipalities with a borderline station (municipality is an estimate)', nzBr: 'EU 2030 counter', nzBrTxt: 'days with data since', nzBrPre: 'days of the year before the first data', nzNepoz: 'unknown: source unavailable', op: 'Risk by municipality: EU 2030 limit (PM2.5 / PM10 days of 18)', opNote: 'A municipality is as bad as its worst station. Counts are a lower bound for the year; heat is a separate figure, not part of the level.', opBez: 'no station (unknown, not clean)', od0: 'since', dana: 'days', preostalo: 'left', min: 'min', kraj: 'Window end', izvan: 'streams outside the frame', nemaMreze: 'No network — cached view, not live.' },
  };
  const L = () => STR[(typeof LANG !== 'undefined' && LANG === 'en') ? 'en' : 'sr'];

  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function jf(p) { return (typeof jfetch === 'function') ? jfetch(p) : fetch(p, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function inRoute() { return (location.hash || '').replace('#', '') === 'puls'; }

  /* ── čiste funkcije (testirane u tools/v2/test_puls.js) ── */
  function hist(t) { if (Array.isArray(t[5])) return t[5]; const s = t[4], o = []; for (let k = 0; k < 24; k++) o.push(parseInt(s.charAt(k) || '0', 36) || 0); return o; }
  function totalImpulsa(d) { let n = 0; for (const t of d.tokovi) for (const c of hist(t)) n += c; return n; }
  /* Repriza: slot h (0 = najstariji sat) pokriva [h/24, (h+1)/24) trajanja; n impulsa ravnomerno uz pomak toka. */
  function reprizaDogadjaji(d) {
    const ev = [];
    for (const t of d.tokovi) {
      const h = hist(t);
      for (let s = 0; s < 24; s++) {
        const n = h[s]; if (!n) continue;
        const jit = ((t[0] * 37 + s * 101) % 97) / 97;
        for (let k = 0; k < n; k++) ev.push([(s + (k + jit) / n) / 24, t[0]]);
      }
    }
    ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return ev;
  }
  /* Uživo: razlika dva čitanja. Isti sat → porast poslednjeg slota; novi sat → novi slot + moguć porast prethodnog. */
  function novoStiglo(a, b) {
    const out = [];
    if (!a || !b) return out;
    const pa = new Map(a.tokovi.map(t => [t[0], hist(t)]));
    const istiSat = a.sati_kraj === b.sati_kraj;
    for (const t of b.tokovi) {
      const o = pa.get(t[0]); if (!o) continue;
      const n = hist(t);
      let delta = istiSat ? n[23] - o[23] : n[23] + Math.max(0, n[22] - o[23]);
      for (let k = 0; k < Math.max(0, delta); k++) out.push(t[0]);
    }
    return out;
  }
  function dotokStanje(d, sada) {
    if (!d) return 'nema';
    const age = (sada - Date.parse(d.generisano)) / 1000;
    if (!isFinite(age)) return 'nema';
    return age > 3600 ? 'stao' : age > 1500 ? 'kasni' : 'tece';
  }
  function base36bar(n) { return Math.max(0, Math.min(1, n / 18)); }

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
      '.pz-proj{background:#fff;color:#111;padding:8px 0}.pz-proj .pz{grid-template-columns:1fr;gap:12px}',
      '.pz-proj .pz-map{background:#fff;border:2px solid #111}.pz-proj .pz-map canvas{aspect-ratio:2/1}',
      '.pz-proj .pz-big{font-size:clamp(48px,7vw,110px)}.pz-proj .sub,.pz-proj .pz-box p,.pz-proj .pz-box li{font-size:clamp(16px,1.7vw,26px);color:#111}',
      '.pz-proj .pz-box h3{font-size:clamp(18px,2vw,30px)}.pz-proj .pz-eu{grid-template-columns:240px 1fr 80px;font-size:clamp(15px,1.6vw,24px)}.pz-proj .pz-eu i{height:16px}',
      '.pz-proj .pz-bar button{font-size:clamp(15px,1.5vw,22px);border:2px solid #111;color:#111}.pz-proj .pz-bar button[aria-pressed=true]{background:#111;color:#fff}',
      '.pz-proj .pz-chip{font-size:clamp(13px,1.3vw,20px);padding:3px 10px}.pz-proj .pz-side{align-items:start;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.pz-proj .pz-side .pz-box{margin:0;border:2px solid #111}',
      '.pz-banner{background:#b5521f;color:#fff;padding:8px 12px;border-radius:6px;margin:8px 0;font-weight:600}',
    ].join('');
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
    const eu = el('div', 'pz-box'), ro = el('div', 'pz-box'), mi = el('div', 'pz-box'), vr = el('div', 'pz-box'), gr = el('div', 'pz-box'), nz = el('div', 'pz-box pz-nz');
    side.append(nz, eu, ro, mi, vr, gr);

    const ctx = canvas.getContext('2d');
    let izvan = 0, byId = new Map(), W = 0, H = 0, proj = null, dpr = 1, ev = [], evIdx = 0, started = 0, fired = 0, pulses = [], lastFetchOk = true, dirty = true, pj = false, tema0 = null;
    const K = () => (pj ? 1.7 : 1);

    function fit() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth || 800; H = Math.round(W / (pj ? 2 : 1.45));
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      proj = D ? projekcija(D, W, H) : null; dirty = true;
      izvan = 0; if (proj) for (const t of D.tokovi) { if (t[2] == null) continue; const q = proj(t[2], t[3]); if (q[0] < 0 || q[0] > W || q[1] < 0 || q[1] > H) izvan++; }
    }
    function fmtT(ms) { return new Date(ms).toLocaleTimeString('sr-Latn-RS', { hour: '2-digit', minute: '2-digit' }); }

    function sideFill() {
      if (!D) return;
      chips.textContent = ''; const st = dotokStanje(D, Date.now());
      const h = el('h3', null, L()[st] || st); chips.appendChild(h);
      for (const s of D.dotok) {
        if (!s.tokova) continue;
        const c = el('span', 'pz-chip pz-' + (s.stanje === 'nema_prijema' ? 'nema' : s.stanje), s.sid + ' · ' + s.stanje);
        c.title = s.ime + (s.poslednji_rx ? ' · ' + s.poslednji_rx : ''); chips.appendChild(c);
      }
      eu.textContent = ''; eu.appendChild(el('h3', null, L().eu));
      const E = D.eu2030;
      if (E) for (const s of E.stanice.slice(0, 10)) {
        const p = s.pm25 || [0, 0, 18], row = el('div', 'pz-eu');
        const bar2 = el('div'); bar2.style.cssText = 'background:var(--wash,#eee);border-radius:4px'; const i = el('i', p[2] === 0 ? 'o' : ''); i.style.width = (base36bar(p[1]) * 100) + '%'; bar2.appendChild(i);
        row.append(el('span', null, s.ime), bar2, el('b', null, p[1] + '/' + E.max_prekoracenja)); eu.appendChild(row);
      }
      if (E) eu.appendChild(el('p', 'sub', E.stanice_sa_brojacem + '/' + E.stanice_u_snapshotu + ' · ' + E.generisano_utc));
      if (E && E.pokrivenost) eu.appendChild(el('p', 'sub', L().od0 + ' ' + E.pokrivenost.prvi_dan + ' · ' + E.pokrivenost.dana_sa_podacima + ' ' + L().dana));
      ro.textContent = ''; ro.appendChild(el('h3', null, L().op)); const R = extra.rizik;
      if (R) {
        for (const o of R.opstine) {
          const row = el('div', 'pz-eu'), a = o.pm25 ? o.pm25.prekoracenja : '–', b = o.pm10 ? o.pm10.prekoracenja : '–', t = o.toplota ? ' · +' + o.toplota.dan_delta_c + '°C' : '';
          const i = el('i', o.nivo === 'probijeno' || o.nivo === 'iskorisceno' ? 'o' : ''), bar3 = el('div'); bar3.style.cssText = 'background:var(--wash,#eee);border-radius:4px'; i.style.width = Math.min(100, o.najveci_udeo_praga * 100) + '%'; bar3.appendChild(i);
          row.append(el('span', null, o.opstina), bar3, el('b', null, a + '/' + b)); row.title = o.nivo + ' · ' + (o.pm25 ? o.pm25.najgora_stanica : '') + t; ro.appendChild(row);
        }
        ro.appendChild(el('p', 'sub', L().opBez + ': ' + R.bez_stanice.join(', '))); ro.appendChild(el('p', 'sub', L().opNote));
      }
      nz.textContent = ''; nz.appendChild(el('h3', null, L().nzNaslov)); const Z = extra.nezna;
      if (Z) {
        const P = Z.kapija_prognoze, S = Z.stanice, B = Z.brojac;
        if (P && !P.nepoznato) {
          nz.appendChild(el('p', 'pz-nz-h', P.otvorena ? L().nzProgOtv : L().nzProg));
          for (const r of P.razlozi_zatvorenosti) nz.appendChild(el('p', 'sub', r.kod + ': ' + r.izmereno + ' / ' + r.potrebno));
          const zd = Object.keys(P.zadrzani_polutanti); if (zd.length) nz.appendChild(el('p', 'sub', L().nzZadr + ': ' + zd.map(k => k.toUpperCase()).join(', ')));
        } else nz.appendChild(el('p', 'sub', L().nzProg + ' — ' + L().nzNepoz));
        if (S && !S.nepoznato) {
          nz.appendChild(el('p', 'pz-nz-h', L().nzStan)); nz.appendChild(el('p', null, S.opstine_bez_stanice.join(', ') || '—'));
          if (S.van_beograda.length) nz.appendChild(el('p', 'sub', L().nzVan + ': ' + S.van_beograda.join(', ')));
          if (S.opstine_sa_granicnom_stanicom.length) nz.appendChild(el('p', 'sub', L().nzGran + ': ' + S.opstine_sa_granicnom_stanicom.join(', ')));
        } else nz.appendChild(el('p', 'sub', L().nzStan + ' — ' + L().nzNepoz));
        if (B && !B.nepoznato) {
          nz.appendChild(el('p', 'pz-nz-h', L().nzBr));
          nz.appendChild(el('p', null, B.dana_sa_podacima + ' / ' + B.raspon_dana + ' ' + L().nzBrTxt + ' ' + B.prvi_dan));
          nz.appendChild(el('p', 'sub', B.dana_pre_prvog_podatka + ' ' + L().nzBrPre + ' · ' + B.tvrdnja));
        } else nz.appendChild(el('p', 'sub', L().nzBr + ' — ' + L().nzNepoz));
      } else nz.appendChild(el('p', 'sub', L().nzNepoz));
      mi.textContent = ''; mi.appendChild(el('h3', null, L().misli));
      for (const m of D.misli.slice(0, 6)) {
        const rej = m.stanje === 'rejected', d = el('div', 'pz-th' + (rej ? ' rej' : ''));
        d.appendChild(el('b', null, (m.glas || '') + ' · ' + (rej ? L().odbijena : L().prihvacena)));
        d.appendChild(el('p', null, rej && m.razlog ? m.razlog : m.tekst)); mi.appendChild(d);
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
      for (const t of D.tokovi) { if (t[2] == null) continue; const [x, y] = proj(t[2], t[3]); ctx.globalAlpha = pj ? 0.8 : 0.35; ctx.fillStyle = boja(t[1]); ctx.beginPath(); ctx.arc(x, y, 2.2 * K(), 0, 6.3); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (izvan) { ctx.fillStyle = pj ? '#111' : '#666'; ctx.font = Math.round(11 * K()) + 'px sans-serif'; ctx.fillText('+' + izvan + ' ' + L().izvan, 10, H - 8); }
      if (layers.toplota && extra.toplota) for (const b of extra.toplota.blokovi) {
        const dv = b.day_landsat && b.day_landsat.delta_vs_kosutnjak_c; if (dv == null) continue;
        const [x, y] = proj(b.lat, b.lon); ctx.strokeStyle = '#b5521f'; ctx.fillStyle = 'rgba(181,82,31,.12)'; ctx.lineWidth = 1.5 * K();
        ctx.beginPath(); ctx.arc(x, y, (6 + Math.max(0, dv) * 2.2) * K(), 0, 6.3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = pj ? '#111' : '#52301a'; ctx.font = Math.round(11 * K()) + 'px sans-serif'; ctx.fillText('+' + dv.toFixed(1) + ' °C', x + 8, y - 8);
      }
      if (layers.planovi && extra.planovi) for (const p of extra.planovi.planovi) {
        const g = p.geo; if (!g || g.lat == null) continue; const [x, y] = proj(g.lat, g.lon);
        ctx.fillStyle = p.aktivan_uvid ? '#6b2fa0' : '#9a9a9a'; const r = K(); ctx.beginPath(); ctx.moveTo(x, y - 7 * r); ctx.lineTo(x + 6 * r, y); ctx.lineTo(x, y + 7 * r); ctx.lineTo(x - 6 * r, y); ctx.fill();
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
        const virt = Date.parse(D.sati_kraj) - 23 * 3600e3 + f * 24 * 3600e3;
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
        ctx.beginPath(); ctx.arc(x, y, (3.2 * (1 - age) + 1.5) * K(), 0, 6.3); ctx.fill();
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
      note.textContent = m === 'repriza' ? L().reprizaNote : L().uzivoNote; pulses = [];
      if (m === 'repriza' && D) { ev = reprizaDogadjaji(D); evIdx = 0; fired = 0; started = performance.now(); }
      if (m === 'uzivo' && D) { big.textContent = '0'; fired = 0; bigSub.textContent = ''; }
      kick();
    }
    function toggleLayer(k, b) {
      layers[k] = !layers[k]; b.setAttribute('aria-pressed', String(layers[k]));
      if (layers[k] && !extra[k]) jf(k === 'planovi' ? 'state/planovi.json' : 'state/toplota_blokovi.json').then(x => { extra[k] = x; }).catch(() => { layers[k] = false; b.setAttribute('aria-pressed', 'false'); });
    }
    function setProj(on) {
      pj = !!on; root.classList.toggle('pz-proj', pj); bX.setAttribute('aria-pressed', String(pj));
      const html = document.documentElement;
      if (pj) { tema0 = html.dataset.theme || null; html.dataset.theme = 'light'; } else if (tema0 !== null || html.dataset.theme === 'light') { if (tema0) html.dataset.theme = tema0; else delete html.dataset.theme; tema0 = null; }
      fit(); drawBreath(); kick();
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
      byId = new Map(nov.tokovi.map(t => [t[0], t]));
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
    bR.setAttribute('aria-pressed', 'true'); bU.setAttribute('aria-pressed', 'false'); note.textContent = L().reprizaNote;
    fit(); ucitaj(); jf('state/rizik-opstine.json').then(x => { extra.rizik = x; sideFill(); }).catch(() => { /* panel ostaje prazan */ }); jf('state/ne-zna.json').then(x => { extra.nezna = x; sideFill(); }).catch(() => { /* kadar kaze: nepoznato */ }); poll = setInterval(() => { if (inRoute()) ucitaj(); }, POLL_MS);
    if (cleanup) cleanup();
    cleanup = () => { if (pj) setProj(false); window.removeEventListener('keydown', onKey); cancelAnimationFrame(raf); raf = 0; clearInterval(poll); window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis); };
    window.addEventListener('hashchange', function once() { if (!inRoute()) { if (cleanup) { cleanup(); cleanup = null; } window.removeEventListener('hashchange', once); } });
    setMode('repriza');
  }

VIEWS.puls = render;   /* app.js se učitava pre ovog modula (defer redosled) */
  if (typeof window !== 'undefined') window.__PULS_T = { hist, totalImpulsa, reprizaDogadjaji, novoStiglo, dotokStanje };
})();
