/* Super Over: bat against a computer bowler. Read the length off the bounce marker, aim into the gaps, time the swing. */
CK.stadium({night:true});const PLn=CK.PL;
const HOME=0x1e3a8a,AWAY=0xd62839;
const bats=[CK.player({bat:true,pads:true,helmet:true,gloves:true,kit:0xf2f4f8,trim:HOME,helmetCol:HOME,batSticker:0xff8a5c}),CK.player({bat:true,pads:true,helmet:true,gloves:true,kit:0xf2f4f8,trim:HOME,helmetCol:HOME,batSticker:0xc6ff5c})];
const bowler=CK.player({kit:AWAY,trim:0xffd23f,pants:0x1b1f2a});const keeper=CK.player({keeper:true,kit:AWAY,trim:0xffd23f,pants:0x1b1f2a,helmet:true,helmetCol:0x1b1f2a});
const ump=CK.umpire(-.9,-PLn-1.4);ump.face(0);
const fielders=[];for(let i=0;i<9;i++){const f=CK.player({kit:AWAY,trim:0xffd23f,pants:0x1b1f2a});f.pose('hands');fielders.push(f)}
const stA=CK.stumps(0),stB=CK.stumps(-PLn);const ball=CK.ball();ball.show(false);
/* bounce marker and aim guide */
const ringM=new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:0,depthWrite:false});const ring=new THREE.Mesh(new THREE.RingGeometry(.16,.24,32),ringM);ring.rotation.x=-Math.PI/2;S.add(ring);ring.userData.mivS=1;
const aimG=new THREE.Group();S.add(aimG);const aimM=new THREE.MeshBasicMaterial({color:0x3dff8a,transparent:true,opacity:.5,depthWrite:false});
for(let i=0;i<7;i++){const d=new THREE.Mesh(new THREE.CircleGeometry(.16-i*.012,16),aimM);d.rotation.x=-Math.PI/2;d.position.z=-(2.2+i*1.5);aimG.add(d)}
const tip=new THREE.Mesh(new THREE.ConeGeometry(.35,.9,3),aimM);tip.rotation.x=-Math.PI/2;tip.position.z=-13;aimG.add(tip);aimG.children.forEach(c=>c.userData.mivS=1);aimG.position.set(-.2,.03,-1);
const NAMES=[[-100,'Square leg'],[-70,'Mid-wicket'],[-35,'Mid-on'],[-12,'Straight'],[12,'Straight'],[35,'Mid-off'],[70,'Cover'],[100,'Point']];
const zone=a=>{let b=NAMES[0][1];for(const n of NAMES)if(a>=n[0])b=n[1];return b};
const BOWL=[{n:'Pace',sp:[34,37],sw:0,tn:0,e:.58,kmh:1},{n:'Swing',sp:[31,34],sw:2.2,tn:0,e:.52,kmh:1},{n:'Spin',sp:[21,23.5],sw:0,tn:1,e:.5,kmh:1}];
let st='menu',ph='idle',pt=0,level=1,target=14,runs=0,wk=0,balls=0,over=[],total=0,striker=0,aim=0,loft=false,del=null,bt=null,swingT=-1,hitRes=null,hitI=0,fset='balanced',spots=[],bType=BOWL[0],tapNext=false,lastOut='',bounceShown=false,resultT=0,runAnim=null,ballsSpare=0,best=0;
const tmp=new THREE.Vector3(),tmp2=new THREE.Vector3();
function hudT(){hud.textContent='Match '+level+' · Runs '+runs+'/'+wk+' · Ball '+Math.min(6,balls+1)+'/6';CK.sb({team:'MIV',runs:runs,wk:wk,balls:balls,of:1,target:target,over:over,label:'Match '+level,extra:[['Bowler',bType.n]]})}
function place(){const s=bats[striker],n=bats[1-striker];s.g.position.set(-.32,0,-1.05);s.face(Math.PI/2);s.pose('stance',6);n.g.position.set(-1.25,0,-PLn+1.4);n.face(Math.PI);n.pose('idle',6);n.batTgt=[.0,-.5,.18,0,0,.15];
 keeper.g.position.set(-.1,0,bType.n==='Spin'?1.25:8);keeper.face(Math.PI);keeper.pose('keep',6);bowler.g.position.set(.6,0,-PLn-13);bowler.face(0);bowler.pose('idle');bowler.run=0}
