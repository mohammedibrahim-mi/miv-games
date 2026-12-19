S.background=new THREE.Color(0x0e1a3a);S.fog=new THREE.Fog(0x0e1a3a,50,130);S.add(new THREE.HemisphereLight(0xffffff,0x334466,.9));
[[-30,25,-40],[30,25,-40],[-30,25,10],[30,25,10]].forEach(p=>{const l=new THREE.PointLight(0xfff4d6,.7,120);l.position.set(...p);S.add(l);const t=new THREE.Mesh(new THREE.BoxGeometry(3,2,.4),new THREE.MeshBasicMaterial({color:0xfff7dc}));t.position.set(...p);S.add(t)});
const field=new THREE.Mesh(new THREE.CircleGeometry(65,48),mat(0x3f9c46));field.rotation.x=-Math.PI/2;field.position.z=-10;S.add(field);
const pitch=new THREE.Mesh(new THREE.PlaneGeometry(3,22),mat(0xd9c48f));pitch.rotation.x=-Math.PI/2;pitch.position.set(0,.02,-10);S.add(pitch);
const zone=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.2),new THREE.MeshBasicMaterial({color:0x3dff8a,transparent:true,opacity:.35}));zone.rotation.x=-Math.PI/2;zone.position.set(0,.03,-19.4);S.add(zone);
[0,-20].forEach(z=>{const c=new THREE.Mesh(new THREE.PlaneGeometry(3,.08),mat(0xffffff));c.rotation.x=-Math.PI/2;c.position.set(0,.03,z);S.add(c)});
const stumps=new THREE.Group();[-.11,0,.11].forEach(x=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.72,6),mat(0xf3e2b3));s.position.set(x,.36,0);stumps.add(s)});stumps.position.z=-20.9;S.add(stumps);
const batter=new THREE.Group();const bb=new THREE.Mesh(new THREE.BoxGeometry(.5,.8,.32),mat(0xff5a5f));bb.position.y=1.05;const bh=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),mat(0xc98b5e));bh.position.y=1.7;const bl=new THREE.Mesh(new THREE.BoxGeometry(.44,.7,.28),mat(0xffffff));bl.position.y=.35;batter.add(bb,bh,bl);batter.position.set(.55,0,-20.3);S.add(batter);
const batP=new THREE.Group();batP.position.set(-.3,1.1,0);const bat=new THREE.Mesh(new THREE.BoxGeometry(.12,.9,.05),mat(0xe9c46a));bat.position.y=-.5;batP.add(bat);batter.add(batP);
const ball=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),mat(0xffffff,{emissive:0x555555}));S.add(ball);
const aim=new THREE.Mesh(new THREE.RingGeometry(.12,.2,20),new THREE.MeshBasicMaterial({color:0xffd23f}));aim.rotation.x=-Math.PI/2;S.add(aim);
const meter=document.createElement('div');meter.style.cssText='position:fixed;right:18px;top:50%;transform:translateY(-50%);width:22px;height:46%;border-radius:12px;background:linear-gradient(0deg,#ff5a5f 0 45%,#ffd23f 45% 83%,#3dff8a 83% 93%,#ff5a5f 93%);border:3px solid #fff;box-shadow:0 4px 0 #0008';const knob=document.createElement('div');knob.style.cssText='position:absolute;left:-8px;right:-8px;height:6px;background:#fff;border-radius:3px;box-shadow:0 0 0 2px #141a3a';meter.appendChild(knob);document.body.appendChild(meter);
const ban=document.createElement('div');ban.style.cssText='position:fixed;left:0;right:0;top:26%;text-align:center;font:400 clamp(34px,8vw,70px) "Lilita One",Impact,sans-serif;color:#fff;-webkit-text-stroke:3px #141a3a;text-shadow:0 5px 0 #141a3a;pointer-events:none;opacity:0;transition:opacity .2s';document.body.appendChild(ban);
function flash(t,c){ban.textContent=t;ban.style.color=c;ban.style.opacity=1;clearTimeout(ban._t);ban._t=setTimeout(()=>ban.style.opacity=0,1200)}
let st='menu',balls=0,wk=0,runs=0,dots=0,phase='aim',pt=0,pw=0,charging=false,v=new THREE.Vector3(),lineX=0,res='';
const OVERS=12;
function hudT(){hud.textContent='Wickets '+wk+'   ·   Runs '+runs+'   ·   Ball '+Math.min(OVERS,balls+1)+'/'+OVERS}
function score(){return Math.max(0,wk*25+dots*5-runs)}
function ready(){phase='aim';pt=0;ball.visible=true;ball.position.set(.3,2.1,-.2);batP.rotation.set(0,0,0);stumps.rotation.x=0;pw=0;knob.style.bottom='0%'}
function release(){const len=pw;const bz=-6-len*15.4;const x0=.3,y0=2.1,z0=-.2;const sp=-(24+Math.random()*3);const t1=(bz-z0)/sp;v.set((lineX-x0)/t1,(0-y0+.5*16*t1*t1)/t1,sp);phase='fly';pt=0;ball.userData={bz:bz,bounced:false,len:len};beep(300,.1,'triangle',.07)}
function outcome(){const bz=ball.userData.bz,onLine=Math.abs(lineX)<.16;const yorker=bz<=-18.8&&bz>=-20.2,full=bz<-20.2,good=bz<=-15&&bz>-18.8;
 if(yorker&&onLine)return['BOWLED!',0,true,'#3dff8a'];if(yorker)return[Math.random()<.75?'Dot ball':'1 run',Math.random()<.75?0:1,false,'#ffd23f'];
 if(full)return Math.random()<.6?['SIX!',6,false,'#ff5a5f']:['FOUR!',4,false,'#ff5a5f'];
 if(good){if(onLine&&Math.random()<.18)return['BOWLED!',0,true,'#3dff8a'];const r=[0,0,1,1,2,4][Math.floor(Math.random()*6)];return[r?r+(r>1?' runs':' run'):'Dot ball',r,false,'#fff']}
 return Math.random()<.5?['FOUR!',4,false,'#ff5a5f']:['SIX!',6,false,'#ff5a5f']}
