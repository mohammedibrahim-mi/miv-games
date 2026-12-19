// Turf Paint — leave your zone to draw a trail, return to claim everything inside. Cut rivals' trails to knock them out; protect your own.
S.background=new THREE.Color(0xf3eefe);S.fog=new THREE.Fog(0xf3eefe,26,60);
S.add(new THREE.HemisphereLight(0xffffff,0xccbbee,1));const sun=new THREE.DirectionalLight(0xffffff,.6);sun.position.set(4,12,6);S.add(sun);
const N=64,CS=.5,HW=N*CS/2;
const own=new Int8Array(N*N),trail=new Int8Array(N*N);
const COLS=[null,['#e8287a','#ff8fbf'],['#2b62e0','#86a9ff'],['#17a862','#7fdcaa'],['#e87a14','#ffb877'],['#7a45f0','#b99bff']];
const cv=document.createElement('canvas');cv.width=N*4;cv.height=N*4;const cx=cv.getContext('2d');const tex=new THREE.CanvasTexture(cv);tex.magFilter=THREE.NearestFilter;
const board=new THREE.Mesh(new THREE.PlaneGeometry(N*CS,N*CS),new THREE.MeshBasicMaterial({map:tex}));board.rotation.x=-Math.PI/2;S.add(board);
const rimB=new THREE.Mesh(new THREE.BoxGeometry(N*CS+.6,.4,N*CS+.6),mat(0xd9ccff));rimB.position.y=-.21;S.add(rimB);
function draw(){cx.fillStyle='#f4f0ff';cx.fillRect(0,0,cv.width,cv.height);cx.fillStyle='rgba(120,100,200,.08)';for(let i=0;i<N;i++)for(let j=(i%2);j<N;j+=2)cx.fillRect(i*4,j*4,4,4);
 for(let i=0;i<N*N;i++){const o=own[i],t=trail[i];if(o){cx.fillStyle=COLS[o][1];cx.fillRect((i%N)*4,Math.floor(i/N)*4,4,4)}if(t){cx.fillStyle=COLS[t][0];cx.fillRect((i%N)*4,Math.floor(i/N)*4,4,4)}}tex.needsUpdate=true}
function paintCell(i){const o=own[i],t=trail[i];cx.fillStyle=o?COLS[o][1]:(((i%N)+Math.floor(i/N))%2?'#ece6fb':'#f4f0ff');cx.fillRect((i%N)*4,Math.floor(i/N)*4,4,4);if(t){cx.fillStyle=COLS[t][0];cx.fillRect((i%N)*4,Math.floor(i/N)*4,4,4)}tex.needsUpdate=true}
const cellOf=(x,z)=>{const i=Math.floor((x+HW)/CS),j=Math.floor((z+HW)/CS);return i<0||j<0||i>=N||j>=N?-1:j*N+i};
const ctr=i=>[(i%N)*CS-HW+CS/2,Math.floor(i/N)*CS-HW+CS/2];
let ents=[],st='menu',kills=0,bestPct=0,tick=0,dirty=false;
function mkEnt(id,x,z){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CylinderGeometry(.34,.38,.3,20),mat(new THREE.Color(COLS[id][0]).getHex(),{flatShading:false}));body.position.y=.15;g.add(body);
 const top=new THREE.Mesh(new THREE.SphereGeometry(.22,14,10),mat(0xffffff,{flatShading:false}));top.position.y=.36;g.add(top);const eye=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:0x1d1745}));eye.position.set(0,.42,.2);g.add(eye);
 S.add(g);const e={id:id,x:x,z:z,a:Math.random()*6.28,ta:0,sp:id===1?3.4:3.0,cell:-1,path:[],alive:true,m:g,ai:{wp:[],aggr:id>=4},resp:0,area:0};claimSquare(e);return e}
