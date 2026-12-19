// Metro Dash v2 — three-lane subway run with trains to climb, power-ups and a run challenge.
S.background=new THREE.Color(0xbfe3ff);S.fog=new THREE.Fog(0xbfe3ff,30,95);
S.add(new THREE.HemisphereLight(0xffffff,0x8a7a6a,1));const sun=new THREE.DirectionalLight(0xffffff,.8);sun.position.set(6,14,6);S.add(sun);
const LX=[-2.3,0,2.3],TOP=2.5;
// static scenery: ballast bed, rails, side walls and buildings scrolling in tiles
const world=new THREE.Group();S.add(world);
const bed=new THREE.Mesh(new THREE.PlaneGeometry(9,240),mat(0x8b8178));bed.rotation.x=-Math.PI/2;bed.position.z=-90;S.add(bed);
const railM=mat(0xc9ced8,{flatShading:false,metalness:.6,roughness:.3}),slM=mat(0x6b4f3a);
const tiles=[];for(let i=0;i<12;i++){const g=new THREE.Group();
 LX.forEach(x=>{[-.55,.55].forEach(o=>{const r=new THREE.Mesh(new THREE.BoxGeometry(.1,.12,20),railM);r.position.set(x+o,.06,0);g.add(r)});for(let k=0;k<7;k++){const sl=new THREE.Mesh(new THREE.BoxGeometry(1.6,.08,.3),slM);sl.position.set(x,.02,-10+k*3);g.add(sl)}});
 [-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.BoxGeometry(.6,1.2,20),mat(0xd9d2c5));w.position.set(s*4.6,.6,0);g.add(w);
  for(let k=0;k<2;k++){const h=6+Math.random()*12;const b=new THREE.Mesh(new THREE.BoxGeometry(5,h,8),mat(new THREE.Color().setHSL(Math.random(),.45,.68)));b.position.set(s*(9+Math.random()*3),h/2,-5+k*10);g.add(b);
   for(let w2=0;w2<Math.floor(h/2.2);w2++){const win=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.8),new THREE.MeshBasicMaterial({color:0xfff6d8}));win.position.set(s*(9+0)-s*2.51,1.6+w2*2.2,-5+k*10);win.rotation.y=-s*Math.PI/2;g.add(win)}}});
 g.position.z=-i*20+10;world.add(g);tiles.push(g)}
// player
const pl=mkPerson(0xff4f9a,0xc98b5e,1);pl.scale.setScalar(.9);
const shieldM=new THREE.Mesh(new THREE.SphereGeometry(1.1,20,14),new THREE.MeshBasicMaterial({color:0x7ff3ff,transparent:true,opacity:.25,depthWrite:false}));pl.add(shieldM);shieldM.position.y=1;
const jet=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.6,10),mat(0xffb020));jet.position.set(0,1.1,.3);pl.add(jet);
const flame=new THREE.Mesh(new THREE.ConeGeometry(.16,.6,10),new THREE.MeshBasicMaterial({color:0xffa040}));flame.rotation.x=Math.PI;flame.position.set(0,.55,.3);pl.add(flame);
// pools
const objs=[],coins=[],pups=[];
const trainCols=[0x3a7bd5,0xe8544e,0x2fb57a,0xf2b134,0x8a5cff];
const coinG=new THREE.CylinderGeometry(.32,.32,.08,16),coinM=new THREE.MeshStandardMaterial({color:0xffd23f,metalness:.6,roughness:.25,emissive:0x664400});
function addTrain(lane,z,len,moving,ramp){const g=new THREE.Group();const c=trainCols[Math.floor(Math.random()*trainCols.length)];
 const body=new THREE.Mesh(new THREE.BoxGeometry(1.9,TOP,len),mat(c,{flatShading:false,roughness:.5}));body.position.y=TOP/2;g.add(body);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(1.7,.12,len-.2),mat(0xdfe6ee));roof.position.y=TOP+.06;g.add(roof);
 for(let k=0;k<Math.floor(len/2.4);k++){[-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(1,.7),new THREE.MeshBasicMaterial({color:0xcfefff}));w.position.set(s*.96,1.6,-len/2+1.2+k*2.4);w.rotation.y=s*Math.PI/2;g.add(w)})}
 const face=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.8),new THREE.MeshBasicMaterial({color:moving?0xfff2a0:0x223044}));face.position.set(0,1.7,len/2+.01);g.add(face);
 if(moving){[-.5,.5].forEach(x=>{const l=new THREE.Mesh(new THREE.CircleGeometry(.16,10),new THREE.MeshBasicMaterial({color:0xffffaa}));l.position.set(x,.6,len/2+.02);g.add(l)})}
 let rp=null;if(ramp){rp=new THREE.Mesh(new THREE.BoxGeometry(1.8,.2,3.6),mat(0x9aa4b2));rp.position.set(0,TOP/2-.05,len/2+1.75);rp.rotation.x=Math.atan2(TOP,3.6);g.add(rp)}
 g.position.set(LX[lane],0,z);S.add(g);objs.push({k:'train',lane:lane,z:z,len:len,mv:moving?6+Math.random()*4:0,ramp:!!ramp,m:g})}
