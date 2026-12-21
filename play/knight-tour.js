S.background=new THREE.Color(0x1e2a4a);lights(1.1);
let N=5,tiles=[],vis=[],path=[],st='menu',lvl=0,knight=null,marks=[],undos=0;
const KM=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
function mkKnight(){const g=new THREE.Group();const m=mat(0xfaf3e0,{roughness:.35});const b=new THREE.Mesh(new THREE.CylinderGeometry(.32,.36,.14,18),m);b.position.y=.07;const n=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,.45,14),m);n.position.y=.35;const h=new THREE.Mesh(new THREE.BoxGeometry(.26,.5,.46),m);h.rotation.x=-.4;h.position.set(0,.78,.05);const e=new THREE.Mesh(new THREE.ConeGeometry(.07,.16,6),m);e.position.set(0,1.08,-.08);g.add(b,n,h,e);S.add(g);return g}
knight=mkKnight();
function wp(i){return new THREE.Vector3((i%N)-(N-1)/2,0,Math.floor(i/N)-(N-1)/2)}
function build(){tiles.forEach(t=>S.remove(t));marks.forEach(m=>S.remove(m));tiles=[];marks=[];N=Math.min(8,5+Math.floor(lvl/2));vis=new Array(N*N).fill(0);path=[];
 for(let i=0;i<N*N;i++){const p=wp(i);const t=new THREE.Mesh(new THREE.BoxGeometry(.96,.2,.96),mat(((i%N)+Math.floor(i/N))%2?0xf0d9b5:0xa86f43));t.position.set(p.x,-.1,p.z);t.userData.i=i;S.add(t);tiles.push(t)}
 const s=Math.floor(Math.random()*N*N);go(s);hudT()}
function moves(i){const x=i%N,y=Math.floor(i/N),r=[];KM.forEach(([a,b])=>{const nx=x+a,ny=y+b;if(nx>=0&&ny>=0&&nx<N&&ny<N&&!vis[ny*N+nx])r.push(ny*N+nx)});return r}
function go(i){vis[i]=path.length+1;path.push(i);tiles[i].material=mat(0x3dd68c);const lb=labelMesh(String(path.length),.7,.7,null,'#ffffff');lb.rotation.x=-Math.PI/2;const p=wp(i);lb.position.set(p.x,.02,p.z);S.add(lb);tiles[i].userData.lb=lb;knight.userData.to=p;hints()}
const hintM=[];function hints(){hintM.forEach(h=>S.remove(h));hintM.length=0;moves(path[path.length-1]).forEach(j=>{const h=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.04,16),new THREE.MeshBasicMaterial({color:0xffd23f}));const p=wp(j);h.position.set(p.x,.03,p.z);S.add(h);hintM.push(h)})}
function undo(){if(path.length<2||st!=='play')return;const i=path.pop();vis[i]=0;S.remove(tiles[i].userData.lb);tiles[i].material=mat(((i%N)+Math.floor(i/N))%2?0xf0d9b5:0xa86f43);knight.userData.to=wp(path[path.length-1]);undos++;hints();hudT()}
function warn(){if(st!=='play')return;const c=path[path.length-1];const ms=moves(c);if(!ms.length)return;let best=ms[0],bn=9;ms.forEach(j=>{vis[j]=99;const n=moves(j).length;vis[j]=0;if(n<bn){bn=n;best=j}});const h=hintM.find(m=>m.position.distanceTo(new THREE.Vector3(wp(best).x,.03,wp(best).z))<.01);if(h)h.material=new THREE.MeshBasicMaterial({color:0xff5a8a});say('Try the pink square','#ff6fd8',900)}
btnBar([['Undo',undo],['Hint',warn,'#ff9fd0']]);
function hudT(){hud.textContent='Board '+N+'×'+N+'   ·   Visited '+path.length+'/'+(N*N)+'   ·   Level '+(lvl+1)}
tapUp(()=>{if(st!=='play')return;const h=pick3(tiles);if(!h)return;const i=h.o.userData.i;if(!moves(path[path.length-1]).includes(i)){say('Knights move in an L shape','#fff',700);return}go(i);beep(400+path.length*12,.06,'triangle',.06);hudT();
 if(path.length===N*N){lvl++;MIV.score(lvl);beep(1046,.3,'triangle');st='won';show('Tour complete!','All '+N*N+' squares visited · tap for the next board');begin(()=>{st='play';build()})}else if(!moves(i).length){say('Stuck! Undo and try another route','#ff5a5f',1400);beep(150,.3,'square',.08)}});
function start(){lvl=0;undos=0;st='play';build();MIV.start()}
build();show('Knight Tour','Visit every square exactly once, moving like a chess knight. Yellow dots are your options. Stuck? Undo, or ask for a hint (Warnsdorff\'s rule: go where the knight will have the fewest exits).');begin(start);
loop(dt=>{if(knight.userData.to){knight.position.lerp(knight.userData.to,Math.min(1,dt*10))}const asp=C.aspect,d=N*(asp<1?1.5/asp:1.25)+1.5;C.position.set(0,d,d*.55);C.lookAt(0,-.3,.3)});