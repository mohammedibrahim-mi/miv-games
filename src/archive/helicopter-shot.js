mkGround({night:true,grass:0x3f9c46,grass2:0x3a8f40});
const ROPE=new THREE.Mesh(new THREE.TorusGeometry(60,.15,6,96),mat(0xffffff));ROPE.rotation.x=Math.PI/2;ROPE.position.set(0,.15,-10);S.add(ROPE);
const marks=[];[30,45,60].forEach(r=>{const m=labelMesh(r+'m',3,1.2,null,'#ffffff');m.rotation.x=-Math.PI/2;m.position.set(0,.05,-r);S.add(m)});
const stumps=mkStumps(.9);const me=mkPerson(0xffd23f,0,1);me.position.set(-.7,0,.2);const piv=new THREE.Group();piv.position.set(.25,1.1,0);const bt=new THREE.Mesh(new THREE.BoxGeometry(.12,.9,.05),mat(0xe9c46a));bt.position.y=-.5;piv.add(bt);me.add(piv);
const bowler=mkPerson(0x2f5bff);const ball=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),mat(0xffffff,{emissive:0x555555}));S.add(ball);
let st='menu',phase='wait',pt=0,v=new THREE.Vector3(),balls=0,total=0,sixes=0,best=0,swipeT=0,swing=0,flight=0;
const BALLS=10;function hudT(){hud.textContent='Total '+Math.round(total)+' m   ·   Sixes '+sixes+'   ·   Longest '+Math.round(best)+' m   ·   Ball '+Math.min(BALLS,balls+1)+'/'+BALLS}
function next(){phase='runup';pt=0;ball.visible=false;bowler.position.set(.4,0,-30);piv.rotation.set(0,0,0);swing=0}
function bowl(){phase='bowl';ball.visible=true;ball.position.set(.4,2.1,-19.5);const sp=21+Math.random()*7,bz=-1.4+Math.random()*.9;const t1=(bz+19.5)/sp;v.set(-.35/t1,(-2.1+.5*16*t1*t1)/t1,sp)}
addEventListener('pointerdown',()=>{swipeT=performance.now()});
addEventListener('pointerup',()=>flick(P.sx-P.ox,P.sy-P.oy,performance.now()-swipeT));
function flick(dx,dy,ms0){if(st!=='play'||phase!=='bowl'||!ok())return;if(dy>-40)return;const ms=Math.max(40,ms0);const spd=Math.min(3.5,Math.hypot(dx,dy)/ms);swing=.001;
 const z=ball.position.z,err=Math.abs(z-(-.4));if(z<-1.9||z>.8||ball.position.y>1.7){beep(150,.08,'sine',.05);say('Too early or too late','#fff',700);return}
 const q=Math.max(0,1-err/1.1),pow=(10+spd*14)*(.35+.65*q),ang=Math.max(-1,Math.min(1,dx/innerWidth*3));v.set(Math.sin(ang)*pow,pow*(.32+.18*Math.min(1,(-dy)/innerHeight*2)),-Math.cos(ang)*pow);phase='hit';flight=0;beep(260+q*500,.12,'square',.1);shake=.05+q*.08}
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat)flick(0,-300,110)});
function land(){const d=Math.hypot(ball.position.x,ball.position.z+10)>60?Math.hypot(ball.position.x,ball.position.z):Math.hypot(ball.position.x,ball.position.z);return d}
function start(){balls=0;total=0;sixes=0;best=0;st='play';hudT();next();MIV.start()}
next();show('Helicopter Shot','Power-hitting under lights. As the yorker arrives, flick UP fast (swipe or Space). A faster flick hits further; swipe left or right to aim. Clear the 60 m rope for a six. 10 balls: hit the longest total distance.');begin(start);
const tmp=new THREE.Vector3();
loop(dt=>{if(swing>0){swing+=dt*8;piv.rotation.z=Math.min(3,swing*1.8);piv.rotation.y=-Math.min(2,swing);if(swing>2.5)swing=0}
 if(st==='play'){pt+=dt;if(phase==='runup'){bowler.position.z=Math.min(-21,-30+pt*7);if(pt>1.3)bowl()}
  else if(phase==='bowl'){v.y-=16*dt;ball.position.addScaledVector(v,dt);if(ball.position.y<.1&&v.y<0){ball.position.y=.1;v.y*=-.45}if(ball.position.z>2.5){say('Missed it','#ff5a5f',700);phase='res';pt=0}}
  else if(phase==='hit'){flight+=dt;v.y-=12*dt;ball.position.addScaledVector(v,dt);const d=Math.hypot(ball.position.x,ball.position.z+10);
   if(ball.position.y<=.1&&v.y<0||d>60){const dist=Math.hypot(ball.position.x,ball.position.z);const six=d>60&&ball.position.y>.1;total+=dist;best=Math.max(best,dist);if(six){sixes++;say('SIX! '+Math.round(dist)+' m','#ffd23f',1300);beep(1046,.3,'triangle')}else say(Math.round(dist)+' m','#ffffff',1000);hudT();MIV.score(Math.round(total));phase='res';pt=0}}
  else if(phase==='res'&&pt>1.5){balls++;if(balls>=BALLS){st='over';MIV.over(Math.round(total));show(Math.round(total)+' m total',sixes+' sixes · longest '+Math.round(best)+' m · tap to bat again');begin(start)}else next()}}
 if(phase==='hit'){tmp.set(ball.position.x*.5,8,ball.position.z*.5+10);C.position.lerp(tmp,Math.min(1,dt*2.5));C.lookAt(ball.position.x,ball.position.y*.5,ball.position.z)}else{tmp.set(.8,2.8,4.6);C.position.lerp(tmp,Math.min(1,dt*5));C.lookAt(0,.6,-14)}});