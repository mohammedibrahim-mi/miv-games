S.background=new THREE.Color(0x1b1f3a);S.fog=new THREE.Fog(0x1b1f3a,40,120);S.add(new THREE.HemisphereLight(0xffffff,0x334466,.95));const dl=new THREE.DirectionalLight(0xffffff,.6);dl.position.set(5,10,5);S.add(dl);
const pad=new THREE.Mesh(new THREE.PlaneGeometry(120,120),mat(0x3d4250));pad.rotation.x=-Math.PI/2;S.add(pad);
for(let i=-5;i<=5;i++){[0,1].forEach(o=>{const l=new THREE.Mesh(new THREE.PlaneGeometry(o?120:.15,o?.15:120),mat(0x4f5566));l.rotation.x=-Math.PI/2;l.position.set(o?0:i*12,.01,o?i*12:0);S.add(l)})}
const car=new THREE.Group();const cb=new THREE.Mesh(new THREE.BoxGeometry(1.8,.55,3.8),mat(0xff3b5c,{roughness:.3}));cb.position.y=.55;const ct=new THREE.Mesh(new THREE.BoxGeometry(1.5,.45,1.7),mat(0x141a3a));ct.position.set(0,1,-.3);const sp=new THREE.Mesh(new THREE.BoxGeometry(1.8,.08,.4),mat(0x141a3a));sp.position.set(0,1.1,-1.8);car.add(cb,ct,sp);S.add(car);
const smoke=[];for(let i=0;i<60;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.5,8,6),new THREE.MeshBasicMaterial({color:0xdddddd,transparent:true,opacity:0}));S.add(m);smoke.push({m:m,l:0})}let si=0;
const conesG=new THREE.ConeGeometry(.35,.9,10),cM=mat(0xff7a1a),gM=new THREE.MeshBasicMaterial({color:0x3dff8a,transparent:true,opacity:.35});
let gates=[],gi=0,st='menu',x=0,z=0,h=0,vx=0,vz=0,pts=0,combo=0,time=0,laps=0;
function mkGates(){gates.forEach(g=>{S.remove(g.a);S.remove(g.b);S.remove(g.f)});gates=[];const n=8;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=22+Math.sin(i*2.3)*7;const gx=Math.cos(a)*r,gz=Math.sin(a)*r*.8;const tA=a+Math.PI/2;
 const ca=new THREE.Mesh(conesG,cM),cb2=new THREE.Mesh(conesG,cM);ca.position.set(gx+Math.cos(a)*3.5,.45,gz+Math.sin(a)*3.5);cb2.position.set(gx-Math.cos(a)*3.5,.45,gz-Math.sin(a)*3.5);const f=new THREE.Mesh(new THREE.PlaneGeometry(7,2),gM);f.position.set(gx,1,gz);f.rotation.y=-a;S.add(ca,cb2,f);gates.push({x:gx,z:gz,a:ca,b:cb2,f:f})}gi=0;hl()}
function hl(){gates.forEach((g,i)=>{g.f.visible=i===gi})}
function hudT(){hud.textContent='Drift '+Math.round(pts)+'   ·   ×'+(1+Math.floor(combo/2))+'   ·   '+Math.ceil(time)+'s   ·   Gate '+(gi+1)+'/'+gates.length}
function start(){x=0;z=-22*.8;h=Math.PI/2;vx=0;vz=0;pts=0;combo=0;time=60;laps=0;mkGates();st='play';hudT();MIV.start()}
const btns=btnBar([['◀',()=>{}],['▶',()=>{}],['DRIFT',()=>{}]],'left:12px;bottom:14px');const held={};[...btns.children].forEach((b,i)=>{const k=['L','R','D'][i];b.style.minWidth='64px';b.style.minHeight='64px';b.onpointerdown=e=>{e.stopPropagation();held[k]=1};b.onpointerup=b.onpointerleave=e=>{e.stopPropagation();held[k]=0}});
mkGates();show('Drift School','Arrows/WASD to drive, Space (or DRIFT) for the handbrake. Hold a slide to build drift points and multiplier, and pass through the glowing gates in order for time.');begin(start);
loop(dt=>{
 if(st==='play'){time-=dt;const f=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?.6:0)+(held.D?0:0)+((held.L||held.R)?1:0),s=(keys.ArrowLeft||keys.KeyA||held.L?1:0)-(keys.ArrowRight||keys.KeyD||held.R?1:0),hb=keys.Space||held.D;
  const fx=Math.sin(h),fz=Math.cos(h),spd=Math.hypot(vx,vz);vx+=fx*f*16*dt;vz+=fz*f*16*dt;
  const fwd=vx*fx+vz*fz,lat=vx*fz-vz*fx;const grip=hb?1.2:6;const nl=lat*Math.exp(-grip*dt),nf=fwd*(1-dt*(hb?.6:.25));vx=fx*nf+fz*nl;vz=fz*nf-fx*nl;
  h+=s*dt*(hb?3.4:2.4)*Math.min(1,spd/6)*Math.sign(fwd||1);
  x+=vx*dt;z+=vz*dt;if(Math.abs(x)>58||Math.abs(z)>58){vx*=-.4;vz*=-.4;x=Math.max(-58,Math.min(58,x));z=Math.max(-58,Math.min(58,z))}
  const ang=Math.abs(Math.atan2(lat,Math.abs(fwd)+.01));if(ang>.3&&spd>7){combo+=dt;pts+=dt*spd*ang*3*(1+Math.floor(combo/2));if(Math.random()<.6){const p=smoke[si++%smoke.length];p.m.position.set(x-fx*1.6+(Math.random()-.5),.4,z-fz*1.6+(Math.random()-.5));p.l=1;p.m.scale.setScalar(.6)}}else if(combo>0){if(combo>1.5)say('Drift +'+Math.round(combo*10),'#ffd23f',700);combo=Math.max(0,combo-dt*3)}
  const g=gates[gi];if(Math.hypot(x-g.x,z-g.z)<3.6){gi=(gi+1)%gates.length;time+=4;beep(880,.08,'triangle',.07);if(gi===0){laps++;time+=6;say('Lap '+laps+'  +10s','#3dff8a')}hl()}
  for(const gg of gates)for(const c of [gg.a,gg.b])if(Math.hypot(x-c.position.x,z-c.position.z)<1.2){c.position.x+=vx*.05;c.position.z+=vz*.05;pts=Math.max(0,pts-30);beep(140,.08,'square',.06)}
  MIV.score(Math.round(pts));if(time<=0){st='over';MIV.over(Math.round(pts));show(Math.round(pts)+' drift points',laps+' laps · tap for another session');begin(start)}else hudT()}
 smoke.forEach(p=>{if(p.l>0){p.l-=dt*.8;p.m.scale.multiplyScalar(1+dt*1.5);p.m.position.y+=dt*.5}p.m.material.opacity=Math.max(0,p.l*.5)});
 car.position.set(x,0,z);car.rotation.y=h;C.position.set(x-Math.sin(h)*10-vx*.15,7,z-Math.cos(h)*10-vz*.15);C.lookAt(x+Math.sin(h)*3,0,z+Math.cos(h)*3)});