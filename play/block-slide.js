S.background=new THREE.Color(0x1d3a5c);lights(1.1);
const N=6;const floor=new THREE.Mesh(new THREE.BoxGeometry(N+.6,.4,N+.6),mat(0x6b7487));floor.position.y=-.2;S.add(floor);
for(let i=0;i<N;i++)for(let j=0;j<N;j++){const t=new THREE.Mesh(new THREE.PlaneGeometry(.94,.94),mat((i+j)%2?0x4a5163:0x535b6e));t.rotation.x=-Math.PI/2;t.position.set(i-2.5,.01,j-2.5);S.add(t)}
[[-1,0],[1,0],[0,-1],[0,1]].forEach(([sx,sz])=>{if(sx===1)return;const w=new THREE.Mesh(new THREE.BoxGeometry(sx?.3:N+.6,.5,sz?.3:N+.6),mat(0xd0d4dc));w.position.set(sx*(N/2+.15),.25,sz*(N/2+.15));S.add(w)});
[[0,-1.75,2.5],[0,1.25,3.5]].forEach(([_,z0,len])=>{const w=new THREE.Mesh(new THREE.BoxGeometry(.3,.5,len),mat(0xd0d4dc));w.position.set(N/2+.15,.25,z0<0?-1.75-.5:1.25+.5);S.add(w)});
const exitM=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.9),new THREE.MeshBasicMaterial({color:0x3dff8a}));exitM.rotation.x=-Math.PI/2;exitM.position.set(N/2+.6,.02,-.5);S.add(exitM);
const CC=[0x2f9bff,0x3dd68c,0xb46cff,0xff9f43,0x35e0ff,0xffd23f,0x8bd450,0xff6fd8,0xa0a8b8];
let cars=[],st='menu',lvl=0,movesN=0,par=0,drag=null,winT=0;
function occ(list,skip){const g=[];for(let i=0;i<N;i++)g.push(new Array(N).fill(-1));list.forEach((c,k)=>{if(k===skip)return;for(let i=0;i<c.l;i++){const x=c.x+(c.h?i:0),z=c.z+(c.h?0:i);g[z][x]=k}});return g}
function key(list){return list.map(c=>c.h?c.x:c.z).join(',')}
function nbrs(list){const out=[];const g=occ(list,-1);list.forEach((c,k)=>{[-1,1].forEach(d=>{let s=1;while(true){const nx=c.h?c.x+d*s:c.x,nz=c.h?c.z:c.z+d*s;const hx=c.h?(d>0?nx+c.l-1:nx):nx,hz=c.h?nz:(d>0?nz+c.l-1:nz);if(hx<0||hz<0||hx>=N||hz>=N||g[hz][hx]!==-1)break;const n=list.map(o=>Object.assign({},o));n[k].x=nx;n[k].z=nz;out.push(n);s++}})});return out}
function solve(list){const seen=new Set([key(list)]);let fr=[list],d=0;while(fr.length&&d<40){const nx=[];for(const s of fr){if(s[0].x===N-2)return d;for(const n of nbrs(s)){const k=key(n);if(!seen.has(k)){seen.add(k);nx.push(n)}}if(seen.size>30000)return-1}fr=nx;d++}return-1}
function genLevel(){const want=Math.min(14,4+lvl*2);let bestL=null,bestD=-1;for(let tries=0;tries<30;tries++){const L=[{x:0,z:2,l:2,h:true,red:true}];const g=()=>occ(L,-1);const n=7+Math.min(5,lvl);
  for(let a=0;a<200&&L.length<n;a++){const h=Math.random()<.5,l=Math.random()<.3?3:2,x=Math.floor(Math.random()*(h?N-l+1:N)),z=Math.floor(Math.random()*(h?N:N-l+1));if(h&&z===2)continue;const gg=g();let okk=true;for(let i=0;i<l;i++){if(gg[z+(h?0:i)][x+(h?i:0)]!==-1)okk=false}if(okk)L.push({x:x,z:z,l:l,h:h})}
  const d=solve(L);if(d>bestD){bestD=d;bestL=L}if(d>=want){par=d;return L}}par=bestD;return bestL}
