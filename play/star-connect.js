S.background=new THREE.Color(0x0b1030);S.add(new THREE.AmbientLight(0xffffff,.6));const dl=new THREE.DirectionalLight(0xffffff,.6);dl.position.set(3,8,5);S.add(dl);
for(let i=0;i<220;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.04,4,3),new THREE.MeshBasicMaterial({color:0xffffff}));s.position.set((Math.random()-.5)*60,-3-Math.random()*6,(Math.random()-.5)*60);S.add(s)}
const COL=[0xff5a5f,0xffd23f,0x3dd68c,0x2f9bff,0xb46cff,0xff9f43,0x35e0ff,0xff6fd8];
let N=5,tiles=[],ends=[],paths={},objs=[],st='menu',lvl=0,drawing=null,pairs=0;
function wp(i){return new THREE.Vector3((i%N)-(N-1)/2,0,Math.floor(i/N)-(N-1)/2)}
function nbs(i){const x=i%N,y=Math.floor(i/N),r=[];if(x>0)r.push(i-1);if(x<N-1)r.push(i+1);if(y>0)r.push(i-N);if(y<N-1)r.push(i+N);return r}
function gen(){for(let t=0;t<200;t++){const used=new Array(N*N).fill(-1);const ps=[];const want=Math.min(COL.length,3+Math.floor(lvl/1.5));
  for(let k=0;k<want;k++){const free=[...used.keys()].filter(i=>used[i]<0);if(!free.length)break;let s=free[Math.floor(Math.random()*free.length)];const p=[s];used[s]=k;const L=3+Math.floor(Math.random()*N);for(let j=0;j<L;j++){const o=nbs(p[p.length-1]).filter(n=>used[n]<0);if(!o.length)break;const n=o[Math.floor(Math.random()*o.length)];used[n]=k;p.push(n)}if(p.length<3){p.forEach(c=>used[c]=-1);continue}ps.push(p)}
  if(ps.length>=Math.min(want,3))return ps}return null}
function build(){objs.forEach(o=>S.remove(o));objs=[];N=Math.min(8,5+Math.floor(lvl/2));const ps=gen();pairs=ps.length;tiles=[];ends=new Array(N*N).fill(-1);paths={};
 const base=new THREE.Mesh(new THREE.BoxGeometry(N+.4,.2,N+.4),mat(0x1a2050));base.position.y=-.15;S.add(base);objs.push(base);
 for(let i=0;i<N*N;i++){const t=new THREE.Mesh(new THREE.BoxGeometry(.92,.06,.92),mat(0x26306a));t.position.copy(wp(i));t.position.y=-.02;t.userData.i=i;S.add(t);objs.push(t);tiles.push(t)}
 ps.forEach((p,k)=>{[p[0],p[p.length-1]].forEach(e=>{ends[e]=k;const s=new THREE.Mesh(new THREE.OctahedronGeometry(.32),mat(COL[k],{emissive:new THREE.Color(COL[k]).multiplyScalar(.4)}));s.position.copy(wp(e));s.position.y=.35;S.add(s);objs.push(s)})});hudT()}
function owner(i){for(const k in paths)if(paths[k].includes(i))return+k;return-1}
function done(k){const p=paths[k];if(!p||p.length<2)return false;const a=p[0],b=p[p.length-1];return ends[a]===k&&ends[b]===k&&a!==b}
function redraw(){objs.filter(o=>o.userData.seg).forEach(o=>{S.remove(o)});objs=objs.filter(o=>!o.userData.seg);for(const k in paths){const p=paths[k];for(let j=1;j<p.length;j++){const a=wp(p[j-1]),b=wp(p[j]);const m=new THREE.Mesh(new THREE.BoxGeometry(.3,.12,a.distanceTo(b)+.3),mat(COL[k],{emissive:new THREE.Color(COL[k]).multiplyScalar(done(k)?.5:.2)}));m.position.copy(a).add(b).multiplyScalar(.5);m.position.y=.08;m.lookAt(b.x,.08,b.z);m.userData.seg=1;S.add(m);objs.push(m)}}}
function hudT(){const c=Object.keys(paths).filter(k=>done(+k)).length;let filled=0;for(let i=0;i<N*N;i++)if(owner(i)>=0)filled++;hud.textContent='Connected '+c+'/'+pairs+'   ·   Board filled '+Math.round(filled/(N*N)*100)+'%   ·   Level '+(lvl+1)}
function cellAt(){const g=groundPt(0);if(!g)return-1;const x=Math.round(g.x+(N-1)/2),y=Math.round(g.z+(N-1)/2);return x<0||y<0||x>=N||y>=N?-1:y*N+x}
addEventListener('pointerdown',()=>{if(st!=='play'||!ok())return;const i=cellAt();if(i<0)return;if(ends[i]>=0){const k=ends[i];paths[k]=[i];drawing=k}else{const k=owner(i);if(k>=0){paths[k]=paths[k].slice(0,paths[k].indexOf(i)+1);drawing=k}}redraw();hudT()});
addEventListener('pointermove',()=>{if(drawing===null||!P.down)return;const i=cellAt();const p=paths[drawing];if(i<0||i===p[p.length-1])return;if(!nbs(p[p.length-1]).includes(i))return;const back=p.indexOf(i);if(back>=0){paths[drawing]=p.slice(0,back+1);redraw();hudT();return}if(done(drawing))return;
 if(ends[i]>=0&&ends[i]!==drawing)return;const o=owner(i);if(o>=0&&o!==drawing){const q=paths[o];paths[o]=q.slice(0,q.indexOf(i))}p.push(i);beep(500+p.length*20,.02,'triangle',.03);redraw();hudT()});
addEventListener('pointerup',()=>{if(drawing===null)return;const k=drawing;drawing=null;if(done(k))beep(880,.08,'triangle',.06);const all=Array.from({length:pairs},(_,j)=>j).every(done);if(all&&st==='play'){let filled=0;for(let i=0;i<N*N;i++)if(owner(i)>=0)filled++;const bonus=filled===N*N?50:0;lvl++;MIV.score(lvl*100);beep(1046,.3,'triangle');st='won';show(bonus?'Perfect: every square filled!':'All stars connected!','Tap for level '+(lvl+1));begin(()=>{st='play';build()})}});
btnBar([['Clear',()=>{if(st==='play'){paths={};redraw();hudT()}}]]);
function start(){lvl=0;st='play';build();MIV.start()}
build();show('Star Connect','Drag from a star to its matching star to connect the pair with a beam of light. Beams cannot cross or share squares. Connect every pair to finish the constellation (fill every square for a perfect).');begin(start);
loop(()=>{const asp=C.aspect,d=N*(asp<1?1.6/asp:1.3)+2;C.position.set(0,d,d*.5);C.lookAt(0,-.3,.4)});