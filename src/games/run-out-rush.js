S.background=new THREE.Color(0x87cefa);S.fog=new THREE.Fog(0x87cefa,40,110);lights(1);
const fld=new THREE.Mesh(new THREE.CircleGeometry(45,48),mat(0x4caf50));fld.rotation.x=-Math.PI/2;fld.position.z=-10;S.add(fld);
for(let i=0;i<5;i++){const r=new THREE.Mesh(new THREE.RingGeometry(i*9,i*9+4.5,48),mat(0x43a047));r.rotation.x=-Math.PI/2;r.position.set(0,.01,-10);S.add(r)}
const pitch=new THREE.Mesh(new THREE.PlaneGeometry(3,22),mat(0xd9c48f));pitch.rotation.x=-Math.PI/2;pitch.position.set(0,.02,-10);S.add(pitch);
const ENDS=[0,-20];const stumpG=ENDS.map(z=>{const g=new THREE.Group();[-.12,0,.12].forEach(x=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.75,6),mat(0xf3e2b3));s.position.set(x,.37,0);g.add(s)});g.position.z=z+(z===0?.9:-.9);S.add(g);const c=new THREE.Mesh(new THREE.PlaneGeometry(3,.08),mat(0xffffff));c.rotation.x=-Math.PI/2;c.position.set(0,.03,z);S.add(c);return g});
function person(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(.5,.8,.32),mat(c));b.position.y=1.05;const h=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),mat(0xc98b5e));h.position.y=1.7;const l=new THREE.Mesh(new THREE.BoxGeometry(.44,.7,.28),mat(0xffffff));l.position.y=.35;g.add(b,h,l);S.add(g);return g}
const me=person(0x2f5bff);const runner=person(0xff5a5f);const ball=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),mat(0xd62828));S.add(ball);
const aimLine=new THREE.Mesh(new THREE.BoxGeometry(.08,.04,1),new THREE.MeshBasicMaterial({color:0xffd23f}));S.add(aimLine);aimLine.visible=false;
let st='menu',phase='hit',pt=0,bv=new THREE.Vector3(),held=false,mx=0,mz=-10,rz=0,rdir=-1,runs=0,outs=0,deliv=0,aiming=false,thrown=false,tv=new THREE.Vector3(),runsThis=0;
function hudT(){hud.textContent='Run-outs '+outs+'   ·   Runs given '+runs+'   ·   Ball '+Math.min(12,deliv+1)+'/12'}
function newBall(){phase='hit';pt=0;held=false;thrown=false;aiming=false;aimLine.visible=false;rz=0;rdir=-1;runsThis=0;stumpG.forEach(g=>g.rotation.x=0);
 const a=(Math.random()-.5)*2.4+Math.PI,sp=10+Math.random()*8;ball.position.set(.3,.12,-.6);bv.set(Math.sin(a)*sp*.9,0,Math.cos(a)*sp);mx=(Math.random()-.5)*14;mz=-14-Math.random()*12;me.position.set(mx,0,mz);runner.position.set(.8,0,0)}
function sc(){return Math.max(0,outs*30-runs)}
function result(t,c){phase='done';pt=0;say(t,c,1100);hudT();MIV.score(sc())}
addEventListener('pointerdown',()=>{if(st==='play'&&held&&!thrown&&ok())aiming=true});
addEventListener('pointerup',()=>{if(!aiming)return;aiming=false;aimLine.visible=false;const g=groundPt(.5);if(!g)return;thrown=true;held=false;ball.position.set(mx,1.2,mz);const d=g.sub(ball.position);d.y=0;const L=d.length();tv.copy(d.normalize().multiplyScalar(26));tv.y=Math.min(6,L*.12);beep(300,.1,'square',.08)});
function start(){runs=0;outs=0;deliv=0;st='play';hudT();newBall();MIV.start()}
newBall();show('Run Out Rush','Drag or WASD to run to the ball. Once you hold it, press and drag to aim at a set of stumps, then release to throw. Hit the stumps the runner is heading for before they make their ground.');begin(start);
loop(dt=>{
 if(st==='play'&&phase==='hit'){pt+=dt;
  if(!held&&!thrown){bv.multiplyScalar(1-dt*.45);ball.position.addScaledVector(bv,dt);const j=joy();if(!aiming){mx+=j.x*7*dt;mz+=j.z*7*dt}me.position.set(mx,0,mz);if(Math.hypot(ball.position.x-mx,ball.position.z-mz)<.9){held=true;beep(700,.06,'triangle',.06)}}
  if(held){ball.position.set(mx+.3,1.2,mz);if(aiming){const g=groundPt(.5);if(g){const d=g.clone().sub(me.position);d.y=0;aimLine.visible=true;aimLine.scale.z=Math.min(30,d.length());aimLine.position.copy(me.position).addScaledVector(d.normalize(),aimLine.scale.z/2);aimLine.position.y=.1;aimLine.lookAt(g.x,.1,g.z)}}}
  if(thrown){const pz=ball.position.z;tv.y-=12*dt;ball.position.addScaledVector(tv,dt);if(ball.position.y<.12){ball.position.y=.12;tv.y*=-.3;tv.multiplyScalar(.7)}
   ENDS.forEach((z,i)=>{const sz=stumpG[i].position.z;if(Math.abs(ball.position.z-sz)<.35&&Math.abs(ball.position.x)<.3&&ball.position.y<.85&&phase==='hit'){stumpG[i].rotation.x=-.6;const target=rdir<0?-20:0;const safe=Math.abs(rz-target)<1.2;const atEnd=(rdir<0?i===1:i===0);
     if(atEnd&&!safe){outs++;shake=.15;beep(990,.25,'triangle');result('RUN OUT!','#3dff8a')}else{beep(200,.2,'square',.08);runs+=runsThis;result(safe?'Made it home':'Wrong end!','#ff5a5f')}}});
   if(tv.length()<1&&phase==='hit'){runs+=runsThis+1;result('Overthrow +'+(runsThis+1),'#ff5a5f')}}
  const target=rdir<0?-20:0;rz+=rdir*5.2*dt;if((rdir<0&&rz<=-20)||(rdir>0&&rz>=0)){rz=target;runsThis++;rdir=-rdir;beep(260,.05,'sine',.04)}runner.position.set(.8,0,rz);
  if(runsThis>=4&&phase==='hit'){runs+=4;result('They ran four','#ff5a5f')}}
 if(phase==='done'){pt+=dt;if(pt>1.4&&st==='play'){deliv++;if(deliv>=12){st='over';MIV.over(sc());show(outs+' run-outs','Runs given: '+runs+' · score '+sc()+' · tap to field again');begin(start)}else newBall()}}
 C.position.set(mx*.45,13,5);C.lookAt(mx*.35,0,-12.5)});