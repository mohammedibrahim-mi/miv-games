S.background=new THREE.Color(0x87cefa);S.fog=new THREE.Fog(0x87cefa,60,140);lights(1);
const FC=new THREE.Vector3(0,0,-10),RAD=44;
const field=new THREE.Mesh(new THREE.CircleGeometry(60,64),mat(0x4caf50));field.rotation.x=-Math.PI/2;field.position.copy(FC);S.add(field);
for(let i=0;i<8;i++){const r=new THREE.Mesh(new THREE.RingGeometry(i*5.5,i*5.5+2.75,64),mat(0x43a047));r.rotation.x=-Math.PI/2;r.position.set(FC.x,.01,FC.z);S.add(r)}
const rope=new THREE.Mesh(new THREE.TorusGeometry(RAD,.12,6,96),mat(0xffffff));rope.rotation.x=Math.PI/2;rope.position.set(FC.x,.12,FC.z);S.add(rope);
const stand=new THREE.Mesh(new THREE.CylinderGeometry(70,62,10,48,1,true),new THREE.MeshStandardMaterial({color:0x3b4a8f,side:THREE.BackSide,flatShading:true}));stand.position.set(FC.x,5,FC.z);S.add(stand);
const pitch=new THREE.Mesh(new THREE.PlaneGeometry(3,22),mat(0xd9c48f));pitch.rotation.x=-Math.PI/2;pitch.position.set(0,.02,-10);S.add(pitch);
[0,-20].forEach(z=>{const c=new THREE.Mesh(new THREE.PlaneGeometry(3,.08),mat(0xffffff));c.rotation.x=-Math.PI/2;c.position.set(0,.03,z);S.add(c)});
function stumps(z){const g=new THREE.Group();[-.11,0,.11].forEach(x=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.72,6),mat(0xf3e2b3));s.position.set(x,.36,0);g.add(s)});const b=new THREE.Mesh(new THREE.BoxGeometry(.26,.03,.03),mat(0xf3e2b3));b.position.y=.73;g.add(b);g.position.z=z;S.add(g);return g}
const myStumps=stumps(.9);stumps(-20.9);
function person(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(.45,.75,.3),mat(c));b.position.y=1.05;const h=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),mat(0xc98b5e));h.position.y=1.65;const l=new THREE.Mesh(new THREE.BoxGeometry(.4,.7,.25),mat(0xffffff));l.position.y=.35;g.add(b,h,l);S.add(g);return g}
const batter=person(0x2f5bff);batter.position.set(-.75,0,.25);const helm=new THREE.Mesh(new THREE.SphereGeometry(.23,10,6,0,Math.PI*2,0,Math.PI/2),mat(0x1d3fd6));helm.position.y=1.68;batter.add(helm);
const batPivot=new THREE.Group();batPivot.position.set(.25,1.1,0);const bat=new THREE.Mesh(new THREE.BoxGeometry(.12,.9,.05),mat(0xe9c46a));bat.position.y=-.5;batPivot.add(bat);batter.add(batPivot);
const bowler=person(0xffd23f);
const fielders=[[-14,-18],[14,-20],[-22,-6],[20,-4],[0,-32],[-10,4],[11,3],[-26,-24],[24,-26]].map(p=>{const f=person(0xffffff);f.position.set(p[0],0,p[1]);f.home=new THREE.Vector3(p[0],0,p[1]);return f});
const ball=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),mat(0xd62828));S.add(ball);
const ban=document.createElement('div');ban.style.cssText='position:fixed;left:0;right:0;top:34%;text-align:center;font:400 clamp(40px,9vw,84px) "Lilita One",Impact,sans-serif;color:#fff;-webkit-text-stroke:3px #141a3a;text-shadow:0 6px 0 #141a3a;pointer-events:none;opacity:0;transition:opacity .2s';document.body.appendChild(ban);
function flash(t,c){ban.textContent=t;ban.style.color=c||'#fff';ban.style.opacity=1;clearTimeout(ban._t);ban._t=setTimeout(()=>ban.style.opacity=0,1300)}
let st='menu',runs=0,wk=0,balls=0,phase='idle',pt=0,v=new THREE.Vector3(),swing=0,swung=false,bounced=false,hitBall=false,outcome='',sx=0,caught=false,fieldStop=0;
const BALLS=12,WK=3;
function hudT(){hud.textContent=runs+'/'+wk+'   ·   Ball '+Math.min(BALLS,balls+1)+'/'+BALLS}
function reset(){runs=0;wk=0;balls=0;hudT();nextBall()}
function nextBall(){phase='runup';pt=0;swung=false;bounced=false;hitBall=false;outcome='';caught=false;fieldStop=0;bowler.position.set(.5,0,-30);ball.visible=false;myStumps.rotation.x=0;batPivot.rotation.set(0,0,0);swing=0;fielders.forEach(f=>f.position.copy(f.home))}
function bowl(){phase='bowl';ball.visible=true;const x0=.4,y0=2.1,z0=-19.5;ball.position.set(x0,y0,z0);const sp=19+Math.random()*7+balls*.3;const bz=-7+Math.random()*5,bx=(Math.random()-.5)*.6;const t1=(bz-z0)/sp;v.set((bx-x0)/t1,(0-y0+.5*16*t1*t1)/t1,sp);sx=(Math.random()-.5)*2.2}
function start(){st='play';reset();MIV.start()}
function doSwing(){if(st!=='play'||!ok()||swung||phase!=='bowl')return;swung=true;swing=.001;const z=ball.position.z,y=ball.position.y,dx=Math.abs(ball.position.x-.05);
 if(z>-1.6&&z<.7&&y<1.6&&dx<.9){const err=z-(-.45),q=Math.max(0,1-Math.abs(err)/1.15);hitBall=true;phase='hit';const th=Math.max(-1.25,Math.min(1.25,-err*1.4))+(Math.random()-.5)*.25;const pw=12+q*30,loft=2+q*q*13+(Math.random()<.3?4:0);
  v.set(Math.sin(th)*pw,loft,-Math.cos(th)*pw);beep(320+q*500,.12,'square',.1);shake=.04+q*.08}
 else beep(180,.06,'sine',.05)}
