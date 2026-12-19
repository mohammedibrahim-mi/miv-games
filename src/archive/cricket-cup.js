mkGround({grass:0x3f9c46,grass2:0x3a8f40});S.background=new THREE.Color(0x8fd0ff);
const RAD=55;const rope=new THREE.Mesh(new THREE.TorusGeometry(RAD,.15,6,96),mat(0xffffff));rope.rotation.x=Math.PI/2;rope.position.set(0,.15,-10);S.add(rope);
mkStumps(.9);const stB=mkStumps(-19.6);
const me=mkPerson(0x2f5bff,0,1);me.position.set(-.7,0,.2);const piv=new THREE.Group();piv.position.set(.25,1.1,0);const bt=new THREE.Mesh(new THREE.BoxGeometry(.12,.9,.05),mat(0xe9c46a));bt.position.y=-.5;piv.add(bt);me.add(piv);
const bowler=mkPerson(0xff9f1c);const ball=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),mat(0xffffff,{emissive:0x555555}));S.add(ball);
const fielders=[];for(let i=0;i<8;i++)fielders.push(mkPerson(0xff9f1c));
const aim=new THREE.Mesh(new THREE.ConeGeometry(.6,3,3),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.7}));aim.rotation.x=-Math.PI/2;S.add(aim);
const zone=new THREE.Mesh(new THREE.PlaneGeometry(.5,1.4),new THREE.MeshBasicMaterial({color:0x3dff8a,transparent:true,opacity:.55}));zone.rotation.x=-Math.PI/2;S.add(zone);
const mark=new THREE.Mesh(new THREE.RingGeometry(.18,.28,20),new THREE.MeshBasicMaterial({color:0xff3b30}));mark.rotation.x=-Math.PI/2;S.add(mark);
const TEAMS=[['Coastal Crabs',0xff5a5f,.9],['Hill Hawks',0x8d6cff,1],['Metro Mavericks',0x06d6a0,1.15]];const STAGE=['Group match','Semi-final','FINAL'];
let st='menu',mode='',phase='wait',pt=0,v=new THREE.Vector3(),ang=0,balls=0,runs=0,wk=0,target=0,bounced=false,swing=0,match=0,their=0,theirW=0,lockX=null,lockZ=null,sweep=0,cupPts=0;
function setField(c){fielders.forEach(f=>{const a=(Math.random()-.5)*Math.PI*1.7,r=16+Math.random()*30;f.position.set(Math.sin(a)*r,0,-Math.cos(a)*r);f.rotation.y=Math.atan2(-f.position.x,-f.position.z);f.children[0].material.color.set(c)})}
function hudT(){const T=TEAMS[match];hud.textContent=STAGE[match]+' vs '+T[0]+'   ·   '+(mode==='bowl'?'You bowl: they are '+their+'/'+theirW+'   ·   Ball '+Math.min(6,balls+1)+'/6':'Chasing '+target+': '+runs+'/'+wk+'   ·   Ball '+Math.min(6,balls+1)+'/6')}
function beginBowl(){mode='bowl';balls=0;their=0;theirW=0;me.visible=false;bowler.visible=true;nextBowl();hudT();say(STAGE[match]+': you bowl first','#ffd23f',1600)}
function nextBowl(){phase='aim';pt=0;lockX=lockZ=null;sweep=0;ball.visible=false;zone.visible=true;mark.visible=true;zone.position.set((Math.random()-.5)*.3,.02,-1.6-Math.random()*2.2);bowler.position.set(.4,0,-23)}
function bowlTap(){if(phase!=='aim')return;if(lockX===null){lockX=mark.position.x;beep(600,.05,'triangle',.05)}else{lockZ=mark.position.z;beep(800,.05,'triangle',.05);phase='deliver';pt=0;ball.visible=true;ball.position.set(.4,2.1,-19.5);const bz=lockZ,t1=(bz+19.5)/24;v.set((lockX-.4)/t1,(-2.1+.5*16*t1*t1)/t1,24)}}
function judge(){const T=TEAMS[match];const err=Math.hypot((lockX-zone.position.x)/.3,(lockZ-zone.position.z)/.8);const q=Math.max(0,1-err);const r=Math.random()*T[2];let out=false,rr=0,txt;
 if(q>.75&&r<.55){out=true;txt=Math.abs(lockX)<.15?'BOWLED!':'Edged and caught!'}else if(q>.45){rr=[0,0,1,1,2][Math.floor(Math.random()*5)];txt=rr?rr+' run'+(rr>1?'s':''):'Dot ball'}else{rr=[1,2,4,4,6][Math.floor(Math.random()*5)];txt=rr===6?'SIX! Too loose':rr===4?'FOUR! Off target':rr+' runs'}
 their+=rr;if(out){theirW++;shake=.1;beep(1000,.2,'triangle')}else if(rr>=4)beep(200,.2,'square',.07);say(txt,out?'#3dff8a':rr>=4?'#ff5a5f':'#ffffff',1000);phase='bres';pt=0;hudT()}
