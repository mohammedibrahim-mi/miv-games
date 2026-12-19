// Bubble Pop — aim and shoot bubbles; match three or more to pop, cut loose hanging clusters for bonus. The ceiling drops after misses.
S.background=new THREE.Color(0xeef3ff);
S.add(new THREE.HemisphereLight(0xffffff,0xcfc4ff,1.05));const key=new THREE.DirectionalLight(0xffffff,.65);key.position.set(2,6,10);S.add(key);
const RB=.4,COLS=10,DY=RB*Math.sqrt(3),WW=COLS*2*RB,TOPY=6.2,LIMIT=-2.6,SY=-3.6;
const PAL=[0xff4f6d,0x3d7bff,0x2fc77a,0xffc93d,0x9b6bff,0xff8a3d];
const frame=new THREE.Group();S.add(frame);
const wallM=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.55,roughness:.2});
[-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.BoxGeometry(.2,11.2,.8),wallM);w.position.set(s*(WW/2+.1),1.1,0);frame.add(w)});
const backP=new THREE.Mesh(new THREE.PlaneGeometry(WW,11.2),new THREE.MeshBasicMaterial({color:0xf8f6ff}));backP.position.set(0,1.1,-.5);frame.add(backP);
const lim=new THREE.Mesh(new THREE.PlaneGeometry(WW,.05),new THREE.MeshBasicMaterial({color:0xff4f6d,transparent:true,opacity:.45}));lim.position.set(0,LIMIT,.05);frame.add(lim);
const ceil=new THREE.Mesh(new THREE.BoxGeometry(WW+.4,.5,.8),new THREE.MeshStandardMaterial({color:0xb7a6ff,roughness:.5}));S.add(ceil);
const bG=new THREE.SphereGeometry(RB*.96,22,16);
const mats=PAL.map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.25,metalness:.05}));
const bombM=new THREE.MeshStandardMaterial({color:0x2a2440,roughness:.35}),rainM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.2,emissive:0xffb3e6,emissiveIntensity:.25});
function bub(col){const m=new THREE.Mesh(bG,col==='bomb'?bombM:col==='rain'?rainM:mats[col]);if(col==='bomb'){const f=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.25,6),mat(0xffd23f));f.position.y=RB*.95;m.add(f)}
 if(col==='rain'){[0,1,2].forEach(i=>{const r=new THREE.Mesh(new THREE.TorusGeometry(RB*.62,.05,6,24),new THREE.MeshBasicMaterial({color:PAL[i*2]}));r.rotation.y=i*1.05;m.add(r)})}
 const hl=new THREE.Mesh(new THREE.SphereGeometry(RB*.22,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));hl.position.set(-RB*.35,RB*.4,RB*.6);m.add(hl);S.add(m);return m}
let grid={},gy=0,st='menu',level=1,score=0,ncol=4,shot=null,cur=null,nxt=null,curC=0,nxtC=0,ang=Math.PI/2,miss=0,drops=[],combo=0,popsTot=0,special=0,shotsLeftDrop=6;
const cellK=(r,c)=>r*16+c;
function nCols(r){return r%2?COLS-1:COLS}
function cellPos(r,c){return new THREE.Vector3(-WW/2+RB+c*2*RB+(r%2?RB:0),TOPY-RB-r*DY+gy,0)}
function colorsLeft(){const s=new Set();for(const k in grid){const g=grid[k];if(typeof g.c==='number')s.add(g.c)}return[...s]}
function rndCol(){const l=colorsLeft();if(!l.length)return Math.floor(Math.random()*ncol);return l[Math.floor(Math.random()*l.length)]}
function place(r,c,col){const m=bub(col);m.position.copy(cellPos(r,c));grid[cellK(r,c)]={r:r,cc:c,c:col,m:m};return grid[cellK(r,c)]}
function nbrs(r,c){const o=r%2?[[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]]:[[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]];return o.map(d=>[r+d[0],c+d[1]]).filter(p=>p[0]>=0&&p[1]>=0&&p[1]<nCols(p[0]))}
function build(){for(const k in grid)S.remove(grid[k].m);grid={};gy=0;ncol=Math.min(6,4+Math.floor(level/2));const rows=Math.min(9,4+level);
 for(let r=0;r<rows;r++)for(let c=0;c<nCols(r);c++){let col=Math.floor(Math.random()*ncol);if(c>0&&Math.random()<.28&&grid[cellK(r,c-1)])col=grid[cellK(r,c-1)].c;place(r,c,col)}
 shotsLeftDrop=Math.max(3,6-Math.floor(level/2));miss=0}
function newShots(first){if(cur)S.remove(cur);if(nxt)S.remove(nxt);if(first){curC=rndCol();nxtC=rndCol()}else{curC=nxtC;nxtC=special>=12?(special=0,Math.random()<.5?'bomb':'rain'):rndCol()}
 cur=bub(curC);cur.position.set(0,SY,0);nxt=bub(nxtC);nxt.scale.setScalar(.7);nxt.position.set(-1.6,SY-.5,0)}
