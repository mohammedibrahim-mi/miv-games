S.background=new THREE.Color(0x101a30);lights(1.1);
const root=new THREE.Group();S.add(root);const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const AX=[V3(1,0,0),V3(-1,0,0),V3(0,1,0),V3(0,-1,0),V3(0,0,1),V3(0,0,-1)];
const cells=[],idx=new Map();function key(p){return Math.round(p.x*2)+','+Math.round(p.y*2)+','+Math.round(p.z*2)}
AX.forEach(n=>{const t=AX.filter(a=>Math.abs(a.dot(n))<.5);const u=t[0].x||t[0].y||t[0].z?t.find(a=>a.x+a.y+a.z>0):t[0];const tt=t.filter(a=>a.x+a.y+a.z>0);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const p=n.clone().multiplyScalar(2).addScaledVector(tt[0],i-1.5).addScaledVector(tt[1],j-1.5);const c={p:p,n:n.clone(),i:cells.length,col:(i+j+(n.x+n.y+n.z>0?0:1))%2};idx.set(key(p),c.i);cells.push(c)}});
const tileG=new THREE.BoxGeometry(.96,.96,.08);const tiles=cells.map(c=>{const m=new THREE.Mesh(tileG,mat(c.col?0xf0d9b5:0x8a5aa8));m.position.copy(c.p);m.lookAt(c.p.clone().add(c.n));m.userData.c=c.i;root.add(m);return m});
const core=new THREE.Mesh(new THREE.BoxGeometry(3.9,3.9,3.9),mat(0x2a1a3a));root.add(core);
function inside(q,n){return ['x','y','z'].every(a=>Math.abs(n[a])>.5||Math.abs(q[a])<=1.6)}
function step(p,n,d){const q=p.clone().add(d);if(inside(q,n))return[q,n,d];return[p.clone().addScaledVector(d,.5).addScaledVector(n,-.5),d.clone(),n.clone().negate()]}
function cellAt(p){const k=idx.get(key(p));return k===undefined?-1:k}
function tangents(n){return AX.filter(a=>Math.abs(a.dot(n))<.5)}
let B=new Array(96).fill(null),meshes=new Array(96).fill(null),st='menu',turn='w',sel=-1,legal=[],anim=[],score=0,marks=[];
const V={n:3,b:3,r:5,q:9,k:100};
function moves(b,i){const pc=b[i];if(!pc)return[];const c=cells[i];const out=new Set();const add=j=>{if(j<0||j===i)return false;const q=b[j];if(q&&q.c===pc.c)return false;out.add(j);return !q};
 const T=tangents(c.n);
 if('rqk'.includes(pc.t))T.forEach(d=>{let s=[c.p,c.n,d];for(let k=0;k<16;k++){s=step(...s);const j=cellAt(s[0]);if(!add(j)||pc.t==='k')break}});
 if('bqk'.includes(pc.t))T.forEach(d1=>T.forEach(d2=>{if(Math.abs(d1.dot(d2))>.5)return;let s=[c.p,c.n,d1],e=d2;for(let k=0;k<12;k++){const a=step(...s);const b2=step(a[0],a[1],e);const j=cellAt(b2[0]);s=[b2[0],b2[1],a[2]];if(b2[1]!==a[1]&&!b2[1].equals(a[1]))s=[b2[0],b2[1],a[2]];e=b2[2];if(!add(j)||pc.t==='k')break}}));
 if(pc.t==='n')T.forEach(d1=>T.forEach(d2=>{if(Math.abs(d1.dot(d2))>.5)return;let s=step(c.p,c.n,d1);s=step(...s);const f=step(s[0],s[1],d2.clone().projectOnPlane(s[1]).lengthSq()>.5?d2:s[1].clone().cross(s[2]));add(cellAt(f[0]))}));
 return [...out].map(j=>[i,j])}
