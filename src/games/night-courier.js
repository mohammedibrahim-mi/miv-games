/* Night Courier: open neon city, timed pickups and drops, drift combos, traffic. Built on the NR kit. */
NR.night({fog:.0078});NR.post();
const city=NR.cityGrid({n:6,B:72,w:8,park:[[2,3]],arches:12});
const car=NR.car({color:0x3a2a7a,accent:NR.PAL.cyan});
const D=NR.drive({top:52,acc:17,nitroTop:22,nitroAcc:15,turn:2.25});
const traffic=NR.traffic(city,NR.low?9:16);
const H=NR.hud.make({drift:true,compass:true});H.show(false);H.mapPath(city.mapPaths,.55,16);
const pad=NR.pad({onReset:()=>{if(st==='play')rescue()}});pad.show(false);
const V=THREE.Vector3,tmp=new V(),tmp2=new V();

/* glowing checkpoint column */
const fade=NR.cv(8,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.75,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,.9)');x.fillStyle=g;x.fillRect(0,0,w,h)});
function beacon(col){const g=new THREE.Group();const m=new THREE.MeshBasicMaterial({map:fade,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
 const cyl=new THREE.Mesh(new THREE.CylinderGeometry(4,4,46,40,1,true),m);cyl.position.y=23;g.add(cyl);const inner=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,80,12,1,true),m);inner.position.y=40;g.add(inner);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(4.2,.16,8,48),NR.glowM(col));ring.rotation.x=Math.PI/2;ring.position.y=.2;g.add(ring);const ring2=ring.clone();ring2.scale.setScalar(.6);g.add(ring2);
 const pool=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.MeshBasicMaterial({map:NR.tex.grad,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));pool.rotation.x=-Math.PI/2;pool.position.y=.05;g.add(pool);
 g.traverse(o=>o.userData.mivS=1);g.visible=false;S.add(g);return{g:g,ring:ring,ring2:ring2,cyl:cyl}}
const bPick=beacon(0xffb13b),bDrop=beacon(0x22e6ff);

const SENDERS=['RELAY 9 · DISPATCH','MAMA KOI · NOODLE BAR','UNIT 7 · FIXER','GRID CLINIC · NIGHT DESK','HALO WARD ARCADE','DOC VANTA · PARTS'];
const PICK=['Sealed case waiting at the ramen counter. Don\'t shake it.','Grab the cold box from the clinic loading bay. Fast.','Three data shards behind the arcade. Courier code: NOVA.','Parts crate on the corner. Owner says you know the price.','Hot noodles for the night shift. Twelve bowls. Go.','A sealed envelope. No names. Just drive.'];
const DROP=['Drop it at the tower lobby. Client is watching the clock.','Deliver to the rooftop lift. Ring twice.','Bring it to the garage under the bridge.','Handoff at the hotel doors. Smile for the camera.','Client is waiting by the arches. Make it quick.','Drop at the club side door. Bouncer knows you.'];

let st='menu',clock=0,cash=0,jobs=0,job=null,ti=0,shown=0;
let dCur=0,dMult=1,dChain=0,dGrace=0,dBest=0,dBank=0,trailAcc=0,nitroFx=0,hitCd=0,lastJobT=0;

function newJob(){const from=new V(D.x,0,D.z);const p=city.randSpot(from,150);const k=(Math.random()*SENDERS.length)|0;job={phase:'pickup',p:p,sender:SENDERS[k],k:k,t0:clock};
 bPick.g.position.copy(p);bPick.g.visible=true;bDrop.g.visible=false;H.toast(SENDERS[k],PICK[(Math.random()*PICK.length)|0]);NR.chime()}
function pickedUp(){const from=new V(D.x,0,D.z);const p=city.randSpot(from,220);job.phase='drop';job.p=p;job.dist=p.distanceTo(from);job.tStart=performance.now();
 bPick.g.visible=false;bDrop.g.position.copy(p);bDrop.g.visible=true;H.toast(job.sender,DROP[(Math.random()*DROP.length)|0]);H.big('PACKAGE SECURED','DROP • '+Math.round(job.dist)+' M','#ffb13b');beep(660,.08,'triangle',.07)}
