S.background=new THREE.Color(0x0b1220);S.fog=new THREE.Fog(0x0b1220,22,60);lights(.85);const key=new THREE.DirectionalLight(0xffffff,.7);key.position.set(4,10,6);S.add(key);
const grass=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({color:0x2a6b3a,roughness:.95}));grass.rotation.x=-Math.PI/2;S.add(grass);
const pg=new THREE.Mesh(new THREE.PlaneGeometry(3,24),new THREE.MeshStandardMaterial({color:0xcdb57e,roughness:1}));pg.rotation.x=-Math.PI/2;pg.position.set(0,.005,-9);S.add(pg);
const LZ=-1.22;/* far (stumps-side) edge of the popping crease */
const crease=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.05),new THREE.MeshBasicMaterial({color:0xffffff}));crease.rotation.x=-Math.PI/2;crease.position.set(0,.012,LZ-.025);S.add(crease);
const bowlc=new THREE.Mesh(new THREE.PlaneGeometry(2.64,.05),new THREE.MeshBasicMaterial({color:0xffffff}));bowlc.rotation.x=-Math.PI/2;bowlc.position.set(0,.012,0);S.add(bowlc);
[-1.32,1.32].forEach(x=>{const r=new THREE.Mesh(new THREE.PlaneGeometry(.05,1.6),new THREE.MeshBasicMaterial({color:0xffffff}));r.rotation.x=-Math.PI/2;r.position.set(x,.012,-.45);S.add(r)});
/* LED stumps that light up the instant a bail leaves its groove */
const stG=new THREE.Group();const stM=new THREE.MeshStandardMaterial({color:0x1a1d26,emissive:0x000000,roughness:.4});const stumpsM=[];[-.11,0,.11].forEach(x=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.71,12),stM);s.position.set(x,.355,0);stG.add(s);stumpsM.push(s)});
const bailM=new THREE.MeshStandardMaterial({color:0x1a1d26,emissive:0x000000});const bails=[-.055,.055].map(x=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.11,8),bailM);b.rotation.z=Math.PI/2;b.position.set(x,.715,0);stG.add(b);return b});S.add(stG);
/* batter: body follows the bat */
const bat=new THREE.Group();const blade=new THREE.Mesh(new THREE.BoxGeometry(.1,.04,.6),new THREE.MeshStandardMaterial({color:0xe2c48a,roughness:.6}));blade.position.z=.3;bat.add(blade);const handle=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.3,8),mat(0x1b1f2a));handle.rotation.x=Math.PI/2;handle.position.z=-.12;bat.add(handle);
const tipM=new THREE.Mesh(new THREE.SphereGeometry(.012,8,6),new THREE.MeshBasicMaterial({color:0xff4fd8}));tipM.position.z=.6;bat.add(tipM);S.add(bat);
const manP=CK.player({pads:true,helmet:true,gloves:true,kit:0xf3f4f8,trim:0x1f2a6b,helmetCol:0x1f2a6b,skin:0xb07a52});const man=manP.g;const DIVE={lean:.55,hy:-.12,lLf:.95,kL:.7,lRf:-.6,kR:.5,aRf:1.5,aRa:.1,eR:.05,aLf:.5,eL:.4,hp:-.3};let manMode='';
const foot=new THREE.Mesh(new THREE.BoxGeometry(.12,.08,.3),mat(0x1b1f2a));S.add(foot);
const kp=CK.player({keeper:true,kit:0x2f5bff,trim:0xffd23f,pants:0x1b1f2a,helmet:true,helmetCol:0x1b1f2a});const keeper=kp.g;keeper.position.set(.2,0,1.6);keeper.rotation.y=Math.PI;kp.pose('keep').snap();
const ball=new THREE.Mesh(new THREE.SphereGeometry(.036,14,10),new THREE.MeshStandardMaterial({color:0xf6f1e6,roughness:.35}));S.add(ball);
/* ---- incidents ---- */
const TYPES=['slide','bounce','stump','line'];
let inc=null,tl=0,playing=false,rate=.25,view=0,st='menu',score=0,lives=3,n=0,streak=0,timer=0,phase='review',showT=0,verdictMsg='';
function makeIncident(){const lvl=Math.min(10,1+Math.floor(n/3));const close=Math.max(.012,.11-lvl*.009);const type=TYPES[n<2?0:Math.floor(Math.random()*TYPES.length)];const I={type:type,T:1.4,out:false};
 const v=3.2+Math.random()*1.2,zEnd=LZ+.25+Math.random()*.25;I.v=v;I.zEnd=zEnd;
 if(type==='slide'||type==='bounce'||type==='line'){I.tGround=.22+Math.random()*.12;I.z0=-3.1;I.tCross=I.tGround+((LZ-.6)-(I.z0+v*I.tGround))/v;const reach=LZ-.6;/*tip z when grounded*/
  I.tip=t=>{const z=Math.min(I.zStop!=null?I.zStop:zEnd,I.z0+.6+v*t);let y=Math.max(0,.18*(1-t/I.tGround));if(I.bounce&&t>I.bounce[0]&&t<I.bounce[1])y=Math.sin((t-I.bounce[0])/(I.bounce[1]-I.bounce[0])*Math.PI)*I.bounce[2];return{z:z,y:y}};
  if(type==='line'){I.zStop=LZ+(Math.random()<.5?-.012:.035);I.out=I.zStop<LZ;I.tCross=(LZ-(I.z0+.6))/v}
  let tc=0;for(let t=0;t<I.T;t+=.001){const p=I.tip(t);if(p.z>LZ&&p.y<=.004){tc=t;break}}I.tCross=tc||I.tCross;
  if(type==='bounce'){const up=I.tCross+.05+Math.random()*.08,dur=.1+Math.random()*.06;I.bounce=[up,up+dur,.06+Math.random()*.05];const inside=Math.random()<.5;I.tBail=inside?up+dur*(.25+Math.random()*.5):(Math.random()<.5?up-close*(.4+Math.random()):up+dur+close*(.4+Math.random()));I.out=I.tBail>up&&I.tBail<up+dur}
  else if(type==='slide'){const sgn=Math.random()<.5?-1:1;I.tBail=I.tCross+sgn*close*(.35+Math.random()*.9);I.out=I.tBail<I.tCross}
  else{I.tBail=Math.max(I.tCross,(I.zStop-(I.z0+.6))/v)+.15+Math.random()*.2}
  I.foot=t=>({z:Math.min(zEnd-.1,I.z0-.4+v*t*.85),y:0})}
 else{/* stumping: back foot dragged out of the crease, then slid back */
  const tOut=.18+Math.random()*.15,tBack=tOut+.35+Math.random()*.25;I.tOut=tOut;I.tBack=tBack;I.foot=t=>{let z;if(t<tOut)z=LZ+.18-(t/tOut)*.36;else if(t<tBack)z=LZ-.18-Math.sin((t-tOut)/(tBack-tOut)*Math.PI)*.05;else z=LZ-.18+Math.min(.42,(t-tBack)*2.6);const y=t>tOut*.6&&t<tBack+.12&&z<LZ+.05?.035+Math.sin(t*30)*.02:0;return{z:z,y:y}};
  I.tip=t=>({z:LZ-.55-Math.sin(t*3)*.05,y:.25+Math.sin(t*2)*.06});let tc=0;for(let t=tBack;t<I.T;t+=.001){const f=I.foot(t);if(f.z>LZ&&f.y<=.004){tc=t;break}}I.tCross=tc;const sgn=Math.random()<.5?-1:1;I.tBail=I.tCross+sgn*close*(.35+Math.random()*.9);I.out=I.tBail<I.tCross}
 I.tHit=I.tBail-.025;I.ballFrom=type==='stump'?new THREE.Vector3(.15,.6,1.3):new THREE.Vector3(5+Math.random()*3,1.4,-4+Math.random()*3);I.tBall=Math.max(0,I.tHit-.45);return I}
