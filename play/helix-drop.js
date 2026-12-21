// Helix Drop — rotate the tower so the bouncing ball falls through the gaps. Avoid red; fall three floors in a row to become a fireball.
S.background=new THREE.Color(0xffeef6);S.fog=new THREE.Fog(0xffeef6,14,40);
S.add(new THREE.HemisphereLight(0xffffff,0xc8b8ff,1));const key=new THREE.DirectionalLight(0xffffff,.7);key.position.set(4,10,8);S.add(key);
const FLOOR_GAP=2.6,R_IN=.55,R_OUT=2.6,SEGS=12;
const tower=new THREE.Group();S.add(tower);
const pole=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,400,20),mat(0xffffff,{flatShading:false,roughness:.3}));pole.position.y=-190;tower.add(pole);
const ball=new THREE.Mesh(new THREE.SphereGeometry(.32,24,18),new THREE.MeshStandardMaterial({color:0xff4f9a,roughness:.25}));S.add(ball);
const splatG=new THREE.CircleGeometry(.36,16);
let st='menu',floors=[],level=1,by=0,vy=0,rot=0,trot=0,score=0,streak=0,fire=0,passed=0,total=0,bx=0,bz=1.6,lastY=0,splats=[],ringT=0;
const PAL=[[0x8a5cff,0xc7b3ff],[0x00b8c8,0x9bf0f7],[0xff9a3d,0xffd0a6],[0x2fb57a,0xa8ecc9],[0x3d7bff,0xa9c6ff]];
function segMesh(a0,a1,col,y){const g=new THREE.CylinderGeometry(R_OUT,R_OUT,.38,20,1,false,a0,a1-a0);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:col,roughness:.45}));m.position.y=y;return m}
function build(){floors.forEach(f=>f.g.parent&&tower.remove(f.g));floors=[];splats.forEach(s=>s.parent&&s.parent.remove(s));splats=[];
 total=10+level*3;const pal=PAL[(level-1)%PAL.length];
 for(let i=0;i<total;i++){const y=-i*FLOOR_GAP;const g=new THREE.Group();tower.add(g);const segs=[];
  const gapN=i===0?1:(Math.random()<.3?2:1),gapAt=Math.floor(Math.random()*SEGS);
  const reds=Math.min(SEGS-3,i===0?0:Math.floor(Math.random()*(1+level*.6+i*.08)));
  const kind=[];for(let k=0;k<SEGS;k++)kind[k]='s';for(let k=0;k<gapN;k++)kind[(gapAt+k)%SEGS]='g';
  let placed=0,guard=0;while(placed<reds&&guard++<60){const k=Math.floor(Math.random()*SEGS);if(kind[k]==='s'&&k!==(gapAt+gapN)%SEGS&&k!==(gapAt-1+SEGS)%SEGS){kind[k]='r';placed++}}
  for(let k=0;k<SEGS;k++){if(kind[k]==='g'){segs.push({k:'g'});continue}const a0=k/SEGS*Math.PI*2,a1=(k+1)/SEGS*Math.PI*2-.02;const m=segMesh(a0,a1,kind[k]==='r'?0xff3d5a:(k%2?pal[0]:pal[1]),0);g.add(m);segs.push({k:kind[k],m:m})}
  const mv=level>=3&&i>2&&Math.random()<.18+level*.02;g.position.y=y;floors.push({g:g,y:y,segs:segs,done:false,mv:mv?(Math.random()<.5?-1:1)*(.6+Math.random()*.6):0,off:0})}
 const goal=new THREE.Mesh(new THREE.CylinderGeometry(R_OUT,R_OUT,.5,40),new THREE.MeshStandardMaterial({color:0xffd23f,emissive:0x664400,emissiveIntensity:.3}));goal.position.y=-total*FLOOR_GAP;const gg=new THREE.Group();gg.add(goal);tower.add(gg);floors.push({g:gg,y:-total*FLOOR_GAP,segs:null,goal:true});
 by=1.2;vy=0;passed=0;streak=0;fire=0;C.position.set(0,by+4.2,7.2)}
// which segment is under the ball (ball sits at angle 90° toward camera in world space)
function segUnder(f){// cylinder theta is measured from +z toward +x
 const th=(Math.atan2(bx,bz)-rot-f.off)%(Math.PI*2);let t2=th<0?th+Math.PI*2:th;return f.segs[Math.floor(t2/(Math.PI*2)*SEGS)%SEGS]}
