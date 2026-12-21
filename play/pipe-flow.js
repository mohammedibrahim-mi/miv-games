S.background=new THREE.Color(0x18324a);lights(1.1);
let N=5,cells=[],st='menu',lvl=0,time=0,src=0,houses=[];
const D=[[0,-1],[1,0],[0,1],[-1,0]];
const pipeM=mat(0x9aa7b8,{metalness:.4,roughness:.4}),wetM=mat(0x35b0ff,{emissive:0x0b3a70,metalness:.3});
function wp(i){return new THREE.Vector3((i%N)-(N-1)/2,0,Math.floor(i/N)-(N-1)/2)}
function nb(i,d){const x=i%N+D[d][0],y=Math.floor(i/N)+D[d][1];return x<0||y<0||x>=N||y>=N?-1:y*N+x}
function build(){cells.forEach(c=>S.remove(c.g));houses.forEach(h=>S.remove(h.m));cells=[];houses=[];N=Math.min(8,4+Math.floor(lvl/2));
 const conn=[];for(let i=0;i<N*N;i++)conn.push([0,0,0,0]);src=Math.floor(N/2)*N;const seen=new Set([src]),front=[src];
 while(front.length){const k=Math.floor(Math.random()*front.length),c=front[k];const opts=[0,1,2,3].filter(d=>{const n=nb(c,d);return n>=0&&!seen.has(n)});if(!opts.length){front.splice(k,1);continue}const d=opts[Math.floor(Math.random()*opts.length)],n=nb(c,d);conn[c][d]=1;conn[n][(d+2)%4]=1;seen.add(n);front.push(n)}
 conn[src][3]=1;
 for(let i=0;i<N*N;i++){const g=new THREE.Group();const p=wp(i);g.position.set(p.x,0,p.z);const base=new THREE.Mesh(new THREE.BoxGeometry(.96,.15,.96),mat(0x2a4a6a));base.position.y=-.08;g.add(base);
  const arms=new THREE.Group();g.add(arms);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.22,12),pipeM);hub.position.y=.1;arms.add(hub);conn[i].forEach((on,d)=>{if(!on)return;const a=new THREE.Mesh(new THREE.BoxGeometry(.22,.18,.5),pipeM);a.position.set(D[d][0]*.25,.1,D[d][1]*.25);if(D[d][0])a.rotation.y=Math.PI/2;arms.add(a)});
  const deg=conn[i].reduce((a,b)=>a+b,0);const rot=i===src?0:Math.floor(Math.random()*4);arms.rotation.y=-rot*Math.PI/2;S.add(g);cells.push({g:g,arms:arms,conn:conn[i].slice(),rot:rot,show:rot,leaf:deg===1&&i!==src});
  if(deg===1&&i!==src){const h=new THREE.Group();const hb=new THREE.Mesh(new THREE.BoxGeometry(.5,.4,.5),mat(0xffd166));hb.position.y=.45;const rf=new THREE.Mesh(new THREE.ConeGeometry(.42,.35,4),mat(0xff5a5f));rf.position.y=.82;rf.rotation.y=Math.PI/4;h.add(hb,rf);h.position.set(p.x+.28,0,p.z-.28);h.scale.setScalar(.7);S.add(h);houses.push({m:h,i:i})}}
 const tap=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.8,14),mat(0x2f5bff));const sp=wp(src);tap.position.set(sp.x-.9,.3,sp.z);S.add(tap);houses.push({m:tap,i:-1});time=20+N*N*2.2;flow();hudT()}
function eff(c){const r=[0,0,0,0];c.conn.forEach((on,d)=>{if(on)r[(d+c.rot)%4]=1});return r}
function flow(){const wet=new Set([src]);const q=[src];while(q.length){const i=q.shift();const e=eff(cells[i]);e.forEach((on,d)=>{if(!on)return;const n=nb(i,d);if(n<0||wet.has(n))return;if(eff(cells[n])[(d+2)%4]){wet.add(n);q.push(n)}})}
 cells.forEach((c,i)=>c.arms.children.forEach(a=>a.material=wet.has(i)?wetM:pipeM));const lit=houses.filter(h=>h.i>=0&&wet.has(h.i)).length,tot=houses.filter(h=>h.i>=0).length;return[lit,tot]}
function hudT(){const f=flow();hud.textContent='Houses with water '+f[0]+'/'+f[1]+'   ·   '+Math.ceil(time)+'s   ·   Level '+(lvl+1)}
tapUp(()=>{if(st!=='play')return;const h=pick3(cells.map(c=>c.g));if(!h)return;const i=cells.findIndex(c=>c.g===h.o);if(i===src)return;cells[i].rot=(cells[i].rot+1)%4;beep(500,.04,'triangle',.05);const f=flow();hudT();
 if(f[0]===f[1]){lvl++;MIV.score(lvl*100+Math.ceil(time));beep(1046,.3,'triangle');st='won';show('Every house has water!','Tap for level '+(lvl+1));begin(()=>{st='play';build()})}});
function start(){lvl=0;st='play';build();MIV.start()}
build();show('Pipe Flow','Tap a pipe to rotate it. Connect the blue tap to every house before the timer runs out. Pipes turn blue when water reaches them.');begin(start);
loop(dt=>{cells.forEach(c=>{c.show+=(c.rot-c.show)*Math.min(1,dt*14);c.arms.rotation.y=-c.show*Math.PI/2});
 if(st==='play'){time-=dt;if(time<=0){st='over';MIV.over(lvl*100);show(lvl+' levels','The water ran out · tap to try again');begin(start)}else hud.textContent=hud.textContent.replace(/\d+s/,Math.ceil(time)+'s')}
 const asp=C.aspect,d=N*(asp<1?1.55/asp:1.3)+2;C.position.set(0,d,d*.5);C.lookAt(0,-.3,.3)});