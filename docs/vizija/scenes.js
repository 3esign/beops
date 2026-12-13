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
['II   /   Kako mozak čita grad','BEOPS  /  istaknuto, presek 13. 12. 2026. Težine kriterijuma: 15, 25, 25, 20 i 15 %. Kvalitet izbora nije nezavisno ocenjen.',
`<div class="muted">Sinteza stanja: izbor onoga što je u datom trenutku relevantno. <br>Dopunjuje se na svakih 30 minuta, prema pet kriterijuma.</div>
<ol class="five"><li>Pouzdanost <br>podatka</li><li>Aktuelnost</li><li>Odstupanje od <br>uobičajenog za taj sat</li><li>Značaj za <br>odluku</li><li>Broj ljudi na <br>koje se odnosi</li></ol>
<div>13. 12. uveče: PM10 od <em>181 µg/m³</em> na jednom građanskom senzoru je na vrhu. <br>PM2,5 od 16 µg/m³ na Vračaru je ispod proseka za taj sat: niska ocena odstupanja.</div>`],
['II   /   Kako mozak čita grad','BEOPS  /  ne-zna i rizik-opstine. Pripadnost opštini je procenjena. Teme prema javnom spisku ISO 37120, analiza od 9. 9. 2026.',
`<div class="inline"><strong class="hot mid">4 od 17</strong>beogradskih opština nema nijednu <br>državnu referentnu stanicu za vazduh</div>
<div class="places">Barajevo &nbsp; / &nbsp; Lazarevac &nbsp; / &nbsp; Mladenovac &nbsp; / &nbsp; Sopot</div>
<div class="inline"><strong class="mid">1 od 19</strong>tema standarda ISO 37120 može da se prati u realnom <br>vremenu iz izvora obrađenih u BEOPS-u</div>
<div class="muted">Prazno mesto na karti ne znači čist vazduh.</div>`],
['II   /   Kako mozak čita grad','BEOPS  /  misli-7d. Od 6. do 13. 12. 2026, 363 iskaza, po 121 na ulogu. Pravila su programska; iskaze ne ocenjuje drugi model.',
`<div class="voices short"><div><b>Posmatrač</b>uočava pojavu.</div><div><b>Povezivač</b>traži moguće veze.</div><div class="cool"><b>Sumnjalo</b>traži alternativna objašnjenja za iste dokaze.</div></div>
<div>Pravila su propustila <em>198</em> iskaza, a odbila <em class="hot">165</em>, od toga 67 Sumnjalovih. <br>Prolazak kroz pravila nije potvrda tačnosti.</div>`],
['III   /   Primer: Belvil i Blok 33','BEOPS  /  Landsat 8 i 9, jun–avgust 2024–2026. Svaki stub je jedan prelet; 43 od 52 imaju vedro nebo nad oba uzorka od 400 × 400 m.',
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
['IV   /   Dokle smo stigli','BEOPS  /  zapis merenja, brojano 13. 12. 2026. Pravilo čuvanja doneto 11. 9. 2026.',
`<div class="inline"><strong>4,2 mil.</strong>zapisa za sto dana, <br>na jednom stonom računaru</div>
<div class="inline"><strong class="hot mid">91 %</strong>zapisa dolazi iz dva izvora. Količina ne znači <br>prostornu i tematsku pokrivenost.</div>
<div class="muted">Merenja se čuvaju trajno. Sirovi zapisi vesti 90 dana. <br>Tekstovi članaka se ne prikupljaju.</div>`],
['IV   /   Dokle smo stigli','BEOPS  /  registar izvora, ne-zna i licenca. Kod MIT, dokumenti CC BY 4.0.',
`<div class="quad"><div><b>Pravila pristupa</b>229 izvora u registru. Petnaest ne dozvoljava automatsko čitanje i ne čitaju se na taj način.</div><div><b>Zabeležena odbijanja</b>Svaki odbijen iskaz ostaje zabeležen, sa razlogom odbijanja.</div><div><b>Javno neznanje</b>Ono što sistem ne zna objavljeno je uz podatke. Sadržaj veštačke inteligencije je označen.</div><div><b>Otvorena licenca</b>Deo programskog koda je javan. Celokupan sistem još nije.</div></div>
<div class="hot">Pravna usklađenost još nije nezavisno ocenjena.</div>`],
['IV   /   Dokle smo stigli','BEOPS  /  zapisi ogleda od 9. 9. do 13. 12. 2026. Proba pravila ponovljena 13. 12; brojevi za arenu preuzeti su iz ranijih zapisa.',
`<ol class="makete"><li><b>9. 9.</b>Tri uma <br>u razgovoru</li><li><b>9. 9.</b>Beležnica <br>grešaka</li><li><b>sept.–dec.</b>Pravila koja <br>se mere</li><li><b>27. 10.</b>Čitači <br>i urednik</li><li><b>11. 11.</b>Prognoze sa <br>verovatnoćom</li><li><b>1. 12.</b>Um vidi <br>svoj rezultat</li><li><b>1. 12.</b>Arena <br>umova</li></ol>
<div class="trio"><div><strong class="mid">17 → 2</strong>od 36 neodrživih iskaza <br>prolazi proveru. Nije <br>nezavisno potvrđeno.</div><div><strong class="mid hot">0,202 : 0,207</strong>najbolji um prema prostom brojanju, <br>69 događaja. Prednost nije dokazana.</div><div><strong class="mid">3 od 60</strong>pravilnosti <br>se ponavlja</div></div>`],
['V   /   Šta sledi','Darinka Golubović Matić   /   Semir Poturak     •     BEOPS    /    3esign.github.io/beops/vizija/',
`<div class="muted">Naredni koraci su provere onoga što još nije izmereno.</div>
<div class="quad"><div><b>Nezavisna ocena pravila</b>Proveru iskaza treba da oceni drugi ocenjivač.</div><div><b>Pouzdanost čula</b>Duže poređenje građanskih senzora sa referentnim stanicama.</div><div><b>Puna godina zapisa</b>Godišnji pokazatelji traže dvanaest meseci podataka.</div><div><b>Korist za građane</b>Pet dnevnih saveta postoji. Da li pomažu, još nije mereno.</div></div>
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
