S.background=new THREE.Color(0x3a2a1a);lights(1.1);
const tbl=new THREE.Mesh(new THREE.BoxGeometry(26,.4,16),mat(0x8a5a3c));tbl.position.y=-.25;S.add(tbl);
function paint(seed){const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d');let s=seed;const r=()=>{s=(s*9301+49297)%233280;return s/233280};
 const sky=[['#ff9a8b','#ffd29a'],['#6ec6ff','#d6f0ff'],['#2b1d5c','#ff6fa8'],['#ffb347','#ffe29a']][seed%4];const g=x.createLinearGradient(0,0,0,300);g.addColorStop(0,sky[0]);g.addColorStop(1,sky[1]);x.fillStyle=g;x.fillRect(0,0,512,512);
 x.fillStyle='#fff3b0';x.beginPath();x.arc(120+r()*270,90+r()*60,40,0,7);x.fill();
 [['#5a4a8a',230],['#3f6f8f',270],['#2e7d4f',320]].forEach(([c,h])=>{x.fillStyle=c;x.beginPath();x.moveTo(0,512);for(let i=0;i<=8;i++)x.lineTo(i*64,h-r()*120);x.lineTo(512,512);x.fill()});
 x.fillStyle='#3a8fd9';x.fillRect(0,380,512,132);x.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<14;i++)x.fillRect(r()*480,390+r()*110,30+r()*40,3);
 for(let i=0;i<7;i++){const tx=r()*500,ty=330+r()*40;x.fillStyle='#5a3a1a';x.fillRect(tx-3,ty,6,24);x.fillStyle='#1f8a4c';x.beginPath();x.moveTo(tx-16,ty+6);x.lineTo(tx,ty-34);x.lineTo(tx+16,ty+6);x.fill()}
 x.fillStyle='#ff5a5f';x.fillRect(300+r()*100,395,40,14);return new THREE.CanvasTexture(cv)}
let pieces=[],frame=null,guide=null,st='menu',lvl=0,N=3,drag=null,placed=0,time=0,moves=0;
const BW=8,ORG=new THREE.Vector3(-5.5,0,0);
function build(){pieces.forEach(p=>S.remove(p.m));if(frame)S.remove(frame);if(guide)S.remove(guide);pieces=[];placed=0;moves=0;N=Math.min(6,3+lvl);const tex=paint(lvl*7+3+Math.floor(Math.random()*100));const cs=BW/N;
 frame=new THREE.Mesh(new THREE.BoxGeometry(BW+.5,.15,BW+.5),mat(0x5a3a22));frame.position.set(ORG.x,-.02,ORG.z);S.add(frame);guide=new THREE.Mesh(new THREE.PlaneGeometry(BW,BW),new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:.15}));guide.rotation.x=-Math.PI/2;guide.position.set(ORG.x,.07,ORG.z);S.add(guide);
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){const t=tex.clone();t.needsUpdate=true;t.repeat.set(1/N,1/N);t.offset.set(c/N,1-(r+1)/N);const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(cs*.98,.18,cs*.98),mat(0xe8dcc0));const top=new THREE.Mesh(new THREE.PlaneGeometry(cs*.96,cs*.96),new THREE.MeshBasicMaterial({map:t}));top.rotation.x=-Math.PI/2;top.position.y=.1;g.add(b,top);
  const home=new THREE.Vector3(ORG.x-BW/2+cs*(c+.5),.1,ORG.z-BW/2+cs*(r+.5));g.position.set(2+Math.random()*9,.1+Math.random()*.1,-6.5+Math.random()*13);g.rotation.y=(Math.random()-.5)*.6;S.add(g);pieces.push({m:g,home:home,done:false})}
 time=0;hudT()}
function hudT(){hud.textContent='Pieces '+placed+'/'+(N*N)+'   ·   '+Math.floor(time)+'s   ·   Puzzle '+(lvl+1)}
addEventListener('pointerdown',()=>{if(st!=='play'||!ok())return;const h=pick3(pieces.filter(p=>!p.done).map(p=>p.m));if(!h)return;drag=pieces.find(p=>p.m===h.o);drag.m.position.y=.6;beep(600,.03,'triangle',.04)});
addEventListener('pointermove',()=>{if(!drag)return;const g=groundPt(.6);if(g){drag.m.position.x=g.x;drag.m.position.z=g.z}drag.m.rotation.y*=.85});
addEventListener('pointerup',()=>{if(!drag)return;const p=drag;drag=null;moves++;if(p.m.position.distanceTo(p.home)<BW/N*.45){p.m.position.copy(p.home);p.m.rotation.y=0;p.done=true;placed++;beep(900,.08,'triangle',.08);if(placed===N*N){lvl++;const sc=lvl*100+Math.max(0,Math.round(200-time));MIV.score(sc);beep(1046,.3,'triangle');setTimeout(()=>{st='won';show('Picture complete!',Math.floor(time)+' s · tap for a bigger puzzle');begin(()=>{st='play';build()})},500)}}else{p.m.position.y=.1;beep(300,.03,'sine',.03)}hudT()});
function start(){lvl=0;st='play';build();MIV.start()}
build();show('Jigsaw 3D','Drag each piece onto the board on the left. The faint picture shows where things go, and a piece snaps in when it is close to its spot. Every finished picture adds a row and a column.');begin(start);
loop(dt=>{if(st==='play'){time+=dt;if(Math.floor(time)!==Math.floor(time-dt))hudT()}const asp=C.aspect,d=asp<1.2?20/asp:15;C.position.set(0,d,d*.35);C.lookAt(0,0,.4)});