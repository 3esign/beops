// Tekstovi na platnu, izvor i interaktivni grafikon. Brojevi su sa preseka 13. 12. 2026. u 19.37 UTC.
const frames=[
['GUL26   /   Beograd   /   14. 12. 2026.', 'Arhitektonski fakultet, Beograd   /   Istraživački prototip   /   Stilizovan 3D prikaz grada',
`<h1><em>BEOPS –</em>od ponovne upotrebe <br>urbanih podataka <br>do redizajna grada</h1>
<div class="authors"><b>prof. dr Darinka Golubović Matić</b> <i>·</i> <b>doc. dr Semir Poturak</b>
<small>Univerzitet Union – Nikola Tesla &nbsp; / &nbsp; Fakultet za graditeljski menadžment</small></div>`],
['I   /   Zamisao','Državne stanice za vazduh  /  građanski senzori  /  vreme  /  reke  /  saobraćaj  /  službe  /  vesti  /  zdravlje',
`<div class="inline"><strong>34</strong>javna izvora podataka <br>u osam oblasti</div>
<div>Šta ako se princip ponovne upotrebe zgrade <br>primeni na podatke koje grad već prikuplja?
<small class="cool">Bez dodatnih senzora. Koristimo postojeću informacionu infrastrukturu grada.</small></div>
<div class="flow"><b>Postojeći podaci</b><em>›</em><b>Povezivanje</b><em>›</em><b>Analiza</b><em>›</em><b>Verifikacija</b><em>›</em><b class="cool">Nova vrednost</b></div>`],
['I   /   Zamisao','BEOPS  /  Devet stepenica je okvir izlaganja. Stanje je sa preseka 13. 12. 2026. Prvi zapis u programu je od 5. 9. 2026.',
`<div class="muted">Program koji čita grad kao što ga čita planer. <br>Ne upravlja i ne odlučuje. Postavlja pitanja.</div>
<ol class="steps"><li><b>Čula</b><i>radi</i></li><li><b>Grad kao podatak</b><i>radi</i></li><li><b>Slika grada</b><i>radi</i></li><li><b>Čitanje celog grada</b><i class="part">delimično</i></li><li><b>Uočavanje i pretpostavka</b><i>radi pod pravilima</i></li><li><b>Povezanosti</b><i class="part">rana faza</i></li><li><b>Predviđanje</b><i class="part">rana faza</i></li><li><b>Lakši život</b><i class="part">prvi korak</i></li><li><b>Raste i uči</b><i class="no">nije pokazano</i></li></ol>`],
['I   /   Zamisao','Hangdžou i Toronto prema objavljenim izvorima.  /  S. Mattern, „A City Is Not a Computer“, Places Journal, 2017.',
`<div class="cases"><div><b>Hangdžou &nbsp;/&nbsp; 2016.</b>City Brain: grad i kompanija Alibaba upravljaju saobraćajem.</div><div><b>Toronto &nbsp;/&nbsp; 2020.</b>Sidewalk Labs otkazan posle spora o privatnosti i podacima.</div><div class="cool"><b>Š. Matern &nbsp;/&nbsp; 2017.</b>„Grad nije računar.“</div></div>
<div>Ko čita grad, iz kojih podataka <br>i po kojim pravilima?<small class="cool">Opservatorijum, a ne kontrolna soba.</small></div>`],
['II   /   Kako mozak čita grad','BEOPS  /  organizam i poređenje sa stanicama SEPA do 1 km, sedam dana po satima. Preliminarna provera pouzdanosti.',
`<div class="inline"><strong>34</strong>javna izvora su čula. <br>Nijedan novi senzor.</div>
<div class="inline"><strong class="hot mid">−143,51 °C</strong>javljao je jedan građanski senzor <br>ceo decembar. Čula se varaju.</div>
<div>Prema državnim stanicama, jedan tip senzora pokazuje <em>59 %</em>, <br>a drugi <em>102 %</em> referentne vrednosti PM2,5.</div>`],
['II   /   Kako mozak čita grad','BEOPS  /  istaknuto. Primer je iz dokumentacije od 26. 10. 2026. Kvalitet izbora nije nezavisno ocenjen.',
`<div class="muted">Sinteza stanja koja se dopisuje na svakih 30 minuta. <br>Šta je sada bitno?</div>
<ol class="five"><li>Koliko smemo <br>da tvrdimo?</li><li>Koliko je <br>skoro?</li><li>Koliko je neobično <br>za taj sat?</li><li>Menja li <br>nečiju odluku?</li><li>Koliko ljudi <br>dotiče?</li></ol>
<div>PM2,5 od <em>9,68 µg/m³</em> u 23 h nije vest. <br>U tom satu vrednosti se kreću od 3,2 do 47,6.</div>`],
['II   /   Kako mozak čita grad','BEOPS  /  ne-zna i rizik-opstine. Pripadnost opštini je procenjena. Teme prema javnom spisku ISO 37120.',
`<div class="inline"><strong class="hot mid">4 od 17</strong>beogradskih opština nema nijednu <br>referentnu stanicu za vazduh</div>
<div class="places">Barajevo &nbsp; / &nbsp; Lazarevac &nbsp; / &nbsp; Mladenovac &nbsp; / &nbsp; Sopot</div>
<div class="inline"><strong class="mid">1 od 19</strong>tema kvaliteta života može da se prati <br>iz javnih izvora u realnom vremenu</div>
<div class="muted">Prazno mesto na karti ne znači čist vazduh.</div>`],
['II   /   Kako mozak čita grad','BEOPS  /  misli-7d. Od 6. do 13. decembra 2026. Odbijeno ne znači pogrešno.',
`<div class="voices short"><div><b>Posmatrač</b>uočava pojavu.</div><div><b>Povezivač</b>traži moguće veze.</div><div class="cool"><b>Sumnjalo</b>traži drugo objašnjenje za iste dokaze.</div></div>
<div>Pravila su u sedam dana propustila <em>198</em> iskaza, a odbila <em class="hot">165</em>. <br>Najviše odbijenih, 67, napisalo je Sumnjalo.</div>`],
['III   /   Primer: Belvil i Blok 33','BEOPS  /  Landsat 8 i 9. Svaki stub je jedan prelet. Jun–avgust, najmanje 95 % vedrog uzorka na obe lokacije.',
`<div class="avg"><strong>+3,72 °C</strong>prosečna razlika</div><div>U sva 43 poređenja površina Belvila bila je toplija.</div>
<div id="plot"></div><div id="readout" role="status"></div>`],
['III   /   Primer: Belvil i Blok 33','BEOPS  /  NDVI je spektralni indeks vegetacije. Košutnjak: 41 zajednički prelet, NDVI 0,706.',
`<div><div class="muted">Vegetacijski indeks NDVI</div><div class="pair"><div><strong class="hot mid">0,25</strong>Belvil</div><div><strong class="mid">0,48</strong>Blok 33</div></div></div>
<div>Košutnjak, hladna referenca: površina je u proseku <br>hladnija od površine Belvila za <em>9,14 °C</em>.</div>`],
['III   /   Primer: Belvil i Blok 33','Različite rezolucije i datumi. Dan 43 i 41 par. Noć 33 i 31 par, uz jednaku težinu proseka za Terra i Aqua.',
`<div class="muted">Za koliko je površina Belvila u proseku toplija.</div>
<table><thead><tr><th>Poređenje</th><th>Dan &nbsp; / &nbsp; Landsat</th><th>Noć &nbsp; / &nbsp; MODIS</th></tr></thead>
<tbody><tr><td>Blok 33</td><td>+3,72 °C</td><td>+0,21 °C</td></tr><tr><td>Košutnjak</td><td>+9,14 °C</td><td>+1,01 °C</td></tr></tbody></table>
<div>Oblik zgrada, materijal ili vegetacija? <br>Pitanje koje ostaje je urbanističko.</div>`],
['IV   /   Dokle smo stigli','BEOPS  /  rizik-opstine i pravilnosti. 9. 9.–13. 12. 2026, 75 dana sa podacima. Prag: Direktiva (EU) 2024/2881, od 2030.',
`<div class="inline"><strong class="hot mid">9 od 13</strong>opština sa stanicom već je prešlo 18 dana <br>iznad praga PM2,5 koji EU uvodi od 2030.</div>
<div class="inline"><strong class="mid">3 od 60</strong>zabeleženih pravilnosti se ponavlja. <br>Nijedna nema utvrđen uzrok.</div>
<div>Leštane: najgora stanica brojača, 32 dana, <br>i najčešća pravilnost umova, 61 put.</div>`],
['IV   /   Dokle smo stigli','BEOPS  /  presude do 13. 12. 2026. Brier 0,190 prema 0,187 za stalnu procenu. Poređenje je retrospektivno.',
`<div class="duo"><div><strong class="mid">601 od 800</strong>prognoza ima oznaku „tačno“. <br>To je približno 75 %.</div><div><strong class="hot mid">−0,017</strong>mera veštine u odnosu na stalnu <br>verovatnoću iz istog uzorka.</div></div>
<div class="ruled">Prognoza čestica u vazduhu za sutra se ne objavljuje.<small>Lošija je od pravila „sutra kao danas“: veština −0,32 u 16 dana.</small></div>`],
['IV   /   Dokle smo stigli','BEOPS  /  zapis merenja, brojano 13. 12. 2026. Pravilo čuvanja doneto 11. 9. 2026.',
`<div class="inline"><strong>4,2 mil.</strong>zapisa za sto dana, <br>na jednom stonom računaru</div>
<div class="inline"><strong class="hot mid">91 %</strong>zapisa dolazi iz dva izvora. <br>Količina nije pokrivenost.</div>
<div class="muted">Merenja se čuvaju trajno. Sirovi snimci vesti 90 dana. <br>Tekstovi članaka se ne prikupljaju.</div>`],
['IV   /   Dokle smo stigli','BEOPS  /  registar izvora, ne-zna i licenca. Kod MIT, dokumenti CC BY 4.0.',
`<div class="quad"><div><b>Dozvola pre čitanja</b>229 izvora u registru. Petnaest je odbilo automatsko čitanje i ne čitaju se.</div><div><b>Javna odbijanja</b>Svaki odbijen iskaz ostaje zapisan, sa razlogom.</div><div><b>Javno neznanje</b>Spisak onoga što sistem ne zna objavljen je uz podatke.</div><div><b>Otvorena licenca</b>Javan je deo programa koji gradi objavu. Ceo sistem još nije.</div></div>
<div class="hot">Usklađenost još niko spolja nije ocenio.</div>`],
['IV   /   Dokle smo stigli','BEOPS  /  zapisi ogleda od 9. 9. do 13. 12. 2026. Brojevi za proveru i arenu preuzeti su iz ranijih zapisa.',
`<ol class="makete"><li><b>9. 9.</b>Tri uma <br>u razgovoru</li><li><b>9. 9.</b>Beležnica <br>grešaka</li><li><b>sept.–nov.</b>Pravila koja <br>se mere</li><li><b>27. 10.</b>Čitači <br>i urednik</li><li><b>11. 11.</b>Um koji <br>se kladi</li><li><b>1. 12.</b>Um vidi <br>svoj rezultat</li><li><b>1. 12.</b>Arena <br>umova</li></ol>
<div class="trio"><div><strong class="mid">17 → 3</strong>od 36 neodrživih iskaza <br>prolazi proveru</div><div><strong class="mid hot">0,202 : 0,207</strong>najbolji um prema prostom <br>brojanju. Manje je bolje.</div><div><strong class="mid">3 od 60</strong>pravilnosti <br>se ponavlja</div></div>`],
['V   /   Čemu','Darinka Golubović Matić   /   Semir Poturak     •     BEOPS    /    3esign.github.io/beops/vizija/',
`<div>Pet saveta svakog dana, iz merenja.<small>Deca napolju &nbsp;/&nbsp; trčanje &nbsp;/&nbsp; provetravanje &nbsp;/&nbsp; bicikl &nbsp;/&nbsp; veš na terasi. Korist još nije merena.</small></div>
<div class="muted">Dve uporedive ulice. U jednoj sadimo drvored. <br>U obe merimo pre i posle intervencije.</div>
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
