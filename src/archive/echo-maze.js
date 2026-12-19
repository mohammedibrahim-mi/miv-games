S.background=new THREE.Color(0x000000);S.add(new THREE.AmbientLight(0x334455,.12));
const pl=new THREE.PointLight(0x9fe8ff,1.3,3.4);S.add(pl);
const me=new THREE.Mesh(new THREE.SphereGeometry(.25,12,8),new THREE.MeshBasicMaterial({color:0x9fe8ff}));S.add(me);
const ex=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.1,20),new THREE.MeshBasicMaterial({color:0x3dff8a}));S.add(ex);const exL=new THREE.PointLight(0x3dff8a,1,2.5);S.add(exL);
const wG=new THREE.BoxGeometry(1,1.1,1);let walls=[],grid=[],G=0,o=0,px=0,pz=0,st='menu',lvl=0,time=90,pulses=[],pcd=0,floor=null;
function build(n){walls.forEach(w=>S.remove(w));walls=[];if(floor)S.remove(floor);G=2*n+1;o=(G-1)/2;grid=[];for(let y=0;y<G;y++){grid.push([]);for(let x=0;x<G;x++)grid[y].push(1)}
 const stk=[[1,1]];grid[1][1]=0;while(stk.length){const c=stk[stk.length-1],nb=[[2,0],[-2,0],[0,2],[0,-2]].map(d=>[c[0]+d[0],c[1]+d[1]]).filter(p=>p[0]>0&&p[1]>0&&p[0]<G-1&&p[1]<G-1&&grid[p[1]][p[0]]);if(!nb.length){stk.pop();continue}const p=nb[Math.floor(Math.random()*nb.length)];grid[(c[1]+p[1])/2][(c[0]+p[0])/2]=0;grid[p[1]][p[0]]=0;stk.push(p)}
 for(let y=0;y<G;y++)for(let x=0;x<G;x++)if(grid[y][x]){const w=new THREE.Mesh(wG,new THREE.MeshStandardMaterial({color:0x0b1622,emissive:0x35e0ff,emissiveIntensity:0}));w.position.set(x-o,.55,y-o);w.mem=0;S.add(w);walls.push(w)}
 floor=new THREE.Mesh(new THREE.PlaneGeometry(G,G),new THREE.MeshStandardMaterial({color:0x10161c}));floor.rotation.x=-Math.PI/2;S.add(floor);
 px=1-o;pz=1-o;ex.position.set(G-2-o,.05,G-2-o);exL.position.set(G-2-o,.6,G-2-o);pulses=[]}
function wallAt(x,z){const gx=Math.round(x+o),gz=Math.round(z+o);return gz<0||gx<0||gz>=G||gx>=G||grid[gz][gx]===1}
function free(x,z){const r=.26;return!wallAt(x-r,z-r)&&!wallAt(x+r,z-r)&&!wallAt(x-r,z+r)&&!wallAt(x+r,z+r)}
function ping(){if(st!=='play'||pcd>0||!ok())return;pulses.push({x:px,z:pz,t:0});pcd=.55;beep(1200,.25,'sine',.08);setTimeout(()=>beep(900,.2,'sine',.03),180)}
function hudT(){hud.textContent='Mazes '+lvl+'  ·  '+Math.ceil(time)+'s'}
function start(){lvl=0;time=90;build(5);st='play';MIV.start();hudT()}
addEventListener('keydown',e=>{if(e.code==='Space')ping()});
addEventListener('pointerup',()=>{if(Math.hypot(P.sx-P.ox,P.sy-P.oy)<10)ping()});
build(5);show('Echo Maze','Pitch dark. Tap or Space sends a sonar pulse that lights the walls. Drag or WASD to move. Find the green exit.');begin(start);
loop(dt=>{
 if(st==='play'){time-=dt;pcd=Math.max(0,pcd-dt);const j=joy(),sp=3.2;const nx=px+j.x*sp*dt,nz=pz+j.z*sp*dt;if(free(nx,pz))px=nx;if(free(px,nz))pz=nz;
  if(Math.hypot(px-ex.position.x,pz-ex.position.z)<.45){lvl++;time+=20;beep(660,.15,'triangle');setTimeout(()=>beep(990,.2,'triangle'),120);build(Math.min(12,5+lvl));MIV.score(lvl)}
  if(time<=0){st='over';MIV.over(lvl);show(lvl+' mazes escaped','Tap to dive back into the dark');begin(start)}hudT()}
 pulses.forEach(p=>p.t+=dt);pulses=pulses.filter(p=>p.t<1.8);
 for(const w of walls){let v=0;for(const p of pulses){const d=Math.hypot(w.position.x-p.x,w.position.z-p.z),rr=p.t*9;v=Math.max(v,Math.max(0,1-Math.abs(d-rr)/1.3)*(1-p.t/1.8))}w.mem=Math.max(w.mem-dt*.35,v);w.material.emissiveIntensity=w.mem*.9}
 me.position.set(px,.3,pz);pl.position.set(px,.8,pz);ex.rotation.y+=dt;
 C.position.set(px,8.5,pz+4.2);C.lookAt(px,0,pz)});