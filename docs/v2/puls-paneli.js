/* BEOPS v2 puls-paneli.js — paneli rute #puls koji citaju izvedene ugovore (izdvojeno iz puls.js 11.12.2026).
   EU 2030 brojac (puls-tokovi.json eu2030), rizik po opstini (state/rizik-opstine.json, T3) i
   kadar „Sta BEOPS ne zna" (state/ne-zna.json, T4). Ugovore ucitava puls.js; ovde je samo crtanje.
   Bez innerHTML; nepoznato se kaze, ne pretvara u nulu. */
'use strict';
(function () {
  const STR = {
    sr: { nzUz: 'Građanski senzori (S04): vidimo deo merenja', nzUzMin: 'minuta bez ijedne tačke u poslednjem satu', nzUzCit: 'BEOPS čita izvor na', nzUzProz: 'izvor daje samo poslednjih', nzUzVid: 'najviše vidljivo', nzUzTv: 'Prazan minut je naš ritam čitanja, ne tišina grada', euK: 'EU 2030: dani iznad praga PM2.5 (granica 18)', eu: 'EU 2030: dani iznad dnevnog praga PM2.5 (granica 18 godišnje)', dana: 'dana', stanje: 'stanje na dan', do0: 'do', nzBr: 'Brojač EU 2030', nzBrPre: 'dana godine pre prvog podatka', nzBrTxt: 'dana sa podacima od', nzGran: 'Opštine sa graničnom stanicom (opština je procena)', nzNaslov: 'Šta BEOPS ne zna', nzNepoz: 'nepoznato: izvor nije dostupan', nzProg: 'Prognoza vazduha: kapija je zatvorena', nzProgOtv: 'Prognoza vazduha: kapija otvorena', nzStan: 'Opštine bez stanice (nepoznato, ne čisto)', nzVan: 'Van Beograda', nzZadr: 'zadržano', od0: 'od', op: 'Rizik po opštini: EU 2030 prag (PM2.5 / PM10 dana od 18)', opBez: 'bez stanice (nepoznato, ne čisto)', opNote: 'Nivo opštine je njena najgora stanica. Brojke su donja granica godine; toplota je zaseban podatak, ne ulazi u nivo.', plNaslov: 'Planovi: sporni rokovi izvora', plNema: 'Nema neslaganja rokova među aktivnim uvidima.', plSpor: 'Sporan rok', plGrad: 'Grad (S31)', plZavod: 'Zavod (S82)', plProv: 'provereno', plNap: 'BEOPS ne bira tačan datum; proverite kod Sekretarijata pre ranijeg roka.' },
    en: { nzUz: 'Citizen sensors (S04): we see part of the measurements', nzUzMin: 'minutes without a single point in the last hour', nzUzCit: 'BEOPS reads the source every', nzUzProz: 'the source only returns the last', nzUzVid: 'at most visible', nzUzTv: 'An empty minute is our reading rhythm, not a quiet city', euK: 'EU 2030: days above PM2.5 threshold (limit 18)', eu: 'EU 2030: days above the daily PM2.5 threshold (limit 18 a year)', dana: 'days', stanje: 'as of', do0: 'to', nzBr: 'EU 2030 counter', nzBrPre: 'days of the year before the first data', nzBrTxt: 'days with data since', nzGran: 'Municipalities with a borderline station (municipality is an estimate)', nzNaslov: 'What BEOPS does not know', nzNepoz: 'unknown: source unavailable', nzProg: 'Air forecast: gate is closed', nzProgOtv: 'Air forecast: gate open', nzStan: 'Municipalities without a station (unknown, not clean)', nzVan: 'Outside Belgrade', nzZadr: 'withheld', od0: 'since', op: 'Risk by municipality: EU 2030 limit (PM2.5 / PM10 days of 18)', opBez: 'no station (unknown, not clean)', opNote: 'A municipality is as bad as its worst station. Counts are a lower bound for the year; heat is a separate figure, not part of the level.', plNaslov: 'Plans: disputed source deadlines', plNema: 'No deadline disputes among active consultations.', plSpor: 'Disputed deadline', plGrad: 'City (S31)', plZavod: 'Institute (S82)', plProv: 'checked', plNap: 'BEOPS never picks one date; verify with the Secretariat before the earlier deadline.' },
  };
  const L = () => STR[(typeof LANG !== 'undefined' && LANG === 'en') ? 'en' : 'sr'];
  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function base36bar(n) { return Math.max(0, Math.min(1, n / 18)); }
  function fmtUtc(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/.exec(iso || ''); return m ? m[3] + '.' + m[2] + '.' + m[1] + ' ' + m[4] + ' UTC' : (iso || ''); }
  function fmtDan(d) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? m[3] + '.' + m[2] + '.' + m[1] : (d || ''); }
  function fill(eu, ro, nz, D, extra, kompakt) {
    eu.textContent = ''; eu.appendChild(el('h3', null, kompakt ? L().euK : L().eu));
    const E = D.eu2030;
    if (E) for (const s of E.stanice.slice(0, kompakt ? 5 : 10)) {
      const p = s.pm25 || [0, 0, 18], row = el('div', 'pz-eu');
      const bar2 = el('div'); bar2.style.cssText = 'background:var(--wash,#eee);border-radius:4px'; const i = el('i', p[2] === 0 ? 'o' : ''); i.style.width = (base36bar(p[1]) * 100) + '%'; bar2.appendChild(i);
      row.append(el('span', null, s.ime), bar2, el('b', null, p[1] + '/' + E.max_prekoracenja)); eu.appendChild(row);
    }
    if (E) eu.appendChild(el('p', 'sub', L().stanje + ' ' + fmtUtc(E.generisano_utc) + (kompakt ? '' : ' · ' + E.stanice_sa_brojacem + '/' + E.stanice_u_snapshotu)));
    if (E && E.pokrivenost) eu.appendChild(el('p', 'sub', L().od0 + ' ' + fmtDan(E.pokrivenost.prvi_dan) + ' · ' + E.pokrivenost.dana_sa_podacima + ' ' + L().dana + (kompakt ? ' · ' + L().do0 + ' ' + fmtDan(E.pokrivenost.poslednji_dan) : '')));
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
    if (Z && kompakt) {
      const P = Z.kapija_prognoze, S = Z.stanice, B = Z.brojac;
      if (P && !P.nepoznato) { const r = P.razlozi_zatvorenosti[0]; nz.appendChild(el('p', null, (P.otvorena ? L().nzProgOtv : L().nzProg) + (r ? ' (' + (r.kod === 'vestina' ? 'veština' : r.kod) + ' ' + String(r.izmereno).replace('.', ',') + ' / ' + r.potrebno + ')' : ''))); } else nz.appendChild(el('p', null, L().nzProg + ' — ' + L().nzNepoz));
      if (B && !B.nepoznato) nz.appendChild(el('p', null, L().nzBr + ': ' + B.dana_sa_podacima + ' / ' + B.raspon_dana + ' ' + L().nzBrTxt + ' ' + fmtDan(B.prvi_dan))); else nz.appendChild(el('p', null, L().nzBr + ' — ' + L().nzNepoz));
      if (S && !S.nepoznato) nz.appendChild(el('p', null, L().nzStan + ': ' + (S.opstine_bez_stanice.join(', ') || '—'))); else nz.appendChild(el('p', null, L().nzStan + ' — ' + L().nzNepoz));
    } else if (Z) {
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
      const U = Z.uzorkovanje;
      if (U && !U.nepoznato) {
        nz.appendChild(el('p', 'pz-nz-h', L().nzUz));
        nz.appendChild(el('p', null, U.minuta_bez_tacke + ' / ' + U.minuta_u_prozoru + ' ' + L().nzUzMin));
        nz.appendChild(el('p', 'sub', L().nzUzCit + ' ' + U.citanje_na_s / 60 + ' min' + (U.prozor_izvora_s ? ' · ' + L().nzUzProz + ' ' + U.prozor_izvora_s / 60 + ' min · ' + L().nzUzVid + ' ' + Math.round(U.najvise_vidljivo_udeo * 100) + ' %' : '') + '. ' + L().nzUzTv));
      } else if (U) nz.appendChild(el('p', 'sub', L().nzUz + ' — ' + L().nzNepoz));
    } else nz.appendChild(el('p', 'sub', L().nzNepoz));
  }
  /* Stil projektor rezima (taster P): jedan ekran 1080p, fiksni sloj preko cele strane; ostaju karta, brojac, ne-zna, EU 2030 i misli. */
  const CSS = [
  '.pz-proj{position:fixed;inset:0;width:100vw;max-width:none;height:100vh;margin:0;z-index:9999;overflow:hidden;background:#fff;color:#111;box-sizing:border-box;padding:1.2vh 1.2vw;display:flex;flex-direction:column;gap:.8vh;font-size:clamp(13px,2.1vh,30px);line-height:1.25}',
  '.pz-proj h2{margin:0;font-size:1.5em}.pz-proj>div:first-child .sub{display:none}.pz-proj>p.sub{margin:0;font-size:.8em}',
  '.pz-proj .pz-bar{margin:0}.pz-proj .pz-bar button{font-size:.8em;padding:.2em .7em;border:2px solid #111;color:#111}.pz-proj .pz-bar button[aria-pressed=true]{background:#111;color:#fff}',
  '.pz-proj .pz-bar button:nth-child(n+3):not(:nth-child(5)){display:none}.pz-proj .pz-big{font-size:2.4em}',
  '.pz-proj .pz{flex:1;min-height:0;grid-template-columns:minmax(0,1fr) clamp(420px,34vw,720px);gap:1.2vw;align-items:stretch}',
  '.pz-proj .pz-map{position:relative;min-height:0;background:#fff;border:2px solid #111}.pz-proj .pz-map canvas{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto}',
  '.pz-proj .pz-side{display:flex;flex-direction:column;gap:.9vh;min-height:0;overflow:hidden}.pz-proj .pz-side .pz-box{margin:0;border:2px solid #111;padding:.5em .7em}',
  '.pz-proj .pz-nonproj,.pz-proj .pz-chip{display:none}',
  '.pz-proj .sub,.pz-proj .pz-box p,.pz-proj .pz-box li{font-size:1em;margin:.15em 0;color:#111}.pz-proj .pz-box .sub{font-size:.85em;color:#333}.pz-proj .pz-box h3{font-size:1.15em;margin:0 0 .25em}',
  '.pz-proj .pz-eu{grid-template-columns:minmax(0,1fr) 30% 3.4em;font-size:1em;gap:.5em}.pz-proj .pz-eu span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pz-proj .pz-eu i{height:.7em}',
  '.pz-m7{font-size:2em;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}.pz-proj .pz-th{margin:.3em 0}'
  ].join('');
  function fillPlanovi(box, planovi, on) {
    box.textContent = '';
    if (!on || !planovi || !Array.isArray(planovi.planovi)) { box.hidden = true; return; }
    const sporni = planovi.planovi.filter(p => p.aktivan_uvid && (p.primedbe_do_sporno || (Array.isArray(p.neslaganja) && p.neslaganja.length)));
    box.hidden = false;
    box.appendChild(el('h3', null, L().plNaslov));
    if (!sporni.length) { box.appendChild(el('p', 'sub', L().plNema)); return; }
    for (const p of sporni) {
      const op = (p.geo && p.geo.opstina) ? ' (' + p.geo.opstina + ')' : '';
      box.appendChild(el('p', 'pz-nz-h', (p.naslov || p.plan_id) + op));
      for (const n of (p.neslaganja || [])) {
        const v = n.vrednosti || {};
        const delovi = [];
        if (v.S31) delovi.push(L().plGrad + ': ' + fmtDan(v.S31));
        if (v.S82) delovi.push(L().plZavod + ': ' + fmtDan(v.S82));
        for (const k of Object.keys(v)) if (k !== 'S31' && k !== 'S82') delovi.push(k + ': ' + fmtDan(v[k]));
        box.appendChild(el('p', null, L().plSpor + ' (' + (n.polje || '') + '): ' + delovi.join(' · ')));
      }
    }
    if (planovi.generated_at) box.appendChild(el('p', 'sub', L().plProv + ': ' + fmtUtc(planovi.generated_at) + ' · ' + L().plNap));
  }
  window.BEOPS_PULS_PANELI = { fill, fillPlanovi, STR, css: CSS, rekaIme: (n) => (typeof LANG !== 'undefined' && LANG === 'en') ? (n === 'Timiş' ? 'Tamiš' : n) : (n === 'Danube' ? 'Dunav' : n === 'Timiş' ? 'Tamiš' : n) };
})();
