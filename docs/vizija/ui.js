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
const stackY=[.4,.75];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pad=n=>String(n).padStart(2,'0');
const mobile=()=>innerWidth<=1024&&innerHeight>innerWidth;
let lang='sr',w=words.sr,chapter=0,cover=true,dateIndex=1,free=false,layer=0,light=false,target,view,pins=[],renderScene,frameTime=0,dirty=true;
let scriptOpen=!speaker&&new URLSearchParams(location.search).has('tekst'),notesOpen=speaker,quiet=false,clock={run:false,t0:0,acc:0},sayStep=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const bus=self.BroadcastChannel?new BroadcastChannel('beops-vizija-v8'):null;
function tell(){if(bus&&!quiet)bus.postMessage({cover,slide,dateIndex,clock})}
function number(x,n=2){return x.toFixed(n).replace('.',lang==='sr'||lang==='de'?',':'.')}
const temp=x=>number(x)+' °C',fmt=s=>new Date(s+'T12:00Z').toLocaleDateString(lang==='sr'?'sr-Latn':lang,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
function show(title,html){$('section').innerHTML='<div class="kicker">'+title+'</div>'+html;panel.showModal();panel.scrollTop=0}
const credit=()=>(body.dataset.ready==='simple'?'<p>'+w[28]+'</p>':'')+'<p class="stamp">'+w[24]+' · 13.12.2026 · 19:37 UTC<br>'+w[25]+'</p><small>BEOPS · Darinka Golubović Matić & Semir Poturak<br>CC BY 4.0 · <a href="https://github.com/3esign/beops" target="_blank" rel="noopener noreferrer">'+w[44]+' ↗</a></small>';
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
 const {name,more,src,widget:wd}=S[k],paired=wd==='pairs';
 show(w[4],'<h2>'+name+'</h2><p>'+more+'</p>'+(paired?'<output id="reading"></output><div id="bars"></div><input id="range" type="range" min="0" max="42" aria-label="'+w[27]+'"><small>'+w[30]+' '+method[lang]+'</small>':'')+(wd==='dn'?dayNight():'')+(wd==='tbl'?samples():'')+(wd==='air'?samples()+airTable():'')+(wd==='air2'?airTable():'')+'<p class="stamp">'+src+'</p>'+credit());
 if(paired){
  let bars=el('bars'),r=el('range');
  function choose(n){
   dateIndex=n;let [date,a,b,d,k]=snapshot.pairs[n];r.value=n;
   el('reading').innerHTML=fmt(date)+' · Landsat '+k+' · <b class="value">+'+temp(d)+'</b><br>Belvil '+temp(a)+' / Blok 33 '+temp(b);
   [...bars.children].forEach((el,j)=>el.classList.toggle('sel',j===n));updatePins();readPair(n);tell()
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
 
 if(cover)return;
 if(free&&layer===0){
  [4,2,8,0,6,7,9,5,1,3,11,10].forEach(i=>makePin(i,labels[i],temp(snapshot.blocks[i][2]),snapshot.blocks[i][2]>40,()=>{
    let [lon,lat,c,n]=snapshot.blocks[i];show(w[26]+' · 2024–26','<h2>'+labels[i]+' · '+temp(c)+'</h2><p>'+w[31]+' · NDVI '+number(n,3)+'<br>'+lat+'° N · '+lon+'° E</p><p>'+w[30]+'</p>'+credit())
  },true));return
 }
 if(free){
  if(layer===1){
   snapshot.stations.filter(s=>s[2]==='reference').forEach((s,i)=>makePin(0,'REF',pad(i+1),false,()=>show(w[33],'<h2>'+s[1]+'° N · '+s[0]+'° E</h2><p>'+s[3]+' · mapa-lite</p>'+credit()),true,coords(s)))
  }else for(let i of [5,0,7,6,4,8,9])makePin(i,labels[i],'↗',false,()=>{target[0]=blocks[i][0];target[1]=blocks[i][1];target[4]=3.5},true);
  return
 }
 const id=S[slide].id;
 if(['hook','form','forest'].includes(id)){
  for(const i of [4,id==='forest'?8:2])makePin(i,labels[i],'',i===4,proof.bind(null,slide))
 }
 if(id==='plan')stackY.forEach((h,i)=>makePin(4,i?'NDVI':'Površina','',!i,proof.bind(null,slide),false,blocks[4],h,true))
}
function resetCam(immediate=false){
 const id=cover?'cover':S[slide].id;
 target=cover?[-.45,.3,-.95,.58,7.4,.2]:views[chapter].slice();
 if(free)target=[-.35,.1,-1.09,.74,7.9,.12];
 else if(['hook','form','forest'].includes(id)){
  const [x,z]=blocks[4],[u,v]=blocks[id==='forest'?8:2];
  target=[(x+u)/2,(z+v)/2,id==='forest'?2.03:id==='form'?-1.27:-.99,id==='form'?.81:.46,id==='forest'?10.7:5.25,.19]
 }else if(id==='plan')target=[...blocks[4],2.18,.46,2.73,.48];
 else if(id==='learn')target=[-.7,.32,-1.08,.43,6.8,.3];
 if(!free){
  const ratio=stage.clientWidth/stage.clientHeight;
  target[4]*=mobile()&&!scriptOpen?1.42:Math.max(1,1.68/ratio)
 }
 if(!view||immediate)view=target.slice();
 else target[2]+=Math.round((view[2]-target[2])/(2*Math.PI))*2*Math.PI;
 dirty=true
}

function goTo(n,immediate=false){
 if(n!==slide||cover)dateIndex=1;cover=false;slide=(n+N)%N;chapter=S[slide].scene;free=false;layer=S[slide].layer??[0,1,2,0,2,0,2,2,0,0][chapter];resetCam(immediate);paint();tell()
}
function showCover(immediate=false){
 cover=true;free=false;slide=0;dateIndex=1;chapter=0;layer=0;resetCam(immediate);paint();tell()
}
function step(d){
 if(cover){if(d>0)goTo(0)}
 else if(d<0&&slide===0||d>0&&slide===N-1)showCover();
 else goTo(slide+d)
}
function paint(){
 const i=cover?0:slide+1,cur=S[slide],cv=front.sr;
 const [chapterText,source,content]=frames[i];
 document.title=cover?cv[1].replace('|',' '):'BEOPS · '+pad(i)+' · '+cur.name;
 body.classList.toggle('explore',free);body.classList.toggle('day',light);body.classList.toggle('cover',cover);
 body.classList.toggle('chart',!free&&!cover&&!!cur.chart);
 body.dataset.scene=cover?'cover':cur.id;
 body.classList.toggle('finish',!free&&!cover&&cur.id==='learn');wake();
 el('chapter').textContent=free?'Istraži grad':chapterText;
 el('source').textContent=source;
 $('main').innerHTML=(cover?'':'<h1>'+cur.name+'</h1>')+content;
 if(!free&&el('plot'))makePlot();
 el('detail').innerHTML=icon('info')+'<span>'+w[cover?3:4]+'</span>';el('detail').title=w[cover?3:4];el('detail').setAttribute('aria-label',el('detail').title);
 el('num').textContent=pad(i);el('total').textContent=pad(N);

 el('mode').innerHTML=icon(free?'back':'compass')+w[free?6:5];
 el('manual').title=w[18];el('manual').setAttribute('aria-label',w[18]);
 el('theme').innerHTML=icon(light?'moon':'sun');
 ['menu','lang','theme','full','reset','plus','minus','prev','next','close'].forEach((id,i)=>{el(id).title=w[8+i];el(id).setAttribute('aria-label',w[8+i])});
 el('speak').title=extra[lang].notes;el('speak').setAttribute('aria-label',extra[lang].notes);
 el('rail').replaceChildren();S.forEach(({name},i)=>{let b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.className=!cover&&i<=slide?'on':'';if(!cover&&i===slide)b.setAttribute('aria-current','step');b.onclick=()=>goTo(i);el('rail').append(b)});
 el('layers').replaceChildren();[0,1,2].forEach(n=>{let b=document.createElement('button');b.textContent=w[20+n];b.className=n===layer?'sel':'';b.onclick=()=>{layer=n;paint()};el('layers').append(b)});
 el('tip').textContent=layer===0?w[26]+' · 2024–26':layer===1?w[33]+' · 31':w[23];updatePins();paintNotes();paintScript()
}
// ---- govornički panel (tekst je na srpskom, jeziku izlaganja)
const starts=talkAll.reduce((a,n)=>[...a,a.at(-1)+n.sec],[0]);
const mmss=s=>pad(Math.floor(s/60))+':'+pad(Math.floor(s%60));
const elapsed=()=>(clock.acc+(clock.run?Date.now()-clock.t0:0))/1000;
const who=k=>'<i class="who '+k+'">'+(k==='D'?'DARINKA':'SEMIR')+'</i>';
const words_=t=>t.say.reduce((a,x)=>a+x[1].split(/<br>|\s+/).filter(s=>/[\p{L}\p{N}]/u.test(s)).length,0);
function speech(n){
 return n.say.map(([k,t])=>t.split('<br>').map((p,j)=>'<p class="say">'+(!j?who(k):'')+'<span>'+p+'</span></p>').join('')).join('')+'<h3>'+(n===talkAll.at(-1)?'Završnica':'Sledi')+'</h3><p class="hand">'+n.hand+'</p>'
}
function guide(n){
 return '<h3>Na ekranu</h3><p>'+n.see+'</p><h3>Za govornike</h3><p class="guard">'+n.guard+'</p>'+(n.click?'<p>'+n.click+'</p>':'')
}
function paintNotes(){
 const N=el('notes');N.hidden=!notesOpen;if(!notesOpen)return;
 const i=cover?0:slide+1,n=talkAll[i];
 el('ntext').innerHTML='<div class="nhead"><b>'+pad(i)+'</b>'+n.t+'</div><div class="nmeta"><span>'+mmss(starts[i])+'–'+mmss(starts[i+1])+'</span></div>'+speech(n)+guide(n);
 el('ntext').scrollTop=0;drawClock()
}
function paintScript(){
 const B=el('script');B.hidden=!scriptOpen||speaker;body.classList.toggle('script',!B.hidden);dirty=true;
 el('speak').classList.toggle('sel',!B.hidden);if(B.hidden)return;
 const i=cover?0:slide+1,n=talkAll[i];
 el('smeta').innerHTML='<b>'+pad(i)+' / '+pad(N)+'</b><div class="sname">'+n.t+'</div><div class="nmeta"><span>'+mmss(starts[i])+'–'+mmss(starts[i+1])+'</span><span>'+words_(n)+' reči</span></div><button class="sbtn" id="pop">Govornički prozor '+icon('pop')+'</button>';
 el('pop').onclick=()=>el('npop').click();
 el('ssay').innerHTML=speech(n);
 el('sside').innerHTML=guide(n);
 for(const node of [B,...B.children])node.scrollTop=0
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
el('speak').onclick=el('sclose').onclick=()=>{scriptOpen=!scriptOpen;paintScript();resetCam();updatePins()};
el('npop').onclick=()=>{open(location.pathname+'?govornik','beops-govornik','width=560,height=920');tell()};
el('lang').style.display='none';el('speak').title='Tekst izlaganja (N)';el('speak').setAttribute('aria-label','Tekst izlaganja');
if(speaker){body.classList.add('speaker');el('nclose').hidden=el('npop').hidden=true}
if(bus)bus.onmessage=({data})=>{
 if(data==='hello'){if(!speaker)tell();return}
 quiet=true;clock=data.clock;
 if(data.cover!==cover||data.slide!==slide)data.cover?showCover():goTo(data.slide);
 if(data.dateIndex!==dateIndex){dateIndex=data.dateIndex;updatePins();readPair(dateIndex)}
 quiet=false;drawClock()
};
el('home').onclick=()=>{dateIndex=1;showCover()};
el('prev').onclick=()=>step(-1);el('next').onclick=()=>step(1);
el('menu').onclick=()=>rows(w[8],S.map(a=>a.name),cover?-1:slide,i=>goTo(i));
el('lang').onclick=()=>rows(w[29],['Srpski','English','Deutsch','中文'],Object.keys(words).indexOf(lang),i=>{lang=Object.keys(words)[i];paint()});
let fromCover=false;
el('mode').onclick=()=>{if(free)return fromCover?showCover():goTo(slide);fromCover=cover;cover=false;free=true;resetCam();paint()};
el('detail').onclick=()=>{
 if(cover)show(front[lang][0],'<h2>'+front[lang][1].replace('|',' ')+'</h2><p>'+front[lang][2]+'</p><p>'+w[19]+' N otvara govor. P otvara govornički prozor u istom pregledaču. Na grafikonu 08 dodirni stub ili koristi strelice gore i dole.'+'</p>'+credit());
 else proof()
};
el('manual').onclick=()=>show(w[18],'<p>'+w[19]+' N otvara govor. P otvara govornički prozor u istom pregledaču. Na grafikonu 08 dodirni stub ili koristi strelice gore i dole.'+'</p>'+credit());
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
 if(e.key===' '&&e.target===body){e.preventDefault();if(!panel.open)step(1);return}
 if(panel.open||e.ctrlKey||e.metaKey||e.altKey)return;
 switch(e.key.toLowerCase()){
 case 'arrowright':case 'pagedown':step(1);break;case 'arrowleft':case 'pageup':step(-1);break;
 case 'p':if(!speaker)el('npop').click();break;case 'home':showCover();break;case 'end':goTo(N-1);break;case 't':el('theme').click();break;case 'n':el('speak').click();break;
 case 'escape':free?el('mode').click():resetCam();break;case 'w':pan(0,65);break;case 's':pan(0,-65);break;case 'a':pan(65,0);break;case 'd':pan(-65,0);break;
 case '+':case '=':zoom(.8);break;case '-':zoom(1.25);break;default:return}e.preventDefault()
};
onresize=()=>{resetCam(true);updatePins()};
function frame(ms){
 let elapsedMs=ms-frameTime;
 if(elapsedMs<30||document.hidden){requestAnimationFrame(frame);return}
 frameTime=ms;
 const f=reduced?1:1-Math.exp(-Math.min(95,elapsedMs)*.0068);
 let changed=dirty;dirty=false;
 view=view.map((v,i)=>{const d=target[i]-v;if(Math.abs(d)>.00008){changed=true;return v+d*f}return target[i]});
 if(!changed&&(body.classList.contains('chart')||reduced||panel.open||body.dataset.ready==='simple')){requestAnimationFrame(frame);return}
 const x=stage.clientWidth,y=stage.clientHeight,portrait=mobile()&&!scriptOpen;
 const off=free?[0,.06]:portrait?[0,.25]:mobile()&&S[slide].id==='plan'?[.20,.045]:[.237,.045];
 const project=renderScene(view,reduced?0:ms/1000,x,y,off,layer,light);
 needle.style.transform='rotate('+(-view[2])+'rad)';
 const taken=[];
 for(const {b,location:[a,z],width,height,small,y:h,side} of pins){
  const [X,Y,ok]=project(a,z,h);
  let stem=small?26:side?0:Math.min(y*.105,98);
  let l=X-width/2,top=Y-stem-height;
  if(side){l=X+Math.min(84,x*(mobile()?.047:.072));top=Y-height/2;b.style.setProperty('--reach',(l-X)+'px')}
  const r=l+width,btm=top+height;
  b.style.setProperty('--stem',stem+'px');
  const visible=ok&&l>(free||portrait?4:x*.465)&&r<x-6&&top>(free?y*.15+81:portrait?y*.52:y*.13)&&Y<y*.84&&!taken.some(([q,t,u,v])=>q<r+4&&u>l-4&&v>top-4&&t<btm+4);
  b.style.display=visible?'':'none';if(!visible)continue;
  taken.push([l,top,r,btm]);b.style.transform='translate('+Math.round(l)+'px,'+Math.round(top)+'px)'
 }


 requestAnimationFrame(frame)
}
let idleTimer;
function wake(){
 body.classList.remove('still');clearTimeout(idleTimer);
 if(body.classList.contains('finish'))idleTimer=setTimeout(()=>body.classList.add('still'),3400)
}
for(const event of ['pointermove','pointerdown','keydown','focusin'])addEventListener(event,()=>{if(body.classList.contains('finish'))wake()},{passive:true});
new ResizeObserver(()=>{if(!speaker){resetCam(true);updatePins()}}).observe(stage);

quiet=true;showCover(true);quiet=false;
if(bus&&speaker)bus.postMessage('hello');
(async()=>{
 if(speaker){body.dataset.ready='speaker';return}
 try{
  if(!el('city').getContext('webgl2',{antialias:true}))throw new Error('WebGL2');
  renderScene=(await import('./world.js?v=70')).init(el('city'));body.dataset.ready='3d';
 }catch(err){
  console.warn('Simplified view',err.message);
  let canvas=document.createElement('canvas');canvas.id='city';el('city').replaceWith(canvas);
  renderScene=(await import('./simple.js?v=70')).init(canvas);body.dataset.ready='simple';
 }
 requestAnimationFrame(frame)
})();
