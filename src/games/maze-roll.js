S.background=new THREE.Color(0x3a2416);lights(1.1);
const board=new THREE.Group();S.add(board);
const wood=mat(0xc8935a),dark=mat(0x8a5a32);
let walls=[],holes=[],objs=[],st='menu',lvl=0,lives=3,bx=0,bz=0,vx=0,vz=0,tx=0,tz=0,gx=0,gz=0,W=0,H=0,fallT=0,time=0;
const ball=new THREE.Mesh(new THREE.SphereGeometry(.32,20,14),new THREE.MeshStandardMaterial({color:0xdfe6f0,metalness:.85,roughness:.15}));board.add(ball);
const goal=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.06,24),new THREE.MeshBasicMaterial({color:0x3dff8a}));board.add(goal);
function build(){objs.forEach(o=>board.remove(o));objs=[];walls=[];holes=[];const n=3+Math.min(5,lvl),cell=2.2;W=n*cell;H=n*cell;
 const base=new THREE.Mesh(new THREE.BoxGeometry(W+.8,.4,H+.8),wood);base.position.y=-.2;board.add(base);objs.push(base);
 const g=[];for(let y=0;y<2*n+1;y++){g.push([]);for(let x=0;x<2*n+1;x++)g[y].push(1)}const stk=[[1,1]];g[1][1]=0;
 while(stk.length){const c=stk[stk.length-1];const nb=[[2,0],[-2,0],[0,2],[0,-2]].map(d=>[c[0]+d[0],c[1]+d[1]]).filter(p=>p[0]>0&&p[1]>0&&p[0]<2*n&&p[1]<2*n&&g[p[1]][p[0]]);if(!nb.length){stk.pop();continue}const p=nb[Math.floor(Math.random()*nb.length)];g[(c[1]+p[1])/2][(c[0]+p[0])/2]=0;g[p[1]][p[0]]=0;stk.push(p)}
 for(let i=0;i<n*n*.3;i++){const x=1+2*Math.floor(Math.random()*n),y=1+2*Math.floor(Math.random()*n),d=[[1,0],[0,1]][Math.floor(Math.random()*2)];const wx=x+d[0],wy=y+d[1];if(wx<2*n&&wy<2*n)g[wy][wx]=0}
 const half=cell/2,T=.28;const cx=i=>(i/2)*cell-W/2,addW=(x0,z0,x1,z1)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(Math.max(T,x1-x0),.55,Math.max(T,z1-z0)),dark);m.position.set((x0+x1)/2,.27,(z0+z1)/2);board.add(m);objs.push(m);walls.push({x0:x0-(x1-x0<T?T/2:0),x1:x1+(x1-x0<T?T/2:0),z0:z0-(z1-z0<T?T/2:0),z1:z1+(z1-z0<T?T/2:0)})};
 for(let y=0;y<2*n+1;y++)for(let x=0;x<2*n+1;x++){if(!g[y][x])continue;if(y%2===0&&x%2===1)addW(cx(x-1),cx(y),cx(x+1),cx(y));if(y%2===1&&x%2===0)addW(cx(x),cx(y-1),cx(x),cx(y+1))}
 const cells=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)cells.push([i,j]);const hc=Math.min(cells.length-3,2+lvl*2);
 for(let k=0;k<hc;k++){const [i,j]=cells[Math.floor(Math.random()*cells.length)];if((i===0&&j===0)||(i===n-1&&j===n-1))continue;const hx=-W/2+half+i*cell+(Math.random()-.5)*.7,hz=-H/2+half+j*cell+(Math.random()-.5)*.7;if(holes.some(h=>Math.hypot(h.x-hx,h.z-hz)<1.2))continue;
  const m=new THREE.Mesh(new THREE.CircleGeometry(.42,24),new THREE.MeshBasicMaterial({color:0x140a04}));m.rotation.x=-Math.PI/2;m.position.set(hx,.011,hz);board.add(m);objs.push(m);const r=new THREE.Mesh(new THREE.TorusGeometry(.44,.04,6,24),mat(0x5a3a1c));r.rotation.x=Math.PI/2;r.position.set(hx,.02,hz);board.add(r);objs.push(r);holes.push({x:hx,z:hz})}
 gx=W/2-half;gz=H/2-half;goal.position.set(gx,.03,gz);resetBall();time=Math.max(30,40+n*8);hudT()}
