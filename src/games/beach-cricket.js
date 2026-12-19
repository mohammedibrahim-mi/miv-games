S.background=new THREE.Color(0x8fd6ff);S.fog=new THREE.Fog(0x8fd6ff,45,95);const sun=lights(1.05);sun.intensity=.95;sun.position.set(-8,14,6);
/* ---- beach scene ---- */
const sandG=new THREE.PlaneGeometry(120,120,60,60);const sc=[];for(let i=0;i<sandG.attributes.position.count;i++){const v=.9+Math.random()*.1;sc.push(.84*v,.71*v,.5*v)}sandG.setAttribute('color',new THREE.Float32BufferAttribute(sc,3));
const sand=new THREE.Mesh(sandG,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}));sand.rotation.x=-Math.PI/2;S.add(sand);
const seaG=new THREE.PlaneGeometry(60,120,30,60);const sea=new THREE.Mesh(seaG,new THREE.MeshStandardMaterial({color:0x2aa7d8,roughness:.25,metalness:.1,transparent:true,opacity:.92}));sea.rotation.x=-Math.PI/2;sea.position.set(48,.05,0);S.add(sea);
const foam=new THREE.Mesh(new THREE.PlaneGeometry(1.4,120),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75}));foam.rotation.x=-Math.PI/2;foam.position.y=.07;S.add(foam);
const pitch=new THREE.Mesh(new THREE.PlaneGeometry(2.4,12.5),new THREE.MeshStandardMaterial({color:0xe7c98a,roughness:1}));pitch.rotation.x=-Math.PI/2;pitch.position.set(0,.02,-1);S.add(pitch);
const ZS=4,ZN=-6,LEN=ZS-ZN,ROPE=25;[ZS,ZN].forEach(z=>{const l=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.06),new THREE.MeshBasicMaterial({color:0xffffff}));l.rotation.x=-Math.PI/2;l.position.set(0,.03,z+(z>0?-.6:.6));S.add(l)});
const rope=new THREE.Mesh(new THREE.TorusGeometry(ROPE,.07,6,120),new THREE.MeshStandardMaterial({color:0xff5a5f}));rope.rotation.x=Math.PI/2;rope.position.set(0,.08,-1);S.add(rope);
const stA=mkStumps(ZS+.2),stB=mkStumps(ZN-.2);
function palm(x,z,h){const g=new THREE.Group();let y=0,lean=(Math.random()-.5)*.5;for(let i=0;i<7;i++){const s=new THREE.Mesh(new THREE.CylinderGeometry(.22-i*.015,.26-i*.015,h/7,8),mat(i%2?0x8a6a44:0x7a5a38,{flatShading:false}));s.position.set(lean*i*.25,y+h/14,0);s.rotation.z=-lean*.35;g.add(s);y+=h/7}
 for(let k=0;k<7;k++){const lf=new THREE.Mesh(new THREE.ConeGeometry(.35,3.2,4),mat(0x2f9e4f));lf.geometry.translate(0,1.6,0);lf.position.set(lean*7*.25,y,0);lf.rotation.set(1.15+Math.random()*.2,k/7*Math.PI*2,0,'YXZ');g.add(lf)}g.position.set(x,0,z);S.add(g)}
