mkGround({grass:0x3f9c46,grass2:0x48a850});S.background=new THREE.Color(0x87c8ff);
const GW=7.32,GH=2.44,GZ=-11;const postM=mat(0xffffff);[[-GW/2,GH/2,0],[GW/2,GH/2,0]].forEach(([x,y])=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,GH,8),postM);p.position.set(x,y,GZ);S.add(p)});const bar=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,GW,8),postM);bar.rotation.z=Math.PI/2;bar.position.set(0,GH,GZ);S.add(bar);
const netM=new THREE.Mesh(new THREE.PlaneGeometry(GW,GH,14,6),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.5}));netM.position.set(0,GH/2,GZ-1.2);S.add(netM);
const spot=new THREE.Mesh(new THREE.CircleGeometry(.12,12),new THREE.MeshBasicMaterial({color:0xffffff}));spot.rotation.x=-Math.PI/2;spot.position.set(0,.02,0);S.add(spot);
const ball=new THREE.Mesh(new THREE.SphereGeometry(.11,14,10),mat(0xffffff));S.add(ball);const kp=mkPerson(0xffd23f);kp.position.z=GZ+.3;const sh=mkPerson(0xff3b30,0,1);sh.position.set(-.6,0,.8);
const aimDot=new THREE.Mesh(new THREE.RingGeometry(.15,.22,20),new THREE.MeshBasicMaterial({color:0xff3b30}));aimDot.position.z=GZ+.02;S.add(aimDot);
let st='menu',mode='cpu',turn=0,phase='',kicks=[[],[]],t=0,v=new THREE.Vector3(),tgt=new THREE.Vector2(),dive=new THREE.Vector2(),diveT=0,keeperGuess=null,pending=null,round=0,swipe=null;
const NAMES=()=>mode==='cpu'?['You','CPU']:['Red','Blue'];
function hudT(){const n=NAMES();hud.textContent=n[0]+' '+kicks[0].map(k=>k?'⚽':'✖').join('')+' ('+kicks[0].filter(k=>k).length+')   ·   '+n[1]+' '+kicks[1].map(k=>k?'⚽':'✖').join('')+' ('+kicks[1].filter(k=>k).length+')   ·   '+(phase==='shoot'?n[turn]+' shoots: swipe at the goal':phase==='keep'?n[1-turn]+' dives: tap where to save':'')}
function setup(){ball.position.set(0,.11,0);v.set(0,0,0);kp.position.set(0,0,GZ+.3);kp.rotation.z=0;diveT=0;keeperGuess=null;pending=null;sh.children[0].material.color.set(turn===0?0xff3b30:0x2f7bff);kp.children[0].material.color.set(turn===0?0x2f7bff:0xff3b30);
 if(mode==='cpu'&&turn===1){phase='keep';say('CPU shoots: tap where you dive!','#ffd23f',1200);pending={x:(Math.random()-.5)*GW*.9,y:.3+Math.random()*(GH-.5),p:.8+Math.random()*.3};setTimeout(()=>{if(phase==='keep')shootGo()},2200)}else{phase='shoot'}hudT()}
function shootGo(){phase='fly';t=0;const p=pending;const T=.62/p.p;v.set(p.x/T,(p.y-.11+.5*9.8*T*T)/T,GZ/T);if(!keeperGuess){if(mode==='cpu'&&turn===0){keeperGuess={x:Math.random()<.25?0:(Math.random()<.5?-1:1)*(1+Math.random()*2.2),y:.4+Math.random()*1.6}}else keeperGuess={x:0,y:1}}diveT=0;beep(300,.1,'square',.08)}
addEventListener('pointerdown',e=>{swipe={x:e.clientX,y:e.clientY,t:performance.now()}});
addEventListener('pointerup',e=>{if(!swipe||st!=='play'||!ok()){swipe=null;return}const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y,dtm=Math.max(30,performance.now()-swipe.t);const tap=Math.hypot(dx,dy)<20;swipe=null;
 if(phase==='shoot'&&!tap&&dy<-20){const sp=Math.hypot(dx,dy)/dtm;const tx=Math.max(-GW,Math.min(GW,dx/innerWidth*GW*2.4)),ty=Math.max(.15,Math.min(GH+1.2,(-dy/innerHeight)*GH*2.2-.3));pending={x:tx,y:ty,p:Math.max(.6,Math.min(1.3,sp*.9))};
  if(mode==='pvp'){phase='keep';say('Pass to the keeper: tap where to dive!','#ffd23f',1400);hudT()}else shootGo()}
 else if(phase==='keep'&&tap){const g=new THREE.Raycaster();g.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1),C);const pl=new THREE.Plane(new THREE.Vector3(0,0,1),-GZ);const hit=new THREE.Vector3();if(g.ray.intersectPlane(pl,hit)){keeperGuess={x:Math.max(-GW/2,Math.min(GW/2,hit.x)),y:Math.max(.2,Math.min(GH,hit.y))};if(mode==='pvp'||turn===1)shootGo()}}});
