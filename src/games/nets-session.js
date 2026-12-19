S.background=new THREE.Color(0x0f1a2c);S.fog=new THREE.Fog(0x0f1a2c,30,70);lights(.5);
const flood=[];[[-9,11,-12],[9,11,-12],[-9,11,6],[9,11,6]].forEach(p=>{const l=new THREE.PointLight(0xfff3dc,.55,40);l.position.set(...p);S.add(l);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.1,.14,11,8),mat(0x3a4152));pole.position.set(p[0]*1.12,5.5,p[2]);S.add(pole);const lamp=new THREE.Mesh(new THREE.BoxGeometry(1.6,.7,.3),new THREE.MeshBasicMaterial({color:0xfff6e0}));lamp.position.set(p[0]*1.12,11,p[2]);lamp.lookAt(0,0,-3);S.add(lamp)});
const dl=new THREE.DirectionalLight(0xffffff,.55);dl.position.set(3,14,8);S.add(dl);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(60,80),mat(0x1d4a2a));ground.rotation.x=-Math.PI/2;S.add(ground);
const turf=new THREE.Mesh(new THREE.PlaneGeometry(3.4,22),new THREE.MeshStandardMaterial({color:0x1f6b3a,roughness:.95}));turf.rotation.x=-Math.PI/2;turf.position.set(0,.01,-8);S.add(turf);
[[0,1.2,3.4],[0,-16.8,3.4]].forEach(a=>{const l=new THREE.Mesh(new THREE.PlaneGeometry(a[2],.06),new THREE.MeshBasicMaterial({color:0xffffff}));l.rotation.x=-Math.PI/2;l.position.set(a[0],.02,a[1]);S.add(l)});
/* length zones painted faintly on the turf, as in real nets */
const ZONES=[['FULL',-.4,-3,0xffffff],['GOOD',-3,-7,0xffffff],['SHORT',-7,-10.5,0xffffff],['BOUNCER',-10.5,-13,0xffffff]];ZONES.forEach((z,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(3.3,z[1]-z[2]),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:i%2?.035:.07}));m.rotation.x=-Math.PI/2;m.position.set(0,.015,(z[1]+z[2])/2);S.add(m)});
const netM=new THREE.LineBasicMaterial({color:0x9fb3c8,transparent:true,opacity:.18});
function net(w,h,step){const pts=[];for(let x=-w/2;x<=w/2+.01;x+=step)pts.push(x,0,0,x,h,0);for(let y=0;y<=h+.01;y+=step)pts.push(-w/2,y,0,w/2,y,0);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));return new THREE.LineSegments(g,netM)}
[-2.6,2.6].forEach(x=>{const n=net(24,4,.4);n.rotation.y=Math.PI/2;n.position.set(x,0,-7);S.add(n)});const nt=net(5.2,24,.4);nt.rotation.x=Math.PI/2;nt.position.set(0,4,-19);S.add(nt);const nb=net(5.2,4,.4);nb.position.set(0,0,3.4);S.add(nb);
const stumps=mkStumps(1.75);
/* bowling machine */
const mach=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.9,.8,1.1),new THREE.MeshStandardMaterial({color:0x2f5bff,metalness:.35,roughness:.4}));body.position.y=.9;mach.add(body);
[-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.16,24),new THREE.MeshStandardMaterial({color:0x222631,metalness:.6,roughness:.35}));w.rotation.z=Math.PI/2;w.position.set(s*.3,1.55,.15);mach.add(w);mach.userData['w'+s]=w});
const chute=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,1.2,12),new THREE.MeshStandardMaterial({color:0xc9ced8,metalness:.8,roughness:.25}));chute.rotation.x=Math.PI/2.4;chute.position.set(0,1.75,-.5);mach.add(chute);
[[-.35,-.45],[.35,-.45],[0,.45]].forEach(p=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.9,6),mat(0x9aa0ad));l.position.set(p[0],.45,p[1]);mach.add(l)});
const lamp=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),new THREE.MeshBasicMaterial({color:0x3dff8a}));lamp.position.set(0,1.35,.56);mach.add(lamp);mach.position.set(0,0,-17.3);S.add(mach);
/* batter */
const bat=mkPerson(0xf2f4f8,0xc98b5e);bat.position.set(-.45,0,2.05);bat.rotation.y=Math.PI;
const helm=new THREE.Mesh(new THREE.SphereGeometry(.25,16,10,0,Math.PI*2,0,Math.PI*.6),new THREE.MeshStandardMaterial({color:0x1f2a6b,roughness:.4}));helm.position.y=1.74;bat.add(helm);
const grill=new THREE.Mesh(new THREE.TorusGeometry(.2,.015,6,16,Math.PI),mat(0xc9ced8));grill.position.set(0,1.62,.17);grill.rotation.x=.2;bat.add(grill);
[-1,1].forEach(s=>{const pad=new THREE.Mesh(new THREE.BoxGeometry(.17,.62,.12),mat(0xffffff,{flatShading:false}));pad.position.set(s*.11,.38,.08);bat.add(pad)});
const bpiv=new THREE.Group();bpiv.position.set(.2,1.05,.15);bat.add(bpiv);const blade=new THREE.Mesh(new THREE.BoxGeometry(.11,.8,.06),new THREE.MeshStandardMaterial({color:0xe2c48a,roughness:.6}));blade.position.y=-.55;bpiv.add(blade);const handle=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.32,8),mat(0x1b1f2a));handle.position.y=-.02;bpiv.add(handle);
const ball=new THREE.Mesh(new THREE.SphereGeometry(.11,16,12),new THREE.MeshStandardMaterial({color:0xc2241d,roughness:.4}));S.add(ball);ball.visible=false;
const seam=new THREE.Mesh(new THREE.TorusGeometry(.111,.008,4,24),mat(0xf4e6c8));ball.add(seam);
/* pitch map overlay: every ball's bounce, green when read right */
const pmap=document.createElement('canvas');pmap.width=110;pmap.height=200;pmap.style.cssText='position:fixed;right:12px;top:54px;width:88px;height:160px;z-index:2;border-radius:12px;background:rgba(8,10,16,.55);border:1px solid rgba(255,255,255,.12);pointer-events:none';document.body.appendChild(pmap);const pmc=pmap.getContext('2d');
/* reading chart */
const LINES=[{n:'wide outside off',x:.95},{n:'off stump',x:.38},{n:'on the stumps',x:0},{n:'down leg',x:-.42}];
const LENS=[{n:'full',z:-1.6,h:.35},{n:'good length',z:-5,h:.8},{n:'short',z:-8.6,h:1.25},{n:'bouncer',z:-11.4,h:1.85}];
const CORRECT=[['LEAVE','LEAVE','CUT','LEAVE'],['DRIVE','DEFEND','CUT','LEAVE'],['DRIVE','DEFEND','PULL','PULL'],['DRIVE','DEFEND','PULL','PULL']];
const SHN=['LEAVE','DEFEND','DRIVE','CUT','PULL'];
let st='menu',phase='wait',score=0,lives=3,set=1,bInSet=0,streak=0,best=0,spd=12,del=null,tt=0,choice=null,choiceT=0,waitT=0,marks=[],outT=0,outV=new THREE.Vector3();
function draw(){pmc.clearRect(0,0,110,200);pmc.fillStyle='rgba(47,138,76,.55)';pmc.fillRect(30,6,50,188);pmc.strokeStyle='rgba(255,255,255,.5)';pmc.beginPath();pmc.moveTo(30,182);pmc.lineTo(80,182);pmc.stroke();pmc.font='600 9px Sora,sans-serif';pmc.fillStyle='rgba(255,255,255,.55)';
 LENS.forEach((l,i)=>{const y=182+l.z*12.5;pmc.fillText(['F','G','S','B'][i],8,y+3)});marks.forEach(m=>{pmc.fillStyle=m.ok?'#3dff8a':'#ff5a5f';pmc.beginPath();pmc.arc(55-m.x*22,182+m.z*12.5,3.6,0,7);pmc.fill()})}
