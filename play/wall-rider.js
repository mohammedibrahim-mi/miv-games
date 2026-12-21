/* Wall Rider: drive the inside of a neon tube, up the walls and across the ceiling, collecting stars. */
NR.night({fog:.012,env:true});NR.post();
const TR=6,TL=120;
const panel=NR.cv(256,256,(x,w,h)=>{x.fillStyle='#0c0a1a';x.fillRect(0,0,w,h);x.strokeStyle='#22e6ff';x.globalAlpha=.55;x.lineWidth=2;x.strokeRect(2,2,w-4,h-4);x.globalAlpha=.18;x.lineWidth=1;for(let i=32;i<w;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke()}
 const C2=['#ff2fd6','#8b5cff','#22e6ff','#ffb13b'];for(let i=0;i<10;i++){x.globalAlpha=.5+Math.random()*.4;x.fillStyle=C2[i%4];x.fillRect(16+Math.random()*(w-60),16+Math.random()*(h-40),8+Math.random()*28,3)}x.globalAlpha=1});panel.wrapS=panel.wrapT=THREE.RepeatWrapping;panel.repeat.set(8,20);
const tube=new THREE.Mesh(new THREE.CylinderGeometry(TR,TR,TL,40,24,true),new THREE.MeshStandardMaterial({color:0x2a2448,map:panel,emissive:0xffffff,emissiveMap:panel,emissiveIntensity:.75,side:THREE.BackSide,metalness:.5,roughness:.35}));tube.rotation.x=Math.PI/2;tube.userData.mivS=1;S.add(tube);
for(let i=0;i<24;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(TR-.06,.07,6,64),NR.glowM(i%4?NR.PAL.cyan:NR.PAL.magenta));r.position.z=-TL/2+i*5;r.userData.mivS=1;S.add(r)}
for(let k=0;k<8;k++){const s=new THREE.Mesh(new THREE.BoxGeometry(.12,.03,TL,1,1,4),NR.glowM(k%2?NR.PAL.purple:0x2a6a9a));const a=k/8*Math.PI*2;s.position.set(Math.sin(a)*(TR-.04),-Math.cos(a)*(TR-.04),0);s.rotation.z=a;s.userData.mivS=1;S.add(s)}
const portal=[-1,1].map(sg=>{const m=new THREE.Mesh(new THREE.CircleGeometry(TR,40),new THREE.MeshBasicMaterial({map:NR.tex.grad,color:sg<0?NR.PAL.magenta:NR.PAL.cyan,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.position.z=sg*TL/2;m.rotation.y=sg<0?0:Math.PI;S.add(m);return m});
const car=NR.car({color:0x6a5a10,accent:NR.PAL.amber});S.remove(car.g);car.g.scale.setScalar(.48);const carG=new THREE.Group();carG.add(car.g);S.add(carG);
const H=NR.hud.make({map:false});H.show(false);const pad=NR.pad({drift:false,nitro:false});pad.show(false);
let st='menu',a=0,z=0,hd=0,v=0,stars=[],spikes=[],got=0,time=60,combo=0,lastS=0;
const starG=new THREE.OctahedronGeometry(.42),starM=NR.glowM(0xffd23f),spG=new THREE.ConeGeometry(.5,1.1,8),spM=new THREE.MeshStandardMaterial({color:0x5a0a14,emissive:0xff2a3d,emissiveIntensity:1.2,metalness:.6,roughness:.3});
function place(o,ang,zz,h){o.position.set(Math.sin(ang)*(TR-h),-Math.cos(ang)*(TR-h),zz);o.rotation.set(0,0,ang)}
function reset(){stars.forEach(s=>S.remove(s.m));spikes.forEach(s=>S.remove(s.m));stars=[];spikes=[];a=0;z=TL/2-6;hd=0;v=0;got=0;time=60;combo=0;for(let i=0;i<14;i++)mkStar();for(let i=0;i<10;i++){const m=new THREE.Mesh(spG,spM);const sa=Math.random()*6.28,sz=(Math.random()-.5)*(TL-16);place(m,sa,sz,.55);S.add(m);spikes.push({m:m,a:sa,z:sz})}}
function mkStar(){const m=new THREE.Mesh(starG,starM);m.userData.mivS=1;const sa=Math.random()*6.28,sz=(Math.random()-.5)*(TL-10);place(m,sa,sz,1);S.add(m);stars.push({m:m,a:sa,z:sz})}
function start(){reset();st='play';H.show(true);pad.show(true);NR.audio.start();MIV.start()}
reset();show('Wall Rider','Your stunt car sticks to every surface of the neon tube: drive up the walls and across the ceiling to collect gold stars. A/D or arrows to steer, W/S for gas and brake. You need speed to stick: drop below the grip speed upside down and you fall. Red spikes cost time. Collect stars fast for combos.');begin(start);
loop((dt,t)=>{const inp=pad.read();if(st==='play'){time-=dt;const gas=inp.throttle,brk=inp.brake,s=inp.steer;
  v+=(gas*12-brk*16-v*.4)*dt;v=Math.max(0,Math.min(26,v));hd+=s*dt*2.4*Math.min(1,v/5);
  const upside=Math.cos(a)<-.1;const need=6+Math.max(0,-Math.cos(a))*6;if(v<need&&Math.cos(a)<.3){const fall=Math.sign(Math.sin(a)||1);a+=fall*dt*(need-v)*.12;v*=1-dt*.8;if(upside&&t-lastS>1.5){lastS=t;H.big('LOSING GRIP','SPEED UP','#ff8bef')}}
  const da=Math.sin(hd)*v*dt/TR,dz=Math.cos(hd)*v*dt;a+=da;z-=dz;if(Math.abs(z)>TL/2-2){z=Math.sign(z)*(TL/2-2);hd=Math.PI-hd;v*=.5;shake=.1;NR.sparks(carG.position.clone(),{x:0,z:0},0xffc46b,12)}
  const wrapA=q=>Math.atan2(Math.sin(q),Math.cos(q));
  stars=stars.filter(s2=>{s2.m.rotation.y+=dt*3;const d=Math.hypot(wrapA(s2.a-a)*TR,s2.z-z);if(d<1.3){S.remove(s2.m);got++;combo=combo>0?combo+1:1;const g=10*Math.min(5,combo);time+=1.5;MIV.score(got*10);H.big('+'+g,combo>1?'COMBO x'+Math.min(5,combo):'+1.5 S','#ffd23f');beep(900+combo*80,.06,'triangle');NR.sparks(s2.m.position.clone(),{x:0,z:0},0xffd23f,10);setTimeout(mkStar,300);return false}return true});
  spikes.forEach(s2=>{if(!s2.cd&&Math.hypot(wrapA(s2.a-a)*TR,s2.z-z)<1.1){s2.cd=1;time-=5;v*=.3;shake=.3;combo=0;beep(140,.2,'sawtooth',.08);H.big('SPIKE','−5 S','#ff2a3d');NR.sparks(carG.position.clone(),{x:0,z:0},0xff2a3d,16);setTimeout(()=>s2.cd=0,1500)}});
  if(time<=0){st='over';H.show(false);pad.show(false);NR.audio.stop();NR.speed=0;MIV.over(got*10);show(got+' stars','Time up · tap to ride again');begin(start)}
  hud.textContent='Stars '+got+'   ·   '+Math.ceil(time)+' s'+(upside?'   ·   UPSIDE DOWN · need '+Math.round(need*3.6)+' km/h':'');
  const kmh=v*3.6,gb=NR.gearbox(kmh,gas);NR.speed=Math.min(1,kmh/110);H.set({rpm:gb.rpm,kmh:kmh,gear:gb.gear,charge:Math.min(1,v/need),nitro:false,tcs:upside&&v<need,abs:brk&&v>4});NR.audio.set(gb.rpm,gas,0,0,NR.speed)}
 carG.position.set(Math.sin(a)*(TR-.05),-Math.cos(a)*(TR-.05),z);carG.rotation.set(0,0,a);car.g.rotation.y=-hd+Math.PI;car.update(dt,{speed:v,steer:-inp.steer,throttle:inp.throttle,brake:inp.brake});
 portal.forEach((p,i)=>p.material.opacity=.45+Math.sin(t*2+i)*.15);
 const up=new THREE.Vector3(-Math.sin(a),Math.cos(a),0);const back=new THREE.Vector3(-Math.sin(hd)*Math.cos(a),-Math.sin(hd)*Math.sin(a),Math.cos(hd));const cp=carG.position.clone().addScaledVector(up,3.2).addScaledVector(back,5.5);C.position.lerp(cp,Math.min(1,dt*5));C.up.copy(up);C.lookAt(carG.position.clone().addScaledVector(back,-6));NR.fov(dt,66)});