function swap(){if(st!=='play'||shot)return;[curC,nxtC]=[nxtC,curC];S.remove(cur);S.remove(nxt);cur=bub(curC);cur.position.set(0,SY,0);nxt=bub(nxtC);nxt.scale.setScalar(.7);nxt.position.set(-1.6,SY-.5,0);beep(500,.05,'sine',.05)}
// aim guide
const dots=[];for(let i=0;i<22;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),new THREE.MeshBasicMaterial({color:0x8a5cff,transparent:true,opacity:.55}));S.add(d);dots.push(d)}
const launcher=new THREE.Group();const lb=new THREE.Mesh(new THREE.CylinderGeometry(.6,.75,.4,20),mat(0xb7a6ff));lb.rotation.x=Math.PI/2;launcher.add(lb);const barrel=new THREE.Mesh(new THREE.BoxGeometry(.22,1,.22),mat(0x8a5cff));barrel.position.y=.5;launcher.add(barrel);launcher.position.set(0,SY,-.3);S.add(launcher);
function guide(){let p=new THREE.Vector3(0,SY,0),v=new THREE.Vector3(Math.cos(ang),Math.sin(ang),0);let k=0;for(let i=0;i<220&&k<dots.length;i++){p.addScaledVector(v,.12);if(p.x<-WW/2+RB){p.x=-WW/2+RB;v.x*=-1}if(p.x>WW/2-RB){p.x=WW/2-RB;v.x*=-1}if(hit(p)||p.y>TOPY+gy-RB)break;if(i%9===0){dots[k].position.copy(p);dots[k].visible=true;k++}}for(;k<dots.length;k++)dots[k].visible=false}
function hit(p){for(const k in grid){const g=grid[k];if(g.m.position.distanceToSquared(p)<(2*RB*.88)**2)return g}return null}
function snap(p){let best=null,bd=1e9;const rMax=Math.ceil((TOPY+gy-LIMIT)/DY)+2;for(let r=0;r<rMax;r++)for(let c=0;c<nCols(r);c++){if(grid[cellK(r,c)])continue;const q=cellPos(r,c);const d=q.distanceToSquared(p);
  if(d<bd&&(r===0||nbrs(r,c).some(n=>grid[cellK(n[0],n[1])]))){bd=d;best=[r,c]}}return best}
function flood(r,c,col){const seen=new Set([cellK(r,c)]),out=[grid[cellK(r,c)]],q=[[r,c]];while(q.length){const[a,b]=q.pop();nbrs(a,b).forEach(n=>{const k=cellK(n[0],n[1]);const g=grid[k];if(g&&!seen.has(k)&&(g.c===col||col==='rain'||g.c==='rain')){seen.add(k);out.push(g);q.push(n)}})}return out}
function anchored(){const keep=new Set(),q=[];for(let c=0;c<COLS;c++)if(grid[cellK(0,c)]){keep.add(cellK(0,c));q.push([0,c])}while(q.length){const[a,b]=q.pop();nbrs(a,b).forEach(n=>{const k=cellK(n[0],n[1]);if(grid[k]&&!keep.has(k)){keep.add(k);q.push(n)}})}return keep}
function remove(g,dropIt){delete grid[cellK(g.r,g.cc)];if(dropIt){g.vy=Math.random()*2;g.vx=(Math.random()-.5)*2;drops.push(g)}else{MIV.fx(g.m.position,[typeof g.c==='number'?PAL[g.c]:0xffffff,0xffffff],8,3);S.remove(g.m)}}
function hudT(){hud.textContent='Level '+level+' · Score '+score+(combo>1?' · Combo ×'+combo:'')+' · Drop in '+(shotsLeftDrop-miss)+' · Special '+Math.min(12,special)+'/12'}
function landed(r,c){const g=place(r,c,curC);S.remove(shot.m);shot=null;let popped=0;
 if(curC==='bomb'){const list=[g];nbrs(r,c).forEach(n=>{const x=grid[cellK(n[0],n[1])];if(x)list.push(x);nbrs(n[0],n[1]).forEach(m2=>{const y=grid[cellK(m2[0],m2[1])];if(y&&!list.includes(y))list.push(y)})});list.forEach(x=>remove(x));popped=list.length;shake=.25;beep(90,.4,'sawtooth',.12);say('Boom!','#ff8a3d',700)}
 else{let col=curC;if(curC==='rain'){const nb=nbrs(r,c).map(n=>grid[cellK(n[0],n[1])]).find(x=>x&&typeof x.c==='number');col=nb?nb.c:0;g.c=col}const set=flood(r,c,col);if(set.length>=3){set.forEach(x=>remove(x));popped=set.length}}
 if(popped){combo++;const keep=anchored();let dropped=0;for(const k in grid)if(!keep.has(k)){remove(grid[k],true);dropped++}
  const pts=(popped*10+dropped*25)*combo*level;score+=pts;popsTot+=popped;special+=popped;MIV.score(score);beep(600+combo*80,.12,'triangle',.1);
  if(dropped)say('+'+pts+(dropped>2?'  Avalanche!':''),'#3d7bff',700);else if(combo>1)say('Combo ×'+combo,'#ff4f9a',600);miss=0}
 else{combo=0;miss++;beep(260,.06,'sine',.05);if(miss>=shotsLeftDrop){miss=0;gy-=DY;for(const k in grid)grid[k].m.position.y-=DY;shake=.15;say('The ceiling drops!','#9b6bff',800);beep(140,.25,'square',.08)}}
 if(!Object.keys(grid).length){st='between';score+=500*level;MIV.score(score);say('Board clear! +'+500*level,'#2fc77a',1400);MIV.fx(new THREE.Vector3(0,2,0),[0xff4f6d,0x3d7bff,0x2fc77a,0xffc93d],60,7);setTimeout(()=>{level++;build();newShots(true);st='play';hudT()},1500);return}
 for(const k in grid)if(grid[k].m.position.y<LIMIT+RB){lose();return}
 newShots(false);hudT()}
