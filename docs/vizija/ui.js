'use strict';
const $=s=>document.querySelector(s),el=s=>$('#'+s),panel=el('panel'),stage=el('stage'),needle=el('needle'),body=document.body;
const icons={sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',menu:'M3 6h18M3 12h18M3 18h18',right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M5 5l14 14M5 19 19 5',compass:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M16.6 7.4l-3.2 6-6 3.2 3.2-6Z',info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10v.5',mouse:'M5 10a7 7 0 0 1 14 0v4a7 7 0 0 1-14 0ZM12 7v4',back:'M10 5 3 12l7 7M3 12h12q6 0 6 6'};
const icon=n=>'<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[n]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon));
const coords=([lon,lat])=>[(lon-20.43)*79,(44.815-lat)*111],blocks=snapshot.blocks.map(coords);
const labels=['Dorćol','Vračar','Blok 33','Novi Beograd','Belvil','Ušće','Zemun','Beograd na vodi','Košutnjak','Ada','Mirijevo','Krnjača'];
const views=[[-.94,.19,-1.1,.46,5.4,.32],[-.15,-.2,-.35,.73,8.6,.24],[.47,-.43,.49,.35,5.3,.36],[-1.79,.16,-1.43,.77,4,.24],[.35,-.3,-2.13,.34,6.8,.5],[-.66,2.44,-2.13,.72,7,.24],[.85,.1,-.49,.29,4.5,.36],[.02,-.2,.79,.51,7.2,.28],[-1.8,-.6,-2.62,1.12,4,.05],[-.9,.32,-1.1,.39,5.8,.37]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pad=n=>String(n).padStart(2,'0');
const mobile=()=>innerWidth<=1024&&innerHeight>innerWidth;
let lang='sr',w=words.sr,chapter=0,dateIndex=1,free=false,layer=0,light=false,target,view,pins=[],renderScene,frameTime=0,dirty=true;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function number(x,n=2){return x.toFixed(n).replace('.',lang==='sr'||lang==='de'?',':'.')}
const temp=x=>number(x)+' °C',fmt=s=>new Date(s+'T12:00Z').toLocaleDateString(lang==='sr'?'sr-Latn':lang,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
function show(title,html){$('section').innerHTML='<div class="kicker">'+title+'</div>'+html;panel.showModal();panel.scrollTop=0}
const credit=()=>(body.dataset.ready==='simple'?'<p>'+w[28]+'</p>':'')+'<p class="stamp">'+w[24]+' · 12.12.2026 · 12:36 UTC<br>'+w[25]+'</p><small>BEOPS · Semir Poturak & Darinka Golubović Matić<br>CC BY 4.0 · <a href="https://github.com/3esign/beops" target="_blank" rel="noopener noreferrer">'+w[44]+' ↗</a></small>';
function proof(i=chapter){
 const [name,h,p,more,src]=story[lang][i],paired=i===0||i===3;
 show(name,'<h2>'+h.replace('|',' ')+'</h2><p>'+more+'</p>'+(paired?'<output id="reading"></output><div id="bars"></div><input id="range" type="range" min="0" max="42" aria-label="'+w[27]+'"><small>'+w[30]+' '+method[lang]+'</small>':'')+'<p class="stamp">'+src+'</p>'+credit());
 if(paired){
  let bars=el('bars'),r=el('range');
  function choose(n){
   dateIndex=n;let [date,a,b,d,k]=snapshot.pairs[n];r.value=n;
   el('reading').innerHTML=fmt(date)+' · Landsat '+k+' · <b class="value">+'+temp(d)+'</b><br>Belvil '+temp(a)+' / Blok 33 '+temp(b);
   [...bars.children].forEach((el,j)=>el.classList.toggle('sel',j===n));updatePins()
  }
  snapshot.pairs.forEach(([date,a,b,d],n)=>{let btt=document.createElement('button');btt.title=fmt(date)+' +'+temp(d);btt.innerHTML='<i style="height:'+d*16+'%"></i>';btt.onclick=()=>choose(n);bars.append(btt)});
  r.oninput=()=>choose(+r.value);choose(dateIndex)
 }
}
function rows(title,items,selected,choose){
 show(title,'<h2>BEOPS</h2>'+items.map((v,j)=>'<button class="row '+(j===selected?'sel':'')+'"><b>'+pad(j+1)+'</b>'+v+'</button>').join(''));
 document.querySelectorAll('.row').forEach((b,j)=>b.onclick=()=>{panel.close();choose(j)})
}
function makePin(i,name,val,hot,click,small=false,location=blocks[i]){
 let b=document.createElement('button');b.className='pin'+(hot?' hot':'')+(small?' mini':'');b.innerHTML=name+'<strong>'+val+'</strong>';b.onclick=click;el('pins').append(b);
 pins.push({b,location,width:b.offsetWidth,height:b.offsetHeight,small})
}
function updatePins(){
 dirty=true;pins=[];el('pins').replaceChildren();
 let pair=snapshot.pairs[dateIndex];
 el('stamp').hidden=free||![0,3,9].includes(chapter);
 el('stamp').innerHTML=w[20]+' · Landsat '+pair[4]+' · '+fmt(pair[0])+' <span>+'+temp(pair[3])+'</span>';
 el('stamp').onclick=()=>proof(3);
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
 switch(chapter){
 case 0:case 3:case 9:add(4,'Belvil',temp(pair[1]),true);add(2,'Blok 33',temp(pair[2]));break;
 case 2:add(5,34,'15 / 16');break;
 case 4:add(5,35,'219');add(7,36,'150',true);break;
 case 5:add(4,'Belvil','NDVI '+number(.25),true);add(8,'Košutnjak','NDVI '+number(.706,3));break;
 case 6:add(7,'BSS','−'+number(.013,3),true);break;
 case 7:add(5,41,'852');break;
 case 8:add(2,39,'22');break
 }
}
function resetCam(immediate=false){
 target=views[chapter].slice();if(free){target=[-.35,.1,-1.09,.74,7.9,.12]}
 if(!free&&!mobile()&&innerWidth/innerHeight<1.53)target[4]*=1.53*innerHeight/innerWidth;
 if(mobile()){
  if(!free&&[0,3,9].includes(chapter)){
   target[0]=-1.48;target[1]=.29;target[4]=Math.max(6.6,4.05*innerHeight/innerWidth)
  }else if(chapter===5&&!free){target[0]=-.74;target[1]=2.6;target[2]=-2.23;target[4]=Math.max(8.6,4.9*innerHeight/innerWidth)}
  else target[4]*=1.32
 }
 if(!view||immediate)view=target.slice();
 else target[2]+=Math.round((view[2]-target[2])/(2*Math.PI))*2*Math.PI;
 dirty=true
}
function goTo(n,immediate=false){
 chapter=(n+10)%10;free=false;layer=[0,1,2,0,2,0,2,2,0,0][chapter];resetCam(immediate);paint()
}
function paint(){
 w=words[lang];document.documentElement.lang=lang==='sr'?'sr-Latn':lang;document.title='BEOPS · '+story[lang][0][1].replace('|',' ');
 const [name,h,p]=story[lang][chapter],question=[1,4,6,8].includes(chapter);
 body.classList.toggle('explore',free);body.classList.toggle('day',light);
 el('chapter').textContent=pad(chapter+1)+'  /  '+name;
 el('heading').innerHTML=h.replace('|',lang==='zh'?'<br>':' <br>')+'<span>'+(question?'?':'.')+'</span>';
 el('heading').style.fontSize='';let sz=parseFloat(getComputedStyle(el('heading')).fontSize);
 while((el('heading').scrollHeight>sz*(mobile()?2.15:2.05)||el('heading').scrollWidth>el('heading').clientWidth+1)&&sz>25){el('heading').style.fontSize=--sz+'px'}
 el('intro').textContent=p;el('go').innerHTML=w[chapter===0?0:chapter===9?2:1]+icon('right');
 el('detail').innerHTML=icon('info')+w[chapter===0||chapter===9?3:4];el('num').textContent=pad(chapter+1);
 el('mode').innerHTML=icon(free?'back':'compass')+w[free?6:5];
 el('manual').innerHTML=icon('mouse')+w[7];el('manual').title=w[18];el('lang').textContent=lang.toUpperCase();
 el('theme').innerHTML=icon(light?'moon':'sun');
 ['menu','lang','theme','full','reset','plus','minus','prev','next','close'].forEach((id,i)=>{el(id).title=w[8+i];el(id).setAttribute('aria-label',w[8+i])});
 el('rail').replaceChildren();story[lang].forEach(([name],i)=>{let b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.className=i<=chapter?'on':'';if(i===chapter)b.setAttribute('aria-current','step');b.onclick=()=>goTo(i);el('rail').append(b)});
 el('layers').replaceChildren();[0,1,2].forEach(n=>{let b=document.createElement('button');b.textContent=w[20+n];b.className=n===layer?'sel':'';b.onclick=()=>{layer=n;paint()};el('layers').append(b)});
 el('tip').textContent=layer===0?w[26]+' · 2024–26':layer===1?w[33]+' · 31':w[23];updatePins()
}
el('home').onclick=()=>{dateIndex=1;goTo(0)};
el('prev').onclick=()=>goTo(chapter-1);el('go').onclick=el('next').onclick=()=>goTo(chapter+1);
el('menu').onclick=()=>rows(w[8],story[lang].map(a=>a[0]),chapter,i=>goTo(i));
el('lang').onclick=()=>rows(w[29],['Srpski','English','Deutsch','中文'],Object.keys(words).indexOf(lang),i=>{lang=Object.keys(words)[i];paint()});
el('mode').onclick=()=>{if(free)return goTo(chapter);free=true;resetCam();paint()};
el('detail').onclick=()=>{if(chapter===0){show('BEOPS','<h2>Belgrade Evidence Observatory for Public Signals</h2><p>'+story[lang][0][3]+'</p><p>'+w[30]+'</p><button id="pairOpen" class="row value">'+w[27]+' →</button><p>'+w[19]+'</p>'+credit());el('pairOpen').onclick=()=>{panel.close();proof(0)}}else proof()};el('manual').onclick=()=>show(w[18],'<p>'+w[19]+'</p>'+credit());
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
 case 'arrowright':case 'pagedown':goTo(chapter+1);break;case 'arrowleft':case 'pageup':goTo(chapter-1);break;
 case 'home':goTo(0);break;case 'end':goTo(9);break;case 't':el('theme').click();break;
 case 'escape':free?goTo(chapter):resetCam();break;case 'w':pan(0,65);break;case 's':pan(0,-65);break;case 'a':pan(65,0);break;case 'd':pan(-65,0);break;
 case '+':case '=':zoom(.8);break;case '-':zoom(1.25);break;default:return}e.preventDefault()
};
let portrait=mobile();
onresize=()=>{if(mobile()!==portrait){portrait=mobile();resetCam(true)}paint()};
function frame(ms){
 let elapsed=ms-frameTime;
 if(elapsed<30||document.hidden){requestAnimationFrame(frame);return}
 frameTime=ms;
 const f=reduced?1:1-Math.exp(-Math.min(95,elapsed)*.0068);
 let changed=dirty;dirty=false;
 view=view.map((v,i)=>{const d=target[i]-v;if(Math.abs(d)>.00008){changed=true;return v+d*f}return target[i]});
 if(!changed&&(reduced||panel.open||body.dataset.ready==='simple')){requestAnimationFrame(frame);return}
 let x=innerWidth,y=innerHeight,off=free?[0,.055]:mobile()?[-.022,-.18]:[.16,0];
 const project=renderScene(view,reduced?0:ms/1000,x,y,off,layer,light);
 needle.style.transform='rotate('+(-view[2])+'rad)';
 let taken=free?[[0,0,x,y*.15+88],[x-(mobile()?62:120),y*(mobile()?.65:.5)-100,x,y*(mobile()?.65:.5)+100]]:[];
 for(let {b,location:[a,z],width,height,small} of pins){
  let [X,Y,ok]=project(a,z),stem=small?26:mobile()?42:Math.min(y*.115,108);
  
  if(!free&&chapter!==0&&chapter!==3&&chapter!==5&&chapter!==9){if(chapter!==4){X=x*(mobile()?.48:.65);Y=y*(mobile()?.375:.56);ok=true}else{X=x*(b.classList.contains('hot')?(mobile()?.663:.754):(mobile()?.27:.555));Y=y*(mobile()?.39:.56);ok=true}}
  let l=X-width/2,r=l+width;
  const aggregate=!free&&![0,3,5,9].includes(chapter);
  if(aggregate){stem=0;b.classList.add('aggregate')}
  if(!free&&mobile()&&chapter===5)stem=28;
  if(aggregate&&mobile())Y=y*.37;
  let btm=Y-stem,top=btm-height;
  if(!small&&taken.some(([q,t,u,v])=>q<r+8&&u>l-8&&v>top-6&&t<btm+6)){stem+=height+12;btm=Y-stem;top=btm-height}
  let visible=ok&&l>(mobile()||free?4:x*.414)&&r<x-(free?10:mobile()?46:80)&&top>(mobile()?64:y*.114)&&Y<y*(mobile()&&!free?.545:.875)&&!taken.some(([q,t,u,v])=>q<r+4&&u>l-4&&v>top-4&&t<btm+4);
  b.style.display=visible?'':'none';if(!visible)continue;
  taken.push([l,top,r,btm]);b.style.transform='translate('+Math.round(l)+'px,'+Math.round(top)+'px)';b.style.setProperty('--stem',stem+'px')
 }
 requestAnimationFrame(frame)
}
goTo(0,true);
(async()=>{
 try{
  if(!el('city').getContext('webgl2',{antialias:true}))throw new Error('WebGL2');
  renderScene=(await import('./world.js')).init(el('city'));body.dataset.ready='3d';
 }catch(err){
  console.warn('Simplified view',err.message);
  let canvas=document.createElement('canvas');canvas.id='city';el('city').replaceWith(canvas);
  renderScene=(await import('./simple.js')).init(canvas);body.dataset.ready='simple';
 }
 requestAnimationFrame(frame)
})();
