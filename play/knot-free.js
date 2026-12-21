S.background=new THREE.Color(0x3a2a4a);lights(1.1);
const table=new THREE.Mesh(new THREE.BoxGeometry(16,.4,11),mat(0x5a4a6a));table.position.y=-.25;S.add(table);
let nodes=[],edges=[],nm=[],em=[],st='menu',lvl=0,drag=-1,moves=0;
const NC=[0xff5a5f,0xffd23f,0x3dd68c,0x2f9bff,0xb46cff,0xff9f43];
function cross(a,b,c,d){const o=(p,q,r)=>Math.sign((q.x-p.x)*(r.z-p.z)-(q.z-p.z)*(r.x-p.x));if(a===c||a===d||b===c||b===d)return false;return o(a,b,c)!==o(a,b,d)&&o(c,d,a)!==o(c,d,b)}
function gen(n){const pts=[];for(let i=0;i<n;i++)pts.push(new THREE.Vector3((Math.random()-.5)*12,.3,(Math.random()-.5)*8));const es=[];const all=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)all.push([i,j,pts[i].distanceTo(pts[j])]);all.sort((a,b)=>a[2]-b[2]);
 for(const [i,j] of all){if(es.some(([a,b])=>cross(pts[i],pts[j],pts[a],pts[b])))continue;es.push([i,j]);if(es.length>=n*1.8)break}return es}
function build(){nm.forEach(m=>S.remove(m));em.forEach(m=>S.remove(m));const n=Math.min(16,6+lvl*2);edges=gen(n);nodes=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;nodes.push(new THREE.Vector3(Math.cos(a)*3.6,.3,Math.sin(a)*3.6))}
 for(let t=0;t<40&&count()<Math.max(3,n/2);t++){const i=Math.floor(Math.random()*n),j=Math.floor(Math.random()*n);const tmp=nodes[i];nodes[i]=nodes[j];nodes[j]=tmp}
 nm=nodes.map((p,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),mat(NC[i%NC.length],{roughness:.3}));m.position.copy(p);m.userData.i=i;S.add(m);return m});em=edges.map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1,8),mat(0xffffff));S.add(m);return m});moves=0;upd()}
function count(){let c=0;for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++){const [a,b]=edges[i],[c2,d]=edges[j];if(cross(nodes[a],nodes[b],nodes[c2],nodes[d]))c++}return c}
function upd(){const bad=new Set();for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++){const [a,b]=edges[i],[c,d]=edges[j];if(cross(nodes[a],nodes[b],nodes[c],nodes[d])){bad.add(i);bad.add(j)}}
 edges.forEach(([a,b],k)=>{const A=nodes[a],B=nodes[b],m=em[k];m.position.copy(A).add(B).multiplyScalar(.5);m.position.y=.25;const L=A.distanceTo(B);m.scale.set(1,L,1);m.lookAt(B.x,.25,B.z);m.rotateX(Math.PI/2);m.material.color.set(bad.has(k)?0xff5a5f:0x3dff8a)});nm.forEach((m,i)=>m.position.copy(nodes[i]));const c=count();hud.textContent='Crossings left '+c+'   ·   Moves '+moves+'   ·   Knot '+(lvl+1);return c}
addEventListener('pointerdown',()=>{if(st!=='play'||!ok())return;const h=pick3(nm);if(!h)return;drag=h.o.userData.i;beep(600,.03,'triangle',.04)});
addEventListener('pointermove',()=>{if(drag<0)return;const g=groundPt(.3);if(!g)return;nodes[drag].set(Math.max(-7.5,Math.min(7.5,g.x)),.3,Math.max(-5,Math.min(5,g.z)));upd()});
addEventListener('pointerup',()=>{if(drag<0)return;drag=-1;moves++;const c=upd();beep(c?400:880,.05,'triangle',.05);if(!c){lvl++;MIV.score(lvl*100);beep(1046,.3,'triangle');st='won';show('Untangled!',moves+' moves · tap for a bigger knot');begin(()=>{st='play';build()})}});
function start(){lvl=0;st='play';build();MIV.start()}
build();show('Knot Free','The ropes are tangled! Drag the coloured knots around until no ropes cross each other. Crossing ropes glow red; free ones turn green. Every knot can be untangled.');begin(start);
loop((dt,t)=>{nm.forEach((m,i)=>m.position.y=.3+(i===drag?.4:Math.sin(t*2+i)*.04));const asp=C.aspect,d=asp<1.2?14/asp:11;C.position.set(0,d,d*.45);C.lookAt(0,0,.3)});