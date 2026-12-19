S.background=new THREE.Color(0xffe3b3);lights(1);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(120,120),mat(0x47b5ff));sea.rotation.x=-Math.PI/2;sea.position.y=-3;S.add(sea);
const arena=new THREE.Mesh(new THREE.CylinderGeometry(9,9,1,48),mat(0xff9f43));arena.position.y=-.5;S.add(arena);
const ringT=new THREE.Mesh(new THREE.TorusGeometry(9,.12,6,64),mat(0xffffff));ringT.rotation.x=Math.PI/2;ringT.position.y=.01;S.add(ringT);
const BC=[0xef476f,0x06d6a0,0x8d6cff,0xffd166,0x222b45,0xf78c6b,0x118ab2];
function blob(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(.7,14,10),mat(c));b.position.y=.7;g.add(b);[-.25,.25].forEach(x=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),mat(0xffffff));e.position.set(x,.95,.58);g.add(e)});S.add(g);return g}
let st='menu',ents=[],wave=1,AR=9,t=0,ko=0,cd=0,lastTap=0;
function mkE(x,z,player,c){return{m:blob(c),p:new THREE.Vector3(x,0,z),v:new THREE.Vector3(),r:.7,player:player,fall:false,vy:0}}
function spawnWave(){const n=2+wave;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.4;ents.push(mkE(Math.cos(a)*6,Math.sin(a)*6,false,BC[i%BC.length]))}}
function reset(){ents.forEach(e=>S.remove(e.m));ents=[mkE(0,0,true,0x2f5bff)];wave=1;AR=9;t=0;ko=0;spawnWave();hudT()}
function hudT(){hud.textContent='Wave '+wave+'  ·  KOs '+ko}
function start(){reset();st='play';MIV.start()}
function dash(){const pl=ents[0];if(st!=='play'||cd>0||!ok())return;const j=joy();let dx=j.x,dz=j.z;if(!dx&&!dz){dx=Math.sin(pl.m.rotation.y);dz=Math.cos(pl.m.rotation.y)}const l=Math.hypot(dx,dz)||1;pl.v.x+=dx/l*13;pl.v.z+=dz/l*13;cd=1.1;beep(420,.12,'square',.07)}
addEventListener('keydown',e=>{if(e.code==='Space')dash()});
addEventListener('pointerdown',()=>{const n=performance.now();if(n-lastTap<300)dash();lastTap=n});
reset();show('Sumo Bumpers','Move with WASD or drag. Space or double-tap to dash. Push every bot off the shrinking arena.');begin(start);
loop(dt=>{
 if(st==='play'){t+=dt;cd=Math.max(0,cd-dt);AR=Math.max(3.6,9-t*.07);
  const pl=ents[0];if(!pl.fall){const j=joy();pl.v.x+=j.x*20*dt;pl.v.z+=j.z*20*dt}
  for(const e of ents){if(e.player||e.fall)continue;let tg=null,bd=1e9;for(const o of ents){if(o===e||o.fall)continue;const d=e.p.distanceTo(o.p)*(o.player?.7:1);if(d<bd){bd=d;tg=o}}
   let dx=0,dz=0;if(tg){dx=tg.p.x-e.p.x;dz=tg.p.z-e.p.z}const pr=Math.hypot(e.p.x,e.p.z);if(pr>AR-1.8){dx=-e.p.x*2;dz=-e.p.z*2}const l=Math.hypot(dx,dz)||1,acc=10+wave*1.2;e.v.x+=dx/l*acc*dt+(Math.random()-.5)*dt*6;e.v.z+=dz/l*acc*dt+(Math.random()-.5)*dt*6}
  for(const e of ents){if(e.fall)continue;e.v.multiplyScalar(Math.max(0,1-2.2*dt));e.p.addScaledVector(e.v,dt)}
  for(let i=0;i<ents.length;i++)for(let k=i+1;k<ents.length;k++){const a=ents[i],b=ents[k];if(a.fall||b.fall)continue;const dx=b.p.x-a.p.x,dz=b.p.z-a.p.z,d=Math.hypot(dx,dz);if(d>0&&d<a.r+b.r){const nx=dx/d,nz=dz/d,ov=(a.r+b.r-d)/2;a.p.x-=nx*ov;a.p.z-=nz*ov;b.p.x+=nx*ov;b.p.z+=nz*ov;const rv=(b.v.x-a.v.x)*nx+(b.v.z-a.v.z)*nz;if(rv<0){const im=-(1+1.35)*rv/2;a.v.x-=nx*im;a.v.z-=nz*im;b.v.x+=nx*im;b.v.z+=nz*im;if(im>2){beep(180+im*30,.06,'square',.05);if(a.player||b.player)shake=.08}}}}
  for(const e of ents){if(!e.fall&&Math.hypot(e.p.x,e.p.z)>AR+.15){e.fall=true;e.vy=0;if(e.player){beep(100,.6,'sawtooth',.12)}else{ko++;beep(700,.12,'triangle');hudT();MIV.score(ko)}}}
  if(pl.fall&&pl.p.y<-2){st='over';MIV.over(ko);show(ko+' knockouts','Reached wave '+wave+'. Tap to wrestle again');begin(start)}
  if(!pl.fall&&ents.every(e=>e.player||e.fall)){wave++;t=0;AR=9;ents.filter(e=>!e.player).forEach(e=>S.remove(e.m));ents=[pl];spawnWave();hudT();beep(880,.3,'triangle')}}
 for(const e of ents){if(e.fall){e.vy-=20*dt;e.p.y+=e.vy*dt;e.p.addScaledVector(e.v,dt)}e.m.position.copy(e.p);const sp=Math.hypot(e.v.x,e.v.z);if(sp>.3)e.m.rotation.y=Math.atan2(e.v.x,e.v.z);e.m.scale.set(1+Math.min(.15,sp*.01),1-Math.min(.12,sp*.008),1)}
 arena.scale.set(AR/9,1,AR/9);ringT.scale.set(AR/9,AR/9,1);
 const pl=ents[0];C.position.set(pl.p.x*.3,14,pl.p.z*.3+11);C.lookAt(pl.p.x*.3,0,pl.p.z*.3)});