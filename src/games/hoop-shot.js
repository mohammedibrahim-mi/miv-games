// Hoop Shot — swipe to shoot; swishes and streaks score big, baskets add time, and the hoop starts moving as you heat up.
S.background=new THREE.Color(0x4c3fb8);S.fog=new THREE.Fog(0x4c3fb8,16,40);C.fov=48;C.updateProjectionMatrix();
S.add(new THREE.HemisphereLight(0xffffff,0xe0c0a0,1.05));const key=new THREE.DirectionalLight(0xffffff,.7);key.position.set(3,9,6);S.add(key);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),mat(0xf2bb72,{flatShading:false,roughness:.5}));floor.rotation.x=-Math.PI/2;S.add(floor);
for(let i=-6;i<=6;i++){const l=new THREE.Mesh(new THREE.PlaneGeometry(.04,30),new THREE.MeshBasicMaterial({color:0xd9a565}));l.rotation.x=-Math.PI/2;l.position.set(i*1.1,.002,0);S.add(l)}
const arc=new THREE.Mesh(new THREE.RingGeometry(5.6,5.7,48,1,Math.PI,Math.PI),new THREE.MeshBasicMaterial({color:0xffffff}));arc.rotation.x=-Math.PI/2;arc.position.set(0,.004,-4.4);S.add(arc);
const wall=new THREE.Mesh(new THREE.PlaneGeometry(30,14),mat(0x6a5cff,{flatShading:false}));wall.position.set(0,7,-7);S.add(wall);[0xff4f9a,0xffc93d,0x2fc77a,0x3db8ff].forEach((c,i)=>{const b=new THREE.Mesh(new THREE.PlaneGeometry(30,.35),new THREE.MeshBasicMaterial({color:c}));b.position.set(0,1.2+i*.45,-6.98);S.add(b)});for(let i=0;i<8;i++){const l=new THREE.Mesh(new THREE.CircleGeometry(.5,16),new THREE.MeshBasicMaterial({color:0xfff6d8}));l.position.set(-10.5+i*3,9,-6.97);S.add(l)}
const hoop=new THREE.Group();S.add(hoop);
const board=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.2,.06),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.85,roughness:.1}));board.position.set(0,3.4,-4.78);hoop.add(board);
const sq=new THREE.Mesh(new THREE.PlaneGeometry(.6,.46),new THREE.MeshBasicMaterial({color:0xff4f6d,transparent:true,opacity:.0}));sq.position.set(0,3.25,-4.745);hoop.add(sq);
[[0,.6,.03],[0,-.6,.03],[.3,0,.46],[-.3,0,.46]].forEach((p,i)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(i<2?.6:.03,i<2?.03:.46,.02),new THREE.MeshBasicMaterial({color:0xff4f6d}));b.position.set(p[0],3.25+(i<2?(i?-.23:.23):0),-4.74);hoop.add(b)});
const pole=new THREE.Mesh(new THREE.CylinderGeometry(.1,.12,3.4,10),mat(0x5a6275));pole.position.set(0,1.7,-5.2);hoop.add(pole);
const RIMR=.24,RIMY=3.05,RIMZ=-4.42;
const rim=new THREE.Mesh(new THREE.TorusGeometry(RIMR,.022,8,28),mat(0xff6a1a,{flatShading:false,metalness:.3}));rim.rotation.x=Math.PI/2;rim.position.set(0,RIMY,RIMZ);hoop.add(rim);
const net=new THREE.Mesh(new THREE.CylinderGeometry(RIMR,RIMR*.6,.45,14,3,true),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.75}));net.position.set(0,RIMY-.23,RIMZ);hoop.add(net);
const ball=new THREE.Mesh(new THREE.SphereGeometry(.12,20,14),new THREE.MeshStandardMaterial({color:0xff7a1a,roughness:.6}));S.add(ball);
[0,1].forEach(i=>{const s=new THREE.Mesh(new THREE.TorusGeometry(.121,.006,4,24),mat(0x3a1d0a));s.rotation.y=i*Math.PI/2;ball.add(s)});
const BR=.12;
let st='menu',score=0,time=45,streak=0,best=0,made=0,shots=0,bp=new THREE.Vector3(),bv=new THREE.Vector3(),flying=false,touched=false,scoredThis=false,spot=0,hx=0,hspd=0,nextT=0,fire=false,deep=false;
const SPOTS=[[0,1.3,1.2],[-1.6,1.3,1.4],[1.6,1.3,1.4],[-2.6,1.3,.4],[2.6,1.3,.4],[0,1.3,2.4]];
function setSpot(){spot=Math.floor(Math.random()*Math.min(SPOTS.length,2+Math.floor(made/3)));const s=SPOTS[spot];bp.set(s[0],s[1],s[2]);bv.set(0,0,0);flying=false;touched=false;scoredThis=false;deep=Math.hypot(s[0],s[2]-RIMZ)>6}
function hudT(){hud.textContent='Score '+score+' · Time '+Math.ceil(time)+' · Streak '+streak+(fire?' · ON FIRE ×2':'')+(deep?' · 3-point spot':'')}
function shoot(dx,dy){if(st!=='play'||flying)return;const p=Math.max(.15,Math.min(1.3,dy));const g=12.5;
 const tx=hx+dx*2.2,D=Math.hypot(tx-bp.x,RIMZ-bp.z),apex=RIMY+.9+D*.06;const vy0=Math.sqrt(2*g*(apex-bp.y)),T=vy0/g+Math.sqrt(2*(apex-RIMY)/g);
 const k=1+(p-.65)*.15,vh=D/T*k;const dir=new THREE.Vector3(tx-bp.x,0,RIMZ-bp.z).normalize();bv.set(dir.x*vh,vy0*Math.sqrt(Math.min(1.25,Math.max(.7,k))),dir.z*vh);flying=true;shots++;beep(300,.05,'sine',.05)}
