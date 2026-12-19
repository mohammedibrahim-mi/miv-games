/* Run Out Rush: you are the fielder in the ring. Chase it down, gather, and hit the stumps before they make their ground. */
CK.stadium({screenA:-.9});const PLn=CK.PL,ENDS=[0,-PLn],CREASE=[-1.22,-PLn+1.22];
const KIT=0x0f766e,TRIM=0xfacc15;
const bats=[0,1].map(i=>CK.player({bat:true,pads:true,helmet:true,gloves:true,kit:0xf2f4f8,trim:0x7c2d12,helmetCol:0x7c2d12}));
const bowler=CK.player({kit:KIT,trim:TRIM,pants:0x1b1f2a});const keeper=CK.player({keeper:true,kit:KIT,trim:TRIM,pants:0x1b1f2a,helmet:true,helmetCol:0x1b1f2a});
const me=CK.player({kit:KIT,trim:0xff8a5c,pants:0x1b1f2a,capCol:0xff8a5c});const ump=CK.umpire(-1.8,-PLn-1.6);
const stumps=[CK.stumps(0),CK.stumps(-PLn)];const ball=CK.ball();ball.show(false);
const others=[[60,24],[300,24],[200,28],[140,28],[20,36],[340,36]].map(q=>{const p=CK.player({kit:KIT,trim:TRIM,pants:0x1b1f2a,auto:true,autoFace:true});const s=CK.spot(q[0],q[1]);p.g.position.set(s[0],0,s[1]);p.pose('hands');p.home=s;return p});
/* markers: your aim, danger rings at both ends */
const aimM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.0,depthWrite:false});const aimDot=new THREE.Mesh(new THREE.RingGeometry(.25,.34,28),aimM);aimDot.rotation.x=-Math.PI/2;aimDot.userData.mivS=1;S.add(aimDot);
const lineG=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);const aimLine=new THREE.Line(lineG,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.0}));S.add(aimLine);
const dRing=ENDS.map(z=>{const m=new THREE.Mesh(new THREE.RingGeometry(.55,.72,32),new THREE.MeshBasicMaterial({color:0xff5a5f,transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(0,.03,z);m.userData.mivS=1;S.add(m);return m});
let st="menu",ph="idle",pt=0,score=0,ballNo=0,outs=0,conceded=0,bv=new THREE.Vector3(),have=false,aiming=false,aimP=new THREE.Vector3(),thr=null,runs=0,leg=[0,0],bz=[-1.05,-PLn+1.05],bdir=[0,0],callMore=true,ended=false,ts=1,gatherT=0,keeperT=-1,slowT=0;
const BALLS=10,tmp=new THREE.Vector3(),tmp2=new THREE.Vector3();
function hudT(){hud.textContent='Ball '+Math.min(BALLS,ballNo)+'/'+BALLS+' · Run outs '+outs+' · Runs conceded '+conceded+' · Score '+score;CK.sb({team:'FIELD',runs:outs,label:'Run outs',extra:[['Ball',Math.min(BALLS,ballNo)+'/'+BALLS],['Conceded',conceded],['Score',score]]})}
function setup(){ballNo++;ph='bowl';pt=0;have=false;aiming=false;thr=null;runs=0;ended=false;callMore=true;gatherT=0;keeperT=-1;ball.show(false);ball.live=false;stumps.forEach(s=>{s.reset();s.led(false)});
 bz=[-1.05,-PLn+1.05];bdir=[0,0];bats[0].g.position.set(-.32,0,bz[0]);bats[0].face(Math.PI/2);bats[0].pose('stance',8);bats[1].g.position.set(-1.1,0,bz[1]);bats[1].face(Math.PI);bats[1].pose('idle',8);bats.forEach(b=>b.run=0);
 keeper.g.position.set(-.1,0,7);keeper.face(Math.PI);keeper.pose('keep',6);bowler.g.position.set(.6,0,-PLn-7);bowler.face(0);bowler.pose('idle');bowler.run=1;
 /* the shot goes somewhere near you, but never straight at you */
 const a=(Math.random()<.5?1:-1)*(25+Math.random()*120);const d=21+Math.random()*4;const sp=CK.spot(a,d);me.g.position.set(sp[0],0,sp[1]);me.lookAt(0,-6);me.pose('crouch',6);me.run=0;me.dive=0;
 const off=(Math.random()<.5?1:-1)*(12+Math.random()*26),ha=(a+off)*Math.PI/180,spd=9+Math.random()*7+Math.min(4,ballNo*.4);bv.set(Math.sin(ha)*spd,.4,-Math.cos(ha)*spd);
 others.forEach(o=>{o.g.position.set(o.home[0],0,o.home[1]);o.pose('hands',5)});
 CK.cam.to([me.g.position.x*1.25,6,me.g.position.z*1.25+(me.g.position.z>-10?5:-5)],[0,0,-10],3,55);hudT()}
function hit(){ph='live';pt=0;ball.set(.05,.5,-1.15).show(true);ball.live=true;CK.knock(.7);bats[0].pose('drive',22);setTimeout(()=>bats[0].pose('driveF',9),160);
 bdir=[-1,1];bats.forEach(b=>b.pose('idle',6));CK.com('They are running!',1200);beep(660,.05,'triangle',.06)}
function batterSafe(i){const end=bdir[i]<0?1:bdir[i]>0?0:(Math.abs(bz[i]-CREASE[0])<Math.abs(bz[i]-CREASE[1])?0:1);return{end:end,safe:end===0?bz[i]>CREASE[0]-.05:bz[i]<CREASE[1]+.05}}
function inGround(end){/* is the batter heading to (or standing at) this end inside the crease? */for(let i=0;i<2;i++){const tgtEnd=bdir[i]<0?1:bdir[i]>0?0:(bz[i]>-PLn/2?0:1);if(tgtEnd!==end)continue;const safe=end===0?bz[i]>=CREASE[0]-.05:bz[i]<=CREASE[1]+.05;return{safe:safe,i:i,short:end===0?CREASE[0]-bz[i]:bz[i]-CREASE[1]}}return{safe:true}}
function breakWicket(end,direct){const g=inGround(end);stumps[end].knock(new THREE.Vector3(0,0,end?-1:1),direct?1.3:.7);stumps[end].led(true);if(ended)return;ended=true;
 if(!g.safe){outs++;const bonus=direct?200:120;const far=Math.hypot(thr?thr.from.x:0,thr?thr.from.z:0);const g2=bonus+Math.round(far*3);score+=g2;MIV.score(score);ts=.25;slowT=1.1;CK.call('RUN OUT',(direct?'Direct hit':'Keeper whips the bails off')+' · short by '+Math.max(.05,g.short).toFixed(2)+' m · +'+g2,'#3dff8a');CK.cheer(1.7,2800);ump.signal('out',1800);me.pose('celebrate',6);bats[g.i].pose('dejected',4);bats[g.i].run=0;bdir[g.i]=0}
 else{conceded+=runs;score-=runs*10;CK.call(direct?'SAFE':'IN',runs+' run'+(runs===1?'':'s')+(direct?' · hit, but they were home':''),'#ffd23f');me.pose('dejected',4)}
 bdir=[0,0];ph='after';pt=0;hudT()}
function throwTo(p){if(!have)return;have=false;aiming=false;aimM.opacity=0;aimLine.material.opacity=0;const from=me.worldHand(1,new THREE.Vector3());const dist=from.distanceTo(p);const err=(.02+dist*.012)*(Math.random()*2-1),err2=(Math.random()-.5)*dist*.01;
 const tgt=p.clone();tgt.x+=err*Math.cos(Math.atan2(p.z-from.z,p.x-from.x)+Math.PI/2)*1.4;tgt.z+=err2;tgt.y=.38;const sp=Math.min(30,18+dist*.35),T=dist/sp;thr={from:from,tgt:tgt,T:T,t:0,v:tgt.clone().sub(from).divideScalar(T)};thr.v.y+=.5*9.8*T;
 me.pose('throwRel',16);beep(420,.06,'triangle',.06);ball.set(from.x,from.y,from.z)}
function start(){score=0;ballNo=0;outs=0;conceded=0;st='play';MIV.start();setup()}
setup();ballNo=0;CK.cam.cut([me.g.position.x*1.25,6,me.g.position.z*1.25+5],[0,0,-10],55);hudT();
show('Run Out Rush','You field in the ring. The batter pushes it into a gap and they set off. Hold the mouse or a finger where you want to run (or use WASD) and you will scoop the ball up on the way past. Then press, aim at either set of stumps and release to throw: a direct hit, or a throw the keeper or bowler can gather, runs out anyone short of their ground. Red rings show the end where a batter is in danger. Ten balls; run outs score big, every run conceded costs you.');begin(start);
addEventListener('pointerdown',e=>{if(st!=='play')return;if(have){aiming=true}});
addEventListener('pointerup',e=>{if(st!=='play')return;if(have&&aiming){const g=groundPt(.4);if(g)throwTo(g)}});
addEventListener('keydown',e=>{if(st!=='play')return;if(e.code==='Digit1'||e.code==='KeyK')throwTo(new THREE.Vector3(0,.4,0));if(e.code==='Digit2'||e.code==='KeyB')throwTo(new THREE.Vector3(0,.4,-PLn))});
loop((dt,t)=>{if(st!=='play')return;if(slowT>0){slowT-=dt;if(slowT<=0)ts=1}const gdt=dt*ts;pt+=gdt;
 /* run the fielder: hold to run toward the finger, or WASD relative to the camera */
 let mvx=0,mvz=0;if(!have&&!thr&&ph==='live'){const kx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),kz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
  if(kx||kz){const f=tmp.set(0,0,0);C.getWorldDirection(f);f.y=0;f.normalize();const r=tmp2.set(-f.z,0,f.x);mvx=r.x*kx-f.x*kz;mvz=r.z*kx-f.z*kz}else if(P.down){const g=groundPt(0);if(g){mvx=g.x-me.g.position.x;mvz=g.z-me.g.position.z;if(Math.hypot(mvx,mvz)<.3)mvx=mvz=0}}}
 const ml=Math.hypot(mvx,mvz);if(ml>0){const sp=7.4*gdt;me.g.position.x+=mvx/ml*Math.min(sp,ml);me.g.position.z+=mvz/ml*Math.min(sp,ml);me.face(Math.atan2(mvx,mvz));me.run=1.2;if(me.poseName!=='idle')me.pose('idle',8)}else if(!thr)me.run=Math.max(0,me.run-dt*4);
 if(have){me.run=0;const g=groundPt(.4);if(aiming&&g){aimDot.position.set(g.x,.03,g.z);aimM.opacity=.85;const pa=lineG.attributes.position;pa.setXYZ(0,me.g.position.x,.5,me.g.position.z);pa.setXYZ(1,g.x,.4,g.z);pa.needsUpdate=true;aimLine.material.opacity=.5;me.lookAt(g.x,g.z)}else me.lookAt(0,-PLn/2);if(me.poseName!=='throwLoad'&&aiming)me.pose('throwLoad',10)}
 if(ph==='bowl'){const T=.9;bowler.g.position.z=-PLn-7+Math.min(1,pt/T)*7.9;if(pt>T-.25&&bowler.poseName!=='bowlRel'){bowler.pose('bowlRel',26);setTimeout(()=>bowler.pose('bowlFol',8),120);bowler.run=0}if(pt>=T+.35)hit()}
 else if(ph==='live'||ph==='after'){
  /* batters run; at each crease they decide whether to turn for another */
  for(let i=0;i<2;i++){if(!bdir[i])continue;bz[i]+=bdir[i]*6.3*gdt;const b=bats[i];b.g.position.z=bz[i];b.g.position.x=i?-1.1:-.6;b.face(bdir[i]<0?Math.PI:0);b.run=1.2;
   const reached=bdir[i]<0?bz[i]<=-PLn+.9:bz[i]>=-.9;if(reached){bz[i]=bdir[i]<0?-PLn+.9:-.9;if(i===0){runs++;const bp=ball.g.position,danger=have?Math.min(Math.hypot(me.g.position.x,me.g.position.z),Math.hypot(me.g.position.x,me.g.position.z+PLn)):99;callMore=!thr&&(have?danger>27:Math.hypot(bp.x-me.g.position.x,bp.z-me.g.position.z)>5)&&runs<3;if(!ended)CK.com(runs+' run'+(runs>1?'s':'')+(callMore?' · coming back for another!':''),1200)}
    if(callMore){bdir[i]=-bdir[i];if(i===1)callMore=callMore}else{bdir[i]=0;b.run=0;b.pose('idle',6)}}}
  if(!bdir[0]&&!bdir[1]&&!thr&&!ended&&ph==='live'&&runs>0&&!have){/* they stopped; the ball is still loose */}
  dRing.forEach((m,e)=>{const g=inGround(e);m.material.opacity=ph==='live'&&!g.safe?.55+.3*Math.sin(t*12):0});
  /* ball: rolls until you gather it, or flies on a throw */
  if(!have&&!thr){bv.y-=9.8*gdt;ball.g.position.addScaledVector(bv,gdt);if(ball.g.position.y<.07){ball.g.position.y=.07;bv.y=Math.abs(bv.y)>1?-bv.y*.3:0;const f=Math.max(0,1-.55*gdt);bv.x*=f;bv.z*=f}
   const d=Math.hypot(ball.g.position.x-me.g.position.x,ball.g.position.z-me.g.position.z);if(ph==='live'&&d<1.05){gatherT+=gdt;if(gatherT>.08){have=true;bv.set(0,0,0);beep(520,.05,'triangle',.06);CK.com('Got it! Press, aim, release to throw',1600)}}
   /* a backup fielder strolls in if you are too slow */
   if(ph==='live'&&pt>9&&!ended){ended=true;conceded+=runs;score-=runs*10;CK.call('TOO SLOW',runs+' runs','#ffd23f');ph='after';pt=0;bdir=[0,0];hudT()}}
  if(have)ball.g.position.copy(me.worldHand(1,tmp));
  if(thr){thr.t+=gdt;const p=tmp.copy(thr.from).addScaledVector(thr.v,thr.t);p.y-=.5*9.8*thr.t*thr.t;ball.g.position.copy(p);
   for(let e=0;e<2;e++){if(Math.abs(p.z-ENDS[e])<.2&&Math.abs(p.x)<.16&&p.y<.76&&!stumps[e].down){breakWicket(e,true);thr.v.multiplyScalar(.3)}}
   if(thr.t>=thr.T&&keeperT<0&&!ended){/* nearest end gathers it if the throw is close enough */let e=Math.abs(p.z)<Math.abs(p.z+PLn)?0:1;const dd=Math.hypot(p.x,p.z-ENDS[e]);if(dd<2.6){keeperT=.45;thr.gather=e;(e?bowler:keeper).pose('catch',14)}else{keeperT=1.6;thr.gather=e;CK.com('Wayward throw!',1200)}}
   if(keeperT>0){keeperT-=gdt;if(keeperT<=0&&!ended){thr.v.set(0,0,0);breakWicket(thr.gather,false)}}
   if(p.y<.07){thr.v.y=Math.abs(thr.v.y)*.25;thr.v.x*=.6;thr.v.z*=.6;thr.from.copy(p);thr.from.y=.08;thr.T=1e9;thr.t=0}}
  CK.cam.to([me.g.position.x*1.2+(have?0:0),5.5+(have?1.5:0),me.g.position.z*1.2+(me.g.position.z>-PLn/2?6:-6)],[me.g.position.x*.35,0,me.g.position.z*.35-PLn*.32],3,55)}
 if(ph==='after'&&pt>2.4){if(ballNo>=BALLS){st='over';setTimeout(()=>{MIV.over(Math.max(0,score));show(Math.max(0,score)+' points',outs+' run out'+(outs===1?'':'s')+', '+conceded+' runs conceded in '+BALLS+' balls. Tap to take the field again.');begin(start)},400);ph='done';return}setup()}
});
