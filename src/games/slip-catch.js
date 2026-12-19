/* Slip Catch: you are second slip. Shuffle into line, dive for the wide ones, catch the edges. */
CK.stadium({night:false,screenA:2.4});const PLn=CK.PL;
const KIT=0xf4f4ef,TRIM=0x1e3a8a;
const batter=CK.player({bat:true,pads:true,helmet:true,gloves:true,kit:0xf2f4f8,trim:0x8b1e3f,helmetCol:0x8b1e3f});batter.g.position.set(-.32,0,-1.05);batter.face(Math.PI/2);
const bowler=CK.player({kit:KIT,trim:TRIM,pants:KIT});const keeper=CK.player({keeper:true,kit:KIT,trim:TRIM,pants:KIT,helmet:true,helmetCol:TRIM});keeper.g.position.set(-.05,0,9);keeper.face(Math.PI);
const ump=CK.umpire(-1.6,-PLn-1.5);ump.face(0);CK.stumps(0);CK.stumps(-PLn);const ball=CK.ball();ball.show(false);
/* the cordon: first slip, you (second), third slip, gully */
const cord=[[163,9.2],[155,9.6],[147,10.1],[128,11.4]].map(q=>CK.spot(q[0],q[1]));
const mates=[0,2,3].map(i=>{const p=CK.player({kit:KIT,trim:TRIM,pants:KIT});p.g.position.set(cord[i][0],0,cord[i][1]);p.lookAt(0,-1);p.pose('crouch');p.home=cord[i];return p});
const me=CK.player({kit:KIT,trim:0xff8a5c,pants:KIT,capCol:0xff8a5c});const home=new THREE.Vector3(cord[1][0],0,cord[1][1]);me.g.position.copy(home);me.lookAt(0,-1);me.pose('crouch');
/* lateral axis: perpendicular to the line from the bat to you */
const toMe=new THREE.Vector3(home.x,0,home.z+.9).normalize(),lat=new THREE.Vector3(toMe.z,0,-toMe.x);/* lat is screen-right from the camera behind you */
const camPos=home.clone().addScaledVector(toMe,4.2).add(new THREE.Vector3(0,2.1,0)),camLook=new THREE.Vector3(-.2,.9,-2);
/* landing guide shown when the edge comes */
const gM=new THREE.MeshBasicMaterial({color:0xff8a5c,transparent:true,opacity:0,depthWrite:false});const guide=new THREE.Mesh(new THREE.RingGeometry(.28,.36,28),gM);guide.userData.mivS=1;S.add(guide);
let st='menu',ph='idle',pt=0,s=0,sT=0,dive=0,diveDir=0,score=0,lives=3,caught=0,streak=0,balls=0,del=null,edge=null,ts=1,pace=1,res=null,tap=false,lastKind='';
function hudT(){hud.textContent='Catches '+caught+' · Drops left '+lives+' · Streak '+streak;CK.sb({team:'SLIP',runs:caught,label:'Catches',extra:[['Pace',Math.round(128+pace*14)+' km/h'],['Streak',streak],['Lives','●'.repeat(Math.max(0,lives))+'○'.repeat(Math.max(0,3-lives))]]})}
function next(){ph='runup';pt=0;edge=null;res=null;ball.show(false);ball.live=false;gM.opacity=0;bowler.g.position.set(.6,0,-PLn-12);bowler.face(0);bowler.pose('idle');bowler.run=1;batter.pose('stance',6);me.pose('crouch',6);dive=0;me.dive=0;mates.forEach(m=>{m.pose('crouch',6);m.dive=0;m.g.position.set(m.home[0],0,m.home[1])});keeper.pose('keep',6);CK.cam.to(camPos.toArray(),camLook.toArray(),4,55)}
function deliver(){const sp=34+pace*3.5+Math.random()*2;const sw=(Math.random()<.6?1:-.5)*(1.2+pace*.4);del=CK.delivery({bx:.25+Math.random()*.35,bz:-5-Math.random()*2.5,speed:sp,swing:sw,e:.56});ball.set(.45,2.15,-PLn+1.25).show(true);ball.live=true;ph='ball';pt=0;
 bowler.pose('bowlRel',28);setTimeout(()=>bowler.pose('bowlFol',8),120);bowler.run=0;batter.pose('backlift',7);
 /* most deliveries find the edge once you are warmed up; a few are left alone to keep you honest */
 const r=Math.random();del.plan=r<.12?'leave':r<.2?'keeper':'edge';CK.com(Math.round(sp*3.6)+' km/h · '+(sw>0?'shaping away':'nipping back'),1600)}
