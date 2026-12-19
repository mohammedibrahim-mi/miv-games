S.background=new THREE.Color(0xffd6ec);S.fog=new THREE.Fog(0xffd6ec,25,80);lights(1.1);
const LX=[-2,0,2];const CC=[0xff5a8a,0xffd23f,0x35e0ff,0x3dd68c,0xb46cff];
let tiles=[],items=[],st='menu',lane=1,px=0,py=0,vy=0,dist=0,spd=9,candy=6,nextZ=0,gapAhead=null,bridging=false,run=0,score=0;
const tileG=new THREE.BoxGeometry(6.4,.6,4),tileM=[mat(0xfff0f6),mat(0xffe0ec)];
function addTile(z){const t=new THREE.Mesh(tileG,tileM[tiles.length%2]);t.position.set(0,-.3,z);S.add(t);tiles.push({m:t,z:z,gap:false,bridge:false})}
function addGap(z,len){for(let i=0;i<len;i++){const g={m:null,z:z-i*4,gap:true,bridge:false};tiles.push(g)}}
function gen(){while(nextZ>-110){if(tiles.length>8&&Math.random()<.18){const len=1+Math.floor(Math.random()*Math.min(3,1+dist/300));addGap(nextZ,len);nextZ-=len*4}else{addTile(nextZ);
  if(Math.random()<.55){const l=Math.floor(Math.random()*3);for(let k=0;k<3;k++){const c=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),mat(CC[Math.floor(Math.random()*5)],{roughness:.2}));c.position.set(LX[l],.8,nextZ-k*1.2);S.add(c);items.push({m:c,type:'candy'})}}
  if(tiles.length>6&&Math.random()<.35){const l=Math.floor(Math.random()*3);const g=new THREE.Group();const st2=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,1.6,6),mat(0xffffff));st2.position.y=.8;const top=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.15,20),mat(CC[Math.floor(Math.random()*5)]));top.rotation.x=Math.PI/2;top.position.y=1.6;g.add(st2,top);g.position.set(LX[l],0,nextZ-2);S.add(g);items.push({m:g,type:'pop',lane:l})}nextZ-=4}}}
const me=new THREE.Group();const bd=new THREE.Mesh(new THREE.SphereGeometry(.5,14,10),mat(0xff5a8a));bd.position.y=.8;const e1=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),mat(0x141a3a));e1.position.set(-.18,.95,-.42);const e2=e1.clone();e2.position.x=.18;me.add(bd,e1,e2);S.add(me);
function reset(){tiles.forEach(t=>t.m&&S.remove(t.m));items.forEach(i=>S.remove(i.m));tiles=[];items=[];nextZ=4;lane=1;px=0;py=0;vy=0;dist=0;spd=9;candy=6;score=0;gen()}
function act(a){if(st!=='play'||!ok())return;if(a==='l'&&lane>0)lane--;if(a==='r'&&lane<2)lane++;if(a==='u'&&py<.01){vy=8;beep(700,.06,'triangle',.05)}}
addEventListener('keydown',e=>{if(e.code==='ArrowLeft'||e.code==='KeyA')act('l');if(e.code==='ArrowRight'||e.code==='KeyD')act('r');if(e.code==='ArrowUp'||e.code==='KeyW')act('u');if(e.code==='Space'||e.code==='ArrowDown'||e.code==='KeyS')bridging=true});
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowDown'||e.code==='KeyS')bridging=false});
addEventListener('pointerup',()=>{bridging=false;const dx=P.sx-P.ox,dy=P.sy-P.oy;if(Math.abs(dx)>25&&Math.abs(dx)>Math.abs(dy))act(dx<0?'l':'r');else if(dy<-25)act('u')});addEventListener('pointerdown',()=>{if(P.y<-.3)bridging=true});
function start(){reset();st='play';MIV.start()}
reset();show('Candy Run','Collect candy to build bridges. When a gap opens ahead, HOLD Space/Down (or hold the bottom of the screen) to lay candy blocks across it: each block costs 2 candies. Run out mid-gap and you fall. Swipe or arrows to change lanes, Up to jump the lollipops.');begin(start);
C.position.set(0,4.2,6.5);
loop((dt,t)=>{if(st==='play'){spd=Math.min(18,9+dist*.008);const dz=spd*dt;dist+=dz;run+=dz;nextZ+=dz;tiles.forEach(tl=>{tl.z+=dz;if(tl.m)tl.m.position.z=tl.z});items.forEach(i=>i.m.position.z+=dz);gen();
  for(const tl of tiles){if(tl.gap&&!tl.bridge&&tl.z<-1&&tl.z>-5&&bridging&&candy>=2){tl.bridge=true;candy-=2;const b=new THREE.Mesh(tileG,mat(CC[Math.floor(Math.random()*5)]));b.position.set(0,-.3,tl.z);b.scale.y=.6;S.add(b);tl.m=b;beep(500+candy*20,.05,'triangle',.06)}}
  const under=tiles.find(tl=>Math.abs(tl.z)<2);if(under&&under.gap&&!under.bridge&&py<.05){st='fall'}
  vy-=24*dt;py=Math.max(st==='fall'?-99:0,py+vy*dt);if(py===0)vy=0;
  for(const i of items){if(i.dead)continue;const dz2=i.m.position.z;if(Math.abs(dz2)<.7&&Math.abs(i.m.position.x-px)<.8){if(i.type==='candy'){i.dead=1;S.remove(i.m);candy++;score+=5;beep(1200,.04,'triangle',.05)}else if(py<1.2){st='over';shake=.4;beep(100,.5,'sawtooth',.1);const sc=Math.floor(dist)+score;MIV.over(sc);show(sc+' points','Bonked by a lollipop · tap to run again');begin(start);break}}}
  items=items.filter(i=>{if(i.dead)return false;if(i.m.position.z>8){S.remove(i.m);return false}return true});tiles=tiles.filter(tl=>{if(tl.z>10){if(tl.m)S.remove(tl.m);return false}return true});
  const sc=Math.floor(dist)+score;hud.textContent=sc+'   ·   Candy '+candy+(tiles.some(tl=>tl.gap&&!tl.bridge&&tl.z<0&&tl.z>-14)?'   ·   GAP AHEAD: hold to bridge':'');MIV.score(sc)}
 if(st==='fall'){vy-=24*dt;py+=vy*dt;if(py<-6){st='over';const sc=Math.floor(dist)+score;MIV.over(sc);show(sc+' points','Fell through a gap · tap to run again');begin(start)}}
 px+=(LX[lane]-px)*Math.min(1,dt*12);me.position.set(px,py+Math.abs(Math.sin(run*.8))*.15,0);bd.scale.set(1,1-Math.abs(Math.sin(run*.8))*.1,1);C.position.x+=(px*.4-C.position.x)*.1;C.lookAt(px*.3,.6,-10)});