function addBar(lane,z,over){const g=new THREE.Group();
 if(!over){const b=new THREE.Mesh(new THREE.BoxGeometry(1.9,.85,.25),mat(0xffffff));b.position.y=.62;g.add(b);for(let k=0;k<4;k++){const s=new THREE.Mesh(new THREE.BoxGeometry(.26,.86,.27),mat(0xe8443a));s.position.set(-.72+k*.48,.62,0);g.add(s)}[-.85,.85].forEach(x=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.1,.62,.1),mat(0x555a66));l.position.set(x,.31,0);g.add(l)})}
 else{const b=new THREE.Mesh(new THREE.BoxGeometry(2,.7,.3),mat(0xffd23f));b.position.y=1.75;g.add(b);const tx=new THREE.Mesh(new THREE.BoxGeometry(1.6,.18,.32),mat(0x222a3a));tx.position.y=1.75;g.add(tx);[-1,1].forEach(x=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.12,2.1,.12),mat(0x555a66));l.position.set(x*.98,1.05,0);g.add(l)})}
 g.position.set(LX[lane],0,z);S.add(g);objs.push({k:over?'over':'bar',lane:lane,z:z,len:.4,m:g})}
function addCoins(lane,z,n,y,arc){for(let i=0;i<n;i++){const m=new THREE.Mesh(coinG,coinM);m.rotation.x=Math.PI/2;const yy=(y||.8)+(arc?Math.sin(i/(n-1)*Math.PI)*1.6:0);m.position.set(LX[lane],yy,z-i*1.6);S.add(m);coins.push({m:m,lane:lane,z:z-i*1.6,y:yy})}}
const PU={magnet:[0xff4f6d,'Magnet'],jet:[0xffa020,'Jetpack'],shield:[0x56e0ff,'Shield'],x2:[0x9b6bff,'Double score']};
function addPU(lane,z){const ks=Object.keys(PU),k=ks[Math.floor(Math.random()*ks.length)];const g=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,0),new THREE.MeshStandardMaterial({color:PU[k][0],emissive:PU[k][0],emissiveIntensity:.35,roughness:.3}));
 g.position.set(LX[lane],1.1,z);S.add(g);pups.push({m:g,lane:lane,z:z,k:k})}
// state
let st='menu',lane=1,xs=0,y=0,vy=0,roll=0,spd=0,dist=0,coinN=0,score=0,mult=1,nextZ=-30,shield=0,magnet=0,jetT=0,x2=0,ch=null,chDone=false,jumps=0,rolls=0,close=0,lastGap=0;
const CHS=[['coins','Collect 120 coins',120],['jumps','Jump 15 times',15],['rolls','Roll under 10 signs',10],['close','Get 6 close calls',6],['dist','Run 1500 m',1500]];
function clearAll(){objs.forEach(o=>S.remove(o.m));coins.forEach(c=>S.remove(c.m));pups.forEach(p=>S.remove(p.m));objs.length=0;coins.length=0;pups.length=0}
function pattern(z){const r=Math.random(),free=Math.floor(Math.random()*3);
 if(jetT>1){addCoins(free,z,8,6.2);return 14}
 if(r<.34){const ln=[0,1,2].filter(l=>l!==free);ln.forEach(l=>{const len=8+Math.floor(Math.random()*3)*3;const ramp=Math.random()<.5&&l!==ln[1];addTrain(l,z-len/2,len,!ramp&&Math.random()<.25+Math.min(.25,dist/8000),ramp);if(ramp)addCoins(l,z-1,Math.floor(len/1.6),TOP+.8)});addCoins(free,z,6,.8);return 18}
 if(r<.62){[0,1,2].forEach(l=>{if(l===free){addCoins(l,z+2,5,.8);return}addBar(l,z,Math.random()<.5)});if(Math.random()<.5)addCoins(free===0?1:0,z+3,5,.6,true);return 14}
 if(r<.8){const l=Math.floor(Math.random()*3);addTrain(l,z-6,12,true,false);addCoins((l+1)%3,z,7,.8);return 14}
 const l=Math.floor(Math.random()*3);addBar(l,z,false);addCoins(l,z+3.2,5,.8,true);if(Math.random()<.45)addPU((l+1+Math.floor(Math.random()*2))%3,z-4);else addCoins((l+2)%3,z,6,.8);return 12}
