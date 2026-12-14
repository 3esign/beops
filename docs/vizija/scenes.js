// Tekstovi na platnu, izvor i interaktivni grafikon. Brojevi su sa preseka 13. 12. 2026. u 19.37 UTC.
const frames=[
['GUL26   /   Beograd   /   14. 12. 2026.', 'Arhitektonski fakultet, Beograd   /   Istraživački prototip   /   Stilizovan 3D prikaz grada',
`<h1><em>BEOPS –</em>od ponovne upotrebe <br>urbanih podataka <br>do redizajna grada</h1>
<div class="authors"><b>prof. dr Darinka Golubović Matić</b> <i>·</i> <b>doc. dr Semir Poturak</b>
<small>Univerzitet Union – Nikola Tesla &nbsp; / &nbsp; Fakultet za graditeljski menadžment</small></div>`],
['I   /   Zamisao','Državne stanice za vazduh  /  građanski senzori  /  vreme  /  reke  /  saobraćaj  /  službe  /  vesti  /  zdravlje',
`<div class="inline"><strong>34</strong>javna izvora podataka <br>u osam oblasti</div>
<div>Da li grad koji meri sebe <br>istovremeno i razume sebe?
<small class="cool">Adaptivna ponovna upotreba, preneta sa objekata na informacionu infrastrukturu grada. Bez dodatnih senzora.</small></div>
<div class="flow"><b>Postojeći podaci</b><em>›</em><b>Povezivanje</b><em>›</em><b>Analiza</b><em>›</em><b>Provera</b><em>›</em><b class="cool">Nova vrednost</b></div>`],
['I   /   Zamisao','BEOPS  /  Stanje uz stepenice je opisna ocena autora na preseku 13. 12. 2026, obrazložena na prikazima 04–16. U radu od 5. 9. 2026.',
`<div class="muted">Radna analogija: sistem koji podatke o gradu prima, povezuje, tumači <br>i kritički preispituje. Ne upravlja gradom i ne donosi odluke.</div>
<ol class="steps"><li><b>Čula</b><i>radi</i></li><li><b>Grad kao podatak</b><i>radi</i></li><li><b>Slika grada</b><i>radi</i></li><li><b>Čitanje celog grada</b><i class="part">delimično</i></li><li><b>Uočavanje i pretpostavka</b><i>radi pod pravilima</i></li><li><b>Povezanosti</b><i class="part">rana faza</i></li><li><b>Predviđanje</b><i class="part">rana faza</i></li><li><b>Lakši život</b><i class="part">prvi korak</i></li><li><b>Raste i uči</b><i class="no">nije pokazano</i></li></ol>`],
['I   /   Zamisao','Hangdžou i Toronto prema objavljenim izvorima.  /  S. Mattern, „A City Is Not a Computer“, Places Journal, 2017.',
`<div class="cases"><div><b>Hangdžou &nbsp;/&nbsp; 2016.</b>City Brain: grad i kompanija Alibaba upravljaju saobraćajem.</div><div><b>Toronto &nbsp;/&nbsp; 2020.</b>Sidewalk Labs otkazan posle spora o privatnosti i podacima.</div><div class="cool"><b>Š. Matern &nbsp;/&nbsp; 2017.</b>„Grad nije računar.“</div></div>
<div>Ko čita grad, na osnovu kojih podataka <br>i po kojim pravilima?<small class="cool">BEOPS je opservatorijum, a ne kontrolna soba.</small></div>`],
['II   /   Kako mozak čita grad','BEOPS  /  poređenje sa stanicama SEPA do 1 km, sedam dana po satima, 159 uparenih sati. Preliminarna provera pouzdanosti.',
`<div class="inline"><strong>34</strong>javna izvora podataka su čula. <br>Nijedan novi senzor.</div>
<div class="inline"><strong class="hot mid">−143,51 °C</strong>prijavljuje jedan građanski senzor <br>od 1. decembra. Čula se mogu varati.</div>
<div>Građanski senzori prema državnoj referentnoj stanici, PM2,5: <br>jedan tip pokazuje <em>59 %</em> (5 parova), a drugi <em>102 %</em> (2 para).</div>`],
['II   /   Kako mozak čita grad','BEOPS  /  istaknuto, presek 13. 12. 2026. Težine pet pitanja: 15, 25, 25, 20 i 15 %. Kvalitet izbora nije nezavisno ocenjen.',
`<div class="muted">Šta je u gradu sada najvažnije? Slika grada se dopunjuje <br>na svakih 30 minuta, a o izboru odlučuje pet pitanja.</div>
<ol class="five"><li>Koliko je <br>pouzdano?</li><li>Koliko je <br>sveže?</li><li>Koliko odstupa od <br>uobičajenog za taj sat?</li><li>Koliko je važno <br>za odluku?</li><li>Na koliko ljudi <br>se odnosi?</li></ol>
<div>13. 12. uveče: PM10 od <em>181 µg/m³</em> na jednom građanskom senzoru je na vrhu. <br>PM2,5 od 16 µg/m³ na Vračaru je ispod proseka za taj sat: niska ocena na trećem pitanju.</div>`],
['II   /   Kako mozak čita grad','BEOPS  /  ne-zna i rizik-opstine. Pripadnost opštini je procenjena. Teme prema javnom spisku ISO 37120, analiza od 9. 9. 2026.',
`<div class="inline"><strong class="hot mid">4 od 17</strong>beogradskih opština nema nijednu <br>državnu referentnu stanicu za vazduh</div>
<div class="places">Barajevo &nbsp; / &nbsp; Lazarevac &nbsp; / &nbsp; Mladenovac &nbsp; / &nbsp; Sopot</div>
<div class="inline"><strong class="mid">1 od 19</strong>tema standarda ISO 37120 može da se prati u realnom <br>vremenu iz izvora obrađenih u BEOPS-u</div>
<div class="muted">Prazno mesto na karti ne znači čist vazduh.</div>`],
['II   /   Kako mozak čita grad','BEOPS  /  misli-7d. Od 6. do 13. 12. 2026, 363 rečenice, po 121 na ulogu; 67 odbijenih napisalo je Sumnjalo. Pravila izvršava program, a ne drugi model.',
`<div class="voices short"><div><b>Posmatrač</b>kaže šta vidi u podacima.</div><div><b>Povezivač</b>predlaže šta bi moglo biti povezano.</div><div class="cool"><b>Sumnjalo</b>traži drugo objašnjenje za isto.</div></div>
<div>Svaku rečenicu proverava program sa unapred napisanim pravilima: <br>propušteno <em>198</em>, odbijeno <em class="hot">165</em>. Propušteno ne znači tačno.</div>`],
['III   /   Primer: Belvil i Blok 33','BEOPS  /  Landsat 8 i 9, jun–avgust 2024–2026. Svaki stub je jedan prelet: prosek temperature površine u kvadratu 400 × 400 m nad Belvilom minus isto nad Blokom 33, iz istog snimka. Vedrih preleta je 43 od 52.',
`<div class="avg"><strong>+3,72 °C</strong>prosečna razlika</div><div>U sva 43 vedra preleta površina Belvila bila je toplija, za 2,06 do 5,97 °C.</div>
<div id="plot"></div><div id="readout" role="status"></div>`],
['III   /   Primer: Belvil i Blok 33','BEOPS  /  NDVI: normalizovani vegetacijski indeks, spektralni pokazatelj, ne procenat zelenih površina. Košutnjak: 41 prelet, NDVI 0,706.',
`<div><div class="muted">Vegetacijski indeks NDVI</div><div class="pair"><div><strong class="hot mid">0,25</strong>Belvil</div><div><strong class="mid">0,48</strong>Blok 33</div></div></div>
<div>Košutnjak, hladna referenca: površina je u proseku <br>hladnija od površine Belvila za <em>9,14 °C</em>.</div>`],
['III   /   Primer: Belvil i Blok 33','Različite rezolucije i datumi. Dan 43 i 41 par. Noć 33 i 31 par, uz jednaku težinu proseka za Terra i Aqua.',
`<div class="muted">Za koliko je površina Belvila u proseku toplija.</div>
<table><thead><tr><th>Poređenje</th><th>Dan &nbsp; / &nbsp; Landsat</th><th>Noć &nbsp; / &nbsp; MODIS</th></tr></thead>
<tbody><tr><td>Blok 33</td><td>+3,72 °C</td><td>+0,21 °C</td></tr><tr><td>Košutnjak</td><td>+9,14 °C</td><td>+1,01 °C</td></tr></tbody></table>
<div>Urbana morfologija, materijalizacija ili vegetacija? <br>Pitanje koje ostaje jeste urbanističko.</div>`],
['IV   /   Dokle smo stigli','BEOPS  /  rizik-opstine i pravilnosti. 9. 9.–13. 12. 2026, 75 dana sa podacima. Granična vrednost: Direktiva (EU) 2024/2881, od 2030.',
`<div class="inline"><strong class="hot mid">9 od 13</strong>opština sa referentnom stanicom već ima više od 18 dana <br>iznad granične vrednosti PM2,5 koju EU uvodi od 2030.</div>
<div class="inline"><strong class="mid">3 od 60</strong>zabeleženih pravilnosti se ponavlja. <br>Nijedna nema utvrđen uzrok.</div>
<div>Leštane: najviše prekoračenja, 32 dana, i najčešće zabeležena pravilnost. <br>Oba postupka koriste iste podatke; to nije nezavisna potvrda.</div>`],
['IV   /   Dokle smo stigli','BEOPS  /  ocenjene prognoze do 13. 12. 2026. Brierova ocena 0,190 prema 0,187 za konstantnu verovatnoću. Poređenje je retrospektivno.',
`<div class="duo"><div><strong class="mid">601 od 800</strong>ocenjenih prognoza označeno je <br>kao tačno. To je približno 75 %.</div><div><strong class="hot mid">−0,017</strong>pokazatelj uspešnosti prema konstantnoj <br>verovatnoći. Ispod nule: bez prednosti.</div></div>
<div class="ruled">Prognoza čestica u vazduhu za naredni dan se ne objavljuje.<small>Manje je uspešna od pretpostavke „sutra kao danas“: −0,32 u 16 dana.</small></div>`],
['IV   /   Dokle smo stigli','BEOPS  /  zapis merenja, brojano 13. 12. 2026: građanski senzori 2.858.410, državne stanice 985.026, ukupno 4.226.702. Pravilo čuvanja doneto 11. 9. 2026.',
`<div class="inline"><strong>4,2 mil.</strong>zapisa za sto dana, <br>na jednom stonom računaru</div>
<div class="inline"><strong class="hot mid">91 %</strong><div>zapisa dolazi iz dve merne mreže: <br>građanski senzori 68 %, državne stanice 23 %.<small>Broj zapisa govori koliko često izvor javlja, <br>a ne koliki deo grada pokriva.</small></div></div>
<div class="muted">Merenja se čuvaju trajno. Sirovi zapisi vesti 90 dana. <br>Tekstovi članaka se ne prikupljaju.</div>`],
['IV   /   Dokle smo stigli','BEOPS  /  registar izvora, knjiga dozvola (1.735 zapisa za 202 izvora, brojano 14. 12. 2026) i pravni okvir. Kod MIT, dokumenti i registri CC BY 4.0; preuzeti podaci zadržavaju licencu izvora.',
`<div class="quad"><div><b>Pravila od prvog dana</b>Pravni okvir je napisan 5. 9. 2026. Knjiga dozvola ima više od 1.700 zapisa.</div><div><b>Poštovanje izvora</b>Od 229 izvora u registru, 15 ne dozvoljava automatsko čitanje. Njih ne čitamo.</div><div><b>Sve ostaje zapisano</b>Odbijene rečenice sa razlogom, spisak onoga što sistem ne zna i oznaka na sadržaju veštačke inteligencije.</div><div><b>Otvoreno i javno</b>Rezultati, registar izvora, pravni okvir i kod objave. Svako može da ih otvori, preuzme i proveri.</div></div>
<div>Sistem ne prati pojedince. <span class="cool">Naredni korak: nezavisna pravna ocena.</span></div>`],
['IV   /   Dokle smo stigli','BEOPS  /  zapisi ogleda od 9. 9. do 13. 12. 2026. Oba testa sastavili su autori. Test 1 ponovljen 13. 12; test 2 ima 69 događaja, brojevi su iz ranijih zapisa.',
`<div class="muted">Benčmark: isti zadaci, unapred poznati tačni odgovori, prebrojan rezultat.</div>
<ol class="makete"><li><b>9. 9.</b>Tri uma <br>u razgovoru</li><li><b>9. 9.</b>Beležnica <br>grešaka</li><li><b>sept.–dec.</b>Pravila koja <br>se mere</li><li><b>27. 10.</b>Čitači <br>i urednik</li><li><b>11. 11.</b>Prognoze sa <br>verovatnoćom</li><li><b>1. 12.</b>Um vidi <br>svoj rezultat</li><li><b>1. 12.</b>Arena <br>umova</li></ol>
<div class="duo bench"><div><label>Test 1 · provera rečenica</label><strong class="mid">17 → 2</strong>od 36 rečenica sa namerno ugrađenom <br>greškom prolazi proveru.</div><div><label>Test 2 · predviđanje</label><strong class="mid hot">0,202 : 0,207</strong>greška najboljeg modela prema prostom brojanju. <br>Manje je bolje; prednost nije dokazana.</div></div>`],
['V   /   Šta sledi','Darinka Golubović Matić   /   Semir Poturak     •     BEOPS    /    3esign.github.io/beops/vizija/',
`<div class="muted">Naredni koraci su provere onoga što još nije izmereno.</div>
<div class="quad"><div><b>Nezavisna ocena pravila</b>Proveru rečenica treba da oceni drugi ocenjivač.</div><div><b>Pouzdanost čula</b>Duže poređenje građanskih senzora sa referentnim stanicama.</div><div><b>Puna godina zapisa</b>Godišnji pokazatelji traže dvanaest meseci podataka.</div><div><b>Korist za građane</b>Pet dnevnih saveta postoji. Da li pomažu, još nije mereno.</div></div>
<div class="final">Da li grad koji meri sebe <br>istovremeno i razume sebe?</div>`]
];
function readPair(i){
 const plot=el('plot');if(!plot)return;
 const [d,a,b,g,k]=snapshot.pairs[i];
 el('readout').innerHTML=fmt(d)+' · Landsat '+k+' &nbsp; / &nbsp; Belvil '+temp(a)+' · Blok 33 '+temp(b)+' &nbsp; <b>+'+temp(g)+'</b>';
 plot.querySelectorAll('button').forEach((btn,j)=>{btn.setAttribute('aria-pressed',i===j);btn.tabIndex=i===j?0:-1});
}
function makePlot(){
 const p=el('plot');
 p.innerHTML=[0,2,4,6].map(n=>'<i style="bottom:'+n/6*100+'%">'+n+' °C</i>').join('')+'<i class="mean"></i>';
 for(const year of ['2024','2025','2026']){
  const group=document.createElement('div');group.className='year';
  snapshot.pairs.forEach(([d,a,b,g,k],i)=>{
   if(!d.startsWith(year))return;
   const btn=document.createElement('button');
   btn.dataset.idx=i;btn.style.setProperty('--delay',i*17+'ms');
   btn.innerHTML='<span style="height:'+g/6*100+'%"></span>';
   btn.setAttribute('aria-label',fmt(d)+' · Belvil '+temp(a)+' · Blok 33 '+temp(b)+' · +'+temp(g));
   if(d==='2024-06-20'){btn.className='peak';btn.dataset.delta=number(g)}
   btn.onclick=()=>selectPair(i);
   btn.onpointerenter=e=>{if(e.pointerType==='mouse')selectPair(i)};
   btn.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();const j=clamp(i+(e.key==='ArrowUp'?1:-1),0,42);
    selectPair(j);p.querySelector('[data-idx="'+j+'"]').focus();
   };
   group.append(btn)
  });
  group.style.flex=group.childElementCount;
  group.dataset.year=year+'  /  '+group.childElementCount+' preleta';p.append(group)
 }
 const move=e=>{const btn=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-idx]');if(btn)selectPair(+btn.dataset.idx)};
 p.onpointerdown=e=>{p.setPointerCapture(e.pointerId);move(e)};
 p.onpointermove=e=>{if(p.hasPointerCapture(e.pointerId))move(e)};
 p.onpointerleave=e=>{if(e.pointerType==='mouse')selectPair(+p.querySelector('.peak').dataset.idx)};
 readPair(dateIndex)
}
function selectPair(i){if(i!==dateIndex){dateIndex=i;dirty=true;readPair(i);tell()}}
