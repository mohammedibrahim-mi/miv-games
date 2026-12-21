S.background=new THREE.Color(0x9fd8ff);S.fog=new THREE.Fog(0x9fd8ff,25,70);lights(1.1);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(200,200),mat(0x3a8fd9,{roughness:.2}));sea.rotation.x=-Math.PI/2;sea.position.y=-4;S.add(sea);
let G=6,tiles={},pathLen=0,cur=null,st='menu',lvl=0,steps=0,falling=[],start0=null;
const me=new THREE.Group();const bd=new THREE.Mesh(new THREE.SphereGeometry(.3,14,10),mat(0xff5a8a));bd.position.y=.5;const ey=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),mat(0x141a3a));ey.position.set(.12,.6,-.25);const ey2=ey.clone();ey2.position.x=-.12;me.add(bd,ey,ey2);S.add(me);
const k=(x,z)=>x+','+z;
function gen(){const W=G,H=G;for(let tries=0;tries<400;tries++){const sx=Math.floor(Math.random()*W),sz=Math.floor(Math.random()*H);const p=[[sx,sz]],used=new Set([k(sx,sz)]);const want=Math.floor(W*H*(.6+Math.min(.3,lvl*.04)));
  while(p.length<want){const [x,z]=p[p.length-1];const opts=[[1,0],[-1,0],[0,1],[0,-1]].map(d=>[x+d[0],z+d[1]]).filter(([a,b])=>a>=0&&b>=0&&a<W&&b<H&&!used.has(k(a,b)));if(!opts.length)break;opts.sort((A,B)=>free(A,used)-free(B,used)+(Math.random()-.5)*1.2);const n=opts[0];p.push(n);used.add(k(n[0],n[1]))}
  if(p.length>=want*.85)return p}return null}
function free([x,z],used){let c=0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{const a=x+d[0],b=z+d[1];if(a>=0&&b>=0&&a<G&&b<G&&!used.has(k(a,b)))c++});return c}
const TC=[0x8bd450,0x6cc04a,0xffd166];
function build(){Object.values(tiles).forEach(t=>S.remove(t.m));falling.forEach(f=>S.remove(f));tiles={};falling=[];G=Math.min(8,5+Math.floor(lvl/2));const p=gen();pathLen=p.length;
 p.forEach(([x,z],i)=>{const m=new THREE.Group();const top=new THREE.Mesh(new THREE.BoxGeometry(.94,.3,.94),mat(TC[(x+z)%2]));const rock=new THREE.Mesh(new THREE.ConeGeometry(.55,1.2,5),mat(0x8a6a4a));rock.rotation.x=Math.PI;rock.position.y=-.75;m.add(top,rock);m.position.set(x-(G-1)/2,0,z-(G-1)/2);S.add(m);tiles[k(x,z)]={m:m,x:x,z:z,v:false}});
 cur=p[0].slice();start0=p[0].slice();visit(cur[0],cur[1]);steps=1;me.position.set(cur[0]-(G-1)/2,0,cur[1]-(G-1)/2);hudT()}
function visit(x,z){const t=tiles[k(x,z)];t.v=true;t.m.children[0].material=mat(0xff9f43)}
function hudT(){hud.textContent='Tiles '+steps+'/'+pathLen+'   ·   Level '+(lvl+1)}
function moveDir(dx,dz){if(st!=='play'||!ok())return;const nx=cur[0]+dx,nz=cur[1]+dz,t=tiles[k(nx,nz)];if(!t||t.v){beep(160,.08,'square',.05);say(t?'Already crumbled':'No tile there','#fff',500);return}
 const old=tiles[k(cur[0],cur[1])];old.falling=true;falling.push(old.m);old.vy=0;delete tiles[k(cur[0],cur[1])];cur=[nx,nz];visit(nx,nz);steps++;beep(400+steps*15,.05,'triangle',.06);hudT();
 if(steps===pathLen){lvl++;MIV.score(lvl);beep(1046,.3,'triangle');st='won';show('Island cleared!','Every tile visited · tap for the next island');begin(()=>{st='play';build()});return}
 const opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>{const t2=tiles[k(nx+d[0],nz+d[1])];return t2&&!t2.v});if(!opts.length){say('Stranded!','#ff5a5f',1200);setTimeout(()=>{if(st==='play'){st='over';MIV.over(lvl*50+steps);show('Stranded on tile '+steps,'Level '+(lvl+1)+' · tap to retry this island');begin(()=>{st='play';build();MIV.start()})}},900)}}
addEventListener('keydown',e=>{const c=e.code;if(c==='ArrowUp'||c==='KeyW')moveDir(0,-1);if(c==='ArrowDown'||c==='KeyS')moveDir(0,1);if(c==='ArrowLeft'||c==='KeyA')moveDir(-1,0);if(c==='ArrowRight'||c==='KeyD')moveDir(1,0)});
addEventListener('pointerup',()=>{const dx=P.sx-P.ox,dy=P.sy-P.oy;if(Math.hypot(dx,dy)<20){const h=pick3(Object.values(tiles).map(t=>t.m));if(!h)return;const t=Object.values(tiles).find(t=>t.m===h.o);const ddx=t.x-cur[0],ddz=t.z-cur[1];if(Math.abs(ddx)+Math.abs(ddz)===1)moveDir(ddx,ddz);return}if(Math.abs(dx)>Math.abs(dy))moveDir(dx>0?1:-1,0);else moveDir(0,dy>0?1:-1)});
function start(){lvl=0;st='play';build();MIV.start()}
build();show('Tile Trail','Visit every tile exactly once. Each tile crumbles into the sea after you step off it, so plan a route that never strands you. Arrows/WASD, swipe, or tap a neighbouring tile.');begin(start);
loop((dt,t)=>{falling=falling.filter(m=>{m.position.y-=dt*(4+(m.userData.vy=(m.userData.vy||0)+dt*8));m.rotation.x+=dt;if(m.position.y<-6){S.remove(m);return false}return true});
 const tx=cur?cur[0]-(G-1)/2:0,tz=cur?cur[1]-(G-1)/2:0;me.position.x+=(tx-me.position.x)*Math.min(1,dt*14);me.position.z+=(tz-me.position.z)*Math.min(1,dt*14);me.position.y=.15+Math.abs(Math.sin(t*5))*.1;
 Object.values(tiles).forEach(tl=>tl.m.position.y=Math.sin(t*1.5+tl.x+tl.z)*.04);const asp=C.aspect,d=G*(asp<1?1.5/asp:1.2)+3;C.position.set(0,d,d*.6);C.lookAt(0,-.5,.4)});