function hudT(){hud.textContent='Level '+level+' · Score '+score+' · Floor '+passed+'/'+total+(fire?' · FIREBALL':streak>1?' · Streak '+streak:'')}
function reset(){level=1;score=0;build();hudT()}
function start(){reset();st='play';MIV.start()}
function lose(){st='over';shake=.35;beep(120,.5,'sawtooth',.1);MIV.fx(ball.position,[0xff3d5a,0xffffff],30,5);MIV.over(score);show('Score '+score,'Level '+level+', floor '+passed+' of '+total+'. You hit a red zone. Tap to retry from level 1.');begin(start)}
function win(){st='between';score+=50*level;MIV.score(score);say('Level '+level+' clear! +'+50*level,'#ffd36e',1300);MIV.fx(ball.position,[0xffd36e,0xff8ac4,0x8af0ff,0x7dffb0],50,7);beep(523,.15,'triangle');setTimeout(()=>beep(659,.15,'triangle'),120);setTimeout(()=>beep(1047,.3,'triangle'),240);
 setTimeout(()=>{level++;build();st='play';hudT()},1500)}
let dragX=null;addEventListener('pointerdown',e=>{dragX=e.clientX});addEventListener('pointerup',()=>dragX=null);
addEventListener('pointermove',e=>{if(dragX!=null){trot+=(e.clientX-dragX)/innerWidth*7;dragX=e.clientX}});
reset();show('Helix Drop','Drag or use the arrow keys to spin the tower. The ball bounces down: line up the gaps to fall through. Red zones end your run. Drop three floors without bouncing to become a fireball that smashes through anything.');begin(start);
loop((dt,t)=>{
 const k=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);trot+=k*dt*4.2;rot+=(trot-rot)*Math.min(1,dt*18);tower.rotation.y=rot;
 floors.forEach(f=>{if(f.mv){f.off+=f.mv*dt;f.g.rotation.y=f.off}});
 if(st==='play'){vy-=26*dt;const ny=by+vy*dt;let landed=false;
  for(const f of floors){if(f.done)continue;const top=f.y+.19+.32;if(by>=top&&ny<top){
   if(f.goal){by=top;vy=0;landed=true;win();break}
   const s=segUnder(f);const smash=fire>=3&&s.k!=='g';
   if(s.k==='g'||smash){f.done=true;passed++;
    if(smash){f.segs.forEach(sg=>{if(sg.m){sg.vel=new THREE.Vector3((Math.random()-.5)*6,Math.random()*4,(Math.random()-.5)*6);sg.spin=Math.random()*8}});MIV.fx(new THREE.Vector3(bx,f.y,bz),[0xff9a3d,0xffd23f,0xff3d5a],24,6);beep(180,.18,'sawtooth',.08);shake=.12;fire=0;streak=0;score+=5*level;say('Smash! +'+5*level,'#ff9a3d',600)}
    else{streak++;score+=streak*level;beep(500+streak*90,.08,'triangle',.08);if(streak>=3&&fire<3){fire=3;say('FIREBALL!','#ff9a3d',900)}}
    MIV.score(score);f.fade=1;continue}
   if(s.k==='r'){by=top;landed=true;lose();break}
   by=top;vy=8.6;landed=true;if(streak>2)say('Streak '+streak+'!','#8a5cff',600);streak=0;beep(300,.06,'sine',.05);shake=.03;
   const sp=new THREE.Mesh(splatG,new THREE.MeshBasicMaterial({color:0xff4f9a,transparent:true,opacity:.75}));sp.rotation.x=-Math.PI/2;const wp=new THREE.Vector3(bx,top-.3+.005,bz);f.g.worldToLocal(wp);sp.position.copy(wp);sp.scale.setScalar(.6+Math.random()*.5);f.g.add(sp);splats.push(sp);
   MIV.fx(new THREE.Vector3(bx,top-.3,bz),[0xff4f9a,0xffffff],6,2);break}}
  if(st==='play'&&!landed)by=ny;
  hudT()}
 floors.forEach(f=>{if(f.fade!=null){f.fade-=dt*2.2;f.g.children.forEach(m=>{if(m.material){m.material.transparent=true;m.material.opacity=Math.max(0,f.fade)}});
   f.segs&&f.segs.forEach(sg=>{if(sg.vel&&sg.m){sg.vel.y-=16*dt;sg.m.position.addScaledVector(sg.vel,dt);sg.m.rotation.x+=sg.spin*dt}});if(f.fade<=0){f.g.visible=false;f.fade=null}}});
 ball.position.set(bx,by,bz);const sq=vy>6?1.15:1;ball.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));
 ball.material.color.set(fire>=3?0xff9a3d:0xff4f9a);ball.material.emissive=ball.material.emissive||new THREE.Color();ball.material.emissive.set(fire>=3?0xff5a00:0x000000);
 if(fire>=3&&Math.random()<.5)MIV.fx(ball.position,[0xff9a3d,0xffd23f],2,1.2);
 C.position.y+=(by+5.6-C.position.y)*Math.min(1,dt*5);C.position.x=0;C.position.z=6.6;C.lookAt(0,C.position.y-6.2,0);
 key.position.set(4,C.position.y+6,8);
});
