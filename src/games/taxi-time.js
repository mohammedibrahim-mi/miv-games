S.background=new THREE.Color(0xa8dcff);lights(1);
const BS=10,RW=6,NB=6,SPAN=NB*(BS+RW);const blds=[];
const road=new THREE.Mesh(new THREE.PlaneGeometry(SPAN+RW,SPAN+RW),mat(0x4a4f5c));road.rotation.x=-Math.PI/2;S.add(road);
const BC=[0xff6b6b,0xffd166,0x4ecdc4,0x5a6cff,0xf78c6b,0xb48cff,0x8bd450,0xf0f0f0];
for(let i=0;i<NB;i++)for(let j=0;j<NB;j++){const cx=-SPAN/2+RW/2+BS/2+i*(BS+RW),cz=-SPAN/2+RW/2+BS/2+j*(BS+RW);const side=new THREE.Mesh(new THREE.BoxGeometry(BS+1,.25,BS+1),mat(0xc9cdd6));side.position.set(cx,.12,cz);S.add(side);
 if((i+j)%5===2){const p=new THREE.Mesh(new THREE.BoxGeometry(BS,.3,BS),mat(0x6cc04a));p.position.set(cx,.15,cz);S.add(p);for(let k=0;k<3;k++){const t=new THREE.Mesh(new THREE.ConeGeometry(1,2.6,7),mat(0x2e9e5b));t.position.set(cx+(Math.random()-.5)*6,1.6,cz+(Math.random()-.5)*6);S.add(t)}blds.push({x0:cx-BS/2-.5,x1:cx+BS/2+.5,z0:cz-BS/2-.5,z1:cz+BS/2+.5});continue}
 const h=3+Math.random()*12;const b=new THREE.Mesh(new THREE.BoxGeometry(BS-1,h,BS-1),mat(BC[(i*7+j*3)%BC.length]));b.position.set(cx,h/2,cz);S.add(b);blds.push({x0:cx-BS/2-.5,x1:cx+BS/2+.5,z0:cz-BS/2-.5,z1:cz+BS/2+.5})}
const lim=SPAN/2;
function carModel(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.8,.6,3.6),mat(c,{roughness:.4}));b.position.y=.6;const t=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,1.8),mat(0x1a2238,{roughness:.2}));t.position.set(0,1.1,-.1);g.add(b,t);S.add(g);return g}
const taxi=carModel(0xffd23f);const sign=new THREE.Mesh(new THREE.BoxGeometry(.7,.3,.3),mat(0xffffff,{emissive:0x666600}));sign.position.y=1.5;taxi.add(sign);
const ped=new THREE.Group();const pb=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,1.2,10),mat(0xff5a5f));pb.position.y=.9;const ph=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),mat(0xffd1a1));ph.position.y=1.8;ped.add(pb,ph);S.add(ped);
const beacon=new THREE.Mesh(new THREE.CylinderGeometry(1.8,1.8,8,24,1,true),new THREE.MeshBasicMaterial({color:0x3dff8a,transparent:true,opacity:.25,side:THREE.DoubleSide}));S.add(beacon);
const arrow=new THREE.Mesh(new THREE.ConeGeometry(.5,1.4,4),new THREE.MeshBasicMaterial({color:0x3dff8a}));arrow.rotation.x=Math.PI/2;S.add(arrow);
let st='menu',x=0,z=0,h=0,v=0,carrying=false,tx=0,tz=0,fare=0,cash=0,time=0,trips=0,bump=0;
function roadPt(){const i=Math.floor(Math.random()*(NB+1)),k=Math.floor(Math.random()*NB);const a=-SPAN/2+i*(BS+RW),b=-SPAN/2+RW/2+BS/2+k*(BS+RW);return Math.random()<.5?[a,b]:[b,a]}
function setTarget(){const p=roadPt();tx=p[0];tz=p[1];if(Math.hypot(tx-x,tz-z)<20)return setTarget();beacon.position.set(tx,4,tz);beacon.material.color.set(carrying?0xffd23f:0x3dff8a);arrow.material.color.set(carrying?0xffd23f:0x3dff8a);ped.visible=!carrying;ped.position.set(tx,0,tz);fare=carrying?60:0}
function hudT(){hud.textContent='$'+cash+'   ·   '+Math.ceil(time)+'s   ·   Trips '+trips+(carrying?'   ·   Fare $'+Math.max(10,Math.round(fare)):'   ·   Find the passenger')}
function start(){x=-SPAN/2;z=0;h=0;v=0;carrying=false;cash=0;time=75;trips=0;st='play';setTarget();hudT();MIV.start()}
function hitB(px,pz){for(const b of blds)if(px>b.x0-.9&&px<b.x1+.9&&pz>b.z0-.9&&pz<b.z1+.9)return true;return Math.abs(px)>lim+2||Math.abs(pz)>lim+2}
x=-SPAN/2;show('Taxi Time','Arrows/WASD or drag to drive. Pick up the passenger at the green beam, then drive them to the yellow beam. The fare drops the longer you take, and crashes cost tips.');begin(start);
loop(dt=>{
 if(st==='play'){time-=dt;let f=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0),s=(keys.ArrowLeft||keys.KeyA?1:0)-(keys.ArrowRight||keys.KeyD?1:0);
  if(P.down){const j=joy();if(Math.hypot(j.x,j.z)>.2){const want=Math.atan2(j.x,j.z);let d=Math.atan2(Math.sin(want-h),Math.cos(want-h));s=Math.max(-1,Math.min(1,d*2));f=1}}
  v+=f*14*dt;v*=1-dt*(f?.9:2.5);v=Math.max(-6,Math.min(18,v));h+=s*dt*2.6*Math.min(1,Math.abs(v)/5)*Math.sign(v||1);
  const nx=x+Math.sin(h)*v*dt,nz=z+Math.cos(h)*v*dt;if(hitB(nx,nz)){if(Math.abs(v)>5){bump++;shake=.15;beep(130,.15,'square',.1);if(carrying)fare-=8}v=-v*.3}else{x=nx;z=nz}
  if(carrying)fare-=dt*1.5;
  if(Math.hypot(tx-x,tz-z)<2.6&&Math.abs(v)<6){if(!carrying){carrying=true;beep(660,.12,'triangle');say('Passenger in!','#3dff8a',800);setTarget()}else{const p=Math.max(10,Math.round(fare));cash+=p;trips++;time+=12;carrying=false;beep(988,.2,'triangle');say('+$'+p+'  +12s','#ffd23f',1000);MIV.score(cash);setTarget()}}
  if(time<=0){st='over';MIV.over(cash);show('$'+cash+' earned',trips+' trips · tap to start a new shift');begin(start)}else hudT()}
 taxi.position.set(x,0,z);taxi.rotation.y=h;beacon.rotation.y+=dt;const a=Math.atan2(tx-x,tz-z);arrow.position.set(x,3.2,z);arrow.rotation.order='YXZ';arrow.rotation.set(Math.PI/2,a,0);
 C.position.set(x-Math.sin(h)*12,14,z-Math.cos(h)*12);C.lookAt(x+Math.sin(h)*4,0,z+Math.cos(h)*4)});