function chooseField(){const need=target-runs,left=6-balls,rate=need/Math.max(1,left);let f;
 if(balls===0)f='balanced';else if(rate>2.4)f=balls>=4?'death':'defensive';else if(rate<1.2)f=bType.n==='Swing'?'slips':'attack';else f=over[over.length-1]===0?'attack':['balanced','death','defensive'][balls%3];
 if(bType.n==='Spin'&&f==='slips')f='spin';fset=f;spots=CK.fieldSpots(f).map(q=>[q[0]+(Math.random()-.5)*3,q[1]+(Math.random()-.5)*3]);fielders.forEach((fd,i)=>{fd.home=spots[i]})}
function next(){ph='walk';pt=0;del=null;swingT=-1;hitRes=null;bounceShown=false;runAnim=null;ball.show(false);ball.live=false;ringM.opacity=0;stA.reset();stB.reset();stA.led(false);place();chooseField();
 CK.com('Field: '+{balanced:'balanced',attack:'attacking, men in close',defensive:'boundary riders out',death:'death overs, sweepers back',slips:'slips and gully waiting',spin:'spin field, keeper up'}[fset],2400);hudT();
 CK.cam.to([.7,2.05,5.4],[0,.95,-11],5,50);CK.screen(runs+'/'+wk,'TARGET '+target,'NEED '+Math.max(0,target-runs)+' OFF '+(6-balls))}
function deliver(){/* the computer bowler picks a plan from the field and the state of the chase */
 const f=fset;let bz,bx;const r=Math.random();const lv=Math.min(level,8);
 if(f==='death'){bz=r<.55?-.9-Math.random()*.7:r<.8?-9.6-Math.random()*1.2:-5.5-Math.random()*2}else if(f==='attack'||f==='slips'){bz=-5.6-Math.random()*2.2}else if(f==='defensive'){bz=r<.5?-8-Math.random()*2:-4-Math.random()*2}else bz=-3.5-Math.random()*6;
 bx=(f==='death'?-.05:.18)+(Math.random()-.4)*.55;if(Math.random()<.12-lv*.008){bz=-11-Math.random()*1.5;bx=.9}/* a loose one now and then */
 const sp=bType.sp[0]+Math.random()*(bType.sp[1]-bType.sp[0])+lv*.45;const swing=bType.sw?(Math.random()<.5?-1:1)*bType.sw*(.6+Math.random()*.6):0;const turn=bType.tn?(Math.random()<.65?-1:1)*(.9+Math.random()*1.3):(Math.random()-.5)*.5;
 del=CK.delivery({bx:bx,bz:bz,speed:sp,swing:swing,turn:turn,e:bType.e+(bz<-8?.08:0)});ball.set(.45,2.15,-PLn+1.25).show(true);ball.live=true;
 ring.position.set(del.full?del.at.x:bx,.02,del.full?-.6:bz);ringM.opacity=del.full?0:.9;ringM.color.set(bz<-7.2?0xff5a5f:bz<-4.5?0xffd23f:0x3dff8a);
 CK.com(Math.round(sp*3.6)+' km/h · '+del.lengthName+(bType.n==='Spin'&&!del.full?(turn<0?' · turning in':' · turning away'):''),2000);beep(520,.04,'sine',.04)}