function result(goal,why){phase='res';kicks[turn].push(goal);say(goal?'GOAL!':why,goal?'#3dff8a':'#ff5a5f',1100);beep(goal?880:200,.25,'triangle',.08);if(goal)shake=.1;MIV.score(kicks[0].filter(k=>k).length*100);hudT();
 setTimeout(()=>{if(st!=='play')return;const a=kicks[0].filter(k=>k).length,b=kicks[1].filter(k=>k).length,na=kicks[0].length,nb=kicks[1].length;let done=false;
  if(na<=5&&nb<=5){if(a+(5-na)<b||b+(5-nb)<a)done=true}else if(na===nb&&a!==b)done=true;if(na===5&&nb===5&&a!==b)done=true;
  if(done){st='over';const n=NAMES();const w=a>b?0:1;const sc=a*100+(w===0&&mode==='cpu'?300:0);MIV.over(sc);show(n[w]+' win'+(mode==='cpu'&&w===0?'!':'s!'),a+' – '+b+' on penalties · tap to play again');begin(()=>start(mode))}else{turn=1-turn;setup()}},1400)}
function start(m){mode=m||'cpu';kicks=[[],[]];turn=0;st='play';MIV.start();setup()}
const mb=btnBar([['👥 2 players',()=>{if(st==='menu'||st==='over'){hide();start('pvp')}},'#7fd4ff']],'left:50%;transform:translateX(-50%);bottom:14px');
show('Goal Duel','A penalty shoot-out, five kicks each then sudden death. When shooting, SWIPE up towards the goal: where you swipe sets the corner and height, a faster swipe kicks harder but can fly over. When keeping, TAP the spot in the goal where you want to dive before the kick. Tap here for You vs CPU, or use 2 players for pass-and-play.');begin(()=>start('cpu'));
C.position.set(0,1.7,3.6);C.lookAt(0,1,GZ);
loop((dt,tt)=>{mb.style.display=st==='menu'||st==='over'?'flex':'none';aimDot.visible=phase==='keep'&&!!keeperGuess;if(keeperGuess)aimDot.position.set(keeperGuess.x,keeperGuess.y,GZ+.05);
 if(phase==='fly'){t+=dt;v.y-=9.8*dt;ball.position.addScaledVector(v,dt);diveT=Math.min(1,diveT+dt*2.6);const kx=keeperGuess.x*diveT,ky=Math.max(0,(keeperGuess.y-1)*diveT);kp.position.set(kx,ky,GZ+.3);kp.rotation.z=-Math.sign(keeperGuess.x)*Math.min(1.3,Math.abs(keeperGuess.x)*.5)*diveT;
  if(ball.position.z<=GZ+.4&&phase==='fly'){const bx=ball.position.x,by=ball.position.y;const reach=Math.hypot(bx-kx,(by-(ky+.9))*.8);if(Math.abs(bx)>GW/2||by>GH||by<0)result(false,by>GH?'Over the bar!':'Wide!');else if(reach<1.05)result(false,'SAVED!');else result(true)}}
 else if(phase==='res'&&ball.position.z>GZ-1){ball.position.z-=dt*3}
 sh.position.set(-.6,0,.8);sh.rotation.x=phase==='fly'&&t<.2?-.5:0});
