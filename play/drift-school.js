/* Drift School: neon lot, gates in order, drift combos. Uses the NR drift model. */
NR.night({fog:.008});NR.post();
const LOT=60,V=THREE.Vector3;
const ast=NR.cv(256,256,(x,w,h)=>{x.fillStyle='#17141f';x.fillRect(0,0,w,h);for(let i=0;i<4000;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.04)':'rgba(0,0,0,.2)';x.fillRect(Math.random()*w,Math.random()*h,2,2)}x.strokeStyle='rgba(139,92,255,.35)';x.lineWidth=2;x.strokeRect(0,0,w,h)});ast.wrapS=ast.wrapT=THREE.RepeatWrapping;ast.repeat.set(10,10);
const pud=NR.cv(128,128,(x,w,h)=>{x.fillStyle='#a8a8a8';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){const px=Math.random()*w,py=Math.random()*h,r=10+Math.random()*30,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'#111');g.addColorStop(1,'rgba(17,17,17,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}});pud.wrapS=pud.wrapT=THREE.RepeatWrapping;pud.repeat.set(5,5);
const pad0=new THREE.Mesh(new THREE.PlaneGeometry(LOT*2+20,LOT*2+20),new THREE.MeshStandardMaterial({map:ast,roughnessMap:pud,roughness:1,metalness:.3,envMapIntensity:.6}));pad0.rotation.x=-Math.PI/2;S.add(pad0);
/* glowing lot border and a ring of towers */
const edge=[[-LOT,-LOT],[LOT,-LOT],[LOT,LOT],[-LOT,LOT],[-LOT,-LOT]];for(let i=0;i<4;i++){const a=edge[i],b=edge[i+1],m=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b[0]-a[0])+.4||.4,.25,Math.abs(b[1]-a[1])+.4||.4,2,1,2),NR.glowM(i%2?NR.PAL.magenta:NR.PAL.cyan));m.position.set((a[0]+b[0])/2,.12,(a[1]+b[1])/2);S.add(m)}
NR.cityAlong(NR.path([[-LOT-10,-LOT-10],[LOT+10,-LOT-10],[LOT+10,LOT+10],[-LOT-10,LOT+10]],true,3),{w:1,step:13,arches:false,skyline:true,R:200,lampStep:30,sides:[1]});
const car=NR.car({color:0x7a1430,accent:NR.PAL.magenta});const D=NR.drive({top:40,acc:15,turn:2.5,grip:7,drift:1.1});
const H=NR.hud.make({drift:true});H.show(false);const pad=NR.pad({nitro:false,onReset:()=>{if(st==='play'){D.vx=D.vz=0;D.yaw=0}}});pad.show(false);
const pyG=new THREE.CylinderGeometry(.18,.32,1.3,12),pyM=NR.glowM(0xff7a1a);
let gates=[],gi=0,st='menu',pts=0,dCur=0,dMult=1,dChain=0,dGrace=0,dBest=0,time=0,laps=0,trailAcc=0,hitCd=0;
function mkGates(){gates.forEach(g=>S.remove(g.g));gates=[];const n=8;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=24+Math.sin(i*2.3)*8;const gx=Math.cos(a)*r,gz=Math.sin(a)*r*.85;const g=new THREE.Group();g.position.set(gx,0,gz);g.rotation.y=-a;
  const arch=new THREE.Mesh(new THREE.TorusGeometry(3.8,.14,8,40,Math.PI),NR.glowM(NR.PAL.cyan));g.add(arch);const pA=new THREE.Mesh(pyG,pyM),pB=new THREE.Mesh(pyG,pyM);pA.position.x=3.8;pB.position.x=-3.8;pA.position.y=pB.position.y=.65;g.add(pA,pB);
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(9,4),new THREE.MeshBasicMaterial({map:NR.tex.grad,color:NR.PAL.cyan,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));pool.rotation.x=-Math.PI/2;pool.position.y=.04;g.add(pool);
  g.traverse(o=>o.userData.mivS=1);S.add(g);gates.push({x:gx,z:gz,g:g,arch:arch,pool:pool,cones:[new V(gx+Math.cos(-a)*3.8,0,gz-Math.sin(-a)*3.8),new V(gx-Math.cos(-a)*3.8,0,gz+Math.sin(-a)*3.8)]})}gi=0;hl()}
