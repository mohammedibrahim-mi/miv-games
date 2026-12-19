// Mini Golf — nine playful holes: windmills, bumpers, sand, water, slopes and sliding gates. Drag back to putt.
S.background=new THREE.Color(0xd8f1ff);S.fog=new THREE.Fog(0xd8f1ff,30,70);
S.add(new THREE.HemisphereLight(0xffffff,0x9acb84,1));const sun=new THREE.DirectionalLight(0xffffff,.75);sun.position.set(5,14,6);S.add(sun);
const base=new THREE.Mesh(new THREE.PlaneGeometry(120,120),mat(0xbfeaa2,{flatShading:false}));base.rotation.x=-Math.PI/2;base.position.y=-.31;S.add(base);
const course=new THREE.Group();S.add(course);
const BR=.12,CUPR=.19;
// hole definitions: w,d bounds; tee; cup; par; items
const HOLES=[
 {w:3,d:12,tee:[0,5],cup:[0,-5],par:2,it:[]},
 {w:8,d:10,tee:[-2.6,4],cup:[2.6,-4],par:3,it:[{k:'box',x:-1,z:0,w:6,d:.4}]},
 {w:5,d:12,tee:[0,5],cup:[0,-5],par:3,it:[{k:'mill',x:0,z:0,l:3.4,sp:1.6}]},
 {w:6,d:10,tee:[0,4],cup:[0,-4],par:2,it:[{k:'bump',x:-1.2,z:0,r:.45},{k:'bump',x:1.2,z:0,r:.45},{k:'bump',x:0,z:-1.8,r:.4},{k:'bump',x:0,z:1.6,r:.35}]},
 {w:6,d:13,tee:[0,5.5],cup:[1.5,-5.3],par:3,it:[{k:'sand',x:-1.2,z:-2.5,w:3,d:2.4},{k:'water',x:1.5,z:0,w:3,d:1.6}]},
 {w:6,d:12,tee:[-2,5],cup:[2,-5],par:3,it:[{k:'slope',x:0,z:0,w:6,d:4,fx:2.6,fz:0}]},
 {w:6,d:13,tee:[0,5.5],cup:[0,-5.5],par:3,it:[{k:'box',x:-1,z:2,w:4,d:.4},{k:'box',x:1,z:-1,w:4,d:.4},{k:'box',x:-1,z:-3.6,w:4,d:.4}]},
 {w:5,d:12,tee:[0,5],cup:[0,-5],par:3,it:[{k:'gate',x:0,z:-1,w:2.2,d:.5,amp:1.4,sp:1.3},{k:'gate',x:0,z:2,w:2.2,d:.5,amp:1.4,sp:-1.7}]},
 {w:8,d:13,tee:[0,5.5],cup:[0,-4.5],par:4,it:[{k:'water',x:-2.6,z:-3.3,w:2.8,d:4.4},{k:'water',x:2.6,z:-3.3,w:2.8,d:4.4},{k:'water',x:0,z:-1.1,w:5.6,d:1.2},{k:'bump',x:0,z:2,r:.5},{k:'slope',x:0,z:-4.5,w:2.4,d:2.2,fx:0,fz:0,pull:1}]}];
