/* BEOPS v2 · Moj kraj po naselju (27.12.2026) — izdvojen iz mojkraj.js zbog budžeta od 16 KB.
   Čita state/karte-kraja.json (tools/graf_odluka.py --javno): aktivni uvidi sa rokom za primedbe, usvojeni planovi
   iz Službenog lista sa bilansom i stranom, najbliža stanica i merna rupa. Dok je karta javno:false, ništa ne crta.
   Zavisi od mojkraj.js (KRAJ_NASELJE_KEY, krajNorm, krajSadrzaj) i app.js (STATE, el, T, fmtNum). */
'use strict';
function krajNaseljaOpstine(op) {
  const K = STATE.karteKraja;
  if (!K || K.javno !== true || !Array.isArray(K.naselja)) return [];
  return K.naselja.filter(x => krajNorm(x.o) === krajNorm(op));
}
function krajDanaDo(iso) {
  if (!iso) return null;
  const d = new Date(iso + 'T23:59:59+01:00');
  return Math.floor((d.getTime() - Date.now()) / 86400000);
}
function krajDatum(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  return m && LANG === 'sr' ? m[3] + '.' + m[2] + '.' + m[1] + '.' : (iso || '');
}
function krajTpl(s, o) { return String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined && o[k] !== null ? o[k] : '—')); }
function krajNaseljeBlok(telo, op) {
  const izbor = localStorage.getItem(KRAJ_NASELJE_KEY) || '';
  const n = krajNaseljaOpstine(op).find(x => krajNorm(x.n) === krajNorm(izbor));
  if (!n) return;
  const box = el('div', 'kraj-naselje');
  box.appendChild(el('h3', null, krajTpl(T().krajOdlukeZa, { n: n.n })));
  if (n.st) {
    if (n.st.km > 5) box.appendChild(el('p', 'razlog', krajTpl(T().krajMernaRupa, { km: fmtNum(n.st.km, 1) })));
    box.appendChild(el('p', 'meta', krajTpl(T().krajStanicaNaselja, { ime: n.st.ime, km: fmtNum(n.st.km, 1), p: n.st.pm25, d: n.st.dana })));
  }
  box.appendChild(el('h4', null, T().krajUvidi));
  const uo = ((STATE.karteKraja.opstine || {})[n.o]) || [];
  if (!n.u.length) box.appendChild(el('p', 'hint', T().krajUvidiNema + (uo.length ? ' ' + T().krajVidiOpstinu : '')));
  for (const u of n.u) krajUvidRed(box, u);
  if (uo.length) {
    box.appendChild(el('h4', null, krajTpl(T().krajUvidiOpstine, { o: n.o })));
    for (const u of uo) krajUvidRed(box, u);
  }
  box.appendChild(el('h4', null, T().krajUsvojeno));
  if (!n.a.length) box.appendChild(el('p', 'hint', T().krajUsvojenoNema));
  let dve = false;
  for (const ak of n.a) {
    const p = el('p', 'kraj-akt');
    const a = el('a', null, ak.t); a.href = ak.url; a.rel = 'noopener'; a.target = '_blank';
    p.appendChild(a);
    p.appendChild(el('span', 'meta', ' · ' + krajTpl(T().krajSlList, { l: ak.l }) + (ak.dt ? ', ' + krajDatum(ak.dt) : '')));
    if (ak.b && ak.b.length) {
      const ul = el('ul', 'kraj-bilans');
      for (const b of ak.b) {
        if (b.x.length > 1) dve = true;
        ul.appendChild(el('li', null, (T().krajVel[b.v] || b.v) + ': ' + b.x.join(' → ') + ' (' + krajTpl(T().krajStr, { s: b.s }) + ')'));
      }
      p.appendChild(ul);
    }
    box.appendChild(p);
  }
  if (dve) box.appendChild(el('p', 'hint', T().krajDveVrednosti));
  if (n.ob) box.appendChild(el('p', 'meta', krajTpl(T().krajObecanja, { n: n.ob })));
  const K = STATE.karteKraja;
  for (const g of (K.granice || [])) box.appendChild(el('p', 'hint', g));
  telo.appendChild(box);
}