function deliver(){const li=Math.floor(Math.random()*4),le=Math.floor(Math.random()*4);const L=LINES[li],N=LENS[le];const jx=(Math.random()-.5)*.14,jz=(Math.random()-.5)*.9;
 const rel=new THREE.Vector3((Math.random()-.5)*.3,1.75,-17),bnc=new THREE.Vector3(L.x*.92+jx,0,N.z+jz),arr=new THREE.Vector3(L.x+jx,N.h,1.7);
 const d1=rel.distanceTo(bnc),d2=bnc.distanceTo(arr);del={li,le,rel,bnc,arr,t1:d1/spd,t2:d2/(spd*.86),ans:CORRECT[li][le]};tt=0;choice=null;phase='ball';ball.visible=true;lamp.material.color.set(0xff5a5f);beep(220,.08,'square',.06)}
function pos(t,out){const d=del;if(t<d.t1){const k=t/d.t1;out.lerpVectors(d.rel,d.bnc,k);out.y=d.rel.y*(1-k)+Math.sin(k*Math.PI)*.35*(1-k)}else{const k=Math.min(1.2,(t-d.t1)/d.t2);out.lerpVectors(d.bnc,d.arr,k);out.y=Math.sin(Math.min(k,1)*Math.PI*.5)*d.arr.y+(k>1?0:0)}return out}
function pick(s){if(st!=='play'||phase!=='ball'||choice)return;choice=s;choiceT=tt;beep(660,.04,'triangle',.05)}
const bb=btnBar(SHN.map((s,i)=>[s,()=>pick(s),['#9aa3b8','#7fd4ff','#3dff8a','#ffd23f','#ff9f43'][i]]),'left:50%;transform:translateX(-50%);bottom:12px;justify-content:center');[...bb.children].forEach(b=>{b.style.minWidth='66px';b.style.minHeight='50px';b.style.padding='0 8px'});
addEventListener('keydown',e=>{const m={Digit1:'LEAVE',Digit2:'DEFEND',Digit3:'DRIVE',Digit4:'CUT',Digit5:'PULL',KeyL:'LEAVE',ArrowDown:'DEFEND',ArrowUp:'DRIVE',ArrowRight:'CUT',ArrowLeft:'PULL'}[e.code];if(m)pick(m)});
function resolve(){const d=del;const ok=choice===d.ans;const read=LINES[d.li].n+', '+LENS[d.le].n;marks.push({x:d.bnc.x,z:d.bnc.z,ok:ok});if(marks.length>24)marks.shift();draw();
 if(ok){streak++;best=Math.max(best,streak);const early=Math.max(0,1-choiceT/(d.t1+d.t2));const mult=Math.min(2,1+streak*.1);const g=Math.round((10+early*15)*mult*(1+set*.15));score+=g;MIV.score(score);say(choice+'! +'+g,'#3dff8a',800);beep(1046,.12,'triangle',.08);
  const dir={DRIVE:[0,.25,-1],CUT:[1,.15,-.15],PULL:[-1,.35,-.3],DEFEND:[0,.05,-.25],LEAVE:[.2,0,1]}[choice];outV.set(dir[0],dir[1],dir[2]).normalize().multiplyScalar(choice==='DEFEND'?3:choice==='LEAVE'?6:16);if(choice!=='LEAVE')MIV.fx(ball.position.clone(),[0xffffff,0xffd23f],14,2.5)}
 else{streak=0;lives--;shake=.25;say((choice?'Wrong shot':'Too late')+': '+read+' needed '+d.ans,'#ff5a5f',1900);beep(160,.3,'sawtooth',.08);outV.set(0,.1,1).multiplyScalar(8);if(d.li>=2&&d.le<2){stumps.children[3].position.y=1.1;stumps.children.forEach((c,i)=>{if(i<3)c.rotation.x=-.4})}}
 phase='out';outT=0;swing(choice)}
