S.background=new THREE.Color(0x9fdcff);S.fog=new THREE.Fog(0x9fdcff,30,80);lights(1);
function gy(x){const a=1+Math.max(0,x)*.0035;return a*(2.2*Math.sin(x*.07)+1.3*Math.sin(x*.19+1.3)+.5*Math.sin(x*.43))+ (x<10?0:0)}
function slope(x){return(gy(x+.05)-gy(x-.05))/.1}
const CH=60,chunks={};const grassM=mat(0x6cc04a),dirtM=mat(0x8b5a2b);
function chunk(k){if(chunks[k])return;const g=new THREE.Group();const sh=new THREE.Shape();const x0=k*CH;sh.moveTo(x0,-30);for(let x=x0;x<=x0+CH;x+=1)sh.lineTo(x,gy(x));sh.lineTo(x0+CH,-30);sh.lineTo(x0,-30);
 const d=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:4,bevelEnabled:false}),dirtM);d.position.z=-2;g.add(d);
 const top=new THREE.Shape();top.moveTo(x0,gy(x0)-.35);for(let x=x0;x<=x0+CH;x+=1)top.lineTo(x,gy(x)+.02);for(let x=x0+CH;x>=x0;x-=1)top.lineTo(x,gy(x)-.35);
 const t=new THREE.Mesh(new THREE.ExtrudeGeometry(top,{depth:4.2,bevelEnabled:false}),grassM);t.position.z=-2.1;g.add(t);
 for(let i=0;i<4;i++){const x=x0+Math.random()*CH;const tr=new THREE.Mesh(new THREE.ConeGeometry(1.2,3.5,7),mat(0x2e9e5b));tr.position.set(x,gy(x)+1.6,-5-Math.random()*6);g.add(tr)}
 S.add(g);chunks[k]=g}
const items=[];const coinG=new THREE.CylinderGeometry(.35,.35,.1,14);coinG.rotateX(Math.PI/2);const coinM=mat(0xffd23f,{emissive:0x7a5c00});
function fuelCan(x){const m=new THREE.Mesh(new THREE.BoxGeometry(.6,.8,.4),mat(0xff3b30,{emissive:0x400000}));m.position.set(x,gy(x)+.8,0);S.add(m);items.push({m:m,x:x,fuel:1})}
let nextItem=12,slot=0;function items_(){while(nextItem<cx+80){slot++;if(slot%11===0)fuelCan(nextItem);else for(let i=0;i<4;i++){const x=nextItem+i*1.1;const m=new THREE.Mesh(coinG,coinM);m.position.set(x,gy(x)+1,0);S.add(m);items.push({m:m,x:x})}nextItem+=12}}
const car=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(2.4,.5,1.3),mat(0xff5a5f));body.position.y=.65;const cab=new THREE.Mesh(new THREE.BoxGeometry(.9,.7,1.1),mat(0xffd23f));cab.position.set(-.25,1.2,0);const drv=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),mat(0xffd1a1));drv.position.set(-.2,1.75,0);
const wheels=[-.85,.85].map(x=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.35,14),mat(0x222233));w.rotation.x=Math.PI/2;w.position.set(x,.45,.7);const w2=w.clone();w2.position.z=-.7;car.add(w,w2);return[w,w2]});car.add(body,cab,drv);S.add(car);
let st='menu',cx=0,cy=0,vx=0,vy=0,ang=0,ground=true,fuel=1,coins=0,best=0,air=0,flips=0,airRot=0;
function reset(){for(const k in chunks){S.remove(chunks[k]);delete chunks[k]}items.forEach(i=>S.remove(i.m));items.length=0;nextItem=12;slot=0;cx=2;cy=gy(2);vx=0;vy=0;ang=Math.atan(slope(2));fuel=1;coins=0;air=0;flips=0;airRot=0;items_();upd()}
function upd(){for(let k=Math.floor((cx-30)/CH);k<=Math.floor((cx+60)/CH);k++)chunk(k);for(const k in chunks)if((+k+1)*CH<cx-40){S.remove(chunks[k]);delete chunks[k]}}
function score(){return Math.floor(cx)+coins*5+flips*50}
function start(){reset();st='play';MIV.start()}
function end(why){st='over';shake=.3;beep(110,.5,'sawtooth',.1);MIV.over(score());show(Math.floor(cx)+' m',why+' · '+coins+' coins · tap to drive again');begin(start)}
reset();show('Hill Hopper','Right / D or hold the right side to accelerate. Left / A or hold the left side to brake. In the air, gas tilts back, brake tilts forward. Grab red fuel cans.');begin(start);
function wrap(a){return Math.atan2(Math.sin(a),Math.cos(a))}
loop(dt=>{
 let gas=(keys.ArrowRight||keys.KeyD?1:0),brk=(keys.ArrowLeft||keys.KeyA?1:0);if(P.down){if(P.x>0)gas=1;else brk=1}
 if(st!=='play'){gas=0;brk=0}
 if(fuel<=0)gas=0;
 if(st==='play'||st==='over'){
  const steps=3;for(let s=0;s<steps;s++){const h=dt/steps;
   vy-=16*h;cx+=vx*h;cy+=vy*h;const g=gy(cx),sl=slope(cx),sa=Math.atan(sl);
   if(cy<=g){if(!ground&&st==='play'){if(Math.abs(wrap(ang-sa))>1.25){end('Flipped over');}else if(air>.5)beep(240,.08,'square',.05);if(Math.abs(airRot)>5.5){flips+=Math.floor(Math.abs(airRot)/(Math.PI*2)+.12);beep(990,.2,'triangle')}}
    cy=g;ground=true;air=0;airRot=0;const n=Math.hypot(1,sl),tx=1/n,ty=sl/n;let sp=vx*tx+vy*ty;
    sp+=(gas*11-brk*(sp>0?14:6))*h-sp*.15*h;sp=Math.max(-6,Math.min(19,sp));vx=tx*sp;vy=ty*sp;ang+=wrap(sa-ang)*Math.min(1,h*12)}
   else{ground=false;air+=h;const r=(gas-brk)*2.6*h;ang+=r;airRot+=r}}
  if(st==='play'){fuel-=dt*(.018+gas*.03);if(fuel<0)fuel=0;
   if(fuel<=0&&Math.abs(vx)<.3&&ground)end('Out of fuel');
   items.forEach(it=>{if(!it.dead&&Math.abs(it.x-cx)<1&&Math.abs(it.m.position.y-cy-.8)<1.6){it.dead=1;S.remove(it.m);if(it.fuel){fuel=1;beep(660,.2,'triangle')}else{coins++;beep(1200,.05,'triangle',.06)}}});
   const sc=score();hud.innerHTML=Math.floor(cx)+' m   ● '+coins+'<br><span style="display:inline-block;width:120px;height:10px;border-radius:5px;background:#0006;overflow:hidden;vertical-align:middle"><span style="display:block;height:100%;width:'+Math.round(fuel*100)+'%;background:'+(fuel<.25?'#ff3b30':'#3dff8a')+'"></span></span> fuel';MIV.score(sc)}
  items_();upd()}
 items.forEach(it=>{if(!it.fuel)it.m.rotation.y+=dt*3});
 car.position.set(cx,cy,0);car.rotation.z=ang;wheels.forEach(p=>p.forEach(w=>w.rotation.y-=vx*dt*2.2));
 C.position.set(cx+4,cy+3,11.5);C.lookAt(cx+4,cy+1,0)});