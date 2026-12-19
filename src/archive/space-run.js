S.background=new THREE.Color(0x05061a);S.fog=new THREE.Fog(0x05061a,20,90);S.add(new THREE.AmbientLight(0x9aa8ff,.6));const pl0=new THREE.PointLight(0xffffff,1.2,30);S.add(pl0);
const TR=3.2;const tube=new THREE.Mesh(new THREE.CylinderGeometry(TR,TR,240,24,24,true),new THREE.MeshStandardMaterial({color:0x3a4260,side:THREE.BackSide,roughness:.7,flatShading:true}));tube.rotation.x=Math.PI/2;tube.position.z=-110;S.add(tube);
const ribs=[];for(let i=0;i<40;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(TR-.05,.07,6,32),new THREE.MeshBasicMaterial({color:i%5?0x35e0ff:0xff4fd8}));r.position.z=-i*6;S.add(r);ribs.push(r)}
const stars=new THREE.Group();for(let i=0;i<120;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.05,4,3),new THREE.MeshBasicMaterial({color:0xffffff}));const a=Math.random()*6.28;s.position.set(Math.cos(a)*(8+Math.random()*30),Math.sin(a)*(8+Math.random()*30),-Math.random()*120);stars.add(s)}S.add(stars);
const world=new THREE.Group();S.add(world);
const pl=mkPerson(0xffffff);S.remove(pl);pl.scale.setScalar(.7);const vis=new THREE.Mesh(new THREE.BoxGeometry(.36,.18,.1),mat(0x35e0ff,{emissive:0x115566}));vis.position.set(0,1.18*1,.16);pl.add(vis);const plG=new THREE.Group();plG.add(pl);S.add(plG);
let st='menu',a=0,ta=0,hop=0,hv=0,spd=14,dist=0,items=[],nextZ=-30,cells=0,flipT=0,lives=1;
function place(m,ang,z,r){m.position.set(Math.sin(ang)*r,-Math.cos(ang)*r,z);m.rotation.z=ang}
function spawn(){while(nextZ>-110){const r=Math.random();if(r<.18&&nextZ<-40){const g=new THREE.Group();const n=24;const gap=Math.random()*6.28;for(let k=0;k<n;k++){const ang=k/n*6.28;if(Math.abs(wrapA(ang-gap))<.7)continue;const b=new THREE.Mesh(new THREE.BoxGeometry(.9,1.6,.4),mat(0xff7a1a,{emissive:0x401800}));place(b,ang,0,TR-.8);g.add(b)}const lb=labelMesh('AIRLOCK',2,.5,'#ff7a1a','#141a3a');place(lb,gap+Math.PI,0,TR-1.9);lb.rotation.z+=Math.PI;g.add(lb);g.position.z=nextZ;world.add(g);items.push({m:g,t:'lock',gap:gap,z:nextZ});nextZ-=26}
  else{const n=1+Math.floor(Math.random()*3);for(let k=0;k<n;k++){const ang=Math.random()*6.28;if(Math.random()<.35){const c=new THREE.Mesh(new THREE.OctahedronGeometry(.28),new THREE.MeshBasicMaterial({color:0x3dff8a}));const g=new THREE.Group();g.add(c);place(c,ang,0,TR-.7);g.position.z=nextZ;world.add(g);items.push({m:g,t:'cell',ang:ang,z:nextZ,c:c})}else{const h=.6+Math.random()*.6;const b=new THREE.Mesh(new THREE.BoxGeometry(1.1,h,.8),mat(0xb8c0d8,{metalness:.4}));const g=new THREE.Group();g.add(b);place(b,ang,0,TR-h/2);g.position.z=nextZ;world.add(g);items.push({m:g,t:'box',ang:ang,z:nextZ,h:h})}}nextZ-=9+Math.random()*5}}}
