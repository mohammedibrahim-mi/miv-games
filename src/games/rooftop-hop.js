S.background=new THREE.Color(0x9fd0ff);S.fog=new THREE.Fog(0x9fd0ff,25,70);lights(1.05);
const sea=new THREE.Mesh(new THREE.BoxGeometry(80,60,40),new THREE.MeshPhysicalMaterial({color:0x2f8fd0,transparent:true,opacity:.8,roughness:.15}));S.add(sea);
let plats=[],st='menu',px=0,py=0,vx=0,vy=0,on=null,charge=0,charging=false,tide=-6,best=0,coins=0,cam=0,facing=1;
const pl=mkPerson(0xff5a5f);pl.scale.setScalar(.7);const arrow=new THREE.Mesh(new THREE.ConeGeometry(.15,.5,6),new THREE.MeshBasicMaterial({color:0xffd23f}));S.add(arrow);
function roof(x,y,w,move){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(w,8,3),mat([0xe07a5f,0x81b29a,0xf2cc8f,0x3d405b][Math.floor(Math.random()*4)]));b.position.y=-4;const t=new THREE.Mesh(new THREE.BoxGeometry(w+.2,.25,3.2),mat(0x5a3a2a));t.position.y=.1;g.add(b,t);if(Math.random()<.3){const tank=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.9,10),mat(0x2a6aa0));tank.position.set(w/2-.6,.6,-.8);g.add(tank)}g.position.set(x,y,0);S.add(g);const p={g:g,x:x,y:y,w:w,move:move,ph:Math.random()*6};plats.push(p);
 if(Math.random()<.4){const c=new THREE.Mesh(new THREE.TorusGeometry(.25,.08,8,14),mat(0xffd23f,{emissive:0x443300}));c.position.set(0,1,0);g.add(c);p.coin=c}return p}
function gen(){let last=plats[plats.length-1];while(last.y<py+30){const dir=last.x>6?-1:last.x<-6?1:(Math.random()<.5?-1:1);const nx=last.x+dir*(2.5+Math.random()*3.5);const ny=last.y+1+Math.random()*2.2;last=roof(nx,ny,2+Math.random()*2.5,Math.random()<Math.min(.4,best*.004)?1.5+Math.random():0)}}
function reset(){plats.forEach(p=>S.remove(p.g));plats=[];const b=roof(0,0,6,0);px=0;py=0;vx=vy=0;on=b;tide=-6;best=0;coins=0;cam=0;charge=0;charging=false;gen()}
function release(){if(!charging||st!=='play')return;charging=false;if(!on)return;const pw=.35+charge*.65;vx=facing*pw*9;vy=pw*11.5;on=null;charge=0;beep(500+pw*300,.08,'triangle',.06)}
addEventListener('pointerdown',e=>{if(st==='play'&&ok()&&on){charging=true;facing=e.clientX>innerWidth/2?1:-1}});addEventListener('pointerup',release);
addEventListener('keydown',e=>{if(st!=='play'||!on)return;if(e.code==='ArrowLeft'||e.code==='KeyA'){facing=-1;charging=true}if(e.code==='ArrowRight'||e.code==='KeyD'){facing=1;charging=true}});addEventListener('keyup',e=>{if(['ArrowLeft','KeyA','ArrowRight','KeyD'].includes(e.code))release()});
function start(){reset();st='play';MIV.start()}
reset();show('Rooftop Hop','Climb a tower of rooftops while the tide rises below. Press and hold on the left or right half of the screen (or hold Left/Right) to charge a jump in that direction, release to leap. A longer hold jumps further and higher. Some roofs slide back and forth. Grab coins, and don\'t let the water catch you!');begin(start);
loop((dt,t)=>{plats.forEach(p=>{if(p.move){const nx=p.x+Math.sin(t*p.move+p.ph)*2.2;p.dx=nx-p.g.position.x;p.g.position.x=nx}else p.dx=0;if(p.coin)p.coin.rotation.y+=dt*3});
 if(st==='play'){if(charging)charge=Math.min(1,charge+dt*1.3);tide+=dt*(.45+best*.006);
  if(on){px+=on.dx;py=on.y}else{vy-=20*dt;px+=vx*dt;py+=vy*dt;if(vy<0)for(const p of plats){const x0=p.g.position.x;if(Math.abs(px-x0)<p.w/2+.15&&py<=p.y+.2&&py>p.y-.6){on=p;py=p.y;vx=vy=0;beep(300,.04,'sine',.04);if(p.coin){p.g.remove(p.coin);p.coin=null;coins++;beep(1200,.06,'triangle',.05)}break}}}
  best=Math.max(best,py);gen();plats=plats.filter(p=>{if(p.y<tide-15){S.remove(p.g);return false}return true});
  if(py<tide+.2){st='over';beep(140,.5,'sawtooth',.1);const sc=Math.floor(best*10)+coins*25;MIV.over(sc);show(sc+' points','Caught by the tide at '+Math.floor(best)+' m · tap to climb again');begin(start)}
  const sc=Math.floor(best*10)+coins*25;MIV.score(sc);hud.textContent='Height '+Math.floor(best)+' m   ·   Coins '+coins+'   ·   Water '+Math.max(0,py-tide).toFixed(1)+' m below'}
 sea.position.set(px,tide-30,0);pl.position.set(px,py,0);pl.rotation.y=facing>0?Math.PI/2:-Math.PI/2;pl.scale.y=.7*(1-charge*.25);arrow.visible=charging;arrow.position.set(px+facing*(.6+charge),py+1.4+charge*.8,0);arrow.rotation.z=-facing*(.7);arrow.scale.setScalar(.6+charge);
 cam+=(py+3-cam)*Math.min(1,dt*2.5);C.position.set(px*.7,cam+3,19);C.lookAt(px*.7,cam,0)});
