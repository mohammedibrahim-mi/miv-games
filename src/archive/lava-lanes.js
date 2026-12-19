S.background=new THREE.Color(0x2a0f1a);S.fog=new THREE.Fog(0x2a0f1a,20,80);S.add(new THREE.HemisphereLight(0xffd0a0,0x401010,1));const dl=new THREE.DirectionalLight(0xffffff,.5);dl.position.set(3,8,5);S.add(dl);
const N=5,LW=2.2;const LX=i=>(i-(N-1)/2)*LW;
const lanes=[];for(let i=0;i<N;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(LW-.15,.5,200),new THREE.MeshStandardMaterial({color:0x3a3a48,emissive:0x000000,flatShading:true}));m.position.set(LX(i),-.25,-90);S.add(m);lanes.push({m:m,state:'safe',t:0})}
const cracks=[];for(let i=0;i<60;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(LW*N,.52,.12),mat(0x1d1d28));c.position.set(0,-.24,-i*4);S.add(c);cracks.push(c)}
const sea=new THREE.Mesh(new THREE.PlaneGeometry(200,300),new THREE.MeshBasicMaterial({color:0xff4a1a}));sea.rotation.x=-Math.PI/2;sea.position.set(0,-2,-100);S.add(sea);
const rocks=[];for(let i=0;i<20;i++){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(2+Math.random()*3,0),mat(0x3a2020));r.position.set((Math.random()<.5?-1:1)*(9+Math.random()*10),-1,-i*10);S.add(r);rocks.push(r)}
const me=new THREE.Group();const bd=new THREE.Mesh(new THREE.BoxGeometry(.55,.8,.4),mat(0x35e0ff));bd.position.y=.95;const hd=new THREE.Mesh(new THREE.SphereGeometry(.26,10,8),mat(0xffd1a1));hd.position.y=1.6;const legs=[-.13,.13].map(x=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.2,.55,.2),mat(0x141a3a));l.position.set(x,.28,0);me.add(l);return l});me.add(bd,hd);S.add(me);
const coinG=new THREE.TorusGeometry(.3,.08,6,16),coinM=mat(0xffd23f,{emissive:0x7a5c00});let coins=[];
let st='menu',lane=2,px=0,dist=0,spd=8,ev=2,got=0,run=0,t0=0;
function setLane(i,s){lanes[i].state=s;lanes[i].t=0}
function reset(){lanes.forEach((l,i)=>setLane(i,'safe'));lane=2;px=0;dist=0;spd=8;ev=2.5;got=0;coins.forEach(c=>S.remove(c.m));coins=[];hud.textContent='0'}
function event(){const safeCount=Math.max(1,N-1-Math.min(3,Math.floor(dist/120)));const idx=[0,1,2,3,4].sort(()=>Math.random()-.5);const keep=idx.slice(0,safeCount);idx.forEach(i=>{if(keep.indexOf(i)<0&&lanes[i].state==='safe')setLane(i,'warn')});
 keep.forEach(i=>{if(Math.random()<.5){const c=new THREE.Mesh(coinG,coinM);c.position.set(LX(i),1,-30);S.add(c);coins.push({m:c})}})}
function act(a){if(st!=='play'||!ok())return;if(a==='l'&&lane>0)lane--;if(a==='r'&&lane<N-1)lane++;beep(520,.04,'triangle',.05)}
addEventListener('keydown',e=>{if(e.code==='ArrowLeft'||e.code==='KeyA')act('l');if(e.code==='ArrowRight'||e.code==='KeyD')act('r')});
addEventListener('pointerup',()=>{const dx=P.sx-P.ox;if(Math.abs(dx)>25)act(dx<0?'l':'r');else if(Math.hypot(dx,P.sy-P.oy)<12)act(P.x<0?'l':'r')});
function start(){reset();st='play';MIV.start()}
reset();show('Lava Lanes','Five lanes of cooling rock. Lanes glow orange, then turn to lava. Switch lanes (arrows, swipe or tap a side) to stay on solid ground. Fewer safe lanes the further you go.');begin(start);
C.position.set(0,5,7);
loop((dt,t)=>{
 if(st==='play'){spd=Math.min(18,8+dist*.01);const dz=spd*dt;dist+=dz;run+=dz;cracks.forEach(c=>{c.position.z+=dz;if(c.position.z>8)c.position.z-=240});rocks.forEach(r=>{r.position.z+=dz;if(r.position.z>15)r.position.z-=200});
  coins.forEach(c=>{c.m.position.z+=dz;c.m.rotation.y+=dt*4;if(!c.dead&&Math.abs(c.m.position.z)<.6&&Math.abs(c.m.position.x-px)<.8){c.dead=1;got++;beep(1200,.05,'triangle',.06)}});coins=coins.filter(c=>{if(c.dead||c.m.position.z>8){S.remove(c.m);return false}return true});
  ev-=dt;if(ev<=0){event();ev=Math.max(1.6,3.2-dist*.003)}
  lanes.forEach((l,i)=>{l.t+=dt;const warnT=Math.max(.9,1.6-dist*.0015);if(l.state==='warn'&&l.t>warnT)setLane(i,'lava');else if(l.state==='lava'&&l.t>1.8)setLane(i,'safe')});
  if(lanes[lane].state==='lava'&&Math.abs(px-LX(lane))<.6){st='over';shake=.4;beep(90,.7,'sawtooth',.12);const sc=Math.floor(dist)+got*10;MIV.over(sc);show(sc+' points','Melted in the lava · tap to run again');begin(start)}
  const sc=Math.floor(dist)+got*10;hud.textContent=sc+'   ·   coins '+got;MIV.score(sc)}
 lanes.forEach(l=>{const m=l.m.material;if(l.state==='safe'){m.color.set(0x3a3a48);m.emissive.set(0x000000)}else if(l.state==='warn'){const on=Math.sin(t*18)>0;m.color.set(on?0xff9f1a:0x5a3a28);m.emissive.set(on?0x552200:0x000000)}else{m.color.set(0xff3a0a);m.emissive.set(0xcc2200)}});
 px+=(LX(lane)-px)*Math.min(1,dt*14);me.position.set(px,0,0);const sw=Math.sin(run*1.1)*.6;legs[0].rotation.x=sw;legs[1].rotation.x=-sw;
 C.position.x+=(px*.4-C.position.x)*.1;C.lookAt(px*.3,.5,-12)});