let st='menu',hole=0,strokes=0,total=0,points=0,ball=new THREE.Vector3(),vel=new THREE.Vector3(),moving=false,last=new THREE.Vector3(),H=null,dyn=[],aimA=-Math.PI/2,power=0,aiming=false,charge=false,sunk=false,cards=[];
const ballM=new THREE.Mesh(new THREE.SphereGeometry(BR,20,14),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.3}));S.add(ballM);
const arrowG=new THREE.Group();const ash=new THREE.Mesh(new THREE.BoxGeometry(.06,.02,1),new THREE.MeshBasicMaterial({color:0xff4f9a}));ash.position.z=-.5;arrowG.add(ash);const ahd=new THREE.Mesh(new THREE.ConeGeometry(.12,.25,3),new THREE.MeshBasicMaterial({color:0xff4f9a}));ahd.rotation.x=-Math.PI/2;ahd.position.z=-1.05;arrowG.add(ahd);S.add(arrowG);arrowG.visible=false;
const walls=[];
function box(x,z,w,d,col,h){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h||.3,d),mat(col||0xffffff));m.position.set(x,(h||.3)/2-.02,z);course.add(m);return m}
function build(){while(course.children.length)course.remove(course.children[0]);walls.length=0;dyn=[];H=HOLES[hole];
 const g=new THREE.Mesh(new THREE.PlaneGeometry(H.w,H.d),mat(0x46c25a,{flatShading:false,roughness:.9}));g.rotation.x=-Math.PI/2;course.add(g);
 for(let i=0;i<H.d;i+=1){const s=new THREE.Mesh(new THREE.PlaneGeometry(H.w,.5),new THREE.MeshBasicMaterial({color:0x52cf66,transparent:true,opacity:.55}));s.rotation.x=-Math.PI/2;s.position.set(0,.002,-H.d/2+i+.25);course.add(s)}
 const T=.3;[[0,-H.d/2-T/2,H.w+2*T,T],[0,H.d/2+T/2,H.w+2*T,T],[-H.w/2-T/2,0,T,H.d],[H.w/2+T/2,0,T,H.d]].forEach(b=>{box(b[0],b[1],b[2],b[3],0xff9ec6);walls.push({x:b[0],z:b[1],w:b[2],d:b[3]})});
 const cup=new THREE.Mesh(new THREE.CircleGeometry(CUPR,24),new THREE.MeshBasicMaterial({color:0x1d1745}));cup.rotation.x=-Math.PI/2;cup.position.set(H.cup[0],.004,H.cup[1]);course.add(cup);
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,1.4,6),mat(0xffffff));pole.position.set(H.cup[0],.7,H.cup[1]);course.add(pole);
 const flag=new THREE.Mesh(new THREE.PlaneGeometry(.45,.3),new THREE.MeshBasicMaterial({color:0xff4f6d,side:THREE.DoubleSide}));flag.position.set(H.cup[0]+.23,1.25,H.cup[1]);course.add(flag);dyn.push({k:'flag',m:flag});
 const tee=new THREE.Mesh(new THREE.CircleGeometry(.25,20),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5}));tee.rotation.x=-Math.PI/2;tee.position.set(H.tee[0],.003,H.tee[1]);course.add(tee);
 H.it.forEach(o=>{if(o.k==='box'){box(o.x,o.z,o.w,o.d,0xffd36e);walls.push({x:o.x,z:o.z,w:o.w,d:o.d})}
  if(o.k==='bump'){const m=new THREE.Mesh(new THREE.CylinderGeometry(o.r,o.r,.35,24),mat(0x9b6bff,{flatShading:false}));m.position.set(o.x,.16,o.z);course.add(m);dyn.push({k:'bump',o:o,m:m,t:0})}
  if(o.k==='sand'||o.k==='water'){const m=new THREE.Mesh(new THREE.PlaneGeometry(o.w,o.d),new THREE.MeshStandardMaterial({color:o.k==='sand'?0xf2d79a:0x3db8ff,roughness:o.k==='sand'?1:.15,transparent:o.k==='water',opacity:.9}));m.rotation.x=-Math.PI/2;m.position.set(o.x,.006,o.z);course.add(m);dyn.push({k:o.k,o:o,m:m})}
  if(o.k==='slope'){const m=new THREE.Mesh(new THREE.PlaneGeometry(o.w,o.d),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.18}));m.rotation.x=-Math.PI/2;m.position.set(o.x,.005,o.z);course.add(m);
   const arrs=[];for(let i=0;i<6;i++){const a=new THREE.Mesh(new THREE.ConeGeometry(.12,.3,3),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}));a.rotation.x=-Math.PI/2;a.rotation.z=o.pull?0:-Math.atan2(o.fx,-o.fz)+Math.PI;a.position.set(o.x+(Math.random()-.5)*o.w*.8,.02,o.z+(Math.random()-.5)*o.d*.8);course.add(a);arrs.push(a)}dyn.push({k:'slope',o:o,arrs:arrs})}
  if(o.k==='mill'){const hub=new THREE.Mesh(new THREE.CylinderGeometry(.25,.3,.6,12),mat(0xff9a3d));hub.position.set(o.x,.3,o.z);course.add(hub);const bl=new THREE.Mesh(new THREE.BoxGeometry(o.l,.22,.18),mat(0xffffff));bl.position.set(o.x,.2,o.z);course.add(bl);dyn.push({k:'mill',o:o,m:bl,a:0})}
  if(o.k==='gate'){const m=box(o.x,o.z,o.w,o.d,0x3d7bff,.35);dyn.push({k:'gate',o:o,m:m})}});
 ball.set(H.tee[0],BR,H.tee[1]);vel.set(0,0,0);moving=false;strokes=0;sunk=false;last.copy(ball);aimA=Math.atan2(H.cup[1]-H.tee[1],H.cup[0]-H.tee[0]);
 say('Hole '+(hole+1)+' · Par '+H.par,'#2fc77a',1100);hudT()}