function reset(){items.forEach(i=>world.remove(i.m));items=[];a=0;ta=0;hop=0;hv=0;spd=14;dist=0;nextZ=-30;cells=0;flipT=0;spawn()}
function act(k){if(st!=='play')return;if(k==='L')ta-=.55;if(k==='R')ta+=.55;if(k==='U'&&hop<=.01){hv=6;beep(600,.05,'triangle',.05)}if(k==='F'&&flipT<=0){ta+=Math.PI;flipT=.45;beep(300,.25,'sine',.06);say('Gravity flip!','#ff4fd8',500)}}
addEventListener('keydown',e=>{const m={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',Space:'F',ArrowDown:'F',KeyS:'F'}[e.code];if(m)act(m)});
let sx=0,sy=0;addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});addEventListener('pointerup',e=>{const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<25){act('F');return}if(Math.abs(dx)>Math.abs(dy))act(dx>0?'R':'L');else act(dy<0?'U':'F')});
function end(why){st='over';shake=.4;beep(120,.5,'sawtooth',.1);const sc=Math.floor(dist)+cells*20;MIV.over(sc);show(sc+' points',why+' after '+Math.floor(dist)+' m · tap to run again');begin(start)}
function start(){reset();st='play';MIV.start()}
reset();show('Space Run','Sprint around the inside of a space-station ring. Swipe or press left/right to run around the walls, up to hop over crates. Airlock rings are sealed except for one gap: tap, Space or swipe down to flip gravity and land on the opposite wall, lining yourself up with the gap. Collect green energy cells.');begin(start);
loop((dt,t)=>{if(st==='play'){spd=Math.min(30,spd+dt*.3);const dz=spd*dt;dist+=dz;flipT-=dt;
  ribs.forEach(r=>{r.position.z+=dz;if(r.position.z>6)r.position.z-=240});stars.position.z=(stars.position.z+dz*.2)%60;items.forEach(i=>{i.z+=dz;i.m.position.z=i.z});nextZ+=dz;spawn();
  hv-=20*dt;hop=Math.max(0,hop+hv*dt);if(hop===0)hv=0;
  for(const i of items){if(i.dead||Math.abs(i.z)>.6)continue;const d=Math.abs(wrapA(a-(i.ang||0)));
   if(i.t==='cell'&&d<.4){i.dead=1;world.remove(i.m);cells++;beep(1200,.05,'triangle',.05)}
   else if(i.t==='box'&&d<.38&&hop<i.h-.1){end('Ran into a cargo crate');break}
   else if(i.t==='lock'){i.dead=1;if(Math.abs(wrapA(a-i.gap))>.6){end('Sealed out by the airlock');break}else{say('Through the airlock!','#35e0ff',600);beep(900,.12,'triangle')}}}
  items=items.filter(i=>{if(i.z>8){world.remove(i.m);return false}return true});items.forEach(i=>{if(i.c)i.c.rotation.y+=dt*3});
  MIV.score(Math.floor(dist)+cells*20);const nl=items.find(i=>i.t==='lock'&&i.z<0);hud.textContent=Math.floor(dist)+' m   ·   Cells '+cells+(nl&&nl.z>-35?'   ·   AIRLOCK AHEAD: gap '+(Math.abs(wrapA(a-nl.gap))<.6?'✔ lined up':'✖ move or flip'):'')}
 a+=wrapA(ta-a)*Math.min(1,dt*(flipT>0?6:12));const r=TR-hop;plG.position.set(Math.sin(a)*r,-Math.cos(a)*r,0);plG.rotation.z=a;pl.rotation.y=Math.PI;pl.children.forEach(()=>{});pl.rotation.x=st==='play'?Math.sin(t*14)*.1:0;
 const cr=TR-1.8;C.position.set(Math.sin(a)*cr,-Math.cos(a)*cr,4.2);C.up.set(-Math.sin(a),Math.cos(a),0);C.lookAt(Math.sin(a)*(TR-1.2),-Math.cos(a)*(TR-1.2),-6);pl0.position.copy(C.position)});
