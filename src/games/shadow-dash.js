S.background=new THREE.Color(0xfff2dc);S.fog=new THREE.Fog(0xfff2dc,25,70);lights(1.1);
const floorT=new THREE.Mesh(new THREE.BoxGeometry(4,.3,400),mat(0xf2c27a));floorT.position.set(0,-.15,-180);S.add(floorT);floorT.material=mat(0xf2c27a);const under=new THREE.Mesh(new THREE.PlaneGeometry(4,400),new THREE.MeshBasicMaterial({color:0x2a1f3a,side:THREE.DoubleSide}));under.rotation.x=Math.PI/2;under.position.set(0,-.31,-180);S.add(under);S.background=new THREE.Color(0xfff2dc);const dark=new THREE.Mesh(new THREE.PlaneGeometry(200,40),new THREE.MeshBasicMaterial({color:0x3a2f55}));dark.position.set(0,-20.3,-60);S.add(dark);
const me=mkPerson(0xff5a5f,0,1);me.scale.setScalar(.8);const sh=mkPerson(0x141018,0,1);sh.scale.set(.8,-.8,.8);sh.children.forEach(c=>c.material=new THREE.MeshBasicMaterial({color:0x141018}));
let obs=[],nextZ=-14,st='menu',y=[0,0],vy=[0,0],spd=9,dist=0,coins=0,flip=false;
function spawn(){while(nextZ>-80){const lane=Math.random()<.5?0:1;const h=.45+Math.random()*.4;const m=new THREE.Mesh(new THREE.BoxGeometry(1.6,h,.6),lane?mat(0x6a4aff):mat(0xff7a1a));m.position.set(0,lane?-.3-h/2:h/2,nextZ);S.add(m);obs.push({m:m,lane:lane,h:h,z:nextZ});
  if(Math.random()<.35){const l2=1-lane;const zz=nextZ-1.2-Math.random()*2.5;const m2=new THREE.Mesh(new THREE.BoxGeometry(1.6,.6,.6),l2?mat(0x6a4aff):mat(0xff7a1a));m2.position.set(0,l2?-.6:.3,zz);S.add(m2);obs.push({m:m2,lane:l2,h:.6,z:zz})}nextZ-=6+Math.random()*5-Math.min(2,dist*.004)}}
function reset(){obs.forEach(o=>S.remove(o.m));obs=[];nextZ=-32;y=[0,0];vy=[0,0];spd=9;dist=0;spawn()}
function jump(i){if(st!=='play')return;if(y[i]<=.01){vy[i]=8.5;beep(i?300:600,.05,'triangle',.05)}}
addEventListener('keydown',e=>{if(e.code==='KeyW'||e.code==='ArrowUp'||e.code==='KeyF')jump(0);if(e.code==='KeyS'||e.code==='ArrowDown'||e.code==='KeyJ')jump(1);if(e.code==='Space'){jump(0);jump(1)}});
addEventListener('pointerdown',e=>{if(st==='play'&&ok())jump(e.clientY<innerHeight/2?0:1)});
function start(){reset();st='play';MIV.start()}
reset();show('Shadow Dash','You run along the top of the beam, and your shadow runs upside down underneath it. Each has its own obstacles: tap the TOP half of the screen (or Up/W) to jump yourself, the BOTTOM half (or Down/S) to make your shadow jump. Both at once with Space. If either one trips, the run is over.');begin(start);
loop((dt,t)=>{me.userData.run=sh.userData.run=st==='play'?Math.min(12,spd):0;if(st==='play'){spd=Math.min(22,spd+dt*.2);const dz=spd*dt;dist+=dz;obs.forEach(o=>{o.z+=dz;o.m.position.z=o.z});nextZ+=dz;spawn();
  for(let i=0;i<2;i++){vy[i]-=24*dt;y[i]=Math.max(0,y[i]+vy[i]*dt);if(y[i]===0)vy[i]=0}
  for(const o of obs){if(Math.abs(o.z)<.5&&y[o.lane]<o.h-.05){st='over';shake=.3;beep(140,.4,'sawtooth',.1);const sc=Math.floor(dist);MIV.over(sc);show(sc+' points',(o.lane?'Your shadow':'You')+' tripped after '+sc+' m · tap to run again');begin(start);break}}
  obs=obs.filter(o=>{if(o.z>6){S.remove(o.m);return false}return true});MIV.score(Math.floor(dist));hud.textContent=Math.floor(dist)+' m   ·   '+Math.round(spd*3.6)+' km/h   ·   Top half: you   ·   Bottom half: shadow'}
 me.position.set(0,y[0],0);sh.position.set(0,-.3-y[1],0);me.rotation.x=Math.sin(t*14)*.1;sh.rotation.x=-Math.sin(t*14)*.1;C.position.set(6.5,.2,5);C.lookAt(0,0,-5)});