// Jedan postupak: rok za primedbe iz oglasa (pr; bez njega kraj uvida), najava, neslaganje Grada i Zavoda (I-004, J01),
// javna sednica i kratki navodi iz oglasa gde i kako se učestvuje. Beops nikada ne bira jedan datum kao tačan.
function krajVremeProvere(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/.exec(iso || '');
  return m ? (LANG === 'sr' ? m[3] + '.' + m[2] + '.' + m[1] + '. ' + m[4] + ' UTC' : m[1] + '-' + m[2] + '-' + m[3] + ' ' + m[4] + ' UTC') : (iso || '');
}
function krajUvidRed(box, u) {
  const p = el('p', 'kraj-uvid');
  const a = el('a', null, u.t); a.href = u.url; a.rel = 'noopener'; a.target = '_blank';
  p.appendChild(a);
  if (u.ns && (u.ns.grad || u.ns.zavod)) {
    const g = krajDatum(u.ns.grad), z = krajDatum(u.ns.zavod);
    let rok = krajTpl(T().krajSporanRok, { g, z });
    if (u.vs === 'najava' && u.od) rok = krajTpl(T().krajPocinje, { d: krajDatum(u.od) }) + ' · ' + rok;
    p.appendChild(el('span', 'kraj-rok hitno', ' — ' + rok));
    box.appendChild(p);
    const prov = u.ns.provereno || (STATE.karteKraja && (STATE.karteKraja.izvor_planovi || STATE.karteKraja.napravljeno)) || '';
    const raz = krajTpl(T().krajNeslaganje, { g, z }) + (prov ? ' (' + krajTpl(T().krajProvereno, { t: krajVremeProvere(prov) }) + ')' : '');
    box.appendChild(el('p', 'razlog', raz));
  } else {
    const iso = u.pr || u.do;
    const dana = krajDanaDo(iso);
    let rok = iso ? krajTpl(T().krajRokDo, { d: krajDatum(iso) }) + ' · ' + (dana >= 0 ? krajTpl(T().krajJosDana, { n: dana }) : T().krajIstekao) : '';
    if (u.vs === 'najava' && u.od) rok = krajTpl(T().krajPocinje, { d: krajDatum(u.od) }) + ' · ' + rok;
    p.appendChild(el('span', dana !== null && dana >= 0 && dana <= 7 ? 'kraj-rok hitno' : 'kraj-rok', ' — ' + rok));
    box.appendChild(p);
  }
  if (u.po) box.appendChild(el('p', 'meta', krajTpl(T().krajPlanDrugeOpstine, { o: u.po })));
  if (u.sed) box.appendChild(el('p', 'meta', krajTpl(T().krajSednica, { d: krajDatum(u.sed) }) + (u.cas ? ' ' + krajTpl(T().krajCas, { c: u.cas }) : '')));
  if (u.k) {
    const d = el('details', 'kraj-kako');
    d.appendChild(el('summary', null, T().krajKako));
    for (const [k, lab] of [['g', 'krajKakoUvid'], ['i', 'krajKakoInfo'], ['p', 'krajKakoPrimedbe'], ['s', 'krajKakoSednica']]) {
      if (!u.k[k]) continue;
      const r = el('p', 'meta');
      r.appendChild(el('b', null, T()[lab] + ': '));
      r.appendChild(document.createTextNode(u.k[k]));
      d.appendChild(r);
    }
    d.appendChild(el('p', 'hint', T().krajKakoIzvor));
    box.appendChild(d);
  }
}

function krajNaseljeIzbor(koren, op) {
  const opSel = koren.querySelector('#kraj-opstina');
  const red = opSel && opSel.closest('.kraj-izbor');
  const staro = koren.querySelector('.kraj-izbor-naselje');
  if (staro) staro.remove();
  const lista = krajNaseljaOpstine(op);
  if (!red || !lista.length) return;
  const wrap = el('div', 'kraj-izbor kraj-izbor-naselje');
  const lab = el('label', null, T().krajNaselje);
  lab.htmlFor = 'kraj-naselje';
  const sel = el('select');
  sel.id = 'kraj-naselje';
  const ph = document.createElement('option');
  ph.value = '';
  ph.textContent = T().krajIzaberiNaselje;
  sel.appendChild(ph);
  for (const x of lista) {
    const o = document.createElement('option');
    o.value = x.n;
    o.textContent = x.n + (x.u.length ? ' · ' + x.u.length + ' ' + T().krajOtvoreno : '');
    sel.appendChild(o);
  }
  const izbor = localStorage.getItem(KRAJ_NASELJE_KEY) || '';
  sel.value = lista.some(x => x.n === izbor) ? izbor : '';
  sel.addEventListener('change', () => {
    if (sel.value) localStorage.setItem(KRAJ_NASELJE_KEY, sel.value);
    else localStorage.removeItem(KRAJ_NASELJE_KEY);
    const stara = koren.querySelector('.kraj-telo');
    if (stara) stara.remove();
    krajSadrzaj(koren);
  });
  wrap.appendChild(lab);
  wrap.appendChild(sel);
  red.after(wrap);
}