function hl(){gates.forEach((g,i)=>{const on=i===gi,nx=i===(gi+1)%gates.length;g.arch.material.color.setHex(on?NR.PAL.acid:nx?NR.PAL.cyan:0x3a2a6a);g.pool.visible=on;g.arch.scale.setScalar(on?1.08:1)})}
H.mapPath([edge],.9,4);
function bank(lost){if(dCur>0&&!lost){const p=Math.round(dCur*dMult);pts+=p;if(p>dBest)dBest=p;if(p>80)H.big('DRIFT +'+p,'x'+dMult,'#ff2fd6')}dCur=0;dMult=1;dChain=0;dGrace=0}
function start(){D.place(0,-21,Math.PI/2);pts=0;dCur=0;dMult=1;dBest=0;time=60;laps=0;mkGates();NR.cam.reset();st='play';H.show(true);pad.show(true);NR.audio.start();MIV.start();H.big('LESSON START','PASS THE GREEN GATE','#9dff3c')}
mkGates();show('Drift School','W/S to drive, A/D to steer, Space (DRIFT) for the handbrake. Hold a slide to score; chain drifts back to back for a bigger multiplier. Pass the green arch for time. Clipping a pylon costs points.');begin(start);
loop((dt,t)=>{
 if(st==='play'){time-=dt;const inp=pad.read();const ev=D.step(dt,inp);
  if(Math.abs(D.x)>LOT-1.5||Math.abs(D.z)>LOT-1.5){if(Math.abs(D.x)>LOT-1.5){D.vx*=-.4;D.x=Math.sign(D.x)*(LOT-1.5)}if(Math.abs(D.z)>LOT-1.5){D.vz*=-.4;D.z=Math.sign(D.z)*(LOT-1.5)}shake=.2;bank(true);NR.sparks(new V(D.x,.5,D.z),{x:0,z:0},0xffc46b,10)}
  if(D.drifting){if(ev.driftStart&&dGrace>0){dChain++;dMult=Math.min(6,1+dChain)}dCur+=dt*D.speed*Math.abs(D.slip)*10;dGrace=1.2;trailAcc+=D.speed*dt;
   if(trailAcc>.45){trailAcc=0;[-.9,.9].forEach(x=>{NR.trail(car.g.localToWorld(new V(x,0,-1.38)),D.h,dMult>2?NR.PAL.magenta:NR.PAL.cyan)})}if(Math.random()<.4)NR.sparks(car.g.localToWorld(new V(Math.random()<.5?-.9:.9,.15,-1.5)),{x:-D.vx*.1,z:-D.vz*.1},0xff7ae8,1)}
  else if(dCur>0){dGrace-=dt;if(dGrace<=0)bank(false)}
  const g=gates[gi];if(Math.hypot(D.x-g.x,D.z-g.z)<3.8){gi=(gi+1)%gates.length;time+=4;NR.chime();if(gi===0){laps++;time+=6;H.big('LAP '+laps,'+10 S','#9dff3c')}hl()}
  hitCd-=dt;for(const gg of gates)for(const c of gg.cones)if(hitCd<=0&&Math.hypot(D.x-c.x,D.z-c.z)<1.4){hitCd=.6;pts=Math.max(0,pts-30);beep(140,.08,'square',.06);shake=.15;NR.sparks(new V(c.x,.6,c.z),{x:D.vx*.2,z:D.vz*.2},0xff7a1a,12);H.big('-30','PYLON','#ff2a3d')}
  car.g.position.set(D.x,0,D.z);car.g.rotation.y=D.h;car.update(dt,{speed:D.vF,steer:-inp.steer,throttle:inp.throttle,brake:inp.brake&&D.vF>1,slip:D.slip,yaw:D.yaw});
  const kmh=Math.abs(D.vF)*3.6;NR.speed=Math.min(1,kmh/150);H.set({rpm:D.rpm,kmh:kmh,gear:D.gear,charge:Math.min(1,dCur/1000),nitro:false,tcs:D.tcs,abs:D.abs});H.drift(dMult,dCur,pts,dBest);
  H.map(D.x,D.z,D.h,[g.x,g.z]);NR.audio.set(D.rpm,inp.throttle,D.drifting?Math.min(1,Math.abs(D.slip)*2):0,0,NR.speed);
  MIV.score(Math.round(pts));hud.textContent=Math.ceil(time)+' s   ·   '+Math.round(pts)+' pts   ·   gate '+(gi+1)+'/'+gates.length;
  if(time<=0){bank(false);st='over';H.show(false);pad.show(false);NR.audio.stop();NR.speed=0;MIV.over(Math.round(pts));show(Math.round(pts)+' drift points',laps+' laps · best drift '+dBest+' · tap for another session');begin(start)}
  NR.cam.chase(car,dt,{yaw:D.yaw,dist:6.8,h:2.6})}
 else{const a=t*.15;C.position.set(Math.cos(a)*40,18,Math.sin(a)*40);C.lookAt(0,0,0)}
 gates.forEach((g,i)=>{if(i===gi)g.arch.rotation.z=Math.sin(t*3)*.03})});