function start(){balls=0;wk=0;runs=0;dots=0;hudT();st='play';ready();MIV.start()}
addEventListener('pointerdown',()=>{if(st==='play'&&phase==='aim'&&ok()){charging=true}});
addEventListener('pointerup',()=>{if(charging&&phase==='aim'){charging=false;release()}});
addEventListener('keydown',e=>{if(e.code==='Space'&&st==='play'&&phase==='aim'&&ok()&&!e.repeat)charging=true});
addEventListener('keyup',e=>{if(e.code==='Space'&&charging&&phase==='aim'){charging=false;release()}});
ready();show('Yorker King','Aim with your mouse/finger or arrows, then hold and release to bowl. Release in the green band to land a yorker on the stumps. 12 balls: take wickets, concede few runs.');begin(start);
C.position.set(.5,2.4,3.2);C.fov=30;C.updateProjectionMatrix();
loop((dt,t)=>{
 if(st==='play'&&phase==='aim'){const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(kx)lineX+=kx*dt*1.2;else if(!charging)lineX=P.x*1.2;lineX=Math.max(-1,Math.min(1,lineX));
  if(charging){pt+=dt;pw=.5-.5*Math.cos(pt*3.2)}knob.style.bottom='calc('+(pw*100)+'% - 3px)'}
 aim.position.set(lineX,.04,-19.4);
 if(st==='play'&&phase==='fly'){v.y-=16*dt;ball.position.addScaledVector(v,dt);if(ball.position.y<.1&&v.y<0){ball.position.y=.1;v.y*=-.5;ball.userData.bounced=true}
  if(ball.position.z<-19.4&&!res){const o=outcome();res=o;batP.rotation.z=o[1]>0?2.2:.6;
   if(o[2]){stumps.rotation.x=-.6;wk++;beep(990,.2,'triangle');shake=.1}else if(o[1]>=4){v.set((Math.random()-.5)*20,o[1]===6?14:3,28);beep(160,.12,'square',.1)}else{v.multiplyScalar(.15)}
   if(o[1]===0&&!o[2])dots++;runs+=o[1];flash(o[0],o[3]);phase='result';pt=0;hudT();MIV.score(score())}}
 if(phase==='result'){pt+=dt;v.y-=16*dt;ball.position.addScaledVector(v,dt);if(ball.position.y<.1){ball.position.y=.1;v.y*=-.4}
  if(pt>1.6){res='';balls++;if(balls>=OVERS||st!=='play'){st='over';MIV.over(score());show(wk+' for '+runs,'Score '+score()+' · tap to bowl again');begin(start)}else ready()}}
 C.lookAt(0,.8,-19)});