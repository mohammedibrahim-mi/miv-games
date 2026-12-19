S.background=new THREE.Color(0x9fd8ff);S.fog=new THREE.Fog(0x9fd8ff,60,180);lights(1);
const gr=new THREE.Mesh(new THREE.PlaneGeometry(400,400),mat(0x7cc35a));gr.rotation.x=-Math.PI/2;S.add(gr);
const N=80,TW=9;const ctr=[];for(let i=0;i<N;i++){const a=i/N*Math.PI*2;const r=45+10*Math.sin(a*3)+6*Math.cos(a*2);ctr.push(new THREE.Vector3(Math.cos(a)*r,0,Math.sin(a)*r*.75))}
for(let i=0;i<N;i++){const a=ctr[i],b=ctr[(i+1)%N];const L=a.distanceTo(b)+.6;const s=new THREE.Mesh(new THREE.BoxGeometry(TW,.06,L),mat(0x4a4f5c));s.position.copy(a).add(b).multiplyScalar(.5);s.position.y=.02;s.lookAt(b.x,.02,b.z);S.add(s);
 [-1,1].forEach(sd=>{const c=new THREE.Mesh(new THREE.BoxGeometry(.6,.12,L),mat(i%2?0xff3b30:0xffffff));c.position.copy(s.position);c.rotation.copy(s.rotation);c.translateX(sd*(TW/2+.3));S.add(c)})}
const fin=new THREE.Mesh(new THREE.BoxGeometry(TW,.08,1.2),mat(0x141a3a));fin.position.copy(ctr[0]);fin.position.y=.05;fin.lookAt(ctr[1].x,.05,ctr[1].z);S.add(fin);
for(let i=0;i<40;i++){const a=Math.random()*Math.PI*2,r=Math.random()<.5?20+Math.random()*12:72+Math.random()*30;const t=new THREE.Mesh(new THREE.ConeGeometry(1.4,4,7),mat(0x2e9e5b));t.position.set(Math.cos(a)*r,2,Math.sin(a)*r*.75);S.add(t)}
function car(c,op){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.8,.55,3.8),new THREE.MeshStandardMaterial({color:c,flatShading:true,transparent:!!op,opacity:op||1}));b.position.y=.55;const t=new THREE.Mesh(new THREE.BoxGeometry(1.5,.45,1.7),new THREE.MeshStandardMaterial({color:0x141a3a,transparent:!!op,opacity:op||1}));t.position.set(0,1,-.2);g.add(b,t);S.add(g);return g}
const me=car(0xff3b5c),ghost=car(0x35e0ff,.4);ghost.visible=false;
let st='menu',x=0,z=0,h=0,v=0,lap=0,lt=0,best=Infinity,rec=[],bestRec=null,gi=0,seg=0,lastSeg=0,off=0,times=[];
function nearest(){let bi=0,bd=1e9;for(let i=0;i<N;i++){const d=(ctr[i].x-x)**2+(ctr[i].z-z)**2;if(d<bd){bd=d;bi=i}}return[bi,Math.sqrt(bd)]}
function reset(){x=ctr[0].x;z=ctr[0].z;const d=ctr[1].clone().sub(ctr[0]);h=Math.atan2(d.x,d.z);v=0;lap=0;lt=0;rec=[];seg=0;lastSeg=0;times=[]}
function hudT(){hud.textContent='Lap '+Math.min(3,lap+1)+'/3   ·   '+lt.toFixed(2)+' s   ·   Best '+(best<Infinity?best.toFixed(2)+' s':'—')+(off>0?'   ·   OFF TRACK':'')}
function start(){reset();st='play';ghost.visible=!!bestRec;MIV.start()}
reset();show('Ghost Lap','Three-lap time trial. Arrows/WASD or drag to drive. Your best lap comes back as a blue ghost car: beat it. Leaving the asphalt slows you down a lot.');begin(start);
loop(dt=>{
 if(st==='play'){lt+=dt;let f=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0),s=(keys.ArrowLeft||keys.KeyA?1:0)-(keys.ArrowRight||keys.KeyD?1:0);if(P.down){const j=joy();if(Math.hypot(j.x,j.z)>.2){const want=Math.atan2(j.x,j.z);const cam=h;s=Math.max(-1,Math.min(1,-j.x*1.5));f=j.z<.3?1:-.5}}
  const [si,dist]=nearest();off=dist>TW/2+.4?1:0;const top=off?9:30;v+=f*16*dt;v*=1-dt*(f?(off?1.6:.35):1.2);v=Math.max(-6,Math.min(top,v));h+=s*dt*2.2*Math.min(1,Math.abs(v)/6)*Math.sign(v||1);x+=Math.sin(h)*v*dt;z+=Math.cos(h)*v*dt;
  rec.push([x,z,h]);if(si!==lastSeg){if((si-lastSeg+N)%N<N/2)seg+=(si-lastSeg+N)%N;lastSeg=si}
  if(seg>=N-2&&si<4){seg=0;lap++;times.push(lt);const first=best===Infinity;if(lt<best){best=lt;bestRec=rec;say(first?'Lap '+lt.toFixed(2)+' s':'New best! '+lt.toFixed(2)+' s','#3dff8a',1200);beep(988,.25,'triangle')}else say('Lap '+lt.toFixed(2)+' s','#ffffff',1000);MIV.score(Math.max(0,Math.round(2000-best*40)));lt=0;rec=[];gi=0;ghost.visible=!!bestRec;
   if(lap>=3){st='over';MIV.over(Math.max(0,Math.round(2000-best*40)));show('Best lap '+best.toFixed(2)+' s','Laps: '+times.map(t=>t.toFixed(2)).join(', ')+' · tap to race your ghost again');begin(start)}}
  if(bestRec&&ghost.visible){gi=Math.min(bestRec.length-1,Math.floor(lt/dt));const g=bestRec[Math.min(bestRec.length-1,rec.length)];if(g){ghost.position.set(g[0],0,g[1]);ghost.rotation.y=g[2]}}
  hudT()}
 me.position.set(x,0,z);me.rotation.y=h;C.position.set(x-Math.sin(h)*9,5,z-Math.cos(h)*9);C.lookAt(x+Math.sin(h)*4,.8,z+Math.cos(h)*4)});