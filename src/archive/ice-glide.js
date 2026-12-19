S.background=new THREE.Color(0xcfeaff);S.fog=new THREE.Fog(0xcfeaff,30,110);lights(1.05);
const ice=new THREE.Mesh(new THREE.PlaneGeometry(16,400),mat(0xe6f6ff,{roughness:.15,metalness:.1}));ice.rotation.x=-Math.PI/2;ice.position.z=-150;S.add(ice);
const banks=[];[-1,1].forEach(sd=>{for(let i=0;i<30;i++){const b=new THREE.Mesh(new THREE.DodecahedronGeometry(1.4+Math.random(),0),mat(0xffffff));b.position.set(sd*(8.6+Math.random()),.4,-i*10);S.add(b);banks.push(b)}});
const peaks=[];for(let i=0;i<12;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(10+Math.random()*8,20+Math.random()*14,6),mat(0xb9d4f0));m.position.set((Math.random()<.5?-1:1)*(30+Math.random()*30),10,-60-Math.random()*60);S.add(m)}
const me=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.5,14,10),mat(0x1a2238));body.scale.set(1,1.3,1);body.position.y=.75;const belly=new THREE.Mesh(new THREE.SphereGeometry(.42,14,10),mat(0xffffff));belly.scale.set(.9,1.2,.7);belly.position.set(0,.72,-.3);const beak=new THREE.Mesh(new THREE.ConeGeometry(.12,.3,6),mat(0xff9f1c));beak.rotation.x=-Math.PI/2;beak.position.set(0,1.1,-.55);
const scarf=new THREE.Mesh(new THREE.TorusGeometry(.38,.08,6,20),mat(0xff3b5c));scarf.rotation.x=Math.PI/2;scarf.position.y=1;me.add(body,belly,beak,scarf);S.add(me);
const holeG=new THREE.CircleGeometry(1,24),holeM=new THREE.MeshStandardMaterial({color:0x1f5fa8,roughness:.1}),rockG=new THREE.DodecahedronGeometry(.9,0),rockM=mat(0x9fb8d6),fishG=new THREE.ConeGeometry(.2,.6,6),fishM=mat(0xff9f43,{emissive:0x553000});
let st='menu',x=0,vx=0,dist=0,spd=10,things=[],nextZ=-25,fish=0,fall=0;
function spawnRow(z){const k=1+Math.floor(Math.random()*Math.min(4,1+dist/250));for(let i=0;i<k;i++){const px=(Math.random()-.5)*13,type=Math.random()<.5?'hole':'rock';const r=type==='hole'?.9+Math.random()*1.1:.7+Math.random()*.5;
  const m=new THREE.Mesh(type==='hole'?holeG:rockG,type==='hole'?holeM:rockM);if(type==='hole'){m.rotation.x=-Math.PI/2;m.position.set(px,.02,z);m.scale.set(r,r,1)}else{m.position.set(px,r*.6,z);m.scale.setScalar(r)}S.add(m);things.push({m:m,type:type,r:r})}
 if(Math.random()<.6){const px=(Math.random()-.5)*12;for(let i=0;i<3;i++){const f=new THREE.Mesh(fishG,fishM);f.rotation.z=Math.PI/2;f.position.set(px,.6,z-4-i*1.4);S.add(f);things.push({m:f,type:'fish',r:.5})}}}
function spawn(){while(nextZ>-130){spawnRow(nextZ);nextZ-=Math.max(7,14-dist*.008)}}
function reset(){things.forEach(t=>S.remove(t.m));things=[];x=0;vx=0;dist=0;spd=10;nextZ=-25;fish=0;fall=0;me.position.set(0,0,0);me.rotation.set(0,0,0);spawn();hud.textContent='0'}
function start(){reset();st='play';MIV.start()}
function end(t){st='over';MIV.over(Math.floor(dist)+fish*10);show((Math.floor(dist)+fish*10)+' points',t+' · tap to glide again');begin(start)}
reset();show('Ice Glide','You slide on ice and cannot stop. Steer with arrows/A-D or hold either side. Momentum carries you, so plan early. Avoid water holes and rocks, grab fish.');begin(start);
C.position.set(0,4.5,7);
loop((dt,t)=>{
 if(st==='play'){let s=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(P.down)s=P.x>0?1:-1;
  spd=Math.min(26,10+dist*.01);vx+=s*15*dt;vx*=1-dt*.35;x+=vx*dt;if(Math.abs(x)>7.2){x=Math.sign(x)*7.2;vx=-vx*.6;beep(200,.06,'square',.05);shake=.05}
  const dz=spd*dt;dist+=dz;things.forEach(o=>o.m.position.z+=dz);nextZ+=dz;spawn();banks.forEach(b=>{b.position.z+=dz;if(b.position.z>10)b.position.z-=300});
  for(const o of things){const ddx=o.m.position.x-x,ddz=o.m.position.z,d=Math.hypot(ddx,ddz);
   if(o.type==='fish'&&d<.9&&!o.dead){o.dead=1;fish++;beep(1100,.06,'triangle',.06)}
   if(o.type==='rock'&&d<o.r*.8+.4){shake=.4;beep(90,.5,'sawtooth',.12);end('Hit an ice rock');break}
   if(o.type==='hole'&&d<o.r*.85){st='fall';fall=0;beep(300,.6,'sine',.12);break}}
  things=things.filter(o=>{if(o.dead||o.m.position.z>8){S.remove(o.m);return false}return true});
  const sc=Math.floor(dist)+fish*10;hud.textContent=sc+'   ·   fish '+fish;MIV.score(sc)}
 if(st==='fall'){fall+=dt;me.position.y-=dt*3;me.rotation.z+=dt*4;if(fall>.8)end('Fell into the water')}
 if(st!=='fall'){me.position.set(x,0,0);me.rotation.z=-vx*.06;me.rotation.y=-vx*.05;me.position.y=Math.abs(Math.sin(t*6))*.05}
 things.forEach(o=>{if(o.type==='fish')o.m.rotation.y+=dt*3});
 C.position.x+=(x*.6-C.position.x)*Math.min(1,dt*4);C.lookAt(x*.5,.8,-12)});