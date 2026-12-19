S.background=new THREE.Color(0xfff3e0);S.fog=new THREE.Fog(0xfff3e0,30,90);lights(1.1);
const LX=[-2,0,2],FY=[0,4.2];
const fl0=new THREE.Mesh(new THREE.PlaneGeometry(8,400),mat(0xe8e1d5));fl0.rotation.x=-Math.PI/2;fl0.position.z=-150;S.add(fl0);
const shops=[];const SC=[0xff6b6b,0xffd166,0x4ecdc4,0x5a6cff,0xf78c6b,0xb48cff];const SN=['SHOES','TOYS','CAFE','BOOKS','TECH','GAMES','SALE','FASHION'];
for(let i=0;i<20;i++)[-1,1].forEach(sd=>{const g=new THREE.Group();[0,1].forEach(f=>{const s=new THREE.Mesh(new THREE.BoxGeometry(2,3.6,9),mat(SC[(i+f*2+(sd>0?3:0))%6]));s.position.set(sd*5,FY[f]+1.8,0);g.add(s);const lb=labelMesh(SN[(i*2+f+(sd>0?1:0))%SN.length],3,.7,'#ffffff','#141a3a');lb.position.set(sd*3.99,FY[f]+3.1,0);lb.rotation.y=-sd*Math.PI/2;g.add(lb)});g.position.z=-i*10;S.add(g);shops.push(g)});
let segs=[],items=[],nextZ=-10;
function seg(z){const g=new THREE.Group();const hole=Math.random()<.22&&z<-30;if(!hole){const p=new THREE.Mesh(new THREE.BoxGeometry(6.6,.25,10),new THREE.MeshPhysicalMaterial({color:0xbfe8ff,transparent:true,opacity:.45,roughness:.1}));p.position.set(0,FY[1]-.12,0);g.add(p);[-3.3,3.3].forEach(x=>{const r=new THREE.Mesh(new THREE.BoxGeometry(.08,1,10),mat(0xc0c8d8,{metalness:.5}));r.position.set(x,FY[1]+.5,0);g.add(r)})}
 g.position.z=z;S.add(g);segs.push({g:g,z:z,hole:hole});
 if(z>-35)return;const r=Math.random();if(r<.18&&z<-20){const e=new THREE.Group();const ramp=new THREE.Mesh(new THREE.BoxGeometry(1.6,.2,9),mat(0x9aa0ad,{metalness:.4}));ramp.rotation.x=Math.atan2(FY[1],9);ramp.position.y=FY[1]/2;e.add(ramp);const sig=labelMesh('▲ UP',1.4,.5,'#3dff8a','#141a3a');sig.position.set(0,1.2,4.3);e.add(sig);const ln=Math.floor(Math.random()*3);e.position.set(LX[ln],0,z);S.add(e);items.push({m:e,t:'esc',ln:ln,f:0})}
 else for(let k=0;k<2;k++){const f=Math.random()<.5?0:hole?0:1,ln=Math.floor(Math.random()*3),zz=z+(k?-3:3),q=Math.random();let m,t;
  if(q<.35){m=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.2,.9,1.6),mat(0x9aa0ad,{metalness:.6,wireframe:false}));b.position.y=.8;const h=new THREE.Mesh(new THREE.BoxGeometry(1.2,.08,.08),mat(0x333333));h.position.set(0,1.3,.8);m.add(b,h);t='trolley'}
  else if(q<.5&&f===0){m=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(.9,1,.6,16),mat(0xd0d4dc));b.position.y=.3;const w=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,1.6,6),new THREE.MeshBasicMaterial({color:0x7fd4ff}));w.position.y=1;m.add(b,w);t='fountain'}
  else if(q<.62){m=new THREE.Mesh(new THREE.BoxGeometry(1.6,.5,.4),mat(0xff3b30));m.position.y=1.6;const g2=new THREE.Group();g2.add(m);const sg=labelMesh('WET FLOOR',1.4,.4,'#ffd23f','#141a3a');sg.position.set(0,1.6,.21);g2.add(sg);m=g2;t='banner'}
  else{m=new THREE.Mesh(new THREE.TorusGeometry(.3,.1,8,16),mat(0xffd23f,{metalness:.6,emissive:0x553300}));m.position.y=.8;const g2=new THREE.Group();g2.add(m);m=g2;t='coin'}
  m.position.set(LX[ln],FY[f],zz);S.add(m);items.push({m:m,t:t,ln:ln,f:f})}}
