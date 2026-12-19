S.background=new THREE.Color(0xffc49a);S.fog=new THREE.Fog(0xffc49a,30,85);lights(1);
function gy(x){const a=1+Math.max(0,x)*.003;return a*(2.4*Math.sin(x*.06)+1.2*Math.sin(x*.17+1))}
const ter=mkTerrain(gy,{top:0x9c7a4a,body:0x6b4a2a});const ph=HillPhys(gy,{acc:8,max:15,g:14});const pd=mkPedals();
const tr=new THREE.Group();const bd=new THREE.Mesh(new THREE.BoxGeometry(2.6,.8,1.6),mat(0x3dd68c,{roughness:.4}));bd.position.y=1.6;const cab=new THREE.Mesh(new THREE.BoxGeometry(1.2,.7,1.4),mat(0x141a3a));cab.position.set(-.2,2.3,0);const fl=new THREE.Mesh(new THREE.BoxGeometry(.6,.2,1.65),mat(0xff5a1f));fl.position.set(.6,2,0);
const wh=[];[-1,1].forEach(x=>[.95,-.95].forEach(z=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.85,.85,.6,14),mat(0x1a1a1a));w.rotation.x=Math.PI/2;w.position.set(x,.85,z);tr.add(w);wh.push(w)}));tr.add(bd,cab,fl);S.add(tr);
let cars=[],st='menu',crushed=0,time=0,nextCar=20;const CC=[0xef476f,0x118ab2,0xffd166,0x8d6cff,0xffffff];
function addCar(x){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,.6,1.4),mat(CC[Math.floor(Math.random()*5)]));b.position.y=.55;const t=new THREE.Mesh(new THREE.BoxGeometry(1.2,.5,1.2),mat(0x1a2238));t.position.set(-.1,1.05,0);g.add(b,t);g.position.set(x,gy(x),0);g.rotation.z=Math.atan(slopeOf(gy,x));S.add(g);cars.push({g:g,x:x,crushed:false})}
function reset(){ter.clear();cars.forEach(c=>S.remove(c.g));cars=[];ph.reset(2);crushed=0;time=90;nextCar=20;ter.update(2)}
function start(){reset();st='play';MIV.start()}
function sc(){return Math.floor(ph.x)+crushed*60}
reset();show('Monster Climb','Huge wheels, steep hills. Right/D or GAS to drive, Left/A or BRAKE to slow down; in the air, gas tilts back and brake tilts forward. Land on top of parked cars to crush them for points. Hitting one side-on stops you dead. 90 seconds, and do not land upside down.');begin(start);
loop(dt=>{let gas=keys.ArrowRight||keys.KeyD||pd.G?1:0,brk=keys.ArrowLeft||keys.KeyA||pd.B?1:0;if(st!=='play'){gas=brk=0}
 if(st==='play'){time-=dt;while(nextCar<ph.x+70){if(Math.random()<.7){const n=1+Math.floor(Math.random()*3);for(let i=0;i<n;i++)addCar(nextCar+i*2.4)}nextCar+=18+Math.random()*16}
  ph.step(dt,gas,brk);if(ph.landed&&ph.landed.diff>1.3){st='over';shake=.4;beep(100,.5,'sawtooth',.1);MIV.over(sc());show(sc()+' points','Landed on the roof · tap to drive again');begin(start)}
  for(const c of cars){if(c.crushed)continue;if(Math.abs(c.x-ph.x)<2.1){const top=gy(c.x)+1.2;if(ph.y>top-.5||ph.vy<-2){c.crushed=true;c.g.scale.y=.25;crushed++;ph.vy=Math.max(ph.vy,3);shake=.2;beep(160,.25,'square',.1);say('CRUSH! +60','#ffd23f',700);MIV.score(sc())}else if(ph.vx>0&&ph.x<c.x){ph.vx=-1;ph.x=c.x-2.15;beep(120,.15,'square',.08);shake=.1}}}
  if(time<=0){st='over';MIV.over(sc());show(sc()+' points',crushed+' cars crushed · tap to drive again');begin(start)}
  hud.textContent=Math.floor(ph.x)+' m   ·   Crushed '+crushed+'   ·   '+Math.ceil(time)+'s';ter.update(ph.x)}
 tr.position.set(ph.x,ph.y,0);tr.rotation.z=ph.ang;wh.forEach(w=>w.rotation.y-=ph.vx*dt*1.3);C.position.set(ph.x+4,ph.y+4.5,15);C.lookAt(ph.x+4,ph.y+1.5,0)});