let sx=0,sy=0,stT=0;addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;stT=performance.now()});
addEventListener('pointermove',e=>{if(e.buttons&&!flying&&st==='play'){const dy=(sy-e.clientY)/innerHeight*1.9;meter.style.display='block';mf.style.width=Math.max(0,Math.min(1,dy/1.3))*100+'%';mf.style.background=Math.abs(dy-.65)<.15?'linear-gradient(90deg,#2fc77a,#7dffb0)':'linear-gradient(90deg,#ff4f9a,#ff9a3d)'}});
addEventListener('pointerup',e=>{meter.style.display='none';if(!ok())return;const dy=(sy-e.clientY)/innerHeight*1.9,dx=(e.clientX-sx)/innerWidth;if(dy>.08)shoot(dx,dy)});
let charge=0,charging=false;addEventListener('keydown',e=>{if(e.code==='Space'&&!charging&&!flying&&st==='play'){charging=true;charge=0}});addEventListener('keyup',e=>{if(e.code==='Space'&&charging){charging=false;shoot(((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*.12,.25+charge)}});
const meter=document.createElement('div');meter.style.cssText='position:fixed;left:50%;bottom:16px;width:160px;height:10px;margin-left:-80px;border-radius:9px;background:rgba(255,255,255,.7);box-shadow:inset 0 0 0 1px #fff;display:none;z-index:3;overflow:hidden';const mf=document.createElement('i');mf.style.cssText='display:block;height:100%;width:0;background:linear-gradient(90deg,#ff4f9a,#ff9a3d)';meter.appendChild(mf);document.body.appendChild(meter);
function basket(){scoredThis=true;made++;streak++;let pts=deep?3:2;const sw=!touched;if(sw)pts+=1;if(streak>=3&&!fire){fire=true;say('ON FIRE!','#ff6a1a',1000)}if(fire)pts*=2;score+=pts;time+=sw?3:2;MIV.score(score);
 say((sw?'Swish! ':'')+'+'+pts,sw?'#ff4f9a':'#3d7bff',700);MIV.fx(new THREE.Vector3(hx,RIMY-.2,RIMZ),fire?[0xff6a1a,0xffd23f,0xff3d3d]:[0xffffff,0xff4f9a,0x3d7bff],fire?30:16,4);
 beep(660,.08,'triangle',.1);setTimeout(()=>beep(990,.12,'triangle',.1),80);net.scale.y=1.4;if(made===8){say('The hoop starts moving!','#9b6bff',1200)}hudT()}
function miss(){if(streak>=3)say('Streak over','#7d77a6',600);streak=0;fire=false;hudT()}
function start(){score=0;time=45;streak=0;made=0;shots=0;fire=false;hx=0;st='play';setSpot();hudT();MIV.start()}
setSpot();show('Hoop Shot','Swipe up to shoot: a longer swipe throws harder, and sideways nudges the aim. Or hold Space to charge, then release. Baskets add time, swishes add more, and three in a row puts you on fire for double points. After 8 baskets the hoop starts to move.');begin(start);
C.position.set(0,2.2,5.2);
loop((dt,t)=>{
 if(st==='play'){time-=dt;if(time<=0){time=0;st='over';MIV.over(score);show('Score '+score,made+' of '+shots+' shots went in ('+(shots?Math.round(made/shots*100):0)+'%). Tap to play again.');begin(start)}
  if(charging){charge=Math.min(1,charge+dt*.9);meter.style.display='block';mf.style.width=charge*100+'%';mf.style.background=Math.abs(.25+charge-.65)<.15?'linear-gradient(90deg,#2fc77a,#7dffb0)':'linear-gradient(90deg,#ff4f9a,#ff9a3d)'}
  if(made>=8){hspd=Math.min(1.6,.5+made*.05);hx=Math.sin(t*hspd)*Math.min(1.6,(made-6)*.15)}hoop.position.x=hx;
  if(Math.floor(t*4)!==nextT){nextT=Math.floor(t*4);hudT()}}
 if(flying){const sub=6,h=dt/sub;for(let i=0;i<sub;i++){bv.y-=12.5*h;const py=bp.y;bp.addScaledVector(bv,h);
   // rim
   const cx=hx,cz=RIMZ;for(let k=0;k<20;k++){const a=k/20*Math.PI*2;const rx=cx+Math.cos(a)*RIMR,rz=cz+Math.sin(a)*RIMR;const dx=bp.x-rx,dy=bp.y-RIMY,dz=bp.z-rz;const d=Math.sqrt(dx*dx+dy*dy+dz*dz);
    if(d<BR+.022){const n=new THREE.Vector3(dx,dy,dz).normalize();const vn=bv.dot(n);if(vn<0){bv.addScaledVector(n,-1.55*vn);bv.multiplyScalar(.82)}bp.addScaledVector(n,BR+.022-d);if(!touched)beep(180,.05,'square',.05);touched=true}}
   // backboard
   if(bp.z<-4.75+BR&&bp.z>-4.9&&Math.abs(bp.x-hx)<.9&&bp.y>2.8&&bp.y<4){bp.z=-4.75+BR;bv.z=Math.abs(bv.z)*.6;bv.x*=.8;touched=true;beep(140,.05,'square',.05)}
   // net plane
   if(!scoredThis&&py>RIMY&&bp.y<=RIMY&&Math.hypot(bp.x-hx,bp.z-RIMZ)<RIMR-.03)basket();
   if(bp.y<BR){bp.y=BR;bv.y=Math.abs(bv.y)*.55;bv.x*=.8;bv.z*=.8}}
  ball.rotation.x-=bv.z*dt*4;ball.rotation.z+=bv.x*dt*4;
  if((bp.y<.2&&Math.abs(bv.y)<.6)||bp.z>6||Math.abs(bp.x)>8||bp.z<-6){if(!scoredThis)miss();if(st==='play')setTimeout(()=>{if(st==='play')setSpot()},250);flying=false;bv.set(0,0,0)}}
 net.scale.y+=(1-net.scale.y)*Math.min(1,dt*8);rim.material.emissive=rim.material.emissive||new THREE.Color();rim.material.emissive.set(fire?0xff3300:0);rim.material.emissiveIntensity=fire?.5+Math.sin(t*12)*.3:0;
 if(fire&&flying&&Math.random()<.6)MIV.fx(bp,[0xff6a1a,0xffd23f],2,1);
 ball.position.copy(bp);
 const cxp=flying?bp.x*.4:bp.x*.75;C.position.x+=(cxp-C.position.x)*Math.min(1,dt*3);C.position.z+=((flying?3.4:bp.z+2.4)-C.position.z)*Math.min(1,dt*3);C.position.y=2.05;C.lookAt(hx*.6,2.55,RIMZ);
});
