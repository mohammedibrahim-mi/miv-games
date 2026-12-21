// Sky Glide — tap to flap a paper plane through gates. Close shaves score extra, rings add points, three stars charge a shield.
const SKIES=[[0xbfe6ff,0x8fd16a],[0xffc9a8,0xe6a86a],[0xc7b3ff,0x8a7ad9],[0x1f2660,0x3a3480],[0xa8f0e0,0x5ccfa8]];
S.background=new THREE.Color(SKIES[0][0]);S.fog=new THREE.Fog(SKIES[0][0],20,70);
S.add(new THREE.HemisphereLight(0xffffff,0x99aa88,1));const sun=new THREE.DirectionalLight(0xffffff,.7);sun.position.set(-4,10,6);S.add(sun);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,400),mat(SKIES[0][1],{flatShading:false}));ground.rotation.x=-Math.PI/2;ground.position.set(0,-.01,-150);S.add(ground);
const plane=new THREE.Group();{const w=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,-.7),new THREE.Vector3(-.75,0,.45),new THREE.Vector3(0,.05,.3),new THREE.Vector3(0,0,-.7),new THREE.Vector3(0,.05,.3),new THREE.Vector3(.75,0,.45)]),new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,roughness:.6}));w.geometry.computeVertexNormals();plane.add(w);
 const k=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,-.7),new THREE.Vector3(0,-.22,.3),new THREE.Vector3(0,.05,.3)]),new THREE.MeshStandardMaterial({color:0xff4f9a,side:THREE.DoubleSide}));k.geometry.computeVertexNormals();plane.add(k)}
S.add(plane);
const shieldM=new THREE.Mesh(new THREE.SphereGeometry(.9,16,12),new THREE.MeshBasicMaterial({color:0x8af0ff,transparent:true,opacity:.25,depthWrite:false}));plane.add(shieldM);
const trail=[];for(let i=0;i<14;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.05,6,4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}));S.add(p);trail.push(p)}
let gates=[],items=[],st='menu',y=4,vy=0,spd=0,dist=0,score=0,passed=0,stars=0,shield=false,nextZ=-14,sky=0,skyT=new THREE.Color(SKIES[0][0]),gndT=new THREE.Color(SKIES[0][1]),inv=0,ti=0;
const PC=[0xff4f9a,0x3d7bff,0x2fc77a,0xffc93d,0x9b6bff];
function gap(){return Math.max(2.4,4.4-passed*.035)}
function addGate(z){const g=new THREE.Group();const gy=2.6+Math.random()*5,h=gap();const c=PC[Math.floor(Math.random()*PC.length)];
 const bot=new THREE.Mesh(new THREE.BoxGeometry(1.6,gy-h/2,1.6),mat(c,{flatShading:false,roughness:.5}));bot.position.y=(gy-h/2)/2;g.add(bot);
 const topH=14-(gy+h/2);const top=new THREE.Mesh(new THREE.BoxGeometry(1.6,topH,1.6),mat(c,{flatShading:false,roughness:.5}));top.position.y=gy+h/2+topH/2;g.add(top);
 [gy-h/2,gy+h/2].forEach((yy,i)=>{const cap=new THREE.Mesh(new THREE.BoxGeometry(1.9,.3,1.9),mat(0xffffff));cap.position.y=yy+(i?.15:-.15);g.add(cap)});
 const mv=passed>18&&Math.random()<.35?(.8+Math.random()):0;g.position.set(0,0,z);S.add(g);gates.push({g:g,z:z,gy:gy,h:h,mv:mv,ph:Math.random()*6,done:false});
 if(Math.random()<.45){const r=new THREE.Mesh(new THREE.TorusGeometry(.6,.08,8,24),new THREE.MeshStandardMaterial({color:0xffd23f,emissive:0x886600,emissiveIntensity:.3}));r.position.set(0,gy+(Math.random()-.5)*1.5,z-5);S.add(r);items.push({m:r,k:'ring',z:z-5})}
 else if(Math.random()<.35){const s=new THREE.Mesh(new THREE.OctahedronGeometry(.35,0),new THREE.MeshStandardMaterial({color:0x8af0ff,emissive:0x2a8a99,emissiveIntensity:.4}));s.position.set(0,2+Math.random()*7,z-5);S.add(s);items.push({m:s,k:'star',z:z-5})}}
