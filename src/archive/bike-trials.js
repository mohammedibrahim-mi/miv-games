S.background=new THREE.Color(0xa8d8ff);S.fog=new THREE.Fog(0xa8d8ff,30,80);lights(1);
const END=320;
function gy(x){if(x<8)return 0;const k=Math.floor((x-8)/22),u=(x-8)%22,seed=Math.sin(k*12.9+1)*43758.5,r=seed-Math.floor(seed),base=(x-8)*.016;
 if(r<.25)return base+(u>8&&u<12?1.2*Math.sin((u-8)/4*Math.PI):0);if(r<.5)return base+(u<10?u*.22:u<14?2.2:Math.max(0,2.2-(u-14)*.6));if(r<.75)return base+(u>6&&u<16?.4*Math.sin((u-6)/10*Math.PI)+1.1*Math.max(0,1-Math.abs(u-11)/1.6):0);return base+.8*Math.sin(u/22*Math.PI*3)}
const ter=mkTerrain(gy,{top:0x8a6a4a,body:0x6b4a33,deco:()=>{const t=new THREE.Mesh(new THREE.ConeGeometry(1.1,3.4,6),mat(0x2e9e5b));return t}});
const flag=new THREE.Group();const fp=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,4,6),mat(0xffffff));fp.position.y=2;const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),new THREE.MeshBasicMaterial({color:0xff3b30,side:THREE.DoubleSide}));fl.position.set(.8,3.5,0);flag.add(fp,fl);flag.position.set(END,gy(END),0);S.add(flag);
const bike=new THREE.Group();const fr=new THREE.Mesh(new THREE.BoxGeometry(1.5,.12,.12),mat(0xff5a1f));fr.position.y=.65;const fork=new THREE.Mesh(new THREE.BoxGeometry(.1,.7,.1),mat(0xcccccc));fork.position.set(.7,.6,0);fork.rotation.z=-.3;
const wh=[-.7,.7].map(x=>{const w=new THREE.Mesh(new THREE.TorusGeometry(.36,.09,8,18),mat(0x222222));w.position.set(x,.36,0);bike.add(w);return w});
const rider=new THREE.Group();const tor=new THREE.Mesh(new THREE.BoxGeometry(.32,.7,.35),mat(0x2f5bff));tor.position.y=1.25;const hel=new THREE.Mesh(new THREE.SphereGeometry(.24,12,8),mat(0xffd23f));hel.position.y=1.8;rider.add(tor,hel);bike.add(fr,fork,rider);S.add(bike);
let st='menu',x=0,y=0,vx=0,vy=0,ang=0,ground=true,lean=0,time=0,faults=0,checkpoint=0,cps=[80,160,240];
function reset(){ter.clear();x=checkpoint;y=gy(x);vx=0;vy=0;ang=Math.atan(slopeOf(gy,x));lean=0;ter.update(x)}
function start(){checkpoint=0;faults=0;time=0;reset();st='play';MIV.start()}
function crash(){faults++;shake=.3;beep(110,.4,'sawtooth',.1);say('Crash! Back to checkpoint (+5s)','#ff5a5f',1000);time+=5;if(faults>=5){st='over';MIV.over(Math.floor(x));show('Out of tries',Math.floor(x)+' m of '+END+' · tap to ride again');begin(start);return}reset()}
reset();show('Bike Trials','Ride the obstacle course to the red flag. Right/D gas, Left/A brake, Up/W lean back, Down/S lean forward (or the screen corners). Balance over logs and ramps: if your helmet touches the ground you go back to the last checkpoint. Fastest time wins.');begin(start);
function wrap(a){return Math.atan2(Math.sin(a),Math.cos(a))}
loop(dt=>{let gas=keys.ArrowRight||keys.KeyD?1:0,brk=keys.ArrowLeft||keys.KeyA?1:0,lb=keys.ArrowUp||keys.KeyW?1:0,lf=keys.ArrowDown||keys.KeyS?1:0;if(P.down){if(P.x>0)gas=1;else brk=1;if(P.y>.3)lb=1;if(P.y<-.5)lf=1}if(st!=='play'){gas=brk=lb=lf=0}
 if(st==='play'){time+=dt;lean+=((lb-lf)*.5-lean)*Math.min(1,dt*6);const steps=4;for(let s=0;s<steps;s++){const h=dt/steps;vy-=15*h;x+=vx*h;y+=vy*h;const g=gy(x),sl=slopeOf(gy,x),sa=Math.atan(sl);
   if(y<=g){y=g;ground=true;const n=Math.hypot(1,sl),tx=1/n,ty=sl/n;let sp=vx*tx+vy*ty;sp+=(gas*6-brk*(sp>0?10:3))*h-sp*.3*h;sp=Math.max(-3,Math.min(9,sp));vx=tx*sp;vy=ty*sp;const want=sa+lean*(gas?1.1:.6);ang+=wrap(want-ang)*Math.min(1,h*8)}
   else{ground=false;ang+=(lb-lf)*2.2*h}}
  if(Math.abs(wrap(ang-Math.atan(slopeOf(gy,x))))>1.35)crash();
  cps.forEach(c=>{if(x>c&&checkpoint<c){checkpoint=c;say('Checkpoint','#3dff8a',700);beep(880,.1,'triangle')}});
  if(x>=END&&st==='play'){st='over';const sc=Math.max(10,Math.round(1000-time*8-faults*40));MIV.over(sc);show(time.toFixed(1)+' s','Finished with '+faults+' crashes · score '+sc+' · tap to ride again');begin(start)}
  hud.textContent=Math.floor(x)+' / '+END+' m   ·   '+time.toFixed(1)+' s   ·   Crashes '+faults+'/5';MIV.score(Math.floor(x));ter.update(x)}
 bike.position.set(x,y,0);bike.rotation.z=ang;rider.rotation.z=lean*.6;wh.forEach(w=>w.rotation.z-=vx*dt*2.6);C.position.set(x+3,y+3,10);C.lookAt(x+3,y+1,0)});