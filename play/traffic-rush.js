/* Traffic Rush: neon night highway, weave through traffic, near misses charge nitro. */
NR.night({fog:.0095});NR.post();
const pa=NR.path([[0,60],[0,-220],[0,-500]],false,4),PL=pa.len;
const W=new THREE.Group();S.add(W);W.add(NR.road(pa,{w:7,lanes:3}));W.add(NR.cityAlong(pa,{w:7,archStep:80,skyline:false,step:11}));const W2=W.clone();W2.position.z=-PL;S.add(W2);NR.skyline(0,-250,320);
const H=NR.hud.make({map:false});H.show(false);const pad=NR.pad({drift:false});pad.show(false);
const LANES=[-5.25,-1.75,1.75,5.25],TC=[0xd8dbe6,0x1d2a44,0x6b1430,0x2c6e8f,0xc7a43a,0x23203a,0x8e8e9a,0x4a1f6b];
const me=NR.car({color:0x3a2a7a,accent:NR.PAL.magenta});me.g.rotation.y=Math.PI;
let st='menu',x=1.75,spd=20,dist=0,cars=[],near=0,spawnT=0,tilt=0,charge=.5,boost=0,scroll=0,camX=1.75;
function spawn(){const l=Math.floor(Math.random()*4);if(cars.some(c=>c.lane===l&&c.m.position.z<-120))return;const m=NR.npc(TC[Math.floor(Math.random()*TC.length)]);m.rotation.y=Math.PI;m.position.set(LANES[l],0,-170);cars.push({m:m,lane:l,v:10+Math.random()*12,passed:false})}
function reset(){cars.forEach(c=>S.remove(c.m));cars=[];x=1.75;spd=20;dist=0;near=0;spawnT=0;charge=.5;hud.textContent='0'}
function start(){reset();st='play';H.show(true);pad.show(true);NR.audio.start();MIV.start()}
function end(){st='over';shake=.6;beep(80,.7,'sawtooth',.14);H.show(false);pad.show(false);NR.audio.stop();NR.speed=NR.nitro=0;const sc=Math.floor(dist/10)+near*50;MIV.over(sc);show('Score '+sc,near+' near misses · tap to drive again');begin(start)}
reset();show('Traffic Rush','Night highway. Steer with A/D or the arrows, W to push, S to brake. Pass cars close for near-miss points; every near miss charges nitro (Shift). One hit ends the run.');begin(start);
C.position.set(1.75,3.3,8.8);
loop((dt,t)=>{
 if(st==='play'){const inp=pad.read();const s=inp.steer;boost=inp.nitro&&charge>.02?1:0;if(boost)charge=Math.max(0,charge-dt*.3);
  const target=boost?66:inp.throttle?48:inp.brake?12:Math.min(40,24+dist*.004);spd+=(target-spd)*dt*(boost?2:1.2);
  x=Math.max(-6,Math.min(6,x+s*dt*(7+spd*.08)));tilt+=(s*.12-tilt)*dt*8;dist+=spd*dt;
  spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(.35,1.1-dist*.00012)}
  for(const c of cars){c.m.position.z+=(spd-c.v)*dt;const dx=Math.abs(c.m.position.x-x),dz=Math.abs(c.m.position.z);
   if(dx<1.75&&dz<4.1){NR.sparks(new THREE.Vector3(x,.6,-2),{x:0,z:4},0xffffff,24);end();break}
   if(!c.passed&&c.m.position.z>2){c.passed=true;if(dx<2.7){near++;charge=Math.min(1,charge+.22);H.big('NEAR MISS','+50  ·  NITRO +','#22e6ff');beep(880,.08,'triangle',.07)}}}
  cars=cars.filter(c=>{if(c.m.position.z>20||c.m.position.z<-220){S.remove(c.m);return false}return true});
  scroll=(scroll+spd*dt)%PL;W.position.z=scroll;W2.position.z=scroll-PL;
  const kmh=spd*3.6,gb=NR.gearbox(kmh,inp.throttle);NR.speed=Math.min(1,kmh/230);NR.nitro+=(boost-NR.nitro)*Math.min(1,dt*6);
  H.set({rpm:gb.rpm,kmh:kmh,gear:gb.gear,charge:charge,nitro:boost,tcs:false,abs:inp.brake&&spd>14});NR.audio.set(gb.rpm,inp.throttle||boost?1:.4,0,boost,NR.speed);
  if(st==='play'){const sc=Math.floor(dist/10)+near*50;hud.textContent=sc+'   ·   '+near+' near misses';MIV.score(sc)}
  me.update(dt,{speed:spd,steer:s,throttle:inp.throttle||boost,brake:inp.brake,nitro:!!boost,yaw:-s*.4})}
 me.g.position.x=x;me.g.rotation.y=Math.PI-tilt;
 camX+=(x*.7-camX)*Math.min(1,dt*4);C.position.set(camX,3.3-NR.speed*.4,8.8+NR.speed*.8);C.lookAt(x*.6,1,-16);C.rotateZ(-tilt*.25);NR.fov(dt,62)});
