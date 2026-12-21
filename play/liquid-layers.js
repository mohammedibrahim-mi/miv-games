S.background=new THREE.Color(0x2b1d5c);lights(1.1);
const shelf=new THREE.Mesh(new THREE.BoxGeometry(30,.4,4),mat(0x8a5a3c));shelf.position.set(0,-2.2,0);S.add(shelf);
const back=new THREE.Mesh(new THREE.PlaneGeometry(60,40),mat(0x3a2a7a));back.position.z=-6;S.add(back);
const COLS=[0xff5a5f,0x2f9bff,0xffd23f,0x3dd68c,0xb46cff,0xff9f43,0x35e0ff,0xff6fd8,0x8bd450];
const CAP=4,UH=.62,FR=.48;
const glassG=new THREE.CylinderGeometry(.58,.58,CAP*UH+.5,20,1,true),glassM=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.22,side:THREE.DoubleSide,roughness:.1});
const baseG=new THREE.CylinderGeometry(.58,.6,.12,20),unitG=new THREE.CylinderGeometry(FR,FR,UH,20);
let st='menu',lvl=0,flasks=[],sel=-1,moves=0,hist=[];
function layout(n){const perRow=Math.min(n,7),rows=Math.ceil(n/perRow);return i=>{const r=Math.floor(i/perRow),c=i%perRow,cnt=Math.min(perRow,n-r*perRow);return new THREE.Vector3((c-(cnt-1)/2)*1.6,(rows-1-r)*3.6-1.9,0)}}
function build(){flasks.forEach(f=>S.remove(f.g));flasks=[];sel=-1;moves=0;hist=[];
 const nc=Math.min(COLS.length,3+lvl),n=nc+2;let pool=[];for(let c=0;c<nc;c++)for(let k=0;k<CAP;k++)pool.push(c);
 do{for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}}while(solvedArr(chunkPool(pool,nc)));
 const arr=chunkPool(pool,nc);arr.push([],[]);const pos=layout(n);
 arr.forEach((a,i)=>{const g=new THREE.Group();const gl=new THREE.Mesh(glassG,glassM);gl.position.y=CAP*UH/2+.2;const b=new THREE.Mesh(baseG,mat(0xdfe6ff));const rim=new THREE.Mesh(new THREE.TorusGeometry(.58,.05,6,24),mat(0xdfe6ff));rim.rotation.x=Math.PI/2;rim.position.y=CAP*UH+.45;g.add(gl,b,rim);
  const hit=new THREE.Mesh(new THREE.BoxGeometry(1.3,CAP*UH+.8,1.3),new THREE.MeshBasicMaterial({visible:false}));hit.position.y=CAP*UH/2+.2;hit.userData.i=i;g.add(hit);
  g.position.copy(pos(i));S.add(g);flasks.push({g:g,hit:hit,c:a.slice(),units:[],home:pos(i)})});
 flasks.forEach(redraw);hudT()}
function chunkPool(p,nc){const a=[];for(let i=0;i<nc;i++)a.push(p.slice(i*CAP,i*CAP+CAP));return a}
function solvedArr(a){return a.every(f=>f.length===0||(f.length===CAP&&f.every(c=>c===f[0])))}
function redraw(f){f.units.forEach(u=>f.g.remove(u));f.units=f.c.map((c,k)=>{const u=new THREE.Mesh(unitG,mat(COLS[c],{emissive:new THREE.Color(COLS[c]).multiplyScalar(.15),roughness:.3}));u.position.y=.12+UH/2+k*UH;f.g.add(u);return u})}
function hudT(){hud.textContent='Level '+(lvl+1)+'   ·   Moves '+moves}
function topC(f){return f.c.length?f.c[f.c.length-1]:-1}
function canPour(a,b){if(a===b||!a.c.length||b.c.length>=CAP)return false;return!b.c.length||topC(b)===topC(a)}
function pour(a,b){const col=topC(a);let n=0;while(a.c.length&&topC(a)===col&&b.c.length<CAP){b.c.push(a.c.pop());n++}return n}
function solved(){return flasks.every(f=>f.c.length===0||(f.c.length===CAP&&f.c.every(c=>c===f.c[0])))}
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();
function pick(){mv.set(P.x,P.y);ray.setFromCamera(mv,C);const h=ray.intersectObjects(flasks.map(f=>f.hit));return h.length?h[0].object.userData.i:-1}
function tap(){if(st!=='play'||!ok())return;const i=pick();if(i<0){sel=-1;return}
 if(sel<0){if(flasks[i].c.length){sel=i;beep(520,.05,'triangle',.06)}return}
 if(i===sel){sel=-1;return}
 const a=flasks[sel],b=flasks[i];if(canPour(a,b)){hist.push(flasks.map(f=>f.c.slice()));const n=pour(a,b);moves++;redraw(a);redraw(b);beep(380+n*90,.18,'sine',.1);a.tilt=1;sel=-1;hudT();
  if(solved()){lvl++;MIV.score(lvl);beep(784,.15,'triangle');setTimeout(()=>beep(1046,.25,'triangle'),140);st='won';show('Level '+lvl+' clear!','Solved in '+moves+' moves · tap for level '+(lvl+1));begin(()=>{st='play';build()})}}
 else{beep(160,.1,'square',.05);sel=i===sel?-1:(flasks[i].c.length?i:-1)}}
addEventListener('pointerup',()=>{if(Math.hypot(P.sx-P.ox,P.sy-P.oy)<12)tap()});
function undo(){if(st!=='play'||!hist.length)return;const h=hist.pop();flasks.forEach((f,i)=>{f.c=h[i];redraw(f)});moves++;sel=-1;hudT()}
addEventListener('keydown',e=>{if(st!=='play')return;if(e.code==='KeyU')undo();if(e.code==='KeyR')build()});
const bar=document.createElement('div');bar.style.cssText='position:fixed;right:12px;top:10px;display:flex;gap:8px;z-index:2';['Undo','Reset'].forEach(t=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='height:40px;padding:0 14px;border-radius:20px;border:0;background:#ffd23f;color:#141a3a;font:800 15px Nunito,system-ui,sans-serif;cursor:pointer';b.onpointerdown=e=>e.stopPropagation();b.onpointerup=e=>e.stopPropagation();b.onclick=()=>{t==='Undo'?undo():(st==='play'&&build())};bar.appendChild(b)});document.body.appendChild(bar);
function start(){lvl=0;st='play';build();MIV.start()}
build();show('Liquid Layers','Tap a flask, then tap another to pour the top colour onto a matching colour or into an empty flask. Fill every flask with one colour.');begin(start);
loop(dt=>{flasks.forEach((f,i)=>{const ty=f.home.y+(i===sel?.7:0);f.g.position.y+=(ty-f.g.position.y)*Math.min(1,dt*12);f.tilt=Math.max(0,(f.tilt||0)-dt*2.5);f.g.rotation.z=Math.sin(f.tilt*Math.PI)*.5});
 const rows=Math.ceil(flasks.length/7),w=Math.min(flasks.length,7)*1.6+1.5,asp=C.aspect;const d=Math.max(w/asp/(2*Math.tan(30*Math.PI/180)),rows*4/(2*Math.tan(30*Math.PI/180)))*1.05+1;
 C.position.set(0,rows>1?1.8:0,d);C.lookAt(0,rows>1?1.5:-.3,0)});