function hudT(){hud.textContent='Score '+Math.floor(score)+' · Coins '+coinN+' · ×'+mult+(x2>0?' · 2X':'')+(shield?' · Shield':'')+(magnet>0?' · Magnet '+Math.ceil(magnet):'')+(jetT>0?' · Jetpack '+Math.ceil(jetT):'')+' · '+ch[1]+' '+(chDone?'✓':Math.min(chv(),ch[2])+'/'+ch[2])}
function chv(){return ch[0]==='coins'?coinN:ch[0]==='jumps'?jumps:ch[0]==='rolls'?rolls:ch[0]==='close'?close:Math.floor(dist)}
function reset(){clearAll();lane=1;xs=0;y=0;vy=0;roll=0;spd=13;dist=0;coinN=0;score=0;mult=1;nextZ=-26;shield=0;magnet=0;jetT=0;x2=0;jumps=0;rolls=0;close=0;chDone=false;ch=CHS[Math.floor(Math.random()*CHS.length)];
 while(nextZ>-110)nextZ-=pattern(nextZ);pl.position.set(0,0,0);pl.rotation.x=0;hudT()}
function start(){reset();st='play';MIV.start();say(ch[1]+'!','#ffd36e',1600)}
function crash(){if(shield){shield=0;say('Shield saved you!','#56e0ff',900);beep(700,.2,'triangle');shake=.25;invul=1;return}
 st='over';shake=.5;beep(120,.6,'sawtooth',.12);MIV.fx(pl.position.clone().setY(1),[0xffffff,0xff4f6d,0xffd23f],40,6);MIV.over(Math.floor(score));
 show(Math.floor(score)+' points','Ran '+Math.floor(dist)+' m and grabbed '+coinN+' coins. Challenge: '+ch[1]+(chDone?' ✓ done':' ('+Math.min(chv(),ch[2])+'/'+ch[2]+')')+'. Tap to run again.');begin(start)}
let invul=0;
function act(a){if(st!=='play'||!ok())return;
 if(a==='L'&&lane>0){lane--;beep(520,.05,'sine',.05)}if(a==='R'&&lane<2){lane++;beep(520,.05,'sine',.05)}
 if(a==='U'&&jetT<=0&&ground()>=y-.05){vy=11.5;roll=0;jumps++;beep(660,.08,'triangle',.07)}
 if(a==='D'&&jetT<=0){if(y>ground()+.1)vy=-18;roll=.75;rolls+=0;beep(300,.07,'sine',.06)}}