function makeEdge(){const tb=del.tAt(-.95),p0=del.pos(tb,new THREE.Vector3());const slot=del.plan==='keeper'?-1:Math.floor(Math.random()*10);
 /* target: where the ball crosses your line, as an offset along the cordon and a height */
 let off,h;if(del.plan==='keeper'){off=null}else if(slot<6){off=(Math.random()-.5)*Math.min(3.6,1.2+pace*.7)+((Math.random()<.3)?(Math.random()<.5?-1:1)*1.7:0);h=.25+Math.random()*1.7}else{const m=slot<8?0:1;off=null;edge={mate:m}}
 let tgt;if(del.plan==='keeper')tgt=keeper.g.position.clone().add(new THREE.Vector3((Math.random()-.5)*.6,.9,0));else if(edge&&edge.mate!=null)tgt=mates[edge.mate].g.position.clone().add(new THREE.Vector3((Math.random()-.5)*1,.6+Math.random()*.6,0));else tgt=home.clone().addScaledVector(lat,off).setY(h);
 const T=p0.distanceTo(tgt)/(del.speed*.78);const v=tgt.clone().sub(p0).divideScalar(T);v.y+=.5*9.8*T;edge=Object.assign(edge||{},{p0:p0,v:v,T:T,off:off,h:h,t:0,tgt:tgt});
 CK.knock(.25);ts=.38;if(off!=null){guide.position.copy(home).addScaledVector(lat,off).setY(.03);gM.opacity=.0}batter.pose(Math.random()<.5?'defend':'drive',22);setTimeout(()=>batter.pose('defend',8),180);ph='edge';pt=0}
function resolveCatch(){const pos=me.g.position,b=edge.tgt;const d=b.clone().sub(pos);const along=d.dot(lat),hh=b.y;const reachL=dive?1.75:.55,reachH=dive?[.1,1.5]:[.15,2.05];
 const okC=Math.abs(along)<=reachL&&hh>=reachH[0]&&hh<=reachH[1];const hard=Math.abs(along)>1.1||hh<.3||hh>1.8;
 if(okC){caught++;streak++;const g=Math.round((100+(hard?80:0)+(dive?40:0))*(1+Math.min(10,streak)*.1)*(1+pace*.2));score+=g;MIV.score(score);CK.call(hard?'SCREAMER':'CAUGHT',(dive?'Full-length dive':'Taken cleanly')+' · +'+g,'#3dff8a');CK.cheer(hard?1.6:1,2200);ump.signal('out',1600);
  me.pose('celebrate',7);mates.forEach(m=>m.pose('celebrate',6));batter.pose('dejected',4);beep(880,.08,'triangle',.08);setTimeout(()=>beep(1320,.18,'triangle',.08),90);pace=Math.min(4,pace+.18);res='catch'}
 else{lives--;streak=0;CK.call('DROPPED',Math.abs(along)>reachL?'Out of reach: get across earlier or dive':hh<reachH[0]?'Died in front of you':'Over your head','#ff5a5f');beep(150,.3,'sawtooth',.08);shake=.12;me.pose('dejected',5);res='drop'}
 hudT();ph='after';pt=0}