addEventListener('pointerdown',doSwing);addEventListener('keydown',e=>{if(e.code==='Space')doSwing()});
function result(text,r,col,out){outcome=text;runs+=r;if(out)wk++;flash(text,col);phase='result';pt=0;hudT();MIV.score(runs)}
show('Boundary Bat','Tap or Space to swing as the ball reaches you. Early timing pulls to leg side, late steers to off side. 12 balls, 3 wickets.');begin(start);
nextBall();
const tmp=new THREE.Vector3();
loop(dt=>{
 if(swing>0){swing+=dt*7;batPivot.rotation.z=Math.min(2.4,swing*1.6);batPivot.rotation.y=-Math.min(1.2,swing*.6);if(swing>1.6)swing=0}
 if(st==='play'){pt+=dt;
  if(phase==='runup'){bowler.position.z=Math.min(-21,-30+pt*7);if(pt>1.25)bowl()}
  else if(phase==='bowl'){const pz=ball.position.z;v.y-=16*dt;if(bounced)v.x+=sx*dt;ball.position.addScaledVector(v,dt);
   if(ball.position.y<.09&&v.y<0){ball.position.y=.09;v.y*=-.55;bounced=true;beep(140,.03,'sine',.04)}
   if(pz<.9&&ball.position.z>=.9){if(Math.abs(ball.position.x)<.2&&ball.position.y<.78){myStumps.rotation.x=.5;beep(90,.4,'sawtooth',.1);result('Bowled!',0,'#ff5a5f',true)}}
   if(ball.position.z>4)result('Dot ball',0,'#fff',false)}
  else if(phase==='hit'){v.y-=16*dt;ball.position.addScaledVector(v,dt);
   const fx=ball.position.x-FC.x,fz=ball.position.z-FC.z,fd=Math.hypot(fx,fz);
   if(ball.position.y<.09&&v.y<0){if(!bounced){for(const f of fielders){if(Math.hypot(f.position.x-ball.position.x,f.position.z-ball.position.z)<2.2){result('Caught!',0,'#ff5a5f',true);caught=true;break}}}
    if(!caught){ball.position.y=.09;v.y*=-.4;v.x*=.75;v.z*=.75;bounced=true}}
   if(phase==='hit'){for(const f of fielders){if(bounced&&ball.position.y<.6&&Math.hypot(f.position.x-ball.position.x,f.position.z-ball.position.z)<1.4){v.multiplyScalar(.2);fieldStop=1}}
    if(fd>RAD){if(!bounced)result('SIX!',6,'#ffd23f',false);else result('FOUR!',4,'#3dff8a',false)}
    else if(Math.hypot(v.x,v.z)<1.2||fieldStop||pt>7){const d=Math.hypot(ball.position.x,ball.position.z);const r=d<12?0:d<22?1:d<32?2:3;result(r?r+(r>1?' runs':' run'):'No run',r,'#fff',false)}}
   fielders.forEach(f=>{const d=tmp.set(ball.position.x-f.position.x,0,ball.position.z-f.position.z);const l=d.length();if(l<9&&l>.5)f.position.addScaledVector(d,dt*4/l)})}
  else if(phase==='result'){if(pt>1.6){balls++;if(wk>=WK||balls>=BALLS){st='over';MIV.over(runs);show(runs+'/'+wk,'from '+balls+' balls · tap to bat again');begin(start)}else nextBall()}}}
 bowler.rotation.y=Math.PI;
 const follow=phase==='hit'||(phase==='result'&&hitBall);
 if(follow){tmp.set(ball.position.x*.6,8,ball.position.z*.6+10);C.position.lerp(tmp,Math.min(1,dt*2.5));C.lookAt(ball.position.x,0,ball.position.z)}
 else{tmp.set(.7,2.9,4.6);C.position.lerp(tmp,Math.min(1,dt*5));C.lookAt(0,.6,-14)}});