function hudT(){hud.textContent='Hole '+(hole+1)+'/9 · Par '+H.par+' · Strokes '+strokes+' · Score '+points+' · '+(total>=0?'+':'')+total+' to par'}
function inRect(o,x,z){return Math.abs(x-o.x)<o.w/2&&Math.abs(z-o.z)<o.d/2}
function collideBox(b){const cx=Math.max(b.x-b.w/2,Math.min(ball.x,b.x+b.w/2)),cz=Math.max(b.z-b.d/2,Math.min(ball.z,b.z+b.d/2));const dx=ball.x-cx,dz=ball.z-cz,d=Math.hypot(dx,dz);
 if(d<BR&&d>1e-5){const nx=dx/d,nz=dz/d;ball.x+=nx*(BR-d);ball.z+=nz*(BR-d);const vn=vel.x*nx+vel.z*nz;if(vn<0){vel.x-=1.75*vn*nx;vel.z-=1.75*vn*nz;if(Math.abs(vn)>1)beep(220,.04,'square',.05)}return true}
 if(d<=1e-5){vel.multiplyScalar(-.6)}return false}
function putt(p){if(st!=='play'||moving||sunk)return;const sp=1.2+p*9.5;vel.set(Math.cos(aimA)*sp,0,Math.sin(aimA)*sp);moving=true;strokes++;last.copy(ball);beep(320,.06,'triangle',.08);arrowG.visible=false;hudT()}
function sink(){sunk=true;moving=false;const d=strokes-H.par;total+=d;const names={'-3':'Albatross!','-2':'Eagle!','-1':'Birdie!','0':'Par','1':'Bogey','2':'Double bogey'};const ace=strokes===1;
 const pts=ace?500:Math.max(10,(H.par+3-strokes)*60);points+=pts;MIV.score(points);say(ace?'HOLE IN ONE! +500':(names[d]||(d>0?'+'+d:d))+' · +'+pts,ace?'#ff4f9a':d<0?'#2fc77a':'#3d7bff',1500);
 MIV.fx(new THREE.Vector3(H.cup[0],.3,H.cup[1]),ace?[0xff4f9a,0xffd23f,0x8af0ff,0x7dffb0]:[0xffffff,0x2fc77a],ace?60:24,ace?7:4);beep(660,.1,'triangle',.1);setTimeout(()=>beep(990,.2,'triangle',.1),120);
 cards.push(strokes);setTimeout(()=>{if(st!=='play')return;if(hole<8){hole++;build()}else finish()},1700)}