let swingT=0,swingK='';function swing(s){swingK=s||'';swingT=0}
function nextBall(){stumps.children[3].position.y=.73;stumps.children.forEach((c,i)=>{if(i<3)c.rotation.x=0});if(lives<=0){st='over';MIV.over(score);setTimeout(()=>{show(score+' points','Best streak '+best+' · reached set '+set+'. Tap to face the machine again.');begin(start)},700);return}
 bInSet++;if(bInSet>6){bInSet=1;set++;spd=Math.min(25,12+set*2.2);say('Set '+set+': '+Math.round(spd*7.2)+' km/h','#ffd23f',1300)}phase='wait';waitT=0;ball.visible=false;lamp.material.color.set(0x3dff8a)}
function start(){score=0;lives=3;set=1;bInSet=0;streak=0;best=0;spd=12;marks=[];draw();st='play';MIV.start();nextBall()}
show('Nets Session','Read the ball, pick the shot. The bowling machine sends down a mix of lines and lengths, and you choose the right shot before the ball arrives. Timing does not matter here; reading the ball does. Wide outside off: LEAVE, unless it is short (CUT). Full on or around the stumps: DRIVE. Good length at the stumps: DEFEND. Short at the body or stumps: PULL. Short and outside off: CUT. Decide early for more points and build a streak for a multiplier. Every set of six gets faster, and the pitch map shows where each ball landed and whether you read it right. Three misreads end the session. Keys: Up drive, Down defend, Right cut, Left pull, L leave (or 1 to 5).');begin(start);
const bp=new THREE.Vector3();
loop((dt,t)=>{bb.style.display=st==='play'?'flex':'none';pmap.style.display=st==='play'?'block':'none';mach.userData['w-1'].rotation.x+=dt*14;mach.userData.w1.rotation.x-=dt*14;
 if(st==='play'){if(phase==='wait'){waitT+=dt;if(waitT>1.1)deliver()}
  if(phase==='ball'){tt+=dt;pos(tt,bp);ball.position.copy(bp);ball.rotation.x+=dt*30;if(tt>=del.t1+del.t2)resolve()}
  if(phase==='out'){outT+=dt;outV.y-=9*dt;ball.position.addScaledVector(outV,dt);if(ball.position.y<.11){ball.position.y=.11;outV.y=Math.abs(outV.y)*.4;outV.x*=.8;outV.z*=.8}if(outT>1.3)nextBall()}
  swingT+=dt;const k=Math.min(1,swingT/.25);const pose={'':[0,0],LEAVE:[-2.4,.0],DEFEND:[-.2,0],DRIVE:[-1.1+k*2.2,0],CUT:[-.9,-1.4+k*2.4],PULL:[-.9,1.4-k*2.6]}[swingK]||[0,0];bpiv.rotation.x=pose[0];bpiv.rotation.y=pose[1];
  hud.textContent='Score '+score+'   ·   Set '+set+'   ·   Ball '+bInSet+'/6   ·   '+Math.round(spd*7.2)+' km/h   ·   Streak '+streak+'   ·   Lives '+'♥'.repeat(Math.max(0,lives))}
 C.position.set(.85,2.55,5.4);C.lookAt(.1,.7,-8)});
draw();
