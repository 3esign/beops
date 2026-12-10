/* BEOPS v2 puls-paneli.js — paneli rute #puls koji citaju izvedene ugovore (izdvojeno iz puls.js 11.12.2026).
   EU 2030 brojac (puls-tokovi.json eu2030), rizik po opstini (state/rizik-opstine.json, T3) i
   kadar „Sta BEOPS ne zna" (state/ne-zna.json, T4). Ugovore ucitava puls.js; ovde je samo crtanje.
   Bez innerHTML; nepoznato se kaze, ne pretvara u nulu. */
'use strict';
(function () {
  const STR = {
    sr: { nzUz: 'Građanski senzori (S04): vidimo deo merenja', nzUzMin: 'minuta bez ijedne tačke u poslednjem satu', nzUzCit: 'BEOPS čita izvor na', nzUzProz: 'izvor daje samo poslednjih', nzUzVid: 'najviše vidljivo', nzUzTv: 'Prazan minut je naš ritam čitanja, ne tišina grada', eu: 'EU 2030: dani iznad dnevnog praga PM2.5 (granica 18 godišnje)', dana: 'dana', nzBr: 'Brojač EU 2030', nzBrPre: 'dana godine pre prvog podatka', nzBrTxt: 'dana sa podacima od', nzGran: 'Opštine sa graničnom stanicom (opština je procena)', nzNaslov: 'Šta BEOPS ne zna', nzNepoz: 'nepoznato: izvor nije dostupan', nzProg: 'Prognoza vazduha: kapija je zatvorena', nzProgOtv: 'Prognoza vazduha: kapija otvorena', nzStan: 'Opštine bez stanice (nepoznato, ne čisto)', nzVan: 'Van Beograda', nzZadr: 'zadržano', od0: 'od', op: 'Rizik po opštini: EU 2030 prag (PM2.5 / PM10 dana od 18)', opBez: 'bez stanice (nepoznato, ne čisto)', opNote: 'Nivo opštine je njena najgora stanica. Brojke su donja granica godine; toplota je zaseban podatak, ne ulazi u nivo.' },
    en: { nzUz: 'Citizen sensors (S04): we see part of the measurements', nzUzMin: 'minutes without a single point in the last hour', nzUzCit: 'BEOPS reads the source every', nzUzProz: 'the source only returns the last', nzUzVid: 'at most visible', nzUzTv: 'An empty minute is our reading rhythm, not a quiet city', eu: 'EU 2030: days above the daily PM2.5 threshold (limit 18 a year)', dana: 'days', nzBr: 'EU 2030 counter', nzBrPre: 'days of the year before the first data', nzBrTxt: 'days with data since', nzGran: 'Municipalities with a borderline station (municipality is an estimate)', nzNaslov: 'What BEOPS does not know', nzNepoz: 'unknown: source unavailable', nzProg: 'Air forecast: gate is closed', nzProgOtv: 'Air forecast: gate open', nzStan: 'Municipalities without a station (unknown, not clean)', nzVan: 'Outside Belgrade', nzZadr: 'withheld', od0: 'since', op: 'Risk by municipality: EU 2030 limit (PM2.5 / PM10 days of 18)', opBez: 'no station (unknown, not clean)', opNote: 'A municipality is as bad as its worst station. Counts are a lower bound for the year; heat is a separate figure, not part of the level.' },
  };
  const L = () => STR[(typeof LANG !== 'undefined' && LANG === 'en') ? 'en' : 'sr'];
  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function base36bar(n) { return Math.max(0, Math.min(1, n / 18)); }
  function fill(eu, ro, nz, D, extra) {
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
      const U = Z.uzorkovanje;
      if (U && !U.nepoznato) {
        nz.appendChild(el('p', 'pz-nz-h', L().nzUz));
        nz.appendChild(el('p', null, U.minuta_bez_tacke + ' / ' + U.minuta_u_prozoru + ' ' + L().nzUzMin));
        nz.appendChild(el('p', 'sub', L().nzUzCit + ' ' + U.citanje_na_s / 60 + ' min' + (U.prozor_izvora_s ? ' · ' + L().nzUzProz + ' ' + U.prozor_izvora_s / 60 + ' min · ' + L().nzUzVid + ' ' + Math.round(U.najvise_vidljivo_udeo * 100) + ' %' : '') + '. ' + L().nzUzTv));
      } else if (U) nz.appendChild(el('p', 'sub', L().nzUz + ' — ' + L().nzNepoz));
    } else nz.appendChild(el('p', 'sub', L().nzNepoz));
  }
  window.BEOPS_PULS_PANELI = { fill, STR };
})();
