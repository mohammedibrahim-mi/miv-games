S.background=new THREE.Color(0xbfe9ff);S.fog=new THREE.Fog(0xbfe9ff,30,90);lights(1);
const park=new THREE.Mesh(new THREE.PlaneGeometry(20,400),mat(0x8bd450));park.rotation.x=-Math.PI/2;park.position.z=-150;S.add(park);
const path=new THREE.Mesh(new THREE.PlaneGeometry(12,400),mat(0xe8d6a8));path.rotation.x=-Math.PI/2;path.position.set(0,.01,-150);S.add(path);
const deco=[];for(let i=0;i<40;i++){[-1,1].forEach(sd=>{const t=new THREE.Mesh(new THREE.SphereGeometry(1.3+Math.random(),8,6),mat(0x3fb86b));t.position.set(sd*(8+Math.random()*3),1.5,-i*8);S.add(t);deco.push(t)})}
const PC=[0xf4a261,0xffffff,0x6b4a33,0xe9c46a,0x9aa0ad,0x2b2d42];
function pet(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(.5,.4,.8),mat(c));b.position.y=.45;const h=new THREE.Mesh(new THREE.BoxGeometry(.42,.38,.38),mat(c));h.position.set(0,.75,-.45);const e1=new THREE.Mesh(new THREE.ConeGeometry(.1,.22,4),mat(c));e1.position.set(-.13,1,-.45);const e2=e1.clone();e2.position.x=.13;const tl=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.35),mat(c));tl.position.set(0,.6,.5);tl.rotation.x=-.6;
 [[-.18,-.3],[.18,-.3],[-.18,.3],[.18,.3]].forEach(p=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.1,.3,.1),mat(c));l.position.set(p[0],.15,p[1]);g.add(l)});g.add(b,h,e1,e2,tl);S.add(g);return g}
const me=new THREE.Group();const bd=new THREE.Mesh(new THREE.BoxGeometry(.55,.8,.4),mat(0xff5a8a));bd.position.y=.95;const hd=new THREE.Mesh(new THREE.SphereGeometry(.26,10,8),mat(0xffd1a1));hd.position.y=1.6;const legs=[-.13,.13].map(x=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.2,.55,.2),mat(0x2b2d42));l.position.set(x,.28,0);me.add(l);return l});me.add(bd,hd);S.add(me);
let st='menu',x=0,spd=8,dist=0,trail=[],hist=[],items=[],nextZ=-20,run=0;
function spawnRow(z){const k=Math.random();if(k<.45){const p=pet(PC[Math.floor(Math.random()*PC.length)]);p.position.set((Math.random()-.5)*9,0,z);items.push({m:p,type:'pet'})}
 const n=1+Math.floor(Math.random()*Math.min(3,1+dist/200));for(let i=0;i<n;i++){const t=Math.random()<.5?'puddle':'fence';let m;if(t==='puddle'){m=new THREE.Mesh(new THREE.CircleGeometry(1,20),mat(0x4a90d9,{roughness:.1}));m.rotation.x=-Math.PI/2;m.position.y=.02}else{m=new THREE.Group();const r=new THREE.Mesh(new THREE.BoxGeometry(2.2,.15,.15),mat(0xffffff));r.position.y=.6;const r2=r.clone();r2.position.y=.3;m.add(r,r2);[-1,1].forEach(o=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.15,.9,.15),mat(0xffffff));p.position.set(o,.45,0);m.add(p)})}
  m.position.x=(Math.random()-.5)*10;m.position.z=z-3-i*2.5;S.add(m);items.push({m:m,type:t})}}
function spawn(){while(nextZ>-110){spawnRow(nextZ);nextZ-=Math.max(5,9-dist*.004)}}
function reset(){items.forEach(i=>S.remove(i.m));trail.forEach(t=>S.remove(t));items=[];trail=[];hist=[];x=0;spd=8;dist=0;nextZ=-20;spawn();hud.textContent='0'}
function start(){reset();st='play';MIV.start()}
function lose(n){for(let i=0;i<n&&trail.length;i++){const t=trail.pop();t.userData.lost=1;lost.push(t)}}
const lost=[];
reset();show('Pet Parade','Steer with arrows/A-D or drag. Run through stray pets to rescue them: they join your parade and follow your exact path. Puddles and fences scare away pets; hit one with an empty parade and the run ends.');begin(start);
C.position.set(0,7,9);
loop((dt,t)=>{
 if(st==='play'){spd=Math.min(16,8+dist*.008);const dz=spd*dt;dist+=dz;run+=dz;let s=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(P.down)s=Math.max(-1,Math.min(1,(P.sx-P.ox)/50));x=Math.max(-5.3,Math.min(5.3,x+s*dt*9));
  items.forEach(i=>i.m.position.z+=dz);deco.forEach(d=>{d.position.z+=dz;if(d.position.z>12)d.position.z-=320});nextZ+=dz;spawn();
  hist.unshift({x:x,d:dist});if(hist.length>600)hist.pop();
  trail.forEach((p,i)=>{const want=dist-(i+1)*1.1;let h=hist.find(e=>e.d<=want)||hist[hist.length-1];p.position.x+=(h.x-p.position.x)*Math.min(1,dt*12);p.position.z=(dist-h.d);p.position.y=Math.abs(Math.sin(t*10+i))*.15});
  for(const it of items){if(it.dead)continue;const dx=it.m.position.x-x,dz2=it.m.position.z;
   if(it.type==='pet'&&Math.abs(dx)<1&&Math.abs(dz2)<.8){it.dead=1;items=items.filter(o=>o!==it);trail.push(it.m);beep(880+trail.length*20,.08,'triangle',.07);say(trail.length+' pets!','#3dff8a',500)}
   const hitR=it.type==='puddle'?.9:1.1;if(it.type!=='pet'){if(Math.abs(dx)<hitR&&Math.abs(dz2)<.5){it.dead=1;if(!trail.length){st='over';shake=.4;beep(100,.5,'sawtooth',.1);const sc=Math.floor(dist)+0;MIV.over(sc);show(Math.floor(dist)+' m','Your parade broke up · tap to try again');begin(start);break}lose(3);shake=.15;beep(200,.2,'square',.08);say('Pets scattered!','#ff5a5f',700)}
    trail.forEach(p=>{if(!p.userData.lost&&Math.abs(p.position.x-it.m.position.x)<hitR*.7&&Math.abs(p.position.z-it.m.position.z)<.4){p.userData.lost=1}});trail=trail.filter(p=>{if(p.userData.lost){lost.push(p);return false}return true})}}
  items=items.filter(i=>{if(i.m.position.z>10){if(i.type!=='pet'||!i.dead)S.remove(i.m);return false}return true});
  const sc=Math.floor(dist)+trail.length*20;hud.textContent=sc+'   ·   parade '+trail.length;MIV.score(sc)}
 lost.forEach(p=>{p.position.x+=(p.position.x<x?-1:1)*dt*8;p.position.z+=dt*12;p.rotation.y+=dt*6;if(p.position.z>14){S.remove(p);p.userData.gone=1}});for(let i=lost.length-1;i>=0;i--)if(lost[i].userData.gone)lost.splice(i,1);
 me.position.set(x,0,0);const sw=Math.sin(run*1.1)*.6;legs[0].rotation.x=sw;legs[1].rotation.x=-sw;C.position.x+=(x*.4-C.position.x)*.1;C.lookAt(x*.3,.5,-10)});