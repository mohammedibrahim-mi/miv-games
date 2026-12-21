S.background=new THREE.Color(0xd6f0ff);lights(1.15);
const ground=new THREE.Mesh(new THREE.BoxGeometry(40,1,10),mat(0x8fd06a));ground.position.y=-.5;S.add(ground);
const piv=new THREE.Mesh(new THREE.ConeGeometry(.8,1.6,3),mat(0x8a5a2a));piv.position.y=.8;S.add(piv);
const board=new THREE.Group();board.position.y=1.65;S.add(board);const plank=new THREE.Mesh(new THREE.BoxGeometry(10,.3,2),mat(0xc89a5a));board.add(plank);
const SHP=[['box',1,1,1,0xff5a5f],['long',2.2,.5,.9,0x2f7bff],['tall',.7,1.8,.7,0x3dff8a],['ball',.9,.9,.9,0xffd23f],['heavy',1,.6,1,0x555c66],['tiny',.5,.5,.5,0xb46cff]];
let items=[],held=null,st='menu',ang=0,angV=0,wind=0,windT=0,score=0,placed=0,lose=0,heldX=0;
function mk(){const s=SHP[Math.floor(Math.random()*SHP.length)];let geo=s[0]==='ball'?new THREE.SphereGeometry(.45,16,12):new THREE.BoxGeometry(s[1],s[2],s[3]);const m=new THREE.Mesh(geo,mat(s[4]));S.add(m);const mass=s[0]==='heavy'?3:s[0]==='tiny'?.4:s[0]==='ball'?.8:s[1]*s[2];return{m:m,w:s[1],h:s[2],mass:mass,kind:s[0],lx:0,ly:0,vx:0,vy:0,on:false,y:0,x:0}}
function newHeld(){held=mk();heldX=0;held.m.position.set(0,7,0)}
function reset(){items.forEach(i=>S.remove(i.m));if(held)S.remove(held.m);items=[];ang=0;angV=0;wind=0;windT=4;score=0;placed=0;lose=0;newHeld()}
function drop(){if(st!=='play'||!held)return;held.x=heldX;held.y=7;held.vy=0;held.falling=true;items.push(held);held=null;beep(400,.05,'triangle',.05);setTimeout(()=>{if(st==='play')newHeld()},700)}
tapUp(drop);addEventListener('keydown',e=>{if(e.code==='Space')drop()});
function start(){reset();st='play';MIV.start()}
reset();show('Seesaw Stack','Balance odd objects on a seesaw. Move the pointer (or Left/Right) to position the dangling object and tap (or Space) to drop it. Heavy blocks tip the board hard, balls roll, and tall pieces topple. The wind changes direction every few seconds (watch the flag). Anything that falls off counts against you; three falls and the show is over.');begin(start);
const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.6),new THREE.MeshBasicMaterial({color:0xff3b30,side:THREE.DoubleSide}));flag.position.set(-8,4,0);S.add(flag);const fp=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,4,6),mat(0xffffff));fp.position.set(-8,2,0);S.add(fp);
loop((dt,t)=>{if(st==='play'){windT-=dt;if(windT<=0){windT=4+Math.random()*3;wind=(Math.random()-.5)*(1+placed*.15);say('Wind '+(wind>0?'→':'←'),'#7fd4ff',600)}
  if(held){const g=groundPt(7);const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(kx)heldX+=kx*dt*5;else if(g)heldX=g.x;heldX=Math.max(-5,Math.min(5,heldX));held.m.position.set(heldX,7+Math.sin(t*3)*.1,0)}
  let torque=0;const sa=Math.sin(ang),ca=Math.cos(ang);
  items.forEach(it=>{if(it.gone)return;if(it.falling){it.vy-=14*dt;it.y+=it.vy*dt;it.x+=wind*dt*.4;const surf=1.65+.15+it.x*Math.tan(ang)+it.h/2;if(Math.abs(it.x)<5&&it.y<=surf){it.falling=false;it.on=true;it.lx=it.x/ca;it.vx=0;placed++;score+=10;MIV.score(score);beep(300,.05,'sine',.05)}else if(it.y<-1){it.gone=true;lose++;say('It fell!','#ff5a5f',700)}}
   else if(it.on){const slip=it.kind==='ball'?9:it.kind==='tall'?2.2:1.2;const fr=it.kind==='ball'?.1:.75;const force=-sa*9.8*slip*.35+wind*.3/(it.mass);if(Math.abs(force)>fr*(Math.abs(ca)*2)||it.kind==='ball'){it.vx+=force*dt}else it.vx*=1-dt*6;it.vx*=1-dt*.8;it.lx+=it.vx*dt;torque+=it.lx*it.mass;
    if(Math.abs(it.lx)>5.1){it.on=false;it.falling=true;it.x=it.lx*ca;it.y=1.65+it.lx*sa+it.h/2;it.vy=0}}});
  angV+=(torque*.012-ang*.6-angV*1.4)*dt;ang+=angV*dt;ang=Math.max(-.42,Math.min(.42,ang));if(Math.abs(ang)>=.42)angV*=-.2;
  items.forEach(it=>{if(it.gone){if(it.m.parent)S.remove(it.m);return}if(it.on){it.m.position.set(it.lx*ca-(it.h/2+.15)*sa,1.65+it.lx*sa+(it.h/2+.15)*ca,0);it.m.rotation.z=ang+(it.kind==='ball'?-it.lx/0.45:0)}else it.m.position.set(it.x,it.y,0)});
  if(lose>=3){st='over';MIV.over(score);show(score+' points',placed+' objects balanced · tap to stack again');begin(start)}
  hud.textContent='Score '+score+'   ·   Placed '+placed+'   ·   Falls '+lose+'/3   ·   Tilt '+Math.round(ang*57)+'°'}
 board.rotation.z=ang;flag.scale.x=wind>=0?1:-1;flag.position.x=-8+(wind>=0?.6:-.6);flag.rotation.y=Math.sin(t*8)*.2;C.position.set(0,5,15);C.lookAt(0,3,0)});
