S.background=new THREE.Color(0x2a0f0a);S.fog=new THREE.Fog(0x2a0f0a,25,80);S.add(new THREE.HemisphereLight(0xffb080,0x401010,1));const dl=new THREE.DirectionalLight(0xffd0a0,.6);dl.position.set(4,10,6);S.add(dl);
function gy(x){return x*.14+1.6*Math.sin(x*.09)+1*Math.sin(x*.23+1)+(x<0?0:0)}
const ter=mkTerrain(gy,{top:0x3a2a2a,body:0x241818,deco:()=>{const r=new THREE.Mesh(new THREE.DodecahedronGeometry(.8+Math.random()*.8,0),mat(0x4a3030));r.userData.dy=.3;return r}});
const ph=HillPhys(gy,{acc:9,max:15,g:15});const pd=mkPedals();
const lava=new THREE.Mesh(new THREE.BoxGeometry(60,60,8),new THREE.MeshBasicMaterial({color:0xff4a0a}));S.add(lava);const glow=new THREE.PointLight(0xff5a1a,2,30);S.add(glow);
const emb=[];for(let i=0;i<40;i++){const e=new THREE.Mesh(new THREE.SphereGeometry(.12,6,4),new THREE.MeshBasicMaterial({color:0xffb020}));S.add(e);emb.push({m:e,v:new THREE.Vector3(),l:0})}
const jeep=new THREE.Group();const jb=new THREE.Mesh(new THREE.BoxGeometry(2.3,.7,1.4),mat(0xffd23f));jb.position.y=.85;const rl=new THREE.Mesh(new THREE.BoxGeometry(1.2,.08,1.4),mat(0x333333));rl.position.set(-.3,1.7,0);const p1=new THREE.Mesh(new THREE.BoxGeometry(.08,.6,.08),mat(0x333333));p1.position.set(.2,1.4,.65);const p2=p1.clone();p2.position.x=-.8;
const wh=[];[-.8,.8].forEach(x=>[.75,-.75].forEach(z=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.35,12),mat(0x1a1a1a));w.rotation.x=Math.PI/2;w.position.set(x,.48,z);jeep.add(w);wh.push(w)}));jeep.add(jb,rl,p1,p2);S.add(jeep);
let st='menu',lx=-25,lt=0,pads2=[],nextPad=40,boost=0,ei=0;
function reset(){ter.clear();pads2.forEach(p=>S.remove(p.m));pads2=[];ph.reset(2);lx=-25;lt=0;nextPad=40;boost=0;ter.update(2)}
function start(){reset();st='play';MIV.start()}
reset();show('Volcano Rush','The volcano is erupting and the lava is right behind you! Right/D or GAS to climb, Left/A or BRAKE. Hit the glowing blue pads for a speed boost. The lava speeds up the longer you survive. Flip over or get caught and it is over.');begin(start);
loop((dt,t)=>{let gas=keys.ArrowRight||keys.KeyD||pd.G?1:0,brk=keys.ArrowLeft||keys.KeyA||pd.B?1:0;if(st!=='play'){gas=brk=0}
 if(st==='play'){lt+=dt;while(nextPad<ph.x+80){const m=new THREE.Mesh(new THREE.BoxGeometry(2,.15,2.4),new THREE.MeshBasicMaterial({color:0x35e0ff}));m.position.set(nextPad,gy(nextPad)+.05,0);m.rotation.z=Math.atan(slopeOf(gy,nextPad));S.add(m);pads2.push({m:m,x:nextPad});nextPad+=45+Math.random()*40}
  boost=Math.max(0,boost-dt);ph.o.max=boost>0?22:15;ph.step(dt,gas||(boost>0?1:0),brk,(s,h)=>{if(boost>0&&s.ground){s.vx+=Math.cos(s.ang)*10*h;s.vy+=Math.sin(s.ang)*10*h}});
  pads2.forEach(p=>{if(!p.used&&Math.abs(p.x-ph.x)<1.3&&ph.ground){p.used=1;boost=1.6;beep(988,.15,'triangle');say('BOOST!','#35e0ff',600)}});
  if(ph.landed&&ph.landed.diff>1.3){st='over';shake=.4;beep(100,.5,'sawtooth',.1);MIV.over(Math.floor(ph.x));show(Math.floor(ph.x)+' m','Flipped over · tap to escape again');begin(start)}
  lx+=dt*(5.5+lt*.09);if(lx>=ph.x-1&&st==='play'){st='over';shake=.6;beep(80,.8,'sawtooth',.12);MIV.over(Math.floor(ph.x));show(Math.floor(ph.x)+' m','The lava caught you · tap to escape again');begin(start)}
  hud.textContent=Math.floor(ph.x)+' m   ·   Lava '+Math.max(0,ph.x-lx).toFixed(1)+' m behind'+(boost>0?'   ·   BOOST':'');MIV.score(Math.floor(ph.x));ter.update(ph.x)}
 lava.position.set(lx-30,gy(lx)-24,0);glow.position.set(lx,gy(lx)+3,4);for(let k=0;k<2;k++){const e=emb[ei++%emb.length];e.l=1;e.m.position.set(lx-Math.random()*3,gy(lx)+5+Math.random()*2,(Math.random()-.5)*4);e.v.set(Math.random()*3,4+Math.random()*4,(Math.random()-.5)*2)}
 emb.forEach(e=>{if(e.l>0){e.l-=dt;e.v.y-=8*dt;e.m.position.addScaledVector(e.v,dt);e.m.visible=true}else e.m.visible=false});
 jeep.position.set(ph.x,ph.y,0);jeep.rotation.z=ph.ang;wh.forEach(w=>w.rotation.y-=ph.vx*dt*2);C.position.set(ph.x+1,ph.y+4,15);C.lookAt(ph.x+1,ph.y+1.2,0)});