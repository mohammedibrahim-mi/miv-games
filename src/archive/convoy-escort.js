S.background=new THREE.Color(0x9fd0ff);lights(1);
const road=new THREE.Mesh(new THREE.PlaneGeometry(16,300),mat(0x4a4f5c));road.rotation.x=-Math.PI/2;road.position.z=-100;S.add(road);
const grass=new THREE.Mesh(new THREE.PlaneGeometry(200,300),mat(0x7cc35a));grass.rotation.x=-Math.PI/2;grass.position.set(0,-.02,-100);S.add(grass);
const scen=[];for(let i=0;i<40;i++){[-4,0,4].forEach(x=>{const d=new THREE.Mesh(new THREE.PlaneGeometry(.15,3),mat(0xffffff));d.rotation.x=-Math.PI/2;d.position.set(x,.02,-i*8+20);S.add(d);scen.push(d)});[-1,1].forEach(sd=>{if(i%2)return;const b=new THREE.Mesh(new THREE.BoxGeometry(5,4+Math.random()*10,6),mat([0xff6b6b,0xffd166,0x4ecdc4,0x5a6cff,0xb48cff][i%5]));b.position.set(sd*13,b.geometry.parameters.height/2,-i*8+20);S.add(b);scen.push(b)})}
function car(c,len){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(2,.7,len||4),mat(c,{roughness:.35}));b.position.y=.65;const t=new THREE.Mesh(new THREE.BoxGeometry(1.6,.5,(len||4)*.45),mat(0x141a3a));t.position.y=1.2;g.add(b,t);S.add(g);return g}
const vip=car(0x141a3a,5);const flag=new THREE.Mesh(new THREE.BoxGeometry(.05,.4,.6),mat(0xffd23f));flag.position.set(.8,1.6,-2);vip.add(flag);
const me=car(0x2f9bff);const siren=new THREE.Mesh(new THREE.BoxGeometry(1,.15,.3),new THREE.MeshBasicMaterial({color:0xff3b30}));siren.position.y=1.5;me.add(siren);
let st='menu',px=3,pz=4,ch=[],dmg=0,time=0,blocks=0,spawnT=0,dist=0;
function spawn(){const g=car(0xff3b30);g.position.set((Math.random()-.5)*12,0,30);ch.push({g:g,vx:0,vz:-(9+Math.random()*4+time*.08),spin:0})}
function reset(){ch.forEach(c=>S.remove(c.g));ch=[];px=3;pz=4;dmg=0;time=0;blocks=0;spawnT=1.5;dist=0}
function hudT(){hud.textContent='VIP damage '+Math.round(dmg)+'%   ·   Blocked '+blocks+'   ·   '+Math.floor(time)+' s'}
function start(){reset();st='play';MIV.start()}
reset();show('Escort Duty','Protect the black VIP car! Red chasers race up from behind to ram it. Drive your blue escort car (arrows/WASD or drag) into their path to knock them away. Keep the VIP under 100% damage as long as you can.');begin(start);
loop((dt,t)=>{if(st==='play'){time+=dt;dist+=14*dt;scen.forEach(o=>{o.position.z+=14*dt;if(o.position.z>40)o.position.z-=320});const j=joy();px=Math.max(-7,Math.min(7,px+j.x*11*dt));pz=Math.max(-10,Math.min(14,pz+j.z*11*dt));
  spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(.9,3-time*.03)}
  for(const c of ch){if(c.spin>0){c.spin-=dt;c.g.rotation.y+=dt*10;c.g.position.z+=dt*18;continue}const dx=vip.position.x-c.g.position.x;c.vx+=(Math.sign(dx)*6-c.vx)*dt*2;c.g.position.x+=c.vx*dt;c.g.position.z+=c.vz*dt;c.g.rotation.y=Math.atan2(-c.vx,-c.vz)+Math.PI;
   if(Math.hypot(c.g.position.x-px,c.g.position.z-pz)<2.4){c.spin=1.2;blocks++;shake=.15;beep(200,.15,'square',.08);say('Blocked!','#3dff8a',500);MIV.score(blocks*20+Math.floor(time))}
   else if(Math.hypot(c.g.position.x,c.g.position.z)<2.6){dmg+=18;c.spin=1.2;shake=.3;beep(110,.3,'sawtooth',.1);say('VIP hit!','#ff5a5f',700)}}
  ch=ch.filter(c=>{if(c.g.position.z>40||c.g.position.z<-40){S.remove(c.g);return false}return true});
  if(dmg>=100){st='over';const sc=blocks*20+Math.floor(time);MIV.over(sc);show(sc+' points','The VIP was forced off the road after '+Math.floor(time)+' s · tap to escort again');begin(start)}hudT()}
 vip.position.set(Math.sin(t*.4)*2,0,0);me.position.set(px,0,pz);siren.material.color.set(Math.sin(t*14)>0?0xff3b30:0x2f9bff);C.position.set(0,24,18);C.lookAt(0,0,0)});
