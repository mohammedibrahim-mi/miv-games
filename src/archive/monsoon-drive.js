S.background=new THREE.Color(0x8a98a8);S.fog=new THREE.Fog(0x8a98a8,8,60);lights(.75);
function cx(z){return 6*Math.sin(z*.012)+3*Math.sin(z*.031+1)}function cy(z){return 4*Math.sin(z*.008)+1.5*Math.sin(z*.02)}
const SEG=2,N=140;const roadG=new THREE.PlaneGeometry(9,SEG*N,1,N);const roadM=new THREE.Mesh(roadG,mat(0x3a3e46,{roughness:.25,metalness:.2,side:THREE.DoubleSide}));S.add(roadM);
const sideG=new THREE.PlaneGeometry(60,SEG*N,6,N);const side=new THREE.Mesh(sideG,mat(0x3f7a3a,{side:THREE.DoubleSide}));S.add(side);
function upd(geo,z0,w,dy){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const lx=geo.userData.lx[i],lz=geo.userData.lz[i];const z=z0+lz-4;p.setXYZ(i,cx(z)+lx,cy(z)+dy+(Math.abs(lx)>6?(Math.abs(lx)-6)*.35:0),-lz)}p.needsUpdate=true;geo.computeVertexNormals()}
[roadG,sideG].forEach(g=>{const p=g.attributes.position;g.userData.lx=[];g.userData.lz=[];for(let i=0;i<p.count;i++){g.userData.lx.push(p.getX(i));g.userData.lz.push(p.getY(i)+SEG*N/2-4)}});
const posts=[];for(let i=0;i<40;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(.15,.8,.15),mat(i%2?0xffffff:0xff3b30));S.add(p);posts.push(p)}
const trees=[];for(let i=0;i<30;i++){const t=new THREE.Mesh(new THREE.ConeGeometry(1.4,5,7),mat(0x24502a));S.add(t);trees.push({m:t,side:i%2?1:-1,off:9+Math.random()*12,z:i*9})}
const car=new THREE.Group();const cb=new THREE.Mesh(new THREE.BoxGeometry(1.8,.6,3.6),mat(0xffd23f,{roughness:.3}));cb.position.y=.6;const ct=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,1.7),mat(0x1a2238));ct.position.set(0,1.1,.2);car.add(cb,ct);S.add(car);
const rain=new THREE.Group();const rm=new THREE.MeshBasicMaterial({color:0xdfeaff,transparent:true,opacity:.55});for(let i=0;i<300;i++){const d=new THREE.Mesh(new THREE.BoxGeometry(.025,.6,.025),rm);d.position.set((Math.random()-.5)*24,Math.random()*12,-Math.random()*30);rain.add(d)}S.add(rain);
const wiper=document.createElement('div');wiper.style.cssText='position:fixed;left:50%;bottom:-10vh;width:4px;height:70vh;background:#111;transform-origin:50% 100%;z-index:2;pointer-events:none;opacity:.8';document.body.appendChild(wiper);
const drops=document.createElement('canvas');drops.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';document.body.appendChild(drops);const dx=drops.getContext('2d');let dropL=[];
let st='menu',z=0,x=0,spd=0,yaw=0,slide=0,puddles=[],nextP=40,cps=0,time=0,dist=0,fogT=0,fogK=0,wipeT=0,offT=0;
function mkP(zz){const m=new THREE.Mesh(new THREE.CircleGeometry(1.4+Math.random(),18),new THREE.MeshStandardMaterial({color:0x7a8ea8,roughness:0,metalness:.6,transparent:true,opacity:.85}));m.rotation.x=-Math.PI/2;m.scale.x=1.4;S.add(m);puddles.push({m:m,z:zz,lx:(Math.random()-.5)*6})}
function reset(){puddles.forEach(p=>S.remove(p.m));puddles=[];z=0;x=0;spd=8;yaw=0;slide=0;nextP=40;cps=0;time=60;dist=0;fogK=0;offT=0}
const ped=mkPedals();
function start(){reset();st='play';MIV.start()}
reset();show('Monsoon Drive','Drive a winding mountain road in heavy monsoon rain. Steer with left/right (or drag), gas with up/GAS and brake with down/BRAKE. Puddles make you aquaplane and slide wide, so brake before them, not in them. Fog banks roll in and hide the bends: follow the red and white posts. Every 500 m is a checkpoint worth +15 s.');begin(start);
loop((dt,t)=>{if(st==='play'){time-=dt;const gas=keys.ArrowUp||keys.KeyW||ped.G?1:0,brk=keys.ArrowDown||keys.KeyS||ped.B?1:0;let s=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(P.down&&!ped.G&&!ped.B)s=Math.max(-1,Math.min(1,(P.sx-P.ox)/60));
  spd+=(gas*9-brk*14-spd*.12)*dt;spd=Math.max(0,Math.min(30,spd));
  const onP=puddles.some(p=>Math.abs(p.z-z)<1.6&&Math.abs(p.lx-x)<2);if(onP&&spd>12){slide=Math.min(1,slide+dt*3);if(Math.random()<.1)beep(120,.05,'sawtooth',.03)}else slide=Math.max(0,slide-dt*1.5);
  const grip=1-slide*.8;const curve=(cx(z+3)-cx(z))/3;x+=(s*grip*6-curve*spd*(.2+slide*.6))*dt*(spd/14+.3)*1.2;yaw+=((s*grip*.35)-yaw)*dt*4;
  if(Math.abs(x)>4.5){spd*=1-dt*3;offT+=dt;shake=.05;if(offT>1.4){st='over';MIV.over(Math.floor(dist));show(Math.floor(dist)+' m','You slid off the road · tap to drive again');begin(start)}}else offT=0;
  z+=spd*dt;dist+=spd*dt;if(Math.floor(dist/500)>cps){cps++;time+=15;say('Checkpoint! +15 s','#3dff8a',900);beep(880,.2,'triangle')}
  while(nextP<z+120){mkP(nextP);nextP+=12+Math.random()*25}puddles=puddles.filter(p=>{if(p.z<z-10){S.remove(p.m);return false}return true});
  fogT+=dt;fogK=Math.max(0,Math.sin(fogT*.18))**3;S.fog.near=6;S.fog.far=60-fogK*44;
  if(time<=0){st='over';MIV.over(Math.floor(dist));show(Math.floor(dist)+' m','Out of time after '+cps+' checkpoints · tap to drive again');begin(start)}
  MIV.score(Math.floor(dist));hud.textContent=Math.floor(dist)+' m   ·   '+Math.round(spd*3.6)+' km/h   ·   '+Math.ceil(time)+' s'+(slide>.3?'   ·   AQUAPLANING!':'')+(fogK>.5?'   ·   Fog':'')}
 upd(roadG,z,0,.02);upd(sideG,z,0,0);posts.forEach((p,i)=>{const zz=Math.floor(z/6)*6+i*3-12;const sd=i%2?1:-1;p.position.set(cx(zz)+sd*4.8,cy(zz)+.4,-(zz-z)-4)});
 trees.forEach(tr=>{if(tr.z<z-10)tr.z+=270;tr.m.position.set(cx(tr.z)+tr.side*tr.off,cy(tr.z)+2.5+tr.off*.35-2,-(tr.z-z)-4)});
 puddles.forEach(p=>p.m.position.set(cx(p.z)+p.lx,cy(p.z)+.04,-(p.z-z)-4));
 const ry=cy(z+4);car.position.set(cx(z+4)+x,ry,-8);car.rotation.y=-yaw-slide*Math.sin(t*6)*.25;C.position.set(car.position.x*.8+cx(z)*.2,ry+2.4,-2.2);C.lookAt(cx(z+16)+x*.5,cy(z+16)+.6,-20);
 rain.position.set(C.position.x,C.position.y-4,C.position.z);rain.children.forEach(d=>{d.position.y-=dt*25;if(d.position.y<0)d.position.y=12});
 wipeT+=dt*2.2;wiper.style.transform='translateX(-50%) rotate('+(Math.sin(wipeT)*70)+'deg)';
 drops.width=innerWidth;drops.height=innerHeight;if(Math.random()<.5)dropL.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:2+Math.random()*5});const wa=Math.sin(wipeT)*70*Math.PI/180;dropL=dropL.filter(d=>{const ax=Math.atan2(d.x-innerWidth/2,innerHeight*1.1-d.y);return Math.abs(ax-wa)>.08}).slice(-120);dx.fillStyle='rgba(220,235,255,.35)';dropL.forEach(d=>{dx.beginPath();dx.arc(d.x,d.y,d.r,0,7);dx.fill()})});
