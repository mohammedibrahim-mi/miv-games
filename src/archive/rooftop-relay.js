S.background=new THREE.Color(0xffc9a0);S.fog=new THREE.Fog(0xffc9a0,30,100);lights(1);
const RX=[-2.6,2.6];let roofs=[[],[]],nextX=[0,0],st='menu',act=0,dist=0,spd=9,run=[{y:0,vy:0,x:0},{y:0,vy:0,x:0}],baton=0,passT=0,score=0,coins=[];
const runners=[mkPerson(0xff3b30,0,1),mkPerson(0x2f7bff,0,1)];runners.forEach(r=>r.scale.setScalar(.85));
const bat=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.6,8),mat(0xffd23f,{emissive:0x553300}));S.add(bat);
const city=[];for(let i=0;i<40;i++){const h=10+Math.random()*25;const b=new THREE.Mesh(new THREE.BoxGeometry(6,h,6),mat([0xc97b84,0x8a7fc0,0x7fb0c0][i%3]));b.position.set((i%2?-1:1)*(14+Math.random()*10),h/2-14,-i*8);S.add(b);city.push(b)}
function roof(l,z0,len){const h=-.5+(Math.random()-.5)*1.2;const m=new THREE.Mesh(new THREE.BoxGeometry(3.6,12,len),mat(l?0x6a7fb0:0xb06a6a));m.position.set(RX[l],h-6,z0-len/2);S.add(m);const top=new THREE.Mesh(new THREE.BoxGeometry(3.7,.1,len),mat(0xdddddd));top.position.set(RX[l],h+.02,z0-len/2);S.add(top);roofs[l].push({z0:z0,z1:z0-len,y:h,m:m,t:top});
 if(Math.random()<.5){const c=new THREE.Mesh(new THREE.TorusGeometry(.25,.08,8,14),mat(0xffd23f,{emissive:0x443300}));c.position.set(RX[l],h+1,z0-len/2);S.add(c);coins.push({m:c,l:l})}}
function gen(l){while(nextX[l]>-120){const len=6+Math.random()*12;roof(l,nextX[l],len);nextX[l]-=len+1.8+Math.random()*2.6+Math.min(2,dist*.003)}}
function reset(){[0,1].forEach(l=>{roofs[l].forEach(r=>{S.remove(r.m);S.remove(r.t)});roofs[l]=[];nextX[l]=6;roof(l,6,16);nextX[l]=-10;gen(l)});coins.forEach(c=>S.remove(c.m));coins=[];dist=0;spd=9;act=0;baton=0;score=0;run.forEach((r,i)=>{r.y=roofs[i][0].y;r.vy=0})}
function groundY(l){const r=roofs[l].find(r=>r.z0>=0&&r.z1<=0);return r?r.y:null}
function jump(){if(st!=='play')return;const r=run[act];if(groundY(act)!==null&&Math.abs(r.y-groundY(act))<.05){r.vy=7.5;beep(600,.05,'triangle',.05)}}
function pass(){if(st!=='play'||passT>0)return;act=1-act;passT=.45;beep(900,.08,'square',.05);say('Baton pass!','#ffd23f',400);score+=5}
addEventListener('keydown',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code))jump();if(['ArrowLeft','ArrowRight','KeyA','KeyD','Tab'].includes(e.code)){e.preventDefault();pass()}});
let sx=0;addEventListener('pointerdown',e=>{sx=e.clientX});addEventListener('pointerup',e=>{if(st!=='play'||!ok())return;if(Math.abs(e.clientX-sx)>30)pass();else jump()});
function start(){reset();st='play';MIV.start()}
reset();show('Rooftop Relay','Two runners race across two rows of rooftops, but only the one holding the golden baton is running (and jumping). The other jogs safely along. Tap or Space to jump the gaps; swipe or press left/right to throw the baton across when the other row looks easier. If the baton carrier falls, the relay is over.');begin(start);
loop((dt,t)=>{if(st==='play'){spd=Math.min(20,spd+dt*.15);const dz=spd*dt;dist+=dz;passT-=dt;
  [0,1].forEach(l=>{roofs[l].forEach(r=>{r.z0+=dz;r.z1+=dz;r.m.position.z+=dz;r.t.position.z+=dz});roofs[l]=roofs[l].filter(r=>{if(r.z1>15){S.remove(r.m);S.remove(r.t);return false}return true});nextX[l]+=dz;gen(l)});
  coins.forEach(c=>c.m.position.z+=dz);city.forEach(b=>{b.position.z+=dz*.5;if(b.position.z>20)b.position.z-=320});
  run.forEach((r,i)=>{const gy=groundY(i);if(i!==act){r.vy=0;r.y+=((gy!==null?gy:r.y)-r.y)*.3;return}r.vy-=22*dt;r.y+=r.vy*dt;if(gy!==null&&r.y<=gy&&r.y>gy-.6){r.y=gy;r.vy=0}});
  if(run[act].y<-4){st='over';beep(140,.5,'sawtooth',.1);const sc=Math.floor(dist)+score;MIV.over(sc);show(sc+' points','The baton carrier fell after '+Math.floor(dist)+' m · tap to run again');begin(start)}
  coins=coins.filter(c=>{if(c.l===act&&Math.abs(c.m.position.z)<.7&&Math.abs(c.m.position.y-run[act].y-1)<1.2){S.remove(c.m);score+=10;beep(1200,.05,'triangle',.05);return false}if(c.m.position.z>12){S.remove(c.m);return false}c.m.rotation.y+=dt*3;return true});
  MIV.score(Math.floor(dist)+score);hud.textContent=Math.floor(dist)+' m   ·   Bonus '+score+'   ·   Baton: '+(act?'blue':'red')+' runner'}
 runners.forEach((m,i)=>{m.position.set(RX[i],run[i].y,0);m.rotation.x=Math.sin(t*(i===act?14:7))*.1});const hp=runners[act].position;const k=Math.max(0,passT/.45);bat.position.set(RX[act]+(RX[1-act]-RX[act])*k,(run[act].y+1.3)+Math.sin(k*Math.PI)*1.5,0);bat.rotation.z+=dt*10;
 C.position.set(0,4.5,8);C.lookAt(0,0,-8)});