function setT(t){tl=Math.max(0,Math.min(inc.T,t));const I=inc,p=I.tip(tl);bat.position.set(.32,.02+p.y,p.z-.6);bat.rotation.x=0;
 const f=I.foot(tl);foot.position.set(I.type==='stump'?-.18:-.25,.04+f.y,f.z);man.position.set(.05,0,(I.type==='stump'?f.z-.25:p.z-1.35));man.rotation.y=I.type==='stump'?Math.PI:0;man.rotation.x=I.type==='stump'?.15:.45;man.position.y=I.type==='stump'?0:-.25;const mm=I.type==='stump'?'stump':'dive';if(mm!==manMode){manMode=mm;if(mm==='stump')manP.pose('ready').snap();else manP.pose(DIVE).snap();man.position.y=0}manP.run=0;
 const bk=Math.max(0,Math.min(1,(tl-I.tBall)/(I.tHit-I.tBall)));if(tl<I.tBall)ball.visible=false;else{ball.visible=true;if(bk<1)ball.position.lerpVectors(I.ballFrom,new THREE.Vector3(0,.5,0),bk);else ball.position.set(-(tl-I.tHit)*1.5,.5-(tl-I.tHit)*.4,-(tl-I.tHit)*.8)}
 const off=tl>=I.tBail;bails.forEach((b,i)=>{if(off){const k=tl-I.tBail;b.position.set((i?.055:-.055)+(i?1:-1)*k*1.2,.715+k*1.6-k*k*4,-k*.6);b.rotation.y=k*20}else{b.position.set(i?.055:-.055,.715,0);b.rotation.y=0}});
 const led=off&&tl<I.tBail+.5;stM.emissive.setHex(led?0xff2a2a:0);bailM.emissive.setHex(led?0xff2a2a:0);
 sl.value=Math.round(tl*100);fr.textContent='Frame '+Math.round(tl*100)+' · '+(tl).toFixed(2)+' s'}
