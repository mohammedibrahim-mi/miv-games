S.background=new THREE.Color(0xe6f2ff);S.fog=new THREE.Fog(0xe6f2ff,30,110);lights(1.05);
const SEG=6,NS=500;function cx(z){return 7*Math.sin(z*.012)+4*Math.sin(z*.031+1)}function surf(i){const k=Math.floor(i/22);const s=Math.sin(k*7.3)*1000;const r=s-Math.floor(s);return k<1?'asphalt':r<.45?'ice':r<.75?'snow':'asphalt'}
const SM={asphalt:mat(0x4a4f5c),ice:mat(0xbfe6ff,{roughness:.05,metalness:.2}),snow:mat(0xffffff)};const segs=[];
for(let i=0;i<NS;i++){const z=-i*SEG,z2=z-SEG;const a=new THREE.Vector3(cx(-z),0,z),b=new THREE.Vector3(cx(-z2),0,z2);const m=new THREE.Mesh(new THREE.BoxGeometry(7,.1,SEG+.4),SM[surf(i)]);m.position.copy(a).add(b).multiplyScalar(.5);m.lookAt(b.x,0,b.z);S.add(m);segs.push(m)
 if(i%3===0)[-1,1].forEach(sd=>{const t=new THREE.Mesh(new THREE.ConeGeometry(1.2,3.6,6),mat(0x2e7d4f));t.position.set(a.x+sd*(6+Math.random()*5),1.8,z);S.add(t);const cap=new THREE.Mesh(new THREE.ConeGeometry(.7,1.3,6),mat(0xffffff));cap.position.set(t.position.x,3.3,z);S.add(cap)})}
const snow=new THREE.Mesh(new THREE.PlaneGeometry(300,NS*SEG+100),mat(0xf6faff));snow.rotation.x=-Math.PI/2;snow.position.set(0,-.06,-NS*SEG/2);S.add(snow);
const flakes=[];for(let i=0;i<200;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.05,4,3),new THREE.MeshBasicMaterial({color:0xffffff}));f.position.set((Math.random()-.5)*30,Math.random()*12,-Math.random()*40);S.add(f);flakes.push(f)}
const car=new THREE.Group();const cb=new THREE.Mesh(new THREE.BoxGeometry(1.8,.6,3.8),mat(0x2f5bff,{roughness:.4}));cb.position.y=.6;const ct=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,1.8),mat(0x141a3a));ct.position.set(0,1.1,.2);car.add(cb,ct);
const chainM=[];[[-.9,1.2],[.9,1.2],[-.9,-1.2],[.9,-1.2]].forEach(p=>{const w=new THREE.Mesh(new THREE.TorusGeometry(.38,.08,6,14),mat(0xd0d4dc,{metalness:.8}));w.rotation.y=Math.PI/2;w.position.set(p[0],.38,p[1]);w.visible=false;car.add(w);chainM.push(w)});S.add(car);
let st='menu',z=0,x=0,vz=0,vx=0,chains=false,fitting=0,time=0,crashes=0,GOAL=NS*SEG-60;
const GRIP={asphalt:[9,1],ice:[1.3,.15],snow:[3.5,.5]},CH={asphalt:[3,.4],ice:[6,.9],snow:[7,.9]};
function hudT(){const s=surf(Math.floor(-z/SEG));hud.textContent=Math.floor(-z)+' / '+GOAL+' m   ·   '+time.toFixed(1)+' s   ·   '+Math.round(-vz*3.6)+' km/h   ·   '+s.toUpperCase()+(chains?' · chains ON':'')}
function toggle(){if(st!=='play'||fitting>0)return;if(Math.abs(vz)>1.5){say('Stop first to fit or remove chains','#fff',900);return}fitting=1.6;beep(300,.1,'square',.06);say(chains?'Removing chains…':'Fitting chains…','#ffd23f',1200)}
const pads={};const pb=btnBar([['◀',()=>{}],['▶',()=>{}],['CHAINS',toggle,'#d0d4dc'],['BRAKE',()=>{},'#ff5a5f'],['GAS',()=>{},'#3dff8a']],'left:12px;right:12px;bottom:14px;justify-content:space-between');[...pb.children].forEach((b,i)=>{const k=['L','R',null,'B','F'][i];if(!k)return;b.style.minWidth='60px';b.style.minHeight='58px';b.onpointerdown=e=>{e.stopPropagation();pads[k]=1};b.onpointerup=b.onpointerleave=e=>{e.stopPropagation();pads[k]=0}});
addEventListener('keydown',e=>{if(e.code==='KeyC'||e.code==='Space')toggle()});
function start(){z=0;x=cx(0);vz=0;vx=0;chains=false;fitting=0;time=0;crashes=0;chainM.forEach(c=>c.visible=false);st='play';MIV.start()}
x=cx(0);show('Snow Chains','Drive up the mountain pass as fast as you can. Up/W gas, Down/S brake, Left/Right steer. Blue ice and white snow are slippery: stop and fit chains (C/Space or CHAINS) for grip, but chains are slow on dry asphalt. Sliding off the road costs time.');begin(start);
loop((dt,t)=>{
 if(st==='play'){time+=dt;const s=surf(Math.max(0,Math.floor(-z/SEG)));const [acc,grip]=chains?CH[s]:GRIP[s];const maxV=chains?(s==='asphalt'?9:15):(s==='ice'?24:22);
  if(fitting>0){fitting-=dt;vz*=.9;vx*=.9;if(fitting<=0){chains=!chains;chainM.forEach(c=>c.visible=chains);beep(700,.1,'triangle')}}
  else{const g=keys.ArrowUp||keys.KeyW||pads.F,b=keys.ArrowDown||keys.KeyS||pads.B,st2=(keys.ArrowRight||keys.KeyD||pads.R?1:0)-(keys.ArrowLeft||keys.KeyA||pads.L?1:0);
   vz-=(g?acc:0)*dt;if(b)vz+=Math.min(-vz,acc*1.4*dt*(grip>.5?1:.4));vz=Math.max(-maxV,Math.min(0,vz+(g?0:.8*dt)));const want=st2*Math.min(6,-vz*.4);vx+=(want-vx)*Math.min(1,grip*dt*3)}
  z+=vz*dt;x+=vx*dt;const c=cx(-z),slope=(cx(-z+1)-cx(-z-1))/2;x+=0;if(Math.abs(x-c)>3.6){crashes++;time+=3;shake=.3;beep(110,.4,'sawtooth',.1);say('Slid off the road! +3s','#ff5a5f',900);x=c;vx=0;vz*=.2}
  if(-z>=GOAL){st='over';const sc=Math.max(10,Math.round(3000-time*20));MIV.over(sc);show(time.toFixed(1)+' s to the summit',crashes+' slides · score '+sc+' · tap to drive again');begin(start)}hudT();MIV.score(Math.floor(-z))}
 flakes.forEach(f=>{f.position.y-=dt*2;f.position.z+=(-vz*.5+1)*dt;if(f.position.y<0||f.position.z>z+10){f.position.y=12;f.position.z=z-Math.random()*40;f.position.x=x+(Math.random()-.5)*30}});
 const hd=Math.atan2(vx,-vz||-.01);car.position.set(x,0,z);car.rotation.y=Math.PI-hd*.5;C.position.set(x*.8+cx(-z)*.2,5.2,z+9);C.lookAt(cx(-z+14),.8,z-14)});