mkGround({stand:0x5c2a3b});
const stumps=mkStumps(-20.9);const bat=mkPerson(0x3dd68c);bat.position.set(.5,0,-20.3);const bowler=mkPerson(0xff5a5f);bowler.rotation.y=Math.PI;
const ball=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),mat(0xd62828));S.add(ball);
const ui=document.createElement('div');ui.style.cssText='position:fixed;left:50%;bottom:22px;transform:translateX(-50%);width:min(520px,90vw);height:54px;border-radius:27px;background:rgba(10,12,35,.75);z-index:2;display:none;overflow:hidden';
const hit=document.createElement('div');hit.style.cssText='position:absolute;left:18%;top:6px;bottom:6px;width:6px;margin-left:-3px;background:#ffd23f;border-radius:3px';ui.appendChild(hit);document.body.appendChild(ui);
const dots=[];for(let i=0;i<6;i++){const d=document.createElement('div');d.style.cssText='position:absolute;top:13px;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:#fff';ui.appendChild(d);dots.push(d)}
const choose=btnBar([['← Inswing',()=>pick(-1),'#35e0ff'],['Seam ↓',()=>pick(0),'#ffffff'],['Outswing →',()=>pick(1),'#ff9f43']],'left:50%;transform:translateX(-50%);bottom:24px');choose.style.display='none';
let st='menu',phase='idle',t=0,BEAT=.42,quality=0,hitsN=0,pace=0,v=new THREE.Vector3(),sw=0,balls=0,wk=0,runs=0,dot=0,res=null,weak=0,pt=0;
const OV=12;function sc(){return Math.max(0,wk*25+dot*4-runs)}
function hudT(){hud.textContent='Wickets '+wk+'   ·   Runs '+runs+'   ·   Ball '+Math.min(OV,balls+1)+'/'+OV}
function ready(){phase='runup';t=-.6;quality=0;hitsN=0;dots.forEach(d=>{d.dataset.done='';d.style.background='#fff'});ui.style.display='block';choose.style.display='none';bowler.position.set(.4,0,10);ball.visible=false;stumps.rotation.x=0;res=null;weak=Math.random()<.5?-1:1}
function tap(){if(st!=='play'||phase!=='runup'||!ok())return;let best=-1,be=9;for(let i=0;i<6;i++){if(dots[i].dataset.done)continue;const e=Math.abs(t-i*BEAT);if(e<be){be=e;best=i}}if(best<0||be>.3)return;dots[best].dataset.done=1;const q=Math.max(0,1-be/.18);quality+=q;hitsN++;dots[best].style.background=q>.7?'#3dff8a':q>.3?'#ffd23f':'#ff5a5f';beep(q>.7?880:500,.05,'triangle',.07)}
addEventListener('pointerdown',tap);addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat)tap();if(phase==='choose'){if(e.code==='ArrowLeft')pick(-1);if(e.code==='ArrowDown')pick(0);if(e.code==='ArrowRight')pick(1)}});
function pick(s){if(phase!=='choose')return;sw=s;choose.style.display='none';phase='fly';ball.visible=true;ball.position.set(.3,2.2,0);const sp=-(pace/3.6)*.55;const bz=-15.5;const t1=bz/sp;v.set(-.3/t1,(-2.2+.5*16*t1*t1)/t1,sp);beep(260,.1,'square',.08)}
function outcome(){const p=(pace-110)/40;const match=sw!==0&&sw===weak;let pw=.06+p*.2+(match?.22:0)+(sw===0?.05:0);if(Math.random()<pw)return Math.random()<.5?['BOWLED!',0,true]:['Edged... caught!',0,true];
 const r=Math.random()-p*.25;if(r<.35)return['Beaten outside off',0,false];if(r<.6)return['1 run',1,false];if(r<.78)return['2 runs',2,false];if(r<.92)return['FOUR!',4,false];return['SIX!',6,false]}
function start(){balls=0;wk=0;runs=0;dot=0;st='play';hudT();ready();MIV.start()}
show('Fast Bowler','Your run-up is a rhythm: tap (or Space) as each white dot hits the yellow line. Better rhythm means more pace. Then pick inswing, seam or outswing. Each batter is weak against one swing: find it.');begin(start);
C.position.set(1.4,2.6,6);C.fov=38;C.updateProjectionMatrix();
loop(dt=>{
 if(phase==='runup'){t+=dt;dots.forEach((d,i)=>{const x=18+(i*BEAT-t)*55;d.style.left=x+'%';d.style.opacity=d.dataset.done?.35:1});bowler.position.z=Math.max(.2,10-Math.max(0,t)*3.6);bowler.position.y=Math.abs(Math.sin(t*Math.PI/BEAT))*.15;
  if(t>5*BEAT+.35){pace=Math.round(105+45*(quality/6));ui.style.display='none';phase='choose';choose.style.display='flex';say(pace+' km/h','#ffd23f',900)}}
 if(phase==='fly'){v.y-=16*dt;v.x+=sw*(ball.position.z<-8?1.6:.2)*dt;ball.position.addScaledVector(v,dt);if(ball.position.y<.1&&v.y<0){ball.position.y=.1;v.y*=-.5;beep(140,.03,'sine',.04)}
  if(ball.position.z<-19.8&&!res){res=outcome();if(res[2]){wk++;if(res[0][0]==='B')stumps.rotation.x=-.6;shake=.12;beep(990,.25,'triangle')}else if(res[1]>=4){v.set((Math.random()-.5)*16,res[1]===6?12:3,24);beep(170,.12,'square',.1)}else v.multiplyScalar(.15);
   runs+=res[1];if(!res[2]&&!res[1])dot++;say(res[0],res[2]?'#3dff8a':res[1]>=4?'#ff5a5f':'#fff',1200);hudT();MIV.score(sc());phase='res';pt=0}}
 if(phase==='res'){pt+=dt;v.y-=16*dt;ball.position.addScaledVector(v,dt);if(ball.position.y<.1){ball.position.y=.1;v.y*=-.4}if(pt>1.6){balls++;if(balls>=OV){st='over';phase='end';MIV.over(sc());show(wk+' for '+runs,'Score '+sc()+' · tap to bowl again');begin(start)}else ready()}}
 C.lookAt(0,1,-16)});