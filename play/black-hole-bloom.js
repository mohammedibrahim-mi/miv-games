S.background=new THREE.Color(0xbfe9ff);S.fog=new THREE.Fog(0xbfe9ff,30,90);lights(1);
const gr=new THREE.Mesh(new THREE.PlaneGeometry(84,84),mat(0x9ee07a));gr.rotation.x=-Math.PI/2;S.add(gr);
for(let i=-3;i<=3;i++){const a=new THREE.Mesh(new THREE.PlaneGeometry(84,2.2),mat(0x7b8196));a.rotation.x=-Math.PI/2;a.position.set(0,.01,i*12);S.add(a);const b=a.clone();b.rotation.z=Math.PI/2;b.position.set(i*12,.012,0);S.add(b)}
const GS=[new THREE.BoxGeometry(1,1,1),new THREE.SphereGeometry(.5,8,6),new THREE.CylinderGeometry(.5,.5,1,8),new THREE.ConeGeometry(.5,1,7)];
const COL=[0xffd166,0xef476f,0x06d6a0,0x118ab2,0xf78c6b,0xffffff,0x8d6cff];
const hole=new THREE.Group();const disc=new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({color:0x05030a}));disc.rotation.x=-Math.PI/2;disc.position.y=.03;const rim=new THREE.Mesh(new THREE.TorusGeometry(1,.06,8,48),mat(0x6a4cff,{emissive:0x3a1cbf}));rim.rotation.x=Math.PI/2;rim.position.y=.04;hole.add(disc,rim);S.add(hole);
let st='menu',objs=[],r=.7,hx=0,hz=0,score=0,time=60;
function spawnAll(){objs.forEach(o=>S.remove(o.m));objs=[];for(let i=0;i<270;i++){const q=Math.random();const s=q<.55?.3+Math.random()*.4:q<.85?.8+Math.random()*.9:1.8+Math.random()*2.6;const t=Math.floor(Math.random()*4);const m=new THREE.Mesh(GS[t],mat(COL[Math.floor(Math.random()*COL.length)]));const hy=s>1.8&&t===0?s*1.8:s;m.scale.set(s,hy,s);let x,z;do{x=(Math.random()-.5)*78;z=(Math.random()-.5)*78}while(Math.hypot(x,z)<4);m.position.set(x,hy/2,z);m.rotation.y=Math.random()*3;S.add(m);objs.push({m:m,s:s,sink:false})}}
function reset(){spawnAll();r=.7;hx=0;hz=0;score=0;time=60;hud.textContent='0 · 60s'}
function start(){reset();st='play';MIV.start()}
reset();show('Black Hole Bloom','Drag or WASD to move. Swallow anything smaller than you in 60 seconds.');begin(start);
loop(dt=>{
 if(st==='play'){time-=dt;const j=joy(),sp=5+r*.9;hx=Math.max(-40,Math.min(40,hx+j.x*sp*dt));hz=Math.max(-40,Math.min(40,hz+j.z*sp*dt));
  for(const o of objs){if(o.sink)continue;const dx=o.m.position.x-hx,dz=o.m.position.z-hz,d=Math.hypot(dx,dz);
   if(o.s<r*1.15&&d<r*.92){o.sink=true;score+=Math.ceil(o.s*10);r+=o.s*.03;beep(300+o.s*120,.08,'triangle',.07)}
   else if(o.s>=r*1.15){const lim=o.s*.5+r*.2;if(d<lim&&d>0){hx-=dx/d*(lim-d);hz-=dz/d*(lim-d)}}}
  hud.textContent=score+' · '+Math.ceil(time)+'s';MIV.score(score);
  if(time<=0){st='over';beep(200,.4,'sine');MIV.over(score);show('Swallowed '+score,'Tap to bloom again');begin(start)}}
 objs=objs.filter(o=>{if(!o.sink)return true;o.m.position.x+=(hx-o.m.position.x)*Math.min(1,dt*5);o.m.position.z+=(hz-o.m.position.z)*Math.min(1,dt*5);o.m.position.y-=dt*(2+o.s*2);o.m.rotation.x+=dt*4;if(o.m.position.y<-o.s*3){S.remove(o.m);return false}return true});
 hole.position.set(hx,0,hz);hole.scale.set(r,1,r);rim.rotation.z+=dt;
 C.position.set(hx,9+r*3,hz+7+r*2.2);C.lookAt(hx,0,hz)});