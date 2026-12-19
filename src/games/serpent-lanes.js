// Serpent Arena — slither, eat orbs and grow; make rivals crash into your body and feast on their remains. Hold to boost.
S.background=new THREE.Color(0x1b1840);S.fog=new THREE.Fog(0x1b1840,30,70);
S.add(new THREE.HemisphereLight(0xffffff,0x443388,1));const sun=new THREE.DirectionalLight(0xffffff,.6);sun.position.set(4,14,6);S.add(sun);
const AR=34;
const floor=new THREE.Mesh(new THREE.CircleGeometry(AR,64),mat(0x2a2560,{flatShading:false}));floor.rotation.x=-Math.PI/2;S.add(floor);
const grid=new THREE.Group();for(let i=-AR;i<=AR;i+=2){[0,1].forEach(o=>{const l=new THREE.Mesh(new THREE.PlaneGeometry(o?.03:AR*2,o?AR*2:.03),new THREE.MeshBasicMaterial({color:0x3a3480}));l.rotation.x=-Math.PI/2;l.position.set(o?i:0,.003,o?0:i);grid.add(l)})}S.add(grid);
const edge=new THREE.Mesh(new THREE.TorusGeometry(AR,.25,8,90),new THREE.MeshBasicMaterial({color:0xff4f9a}));edge.rotation.x=Math.PI/2;S.add(edge);
const ORBN=360,orbG=new THREE.SphereGeometry(.16,8,6);const orbs=new THREE.InstancedMesh(orbG,new THREE.MeshBasicMaterial(),ORBN+400);orbs.frustumCulled=false;S.add(orbs);
const OC=[0xff4f9a,0xffd23f,0x3dd6ff,0x7dff9a,0xb98cff,0xff9a3d];const ob=[];const col=new THREE.Color(),dm=new THREE.Object3D();
function addOrb(x,z,v,c){if(ob.length>=ORBN+400)return;ob.push({x:x,z:z,v:v||1,c:c==null?OC[Math.floor(Math.random()*OC.length)]:c,ph:Math.random()*6})}
function rndOrb(){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*(AR-1);addOrb(Math.cos(a)*r,Math.sin(a)*r)}
const SNC=[[0xff4f9a,0xffc2dc],[0x3d7bff,0xa9c6ff],[0x2fc77a,0xa8ecc9],[0xffc93d,0xfff0a8],[0x9b6bff,0xd9c9ff],[0xff8a3d,0xffd0a6],[0x3dd6ff,0xb8f3ff],[0xff3d5a,0xffb3be],[0xe0e0ff,0xffffff]];
const NAMES=['You','Zip','Noodle','Viper','Slinky','Mamba','Twist','Kaa','Ziggy'];
const MAXSEG=220,segG=new THREE.SphereGeometry(.34,12,9);
function mkSnake(i,x,z){const im=new THREE.InstancedMesh(segG,new THREE.MeshStandardMaterial({roughness:.4}),MAXSEG);im.frustumCulled=false;S.add(im);
 const head=new THREE.Group();const hm=new THREE.Mesh(new THREE.SphereGeometry(.42,16,12),new THREE.MeshStandardMaterial({color:SNC[i][0],roughness:.35}));hm.scale.set(1,.8,1.15);head.add(hm);
 [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),new THREE.MeshBasicMaterial({color:0xffffff}));e.position.set(s*.18,.2,.25);head.add(e);const p=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),new THREE.MeshBasicMaterial({color:0x111111}));p.position.set(s*.18,.24,.35);head.add(p)});S.add(head);
 const sn={i:i,x:x,z:z,a:Math.random()*6.28,ta:0,mass:12,path:[],im:im,head:head,alive:true,boost:false,resp:0,kills:0,ai:{t:0,mode:'eat'}};for(let k=0;k<80;k++)sn.path.push([x,z]);sn.ta=sn.a;return sn}
let snakes=[],st='menu',kills=0,bestLen=0,deadT=0;
const segs=sn=>Math.min(MAXSEG,Math.floor(8+sn.mass*.9)),rad=sn=>.34*(1+Math.min(1.4,sn.mass/160)),spacing=sn=>.32*(1+Math.min(1.4,sn.mass/160));
function segPos(sn,k){const sp=spacing(sn);const idx=Math.min(sn.path.length-1,Math.floor(k*sp/.08));return sn.path[idx]}
function kill(sn,by){if(!sn.alive)return;sn.alive=false;const n=segs(sn);for(let k=0;k<n;k+=2){const p=segPos(sn,k);addOrb(p[0]+(Math.random()-.5)*.6,p[1]+(Math.random()-.5)*.6,3,SNC[sn.i][0])}sn.head.visible=false;sn.im.visible=false;
 MIV.fx(new THREE.Vector3(sn.x,.4,sn.z),[SNC[sn.i][0],0xffffff],30,6);if(by&&by.i===0){kills++;say('You took down '+NAMES[sn.i]+'!','#ff4f9a',1000);beep(880,.15,'triangle');setTimeout(()=>beep(1320,.15,'triangle'),100);shake=.15}
 if(sn.i===0){st='over';shake=.45;beep(110,.6,'sawtooth',.1);const sc=Math.round(bestLen)+kills*100;MIV.over(sc);setTimeout(()=>{show('Score '+sc,'Longest: '+Math.round(bestLen)+' · Takedowns: '+kills+'. '+(by?'You ran into '+NAMES[by.i]+'.':'You hit the wall.')+' Tap to play again.');begin(start)},800)}else sn.resp=2.5}
