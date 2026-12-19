S.background=new THREE.Color(0xffb88a);S.fog=new THREE.Fog(0xffb88a,50,170);lights(1);
const road=new THREE.Mesh(new THREE.PlaneGeometry(14,420),mat(0x3d4250));road.rotation.x=-Math.PI/2;road.position.z=-180;S.add(road);
const grass=new THREE.Mesh(new THREE.PlaneGeometry(260,420),mat(0x7cc35a));grass.rotation.x=-Math.PI/2;grass.position.set(0,-.02,-180);S.add(grass);
[-7.2,7.2].forEach(x=>{const k=new THREE.Mesh(new THREE.BoxGeometry(.4,.3,420),mat(0xffffff));k.position.set(x,.15,-180);S.add(k)});
const LANES=[-5.25,-1.75,1.75,5.25],scen=[];
for(let i=0;i<30;i++){[-3.5,0,3.5].forEach(x=>{const d=new THREE.Mesh(new THREE.BoxGeometry(.18,.02,3),mat(0xffffff));d.position.set(x,.02,-i*10);S.add(d);scen.push({m:d,span:300})})}
for(let i=0;i<30;i++)[-1,1].forEach(sd=>{const g=new THREE.Group();if(Math.random()<.6){const t=new THREE.Mesh(new THREE.ConeGeometry(1.4,4,7),mat(0x2e9e5b));t.position.y=2.6;const tr=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,1,6),mat(0x7a4b2a));tr.position.y=.5;g.add(t,tr)}else{const p=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,5,6),mat(0x888ea0));p.position.y=2.5;const l=new THREE.Mesh(new THREE.BoxGeometry(1.4,.15,.3),mat(0xfff1b0,{emissive:0x806a20}));l.position.set(-sd*.6,5,0);g.add(p,l)}g.position.set(sd*(9+Math.random()*6),0,-i*10);S.add(g);scen.push({m:g,span:300})});
function carModel(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.8,.6,4),mat(c,{roughness:.4}));b.position.y=.6;const top=new THREE.Mesh(new THREE.BoxGeometry(1.5,.55,2),mat(0x1a2238,{roughness:.2}));top.position.set(0,1.15,.2);g.add(b,top);[[-.85,1.3],[.85,1.3],[-.85,-1.3],[.85,-1.3]].forEach(p=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.3,12),mat(0x111111));w.rotation.z=Math.PI/2;w.position.set(p[0],.38,p[1]);g.add(w)});
 [-.55,.55].forEach(x=>{const t=new THREE.Mesh(new THREE.BoxGeometry(.35,.18,.05),mat(0xff2222,{emissive:0xaa0000}));t.position.set(x,.7,2.01);g.add(t)});S.add(g);return g}
const me=carModel(0xffd23f);const stripe=new THREE.Mesh(new THREE.BoxGeometry(.4,.02,4.02),mat(0x141a3a));stripe.position.y=.91;me.add(stripe);
const TC=[0xef476f,0x06d6a0,0x118ab2,0xffffff,0x8d6cff,0xf78c6b,0x26547c,0xb0b7c6];
let st='menu',x=1.75,spd=20,dist=0,cars=[],near=0,spawnT=0,tilt=0;
const ban=document.createElement('div');ban.style.cssText='position:fixed;left:0;right:0;top:28%;text-align:center;font:400 clamp(30px,6vw,54px) "Lilita One",Impact,sans-serif;color:#ffd23f;-webkit-text-stroke:2px #141a3a;text-shadow:0 4px 0 #141a3a;pointer-events:none;opacity:0;transition:opacity .2s';document.body.appendChild(ban);
function flash(t){ban.textContent=t;ban.style.opacity=1;clearTimeout(ban._t);ban._t=setTimeout(()=>ban.style.opacity=0,700)}
function spawn(){const l=Math.floor(Math.random()*4);if(cars.some(c=>c.lane===l&&c.m.position.z<-120))return;const m=carModel(TC[Math.floor(Math.random()*TC.length)]);m.position.set(LANES[l],0,-160);cars.push({m:m,lane:l,v:10+Math.random()*12,passed:false})}
function reset(){cars.forEach(c=>S.remove(c.m));cars=[];x=1.75;spd=20;dist=0;near=0;spawnT=0;hud.textContent='0'}
function start(){reset();st='play';MIV.start()}
reset();show('Traffic Rush','Steer with arrows/A-D or hold either side of the screen. Up to boost, Down to brake. Pass cars close for near-miss bonus.');begin(start);
C.position.set(1.75,4.2,9);
loop(dt=>{
 if(st==='play'){let s=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(P.down)s=P.x>0?1:-1;
  const target=keys.ArrowUp||keys.KeyW?48:keys.ArrowDown||keys.KeyS?12:Math.min(40,24+dist*.004);spd+=(target-spd)*dt*1.2;
  x=Math.max(-6,Math.min(6,x+s*dt*(7+spd*.08)));tilt+=(s*.12-tilt)*dt*8;dist+=spd*dt;
  spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(.35,1.1-dist*.00012)}
  for(const c of cars){c.m.position.z+=(spd-c.v)*dt;const dx=Math.abs(c.m.position.x-x),dz=Math.abs(c.m.position.z);
   if(dx<1.7&&dz<3.9){st='over';shake=.6;beep(80,.7,'sawtooth',.14);const sc=Math.floor(dist/10)+near*50;MIV.over(sc);show('Score '+sc,near+' near misses · tap to drive again');begin(start);break}
   if(!c.passed&&c.m.position.z>2){c.passed=true;if(dx<2.6){near++;flash('Near miss +50');beep(880,.08,'triangle',.07)}}}
  cars=cars.filter(c=>{if(c.m.position.z>20||c.m.position.z<-200){S.remove(c.m);return false}return true});
  scen.forEach(o=>{o.m.position.z+=spd*dt;if(o.m.position.z>15)o.m.position.z-=o.span});
  const sc=Math.floor(dist/10)+near*50;hud.textContent=sc+'   '+Math.round(spd*3.6)+' km/h';MIV.score(sc)}
 me.position.x=x;me.rotation.y=-tilt;me.rotation.z=tilt*.3;
 C.position.x+=(x*.7-C.position.x)*Math.min(1,dt*4);C.lookAt(x*.6,1,-14)});