function beginBat(){mode='bat';balls=0;runs=0;wk=0;target=their+1;me.visible=true;zone.visible=false;mark.visible=false;setField(TEAMS[match][1]);nextBat();hudT();say('Chase '+target+' in 6 balls','#ffd23f',1600)}
function nextBat(){phase='runup';pt=0;ball.visible=false;bowler.position.set(.4,0,-30);piv.rotation.set(0,0,0);swing=0;bounced=false;setField(TEAMS[match][1])}
function bowlB(){phase='bowl';ball.visible=true;ball.position.set(.4,2.1,-19.5);const sp=22+Math.random()*6*TEAMS[match][2],bz=-3-Math.random()*4;const t1=(bz+19.5)/sp;v.set(-.35/t1,(-2.1+.5*16*t1*t1)/t1,sp)}
function hit(){if(st!=='play'||!ok())return;if(mode==='bowl'){bowlTap();return}if(phase!=='bowl'||swing)return;swing=.001;const z=ball.position.z;if(z<-1.8||z>.7||ball.position.y>1.7){beep(160,.08,'sine',.05);return}const q=Math.max(0,1-Math.abs(z+.45)/1.15);
 const pw=14+q*26,loft=q>.75?9+q*5:2+q*4;v.set(Math.sin(ang)*pw,loft,-Math.cos(ang)*pw);phase='hit';pt=0;bounced=false;beep(300+q*500,.12,'square',.1);shake=.04+q*.06}
addEventListener('pointerdown',hit);addEventListener('keydown',e=>{if(e.code==='Space')hit()});
function result(t,r,out,c){runs+=r;if(out)wk++;say(t,c,1100);phase='res';pt=0;hudT();MIV.score(cupPts+runs)}
function endMatch(){const win=runs>=target;if(win){cupPts+=200+(6-balls)*25;MIV.score(cupPts);if(match===2){st='over';MIV.over(cupPts);show('🏆 Cup winners!','You won all three matches · '+cupPts+' points · tap to defend the cup');begin(start);return}say('Won! Into the '+STAGE[match+1],'#3dff8a',1800);match++;setTimeout(()=>{if(st==='play')beginBowl()},1900)}
 else{st='over';cupPts+=runs*3;MIV.over(cupPts);show('Knocked out in the '+STAGE[match],runs+'/'+wk+' chasing '+target+' vs '+TEAMS[match][0]+' · '+cupPts+' points · tap to try again');begin(start)}}