function respawn(sn){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*(AR-6);sn.x=Math.cos(a)*r;sn.z=Math.sin(a)*r;sn.mass=12+Math.random()*30;sn.path=[];for(let k=0;k<200;k++)sn.path.push([sn.x,sn.z]);sn.alive=true;sn.head.visible=true;sn.im.visible=true}
function ai(sn,dt){sn.ai.t-=dt;const me=snakes[0];let danger=null,dd=4+rad(sn)*3;
 for(const o of snakes){if(!o.alive)continue;const n=segs(o);for(let k=(o===sn?14:0);k<n;k+=3){const p=segPos(o,k);const dx=p[0]-sn.x,dz=p[1]-sn.z;const d=Math.hypot(dx,dz);if(d<dd){const ahead=(dx*Math.cos(sn.a)+dz*Math.sin(sn.a))>0;if(ahead){dd=d;danger=p}}}}
 if(Math.hypot(sn.x,sn.z)>AR-4){sn.ta=Math.atan2(-sn.z,-sn.x);sn.boost=false;return}
 if(danger){sn.ta=Math.atan2(sn.z-danger[1],sn.x-danger[0])+(Math.random()-.5);sn.boost=dd<2&&sn.mass>20;return}
 sn.boost=false;
 if(me.alive&&sn.i%3===0&&sn.mass>me.mass*.6){const hx=me.x+Math.cos(me.a)*4,hz=me.z+Math.sin(me.a)*4;if(Math.hypot(hx-sn.x,hz-sn.z)<14){sn.ta=Math.atan2(hz-sn.z,hx-sn.x);sn.boost=Math.hypot(hx-sn.x,hz-sn.z)<6&&sn.mass>25;return}}
 if(sn.ai.t<=0){sn.ai.t=.3;let best=null,bd=1e9;for(let k=0;k<ob.length;k+=2){const o=ob[k];const d=(o.x-sn.x)**2+(o.z-sn.z)**2-o.v*6;if(d<bd){bd=d;best=o}}if(best)sn.ta=Math.atan2(best.z-sn.z,best.x-sn.x)}}
function move(sn,dt){if(!sn.alive){sn.resp-=dt;if(sn.resp<=0&&sn.i>0)respawn(sn);return}
 const tr=3.2/(1+sn.mass/250);let da=((sn.ta-sn.a+Math.PI*3)%(Math.PI*2))-Math.PI;sn.a+=Math.max(-tr*dt,Math.min(tr*dt,da));
 const boosting=sn.boost&&sn.mass>14;const sp=(boosting?9:4.6)*(1-Math.min(.25,sn.mass/1200));
 if(boosting){sn.mass-=dt*3;sn.bt=(sn.bt||0)+dt;if(sn.bt>.12){sn.bt=0;const p=segPos(sn,segs(sn)-1);addOrb(p[0],p[1],.8,SNC[sn.i][0])}}
 const d=sp*dt;sn.x+=Math.cos(sn.a)*d;sn.z+=Math.sin(sn.a)*d;let moved=d;while(moved>0){sn.path.unshift([sn.x,sn.z]);moved-=.08}const need=Math.ceil(segs(sn)*spacing(sn)/.08)+4;if(sn.path.length>need)sn.path.length=need;
 if(Math.hypot(sn.x,sn.z)>AR-.3){kill(sn,null);return}
 // eat
 const R2=(rad(sn)+.55)**2;for(let k=ob.length-1;k>=0;k--){const o=ob[k];const dx=o.x-sn.x,dz=o.z-sn.z;if(dx*dx+dz*dz<R2){sn.mass+=o.v;ob.splice(k,1);if(sn.i===0){if(o.v>=3)beep(900+Math.random()*300,.04,'sine',.05)}}else if(sn.i===0&&dx*dx+dz*dz<9){o.x-=dx*dt*3;o.z-=dz*dt*3}}
 // collide head with other bodies
 for(const o of snakes){if(o===sn||!o.alive)continue;const n=segs(o),r=rad(sn)*.8+rad(o)*.9;for(let k=0;k<n;k+=1){const p=segPos(o,k);if(Math.abs(p[0]-sn.x)>r||Math.abs(p[1]-sn.z)>r)continue;if((p[0]-sn.x)**2+(p[1]-sn.z)**2<r*r){kill(sn,o);if(o.i===0||sn.i===0){}return}}}}
