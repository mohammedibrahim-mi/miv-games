S.background=new THREE.Color(0x101828);S.add(new THREE.HemisphereLight(0xffffff,0x223344,.9));const dl=new THREE.DirectionalLight(0xffffff,.5);dl.position.set(3,8,6);S.add(dl);
let N=6,cells=[],objs=[],beams=[],emit=null,st='menu',lvl=0,taps=0;
const D=[[1,0],[0,1],[-1,0],[0,-1]];
function wp(x,y){return new THREE.Vector3(x-(N-1)/2,0,y-(N-1)/2)}
function bounce(d,m){if(m==='/')return[3,2,1,0][d];return[1,0,3,2][d]}
function gen(){for(let t=0;t<300;t++){const g=[];for(let y=0;y<N;y++){g.push([]);for(let x=0;x<N;x++)g[y].push(null)}const ey=Math.floor(Math.random()*N);let x=0,y=ey,d=0;const path=[],used=new Set();let turns=0;
 while(x>=0&&y>=0&&x<N&&y<N&&!used.has(x+','+y)){used.add(x+','+y);path.push([x,y]);if(path.length>1&&Math.random()<.4&&turns<6){const nd=Math.random()<.5?(d+1)%4:(d+3)%4;const nx=x+D[nd][0],ny=y+D[nd][1];if(nx>=0&&ny>=0&&nx<N&&ny<N&&!used.has(nx+','+ny)){const m=[...['/','\\']].find(mm=>bounce(d,mm)===nd);g[y][x]={type:'m',sol:m};d=nd;turns++}}x+=D[d][0];y+=D[d][1]}
 if(turns<2+Math.min(3,lvl)||path.length<N+2)continue;const free=path.filter(([a,b])=>!g[b][a]&&!(a===0&&b===ey));const nc=Math.min(free.length,2+Math.min(3,lvl));free.sort(()=>Math.random()-.5).slice(0,nc).forEach(([a,b])=>g[b][a]={type:'c'});
 for(let k=0;k<2+lvl;k++){const a=Math.floor(Math.random()*N),b=Math.floor(Math.random()*N);if(!g[b][a]&&!used.has(a+','+b))g[b][a]={type:'m',sol:null}}return{g:g,ey:ey}}return null}
function build(){objs.forEach(o=>S.remove(o));objs=[];N=Math.min(8,5+Math.floor(lvl/2));const r=gen();cells=r.g;emit=r.ey;taps=0;
 const fl=new THREE.Mesh(new THREE.BoxGeometry(N+.4,.3,N+.4),mat(0x26324a));fl.position.y=-.2;S.add(fl);objs.push(fl);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const p=wp(x,y);const t=new THREE.Mesh(new THREE.BoxGeometry(.94,.05,.94),mat((x+y)%2?0x2e3b56:0x34435f));t.position.set(p.x,-.03,p.z);S.add(t);objs.push(t);const c=cells[y][x];if(!c)continue;
  if(c.type==='m'){c.o=Math.random()<.5?'/':'\\';const g=new THREE.Group();const mm=new THREE.Mesh(new THREE.BoxGeometry(1.05,.7,.08),mat(0xcfe9ff,{metalness:.9,roughness:.05}));mm.position.y=.4;const stnd=new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,.3,8),mat(0x888ea0));stnd.position.y=.1;g.add(mm,stnd);g.position.set(p.x,0,p.z);g.rotation.y=c.o==='/'?Math.PI/4:-Math.PI/4;g.userData.c=c;S.add(g);objs.push(g);c.g=g;c.ry=g.rotation.y}
  else{const cr=new THREE.Mesh(new THREE.OctahedronGeometry(.3),mat(0x8d6cff,{emissive:0x22104a}));cr.scale.y=1.5;cr.position.set(p.x,.45,p.z);S.add(cr);objs.push(cr);c.g=cr}}
 const e=new THREE.Mesh(new THREE.BoxGeometry(.6,.5,.5),mat(0xff3b30));const ep=wp(-1,emit);e.position.set(ep.x+.2,.3,ep.z);S.add(e);objs.push(e);trace();hudT()}
function trace(){beams.forEach(b=>S.remove(b));beams=[];let x=0,y=emit,d=0;const pts=[wp(-.6,emit)],lit=new Set();let steps=0;
 while(x>=0&&y>=0&&x<N&&y<N&&steps<200){steps++;const c=cells[y][x];if(c&&c.type==='m'){pts.push(wp(x,y));d=bounce(d,c.o)}if(c&&c.type==='c')lit.add(c);x+=D[d][0];y+=D[d][1]}pts.push(wp(x-D[d][0]*.45,y-D[d][1]*.45));
 for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];const L=a.distanceTo(b);const m=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,L),new THREE.MeshBasicMaterial({color:0xff3b30}));m.position.copy(a).add(b).multiplyScalar(.5);m.position.y=.4;m.lookAt(b.x,.4,b.z);S.add(m);beams.push(m)}
 let tot=0;cells.forEach(r=>r.forEach(c=>{if(c&&c.type==='c'){tot++;const on=lit.has(c);c.g.material.emissive.set(on?0xffd23f:0x22104a);c.g.material.color.set(on?0xfff1a8:0x8d6cff)}}));return[lit.size,tot]}
function hudT(){const r=trace();hud.textContent='Crystals lit '+r[0]+'/'+r[1]+'   ·   Taps '+taps+'   ·   Level '+(lvl+1);return r}
tapUp(()=>{if(st!=='play')return;const ms=objs.filter(o=>o.userData&&o.userData.c);const h=pick3(ms);if(!h)return;const c=h.o.userData.c;c.o=c.o==='/'?'\\':'/';c.ry=c.o==='/'?Math.PI/4:-Math.PI/4;taps++;beep(620,.05,'triangle',.06);const r=hudT();
 if(r[0]===r[1]){lvl++;MIV.score(lvl);beep(1046,.3,'triangle');st='won';show('All crystals lit!',taps+' taps · tap for the next lab');begin(()=>{st='play';build()})}});
function start(){lvl=0;st='play';build();MIV.start()}
build();show('Mirror Lab','Tap a mirror to flip it between / and \\. Bounce the red laser so it passes through every purple crystal. Some mirrors are decoys.');begin(start);
loop((dt,t)=>{cells.forEach(r=>r.forEach(c=>{if(c&&c.type==='m'&&c.g)c.g.rotation.y+=(c.ry-c.g.rotation.y)*Math.min(1,dt*12);if(c&&c.type==='c')c.g.rotation.y+=dt}));
 const asp=C.aspect,d=N*(asp<1?1.6/asp:1.3)+2;C.position.set(0,d,d*.6);C.lookAt(0,-.3,.4)});