addEventListener('keydown',e=>{const m={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',Space:'U',ArrowDown:'D',KeyS:'D'}[e.code];if(m)act(m)});
let sx=0,sy=0,sw=false;addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;sw=true});
addEventListener('pointermove',e=>{if(!sw)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.hypot(dx,dy)>34){sw=false;act(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'))}});
addEventListener('pointerup',e=>{if(sw&&Math.hypot(e.clientX-sx,e.clientY-sy)<12)act('U');sw=false});
function ground(){let g=0;for(const o of objs){if(o.k!=='train'||o.lane!==lane)continue;const f=o.z+o.len/2,b=o.z-o.len/2;if(0<=f+.4&&0>=b-.3)g=Math.max(g,TOP);else if(o.ramp&&0>f&&0<f+3.6)g=Math.max(g,TOP*(1-(0-f)/3.6))}return g}
reset();show('Metro Dash','Swipe or use the arrow keys: left/right to change track, up to jump, down to roll. Run up ramps onto train roofs, roll under yellow signs, jump red barriers. Grab power-ups (magnet, jetpack, shield, double score) and finish this run\'s challenge for +500.');begin(start);
C.position.set(0,4.2,7);
loop((dt,t)=>{
 if(st==='play'){spd=Math.min(30,13+dist/120);const dz=spd*dt;dist+=dz;mult=1+Math.min(6,Math.floor(dist/400));
  score+=dz*mult*(x2>0?2:1)*.5;invul=Math.max(0,invul-dt);
  magnet-=dt;x2-=dt;if(jetT>0){jetT-=dt;if(jetT<=0){vy=0;say('Landing!','#ffd36e',600)}}
  // move world
  [objs,coins,pups].forEach(L=>L.forEach(o=>{const d=dz+(o.mv?o.mv*dt:0);o.z+=d;o.m.position.z+=d}));
  tiles.forEach(g=>{g.position.z+=dz;if(g.position.z>30)g.position.z-=240});
  nextZ+=dz;while(nextZ>-110)nextZ-=pattern(nextZ);
  for(let i=objs.length-1;i>=0;i--)if(objs[i].z-objs[i].len/2>12){S.remove(objs[i].m);objs.splice(i,1)}
  // vertical physics
  const gr=jetT>0?6:ground();
  if(jetT>0){y+=(6-y)*Math.min(1,dt*4);vy=0}else{vy-=34*dt;y+=vy*dt;if(y<=gr){if(vy<-6&&gr>0)shake=.05;y=gr;vy=0}}
  roll=Math.max(0,roll-dt);
  xs+=(LX[lane]-xs)*Math.min(1,dt*14);
  // collisions
  if(jetT<=0&&invul<=0)for(const o of objs){if(o.lane!==lane)continue;const f=o.z+o.len/2,b=o.z-o.len/2;if(!(0<=f&&0>=b-.2))continue;
   if(o.k==='bar'&&y<.7){crash();break}
   if(o.k==='over'&&roll<=0){crash();break}
   if(o.k==='over'&&roll>0&&!o.ok){o.ok=1;rolls++}
   if(o.k==='train'&&y<TOP-.35&&!(o.ramp&&false)){crash();break}}
  // close calls: moving train passing in the next lane
  for(const o of objs){if(o.k==='train'&&o.mv&&!o.cc&&Math.abs(o.lane-lane)===1&&o.z-o.len/2>0&&o.z-o.len/2<1.5&&y<TOP){o.cc=1;close++;score+=50*mult;say('Close call +'+50*mult,'#ff8ac4',600);beep(900,.08,'triangle',.07)}}
  // coins
  for(let i=coins.length-1;i>=0;i--){const c=coins[i];c.m.rotation.z+=dt*5;
   if(magnet>0&&c.z>-14&&c.z<2){c.m.position.x+=(xs-c.m.position.x)*Math.min(1,dt*8);c.m.position.y+=(y+1-c.m.position.y)*Math.min(1,dt*8);c.m.position.z+=(0-c.m.position.z)*Math.min(1,dt*6);c.z=c.m.position.z}
   const near=Math.abs(c.m.position.z)<.9&&Math.abs(c.m.position.x-xs)<.9&&Math.abs(c.m.position.y-(y+.9))<1.3;
   if(near){coinN++;score+=10*mult*(x2>0?2:1);beep(1200+(coinN%8)*60,.05,'sine',.05);S.remove(c.m);coins.splice(i,1);continue}
   if(c.z>8){S.remove(c.m);coins.splice(i,1)}}
  for(let i=pups.length-1;i>=0;i--){const p=pups[i];p.m.rotation.y+=dt*3;p.m.position.y=1.1+Math.sin(t*4)*.15;
   if(Math.abs(p.z)<1&&p.lane===lane&&y<2.2){const k=p.k;if(k==='magnet')magnet=9;if(k==='jet'){jetT=6;clearRow()}if(k==='shield')shield=1;if(k==='x2')x2=10;
    say(PU[k][1]+'!',null,900);MIV.fx(p.m.position,[PU[k][0],0xffffff],24,5);beep(880,.15,'triangle');setTimeout(()=>beep(1320,.15,'triangle'),90);S.remove(p.m);pups.splice(i,1);continue}
   if(p.z>8){S.remove(p.m);pups.splice(i,1)}}
  if(!chDone&&chv()>=ch[2]){chDone=true;score+=500;say('Challenge complete! +500','#7dffb0',1400);MIV.fx(pl.position.clone().setY(2),[0x7dffb0,0xffd36e,0xffffff],40,6)}
  MIV.score(Math.floor(score));
  if(Math.floor(t*4)!==lastGap){lastGap=Math.floor(t*4);hudT()}}
 // player pose
 pl.position.set(xs,y,0);pl.userData.run=st==='play'&&y<=ground()+.05&&jetT<=0?Math.min(14,spd*.6):0;
 pl.scale.y=.9*(roll>0?.55:1);pl.rotation.z=(LX[lane]-xs)*-.12;
 shieldM.visible=!!shield;jet.visible=flame.visible=jetT>0;if(jetT>0)flame.scale.y=.8+Math.random()*.5;
 C.position.x+=(xs*.7-C.position.x)*Math.min(1,dt*5);C.position.y+=(y*.85+4.2-C.position.y)*Math.min(1,dt*4);C.lookAt(xs*.5,y*.7+1.2,-8);
 sun.position.set(C.position.x+6,14,6);
});
function clearRow(){for(let i=objs.length-1;i>=0;i--)if(objs[i].z>-20){S.remove(objs[i].m);objs.splice(i,1)}}