function hudT(){hud.textContent='Score '+score+' · Gates '+passed+' · Stars '+stars+'/3'+(shield?' · Shield':'')}
function clear(){gates.forEach(g=>S.remove(g.g));items.forEach(i=>S.remove(i.m));gates=[];items=[]}
function reset(){clear();y=4;vy=0;spd=7;dist=0;score=0;passed=0;stars=0;shield=false;nextZ=-14;sky=0;skyT.set(SKIES[0][0]);gndT.set(SKIES[0][1]);while(nextZ>-80){addGate(nextZ);nextZ-=Math.max(7,10-passed*.02)}hudT()}
function flap(){if(st!=='play'||!ok())return;vy=7.2;beep(520+Math.random()*60,.05,'triangle',.05)}
function crash(){if(shield){shield=false;inv=1.2;say('Shield popped!','#8af0ff',800);beep(700,.2,'triangle');shake=.2;return}
 st='over';shake=.4;beep(120,.5,'sawtooth',.1);MIV.fx(plane.position,[0xffffff,0xff4f9a],30,5);MIV.over(score);show('Score '+score,'Flew through '+passed+' gates. '+(passed<25?(25-passed)+' more to reach the sunset sky.':'Next sky at '+(Math.floor(passed/25)+1)*25+' gates.')+' Tap to fly again.');begin(start)}
function start(){reset();st='play';MIV.start();flap()}
addEventListener('pointerdown',e=>{if(!(e.target&&e.target.closest&&e.target.closest('button')))flap()});addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp')flap()});
reset();show('Sky Glide','Tap, click or press Space to flap. Glide through the gaps between the pillars; skimming close to a pillar scores a Close shave bonus. Fly through gold rings for points and collect three blue stars for a shield. The sky changes every 25 gates.');begin(start);
loop((dt,t)=>{
 S.background.lerp(skyT,dt*1.2);S.fog.color.copy(S.background);ground.material.color.lerp(gndT,dt*1.2);
 if(st==='play'){spd=Math.min(13,7+passed*.06);const dz=spd*dt;dist+=dz;vy-=17*dt;y+=vy*dt;inv=Math.max(0,inv-dt);
  if(y<.4){y=.4;crash()}if(y>13.5){y=13.5;vy=0}
  gates.forEach(g=>{g.z+=dz;g.g.position.z=g.z;if(g.mv){const off=Math.sin(t*g.mv+g.ph)*1.2;g.g.position.y=off;g.cy=g.gy+off}else g.cy=g.gy;
   if(Math.abs(g.z)<.8+.5&&inv<=0){const lo=g.cy-g.h/2,hi=g.cy+g.h/2;if(y-.15<lo||y+.15>hi)crash()}
   if(!g.done&&g.z>.9){g.done=true;passed++;let pts=1;const m=Math.min(y-(g.cy-g.h/2),(g.cy+g.h/2)-y);if(m<.55){pts+=3;say('Close shave +3','#ff4f9a',500);beep(1100,.06,'triangle',.06)}score+=pts;MIV.score(score);
    if(passed%25===0){sky=(sky+1)%SKIES.length;skyT.set(SKIES[sky][0]);gndT.set(SKIES[sky][1]);score+=10;say('New sky! +10','#ffd36e',1100);MIV.fx(plane.position,[0xffd36e,0xff8ac4,0x8af0ff],30,5)}hudT()}});
  items.forEach(it=>{it.z+=dz;it.m.position.z=it.z;it.m.rotation.y+=dt*2;if(!it.got&&Math.abs(it.z)<.8&&Math.abs(it.m.position.y-y)<(it.k==='ring'?.65:.6)){it.got=true;S.remove(it.m);
   if(it.k==='ring'){score+=2;say('+2 ring','#ffd23f',400);beep(1400,.07,'sine',.07)}else{stars++;beep(1700,.08,'sine',.07);if(stars>=3&&!shield){shield=true;stars=0;say('Shield ready!','#8af0ff',900)}}MIV.score(score);hudT()}});
  for(let i=gates.length-1;i>=0;i--)if(gates[i].z>8){S.remove(gates[i].g);gates.splice(i,1)}items=items.filter(i=>{if(i.z>8||i.got){if(!i.got)S.remove(i.m);return false}return true});
  nextZ+=dz;while(nextZ>-80){addGate(nextZ);nextZ-=Math.max(7,10-passed*.02)}}
 else{y=4+Math.sin(t*2)*.3}
 plane.position.set(0,y,0);plane.rotation.x=Math.max(-.6,Math.min(.5,vy*.06));plane.rotation.z=Math.sin(t*2)*.08;shieldM.visible=shield;shieldM.material.opacity=.2+Math.sin(t*6)*.08;
 ti++;const p=trail[ti%trail.length];p.position.set((Math.random()-.5)*.1,y-.05,.4);trail.forEach(q=>{q.position.z+=spd*dt*(st==='play'?1:.2);q.material.opacity=Math.max(0,.6-q.position.z*.12)});
 C.position.set(4.6,y*.6+2.6,5.6);C.lookAt(0,y*.7+1,-6);
});