/* replay controls */
const bar=document.createElement('div');bar.style.cssText='position:fixed;left:10px;right:10px;bottom:10px;z-index:3;display:flex;flex-direction:column;gap:8px';document.body.appendChild(bar);
const sl=document.createElement('input');sl.type='range';sl.min=0;sl.max=140;sl.value=0;sl.style.cssText='width:100%;accent-color:#ffb454;height:28px';sl.oninput=()=>{playing=false;setT(sl.value/100)};sl.onpointerdown=e=>e.stopPropagation();bar.appendChild(sl);
const fr=document.createElement('div');fr.style.cssText='position:fixed;left:12px;top:50px;z-index:2;font:700 13px Sora,system-ui,sans-serif;color:#ffd27a;background:rgba(8,10,16,.6);padding:6px 10px;border-radius:9px;pointer-events:none';document.body.appendChild(fr);
const row1=btnBar([['◀ 1',()=>{playing=false;setT(tl-.01)},'#c9ced8'],['▶ / ❚❚',()=>{playing=!playing;if(tl>=inc.T)setT(0)},'#c9ced8'],['1 ▶',()=>{playing=false;setT(tl+.01)},'#c9ced8'],['SIDE',()=>view=0,'#7fd4ff'],['FRONT',()=>view=1,'#7fd4ff'],['TOP',()=>view=2,'#7fd4ff']],'position:static');bar.appendChild(row1);
const row2=btnBar([['OUT',()=>decide(true),'#ff6b6b'],['NOT OUT',()=>decide(false),'#3dff8a']],'position:static;justify-content:center');[...row2.children].forEach(b=>{b.style.minWidth='130px';b.style.minHeight='52px';b.style.fontSize='16px'});bar.appendChild(row2);
addEventListener('keydown',e=>{if(st!=='play'||phase!=='review')return;if(e.code==='ArrowLeft'){playing=false;setT(tl-(e.shiftKey?.05:.01))}if(e.code==='ArrowRight'){playing=false;setT(tl+(e.shiftKey?.05:.01))}if(e.code==='Space'){playing=!playing;if(tl>=inc.T)setT(0)}if(e.code==='Digit1')view=0;if(e.code==='Digit2')view=1;if(e.code==='Digit3')view=2;if(e.code==='KeyO')decide(true);if(e.code==='KeyN')decide(false)});
const banner=document.createElement('div');banner.style.cssText='position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:4;font:800 clamp(30px,7vw,64px)/1 Sora,system-ui,sans-serif;padding:14px 30px;border-radius:16px;letter-spacing:.02em;display:none;pointer-events:none;box-shadow:0 20px 60px rgba(0,0,0,.5)';document.body.appendChild(banner);
const why=document.createElement('div');why.style.cssText='position:fixed;left:50%;top:calc(18% + 96px);transform:translateX(-50%);z-index:4;font:500 14px Inter,system-ui,sans-serif;color:#e6e9f2;background:rgba(8,10,16,.75);padding:8px 14px;border-radius:10px;display:none;max-width:90%;text-align:center;pointer-events:none';document.body.appendChild(why);
function decide(o){if(st!=='play'||phase!=='review')return;phase='verdict';showT=0;playing=false;const right=o===inc.out;const fb=Math.round(inc.tBail*100),fc=Math.round(inc.tCross*100);
 banner.textContent=inc.out?'OUT':'NOT OUT';banner.style.background=inc.out?'#ff4d4d':'#22c55e';banner.style.color='#fff';banner.style.display='block';
 const what=inc.type==='stump'?'foot':'bat';why.textContent=inc.type==='bounce'?('Bails off at frame '+fb+'. The bat bounced up between frames '+Math.round(inc.bounce[0]*100)+' and '+Math.round(inc.bounce[1]*100)+'.'):inc.type==='line'?('Bat stopped '+(inc.out?'on the line, which belongs to the umpire.':'just behind the line.')):('Bails off at frame '+fb+'; '+what+' grounded behind the line at frame '+fc+'.');why.style.display='block';setT(inc.tBail+.005);view=0;
 if(right){streak++;const g=Math.round((100+timer*6)*(1+Math.min(streak,10)*.1));score+=g;MIV.score(score);why.textContent='Correct call, +'+g+'. '+why.textContent;beep(1046,.2,'triangle',.08)}else{streak=0;lives--;shake=.2;why.textContent='Wrong call. '+why.textContent;beep(150,.35,'sawtooth',.08)}}