function claimSquare(e){const c=cellOf(e.x,e.z),ci=c%N,cj=Math.floor(c/N);for(let j=cj-2;j<=cj+2;j++)for(let i=ci-2;i<=ci+2;i++)if(i>=0&&j>=0&&i<N&&j<N){own[j*N+i]=e.id}e.cell=c;dirty=true}
function capture(e){const wall=new Uint8Array(N*N);for(let i=0;i<N*N;i++)if(own[i]===e.id||trail[i]===e.id)wall[i]=1;
 const seen=new Uint8Array(N*N),q=[];for(let i=0;i<N;i++){[i,(N-1)*N+i,i*N,i*N+N-1].forEach(k=>{if(!wall[k]&&!seen[k]){seen[k]=1;q.push(k)}})}
 while(q.length){const k=q.pop(),x=k%N,y=(k/N)|0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{const nx=x+d[0],ny=y+d[1];if(nx<0||ny<0||nx>=N||ny>=N)return;const n=ny*N+nx;if(!wall[n]&&!seen[n]){seen[n]=1;q.push(n)}})}
 let gained=0;for(let i=0;i<N*N;i++){if(!seen[i]&&own[i]!==e.id){own[i]=e.id;gained++}if(trail[i]===e.id)trail[i]=0}e.path=[];dirty=true;return gained}
function kill(e,by){if(!e.alive)return;e.alive=false;e.path.forEach(i=>{if(trail[i]===e.id)trail[i]=0});e.path=[];for(let i=0;i<N*N;i++)if(own[i]===e.id)own[i]=0;dirty=true;
 MIV.fx(new THREE.Vector3(e.x,.4,e.z),[new THREE.Color(COLS[e.id][0]).getHex(),0xffffff],30,5);e.m.visible=false;
 if(e.id===1){lose(by)}else{if(by&&by.id===1){kills++;say('Knocked out! +50','#ff4f9a',800);beep(880,.15,'triangle')}e.resp=3}}
function respawn(e){let x,z,g=0;do{x=(Math.random()-.5)*(N*CS-8);z=(Math.random()-.5)*(N*CS-8);g++}while(g<40&&own[cellOf(x,z)]);e.x=x;e.z=z;e.alive=true;e.m.visible=true;e.path=[];e.ai.wp=[];claimSquare(e)}
function pct(id){let c=0;for(let i=0;i<N*N;i++)if(own[i]===id)c++;return c/(N*N)*100}
function lose(by){st='over';shake=.4;beep(110,.6,'sawtooth',.1);const sc=Math.round(bestPct*10)+kills*50;MIV.over(sc);
 show('Score '+sc,'Best territory '+bestPct.toFixed(1)+'% and '+kills+' knockouts. '+(by?(by.id===1?'You crossed your own trail.':'A rival cut your trail.'):'')+' Tap to play again.');begin(start)}
function aiThink(e){const me=ents[0];const inHome=own[e.cell]===e.id;
 if(e.ai.aggr&&me.alive&&me.path.length>3){let best=null,bd=60;me.path.forEach(i=>{const p=ctr(i);const d=Math.hypot(p[0]-e.x,p[1]-e.z);if(d<bd){bd=d;best=p}});if(best&&bd<7){e.ai.wp=[best];return}}
 if(e.path.length>26&&e.ai.wp.length>1)e.ai.wp=e.ai.wp.slice(-1);
 if(!e.ai.wp.length){if(inHome||!e.path.length){const a=Math.random()*6.28,d=3+Math.random()*4,b=a+(Math.random()<.5?1.57:-1.57),w=2+Math.random()*3;const p1=[e.x+Math.cos(a)*d,e.z+Math.sin(a)*d],p2=[p1[0]+Math.cos(b)*w,p1[1]+Math.sin(b)*w];
   let hc=null,hd=1e9;for(let i=0;i<N*N;i+=3)if(own[i]===e.id){const p=ctr(i);const dd=Math.hypot(p[0]-p2[0],p[1]-p2[1]);if(dd<hd){hd=dd;hc=p}}e.ai.wp=[p1,p2,hc||[e.x,e.z]]}
  else{let hc=null,hd=1e9;for(let i=0;i<N*N;i+=2)if(own[i]===e.id){const p=ctr(i);const dd=Math.hypot(p[0]-e.x,p[1]-e.z);if(dd<hd){hd=dd;hc=p}}e.ai.wp=[hc||[0,0]]}}
 const w=e.ai.wp[0];if(w){e.ta=Math.atan2(w[1]-e.z,w[0]-e.x);if(Math.hypot(w[0]-e.x,w[1]-e.z)<.6)e.ai.wp.shift()}}