for(let i=0;i<12;i++){const a=i/12*Math.PI*2+.2;const r=31+Math.random()*6;const x=Math.cos(a)*r,z=Math.sin(a)*r-1;if(x<20)palm(x,z,5+Math.random()*2.5)}
function umbrella(x,z,c){const g=new THREE.Group();const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.4,6),mat(0xeeeeee));p.position.y=1.2;g.add(p);const t=new THREE.Mesh(new THREE.ConeGeometry(1.4,.6,10),mat(c,{flatShading:false}));t.position.y=2.45;g.add(t);const tw=new THREE.Mesh(new THREE.BoxGeometry(1,.03,2),mat(c));tw.position.set(1.2,.02,0);g.add(tw);g.position.set(x,0,z);S.add(g)}
[[-28,-10,0xff5a5f],[-27,8,0x2f9bff],[-10,-30,0xffc83d],[12,-29,0x3ddc84]].forEach(a=>umbrella(...a));
/* ---- people ---- */
const bA=mkPerson(0x2f5bff,0xd59a6a),bB=mkPerson(0x2f5bff,0x8d5a3b);bA.position.set(.55,0,ZS);bB.position.set(-.55,0,ZN);
const bat=new THREE.Mesh(new THREE.BoxGeometry(.11,.85,.05),mat(0xd9b77a));bat.position.set(.32,.9,.05);bat.rotation.z=.35;bA.add(bat);
const bowler=mkPerson(0xff9f1c,0xb07a52);bowler.position.set(-.9,0,ZN-1.2);
const keeper=mkPerson(0x7a52ff,0xe0a879);keeper.position.set(0,0,ZS+2.4);keeper.rotation.y=Math.PI;
const FCOL=0xff5a5f;let fielders=[];
function placeField(){fielders.forEach(f=>S.remove(f.g));fielders=[];const spots=[[-12,-12],[12,-14],[-17,1],[16,2],[0,-21],[-7,13],[9,12]];spots.forEach((p,i)=>{const g=mkPerson(FCOL,[0xd59a6a,0x8d5a3b,0xe0b38a,0xb07a52][i%4]);const cap=new THREE.Mesh(new THREE.SphereGeometry(.23,12,6,0,Math.PI*2,0,Math.PI/2),mat(0xffffff));cap.position.y=1.74;g.add(cap);const jx=(Math.random()-.5)*4,jz=(Math.random()-.5)*4;g.position.set(p[0]+jx,0,p[1]+jz);g.rotation.y=Math.atan2(-g.position.x,ZS-g.position.z);fielders.push({g:g,home:g.position.clone(),sp:4.6+Math.random()*.8+over*.3,arm:17+Math.random()*4})})}
const ball=new THREE.Mesh(new THREE.SphereGeometry(.21,16,12),new THREE.MeshStandardMaterial({color:0xd8f04a,emissive:0x3a4a00,roughness:.6}));S.add(ball);
const aimG=new THREE.Group();const aimL=new THREE.Mesh(new THREE.PlaneGeometry(.18,5),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55}));aimL.rotation.x=-Math.PI/2;aimL.position.z=-2.5;aimG.add(aimL);const aimT=new THREE.Mesh(new THREE.ConeGeometry(.35,.8,3),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));aimT.rotation.x=-Math.PI/2;aimT.position.z=-5.3;aimG.add(aimT);aimG.position.set(0,.05,ZS);S.add(aimG);
const ring=new THREE.Mesh(new THREE.RingGeometry(.7,.9,32,1,0,Math.PI*2),new THREE.MeshBasicMaterial({color:0xff5a5f,transparent:true,opacity:.0,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.06;S.add(ring);
/* ---- state ---- */
let st='menu',phase='aim',aim=0,runs=0,wkts=0,balls=0,over=0,MAXB=12,MAXW=3,bv=new THREE.Vector3(),bounced=false,inAir=false,runP=0,runDir=0,queued=0,running=false,aStart=ZS,chaser=null,pick=0,thrown=false,throwTo=ZS,throwT=0,deadT=0,shotType='',ballRuns=0,boundary=0,deliver=0,edge=17;
const SHOTS={push:{lo:6,hi:11,loft:false},drive:{lo:12,hi:20,loft:false},loft:{lo:20,hi:31,loft:true}};
function choose(k){if(st!=='play'||phase!=='aim')return;shotType=k;phase='bowl';deliver=0;aimG.visible=false;beep(520,.05,'triangle',.05)}
function hit(){const s=SHOTS[shotType];const dist=s.lo+Math.random()*(s.hi-s.lo);const a=aim+(Math.random()-.5)*(s.loft?.22:.14);const dir=new THREE.Vector3(Math.sin(a),0,-Math.cos(a));
 ball.position.set(.3,.8,ZS-.6);let vh,vy;if(s.loft){vh=15;const tf=dist*.88/vh;vy=7*tf}else{vh=Math.sqrt(2*2.6*dist)*.92+1;vy=shotType==='push'?1.2:2.4}
 bv.copy(dir).multiplyScalar(vh);bv.y=vy;inAir=true;bounced=false;beep(s.loft?260:340,.12,'square',.09);bat.rotation.z=-1.2;setTimeout(()=>bat.rotation.z=.35,250);
 phase='live';chaser=null;pick=0;thrown=false;running=preRun;runP=0;runDir=preRun?1:0;preRun=false;queued=0;ballRuns=0;boundary=0}
let preRun=false;
function run(){if(st==='play'&&phase==='bowl'){preRun=true;say('Ready to run','#ffffff',500);return}if(st!=='play'||phase!=='live'||boundary)return;if(!running){running=true;runDir=1;runP=0;beep(660,.05,'triangle',.06);say('Run!','#ffffff',500)}else if(runDir>0&&!queued){queued=1;say('Two!','#ffffff',500)}}
function back(){if(phase!=='live'||!running||runDir<0)return;if(runP<.55){runDir=-1;queued=0;beep(300,.08,'square',.05);say('Back!','#ffd23f',500)}}
const bb=btnBar([['PUSH',()=>choose('push'),'#7fd4ff'],['DRIVE',()=>choose('drive'),'#ffd23f'],['LOFT',()=>choose('loft'),'#ff9f43']],'left:50%;transform:translateX(-50%);bottom:14px');
const rb=btnBar([['◀ BACK',back,'#ffd23f'],['RUN ▶',run,'#3dff8a']],'left:12px;right:12px;bottom:14px;justify-content:space-between');[...rb.children].forEach(b=>{b.style.minWidth='110px';b.style.minHeight='58px'});
addEventListener('keydown',e=>{if(st!=='play')return;const k=e.code;if(k==='Digit1')choose('push');if(k==='Digit2')choose('drive');if(k==='Digit3')choose('loft');if(k==='Space'||k==='ArrowUp'||k==='KeyW')run();if(k==='ArrowDown'||k==='KeyS')back()});
addEventListener('pointermove',()=>{if(st==='play'&&phase==='aim'){const g=groundPt(0);if(g&&g.z<ZS-.5)aim=Math.max(-2.3,Math.min(2.3,Math.atan2(g.x,-(g.z-ZS))))}});
function endBall(msg,col){if(phase==='dead')return;phase='dead';deadT=0;running=false;say(msg,col||'#ffffff',1100);balls++;if(balls%6===0)over++;MIV.score(runs)}
function out(how){wkts++;shake=.3;beep(150,.35,'sawtooth',.08);endBall(how,'#ff5a5f')}
function nextBall(){if(wkts>=MAXW||balls>=MAXB){st='over';MIV.over(runs);setTimeout(()=>{show(runs+' runs',(wkts>=MAXW?'All out':'Innings over')+': '+wkts+' down from '+balls+' balls. Tap to bat again.');begin(start)},700);return}
 if(balls%6===0&&balls>0)placeField();phase='aim';aimG.visible=true;running=false;runP=0;runDir=0;aStart=ZS;bA.position.set(.55,0,ZS);bB.position.set(-.55,0,ZN);bowler.position.z=ZN-1.2;ball.position.set(-.9,1.6,ZN-1);bv.set(0,0,0);thrown=false;fielders.forEach(f=>f.g.position.copy(f.home));ring.material.opacity=0;[stA,stB].forEach(s=>s.children[3].position.y=.73)}
function start(){runs=0;wkts=0;balls=0;over=0;st='play';placeField();MIV.start();nextBall();say('Aim, then pick a shot','#ffd23f',1400)}
show('Beach Cricket','A cricket game about running between the wickets, on a beach. Aim with the mouse or a finger (or Left/Right), then pick a shot. PUSH stays on the ground and is safe. DRIVE goes further. LOFT can clear the rope for four or six, but it is caught if a fielder gets under it. Then the real game starts: press RUN (Space) for a run, press it again mid-run to call a second, and press BACK (Down) before halfway to turn round. The fielder throws at the closer end, so make your ground first or you are run out. The tide comes in and out, and fielders slow down in the water. Twelve balls, three wickets.');begin(start);
let icpt=new THREE.Vector3();
function predict(){const pts=[],p=ball.position.clone(),v=bv.clone();let air=inAir;for(let i=0;i<200;i++){const h=.04;v.y-=14*h;p.addScaledVector(v,h);if(p.y<.15){p.y=.15;air=false;v.y=Math.abs(v.y)>2?-v.y*.4:0;const fr=p.x>edge?9:2.6;const hs=Math.hypot(v.x,v.z);if(hs>0){const n=Math.max(0,hs-fr*h)/hs;v.x*=n;v.z*=n}}pts.push({t:(i+1)*h,x:p.x,z:p.z,y:p.y,air:air});if(Math.hypot(p.x,p.z+1)>ROPE)break}return pts}
function nearestFielder(){const pts=predict();let best=null,bt=1e9,bp=null;fielders.forEach(f=>{for(const q of pts){const d=Math.hypot(f.g.position.x-q.x,f.g.position.z-q.z);if(d<=f.sp*(q.t-.25)+.6&&(q.y<1.6||q.air)){if(q.t<bt){bt=q.t;best=f;bp=q}break}}});if(!best){let bd=1e9;const last=pts[pts.length-1];fielders.forEach(f=>{const d=Math.hypot(f.g.position.x-last.x,f.g.position.z-last.z);if(d<bd){bd=d;best=f;bp=last}})}icpt.set(bp.x,0,bp.z);return best}
const tg=new THREE.Vector3(),dd=new THREE.Vector3();
loop((dt,t)=>{edge=17+Math.sin(t*.35)*3.5;sea.position.x=edge+30;foam.position.x=edge;const pa=seaG.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i);pa.setZ(i,Math.sin(x*.4+t*1.6)*.12+Math.cos(y*.3+t)*.08)}pa.needsUpdate=true;
 bb.style.display=st==='play'&&phase==='aim'?'flex':'none';rb.style.display=st==='play'&&(phase==='live'||phase==='bowl')?'flex':'none';
 if(st==='play'){
  if(phase==='aim'){aimG.rotation.y=-aim;if(keys.ArrowLeft||keys.KeyA)aim=Math.max(-2.3,aim-dt*1.6);if(keys.ArrowRight||keys.KeyD)aim=Math.min(2.3,aim+dt*1.6)}
  if(phase==='bowl'){deliver+=dt;bowler.position.z=ZN-1.2+Math.min(deliver,.6)*2;if(deliver>.6){const k=Math.min(1,(deliver-.6)/.55);ball.position.set(-.6+k*.9,1.6-Math.sin(k*Math.PI)*.2-k*.9,ZN+k*(ZS-ZN-.6))}if(deliver>1.15)hit()}
  if(phase==='live'){
   if(!thrown){bv.y-=14*dt;ball.position.addScaledVector(bv,dt);const inSea=ball.position.x>edge;if(ball.position.y<.15){ball.position.y=.15;if(inAir)bounced=true;inAir=false;bv.y=Math.abs(bv.y)>2?-bv.y*.4:0;const fr=inSea?9:2.6;const hs=Math.hypot(bv.x,bv.z);if(hs>0){const n=Math.max(0,hs-fr*dt)/hs;bv.x*=n;bv.z*=n}}
    if(Math.hypot(ball.position.x,ball.position.z+1)>ROPE){boundary=bounced?4:6;runs+=boundary;endBall(boundary===6?'SIX!':'FOUR!','#3dff8a');beep(1046,.25,'triangle',.09)}
    else{if(!chaser)chaser=nearestFielder();fielders.forEach(f=>{const isC=f===chaser;if(isC){const dB=Math.hypot(f.g.position.x-ball.position.x,f.g.position.z-ball.position.z);if(dB<2.2||Math.hypot(bv.x,bv.z)<1)tg.set(ball.position.x,0,ball.position.z);else tg.copy(icpt)}else tg.copy(f.home);dd.copy(tg).sub(f.g.position);dd.y=0;const L=dd.length();const sp=f.sp*(f.g.position.x>edge?.45:1);if(L>.15){dd.multiplyScalar(Math.min(L,sp*dt)/L);f.g.position.add(dd);f.g.rotation.y=Math.atan2(dd.x,dd.z)}});
     const d=Math.hypot(chaser.g.position.x-ball.position.x,chaser.g.position.z-ball.position.z);
     if(inAir&&!bounced&&shotType==='loft'&&d<1.25&&ball.position.y<2.3){MIV.fx(ball.position.clone(),[0xff5a5f,0xffffff],20,3);out('Caught!')}
     else if(d<.75&&ball.position.y<1.5){pick+=dt;bv.multiplyScalar(.5);if(pick>.35){thrown=true;const fz=chaser.g.position.z;throwTo=Math.abs(fz-ZN)<Math.abs(fz-ZS)?ZN:ZS;const from=ball.position.clone(),to=new THREE.Vector3(0,.55,throwTo+(throwTo===ZS?.2:-.2));throwT=0;ball.userData={from:from,to:to,dur:from.distanceTo(to)/chaser.arm};ring.position.set(0,.06,throwTo);ring.material.opacity=running?.85:0;beep(440,.06,'triangle',.05)}}}}
   else{throwT+=dt;const u=Math.min(1,throwT/ball.userData.dur);ball.position.lerpVectors(ball.userData.from,ball.userData.to,u);ball.position.y+=Math.sin(u*Math.PI)*1.2;ring.scale.setScalar(1.6-u*.6);ring.material.opacity=running?.85:0;
    if(u>=1){const inDanger=running&&(runDir>0?runP<1:runP>0);if(inDanger){(throwTo===ZS?stA:stB).children[3].position.y=1.1;MIV.fx(new THREE.Vector3(0,.7,throwTo),[0xffffff,0xd9b77a],22,3);out('Run out!')}else endBall(ballRuns?ballRuns+(ballRuns>1?' runs':' run'):'Dot ball','#ffffff')}}
   if(running&&phase==='live'){runP+=runDir*dt*4.6/LEN;if(runP>=1){runs++;ballRuns++;MIV.score(runs);beep(880,.06,'triangle',.06);aStart=aStart===ZS?ZN:ZS;runP=0;if(queued){queued=0}else{running=false;runDir=0}}else if(runP<=0&&runDir<0){runP=0;running=false;runDir=0}}}
  const aEnd=aStart===ZS?ZN:ZS;bA.position.z=aStart+(aEnd-aStart)*runP;bB.position.z=aEnd+(aStart-aEnd)*runP;bA.rotation.y=running?(runDir*(aEnd-aStart)>0?0:Math.PI):Math.PI;bB.rotation.y=running?(runDir*(aStart-aEnd)>0?0:Math.PI):0;
  if(phase==='dead'){deadT+=dt;if(deadT>1.6)nextBall()}
  hud.textContent='Runs '+runs+'   ·   Wickets '+wkts+'/'+MAXW+'   ·   Ball '+Math.min(balls+1,MAXB)+'/'+MAXB+(phase==='aim'?'   ·   Aim, then pick a shot':running?'   ·   '+(queued?'Coming back for two':'Running'):'')}
 [bA,bB].forEach(p=>{p.children[2].rotation.x=0});
 const cz=C.aspect<1?1.35:1;C.position.set(0,12.5*cz,ZS+11.5*cz);C.lookAt(0,0,-4.5)});