function nextCase(){banner.style.display='none';why.style.display='none';if(lives<=0){st='over';MIV.over(score);show(score+' points',n+' reviews, best calls in a row: '+streak+'. Tap to take the chair again.');begin(start);return}
 n++;inc=makeIncident();timer=Math.max(10,30-n*1.2);phase='review';view=0;setT(0);playing=true;say('Review '+n+': '+({slide:'run out',bounce:'run out',line:'run out',stump:'stumping'}[inc.type]),'#ffd23f',1100)}
function start(){score=0;lives=3;n=0;streak=0;st='play';MIV.start();nextCase()}
show('Stump Cam','You are the third umpire. Each review is a close run-out or stumping. Scrub through the replay frame by frame (the slider, Left/Right, Shift for bigger steps), switch between SIDE, FRONT and TOP cameras, and call OUT or NOT OUT before the clock runs out. A batter is out if no part of the bat or foot is grounded behind the line at the moment a bail leaves its groove; the LED stumps flash at exactly that frame. Watch for bats that bounce up in the air, and remember that the line belongs to the umpire. Faster correct calls score more, and three wrong calls end your shift.');begin(start);
inc=makeIncident();setT(.6);
const vtgt=new THREE.Vector3();
loop((dt,t)=>{bar.style.display=st==='play'?'flex':'none';fr.style.display=st==='play'?'block':'none';
 if(st==='play'){if(phase==='review'){if(playing){setT(tl+dt*rate);if(tl>=inc.T)playing=false}timer-=dt;if(timer<=0){timer=0;decide(!inc.out)}}else{showT+=dt;if(showT>2.6)nextCase()}
  hud.textContent='Score '+score+'   ·   Review '+n+'   ·   Clock '+Math.ceil(timer)+'s   ·   Streak '+streak+'   ·   Lives '+'♥'.repeat(Math.max(0,lives))}
 const cz=st==='play'?LZ:LZ;if(view===0){C.position.set(2.6,.28,cz+.02);C.lookAt(0,.12,cz+.02)}else if(view===1){C.position.set(.35,.75,1.9);C.lookAt(0,.25,LZ-.2)}else{C.position.set(.2,2.6,cz+.4);C.lookAt(0,0,cz)}
 if(st!=='play'){setT((t*.25)%1.4)}});
