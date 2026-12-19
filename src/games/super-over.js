mkGround({night:true,grass:0x3f9c46,grass2:0x3a8f40});
const RAD=55;const rope=new THREE.Mesh(new THREE.TorusGeometry(RAD,.15,6,96),mat(0xffffff));rope.rotation.x=Math.PI/2;rope.position.set(0,.15,-10);S.add(rope);
mkStumps(.9);const me=mkPerson(0x2f5bff,0,1);me.position.set(-.7,0,.2);const piv=new THREE.Group();piv.position.set(.25,1.1,0);const bt=new THREE.Mesh(new THREE.BoxGeometry(.12,.9,.05),mat(0xe9c46a));bt.position.y=-.5;piv.add(bt);me.add(piv);
const bowler=mkPerson(0xff5a5f);const ball=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),mat(0xffffff,{emissive:0x555555}));S.add(ball);
const fielders=[];for(let i=0;i<8;i++){const f=mkPerson(0xff5a5f);fielders.push(f)}
const aim=new THREE.Mesh(new THREE.ConeGeometry(.6,3,3),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.7}));aim.rotation.x=-Math.PI/2;S.add(aim);
let st='menu',phase='wait',pt=0,v=new THREE.Vector3(),ang=0,balls=0,runs=0,wk=0,target=0,bounced=false,swing=0,lastBall='';
function setField(){fielders.forEach(f=>{const a=(Math.random()-.5)*Math.PI*1.7,r=16+Math.random()*30;f.userData.home=new THREE.Vector3(Math.sin(a)*r,0,-Math.cos(a)*r+(Math.random()-.5)*4);f.position.copy(f.userData.home);f.rotation.y=Math.atan2(-f.position.x,-f.position.z)})}
function hudT(){hud.textContent='Target '+target+'   ·   '+runs+'/'+wk+'   ·   Ball '+Math.min(6,balls+1)+'/6   ·   Need '+Math.max(0,target-runs)}
function next(){phase='runup';pt=0;ball.visible=false;bowler.position.set(.4,0,-30);piv.rotation.set(0,0,0);swing=0;bounced=false;setField()}
function bowl(){phase='bowl';ball.visible=true;ball.position.set(.4,2.1,-19.5);const sp=22+Math.random()*6,bz=-3-Math.random()*4;const t1=(bz+19.5)/sp;v.set(-.35/t1,(-2.1+.5*16*t1*t1)/t1,sp)}
function hit(){if(st!=='play'||phase!=='bowl'||!ok()||swing)return;swing=.001;const z=ball.position.z;if(z<-1.8||z>.7||ball.position.y>1.7){beep(160,.08,'sine',.05);return}const q=Math.max(0,1-Math.abs(z+.45)/1.15);
 const pw=14+q*26,loft=q>.75?9+q*5:2+q*4;v.set(Math.sin(ang)*pw,loft,-Math.cos(ang)*pw);phase='hit';pt=0;bounced=false;beep(300+q*500,.12,'square',.1);shake=.04+q*.06}
addEventListener('pointerdown',hit);addEventListener('keydown',e=>{if(e.code==='Space')hit()});
function res(t,r,out,c){runs+=r;if(out)wk++;say(t,c,1100);phase='res';pt=0;hudT();MIV.score(runs)}
function start(){balls=0;runs=0;wk=0;target=14+Math.floor(Math.random()*8);st='play';hudT();next();MIV.start()}
next();show('Super Over','Six balls, two wickets, one target. The field moves every ball: aim your shot into the gaps by pointing (mouse/finger or Left/Right), then tap or Space to swing as the ball arrives. Perfect timing lofts it; fielders catch anything in the air near them.');begin(start);
const tmp=new THREE.Vector3();
loop(dt=>{const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(kx)ang=Math.max(-1.3,Math.min(1.3,ang+kx*dt*1.5));else if(Math.abs(P.x)>0)ang=Math.max(-1.3,Math.min(1.3,P.x*1.4));
 aim.position.set(Math.sin(ang)*5,.1,-Math.cos(ang)*5);aim.rotation.z=-ang;aim.visible=phase!=='hit';
 if(swing>0){swing+=dt*7;piv.rotation.z=Math.min(2.4,swing*1.6);if(swing>1.6)swing=0}
 if(st==='play'){pt+=dt;if(phase==='runup'){bowler.position.z=Math.min(-21,-30+pt*7);if(pt>1.25)bowl()}
  else if(phase==='bowl'){v.y-=16*dt;ball.position.addScaledVector(v,dt);if(ball.position.y<.1&&v.y<0){ball.position.y=.1;v.y*=-.5}if(ball.position.z>1.2)res('Missed: dot ball',0,false,'#fff')}
  else if(phase==='hit'){v.y-=12*dt;ball.position.addScaledVector(v,dt);if(ball.position.y<.1&&v.y<0){ball.position.y=.1;v.y*=-.4;v.x*=.75;v.z*=.75;bounced=true}
   for(const f of fielders){const d=tmp.set(ball.position.x-f.position.x,0,ball.position.z-f.position.z);const l=d.length();if(l<14&&l>.3)f.position.addScaledVector(d,dt*6.5/l);if(l<1.3&&ball.position.y<2.6){if(!bounced&&ball.position.y>.3){res('CAUGHT!',0,true,'#ff5a5f');break}else{const dd=Math.hypot(ball.position.x,ball.position.z);res(dd>30?'2 runs':'1 run',dd>30?2:1,false,'#fff');break}}}
   if(phase==='hit'&&Math.hypot(ball.position.x,ball.position.z+10)>RAD){if(!bounced)res('SIX!',6,false,'#ffd23f');else res('FOUR!',4,false,'#3dff8a')}
   if(phase==='hit'&&(Math.hypot(v.x,v.z)<.8||pt>6)){const dd=Math.hypot(ball.position.x,ball.position.z);const r=dd<10?0:dd<25?1:2;res(r?r+' run'+(r>1?'s':''):'No run',r,false,'#fff')}}
  else if(phase==='res'&&pt>1.5){balls++;if(runs>=target||wk>=2||balls>=6){st='over';const win=runs>=target;const sc=win?100+(6-balls)*20+runs:runs*3;MIV.over(sc);show(win?'You won the Super Over!':'Fell short',runs+'/'+wk+' chasing '+target+' · tap to try another');begin(start)}else next()}}
 if(phase==='hit'){tmp.set(ball.position.x*.5,9,ball.position.z*.5+10);C.position.lerp(tmp,Math.min(1,dt*2.5));C.lookAt(ball.position.x,0,ball.position.z)}else{tmp.set(.7,3.2,5);C.position.lerp(tmp,Math.min(1,dt*5));C.lookAt(0,.6,-14)}});