function draw(t){let n=0;for(const o of ob){dm.position.set(o.x,.2+Math.sin(t*3+o.ph)*.05,o.z);dm.scale.setScalar(o.v>=3?1.8:o.v<1?.8:1);dm.updateMatrix();orbs.setMatrixAt(n,dm.matrix);orbs.setColorAt(n,col.set(o.c));n++}orbs.count=n;orbs.instanceMatrix.needsUpdate=true;if(orbs.instanceColor)orbs.instanceColor.needsUpdate=true;
 for(const sn of snakes){if(!sn.alive)continue;const n2=segs(sn),r=rad(sn);for(let k=0;k<n2;k++){const p=segPos(sn,k);dm.position.set(p[0],r*.75,p[1]);dm.scale.setScalar(r/.34*(1-k/n2*.35));dm.updateMatrix();sn.im.setMatrixAt(k,dm.matrix);sn.im.setColorAt(k,col.set(SNC[sn.i][(Math.floor(k/3)%2)]))}
  sn.im.count=n2;sn.im.instanceMatrix.needsUpdate=true;if(sn.im.instanceColor)sn.im.instanceColor.needsUpdate=true;sn.head.position.set(sn.x,r*.85,sn.z);sn.head.rotation.y=-sn.a+Math.PI/2;sn.head.scale.setScalar(r/.34)}}
function rank(){const L=snakes.filter(s=>s.alive).sort((a,b)=>b.mass-a.mass);return L.indexOf(snakes[0])+1}
function hudT(){const me=snakes[0];bestLen=Math.max(bestLen,me.mass);hud.textContent='Length '+Math.round(me.mass)+' · Rank '+rank()+'/'+snakes.filter(s=>s.alive).length+' · Takedowns '+kills+(me.boost&&me.mass>14?' · Boost':'');MIV.score(Math.round(bestLen)+kills*100)}
function start(){snakes.forEach(s=>{S.remove(s.im);S.remove(s.head)});snakes=[];ob.length=0;for(let i=0;i<ORBN;i++)rndOrb();kills=0;bestLen=0;
 snakes.push(mkSnake(0,0,0));for(let i=1;i<9;i++){const sn=mkSnake(i,0,0);respawn(sn);sn.mass=10+i*8;snakes.push(sn)}st='play';MIV.start();hudT()}
addEventListener('pointermove',e=>{if(st!=='play')return;const dx=e.clientX-innerWidth/2,dy=e.clientY-innerHeight/2;if(Math.hypot(dx,dy)>14)snakes[0].ta=Math.atan2(dy,dx)});
addEventListener('pointerdown',e=>{if(st==='play'){const dx=e.clientX-innerWidth/2,dy=e.clientY-innerHeight/2;snakes[0].ta=Math.atan2(dy,dx);if(e.pointerType==='mouse')snakes[0].boost=true;else{clearTimeout(holdT);holdT=setTimeout(()=>{if(P.down)snakes[0].boost=true},220)}}});
let holdT=null;addEventListener('pointerup',()=>{clearTimeout(holdT);if(snakes[0])snakes[0].boost=false});
addEventListener('keydown',e=>{if(e.code==='Space'&&snakes[0])snakes[0].boost=true});addEventListener('keyup',e=>{if(e.code==='Space'&&snakes[0])snakes[0].boost=false});
for(let i=0;i<ORBN;i++)rndOrb();snakes.push(mkSnake(0,0,0));for(let i=1;i<9;i++){const sn=mkSnake(i,0,0);respawn(sn);snakes.push(sn)}
show('Serpent Arena','Steer with the mouse, a finger or the arrow keys. Eat orbs to grow. Hold the mouse button, a finger or Space to boost (it costs length). If your head touches another snake you are out, but if theirs touches you, they burst into a feast of orbs.');begin(start);
let ht=0;
loop((dt,t)=>{
 if(st==='play'){const me=snakes[0];const k=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(k)me.ta=me.a+k*.6;
  snakes.forEach((s,i)=>{if(i&&s.alive)ai(s,dt)});snakes.forEach(s=>move(s,dt));while(ob.length<ORBN)rndOrb();ht+=dt;if(ht>.25){ht=0;hudT()}}
 else snakes.forEach((s,i)=>{if(i&&s.alive){ai(s,dt);move(s,dt)}});
 draw(t);
 const me=snakes[0]||{x:0,z:0,mass:12};const zoom=12+Math.min(16,me.mass*.05);C.position.x+=(me.x-C.position.x)*Math.min(1,dt*5);C.position.z+=(me.z+zoom*.45-C.position.z)*Math.min(1,dt*5);C.position.y+=(zoom-C.position.y)*Math.min(1,dt*2);C.lookAt(C.position.x,0,C.position.z-zoom*.45);
});