function lose(){st='over';shake=.35;beep(110,.6,'sawtooth',.1);MIV.over(score);show('Score '+score,'Level '+level+', '+popsTot+' bubbles popped. The bubbles reached the line. Tap to play again.');begin(start)}
function fire(){if(st!=='play'||shot||!ok())return;shot={m:cur,v:new THREE.Vector3(Math.cos(ang),Math.sin(ang),0).multiplyScalar(16)};cur=null;beep(820,.05,'triangle',.06)}
function aimAt(e){const v=new THREE.Vector3(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1,.5).unproject(C);const d=v.sub(C.position).normalize();const t=-C.position.z/d.z;const x=C.position.x+d.x*t,y=C.position.y+d.y*t;ang=Math.max(.17,Math.min(Math.PI-.17,Math.atan2(y-SY,x)))}
addEventListener('pointermove',aimAt);
addEventListener('pointerup',e=>{if(e.target&&e.target.closest&&e.target.closest('button'))return;aimAt(e);const v=new THREE.Vector3(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1,.5).unproject(C);const d=v.sub(C.position).normalize();const t=-C.position.z/d.z;const x=C.position.x+d.x*t,y=C.position.y+d.y*t;
 if(Math.hypot(x+1.6,y-(SY-.5))<.6){swap();return}fire()});
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp')fire();if(e.code==='KeyS'||e.code==='ArrowDown')swap()});
btnBar([['Swap',swap,'#c7b3ff']],'right:12px;bottom:14px');
function start(){level=1;score=0;combo=0;popsTot=0;special=0;drops.forEach(d=>S.remove(d.m));drops=[];if(shot){S.remove(shot.m);shot=null}build();newShots(true);st='play';MIV.start();hudT()}
build();newShots(true);show('Bubble Pop','Aim with the mouse or finger (arrow keys work too) and tap or Space to shoot. Match three or more of a colour to pop them; anything left hanging falls for bonus points. Miss too often and the ceiling drops. Popping fills the special meter for bombs and rainbow bubbles. Tap the small bubble or press S to swap.');begin(start);
C.position.set(0,1.1,12.6);C.lookAt(0,1.1,0);
loop((dt,t)=>{
 const k=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(k)ang=Math.max(.17,Math.min(Math.PI-.17,ang-k*dt*1.6));
 launcher.rotation.z=ang-Math.PI/2;ceil.position.set(0,TOPY+gy+.25,0);
 if(st==='play'&&!shot)guide();else dots.forEach(d=>d.visible=false);
 if(shot){const steps=4;for(let i=0;i<steps&&shot;i++){shot.m.position.addScaledVector(shot.v,dt/steps);const p=shot.m.position;if(p.x<-WW/2+RB){p.x=-WW/2+RB;shot.v.x*=-1;beep(400,.03,'sine',.04)}if(p.x>WW/2-RB){p.x=WW/2-RB;shot.v.x*=-1;beep(400,.03,'sine',.04)}
   if(hit(p)||p.y>TOPY+gy-RB){const s=snap(p);if(s)landed(s[0],s[1]);else{S.remove(shot.m);shot=null;newShots(false)}}}}
 drops=drops.filter(d=>{d.vy-=20*dt;d.m.position.y+=d.vy*dt;d.m.position.x+=d.vx*dt;d.m.rotation.z+=dt*3;if(d.m.position.y<SY-3){MIV.fx(d.m.position,[0xffd36e,0xffffff],6,3);S.remove(d.m);return false}return true});
 for(const kk in grid){const g=grid[kk];g.m.scale.setScalar(1+Math.sin(t*2+g.r+g.cc)*.015)}
 if(cur)cur.position.y=SY+Math.sin(t*3)*.04;
});
