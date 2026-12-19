S.background=new THREE.Color(0x0e1a2e);S.add(new THREE.AmbientLight(0xffffff,.55));const dl=new THREE.DirectionalLight(0xffffff,.6);dl.position.set(2,5,3);S.add(dl);
const TR=6,TL=120;const tube=new THREE.Mesh(new THREE.CylinderGeometry(TR,TR,TL,32,24,true),new THREE.MeshStandardMaterial({color:0x2a3a5a,side:THREE.BackSide,flatShading:true}));tube.rotation.x=Math.PI/2;S.add(tube);
for(let i=0;i<24;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(TR-.05,.05,6,48),new THREE.MeshBasicMaterial({color:i%4?0x35e0ff:0xff4fd8}));r.position.z=-TL/2+i*5;S.add(r)}
for(let k=0;k<8;k++){const s=new THREE.Mesh(new THREE.BoxGeometry(.15,.02,TL),new THREE.MeshBasicMaterial({color:0x1a2a4a}));const a=k/8*Math.PI*2;s.position.set(Math.sin(a)*(TR-.02),-Math.cos(a)*(TR-.02),0);s.rotation.z=a;S.add(s)}
const car=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.2,.4,2),mat(0xffd23f,{emissive:0x332200}));b.position.y=.3;const tp=new THREE.Mesh(new THREE.BoxGeometry(.9,.35,.9),mat(0x141a3a));tp.position.set(0,.65,.1);car.add(b,tp);const carG=new THREE.Group();carG.add(car);S.add(carG);
let st='menu',a=0,z=0,hd=0,v=0,stars=[],spikes=[],got=0,time=60,combo=0;
function place(o,ang,zz,h){o.position.set(Math.sin(ang)*(TR-h),-Math.cos(ang)*(TR-h),zz);o.rotation.set(0,0,ang)}
function reset(){stars.forEach(s=>S.remove(s.m));spikes.forEach(s=>S.remove(s.m));stars=[];spikes=[];a=0;z=TL/2-6;hd=0;v=0;got=0;time=60;for(let i=0;i<14;i++)mkStar();for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.5,1,6),mat(0xff3b30,{emissive:0x440000}));const sa=Math.random()*6.28,sz=(Math.random()-.5)*(TL-16);place(m,sa,sz,.5);S.add(m);spikes.push({m:m,a:sa,z:sz})}}
function mkStar(){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.4),new THREE.MeshBasicMaterial({color:0xffd23f}));const sa=Math.random()*6.28,sz=(Math.random()-.5)*(TL-10);place(m,sa,sz,1);S.add(m);stars.push({m:m,a:sa,z:sz})}
const ped=mkPedals();
function start(){reset();st='play';MIV.start()}
reset();show('Wall Rider','Your stunt car sticks to every surface of the giant tube: drive up the walls and across the ceiling to collect gold stars. Steer with left/right (or drag), gas and brake with up/down or the pedals. You need speed to stick: drop below the grip speed while upside down and you fall off. Red spikes cost time. Collect stars fast for combos!');begin(start);
loop((dt,t)=>{if(st==='play'){time-=dt;const gas=keys.ArrowUp||keys.KeyW||ped.G?1:0,brk=keys.ArrowDown||keys.KeyS||ped.B?1:0;let s=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(P.down&&!ped.G&&!ped.B)s=Math.max(-1,Math.min(1,(P.sx-P.ox)/50));
  v+=(gas*12-brk*16-v*.4)*dt;v=Math.max(0,Math.min(26,v));hd+=s*dt*2.4*Math.min(1,v/5);
  const upside=Math.cos(a)<-.1;const need=6+Math.max(0,-Math.cos(a))*6;if(v<need&&Math.cos(a)<.3){const fall=Math.sign(Math.sin(a)||1);a+=fall*dt*(need-v)*.12;v*=1-dt*.8;if(upside&&Math.random()<.1)say('Losing grip! Speed up','#ff9f43',400)}
  const da=Math.sin(hd)*v*dt/TR,dz=Math.cos(hd)*v*dt;a+=da;z-=dz;if(Math.abs(z)>TL/2-2){z=Math.sign(z)*(TL/2-2);hd=Math.PI-hd;v*=.5;shake=.1}
  stars=stars.filter(s=>{s.m.rotation.y+=dt*3;const d=Math.hypot(wrapA(s.a-a)*TR,s.z-z);if(d<1.3){S.remove(s.m);got++;combo=combo>0?combo+1:1;const g=10*Math.min(5,combo);time+=1.5;MIV.score(got*10);say('+'+g+(combo>1?' combo ×'+Math.min(5,combo):''),'#ffd23f',500);beep(900+combo*80,.06,'triangle');setTimeout(mkStar,300);return false}return true});
  spikes.forEach(s=>{if(!s.cd&&Math.hypot(wrapA(s.a-a)*TR,s.z-z)<1.1){s.cd=1;time-=5;v*=.3;shake=.3;combo=0;beep(140,.2,'sawtooth',.08);say('Spike! −5 s','#ff5a5f',700);setTimeout(()=>s.cd=0,1500)}});
  if(time<=0){st='over';MIV.over(got*10);show(got+' stars','Time up · tap to ride again');begin(start)}
  hud.textContent='Stars '+got+'   ·   '+Math.ceil(time)+' s   ·   '+Math.round(v*3.6)+' km/h'+(Math.cos(a)<-.1?'   ·   UPSIDE DOWN (need '+Math.round(need*3.6)+' km/h)':'')}
 carG.position.set(Math.sin(a)*(TR-.05),-Math.cos(a)*(TR-.05),z);carG.rotation.set(0,0,a);car.rotation.y=-hd+Math.PI;
 const up=new THREE.Vector3(-Math.sin(a),Math.cos(a),0);const back=new THREE.Vector3(-Math.sin(hd)*Math.cos(a),-Math.sin(hd)*Math.sin(a),Math.cos(hd));const cp=carG.position.clone().addScaledVector(up,3.5).addScaledVector(back,6);C.position.lerp(cp,Math.min(1,dt*5));C.up.copy(up);C.lookAt(carG.position.clone().addScaledVector(back,-6))});