function resetBall(){bx=-W/2+1.1;bz=-H/2+1.1;vx=0;vz=0;fallT=0;ball.position.set(bx,.32,bz);ball.visible=true}
function hudT(){hud.textContent='Level '+(lvl+1)+'   ·   '+'●'.repeat(lives)+'   ·   '+Math.ceil(time)+'s'}
let dragO=null;addEventListener('pointerdown',()=>{dragO={x:P.sx,y:P.sy,tx:tx,tz:tz}});addEventListener('pointerup',()=>{dragO=null});
function start(){lvl=0;lives=3;st='play';build();MIV.start()}
build();show('Maze Roll','Tilt the board with arrows/WASD or by dragging, and roll the marble to the green hole. Avoid the dark holes. Three marbles.');begin(start);
loop(dt=>{
 const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),kz=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
 if(dragO&&P.down){tx=Math.max(-.22,Math.min(.22,dragO.tx+(P.sx-dragO.x)*.0025));tz=Math.max(-.22,Math.min(.22,dragO.tz+(P.sy-dragO.y)*.0025))}else if(kx||kz){tx+=(kx*.2-tx)*Math.min(1,dt*6);tz+=(kz*.2-tz)*Math.min(1,dt*6)}else if(!P.down){tx*=1-dt*2;tz*=1-dt*2}
 board.rotation.z=-tx;board.rotation.x=tz;
 if(st==='play'&&fallT===0){time-=dt;vx+=Math.sin(tx)*22*dt;vz+=Math.sin(tz)*22*dt;vx*=1-dt*.6;vz*=1-dt*.6;const steps=4;for(let s=0;s<steps;s++){bx+=vx*dt/steps;bz+=vz*dt/steps;
   for(const w of walls){const cx=Math.max(w.x0,Math.min(bx,w.x1)),cz=Math.max(w.z0,Math.min(bz,w.z1)),dx=bx-cx,dz=bz-cz,d=Math.hypot(dx,dz);if(d<.32&&d>0){const nx=dx/d,nz=dz/d;bx=cx+nx*.32;bz=cz+nz*.32;const vn=vx*nx+vz*nz;if(vn<0){vx-=1.5*vn*nx;vz-=1.5*vn*nz;if(vn<-2)beep(200,.03,'sine',.04)}}}
   const lim=W/2-.32;if(Math.abs(bx)>lim){bx=Math.sign(bx)*lim;vx*=-.5}if(Math.abs(bz)>H/2-.32){bz=Math.sign(bz)*(H/2-.32);vz*=-.5}}
  ball.position.set(bx,.32,bz);ball.rotation.z-=vx*dt/.32;ball.rotation.x+=vz*dt/.32;
  if(Math.hypot(bx-gx,bz-gz)<.4){lvl++;beep(784,.15,'triangle');setTimeout(()=>beep(1046,.2,'triangle'),120);MIV.score(lvl);build()}
  else for(const h of holes)if(Math.hypot(bx-h.x,bz-h.z)<.36){fallT=.001;beep(260,.5,'sine',.1);break}
  if(time<=0&&st==='play'){st='over';MIV.over(lvl);show(lvl+' boards cleared','Out of time · tap to roll again');begin(start)}else hudT()}
 if(fallT>0){fallT+=dt;ball.position.y-=dt*3;if(fallT>.6){lives--;if(lives<=0){st='over';ball.visible=false;MIV.over(lvl);show(lvl+' boards cleared','Out of marbles · tap to roll again');begin(start);fallT=0}else{resetBall();hudT()}}}
 const asp=C.aspect,d=Math.max(W,H)*(asp<1?1.3/asp:1.05)+3;C.position.set(0,d,d*.42);C.lookAt(0,0,0)});