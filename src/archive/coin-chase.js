S.background=new THREE.Color(0xa8e0ff);S.fog=new THREE.Fog(0xa8e0ff,25,90);lights(1);
const LX=[-2.2,0,2.2];const path=new THREE.Mesh(new THREE.PlaneGeometry(7,400),mat(0xd8c49a));path.rotation.x=-Math.PI/2;path.position.z=-150;S.add(path);
const grass=new THREE.Mesh(new THREE.PlaneGeometry(200,400),mat(0x8bd450));grass.rotation.x=-Math.PI/2;grass.position.set(0,-.02,-150);S.add(grass);
const trees=[];for(let i=0;i<30;i++)[-1,1].forEach(sd=>{const t=new THREE.Mesh(new THREE.ConeGeometry(1.3,3.6,7),mat(0x2e9e5b));t.position.set(sd*(6+Math.random()*4),1.8,-i*8);S.add(t);trees.push(t)});
const coinG=new THREE.CylinderGeometry(.32,.32,.08,16);coinG.rotateX(Math.PI/2);const goldM=mat(0xffd23f,{emissive:0x7a5c00,metalness:.5}),fakeM=mat(0xffc53a,{emissive:0x6a3a00,metalness:.5});
let objs=[],st='menu',lane=1,px=0,py=0,vy=0,dist=0,spd=10,got=0,nextZ=-15,run=0,streak=0;
function trail(z){const l=Math.floor(Math.random()*3);const trap=Math.random()<Math.min(.45,.2+dist*.0008);const tell=trap?(Math.random()<.5?'crow':'tint'):null;
 for(let k=0;k<6;k++){const c=new THREE.Mesh(coinG,trap&&tell==='tint'?fakeM:goldM);c.position.set(LX[l],.9,z-k*1.3);S.add(c);objs.push({m:c,type:'coin',lane:l})}
 if(trap){const hz=z-6*1.3-1;const hole=new THREE.Mesh(new THREE.BoxGeometry(2,.05,3),new THREE.MeshBasicMaterial({color:0x1a1206}));hole.position.set(LX[l],.03,hz);hole.visible=false;S.add(hole);objs.push({m:hole,type:'hole',lane:l});
  if(tell==='crow'){const crow=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),mat(0x141a3a));const w1=new THREE.Mesh(new THREE.BoxGeometry(.9,.05,.3),mat(0x141a3a));crow.add(b,w1);crow.position.set(LX[l],3.4,z-3);S.add(crow);objs.push({m:crow,type:'crow',lane:l})}}
 if(Math.random()<.4){const o=(l+1+Math.floor(Math.random()*2))%3;const log=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,2,10),mat(0x7a4b2a));log.rotation.z=Math.PI/2;log.position.set(LX[o],.35,z-4);S.add(log);objs.push({m:log,type:'log',lane:o})}}
function gen(){while(nextZ>-110){trail(nextZ);nextZ-=Math.max(13,18-dist*.004)}}
const me=new THREE.Group();const bd=new THREE.Mesh(new THREE.BoxGeometry(.5,.8,.35),mat(0xff9f43));bd.position.y=.95;const hd=new THREE.Mesh(new THREE.SphereGeometry(.25,10,8),mat(0xffd1a1));hd.position.y=1.6;const legs=[-.12,.12].map(x=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.18,.55,.18),mat(0x2b2d42));l.position.set(x,.28,0);me.add(l);return l});me.add(bd,hd);S.add(me);
function reset(){objs.forEach(o=>S.remove(o.m));objs=[];lane=1;px=0;py=0;vy=0;dist=0;spd=10;got=0;nextZ=-15;streak=0;gen()}
function act(a){if(st!=='play'||!ok())return;if(a==='l'&&lane>0)lane--;if(a==='r'&&lane<2)lane++;if(a==='u'&&py<.01){vy=8.5;beep(700,.06,'triangle',.05)}}
addEventListener('keydown',e=>{const k=e.code;if(k==='ArrowLeft'||k==='KeyA')act('l');if(k==='ArrowRight'||k==='KeyD')act('r');if(k==='ArrowUp'||k==='KeyW'||k==='Space')act('u')});
addEventListener('pointerup',()=>{const dx=P.sx-P.ox,dy=P.sy-P.oy;if(Math.hypot(dx,dy)<20)return act('u');if(Math.abs(dx)>Math.abs(dy))act(dx<0?'l':'r');else act('u')});
function start(){reset();st='play';MIV.start()}
reset();show('Coin Chase','Follow the coin trails, but not all of them! Some trails lead straight into a hidden pit. Watch for the tells: a crow circling above the trail, or coins with a slightly orange glint. Switch lanes (arrows/swipe) before the end of a bad trail, and jump (Up/Space/tap) over logs.');begin(start);
C.position.set(0,4.5,7);
loop((dt,t)=>{if(st==='play'){spd=Math.min(20,10+dist*.008);const dz=spd*dt;dist+=dz;run+=dz;nextZ+=dz;objs.forEach(o=>o.m.position.z+=dz);trees.forEach(tr=>{tr.position.z+=dz;if(tr.position.z>12)tr.position.z-=240});gen();
  vy-=24*dt;py=Math.max(0,py+vy*dt);if(py===0)vy=0;
  for(const o of objs){if(o.dead)continue;const z=o.m.position.z;if(o.type==='hole'&&z>-10)o.m.visible=true;if(o.type==='crow'){o.m.position.x=LX[o.lane]+Math.sin(t*3)*.8;o.m.children[1].rotation.x=Math.sin(t*12)*.6}
   if(o.lane!==lane&&Math.abs(o.m.position.x-px)>1)continue;
   if(o.type==='coin'&&Math.abs(z)<.6&&Math.abs(o.m.position.x-px)<.8){o.dead=1;S.remove(o.m);got++;streak++;beep(1100+Math.min(streak,10)*30,.04,'triangle',.05)}
   if(o.type==='hole'&&Math.abs(z)<1.3&&Math.abs(o.m.position.x-px)<.9&&py<.3){st='over';shake=.4;beep(260,.6,'sine',.12);const sc=Math.floor(dist)+got*10;MIV.over(sc);show(sc+' points','A trap trail! Watch for crows and orange coins · tap to run again');begin(start);break}
   if(o.type==='log'&&Math.abs(z)<.5&&Math.abs(o.m.position.x-px)<1&&py<.6){st='over';shake=.4;beep(100,.5,'sawtooth',.1);const sc=Math.floor(dist)+got*10;MIV.over(sc);show(sc+' points','Tripped over a log · tap to run again');begin(start);break}}
  objs=objs.filter(o=>{if(o.dead)return false;if(o.m.position.z>10){S.remove(o.m);return false}return true});objs.forEach(o=>{if(o.type==='coin')o.m.rotation.y+=dt*4});
  const sc=Math.floor(dist)+got*10;hud.textContent=sc+'   ·   Coins '+got;MIV.score(sc)}
 px+=(LX[lane]-px)*Math.min(1,dt*12);me.position.set(px,py,0);const sw=Math.sin(run*1.1)*.6;legs[0].rotation.x=sw;legs[1].rotation.x=-sw;C.position.x+=(px*.5-C.position.x)*.1;C.lookAt(px*.4,.8,-10)});