'use strict';
const $=s=>document.querySelector(s),el=s=>$('#'+s),panel=el('panel'),stage=el('stage'),needle=el('needle'),body=document.body;
const speaker=new URLSearchParams(location.search).has('govornik');
const S=prica.slides,N=S.length,talkAll=[prica.cover,...S.map(x=>x.talk)];let slide=0;
const icons={sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',menu:'M3 6h18M3 12h18M3 18h18',right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M5 5l14 14M5 19 19 5',compass:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M16.6 7.4l-3.2 6-6 3.2 3.2-6Z',info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10v.5',mouse:'M5 10a7 7 0 0 1 14 0v4a7 7 0 0 1-14 0ZM12 7v4',back:'M10 5 3 12l7 7M3 12h12q6 0 6 6',note:'M5 4h14v12H10l-5 4ZM8.5 8.5h7M8.5 12h4.5',pop:'M14 4h6v6M20 4l-8 8M10 6H4v14h14v-6',undo:'M4 5v5h5M4.6 10A8 8 0 1 1 4 14'};
const icon=n=>'<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[n]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon));
const coords=([lon,lat])=>[(lon-20.43)*79,(44.815-lat)*111],blocks=snapshot.blocks.map(coords);
const labels=['Dorćol','Vračar','Blok 33','Novi Beograd','Belvil','Ušće','Zemun','Beograd na vodi','Košutnjak','Ada','Mirijevo','Krnjača'];
const views=[[-.94,.19,-1.1,.46,5.4,.32],[-.15,-.2,-.35,.73,8.6,.24],[.47,-.43,.49,.35,5.3,.36],[-1.79,.16,-1.43,.77,4,.24],[.35,-.3,-2.13,.34,6.8,.5],[-.66,2.44,-2.13,.72,7,.24],[.85,.1,-.49,.29,4.5,.36],[.02,-.2,.79,.51,7.2,.28],[-1.68,1.03,2.2,.46,2.8,.62],[-.9,.32,-1.1,.39,5.8,.37]];
const spatial=[0,3,5,8,9],stackY=[.4,.75,1.1];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pad=n=>String(n).padStart(2,'0');
const mobile=()=>innerWidth<=1024&&innerHeight>innerWidth;
let lang='sr',w=words.sr,chapter=0,cover=true,dateIndex=1,free=false,layer=0,light=false,target,view,pins=[],renderScene,frameTime=0,dirty=true;
let scriptOpen=!speaker&&new URLSearchParams(location.search).has('tekst'),notesOpen=speaker,quiet=false,clock={run:false,t0:0,acc:0},sayStep=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const bus=self.BroadcastChannel?new BroadcastChannel('beops-vizija'):null;
function tell(){if(bus&&!quiet)bus.postMessage({cover,slide,dateIndex,clock})}
function number(x,n=2){return x.toFixed(n).replace('.',lang==='sr'||lang==='de'?',':'.')}
const temp=x=>number(x)+' °C',fmt=s=>new Date(s+'T12:00Z').toLocaleDateString(lang==='sr'?'sr-Latn':lang,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
function show(title,html){$('section').innerHTML='<div class="kicker">'+title+'</div>'+html;panel.showModal();panel.scrollTop=0}
const credit=()=>(body.dataset.ready==='simple'?'<p>'+w[28]+'</p>':'')+'<p class="stamp">'+w[24]+' · 12.12.2026 · 12:36 UTC<br>'+w[25]+'</p><small>BEOPS · Darinka Golubović Matić & Semir Poturak<br>CC BY 4.0 · <a href="https://github.com/3esign/beops" target="_blank" rel="noopener noreferrer">'+w[44]+' ↗</a></small>';
function samples(){
 const order=snapshot.blocks.map((b,i)=>i).sort((a,b)=>snapshot.blocks[b][2]-snapshot.blocks[a][2]);
 return '<p class="stamp">'+extra[lang].table+'</p><div id="tbl">'+order.map(i=>{const [,,c,n]=snapshot.blocks[i];return '<div class="'+(i===4?'sel':'')+'"><span>'+labels[i]+'</span><b>'+temp(c)+'</b><i><u style="width:'+Math.round(n*100)+'%"></u></i><em>'+number(n)+'</em></div>'}).join('')+'</div><p class="stamp">11 '+extra[lang].reviews+'</p>'
}
const signed=x=>(x<0?'−':'+')+number(Math.abs(x));
// v3: dan i noć iste razlike (čin 06), isprekidana linija je prag nalaza od 2 °C
function dayNight(){
 const t=extra[lang].dn,max=10,line='<s style="left:'+2/max*100+'%"></s>';
 return '<p class="stamp">'+t.cap+'</p><div id="dn">'+presek.night.map(([d,n],j)=>{const [name,a,b]=t.pairs[j];
  return '<div><span>'+name+'</span>'+[[d,t.day+' · '+a,'d'],[n,t.night+' · '+b,'n']].map(([v,l,c])=>'<div class="'+c+'"><em>'+l+'</em><i><u style="width:'+(v/max*100).toFixed(1)+'%"></u>'+line+'</i><b>'+signed(v)+' °C</b></div>').join('')+'</div>'}).join('')+'</div><p class="stamp">'+t.thr+'</p>'
}
// v3: dva stvarna sloja po opštini — vazduh prema pragu EU 2030 i najtopliji uzorak (čin 09)
function airTable(){
 const t=extra[lang].air;
 return '<p class="stamp">'+t.cap+'</p><div id="air"><div class="h">'+t.head.map(x=>'<span>'+x+'</span>').join('')+'</div>'+presek.air.map(([o,n,of,h])=>'<div class="'+(o==='Novi Beograd'?'sel':'')+'"><span>'+o+'</span><b>'+n+' / '+of+'</b><em>'+(h?h[0]+' '+signed(h[1])+' / '+signed(h[2])+' °C':t.none)+'</em></div>').join('')+'</div><p class="stamp">'+t.foot+'</p>'
}
function proof(k=slide){
 const {name,h,more,src,widget:wd}=S[k],paired=wd==='pairs';
 show(name,'<h2>'+h.replace('|',' ')+'</h2><p>'+more+'</p>'+(paired?'<output id="reading"></output><div id="bars"></div><input id="range" type="range" min="0" max="42" aria-label="'+w[27]+'"><small>'+w[30]+' '+method[lang]+'</small>':'')+(wd==='dn'?dayNight():'')+(wd==='tbl'?samples():'')+(wd==='air'?samples()+airTable():'')+'<p class="stamp">'+src+'</p>'+credit());
 if(paired){
  let bars=el('bars'),r=el('range');
  function choose(n){
   dateIndex=n;let [date,a,b,d,k]=snapshot.pairs[n];r.value=n;
   el('reading').innerHTML=fmt(date)+' · Landsat '+k+' · <b class="value">+'+temp(d)+'</b><br>Belvil '+temp(a)+' / Blok 33 '+temp(b);
   [...bars.children].forEach((el,j)=>el.classList.toggle('sel',j===n));updatePins();tell()
  }
  snapshot.pairs.forEach(([date,a,b,d],n)=>{let btt=document.createElement('button');btt.title=fmt(date)+' +'+temp(d);btt.innerHTML='<i style="height:'+d*16+'%"></i>';btt.onclick=()=>choose(n);bars.append(btt)});
  r.oninput=()=>choose(+r.value);choose(dateIndex)
 }
}
function rows(title,items,selected,choose){
 show(title,'<h2>BEOPS</h2>'+items.map((v,j)=>'<button class="row '+(j===selected?'sel':'')+'"><b>'+pad(j+1)+'</b>'+v+'</button>').join(''));
 document.querySelectorAll('.row').forEach((b,j)=>b.onclick=()=>{panel.close();choose(j)})
}
function makePin(i,name,val,hot,click,small=false,location=blocks[i],y=.23,side=false){
 let b=document.createElement('button');b.className='pin'+(hot?' hot':'')+(small?' mini':'')+(side?' side':'');b.innerHTML=name+'<strong>'+val+'</strong>';b.onclick=click;el('pins').append(b);
 pins.push({b,location,width:b.offsetWidth,height:b.offsetHeight,small,y,side})
}
function updatePins(){
 dirty=true;pins=[];el('pins').replaceChildren();
 let pair=snapshot.pairs[dateIndex];
 el('stamp').hidden=free||cover||!S[slide].stamp||chapter===9&&mobile();
 el('stamp').innerHTML=w[20]+' · Landsat '+pair[4]+' · '+fmt(pair[0])+' <span>+'+temp(pair[3])+'</span>';
 el('stamp').onclick=()=>proof(S.findIndex(x=>x.id==='memory'));
 if(cover)return;
 if(free&&layer===0){
  [4,2,8,0,6,7,9,5,1,3,11,10].forEach(i=>makePin(i,labels[i],temp(snapshot.blocks[i][2]),snapshot.blocks[i][2]>40,()=>{
    let [lon,lat,c,n]=snapshot.blocks[i];show(w[26]+' · 2024–26','<h2>'+labels[i]+' · '+temp(c)+'</h2><p>'+w[31]+' · NDVI '+number(n,3)+'<br>'+lat+'° N · '+lon+'° E</p><p>'+w[30]+'</p>'+credit())
  },true));return
 }
 if(layer===1){
  let refs=snapshot.stations.filter(s=>s[2]==='reference').sort((a,b)=>Math.hypot(...coords(a))-Math.hypot(...coords(b)));
  if(!free){makePin(5,w[33],'31',false,()=>proof(1));return}
  refs.forEach((s,i)=>makePin(0,'REF',pad(i+1),false,()=>show(w[33],'<h2>'+s[1]+'° N · '+s[0]+'° E</h2><p>'+s[3]+' · mapa-lite</p>'+credit()),true,coords(s)));return
 }
 if(free){for(let i of [5,0,7,6,4,8,9])makePin(i,labels[i],'↗',false,()=>{target[0]=blocks[i][0];target[1]=blocks[i][1];target[4]=3.5},true);return}
 const add=(id,key,val,hot=false)=>makePin(id,typeof key==='number'?w[key]:key,val,hot,()=>proof());
 const cur=S[slide];
 if(cur.pins){cur.pins.forEach(([b,k,v,h])=>add(b,k,v,!!h));return}
 switch(cur.id){
 case 'rhythm':add(5,34,'15 / 16');return;
 case 'check':add(5,...extra[lang].check);return;
 case 'gate':[['Predlozi · 7 dana','219'],['Odbijeno','150'],['Samo Sumnjalo','59']].forEach(([a,b],i)=>add(5,a,b,i===2));return;
 case 'form':add(4,'Belvil','NDVI '+number(.25),true);add(2,'Blok 33','NDVI '+number(.48));return;
 case 'forest':add(4,'Belvil','NDVI '+number(.25),true);add(8,'Košutnjak','NDVI '+number(.706,3));return;
 case 'plan':extra[lang].stack.forEach(([a,b],i)=>makePin(4,a,b,i===0,()=>proof(),false,blocks[4],stackY[i],true));return;
 }
 switch(chapter){
 case 0:case 3:case 9:add(4,'Belvil',temp(pair[1]),true);add(2,'Blok 33',temp(pair[2]));break;
 case 2:add(5,34,'15 / 16');add(5,...extra[lang].check);break;
 case 4:extra[lang].roles.forEach(([a,b],i)=>add(5,a,b,i===2));break;
 case 5:add(4,'Belvil','NDVI '+number(.25),true);add(8,'Košutnjak','NDVI '+number(.706,3));makePin(4,...extra[lang].dnPin,false,()=>proof(),false,[(blocks[4][0]+blocks[8][0])/2,(blocks[4][1]+blocks[8][1])/2]);break;
 case 6:add(7,'BSS','−'+number(.013,3),true);break;
 case 7:add(5,41,'852');break;
 case 8:extra[lang].stack.forEach(([a,b],i)=>makePin(4,a,b,i===0,()=>proof(),false,blocks[4],stackY[i],true));makePin(4,...extra[lang].airPin,false,()=>proof(),false,blocks[4],.02,true);break
 }
}
function resetCam(immediate=false){
 target=cover?[-.45,.3,-.95,.58,7.4,.2]:views[chapter].slice();if(free){target=[-.35,.1,-1.09,.74,7.9,.12]}
 if(!free&&!mobile()&&innerWidth/innerHeight<1.53)target[4]*=1.53*innerHeight/innerWidth;
 if(scriptOpen&&!speaker&&!mobile()&&!cover)target[4]*=1.16;
 if(mobile()){
  if(!free&&!cover&&[0,3,9].includes(chapter)){
   target[0]=-1.48;target[1]=.29;target[4]=Math.max(6.6,4.05*innerHeight/innerWidth)
  }else if(chapter===5&&!free&&!cover){target[0]=-.74;target[1]=2.6;target[2]=-2.23;target[4]=Math.max(8.6,4.9*innerHeight/innerWidth)}
  else if(cover){target[0]=-1.18;target[1]=.82;target[4]*=1.32}
  else if(chapter===8&&!free&&!cover){target[5]=.5;target[4]=Math.max(4.6,2.6*innerHeight/innerWidth)}
  else target[4]*=1.32
 }
 if(!view||immediate)view=target.slice();
 else target[2]+=Math.round((view[2]-target[2])/(2*Math.PI))*2*Math.PI;
 dirty=true
}
function goTo(n,immediate=false){
 cover=false;slide=(n+N)%N;chapter=S[slide].scene;free=false;layer=S[slide].layer??[0,1,2,0,2,0,2,2,0,0][chapter];resetCam(immediate);paint();tell()
}
function showCover(immediate=false){
 cover=true;free=false;slide=0;chapter=0;layer=0;resetCam(immediate);paint();tell()
}
function step(d){
 if(cover){if(d>0)goTo(0)}
 else if(d<0&&slide===0||d>0&&slide===N-1)showCover();
 else goTo(slide+d)
}
function paint(){
 w=words[lang];const cv=front[lang];
 document.documentElement.lang=lang==='sr'?'sr-Latn':lang;const cur=S[slide],name=cur.name,h=cur.h,p=cur.lead,question=!!cur.q,H=el('heading');
 document.title=cover?cv[1].replace('|',' '):'BEOPS · '+pad(slide+1)+' · '+name;
 body.classList.toggle('explore',free);body.classList.toggle('day',light);body.classList.toggle('cover',cover);
 el('chapter').textContent=cover?cv[0]:pad(slide+1)+'  /  '+name;
 H.style.fontSize='';
 if(cover)H.innerHTML='<span>BEOPS</span> – <br>'+cv[1].split('|')[1];
 else{
  H.innerHTML=h.replace('|',lang==='zh'?'<br>':' <br>')+'<span>'+(question?'?':'.')+'</span>';
  let sz=parseFloat(getComputedStyle(H).fontSize);
  while((H.scrollHeight>sz*(mobile()?2.15:2.05)||H.scrollWidth>H.clientWidth+1)&&sz>25){H.style.fontSize=--sz+'px'}
 }
 el('intro').textContent=cover?cv[2]:p;el('authors').hidden=!cover;
 el('facts').innerHTML=cover||free?'':cur.facts.map(([a,b])=>'<li><b>'+a+'</b><span>'+b+'</span></li>').join('');
 const kind=cover?0:!free&&cur.chain!=null?cur.chain:-1,C=el('chain');C.hidden=kind<0;C.className=kind===0?'row':'';
 if(kind>=0)C.innerHTML=chain[lang][kind].map((t,i)=>'<b class="'+(kind===0||i<2?'on':'')+'">'+t+'</b>').join('<i>→</i>')+(kind?'<small>'+extra[lang].legend+'</small>':'');
 el('go').innerHTML=(cover?cv[3]:w[slide===N-1?2:1])+icon('right');
 el('detail').innerHTML=icon('info')+w[cover?3:4];el('num').textContent=cover?'00':pad(slide+1);el('total').textContent=pad(N);
 el('mode').innerHTML=icon(free?'back':'compass')+w[free?6:5];
 el('manual').innerHTML=icon('mouse')+w[7];el('manual').title=w[18];el('lang').textContent=lang.toUpperCase();
 el('theme').innerHTML=icon(light?'moon':'sun');
 ['menu','lang','theme','full','reset','plus','minus','prev','next','close'].forEach((id,i)=>{el(id).title=w[8+i];el(id).setAttribute('aria-label',w[8+i])});
 el('speak').title=extra[lang].notes;el('speak').setAttribute('aria-label',extra[lang].notes);
 el('rail').replaceChildren();S.forEach(({name},i)=>{let b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.className=!cover&&i<=slide?'on':'';if(!cover&&i===slide)b.setAttribute('aria-current','step');b.onclick=()=>goTo(i);el('rail').append(b)});
 el('layers').replaceChildren();[0,1,2].forEach(n=>{let b=document.createElement('button');b.textContent=w[20+n];b.className=n===layer?'sel':'';b.onclick=()=>{layer=n;paint()};el('layers').append(b)});
 el('tip').textContent=layer===0?w[26]+' · 2024–26':layer===1?w[33]+' · 31':w[23];updatePins();paintNotes();paintScript()
}
// ---- govornički panel (tekst je na srpskom, jeziku izlaganja)
const starts=talkAll.reduce((a,n)=>[...a,a.at(-1)+n.min*60],[0]);
const mmss=s=>pad(Math.floor(s/60))+':'+pad(Math.floor(s%60));
const elapsed=()=>(clock.acc+(clock.run?Date.now()-clock.t0:0))/1000;
const who=k=>'<i class="who '+k+'">'+(k==='D'?'DARA':'SEMIR')+'</i>';
function paintNotes(){
 const N=el('notes');N.hidden=!notesOpen;dirty=true;body.classList.toggle('notes',notesOpen);if(!notesOpen)return;
 const i=cover?0:slide+1,n=talkAll[i],name=i?S[i-1].name:n.t;
 el('ntext').innerHTML='<div class="nhead"><b>'+pad(i)+'</b>'+name+'</div><div class="nmeta">'+[...new Set(n.say.map(s=>s[0]))].map(who).join('')+'<span>'+mmss(starts[i])+'–'+mmss(starts[i+1])+'</span>'+(n.dorada?'<span>Darina dorada '+n.dorada.join(' i ')+'</span>':'')+'</div>'
  +'<h3>Na ekranu</h3><p>'+n.see+'</p>'+(n.mean?'<h3>Šta prikaz znači</h3><p>'+n.mean+'</p>':'')
  +'<h3>Govor</h3>'+n.say.map(([k,t])=>'<p class="say">'+who(k)+t+'</p>').join('')
  +'<h3>Ograda</h3><p class="guard">'+n.guard+'</p>'+(n.click?'<h3>Klik</h3><p>'+n.click+'</p>':'')+'<h3>Predaja reči</h3><p>'+n.hand+'</p>';
 el('ntext').scrollTop=0;drawClock()
}
const words_=t=>t.say.reduce((a,x)=>a+x[1].split(/\s+/).length,0);
function paintScript(){
 const B=el('script');B.hidden=!scriptOpen||speaker;body.classList.toggle('script',scriptOpen&&!speaker);dirty=true;
 el('speak').classList.toggle('sel',scriptOpen);if(B.hidden)return;
 const i=cover?0:slide+1,n=talkAll[i],name=i?S[i-1].name:n.t,wc=words_(n);
 el('smeta').innerHTML='<b>'+pad(i)+' / '+pad(N)+'</b><div class="sname">'+name+'</div>'+(cover?'<div class="shead">'+front.sr[1].replace('|',' ')+'</div>'+el('authors').outerHTML.replace(/ id="authors"( hidden="")?/,' class="sauth"'):'<div class="shead">'+S[slide].h.replace('|',' ')+(S[slide].q?'?':'')+'</div>')+'<div class="nmeta">'+[...new Set(n.say.map(x=>x[0]))].map(who).join('')+'</div><div class="nmeta"><span>'+mmss(starts[i])+'–'+mmss(starts[i+1])+'</span><span>'+wc+' reči · '+Math.round(wc/n.min)+'/min</span>'+(n.dorada?'<span>Darina tačka '+n.dorada.join(' i ')+'</span>':'')+'</div><button id="sdetail" class="sbtn">'+icon('info')+w[cover?3:4]+'</button>';el('sdetail').onclick=()=>el('detail').click();
 el('ssay').innerHTML='<h3>Šta govorimo</h3>'+n.say.map(([k,t])=>'<p>'+who(k)+t+'</p>').join('');
 el('sside').innerHTML='<h3>Na ekranu</h3><p>'+n.see+'</p><h3>Ograda</h3><p class="guard">'+n.guard+'</p>'+(n.click?'<h3>Klik</h3><p>'+n.click+'</p>':'')+'<h3>Predaja reči</h3><p>'+n.hand+'</p>';
 el('ssay').scrollTop=el('sside').scrollTop=0
}
function drawClock(){
 if(!notesOpen)return;const s=elapsed(),i=cover?0:slide+1,C=el('clock');
 C.textContent=mmss(s)+' / '+mmss(starts.at(-1));C.classList.toggle('late',s>starts[i+1]);C.classList.toggle('run',clock.run)
}
setInterval(drawClock,500);
el('clock').onclick=()=>{clock=clock.run?{run:false,t0:0,acc:clock.acc+Date.now()-clock.t0}:{run:true,t0:Date.now(),acc:clock.acc};drawClock();tell()};
el('nreset').onclick=()=>{clock={run:false,t0:0,acc:0};drawClock();tell()};
el('nsize').onclick=()=>{sayStep=(sayStep+1)%3;el('ntext').style.setProperty('--say',[17,21,25][sayStep]+'px')};
el('nprev').onclick=()=>step(-1);el('nnext').onclick=()=>step(1);
el('nclose').onclick=()=>{notesOpen=!notesOpen;paintNotes()};
el('speak').onclick=el('sclose').onclick=()=>{scriptOpen=!scriptOpen;paintScript();resetCam()};
el('npop').onclick=()=>{open(location.pathname+'?govornik','beops-govornik','width=560,height=920');notesOpen=false;paintNotes()};
el('lang').style.display='none';el('speak').title='Tekst izlaganja (N)';el('speak').setAttribute('aria-label','Tekst izlaganja');
if(speaker){body.classList.add('speaker');el('nclose').hidden=el('npop').hidden=true}
if(bus)bus.onmessage=({data})=>{
 if(data==='hello')return tell();
 quiet=true;clock=data.clock;
 if(data.cover!==cover||data.slide!==slide)data.cover?showCover():goTo(data.slide);
 if(data.dateIndex!==dateIndex){dateIndex=data.dateIndex;updatePins()}
 quiet=false;drawClock()
};
el('home').onclick=()=>{dateIndex=1;showCover()};
el('prev').onclick=()=>step(-1);el('go').onclick=el('next').onclick=()=>step(1);
el('menu').onclick=()=>rows(w[8],S.map(a=>a.name),cover?-1:slide,i=>goTo(i));
el('lang').onclick=()=>rows(w[29],['Srpski','English','Deutsch','中文'],Object.keys(words).indexOf(lang),i=>{lang=Object.keys(words)[i];paint()});
el('mode').onclick=()=>{if(free)return goTo(slide);cover=false;free=true;resetCam();paint()};
el('detail').onclick=()=>{
 if(cover)show(front[lang][0],'<h2>'+front[lang][1].replace('|',' ')+'</h2><p>'+front[lang][2]+'</p><p>'+w[19]+'</p>'+credit());
 else proof()
};
el('manual').onclick=()=>show(w[18],'<p>'+w[19]+'</p>'+credit());
el('theme').onclick=()=>{light=!light;paint()};
if(!document.fullscreenEnabled)el('full').style.display='none';
el('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
el('close').onclick=()=>panel.close();panel.onclick=e=>{if(e.target===panel)panel.close()};
el('reset').onclick=()=>resetCam();function zoom(f){target[4]=clamp(target[4]*f,1.05,15)}
el('plus').onclick=()=>zoom(.79);el('minus').onclick=()=>zoom(1.26);
function pan(dx,dy){
 const a=target[2],s=target[4]*.00165;
 target[0]=clamp(target[0]-s*(dx*Math.cos(a)+dy*Math.sin(a)),-7,8);
 target[1]=clamp(target[1]-s*(dy*Math.cos(a)-dx*Math.sin(a)),-7,7)
}
const fingers=new Map();
stage.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.0011,-.38,.38)))};
stage.oncontextmenu=e=>e.preventDefault();
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])};
stage.onpointermove=e=>{
 const old=fingers.get(e.pointerId);if(!old)return;
 const x=e.clientX,y=e.clientY,dx=x-old[0],dy=y-old[1];
 if(fingers.size===2){const [a,b]=[...fingers.values()].find(p=>p!==old);zoom(Math.max(1,Math.hypot(a-old[0],b-old[1]))/Math.max(1,Math.hypot(a-x,b-y)));pan(dx*.5,dy*.5)}
 else if(e.buttons===2||e.shiftKey)pan(dx,dy);
 else{target[2]-=dx*.006;target[3]=clamp(target[3]+dy*.005,.13,1.53)}
 fingers.set(e.pointerId,[x,y])
};
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>fingers.delete(e.pointerId);
onkeydown=e=>{
 if(panel.open||e.ctrlKey||e.metaKey||e.altKey)return;
 switch(e.key.toLowerCase()){
 case 'arrowright':case 'pagedown':step(1);break;case 'arrowleft':case 'pageup':step(-1);break;
 case 'home':showCover();break;case 'end':goTo(N-1);break;case 't':el('theme').click();break;case 'n':el('speak').click();break;
 case 'escape':free?goTo(slide):resetCam();break;case 'w':pan(0,65);break;case 's':pan(0,-65);break;case 'a':pan(65,0);break;case 'd':pan(-65,0);break;
 case '+':case '=':zoom(.8);break;case '-':zoom(1.25);break;default:return}e.preventDefault()
};
let portrait=mobile();
onresize=()=>{if(mobile()!==portrait){portrait=mobile();resetCam(true)}paint()};
function frame(ms){
 let elapsedMs=ms-frameTime;
 if(elapsedMs<30||document.hidden){requestAnimationFrame(frame);return}
 frameTime=ms;
 const f=reduced?1:1-Math.exp(-Math.min(95,elapsedMs)*.0068);
 let changed=dirty;dirty=false;
 view=view.map((v,i)=>{const d=target[i]-v;if(Math.abs(d)>.00008){changed=true;return v+d*f}return target[i]});
 if(!changed&&(reduced||panel.open||body.dataset.ready==='simple')){requestAnimationFrame(frame);return}
 let x=innerWidth,y=innerHeight,beside=false,under=scriptOpen&&!speaker&&!mobile(),sh=under?el('script').offsetHeight:0,phoneText=scriptOpen&&!speaker&&mobile(),off=free?[0,under?-.12:.055]:phoneText?[-.022,-.29]:mobile()?[-.022,-.18]:under?[.16,-.5*sh/y]:[.16,0];
 const project=renderScene(view,reduced?0:ms/1000,x,y,off,layer,light);
 needle.style.transform='rotate('+(-view[2])+'rad)';
 let taken=free?[[0,0,x,y*.15+88],[x-(mobile()?62:120),y*(mobile()?.65:.5)-100,x,y*(mobile()?.65:.5)+100]]:[];
 const aggregate=!free&&(!spatial.includes(chapter)||under&&chapter===5),gap=mobile()?10:14;
 let cursor=(mobile()?x*.47:beside?x*.7-226:x*.65)-(pins.reduce((n,p)=>n+p.width,0)+gap*(pins.length-1))/2;
 for(let {b,location:[a,z],width,height,small,y:h,side} of pins){
  let X,Y,ok,stem=small?26:mobile()?42:Math.min(y*.115,108),l,top,btm;
  if(side){
   const reach=mobile()?.27:.31;[X,Y,ok]=project(a+Math.cos(view[2])*reach,z-Math.sin(view[2])*reach,h);
   l=X;top=Y-height/2;btm=top+height;b.style.setProperty('--stem','0px')
  }else{
   if(aggregate){X=cursor+width/2;cursor+=width+gap;Y=under?(y-sh)*.6:y*(mobile()?.37:.56);ok=true;stem=0;b.classList.add('aggregate')}
   else [X,Y,ok]=project(a,z,h);
   if(!free&&mobile()&&chapter===5)stem=28;
   l=X-width/2;btm=Y-stem;top=btm-height;
   if(!small&&!aggregate&&taken.some(([q,t,u,v])=>q<l+width+8&&u>l-8&&v>top-6&&t<btm+6)){stem+=height+12;btm=Y-stem;top=btm-height}
   b.style.setProperty('--stem',stem+'px')
  }
  let r=l+width;
  let visible=ok&&l>(mobile()||free?4:beside?x*.395:x*.414)&&r<x-(free?10:mobile()?(side?6:46):beside?452:80)&&top>(mobile()?64:y*.114)&&(side?btm:Y)<(under?y-sh-(free?24:28):y*(mobile()&&!free?.545:.875))&&!taken.some(([q,t,u,v])=>q<r+4&&u>l-4&&v>top-4&&t<btm+4);
  b.style.display=visible?'':'none';if(!visible)continue;
  taken.push([l,top,r,btm]);b.style.transform='translate('+Math.round(l)+'px,'+Math.round(top)+'px)'
 }
 requestAnimationFrame(frame)
}
showCover(true);
if(bus&&speaker)bus.postMessage('hello');
(async()=>{
 if(speaker){body.dataset.ready='speaker';return}
 try{
  if(!el('city').getContext('webgl2',{antialias:true}))throw new Error('WebGL2');
  renderScene=(await import('./world.js?v=5')).init(el('city'));body.dataset.ready='3d';
 }catch(err){
  console.warn('Simplified view',err.message);
  let canvas=document.createElement('canvas');canvas.id='city';el('city').replaceWith(canvas);
  renderScene=(await import('./simple.js?v=5')).init(canvas);body.dataset.ready='simple';
 }
 requestAnimationFrame(frame)
})();