function delivered(){const secs=(performance.now()-job.tStart)/1000,par=job.dist/22;const bonus=Math.max(0,Math.round((par-secs)*12));const pay=200+Math.round(job.dist*.8)+bonus;cash+=pay;jobs++;
 const add=Math.round(16+job.dist/14);clock+=add;H.big('DELIVERED','+'+pay+' CR  ·  +'+add+' S'+(bonus>0?'  ·  FAST':''),'#22e6ff');NR.chime();shake=.15;bDrop.g.visible=false;job=null;setTimeout(()=>{if(st==='play')newJob()},900)}

function rescue(){const s=city.snap(new V(D.x,0,D.z));const fwd=Math.sin(D.h),fz=Math.cos(D.h);let h=s.h;if(h===0)h=fz>=0?0:Math.PI;else h=fwd>=0?Math.PI/2:-Math.PI/2;D.place(s.p.x,s.p.z,h);D.vx=D.vz=0;NR.cam.reset();dropDrift(true);beep(300,.1,'triangle',.06)}
function dropDrift(lost){if(dCur>0&&!lost){const pts=Math.round(dCur*dMult);dBank+=pts;cash+=Math.round(pts/10);if(pts>dBest)dBest=pts;if(pts>150)H.big('DRIFT +'+pts,'x'+dMult+' COMBO','#ff2fd6')}else if(dCur>60&&lost)H.big('COMBO LOST','','#ff2a3d');dCur=0;dMult=1;dChain=0;dGrace=0}

function start(){const s=city.node(3,3);D.place(s.x,s.z+20,0);D.nitro=1;clock=120;cash=0;jobs=0;dCur=0;dMult=1;dChain=0;dBest=0;dBank=0;NR.cam.reset();
 traffic.forEach(c=>{c.t=Math.random()});st='play';H.show(true);pad.show(true);NR.audio.start();MIV.start();setTimeout(newJob,600);H.big('SHIFT START','120 S ON THE CLOCK','#22e6ff')}
function over(){st='over';H.show(false);pad.show(false);NR.audio.stop();NR.speed=NR.nitro=0;dropDrift(false);const sc=cash;MIV.over(sc);
 show('Shift over · '+sc+' CR',jobs+' deliveries · best drift '+dBest+' · tap to ride again');begin(start)}

show('Night Courier','Run deliveries across a neon city before the shift clock runs out. Drive to the amber column to pick up, then the cyan column to drop. Fast drops pay more and add time. Drift (Space handbrake) to build combos and charge nitro (Shift). W/S gas and brake, A/D steer, R to get back on the street, M to mute.');begin(start);