const pl=mkPerson(0x2f5bff,0,1);pl.scale.setScalar(.9);
let st='menu',lane=1,floor=0,y=0,vy=0,slide=0,spd=12,dist=0,coins=0,falling=false;
function reset(){segs.forEach(s=>S.remove(s.g));items.forEach(i=>S.remove(i.m));segs=[];items=[];nextZ=10;while(nextZ>-110){seg(nextZ);nextZ-=10}lane=1;floor=0;y=0;vy=0;slide=0;spd=12;dist=0;coins=0;falling=false}
function act(a){if(st!=='play')return;if(a==='L')lane=Math.max(0,lane-1);if(a==='R')lane=Math.min(2,lane+1);if(a==='U'&&Math.abs(y-FY[floor])<.05){vy=8.5;beep(600,.06,'triangle',.05)}if(a==='D'){slide=.7;if(y>FY[floor])vy=-12}}
addEventListener('keydown',e=>{const m={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',Space:'U',ArrowDown:'D',KeyS:'D'}[e.code];if(m)act(m)});
let sx=0,sy=0;addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});addEventListener('pointerup',e=>{const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<25)return;if(Math.abs(dx)>Math.abs(dy))act(dx>0?'R':'L');else act(dy<0?'U':'D')});
function end(why){if(st!=='play')return;st='over';shake=.3;beep(140,.4,'sawtooth',.1);const sc=Math.floor(dist)+coins*10;MIV.over(sc);show(sc+' points',why+' · '+Math.floor(dist)+' m, '+coins+' coins · tap to run again');begin(start)}
function start(){reset();st='play';MIV.start()}
reset();show('Mall Sprint','Dash through a two-floor shopping mall. Swipe or use arrows: left/right to change lane, up to jump, down to slide. Green UP escalators carry you to the glass upper floor, where coins pay double, but watch for gaps in the glass! Dodge trolleys, fountains and low banners.');begin(start);
loop((dt,t)=>{if(st==='play'){spd=Math.min(26,spd+dt*.25);const dz=spd*dt;dist+=dz;
  shops.forEach(s=>{s.position.z+=dz;if(s.position.z>15)s.position.z-=200});segs.forEach(s=>{s.g.position.z+=dz;s.z+=dz});items.forEach(i=>i.m.position.z+=dz);nextZ+=dz;
  segs=segs.filter(s=>{if(s.z>20){S.remove(s.g);return false}return true});while(nextZ>-110){seg(nextZ);nextZ-=10}
  if(floor===1&&y>=FY[1]-.05&&!falling){const s=segs.find(s=>Math.abs(s.z)<5);if(s&&s.hole){falling=true;say('Through the gap!','#ff9f43',700)}}
  if(falling){floor=0;falling=false;vy=Math.min(vy,0)}
  vy-=24*dt;y+=vy*dt;const fy=FY[floor];if(y<fy){y=fy;vy=0}slide=Math.max(0,slide-dt);
  for(const it of items){if(it.dead)continue;const z=it.m.position.z;if(it.t==='esc'){if(floor===0&&lane===it.ln&&z>-4&&z<4.5&&y<.3){y=Math.max(y,(z+4.5)/9*FY[1]);if(z>3.5){floor=1;y=FY[1];it.dead=1;say('Upstairs: coins ×2','#3dff8a',700);beep(880,.1,'triangle')}}continue}
   if(Math.abs(z)>.8||it.ln!==lane||it.f!==floor)continue;if(it.t==='coin'){it.dead=1;S.remove(it.m);coins+=floor?2:1;beep(1200,.05,'triangle',.05);continue}
   const ry=y-FY[floor];if(it.t==='banner'){if(slide<=0)end('Hit a hanging banner')}else if(ry<(it.t==='fountain'?.7:1.1))end(it.t==='trolley'?'Crashed into a trolley':'Splashed into a fountain')}
  items=items.filter(i=>{if(i.dead&&i.t!=='esc')return false;if(i.m.position.z>12){S.remove(i.m);return false}return true});items.forEach(i=>{if(i.t==='coin')i.m.rotation.y+=dt*4});
  MIV.score(Math.floor(dist)+coins*10);hud.textContent=Math.floor(dist)+' m   ·   Coins '+coins+'   ·   '+(floor?'Upper floor':'Ground floor')}
 pl.position.set(pl.position.x+(LX[lane]-pl.position.x)*Math.min(1,dt*12),y,0);pl.scale.y=slide>0?.5:.9;pl.rotation.x=st==='play'?Math.sin(t*14)*.08:0;
 C.position.set(pl.position.x*.5,y+3.6,6.5);C.lookAt(pl.position.x*.4,y+1,-8)});
