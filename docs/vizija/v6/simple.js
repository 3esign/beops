// A perspective canvas renderer for browsers without WebGL 2.
export function init(canvas){
 const c=canvas.getContext('2d'),city=[];
 const river=[[-10,5],[-3.5,2.5],[-1.1,1.95],[.08,1.45],[.85,.83],[1.22,.1],[1.3,-.59],[1,-1.04],[.44,-1.65]];
 const danube=[[-10,-9],[-3.1,-4.9],[-1.55,-3.35],[.44,-1.65],[2.35,-1.96],[5.15,-2.36],[10,-2.3]];
 const water=(x,z)=>[river,danube].some((path,j)=>path.slice(1).some(([a,b],i)=>{
   const [u,v]=path[i],dx=a-u,dz=b-v,k=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1);
   return Math.hypot(x-u-k*dx,z-v-k*dz)<(j?.48:.3)
 }));
 let seed=54;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=-33;i<=33;i++)for(let j=-33;j<=33;j++){
  const x=i*.184,z=j*.184;if(!water(x,z)&&random()>.12)city.push([x,z,.035+random()**4*.265,random()])
 }
 return ([x,z,a,p,r,y],t,W,H,off,mode,day)=>{
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  let ca=Math.cos(a),sa=Math.sin(a),cp=Math.cos(p),sp=Math.sin(p);
  function project(X,Z,Y=.23){
   let d=(X-x)*sa+(Z-z)*ca,depth=r-d*cp-(Y-y)*sp,f=H*1.24/depth;
   return [(.5+off[0])*W+((X-x)*ca-(Z-z)*sa)*f,(.5+off[1])*H+(d*sp-(Y-y)*cp)*f,depth>.1,depth]
  }
  const color=day?'#087778':'#63f4dd';
  c.fillStyle=day?'#daeaf4':'#0a1a30';c.fillRect(0,0,W,H);
  function path(points,col,width=1,fill=false){
   c.beginPath();points.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));
   if(fill){c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=width;c.stroke()}
  }
  for(let [i,line] of [river,danube].entries()){
   for(let j=1;j<line.length;j++){
    let u=project(...line[j-1],0),v=project(...line[j],0);
    c.lineCap='round';if(u[2]&&v[2])path([u,v],day?'#8acbdc':'#164569',H*(i?.56:.29)/v[3])
   }
  }
  const list=city.map(([u,v,h,b])=>[...project(u,v,0),u,v,h,b]).filter(([u,v,k])=>k&&u>-80&&u<W+80&&v>0&&v<H+160).sort((a,b)=>b[3]-a[3]);
  for(const [X,Z,k,d,u,v,h,b] of list){
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[u+.062*i,v+.062*j]);
   const top=corners.map(q=>project(...q,h)),bot=corners.map(q=>project(...q,0));
   for(let [i,j] of [[0,1],[1,2],[2,3],[3,0]]){
    if((i===0&&cp*r*ca+z>v)||(i===1&&cp*r*sa+x<u)||(i===2&&cp*r*ca+z<v)||(i===3&&cp*r*sa+x>u))continue;
    path([top[i],top[j],bot[j],bot[i]],day?(i%2?'#99b9d0':'#7996af'):(i%2?'#13283b':'#0a1b2b'),0,true)
    if(b>.53)path([top[i],top[j]],b>.84?'#ffad6b':'#5eacc1',.85)
   }
   path(top,day?'#f4fcff':'#23445c',0,true);
  }
  let arr=mode===1?snapshot.stations.filter(a=>a[2]==='reference').map(coords):blocks;
  arr.forEach(([u,v],i)=>{
   let [X,Y,k]=project(u,v);if(!k)return;
   if(mode!==1){
    let [B,D,ok]=project(...arr[(i+(mode===0?1:4))%arr.length]);
    if(ok){c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo((X+B)/2,(Y+D)/2-H*.24,B,D);c.strokeStyle=color;c.globalAlpha=.6;c.stroke();c.globalAlpha=1}
   }
   c.fillStyle=i===4&&mode===0?'#ff904b':color;c.beginPath();c.arc(X,Y,4,0,Math.PI*2);c.fill()
  });
  return project
 }
}
