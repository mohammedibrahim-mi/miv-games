mkGround({grass:0x58b05a,pitch:0xe0c890});
const stumps=mkStumps(-20.9);const bat=mkPerson(0x2f5bff);bat.position.set(.5,0,-20.3);const batP=new THREE.Group();batP.position.set(-.3,1.1,0);const bm=new THREE.Mesh(new THREE.BoxGeometry(.12,.9,.05),mat(0xe9c46a));bm.position.y=-.5;batP.add(bm);bat.add(batP);
const ball=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),mat(0xd62828,{emissive:0x400000}));S.add(ball);
const cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:1';document.body.appendChild(cv);const cx=cv.getContext('2d');function cf(){cv.width=innerWidth;cv.height=innerHeight}addEventListener('resize',cf);cf();
let st='menu',phase='draw',pts=[],v=new THREE.Vector3(),drift=0,turn=0,bounced=false,pred=0,pt=0,balls=0,wk=0,runs=0,dots=0,res=null;
const OV=12;function sc(){return Math.max(0,wk*25+dots*5-runs)}
function hudT(){hud.textContent='Wickets '+wk+'   ·   Runs '+runs+'   ·   Ball '+Math.min(OV,balls+1)+'/'+OV}
function ready(){phase='draw';pts=[];ball.position.set(.3,2,0);v.set(0,0,0);bounced=false;res=null;stumps.rotation.x=0;batP.rotation.set(0,0,0);bat.position.x=.5}
addEventListener('pointerdown',e=>{if(st==='play'&&phase==='draw'&&ok())pts=[{x:e.clientX,y:e.clientY}]});
addEventListener('pointermove',e=>{if(phase==='draw'&&P.down&&pts.length)pts.push({x:e.clientX,y:e.clientY})});
addEventListener('pointerup',()=>{if(phase!=='draw'||pts.length<4)return;const a=pts[0],b=pts[pts.length-1],m=pts[Math.floor(pts.length/2)];const W=innerWidth,H=innerHeight;if(a.y-b.y<40){pts=[];return}
 const line=(a.x/W-.5)*1.6,len=Math.min(1,(a.y-b.y)/(H*.55));drift=((m.x-(a.x+b.x)/2)/W)*-6;turn=((b.x-a.x)/W)*5;
 const bz=-9-len*9.5,sp=-15;const t1=(bz-0)/sp;v.set((line-.3)/t1,(0-2+.5*12*t1*t1)/t1,sp);phase='fly';pt=0;beep(300,.1,'triangle',.07)});
function result(t,r,w,c){res=t;runs+=r;if(w){wk++;stumps.rotation.x=-.6;shake=.12;beep(990,.25,'triangle')}else if(r>=4)beep(180,.15,'square',.1);if(!w&&r===0)dots++;say(t,c,1200);phase='res';pt=0;hudT();MIV.score(sc())}
function start(){balls=0;wk=0;runs=0;dots=0;st='play';hudT();ready();MIV.start()}
ready();show('Spin Wizard','Draw your delivery: swipe upward from where you want the line. A longer swipe pitches fuller, a curved swipe drifts in the air, and the sideways angle of your swipe sets how far it turns after bouncing. Beat the bat to hit the stumps.');begin(start);
C.position.set(.5,2.4,3.2);C.fov=32;C.updateProjectionMatrix();
loop(dt=>{cx.clearRect(0,0,cv.width,cv.height);if(phase==='draw'&&pts.length>1){cx.strokeStyle='#ffd23f';cx.lineWidth=6;cx.lineCap='round';cx.beginPath();cx.moveTo(pts[0].x,pts[0].y);pts.forEach(p=>cx.lineTo(p.x,p.y));cx.stroke()}
 if(phase==='fly'){pt+=dt;v.y-=12*dt;if(!bounced)v.x+=drift*dt;ball.position.addScaledVector(v,dt);ball.rotation.y+=dt*20;
  if(!bounced&&ball.position.y<.1){ball.position.y=.1;v.y*=-.45;bounced=true;v.x+=turn;beep(140,.03,'sine',.04);const tl=(-19.6-ball.position.z)/v.z;pred=ball.position.x+(v.x-turn)*tl;bat.position.x=.5+Math.max(-.6,Math.min(.6,pred))*.8}
  if(ball.position.z<=-19.6&&!res){const x=ball.position.x,y=ball.position.y,beat=Math.abs(x-pred)>.22,len=bounced?ball.userData.len:1;
   batP.rotation.z=beat?.4:2;if(beat){if(Math.abs(x)<.14&&y<.78)result('BOWLED!',0,true,'#3dff8a');else if(Math.random()<.18)result('Edged and caught!',0,true,'#3dff8a');else result('Beaten! Dot ball',0,false,'#ffd23f')}
   else{const r=[0,1,1,2,4,6][Math.floor(Math.random()*6)];if(r)v.set((Math.random()-.5)*14,r===6?12:3,22);result(r?r+(r>=4?'!':r>1?' runs':' run'):'Defended',r,false,r>=4?'#ff5a5f':'#fff')}}}
 if(phase==='res'){pt+=dt;v.y-=12*dt;ball.position.addScaledVector(v,dt);if(ball.position.y<.1){ball.position.y=.1;v.y*=-.4;v.multiplyScalar(.9)}if(pt>1.6){balls++;if(balls>=OV){st='over';phase='end';MIV.over(sc());show(wk+' for '+runs,'Score '+sc()+' · tap to bowl again');begin(start)}else ready()}}
 C.lookAt(0,.8,-19)});