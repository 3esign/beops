// Tekstovi na platnu, izvor i interaktivni grafikon. Brojevi su za zamrznuti presek.
const frames=[
['GUL26   /   Beograd   /   14. 12. 2026.', 'Arhitektonski fakultet, Beograd   /   Istraživački prototip   /   Stilizovan 3D prikaz grada',
`<h1><em>BEOPS –</em>od ponovne upotrebe <br>urbanih podataka <br>do redizajna grada</h1>
<div class="authors"><b>prof. dr Darinka Golubović Matić</b> <i>·</i> <b>doc. dr Semir Poturak</b>
<small>Univerzitet Union – Nikola Tesla &nbsp; / &nbsp; Fakultet za graditeljski menadžment</small></div>`],
['Polazište','Državne stanice za vazduh  /  građanski senzori  /  vreme  /  reke  /  saobraćaj  /  službe  /  vesti  /  zdravlje',
`<div class="inline"><strong>34</strong>javna izvora podataka <br>u osam oblasti</div>
<div>Šta ako se princip ponovne upotrebe zgrade <br>primeni na podatke koje grad već prikuplja?
<small class="cool">Bez dodatnih senzora. Koristimo postojeću informacionu infrastrukturu grada.</small></div>
<div class="flow"><b>Postojeći podaci</b><em>›</em><b>Povezivanje</b><em>›</em><b>Analiza</b><em>›</em><b>Verifikacija</b><em>›</em><b class="cool">Nova vrednost</b></div>`],
['Landsat 8   /   20. jun 2024.', 'BEOPS  /  Procena iz istog preleta za dva uzorka od 400 × 400 m. Temperatura vazduha se meri zasebno.',
`<div><strong class="hot">5,97 °C</strong>Najveća razlika temperature površine <br>u 43 zajednička letnja preleta.</div>
<div class="pair"><div>Belvil<b class="hot">43,71 °C</b></div><div>Blok 33<b class="cool">37,74 °C</b></div></div>`],
['Pokrivenost','BEOPS  /  mapa-lite i rizik-opstine. Karta obuhvata i okolinu grada. Pripadnost opštini je procenjena.',
`<div class="inline"><strong>31</strong>referentna stanica na karti</div>
<div class="inline"><strong class="hot mid">5 od 17</strong>beogradskih opština bez pridružene <br>stanice u ovom preseku</div>
<div class="places">Barajevo &nbsp; / &nbsp; Lazarevac &nbsp; / &nbsp; Mladenovac &nbsp; / &nbsp; Sopot &nbsp; / &nbsp; Surčin</div>`],
['Vreme podatka','BEOPS  /  organizam.kvorum. Prozor za vesti iznosi dva sata i pet minuta. Svaka grupa izvora ima svoj ritam.',
`<div class="time"><div><b>Merenje</b>Kada je izmereno?</div><div><b>Objava</b>Kada je objavljeno?</div><div><b>Prijem</b>Kada je stiglo?</div></div>
<div>U prethodnih 125 minuta ažurirani su podaci iz <em>15 od 16</em> izvora vesti.</div>`],
['Građanski senzori   /   PM2,5','BEOPS  /  prostorno i vremenski usklađeno poređenje. Najbliža odgovarajuća stanica do 1 km. Preliminarna provera pouzdanosti.',
`<div class="muted">Sedam dana poređenja po satima. SEPA je referenca od 100 %.</div>
<div class="sensor"><span>SDS011 &nbsp; / &nbsp; 5 parova</span><div><i style="width:56.364%"></i></div><b class="hot">62 % &nbsp;(−38 %)</b><span>PMS &nbsp; / &nbsp; 2 para</span><div><i style="width:92.727%"></i><small>100 %</small></div><b class="cool">102 % &nbsp;(+2 %)</b></div>
<div>Za tri od 11 parova nedostaje merenje vlažnosti. Jedan senzor je isključen <br>jer je pokazivao oko 11 % referentne vrednosti.</div>`],
['Belvil u odnosu na Blok 33','BEOPS  /  Landsat 8 i 9. Svaki stub je jedan prelet. Jun–avgust, najmanje 95 % vedrog uzorka na obe lokacije.',
`<div class="avg"><strong>+3,72 °C</strong>prosečna razlika</div><div>U sva 43 poređenja površina Belvila bila je toplija.</div>
<div id="plot"></div><div id="readout" role="status"></div>`],
['Urbana morfologija   /   NDVI','BEOPS  /  NDVI je spektralni indeks vegetacije. Ulazi i u procenu emisivnosti površine.',
`<div><div class="muted">Vegetacijski indeks</div><div class="pair"><div><strong class="hot mid">0,25</strong>Belvil</div><div><strong class="mid">0,48</strong>Blok 33</div></div></div>
<div>Kako razdvojiti uticaj oblika zgrada, <br>materijala i vegetacije?</div>`],
['Belvil i Košutnjak','BEOPS  /  Landsat 8 i 9. Za procenu doprinosa samih krošnji potrebno je terensko merenje.',
`<div><strong>9,14 °C</strong>Za toliko je površina Košutnjaka u proseku <br>bila hladnija od površine Belvila.</div>
<div class="muted">41 zajednički prelet &nbsp; / &nbsp; NDVI Košutnjaka &nbsp; 0,706</div>`],
['Razlika temperature površine','Različite rezolucije i datumi. Dan 43 i 41 par. Noć 33 i 31 par, uz jednaku težinu proseka za Terra i Aqua.',
`<div class="muted">Površina Belvila je u proseku toplija od obe lokacije.</div>
<table><thead><tr><th>Poređenje</th><th>Dan &nbsp; / &nbsp; Landsat</th><th>Noć &nbsp; / &nbsp; MODIS</th></tr></thead>
<tbody><tr><td>Blok 33</td><td>+3,72 °C</td><td>+0,21 °C</td></tr><tr><td>Košutnjak</td><td>+9,14 °C</td><td>+1,01 °C</td></tr></tbody></table>
<div>Oba noćna proseka su ispod praga BEOPS-a od 2 °C.</div>`],
['Novi Beograd','Različita mesta i periodi. PM2,5 od 9. 9. do 11. 12. 2026. Poređenje s pragom EU za 2030.  /  Direktiva 2024/2881, Prilog I',
`<div class="duo"><div><label>Belvil &nbsp; / &nbsp; leta 2024–2026.</label><strong class="mid hot">43,04 °C</strong>Prosečna temperatura površine <br>na 44 letnja snimka.</div><div><label>Omladinskih brigada &nbsp; / &nbsp; septembar–decembar 2026.</label><strong class="mid">25 od 72</strong>dana sa dnevnim prosekom PM2,5 <br>iznad 25 µg/m³.</div></div>
<div>Gde prvo meriti oba opterećenja istovremeno?</div>`],
['Planiranje   /   Belvil','BEOPS  /  planovi. 15 tačaka opštine, 7 tačaka naselja i jedan zapis bez lokacije. Šematski prikaz slojeva.',
`<div class="levels">Temperatura površine <b>43,04 °C</b>Vegetacijski indeks <b>0,25</b></div><div><strong class="mid hot">23 plana</strong>U bazi još nemamo granicu obuhvata <br>ni za jedan od njih.</div>`],
['Prognoze   /   Brier Skill Score','BEOPS  /  presude do 12. 12. 2026. u 12.36 UTC. Brier 0,190 prema 0,188 za stalnu procenu. Poređenje je retrospektivno.',
`<div class="duo"><div><strong class="mid">584 od 779</strong>prognoza ima oznaku „tačno“. <br>To je približno 75 %.</div><div><strong class="hot mid">−0,013</strong>BSS u odnosu na stalnu <br>verovatnoću iz istog uzorka.</div></div>
<div class="ruled">Da li procene verovatnoće donose prednost?<small>Prednost u celini nije dokazana. Za kišu na aerodromu BSS je +0,21, a za temperaturu −0,42.</small></div>`],
['Veštačka inteligencija   /   primer pitanja','Ilustracija tri uloge na primeru Belvila. Sumnjalo kritički preispituje zaključke. Rečenice su pripremljene za izlaganje.',
`<div class="voices"><div><b>Posmatrač</b>Površina Belvila je toplija u sva 43 poređenja.</div><div><b>Povezivač</b>Topliji uzorak ima niži vegetacijski indeks.</div><div class="cool"><b>Sumnjalo</b>Koliko razlike dolazi iz samog proračuna?</div></div>`],
['Provera predloga   /   sedam dana','BEOPS  /  misli-7d. Od 5. do 12. decembra 2026. Autor predloga i odluka o prihvatanju beleže se odvojeno.',
`<div class="verdict"><b>369 predloga</b><div class="split"><span>219 propuštenih</span><span>150 odbijenih</span></div></div>
<div>Od 150 odbijenih predloga, 59 je napisalo Sumnjalo.<small>Koliko je odluka bilo ispravno, tek treba proveriti.</small></div>`],
['Granice znanja','BEOPS  /  ne-zna i rizik-opstine. Od 9. septembra do 11. decembra 2026. Raspoloživost zavisi od stanice.',
`<div><strong>73 od 94</strong>dana u posmatranom periodu <br>imaju podatke u brojaču prekoračenja.</div>
<div class="hot">Za 21 dan nedostaju podaci. <br>Da li je i tada bilo prekoračenja?</div>`],
['Predlog terenskog ogleda','Darinka Golubović Matić   /   Semir Poturak     •     BEOPS    /    3esign.github.io/beops/vizija/',
`<div>Dve uporedive ulice. <br>U jednoj sadimo drvored.</div>
<div class="muted">U obe merimo pre i posle intervencije. <br>Pratimo temperaturu površine i vazduha <br>i pitamo pešake kako se osećaju.</div>
<div class="final">Ko će se sledećeg leta vratiti da izmeri <br>da li je ljudima zaista bolje?</div>`]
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
 readPair(dateIndex)
}
function selectPair(i){if(i!==dateIndex){dateIndex=i;dirty=true;readPair(i);tell()}}