function shotPoses(){const short=!del.full&&del.bz<-7.2;if(short)return aim<0?['pull','pullF']:['cut','cutF'];if(loft)return['drive','loft'];if(aim<-35)return['drive','pullF'];return['drive','driveF']}
function swing(){if(st!=='play'||swingT>=0)return;if(ph==='walk'||ph==='runup'){return}if(ph!=='ball')return;swingT=pt;const b=bats[striker];const sp=shotPoses();b.pose(sp[0],24);setTimeout(()=>{if(b.poseName===sp[0])b.pose(sp[1],9)},170);beep(240,.05,'triangle',.03)}
function contact(){/* judge timing against the moment the ball reaches the hitting zone */
 const b=bats[striker];const short=!del.full&&del.bz<-7.2,zc=short?-.35:-.95,tb=del.tAt(zc)-.03,err=(swingT+.11)-tb;
 const natural=del.at.x>.25?55:del.at.x<-.2?-55:0,against=Math.min(1,Math.abs(aim-natural)/120),hard=(del.height>1.35?.25:0)+(Math.abs(del.at.x)>.85?.2:0);
 const win=.135*(1-.35*against)*(1-hard)*(bType.n==='Spin'?1.15:1),q=Math.max(0,1-Math.abs(err)/win);const bp=del.pos(tb+.03,tmp);
 if(Math.abs(err)>win*1.45)return miss('Played and missed');
 const p0=new THREE.Vector3(bp.x,Math.max(.25,bp.y),bp.z);let ang,spd,elev,kind;
 if(q<.18){/* edge */kind=err>0?'outside edge':'top edge';ang=err>0?140+Math.random()*25:aim+(Math.random()-.5)*40;spd=err>0?20+Math.random()*6:15+Math.random()*5;elev=err>0?.05+Math.random()*.12:.7+Math.random()*.25}
 else{kind=q>.82?'middled':q>.55?'well timed':'mistimed';ang=aim+err*260;spd=(loft?22:18)+q*(loft?16:17)+(del.speed-28)*.2;elev=loft?.42+q*.18:.05+Math.random()*.1+(q<.4?.25:0)}
 const a=ang*Math.PI/180,v=new THREE.Vector3(Math.sin(a)*Math.cos(elev),Math.sin(elev),-Math.cos(a)*Math.cos(elev)).multiplyScalar(spd);
 const fl=fielders.map(f=>({x:f.g.position.x,z:f.g.position.z,speed:6.8,reach:1.15}));fl.push({x:keeper.g.position.x,z:keeper.g.position.z,speed:4,reach:1.4});
 hitRes=CK.simHit(p0,v,fl,{runT:3.2,endZ:0});hitRes.kind=kind;hitRes.q=q;hitI=0;ph='hit';pt=0;ball.trail=true;
 CK.knock(q);shake=.03+q*.07;if(q>.82)MIV.fx(p0,[0xffd23f,0xffffff],14,3);
 if(hitRes.type==='catch'&&Math.random()<hitRes.diff*.45)hitRes.drop=true;
 const f=hitRes.fi!=null&&hitRes.fi<9?fielders[hitRes.fi]:null;if(f){f.chase=hitRes.p.clone();f.chaseT=hitRes.t}}
function miss(why){ph='miss';pt=0;hitRes=null;if(del.hits){wkt('Bowled','Through the gate. '+why+'.');stA.knock(new THREE.Vector3(del.at.x*.4,0,1),1.2);stA.led(true);ball.live=false}else{CK.com(why+' · '+del.lineName,1800)}}
function wkt(how,line){wk++;over.push('W');lastOut=how;CK.call('OUT',how,'#ff5a5f');CK.com(line,2600);ump.signal('out',1800);bowler.pose('appeal',6);beep(160,.3,'sawtooth',.08);shake=.12;CK.cheer(.6,1400);ph='result';pt=0;hudT()}
function scored(n,txt){runs+=n;over.push(n);total+=n;MIV.score(total);if(n===6){CK.call('SIX',txt,'#c6ff5c');ump.signal('sigSix',1800);CK.cheer(1.6,3200);MIV.fx(ball.g.position.clone(),[0xc6ff5c,0xffffff,0xff8a5c],40,6)}else if(n===4){CK.call('FOUR',txt,'#8aa4ff');ump.signal('sigFour',1800);CK.cheer(1.1,2400)}else{CK.com(txt,1800);if(n)CK.call(n+(n>1?' RUNS':' RUN'),'',"#fff")}ph='result';pt=0;hudT()}
function endBall(){balls++;hudT();if(runs>=target){ballsSpare=6-balls;total+=ballsSpare*5+20;MIV.score(total);st='won';ph='done';CK.call('WON','Chased '+target+' with '+ballsSpare+' ball'+(ballsSpare===1?'':'s')+' to spare','#3dff8a');CK.cheer(2,4000);bats.forEach(b=>b.pose('celebrate',6));
  setTimeout(()=>{show('Match '+level+' won','You chased '+target+' with '+ballsSpare+' to spare (+'+(ballsSpare*5+20)+' bonus). Next: a tougher target against a '+BOWL[level%3].n.toLowerCase()+' bowler.');begin(()=>{level++;startMatch()})},2300);return}
 if(wk>=2||balls>=6){st='over';ph='done';const sc=total;best=Math.max(best,level);CK.com('',1);setTimeout(()=>{MIV.over(sc);show(wk>=2?'All out':'Fell short',runs+'/'+wk+' chasing '+target+' in match '+level+'. Total '+sc+' points. Tap to start again from match 1.');begin(()=>{level=1;total=0;startMatch()})},900);return}
 next()}
