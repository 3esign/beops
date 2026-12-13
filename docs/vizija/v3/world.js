import * as T from '../../mozak/three.module.min.js';
export function init(canvas){
const gl=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
const scene=new T.Scene(),cam=new T.PerspectiveCamera(44,1,.025,45),V=T.Vector3,pt=new V();
let seed=328,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const U={distanceScale:{value:1},lightMode:{value:0},tick:{value:0},mode:{value:0},dayGap:{value:1}};
function mesh(geo,vert,frag,opts={}){
 const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:U,vertexShader:vert,fragmentShader:frag,...opts}));scene.add(m);return m;
}
const sky=mesh(new T.SphereGeometry(34,32,16),'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',`
uniform float lightMode;varying vec3 dir;
void main(){float y=normalize(dir).y;vec3 c=mix(vec3(.077,.237,.35),vec3(.012,.034,.078),smoothstep(-.12,.24,y));gl_FragColor=vec4(mix(c,vec3(.88,.94,1.),lightMode),1.);}`,{side:T.BackSide,depthWrite:false});
const river=[[-13,7],[-6,3.5],[-3.5,2.5],[-1.1,1.95],[.08,1.45],[.85,.83],[1.22,.1],[1.30,-.59],[1.,-1.04],[.44,-1.65]];
const danube=[[-13,-12],[-6,-6.7],[-3.1,-4.9],[-1.55,-3.35],[.44,-1.65],[2.35,-1.96],[5.15,-2.36],[13,-2.3]];
const paths=[river,danube].map((r,i)=>new T.CatmullRomCurve3(r.map(([x,z])=>new V(x,0,z))).getPoints(90));
const size=2048;
function surface(){
 const c=document.createElement('canvas');c.width=c.height=size;
 const g=c.getContext('2d');g.fillStyle='#101e31';g.fillRect(0,0,size,size);g.translate(size/2,size/2);g.scale(size/20,size/20);
 const line=(p,col,w)=>{g.beginPath();p.forEach(({x,z})=>g.lineTo(x,z));g.strokeStyle=col;g.lineWidth=w;g.stroke()};
 g.lineCap='round';g.lineJoin='round';
 paths.forEach((p,i)=>line(p,'#000000',i?.83:.47));
 const mask=g.getImageData(0,0,size,size).data;
 function dry(x,z){return mask[4*(Math.floor((z/20+.5)*size)*size+Math.floor((x/20+.5)*size))]>0}
 for(let i=-58;i<=58;i++){
  for(let a=0;a<2;a++){
   const p=[];for(let j=-58;j<=58;j++){let [x,z]=a?[i*.18,j*.18]:[j*.18,i*.18];p.push({x,z})}
   let major=i%5===0,amber=(i+3*a)%10===0;
   line(p,amber?'#77513c':major?'#315e78':'#1d3852',major?.028:.015);
   if(major)line(p,amber?'#ffbe77':'#59a0b9',.007);
  }
 }
 paths.forEach((p,i)=>{let w=i?.75:.39;
 for(const [d,col] of [[.13,'#244b61'],[.085,'#d7ab75'],[.063,'#275a74'],[.02,'#50afc6'],[0,'#093a59'],[-.05,'#082c47'],[-.13,'#09243d']])line(p,col,w+d)});
 const tex=new T.CanvasTexture(c);tex.flipY=false;tex.anisotropy=4;U.map={value:tex};
 return dry;
}
const dry=surface();
const common=`uniform float lightMode,tick,mode,dayGap,distanceScale;
varying vec3 p;varying float depth;
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec3 fog(vec3 col){
 float d=1.-exp(-pow(max(depth*distanceScale-3.,0.)*.136,1.65));d=max(d,smoothstep(6.35,9.8,max(abs(p.x),abs(p.z))));
 vec3 haze=mix(vec3(.054,.175,.275),vec3(.86,.934,.98),lightMode);
 return mix(col,haze,d);
}
float heat(){return max(exp(-length(p.xz-vec2(-1.68,1.032)) * 2.65)*dayGap,exp(-length(p.xz-vec2(-1.83,-.622))*3.)*.35);}
`;
let floor=new T.PlaneGeometry(20,20);floor.rotateX(-Math.PI/2);
mesh(floor,common+`void main(){p=position;vec4 v=modelViewMatrix*vec4(p,1.);depth=-v.z;gl_Position=projectionMatrix*v;}`,common+`
uniform sampler2D map;
void main(){
 vec3 col=texture2D(map,p.xz/20.+.5).rgb;
 if(col.b>col.r*5. && col.g>.115){
  float d=hash(floor(p.xz*vec2(180.,38.)+vec2(tick*.85,0.)));
  col+=vec3(.08,.32,.42)*pow(d,9.)*(.33+.67*sin(4.*p.z+tick*.6)*sin(4.*p.z+tick*.6));
 }
 col=mix(col,(col.b>col.r*3.?vec3(.37,.65,.76)+col*.22:vec3(.71,.81,.88)-col*.77),lightMode);
 if(mode==0.) col+=vec3(.86,.19,.025)*heat()*.84;
 gl_FragColor=vec4(fog(col),1.);
}`);
let boxes=[],roads=[],warm=[],cool=[];
function box(x,z,w,d,h,y=0,type=0){boxes.push([x,z,w,d,h,y,rand(),type])}
for(let i=-43;i<=43;i++)for(let j=-43;j<=43;j++){
 const cx=i*.18+.09,cz=j*.18+.09;
 if(!dry(cx,cz)||rand()<.075||(cz< -2.55 && cz<cx*.57-2.55 && rand()<.88))continue;
 const central=Math.hypot(cx-.2,cz);
 let tall=rand(),park=rand()<.07;
 for(let k=0;k<4;k++){
  let x=cx+(k%2-.5)*.076,z=cz+((k>>1)-.5)*.076;
  if(!dry(x,z)||rand()<.17||park)continue;
  let w=.031+rand()*.036,d=.034+rand()*.035;
  let h=.023+rand()**2*.118+(tall>.9&&central<5?rand()*.185:0);
  if(central>4)h*=.59;
  box(x,z,w,d,h);
  if(h>.128&&rand()>.4)box(x,z,w*.7,d*.72,.012,h);
 }
 if(i%5===0||j%5===0){
  for(let k=0;k<7;k++){let x=cx-.09+(i%5===0?0:k*.026),z=cz-.09+(i%5===0?k*.026:0);
    if(dry(x,z))(rand()>.21?warm:cool).push(x,.009,z)}
 }
}
for(let [x,z,h,w] of [[.51,-.49,.62,.13],[.33,-.55,.43,.12],[.52,-.28,.3,.1],[1.75,.75,.79,.16],[1.93,.67,.42,.13],[2.15,.6,.39,.09],[2.55,-1,.41,.11],[-2.1,-1.76,.45,.102],[-2.1,-1.61,.5,.11],[-.62,.51,.32,.12],[-.65,.33,.26,.13]]){
 box(x,z,w,w*.86,h);box(x,z,w*.83,w*.71,.04,h);box(x,z,.006,.006,.08,h+.04,2);warm.push(x,h+.12,z)
}
function bridge(x,z,ax,az,span,cable){
 let n=100;
 for(let i=-n;i<=n;i++){
  let t=i/n*span,X=x+ax*t,Z=z+az*t;
  box(X,Z,.078,.065,.016,.091,1);
  if(i%2===0)for(let side of [-1,1])warm.push(X+side*az*.032,.115,Z-side*ax*.032);
  if(i%25===0)box(X,Z,.028,.037,.09);
 }
 if(!cable)return;
 for(let s of [-1,1]){
  let X=x+s*ax*.22,Z=z+s*az*.22;
  box(X,Z,.019,.024,.367,0,1);
  for(let i=-11;i<=11;i++)if(i)roads.push(X,.36-Math.abs(i)*.004,Z,X+i*.018*ax,.11,Z+i*.018*az)
 }
}
bridge(-.74,1.84,.32,.95,.63,true);bridge(1.26,-.38,1,.09,.56,true);bridge(1.05,.55,.85,.5,.52,false);bridge(3.54,-2.09,.2,.98,.8,false);
let geo=new T.InstancedBufferGeometry().copy(new T.BoxGeometry(1,1,1));geo.instanceCount=boxes.length;
for(let k=0;k<2;k++)geo.setAttribute('a'+k,new T.InstancedBufferAttribute(new Float32Array(boxes.flatMap(b=>b.slice(k*4,k*4+4))),4));
mesh(geo,common+`
attribute vec4 a0,a1;varying vec3 pos,n,dim;varying float jitter,kind;
void main(){dim=vec3(a0.z,a1.x,a0.w);pos=position+.5;n=normal;jitter=a1.z;kind=a1.w;
p=position*dim+vec3(a0.x,a1.y+.5*dim.y,a0.y);vec4 v=modelViewMatrix*vec4(p,1.);depth=-v.z;gl_Position=projectionMatrix*v;}`,common+`
varying vec3 pos,n,dim;varying float jitter,kind;
void main(){
 float br=.6+.21*n.x+.18*n.z+.49*n.y;
 vec3 c=mix(vec3(.067,.166,.25),vec3(.15,.29,.38),jitter)*br;
 c*=.67+.4*pos.y;
 vec2 face=abs(n.y)>.5?pos.xz:abs(n.x)>.5?pos.zy:pos.xy;
 float edge=min(min(face.x,1.-face.x),min(face.y,1.-face.y));
 c+=vec3(.12,.24,.29)*(1.-smoothstep(.0,.02,edge));
 if(n.y<.5){
  vec2 w=face*floor(vec2((abs(n.x)>.5?dim.z:dim.x)*123.,dim.y*98.)+1.);
  float b=hash(floor(w)+jitter*89.);
  float pane=step(.27,fract(w.x))*step(.46,fract(w.y));
  c+=mix(vec3(.32,.78,1.),vec3(1.,.56,.21),step(.71,jitter))*pane*step(.64,b)*(.22+.55*b);
 }
 if(kind>.5)c=vec3(.74,.72,.55)*br;
 if(mode==0.)c+=vec3(1.,.26,.024)*heat()*(.8+pos.y*.52);
 if(mode==1.)c*=vec3(.56,.85,1.);
 if(mode==2.)c*=.63;
 c=mix(c,vec3(.39,.48,.56)+br*.38-c*.18,lightMode);
 gl_FragColor=vec4(fog(c),1.);
}`).frustumCulled=false;
function lines(arr,col,opacity){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));
 let m=new T.LineSegments(g,new T.LineBasicMaterial({color:col,transparent:true,opacity,depthWrite:false}));scene.add(m);return m;
}
lines(roads,0xbdf6ff,.88);
function dots(arr,col,scale,opacity=1){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));
 let obj=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...U,col:{value:new T.Vector3(...col)},sz:{value:scale},opacity:{value:opacity}},
 vertexShader:`uniform float sz;varying float fade;void main(){vec4 v=modelViewMatrix*vec4(position,1.);fade=1.-smoothstep(6.,15.,-v.z);gl_PointSize=clamp(sz/max(-v.z,1.),1.4,128.);gl_Position=projectionMatrix*v;}`,
 fragmentShader:`uniform vec3 col;uniform float opacity,lightMode;varying float fade;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(col,opacity*fade*(pow(max(0.,1.-d),3.)+.58*(1.-smoothstep(0.,.19,d)))*(1.-lightMode*.84));}`}));
 obj.frustumCulled=false;scene.add(obj);return obj;
}
dots(warm,[1,.5,.18],30,.87);dots(cool,[.18,.8,1],28);
let dust=[];for(let i=0;i<2300;i++)dust.push(rand()*14-7,rand()**2*4,rand()*14-7);
dots(dust,[.4,.87,1],13,.74);
let nodes=snapshot.blocks.map(coords);
const networks=[];
function network(points,links,tone){
 const arr=[],particles=[],streams=[],poles=[],lights=[],rings=[];
 for(let [a,b,h] of links){
  let A=points[a],B=points[b];if(!A||!B)continue;
  let curve=new T.QuadraticBezierCurve3(new V(A[0],.09,A[1]),new V((A[0]+B[0])/2,2*h,(A[1]+B[1])/2),new V(B[0],.09,B[1]));
  const samples=curve.getPoints(100);
  for(let i=0;i<100;i++){arr.push(...samples[i].toArray(),...samples[i+1].toArray());if(i%3===0)particles.push(...samples[i].toArray())}
  streams.push(curve);
 }
 for(let [x,z] of points){
  if(Math.abs(x)>9||Math.abs(z)>9)continue;
  poles.push(x,.01,z,x,.28,z);lights.push(x,.29,z);
  for(let r of [.105,.16,.245])for(let i=0;i<48;i++)for(let t of [i,i+1])rings.push(x+r*Math.sin(t*Math.PI/24),.08,z+r*Math.cos(t*Math.PI/24));
 }
 const pulse=dots(new Array(streams.length*3).fill(0),[.36,1,.91],98,1);
 const objects=[lines(arr,tone,.55),dots(particles,[.17,.74,.97],18,.77),lines(poles,tone,.8),dots(lights,[.14,1,.93],128),lines(rings,tone,.63),pulse];
 networks.push({objects,pulse,streams});
}
network(nodes,[[2,4,.76],[2,5,.92],[4,7,1.15],[4,9,.78],[0,5,.64],[5,7,.75],[7,1,.48],[1,8,.83],[5,6,.97],[5,11,1.28],[0,11,.59],[6,2,.88],[7,8,.47]],0x62eddc);
network(snapshot.stations.filter(s=>s[2]==='reference').map(coords),[],0x56ffff);
network(nodes,nodes.flatMap((n,i)=>[[i,5,.47+rand()*1.52],[i,(i+4)%12,.35+rand()*.86]]).filter(([a,b])=>a!==b),0x78dfff);
const heat=dots([nodes[4][0],.26,nodes[4][1]],[1,.28,.065],530,1);
const ring=lines(Array.from({length:96},(_,i)=>[i,i+1].flatMap(t=>[Math.cos(t*Math.PI/48),0,Math.sin(t*Math.PI/48)])).flat(),0xff9a59,.86);
ring.position.set(nodes[4][0],.116,nodes[4][1]);
// Čin 09: tri sloja istog uzorka 400 × 400 m iznad Belvila. Gornji (obuhvat plana) je namerno prazan isprekidan okvir.
const stack=new T.Group();scene.add(stack);
{
 const [bx,bz]=nodes[4],s=.2,cols=[0xff8a4a,0x4fd77f,0xeaf4ff];
 const seg=(arr,col,op)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));const m=new T.LineSegments(g,new T.LineBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false}));m.frustumCulled=false;stack.add(m)};
 const corner=[[-s,-s],[s,-s],[s,s],[-s,s]];
 stackY.forEach((y,k)=>{
  {const g=new T.PlaneGeometry(2*s,2*s);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:cols[k],transparent:true,opacity:[.5,.34,.08][k],side:T.DoubleSide,depthWrite:false}));m.position.set(bx,y,bz);stack.add(m)}
  const edge=[];
  corner.forEach(([a,b],i)=>{const [c,d]=corner[(i+1)%4],n=k<2?1:9;
   for(let j=0;j<n;j++){const u=j/n,v=(j+(k<2?1:.55))/n;edge.push(bx+a+(c-a)*u,y,bz+b+(d-b)*u,bx+a+(c-a)*v,y,bz+b+(d-b)*v)}});
  seg(edge,cols[k],.95)
 });
 seg(corner.flatMap(([a,b])=>[bx+a,.02,bz+b,bx+a,stackY[2],bz+b]),0xbfe8ff,.3);
 seg(corner.flatMap(([a,b],i)=>{const [c,d]=corner[(i+1)%4];return [bx+a,.03,bz+b,bx+c,.03,bz+d]}),0xff8a4a,.8);
}
let W,H;
return (v,t,w,h,offset,mode,light)=>{
 if(W!==w||H!==h){W=w;H=h;gl.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2800000/(w*h))));gl.setSize(w,h,false)}
 let [x,z,angle,pitch,r,y]=v;
 cam.position.set(x+r*Math.cos(pitch)*Math.sin(angle),y+r*Math.sin(pitch),z+r*Math.cos(pitch)*Math.cos(angle));
 cam.lookAt(x,y,z);cam.setViewOffset(w,h,-w*offset[0],-h*offset[1],w,h);cam.updateMatrixWorld();
 sky.position.copy(cam.position);U.distanceScale.value=Math.min(1,5.8/r);U.tick.value=t;U.lightMode.value=Number(light);U.mode.value=mode;U.dayGap.value=.44+snapshot.pairs[dateIndex][3]/9;
 networks.forEach(({objects,pulse,streams},j)=>{
  objects.forEach(m=>{m.visible=mode===j;if(m.isLineSegments)m.material.color.setHex(light?0x007b85:j===2?0x78dfff:0x62eddc)});
  if(mode!==j)return;
  const attr=pulse.geometry.attributes.position;
  streams.forEach((curve,i)=>{curve.getPoint((t*(.085+.025*(i%5))+i*.417)%1,pt);attr.setXYZ(i,pt.x,pt.y,pt.z)});attr.needsUpdate=true;
 });
 stack.visible=!free&&!cover&&chapter===8;ring.visible=heat.visible=mode===0;ring.scale.setScalar(.16+.29*((t*.53)%1));ring.material.opacity=1-(t*.53)%1;
 gl.render(scene,cam);
 return (x,z,y=.23)=>{pt.set(x,y,z).project(cam);return [(pt.x+1)*w/2,(1-pt.y)*h/2,pt.z<1&&pt.z>0]};
}
}