function all(b,c){const r=[];for(let i=0;i<96;i++)if(b[i]&&b[i].c===c)r.push(...moves(b,i));return r}
function apply(b,m){const n=b.slice();n[m[1]]=n[m[0]];n[m[0]]=null;return n}
function kingAt(b,c){return b.findIndex(p=>p&&p.t==='k'&&p.c===c)}
function inCheck(b,c){const k=kingAt(b,c);return k<0||all(b,c==='w'?'b':'w').some(m=>m[1]===k)}
function legalM(b,c){return all(b,c).filter(m=>!inCheck(apply(b,m),c))}
function evalB(b){let s=0;b.forEach(p=>{if(p)s+=(p.c==='b'?1:-1)*V[p.t]});return s}
function ai(){const ms=legalM(B,'b');let best=null,bv=-1e9;for(const m of ms){const b1=apply(B,m);const rep=all(b1,'w');let worst=1e9;if(rep.some(r=>b1[r[1]]&&b1[r[1]].t==='k'))worst=-1e6;else for(const r of rep){const v=evalB(apply(b1,r));if(v<worst)worst=v}if(!rep.length)worst=evalB(b1);const v=worst+Math.random()*.5;if(v>bv){bv=v;best=m}}return best}
const WM=mat(0xf7f3ea),BMm=mat(0x26283a);
function piece(t,c){const g=new THREE.Group(),m=c==='w'?WM:BMm;const base=new THREE.Mesh(new THREE.CylinderGeometry(.3,.34,.12,14),m);base.position.y=.1;g.add(base);const body=new THREE.Mesh(new THREE.CylinderGeometry(.14,.26,.5,12),m);body.position.y=.4;g.add(body);const topG={k:new THREE.BoxGeometry(.1,.35,.1),q:new THREE.SphereGeometry(.2,12,8),r:new THREE.CylinderGeometry(.22,.22,.22,8),b:new THREE.ConeGeometry(.18,.35,10),n:new THREE.BoxGeometry(.2,.32,.38)}[t];const tp=new THREE.Mesh(topG,m);tp.position.y=.78;g.add(tp);if(t==='k'){const x=new THREE.Mesh(new THREE.BoxGeometry(.28,.08,.08),m);x.position.y=.85;g.add(x)}root.add(g);return g}
function place(g,i){const c=cells[i];g.position.copy(c.p).addScaledVector(c.n,.04);g.quaternion.setFromUnitVectors(V3(0,1,0),c.n)}
function setup(){meshes.forEach(m=>m&&root.remove(m));B=new Array(96).fill(null);meshes=new Array(96).fill(null);const lay='rnbk qbnr'.replace(' ','');const top=cells.filter(c=>c.n.y>.5),bot=cells.filter(c=>c.n.y<-.5);
 const put=(list,c)=>{const sorted=list.slice().sort((a,b)=>a.p.x-b.p.x||a.p.z-b.p.z);const order=['r','n','n','r','b','k','q','b'];const pickIdx=[0,1,2,3,5,6,9,10].map(k=>sorted[k]);pickIdx.forEach((cc,k)=>{B[cc.i]={t:order[k],c:c};meshes[cc.i]=piece(order[k],c);place(meshes[cc.i],cc.i)})};put(top,'w');put(bot,'b');turn='w';sel=-1;legal=[];clearMarks()}
function clearMarks(){marks.forEach(m=>root.remove(m));marks=[]}
function showMarks(){clearMarks();legal.forEach(m=>{const c=cells[m[1]];const k=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.05,12),new THREE.MeshBasicMaterial({color:B[m[1]]?0xff5a5f:0x3dff8a}));k.position.copy(c.p).addScaledVector(c.n,.08);k.quaternion.setFromUnitVectors(V3(0,1,0),c.n);root.add(k);marks.push(k)})}
function doMove(m){const tg=B[m[1]];if(tg){root.remove(meshes[m[1]]);if(tg.c==='b')score+=V[tg.t]*10}const mm=meshes[m[0]];B=apply(B,m);meshes[m[1]]=mm;meshes[m[0]]=null;anim.push({m:mm,i:m[1],t:0,from:mm.position.clone()});beep(tg?300:520,.08,'triangle',.06);if(tg)shake=.05}
function after(){const c=turn==='w'?'b':'w';turn=c;const ms=legalM(B,c);if(!ms.length){st='over';const chk=inCheck(B,c);const win=c==='b'&&chk;const sc=score+(win?500:chk?0:100);MIV.over(sc);setTimeout(()=>{show(win?'Checkmate! You win':chk?'Checkmated':'Stalemate',sc+' points · tap to play again');begin(start)},900);return false}if(inCheck(B,c))say('Check!','#ffd23f',800);hudT();return true}
function hudT(){hud.textContent=(turn==='w'?'Your move (white, top face)':'Thinking…')+'   ·   Score '+score+'   ·   Drag to turn the cube'}
let az=.6,el=.7,drag=null,moved=0;addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};moved=0});addEventListener('pointermove',e=>{if(!drag||!P.down)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved+=Math.abs(dx)+Math.abs(dy);az-=dx*.008;el=Math.max(-1.5,Math.min(1.5,el+dy*.008));drag={x:e.clientX,y:e.clientY}});
addEventListener('pointerup',()=>{drag=null;if(moved>10||st!=='play'||turn!=='w'||anim.length||!ok())return;const h=pick3(tiles.concat(meshes.filter(Boolean)));if(!h)return;let o=h.o;while(o.parent&&o.parent!==root)o=o.parent;let i=o.userData.c!==undefined?o.userData.c:meshes.indexOf(o);if(i<0)return;
 const mv=legal.find(m=>m[1]===i);if(sel>=0&&mv){sel=-1;legal=[];clearMarks();doMove(mv);if(after())setTimeout(()=>{const a=ai();if(a){doMove(a);after()}},500);return}
 if(B[i]&&B[i].c==='w'){sel=i;legal=legalM(B,'w').filter(m=>m[0]===i);showMarks();beep(640,.04,'triangle',.05)}else{sel=-1;legal=[];clearMarks()}});
function start(){setup();score=0;st='play';MIV.start();hudT()}
setup();show('Cube Chess','Chess on the outside of a cube! White starts on the top face, Black on the bottom. Rooks and queens slide straight across the edges onto the next face, bishops travel diagonally around corners and knights can jump over edges, so attacks can come from any side. No pawns. Drag to turn the cube, tap a piece and then a green dot. Checkmate the black king.');begin(start);
loop((dt,t)=>{anim=anim.filter(a=>{a.t=Math.min(1,a.t+dt*3);const c=cells[a.i];const to=c.p.clone().addScaledVector(c.n,.04);a.m.position.lerpVectors(a.from,to,a.t).addScaledVector(c.n,Math.sin(a.t*Math.PI)*.6);a.m.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),c.n),a.t);return a.t<1});
 if(!drag)az+=dt*.03;C.position.set(Math.cos(el)*Math.sin(az)*13,Math.sin(el)*13,Math.cos(el)*Math.cos(az)*13);C.lookAt(0,0,0)});