function startMatch(){runs=0;wk=0;balls=0;over=[];striker=0;bType=BOWL[(level-1)%3];target=Math.min(30,12+level*2+(bType.n==='Spin'?-1:0));st='play';MIV.start();CK.call('MATCH '+level,'Need '+target+' off 6 · '+bType.n+' bowler','#ff8a5c');next()}
place();chooseField();fielders.forEach((f,i)=>f.g.position.set(spots[i][0],0,spots[i][1]));CK.cam.cut([.7,2.05,5.4],[0,.95,-11],50);hudT();
show('Super Over','Six balls, two wickets, one target. A marker shows where each ball pitches: green full, yellow good length, red short. Aim with the mouse or finger (left = leg side, right = off side), aim high on screen to loft it, and tap or press Space as the ball arrives. Hit the gaps; the field changes every ball.');begin(()=>{level=1;total=0;startMatch()});
addEventListener('pointerdown',e=>{if(st!=='play')return;if(ph==='result'&&pt>.5){tapNext=true;return}aimFromPointer();swing()});
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();if(ph==='result'&&pt>.5)tapNext=true;else swing()}if(e.code==='ArrowUp'||e.code==='KeyW')loft=true;if(e.code==='ArrowDown'||e.code==='KeyS')loft=false});
function aimFromPointer(){aim=Math.max(-100,Math.min(100,P.x*115));loft=P.y>.15}
let lastPX=0,lastPY=0;
loop((dt,t)=>{
 if(P.x!==lastPX||P.y!==lastPY){lastPX=P.x;lastPY=P.y;aimFromPointer()}const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(kx)aim=Math.max(-100,Math.min(100,aim+kx*dt*140));
 /* aim guide: green into a gap, amber near a fielder */
 aimG.rotation.y=-aim*Math.PI/180;aimG.visible=st==='play'&&(ph==='walk'||ph==='runup'||ph==='ball');let gap=99;fielders.forEach(f=>{const p=f.g.position,a=Math.atan2(p.x+.2,-(p.z+1))*180/Math.PI,dd=Math.hypot(p.x,p.z);if(dd>6)gap=Math.min(gap,Math.abs(a-aim)*(loft&&dd<26?.4:1))});
 aimM.color.set(gap>14?0x3dff8a:gap>7?0xffd23f:0xff5a5f);aimM.opacity=.35+.2*Math.sin(t*6);tip.scale.setScalar(loft?1.5:1);tip.position.y=loft?.6:0;
 /* fielders walk to their spots between balls, then crouch as the bowler arrives */
 fielders.forEach(f=>{if(f.chase&&ph==='hit')return;if(!f.home)return;const p=f.g.position,dx=f.home[0]-p.x,dz=f.home[1]-p.z,d=Math.hypot(dx,dz);if(d>.15){const s=Math.min(d,dt*7.5);p.x+=dx/d*s;p.z+=dz/d*s;f.run=Math.min(1,d/2);f.lookAt(f.home[0]+dx,f.home[1]+dz);if(f.poseName!=='idle')f.pose('idle')}else{f.run=0;f.lookAt(0,-2);if(ph==='runup'&&pt>.9&&f.poseName!=='crouch')f.pose('crouch',6);else if((ph==='walk')&&f.poseName!=='hands')f.pose('hands',5)}});
 if(st!=='play'){return}
 pt+=dt;ringM.opacity=Math.max(0,ringM.opacity-dt*.5);
 if(ph==='walk'){if(pt>1.1||tapNext){tapNext=false;ph='runup';pt=0;bowler.run=1;bowler.pose('idle')}}
 else if(ph==='runup'){const T=1.35;const z=-PLn-13+Math.min(1,pt/T)*(13+.9);bowler.g.position.z=z;bowler.run=pt<T-.28?1:.3;if(pt>T-.3&&bowler.poseName!=='bowlLoad')bowler.pose('bowlLoad',14);
  if(pt>T*.55&&bats[striker].poseName==='stance')bats[striker].pose('ready',5);
  if(pt>=T){bowler.pose('bowlRel',30);setTimeout(()=>bowler.pose('bowlFol',8),120);bowler.run=0;deliver();ph='ball';pt=0;bats[striker].pose('backlift',7);keeper.pose('crouch',5)}}
 else if(ph==='ball'){bowler.g.position.z+=dt*Math.max(0,2.5-pt*3);const p=del.pos(pt,tmp);ball.g.position.copy(p);
  if(!bounceShown&&pt>=del.tb){bounceShown=true;CK.thud()}
  if(swingT>=0&&pt>=swingT+.11){contact();return}
  if(p.z>-.05&&swingT<0&&!del._past){del._past=true;if(Math.abs(del.at.x)>.3&&bats[striker].poseName==='backlift')bats[striker].pose('leave',6)}
  if(p.z>.15){if(swingT<0){if(del.hits){wkt('Bowled','Left it alone and lost the off stump.');stA.knock(new THREE.Vector3(del.at.x*.4,0,1),1.2);stA.led(true)}else{const wide=Math.abs(del.at.x)>1.05;if(wide){runs++;total++;over.push('wd');CK.call('WIDE','',"#fff");ump.signal('sigWide',1500);balls--;ph='result';pt=0;hudT()}else{over.push(0);CK.com('Dot ball · '+del.lengthName+', '+del.lineName,1800);ph='result';pt=0;hudT()}}}else if(ph==='ball')miss('Too late')}
  if(p.z>5)ball.show(false)}
 else if(ph==='miss'){const p=del.pos(del.tArrive+pt,tmp);ball.g.position.copy(p);if(pt>.6&&ph==='miss'){if(!del.hits){over.push(0);ph='result';pt=0;hudT()}}}
 else if(ph==='hit'){const r=hitRes;hitI=Math.min(r.path.length-1,Math.floor(pt/r.dt));ball.g.position.copy(r.path[hitI]);
  const f=r.fi!=null&&r.fi<9?fielders[r.fi]:null;
  if(f&&f.chase){const p=f.g.position,dx=f.chase.x-p.x,dz=f.chase.z-p.z,d=Math.hypot(dx,dz);if(pt>.3&&d>.2){const s=Math.min(d,dt*Math.max(6.8,d/Math.max(.05,f.chaseT-pt)));p.x+=dx/d*s;p.z+=dz/d*s;f.run=1.2;f.lookAt(f.chase.x,f.chase.z)}else if(d<=.2){f.run=0;f.lookAt(ball.g.position.x,ball.g.position.z)}
   if(r.type==='catch'&&pt>r.t-.25&&f.poseName!=='catch'){f.pose('catch',14);if(r.dive){f.dive=1;f.diveS=Math.sign((ball.g.position.x-p.x)||1)}}}
  /* batters set off when it is not a boundary or a catch */
  if(r.type==='field'&&r.runs>0&&!runAnim&&pt>.35)runAnim={n:r.runs,t:0};
  const bp=ball.g.position,hgt=Math.max(1.5,bp.y);CK.cam.to([bp.x*.45+2,7+hgt*.6,bp.z*.45+12],[bp.x,bp.y*.5,bp.z],2.6,52);
  if(pt>=r.t){const fn=f?(zone(Math.atan2(f.g.position.x,-f.g.position.z)*180/Math.PI)).toLowerCase():'the keeper';
   if(r.type==='six')scored(6,(r.kind==='middled'?'Out of the screws':'Cleared the rope')+' over '+zone(Math.atan2(bp.x,-bp.z)*180/Math.PI).toLowerCase());
   else if(r.type==='four')scored(4,r.kind+', raced away through '+zone(Math.atan2(bp.x,-bp.z)*180/Math.PI).toLowerCase());
   else if(r.type==='catch'){if(r.drop){if(f){f.dive=0;f.pose('dejected',5)}scored(r.kind==='outside edge'?1:1,'Dropped at '+fn+'! Scrambled a single.')}else{if(f){f.pose('celebrate',6);setTimeout(()=>f.dive=0,600)}wkt('Caught',(r.kind==='outside edge'?'Feathered behind, taken at ':r.kind==='top edge'?'Top edge, swallowed at ':'Picked out ')+fn+'.')}}
   else{const n=r.runs;if(f)f.pose('throwRel',10);scored(n,n?n+' run'+(n>1?'s':'')+', fielded at '+fn+(r.close<.25&&n?' (tight call)':''):'Straight to '+fn+'. No run.')}
   if(ph==='result'&&r.type!=='six'&&r.type!=='four')ball.live=false}}
 else if(ph==='result'){if(runAnim){runAnim.t+=dt;const k=Math.min(runAnim.n,runAnim.t/1.15),done=Math.floor(k),fr=k>=runAnim.n?0:k-done,A=-1.05,B=-PLn+1.4;
   [0,1].forEach(i=>{const b=bats[i];let from=(i===striker)?A:B;if(done%2)from=from===A?B:A;const to=from===A?B:A;b.g.position.z=from+(to-from)*fr;b.g.position.x=i===striker?-.55:-1.25;b.run=k>=runAnim.n?0:1.2;b.face(to<from?Math.PI:0);if(b.poseName!=='idle')b.pose('idle',6)})}
  const wait=hitRes&&runAnim?Math.max(1.6,runAnim.n*1.15+.5):1.6;
  if(pt>wait||(tapNext&&pt>.5)){tapNext=false;if(runAnim&&runAnim.n%2)striker=1-striker;bats.forEach(b=>b.run=0);fielders.forEach(f=>{f.chase=null;f.dive=0});if(lastOut&&over[over.length-1]==='W'){lastOut=''}endBall()}}
});