function finish(){st='over';const bonus=Math.max(0,-total)*100;points+=bonus;MIV.over(points);show(points+' points','Card: '+cards.join(' · ')+' — '+(total===0?'level par':(total>0?'+':'')+total+' to par')+(bonus?', +'+bonus+' under-par bonus':'')+'. Tap for a new round.');begin(start)}
function start(){hole=0;total=0;points=0;cards=[];st='play';build();MIV.start()}
let downP=null;addEventListener('pointerdown',e=>{if(st!=='play'||moving||!ok())return;downP=[e.clientX,e.clientY];aiming=true});
addEventListener('pointermove',e=>{if(!aiming||!downP)return;const dx=e.clientX-downP[0],dy=e.clientY-downP[1];const l=Math.hypot(dx,dy);if(l>10){aimA=Math.atan2(-dy,-dx);power=Math.min(1,l/(innerHeight*.35))}});
addEventListener('pointerup',()=>{if(aiming&&power>.05)putt(power);aiming=false;downP=null;power=0});
addEventListener('keydown',e=>{if(e.code==='Space'&&!charge&&!moving&&st==='play'){charge=true;power=0}});addEventListener('keyup',e=>{if(e.code==='Space'&&charge){charge=false;putt(power);power=0}});
show('Mini Golf','Drag back from anywhere on the screen to aim and set power, then let go to putt (or aim with the arrow keys and hold Space). Nine holes with windmills, bumpers, sand, water and slopes. Beat par for bonus points; a hole in one is worth 500.');begin(start);
H=HOLES[0];build();
loop((dt,t)=>{
 const k=(keys.ArrowLeft||keys.KeyA?1:0)-(keys.ArrowRight||keys.KeyD?1:0);if(k&&!moving)aimA-=k*dt*1.8;if(charge)power=Math.min(1,power+dt*.7);
 dyn.forEach(d=>{if(d.k==='mill'){d.a+=d.o.sp*dt;d.m.rotation.y=d.a}if(d.k==='gate'){d.m.position.x=d.o.x+Math.sin(t*d.o.sp)*d.o.amp}if(d.k==='flag')d.m.rotation.y=Math.sin(t*2)*.3;if(d.k==='bump'){d.t=Math.max(0,d.t-dt*4);d.m.scale.setScalar(1+d.t*.25)}if(d.k==='slope')d.arrs.forEach((a,i)=>{a.material.opacity=.3+.3*Math.sin(t*4+i)})});
 if(moving&&st==='play'){const sub=6,h=dt/sub;for(let s=0;s<sub;s++){let fr=1.05;
   dyn.forEach(d=>{if(d.k==='sand'&&inRect(d.o,ball.x,ball.z))fr=4.2;if(d.k==='slope'&&inRect(d.o,ball.x,ball.z)){if(d.o.pull){const dx=H.cup[0]-ball.x,dz=H.cup[1]-ball.z;vel.x+=dx*2*h;vel.z+=dz*2*h}else{vel.x+=d.o.fx*h;vel.z+=d.o.fz*h}}});
   ball.addScaledVector(vel,h);vel.multiplyScalar(Math.exp(-fr*h));
   walls.forEach(collideBox);
   dyn.forEach(d=>{if(d.k==='gate')collideBox({x:d.m.position.x,z:d.o.z,w:d.o.w,d:d.o.d});
    if(d.k==='mill'){const ca=Math.cos(d.a),sa=Math.sin(d.a);const rx=ball.x-d.o.x,rz=ball.z-d.o.z;const lx=rx*ca-rz*sa,lz=rx*sa+rz*ca;
     if(Math.abs(lx)<d.o.l/2&&Math.abs(lz)<.09+BR){const sg=Math.sign(lz)||1,nx=sa*sg,nz=ca*sg,pen=.09+BR-Math.abs(lz);ball.x+=nx*pen;ball.z+=nz*pen;const vn=vel.x*nx+vel.z*nz;if(vn<0){vel.x-=1.8*vn*nx;vel.z-=1.8*vn*nz}const kick=Math.abs(d.o.sp)*Math.abs(lx)*.5;vel.x+=nx*kick;vel.z+=nz*kick;beep(260,.04,'square',.05)}}
    if(d.k==='bump'){const dx=ball.x-d.o.x,dz=ball.z-d.o.z,dd=Math.hypot(dx,dz);if(dd<d.o.r+BR){const nx=dx/dd,nz=dz/dd;ball.x=d.o.x+nx*(d.o.r+BR);ball.z=d.o.z+nz*(d.o.r+BR);const vn=vel.x*nx+vel.z*nz;if(vn<0){vel.x-=2.3*vn*nx;vel.z-=2.3*vn*nz;d.t=1;beep(700,.05,'triangle',.07)}}}
    if(d.k==='water'&&inRect(d.o,ball.x,ball.z)&&!d.splash){MIV.fx(ball.clone(),[0x3db8ff,0xffffff],16,3);beep(150,.2,'sine',.08);say('Splash! +1 stroke','#3db8ff',900);strokes++;ball.copy(last);vel.set(0,0,0);moving=false;hudT()}});
   const cdx=ball.x-H.cup[0],cdz=ball.z-H.cup[1],cd=Math.hypot(cdx,cdz),spd=vel.length();
   if(cd<CUPR){if(spd<4.2){sink();break}else{vel.x+=(Math.random()-.5)*.6;vel.z+=(Math.random()-.5)*.6}}
   else if(cd<CUPR*2.2&&spd<1.4){vel.x-=cdx*.9*h*6;vel.z-=cdz*.9*h*6}
   if(spd<.06){vel.set(0,0,0);moving=false;if(strokes>=H.par+4){say('Pick up · max strokes','#7d77a6',900);strokes=H.par+4;sink()}hudT();break}}}
 ballM.position.set(ball.x,BR,ball.z);if(moving){ballM.rotation.x+=vel.z*dt/BR;ballM.rotation.z-=vel.x*dt/BR}
 arrowG.visible=!moving&&st==='play'&&!sunk;arrowG.position.set(ball.x,.03,ball.z);arrowG.rotation.y=-aimA-Math.PI/2;arrowG.scale.set(1,1,.6+power*2.2);ash.material.color.setHSL(.95-power*.2,.9,.6);
 const tx=ball.x*.6,tz=ball.z+5.6;C.position.x+=(tx-C.position.x)*Math.min(1,dt*3);C.position.z+=(tz-C.position.z)*Math.min(1,dt*3);C.position.y+=(7.2-C.position.y)*Math.min(1,dt*3);C.lookAt(ball.x*.7,0,ball.z-1.6);
});