function step(e,dt){if(!e.alive){if(e.id!==1){e.resp-=dt;if(e.resp<=0)respawn(e)}return}
 let da=((e.ta-e.a+Math.PI*3)%(Math.PI*2))-Math.PI;e.a+=Math.max(-dt*5,Math.min(dt*5,da));
 const nx=e.x+Math.cos(e.a)*e.sp*dt,nz=e.z+Math.sin(e.a)*e.sp*dt;if(Math.abs(nx)>HW-.2||Math.abs(nz)>HW-.2){e.a+=Math.PI/2;e.ta=e.a;e.ai.wp=[];return}e.x=nx;e.z=nz;
 const c=cellOf(e.x,e.z);if(c<0||c===e.cell)return;const prev=e.cell;e.cell=c;
 if(trail[c]&&trail[c]!==e.id){const v=ents[trail[c]-1];kill(v,e)}
 if(own[c]===e.id){if(e.path.length){const g=capture(e);if(e.id===1&&g>0){beep(500+Math.min(g,200)*3,.15,'triangle',.1);say('+'+g+' tiles','#ff4f9a',600);MIV.fx(new THREE.Vector3(e.x,.4,e.z),[0xff4f9a,0xffffff,0xffc2dc],Math.min(40,10+g/4),4)}}}
 else{if(trail[c]===e.id&&c!==prev){kill(e,e);return}trail[c]=e.id;e.path.push(c);paintCell(c)}}
function hudT(){const p=pct(1);bestPct=Math.max(bestPct,p);hud.textContent='Territory '+p.toFixed(1)+'% · Knockouts '+kills+' · Rivals '+ents.slice(1).filter(e=>e.alive).length+(ents[0].path.length?' · Trail '+ents[0].path.length:'');MIV.score(Math.round(bestPct*10)+kills*50)}
function start(){own.fill(0);trail.fill(0);ents.forEach(e=>S.remove(e.m));ents=[];kills=0;bestPct=0;ents.push(mkEnt(1,0,0));[[-9,-9],[9,-9],[-9,9],[9,9]].forEach((p,i)=>ents.push(mkEnt(i+2,p[0],p[1])));draw();st='play';MIV.start();hudT()}
let pd=null;addEventListener('pointerdown',e=>{pd=[e.clientX,e.clientY]});addEventListener('pointerup',()=>pd=null);
addEventListener('pointermove',e=>{if(st!=='play'||!e.buttons)return;const dx=e.clientX-innerWidth/2,dy=e.clientY-innerHeight/2;if(Math.hypot(dx,dy)>20)ents[0].ta=Math.atan2(dy,dx)});
own.fill(0);ents.push(mkEnt(1,0,0));[[-9,-9],[9,-9],[-9,9],[9,9]].forEach((p,i)=>ents.push(mkEnt(i+2,p[0],p[1])));draw();
show('Turf Paint','Steer with the arrow keys, or hold and drag toward where you want to go. Leave your colour to draw a trail, then come home to claim everything inside the loop. Run into a rival\'s trail to knock them out, but if anyone crosses yours (you included) you are out.');begin(start);
loop((dt,t)=>{
 if(st==='play'){const k=joy();if(Math.abs(k.x)+Math.abs(k.z)>.2&&!P.down)ents[0].ta=Math.atan2(k.z,k.x);
  tick+=dt;if(tick>.12){tick=0;ents.slice(1).forEach(e=>{if(e.alive)aiThink(e)})}
  ents.forEach(e=>step(e,dt));if(dirty){draw();dirty=false}
  if(Math.floor(t*3)!==ents.hd){ents.hd=Math.floor(t*3);hudT()}}
 ents.forEach(e=>{e.m.position.set(e.x,0,e.z);e.m.rotation.y=-e.a+Math.PI/2;e.m.position.y=Math.abs(Math.sin(t*10+e.id))*.06});
 const p=ents[0];C.position.x+=(p.x-C.position.x)*Math.min(1,dt*4);C.position.z+=(p.z+9-C.position.z)*Math.min(1,dt*4);C.position.y=13;C.lookAt(C.position.x,0,C.position.z-9);
});
