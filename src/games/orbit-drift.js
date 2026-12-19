/* Orbit Drift: one-tap zig-zag drifting on a glass sky road above a neon city. */
NR.night({fog:.0045});NR.post({threshold:.7});
const city=NR.cityGrid({n:5,B:64,w:7,arches:6});city.g.position.y=-150;
const cells=[],map={};let gx=0,gz=0,gd='z',gi=0,idx=0;
const edge=c=>NR.cv(64,64,(x,w,h)=>{x.fillStyle='#0d0a1e';x.fillRect(0,0,w,h);x.strokeStyle=c;x.lineWidth=4;x.shadowColor=c;x.shadowBlur=8;x.strokeRect(2,2,w-4,h-4)});
const tg=new THREE.BoxGeometry(1,.4,1,1,2,1),tm=[0,1].map(i=>{const e=edge(i?'#22e6ff':'#ff2fd6');return new THREE.MeshStandardMaterial({color:0x1a1530,map:e,emissive:0xffffff,emissiveMap:e,emissiveIntensity:.9,metalness:.6,roughness:.25})});
const gg=new THREE.OctahedronGeometry(.2),gm=NR.glowM(NR.PAL.acid);
function add(x,z){const m=new THREE.Mesh(tg,tm[Math.floor(gi/3)%2]);m.position.set(x,-.2,z);S.add(m);const c={x:x,z:z,i:gi++,m:m};if(gi>8&&Math.random()<.12){c.gem=new THREE.Mesh(gg,gm);c.gem.userData.mivS=1;c.gem.position.set(x,.5,z);S.add(c.gem)}cells.push(c);map[x+','+z]=c}
function gen(){while(cells[cells.length-1].i<idx+50){const run=2+Math.floor(Math.random()*4);for(let k=0;k<run;k++){if(gd==='z')gz++;else gx++;add(gx,gz)}gd=gd==='z'?'x':'z'}}
const car=NR.car({color:0x7a1430,accent:NR.PAL.cyan});car.g.scale.setScalar(.17);
let st='menu',dir='z',bonus=0,vy=0,rot=0,trailAcc=0,flips=0;
function reset(){cells.forEach(c=>{S.remove(c.m);if(c.gem)S.remove(c.gem)});cells.length=0;for(const k in map)delete map[k];gi=0;idx=0;for(let k=0;k<12;k++)add(0,k);gx=0;gz=11;gd='z';gen();car.g.position.set(0,0,0);car.g.rotation.set(0,0,0);dir='z';rot=0;bonus=0;vy=0;flips=0;hud.textContent='0'}
function start(){reset();st='play';MIV.start()}
function flip(){if(st!=='play'||!ok())return;dir=dir==='z'?'x':'z';flips++;beep(dir==='z'?520:620,.05,'triangle',.06);for(let i=0;i<5;i++)NR.sparks(car.g.position.clone().setY(.08),{x:0,z:0},i%2?0xff7ae8:0x22e6ff,1)}
addEventListener('pointerdown',flip);addEventListener('keydown',e=>{if(e.code==='Space')flip()});
reset();show('Orbit Drift','Tap or Space to switch drift direction. Stay on the glass sky road high above the neon city and grab the green gems.');begin(start);
const tmp=new THREE.Vector3();
loop((dt,t)=>{let spd=0;
 if(st==='play'){spd=Math.min(9,4+idx*.025);if(dir==='z')car.g.position.z+=spd*dt;else car.g.position.x+=spd*dt;
  const c=map[Math.round(car.g.position.x)+','+Math.round(car.g.position.z)];
  if(!c){st='fall';vy=0;beep(150,.4,'sawtooth',.1);shake=.15}
  else{if(c.i>idx){idx=c.i;gen();while(cells[0].i<idx-8){const o=cells.shift();S.remove(o.m);if(o.gem)S.remove(o.gem);delete map[o.x+','+o.z]}}
   if(c.gem){S.remove(c.gem);c.gem=null;bonus+=5;beep(880,.1,'triangle');NR.sparks(car.g.position.clone().setY(.4),{x:0,z:0},NR.PAL.acid,10)}
   hud.textContent=idx+bonus;MIV.score(idx+bonus)}
  trailAcc+=spd*dt;if(trailAcc>.18){trailAcc=0;car.g.localToWorld(tmp.set(.9,0,-1.38));NR.trail(tmp.setY(0),car.g.rotation.y,NR.PAL.magenta);car.g.localToWorld(tmp.set(-.9,0,-1.38));NR.trail(tmp.setY(0),car.g.rotation.y,NR.PAL.cyan)}}
 if(st==='fall'){vy-=20*dt;car.g.position.y+=vy*dt;car.g.rotation.z+=dt*3;if(car.g.position.y<-8){st='over';MIV.over(idx+bonus);show('Score '+(idx+bonus),flips+' drifts · tap to drive again');begin(start)}}
 const tr=dir==='z'?0:Math.PI/2;rot+=(tr-rot)*Math.min(1,dt*8);car.g.rotation.y=rot-(tr-rot)*.7;car.update(dt,{speed:spd,throttle:st==='play'?1:0,slip:(tr-rot)*2,yaw:(rot-tr)*3});
 cells.forEach(c=>{if(c.gem){c.gem.rotation.y+=dt*2;c.gem.position.y=.5+Math.sin(t*3+c.i)*.08}});
 const p=car.g.position;city.g.position.x=p.x*.82-city.span*.1;city.g.position.z=p.z*.82-city.span*.1;NR.speed=st==='play'?Math.min(.5,spd/18):0;
 C.position.set(p.x-5,8,p.z-5);C.lookAt(p.x+2,0,p.z+2)});
