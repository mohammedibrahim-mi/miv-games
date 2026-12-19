S.background=new THREE.Color(0x05060f);S.fog=new THREE.Fog(0x05060f,10,70);S.add(new THREE.AmbientLight(0x30406a,.35));const moonL=new THREE.DirectionalLight(0x6070a0,.25);moonL.position.set(-3,6,2);S.add(moonL);
const LX=[-4.5,-1.5,1.5,4.5];
const road=new THREE.Mesh(new THREE.PlaneGeometry(13,400),mat(0x2a2c33));road.rotation.x=-Math.PI/2;road.position.z=-150;S.add(road);
const dirt=new THREE.Mesh(new THREE.PlaneGeometry(200,400),mat(0x182014));dirt.rotation.x=-Math.PI/2;dirt.position.set(0,-.02,-150);S.add(dirt);
const marks=[];for(let i=0;i<60;i++){[-3,0,3].forEach(x=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(x===0?.25:.15,x===0?6:2.5),new THREE.MeshBasicMaterial({color:x===0?0xffd23f:0xdddddd}));m.rotation.x=-Math.PI/2;m.position.set(x,.02,-i*7);S.add(m);marks.push(m)});const r=new THREE.Mesh(new THREE.BoxGeometry(.2,.6,.2),new THREE.MeshBasicMaterial({color:0xff7a1a}));r.position.set(i%2?-7:7,.3,-i*7);S.add(r);marks.push(r)}
const trees=[];for(let i=0;i<40;i++){const t=new THREE.Mesh(new THREE.ConeGeometry(1.2,4,6),mat(0x0f2a18));t.position.set((i%2?-1:1)*(10+Math.random()*8),2,-i*10);S.add(t);trees.push(t)}
function car(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.8,.7,3.8),mat(c,{roughness:.4}));b.position.y=.6;const t=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,1.8),mat(0x0b0f20));t.position.set(0,1.15,.2);g.add(b,t);S.add(g);return g}
const me=car(0xffd23f);const head=new THREE.SpotLight(0xfff2c0,3,40,.45,.5,1);head.position.set(0,1,-1.5);me.add(head);const tgt=new THREE.Object3D();tgt.position.set(0,0,-20);me.add(tgt);head.target=tgt;
const beamM=new THREE.MeshBasicMaterial({color:0xfff2c0,transparent:true,opacity:.07,depthWrite:false});const beam=new THREE.Mesh(new THREE.ConeGeometry(4,20,20,1,true),beamM);beam.rotation.x=Math.PI/2;beam.position.set(0,.8,-11);me.add(beam);
const tail=[-.65,.65].map(x=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.3,.15,.05),new THREE.MeshBasicMaterial({color:0xff2020}));l.position.set(x,.75,1.92);me.add(l);return l});
let st='menu',lane=2,x=LX[2],spd=20,dist=0,traffic=[],nextZ=-40,high=false,battery=1,over=0,pts=0;
function npc(){const ln=Math.floor(Math.random()*4);const onc=ln<2;const g=car([0xef476f,0x06d6a0,0x118ab2,0xffffff,0x8d6cff][Math.floor(Math.random()*5)]);g.position.set(LX[ln],0,nextZ);if(onc){g.rotation.y=Math.PI}
 [-.6,.6].forEach(px=>{const l=new THREE.Mesh(new THREE.SphereGeometry(.14,6,4),new THREE.MeshBasicMaterial({color:onc?0xfffbe0:0xff2020}));l.position.set(px,.65,onc?-1.95:1.95);if(onc)l.position.z=1.95;g.add(l)});
 traffic.push({g:g,onc:onc,v:onc?-14:9+Math.random()*4});nextZ-=10+Math.random()*12}
function reset(){traffic.forEach(t=>S.remove(t.g));traffic=[];lane=2;x=LX[2];spd=20;dist=0;nextZ=-85;high=false;battery=1;over=0;pts=0;for(let i=0;i<8;i++)npc()}
const bar=btnBar([['💡 High beam',()=>{high=!high}]],'right:12px;top:52px');
function setLane(d){if(st!=='play')return;lane=Math.max(0,Math.min(3,lane+d));beep(500,.04,'sine',.04)}
addEventListener('keydown',e=>{if(e.code==='ArrowLeft'||e.code==='KeyA')setLane(-1);if(e.code==='ArrowRight'||e.code==='KeyD')setLane(1);if(e.code==='KeyH'||e.code==='Space')high=!high});
let sw=null;addEventListener('pointerdown',e=>sw=e.clientX);addEventListener('pointerup',e=>{if(sw===null)return;const d=e.clientX-sw;if(Math.abs(d)>30)setLane(d>0?1:-1);else if(st==='play')setLane(e.clientX>innerWidth/2?1:-1);sw=null});
function start(){reset();st='play';MIV.start()}
reset();show('Highway Hero','Night drive on a two-way highway. Only your headlights show what is ahead. Switch lanes with arrows or swipe/tap the sides. The two left lanes carry oncoming traffic: overtaking there scores triple. High beam (H or button) shows much further but drains the battery and dazzles oncoming drivers, who swerve.');begin(start);
loop((dt,t)=>{if(st==='play'){spd=Math.min(42,spd+dt*.5);const dz=spd*dt;dist+=dz;const mult=lane<2?3:1;pts+=dz*mult*.5;
  if(high){battery=Math.max(0,battery-dt*.12);if(battery===0)high=false}else battery=Math.min(1,battery+dt*.05);
  head.distance=high?75:38;head.angle=high?.32:.45;head.intensity=high?5:3;beam.scale.set(high?.7:1,high?2.6:1,high?.7:1);beam.position.z=high?-26:-11;S.fog.far=high?110:60;
  marks.forEach(m=>{m.position.z+=dz;if(m.position.z>10)m.position.z-=420});trees.forEach(m=>{m.position.z+=dz*.95;if(m.position.z>10)m.position.z-=400});nextZ+=dz;
  for(const c of traffic){c.g.position.z+=dz+(c.onc?14:-c.v)*dt;
   if(c.onc&&high&&!c.sw&&c.g.position.z>-60&&c.g.position.z<-10&&Math.abs(c.g.position.x-x)<5){c.sw=1;c.tx=c.g.position.x+(Math.random()<.5?-1:1)*1.6;say('Dazzled driver swerving!','#ff9f43',700)}
   if(c.sw)c.g.position.x+=(Math.max(-6,Math.min(6,c.tx))-c.g.position.x)*dt*2.5;
   if(Math.abs(c.g.position.z)<3.6&&Math.abs(c.g.position.x-x)<1.7){st='over';shake=.5;beep(90,.6,'sawtooth',.15);const sc=Math.floor(pts);MIV.over(sc);show(sc+' points',Math.floor(dist)+' m driven at night · tap to drive again');begin(start);break}}
  traffic=traffic.filter(c=>{if(c.g.position.z>12){S.remove(c.g);return false}return true});while(nextZ>-150)npc();
  MIV.score(Math.floor(pts));hud.textContent=Math.floor(pts)+' pts   ·   '+Math.round(spd*3.6)+' km/h   ·   '+(lane<2?'ONCOMING ×3':'own lane')+'   ·   Beam battery '+Math.round(battery*100)+'%'}
 x+=(LX[lane]-x)*Math.min(1,dt*9);me.position.set(x,0,0);me.rotation.y=(LX[lane]-x)*-.08;bar.children[0].style.background=high?'#fff2c0':'#ffd23f';
 C.position.set(x*.6,3.2,7);C.lookAt(x*.5,1,-14)});