function build(){cars.forEach(c=>c.m&&S.remove(c.m));const L=genLevel();cars=L.map((c,k)=>{const g=new THREE.Group();const len=c.l-.12;const body=new THREE.Mesh(new THREE.BoxGeometry(c.h?len:.84,.5,c.h?.84:len),mat(c.red?0xff3b30:CC[k%CC.length],{roughness:.35}));body.position.y=.3;const top=new THREE.Mesh(new THREE.BoxGeometry(c.h?len*.5:.68,.35,c.h?.68:len*.5),mat(0x1a2238,{roughness:.2}));top.position.y=.72;g.add(body,top);g.userData.k=k;S.add(g);return Object.assign({},c,{m:g})});cars.forEach(place);movesN=0;winT=0;hudT()}
function place(c){c.m.position.set(c.x+(c.h?(c.l-1)/2:0)-2.5,0,c.z+(c.h?0:(c.l-1)/2)-2.5)}
function hudT(){hud.textContent='Level '+(lvl+1)+'   ·   Moves '+movesN+'   ·   Best possible '+par}
const ray=new THREE.Raycaster(),v2=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.3),hp=new THREE.Vector3();
function wpt(){v2.set(P.x,P.y);ray.setFromCamera(v2,C);ray.ray.intersectPlane(plane,hp);return hp.clone()}
addEventListener('pointerdown',()=>{if(st!=='play'||winT||!ok())return;v2.set(P.x,P.y);ray.setFromCamera(v2,C);const h=ray.intersectObjects(cars.map(c=>c.m),true);if(!h.length)return;let o=h[0].object;while(o.parent!==S)o=o.parent;const k=o.userData.k;drag={k:k,p0:wpt(),x0:cars[k].x,z0:cars[k].z};beep(500,.04,'triangle',.05)});
addEventListener('pointermove',()=>{if(!drag)return;const c=cars[drag.k],p=wpt(),off=Math.round(c.h?p.x-drag.p0.x:p.z-drag.p0.z);const g=occ(cars,drag.k);let target=(c.h?drag.x0:drag.z0)+off;const cur=c.h?c.x:c.z,step=Math.sign(target-cur);let at=cur;
 while(at!==target){const nx=at+step;const lo=nx,hi=nx+c.l-1;if(lo<0||hi>=N)break;let free=true;for(let i=0;i<c.l;i++){const xx=c.h?nx+i:c.x,zz=c.h?c.z:nx+i;if(g[zz][xx]!==-1)free=false}if(!free)break;at=nx}if(at!==cur){if(c.h)c.x=at;else c.z=at;place(c);beep(380,.03,'sine',.04)}});
addEventListener('pointerup',()=>{if(!drag)return;const c=cars[drag.k];if(c.x!==drag.x0||c.z!==drag.z0){movesN++;hudT()}drag=null;if(cars[0].x===N-2){winT=.001;beep(784,.15,'triangle');setTimeout(()=>beep(1046,.2,'triangle'),130)}});
function start(){lvl=0;st='play';build();MIV.start()}
build();show('Block Slide','Drag the cars along their lanes to clear a path, then slide the red car out of the green exit on the right.');begin(start);
loop(dt=>{if(winT){winT+=dt;cars[0].m.position.x+=dt*9;if(winT>.9){lvl++;MIV.score(lvl);st='won';show('Level '+lvl+' clear!',movesN+' moves (best possible '+par+') · tap for the next car park');begin(()=>{st='play';build()})}}
 const asp=C.aspect,d=asp<1?10/asp:8.5;C.position.set(0,d,d*.55);C.lookAt(0,0,.3)});