loop((dt,t)=>{
 if(st==='play'){clock-=dt;const inp=pad.read();const ev=D.step(dt,inp);
  /* buildings and city edges */const pos=tmp.set(D.x,0,D.z);const n=city.collide(pos,1.15);if(n){const vn=D.vx*n.x+D.vz*n.z;if(vn<0){D.vx-=vn*n.x*1.35;D.vz-=vn*n.z*1.35;D.vx*=.82;D.vz*=.82;if(hitCd<=0&&-vn>6){shake=Math.min(.45,-vn*.025);NR.sparks(tmp2.copy(pos).addScaledVector(n,-1.1).setY(.5),{x:D.vx*.3,z:D.vz*.3},0xffc46b,14);beep(90,.15,'sawtooth',.1);hitCd=.3;if(-vn>14)dropDrift(true)}}D.x=pos.x;D.z=pos.z}
  hitCd-=dt;
  /* traffic */traffic.step(dt);for(const c of traffic){const dx=D.x-c.g.position.x,dz=D.z-c.g.position.z,dd=Math.hypot(dx,dz);if(dd<2.7&&dd>.01){const nx=dx/dd,nz=dz/dd;D.x+=nx*(2.7-dd);D.z+=nz*(2.7-dd);const vn=D.vx*nx+D.vz*nz;if(vn<0){D.vx-=vn*nx*1.4;D.vz-=vn*nz*1.4}D.vx*=.7;D.vz*=.7;c.hit=1.6;
   if(hitCd<=0){shake=.35;NR.sparks(tmp2.set(D.x-nx*1.3,.6,D.z-nz*1.3),{x:0,z:0},0xffffff,18);beep(110,.2,'square',.1);hitCd=.4;dropDrift(true);cash=Math.max(0,cash-25);H.big('-25 CR','TRAFFIC HIT','#ff2a3d')}}}
  /* drift combo: chain drifts together for a bigger multiplier */
  if(D.drifting){if(ev.driftStart&&dGrace>0){dChain++;dMult=Math.min(8,1+dChain)}dCur+=dt*D.speed*Math.abs(D.slip)*9;dGrace=1.3;
   trailAcc+=D.speed*dt;if(trailAcc>.45){trailAcc=0;[-.9,.9].forEach(x=>{car.g.localToWorld(tmp2.set(x,0,-1.38));NR.trail(tmp2,D.h,dMult>2?NR.PAL.magenta:NR.PAL.cyan)})}
   if(Math.random()<.5){car.g.localToWorld(tmp2.set((Math.random()<.5?-.9:.9),.15,-1.5));NR.sparks(tmp2,{x:-D.vx*.1,z:-D.vz*.1},Math.random()<.5?0xff7ae8:0xffc46b,1)}}
  else if(dCur>0){dGrace-=dt;if(dGrace<=0)dropDrift(false)}
  /* jobs */if(job){const d=Math.hypot(job.p.x-D.x,job.p.z-D.z);if(d<5){if(job.phase==='pickup')pickedUp();else delivered()}}
  if(clock<=0){clock=0;over()}
  /* car, fx, audio, hud */
  car.g.position.set(D.x,0,D.z);car.g.rotation.y=D.h;car.update(dt,{speed:D.vF,steer:-inp.steer,throttle:inp.throttle,brake:inp.brake&&D.vF>1,nitro:D.boost,slip:D.slip,yaw:D.yaw});
  const kmh=Math.abs(D.vF)*3.6;NR.speed=NR.clamp(kmh/230,0,1);nitroFx+=((D.boost?1:0)-nitroFx)*Math.min(1,dt*6);NR.nitro=nitroFx;if(D.boost&&Math.random()<.3)shake=Math.max(shake,.05);
  NR.audio.set(D.rpm,inp.throttle,D.drifting?Math.min(1,Math.abs(D.slip)*2):0,D.boost?1:0,NR.speed);
  H.set({rpm:D.rpm,kmh:kmh,gear:D.gear,charge:D.nitro,nitro:D.boost,tcs:D.tcs,abs:D.abs});H.drift(dMult,dCur,dBank,dBest);
  if(job){const dx=job.p.x-D.x,dz=job.p.z-D.z,fx=Math.sin(D.h),fz=Math.cos(D.h);const b=Math.atan2(-dx*Math.cos(D.h)+dz*Math.sin(D.h),dx*fx+dz*fz);H.compass(job.phase==='pickup'?'PICKUP':'DROP',Math.hypot(dx,dz),b);H.map(D.x,D.z,D.h,[job.p.x,job.p.z])}
  else{H.compass('STANDBY',0,0);H.map(D.x,D.z,D.h,null)}
  hud.textContent=Math.ceil(clock)+' s   ·   '+cash+' CR   ·   '+jobs+' drops';MIV.score(cash);
  NR.cam.chase(car,dt,{yaw:D.yaw,dist:6.4,h:2.2})}
 else{/* idle flyover */const a=t*.06;C.position.set(Math.cos(a)*150,60+Math.sin(t*.1)*10,Math.sin(a)*150);C.lookAt(0,8,0);if(C.fov!==65){C.fov=65;C.updateProjectionMatrix()}car.g.position.set(city.O+3*city.B,0,city.O+3*city.B+20)}
 /* beacons pulse */[bPick,bDrop].forEach((b,i)=>{if(!b.g.visible)return;const k=1+Math.sin(t*4+i)*.08;b.ring.scale.setScalar(k);b.ring2.scale.setScalar(.6+((t*.8)%1)*.5);b.cyl.rotation.y+=dt*.5})});