function start(){match=0;cupPts=0;st='play';MIV.start();beginBowl()}
me.visible=true;nextBat();show('Cricket Cup','A three-match knockout: group match, semi-final and final, each a one-over contest. First you bowl: tap once to lock your line as the red marker sweeps sideways, tap again to lock the length. Hit the green zone for wickets, miss it and they score. Then bat and chase their total in six balls: aim by pointing or Left/Right, tap or Space to swing.');begin(start);
const tmp=new THREE.Vector3();
loop((dt,t)=>{const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(kx)ang=Math.max(-1.3,Math.min(1.3,ang+kx*dt*1.5));else if(Math.abs(P.x)>0)ang=Math.max(-1.3,Math.min(1.3,P.x*1.4));
 aim.position.set(Math.sin(ang)*5,.1,-Math.cos(ang)*5);aim.rotation.z=-ang;aim.visible=mode==='bat'&&phase!=='hit';
 if(swing>0){swing+=dt*7;piv.rotation.z=Math.min(2.4,swing*1.6);if(swing>1.6)swing=0}
 if(st==='play'&&mode==='bowl'){pt+=dt;const sp=1.6+match*.5;if(phase==='aim'){sweep+=dt*sp;if(lockX===null)mark.position.set(Math.sin(sweep*2.2)*.9,.03,zone.position.z);else mark.position.set(lockX,.03,-3.2+Math.sin(sweep*2)*2.2)}
  else if(phase==='deliver'){v.y-=16*dt;ball.position.addScaledVector(v,dt);if(ball.position.y<.1&&v.y<0){ball.position.y=.1;v.y*=-.5}if(ball.position.z>-.2){ball.visible=false;judge()}}
  else if(phase==='bres'&&pt>1.3){balls++;if(balls>=6||theirW>=2){say(TEAMS[match][0]+' made '+their+'/'+theirW,'#ffd23f',1500);phase='wait';setTimeout(()=>{if(st==='play')beginBat()},1500)}else nextBowl()}}
 if(st==='play'&&mode==='bat'){pt+=dt;if(phase==='runup'){bowler.position.z=Math.min(-21,-30+pt*7);if(pt>1.25)bowlB()}
  else if(phase==='bowl'){v.y-=16*dt;ball.position.addScaledVector(v,dt);if(ball.position.y<.1&&v.y<0){ball.position.y=.1;v.y*=-.5}if(ball.position.z>1.2)result('Missed: dot ball',0,false,'#fff')}
  else if(phase==='hit'){v.y-=12*dt;ball.position.addScaledVector(v,dt);if(ball.position.y<.1&&v.y<0){ball.position.y=.1;v.y*=-.4;v.x*=.75;v.z*=.75;bounced=true}
   for(const f of fielders){const d=tmp.set(ball.position.x-f.position.x,0,ball.position.z-f.position.z);const l=d.length();if(l<14&&l>.3)f.position.addScaledVector(d,dt*(6+match*.6)/l);if(l<1.3&&ball.position.y<2.6){if(!bounced&&ball.position.y>.3){result('CAUGHT!',0,true,'#ff5a5f');break}else{const dd=Math.hypot(ball.position.x,ball.position.z);result(dd>30?'2 runs':'1 run',dd>30?2:1,false,'#fff');break}}}
   if(phase==='hit'&&Math.hypot(ball.position.x,ball.position.z+10)>RAD){if(!bounced)result('SIX!',6,false,'#ffd23f');else result('FOUR!',4,false,'#3dff8a')}
   if(phase==='hit'&&(Math.hypot(v.x,v.z)<.8||pt>6)){const dd=Math.hypot(ball.position.x,ball.position.z);const r=dd<10?0:dd<25?1:2;result(r?r+' run'+(r>1?'s':''):'No run',r,false,'#fff')}}
  else if(phase==='res'&&pt>1.5){balls++;if(runs>=target||wk>=2||balls>=6){phase='done';endMatch()}else nextBat()}}
 if(mode==='bowl'){tmp.set(1.5,4.5,-26);C.position.lerp(tmp,Math.min(1,dt*3));C.lookAt(0,0,-2)}else if(phase==='hit'){tmp.set(ball.position.x*.5,9,ball.position.z*.5+10);C.position.lerp(tmp,Math.min(1,dt*2.5));C.lookAt(ball.position.x,0,ball.position.z)}else{tmp.set(.7,3.2,5);C.position.lerp(tmp,Math.min(1,dt*5));C.lookAt(0,.6,-14)}});