function doDive(){if(ph!=='edge'&&ph!=='ball'||dive)return;const tgtS=edge&&edge.off!=null?edge.off:(P.x>0?2:-2);diveDir=Math.sign((tgtS-s)||1);if(Math.abs(tgtS-s)<.35)return;dive=1;me.pose('catch',16);beep(300,.06,'sine',.06)}
function start(){score=0;lives=3;caught=0;streak=0;balls=0;pace=1;st='play';MIV.start();hudT();next()}
next();CK.cam.cut(camPos.toArray(),camLook.toArray(),55);hudT();
show('Slip Catch','You are standing at second slip. Edges come off the bat at 130 to 150 km/h. Move left and right with the mouse, a finger or the arrow keys to get in line, and tap or press Space to dive for the wide ones. Catches between knee and head height are safe; dives reach further but only below the chest. Balls heading for first slip, third slip, gully or the keeper are theirs. Three drops and you are out of the cordon.');begin(start);
addEventListener('pointerdown',e=>{if(st!=='play')return;if(ph==='after'&&pt>.6){tap=true;return}doDive()});
addEventListener('keydown',e=>{if(st!=='play')return;if(e.code==='Space'){e.preventDefault();if(ph==='after')tap=true;else doDive()}});
const tmp=new THREE.Vector3();let lpx=0;
loop((dt,t)=>{if(st!=='play')return;const gdt=dt*ts;ts+=(1-ts)*Math.min(1,dt*1.3);pt+=gdt;
 /* movement along the cordon: screen-right moves you to your right */
 if(!dive){const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(kx)sT=CK.clamp(sT+kx*dt*4,-2.4,2.4);else if(P.x!==lpx){lpx=P.x;sT=CK.clamp(P.x*2.6,-2.4,2.4)}const ds=sT-s,mv=Math.sign(ds)*Math.min(Math.abs(ds),dt*4.2);s+=mv;me.run=Math.min(1,Math.abs(ds)*1.5)*.5}
 else{dive=Math.min(1.6,dive+dt*2.6);s+=diveDir*dt*5.2*Math.max(0,1.15-dive);me.dive=Math.min(1,dive*1.6);me.diveS=diveDir;me.run=0}
 me.g.position.copy(home).addScaledVector(lat,s);
 if(ph==='runup'){const T=1.3;bowler.g.position.z=-PLn-12+Math.min(1,pt/T)*12.9;if(pt>T-.3&&bowler.poseName!=='bowlLoad')bowler.pose('bowlLoad',14);if(pt>=T)deliver()}
 else if(ph==='ball'){const p=del.pos(pt,tmp);ball.g.position.copy(p);bowler.g.position.z+=gdt*Math.max(0,2.2-pt*3);const tb=del.tAt(-.95);
  if(pt>=tb){if(del.plan==='leave'){batter.pose('leave',8);ph='leave';pt=0}else makeEdge()}}
 else if(ph==='leave'){const p=del.pos(del.tAt(-.95)+pt,tmp);ball.g.position.copy(p);if(p.z>8.5){ball.show(false);CK.com('Left alone. Stay down.',1200);ph='after';pt=.4;res='none'}}
 else if(ph==='edge'){const e=edge;e.t=pt;const p=tmp.copy(e.p0).addScaledVector(e.v,pt);p.y-=.5*9.8*pt*pt;ball.g.position.copy(p);gM.opacity=e.off!=null?Math.min(.8,pt*3):0;guide.scale.setScalar(1.4-Math.min(1,pt/e.T)*.6);
  if(pt>=e.T){if(e.off!=null)resolveCatch();else{const who=e.mate!=null?mates[e.mate]:keeper;who.pose('catch',14);caught+=0;CK.call(e.mate!=null?'TAKEN':'KEEPER',e.mate!=null?['First slip','Third slip','Gully'][e.mate]+' takes it':'Regulation take','#fff');CK.cheer(.6,1400);ph='after';pt=0;res='mate';ball.show(false)}}}
 else if(ph==='after'){if(res==='drop'){const e=edge;const p=tmp.copy(e.p0).addScaledVector(e.v,e.T+pt*.6);p.y=Math.max(.07,p.y-.5*9.8*Math.pow(e.T+pt*.6,2));ball.g.position.copy(p)}else if(res==='catch'){ball.g.position.copy(me.worldHand(0,tmp))}
  if(pt>1.7||(tap&&pt>.6)){tap=false;balls++;if(lives<=0){st='over';ph='done';setTimeout(()=>{MIV.over(score);show(score+' points',caught+' catches, best pace '+Math.round(128+pace*14)+' km/h. Tap to take your place in the cordon again.');begin(start)},500);return}next()}}
});
