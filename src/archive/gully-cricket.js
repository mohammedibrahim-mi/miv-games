S.background=new THREE.Color(0xffd29a);S.fog=new THREE.Fog(0xffd29a,30,70);lights(1);
const lane=new THREE.Mesh(new THREE.PlaneGeometry(9,60),mat(0x8a8a8a));lane.rotation.x=-Math.PI/2;lane.position.z=-20;S.add(lane);
const HC=[0xff6b6b,0xffd166,0x4ecdc4,0x5a6cff,0xf78c6b,0xb48cff,0x8bd450];const wins=[];
for(let i=0;i<8;i++)[-1,1].forEach(sd=>{const h=5+Math.random()*4;const b=new THREE.Mesh(new THREE.BoxGeometry(4,h,6.6),mat(HC[(i*2+(sd>0?1:0))%HC.length]));b.position.set(sd*6.5,h/2,-i*7+2);S.add(b);
 for(let k=0;k<2;k++){const w=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1),new THREE.MeshBasicMaterial({color:0x9fd8ff}));w.position.set(sd*4.49,2+k*2,-i*7+2+(k?1.5:-1.5));w.rotation.y=-sd*Math.PI/2;S.add(w);wins.push({m:w,x:sd*4.5,y:w.position.y,z:w.position.z})}});
const wall=new THREE.Mesh(new THREE.BoxGeometry(9,1.6,.5),mat(0xd9c9a8));wall.position.set(0,.8,2.5);S.add(wall);
const brick=new THREE.Group();[-.18,0,.18].forEach(x=>{const s=new THREE.Mesh(new THREE.BoxGeometry(.08,.8,.08),mat(0x5a3a1a));s.position.set(x,.4,0);brick.add(s)});brick.position.z=1.2;S.add(brick);
const me=mkPerson(0xffd23f,0xc98b5e,1);me.position.set(-.6,0,.6);me.scale.setScalar(.85);const piv=new THREE.Group();piv.position.set(.25,1.1,0);const bt=new THREE.Mesh(new THREE.BoxGeometry(.12,.9,.05),mat(0xc8935a));bt.position.y=-.5;piv.add(bt);me.add(piv);
const bowler=mkPerson(0x3dd68c,0xc98b5e);bowler.scale.setScalar(.85);const kids=[[-2.8,-12],[2.6,-18],[-1,-28]].map(p=>{const k=mkPerson(0xff5a8a,0xc98b5e);k.scale.setScalar(.8);k.position.set(p[0],0,p[1]);k.userData.home=new THREE.Vector3(p[0],0,p[1]);return k});
const ball=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),mat(0x9be564));S.add(ball);
let st='menu',phase='wait',pt=0,v=new THREE.Vector3(),ang=0,balls=0,runs=0,outs=0,touchedWall=false,bounces=0,swing=0;
function hudT(){hud.textContent='Runs '+runs+'   ·   Outs '+outs+'/3   ·   Ball '+Math.min(18,balls+1)+'/18'}
function next(){phase='runup';pt=0;ball.visible=false;bowler.position.set(0,0,-15);swing=0;piv.rotation.set(0,0,0);kids.forEach(k=>k.position.copy(k.userData.home));touchedWall=false;bounces=0}
function bowl(){phase='bowl';ball.visible=true;ball.position.set(0,1.6,-14);const sp=11+Math.random()*4,bz=-4-Math.random()*3;const t1=(bz+14)/sp;v.set(((Math.random()-.5)*.6)/t1,(-1.6+.5*14*t1*t1)/t1,sp)}
function hit(){if(st!=='play'||phase!=='bowl'||!ok()||swing)return;swing=.001;const z=ball.position.z;if(z<-1.4||z>1.2||ball.position.y>1.6){beep(160,.06,'sine',.04);return}const q=Math.max(0,1-Math.abs(z-.1)/1.1);const pw=8+q*14;v.set(Math.sin(ang)*pw,2+q*q*9,-Math.cos(ang)*pw);phase='hit';pt=0;beep(300+q*400,.1,'square',.08)}
addEventListener('pointerdown',hit);addEventListener('keydown',e=>{if(e.code==='Space')hit()});
function res(t,r,out,c){runs+=r;if(out){outs++;shake=.1;beep(150,.3,'sawtooth',.08)}else if(r)beep(800,.1,'triangle');say(t,c,1300);phase='res';pt=0;hudT();MIV.score(runs)}
function start(){balls=0;runs=0;outs=0;st='play';hudT();next();MIV.start()}
next();show('Gully Cricket','Street cricket, street rules! Aim with mouse/finger or arrows, tap or Space to hit. Down the lane past the end = 4. Smash a window = OUT. Over a rooftop = lost ball, OUT. Ball off a wall caught by a kid (one-tip-one-hand) = OUT. Miss and hit the bricks = OUT.');begin(start);
const tmp=new THREE.Vector3();
loop(dt=>{const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(kx)ang=Math.max(-.9,Math.min(.9,ang+kx*dt*1.4));else if(Math.abs(P.x)>0)ang=Math.max(-.9,Math.min(.9,P.x));
 if(swing>0){swing+=dt*7;piv.rotation.z=Math.min(2.4,swing*1.6);if(swing>1.6)swing=0}
 if(st==='play'){pt+=dt;if(phase==='runup'){bowler.position.z=Math.min(-10,-15+pt*4);if(pt>1.2)bowl()}
  else if(phase==='bowl'){v.y-=14*dt;ball.position.addScaledVector(v,dt);if(ball.position.y<.13&&v.y<0){ball.position.y=.13;v.y*=-.55}if(ball.position.z>1.1){if(Math.abs(ball.position.x)<.3)res('Hit the bricks: OUT!',0,true,'#ff5a5f');else res('Dot ball',0,false,'#fff')}}
  else if(phase==='hit'){v.y-=12*dt;ball.position.addScaledVector(v,dt);const b=ball.position;
   if(Math.abs(b.x)>4.3){if(b.y>9){res('Over the roof: lost ball, OUT!',0,true,'#ff5a5f')}else{for(const w of wins){if(Math.abs(b.y-w.y)<.6&&Math.abs(b.z-w.z)<.7){w.m.material.color.set(0x333333);res('Window smashed: OUT!',0,true,'#ff5a5f');break}}if(phase==='hit'){b.x=Math.sign(b.x)*4.3;v.x*=-.6;touchedWall=true;beep(220,.04,'sine',.05)}}}
   if(phase==='hit'&&b.y<.13&&v.y<0){b.y=.13;v.y*=-.45;v.x*=.8;v.z*=.8;bounces++}
   if(phase==='hit')for(const k of kids){const d=tmp.set(b.x-k.position.x,0,b.z-k.position.z);const l=d.length();if(l<10&&l>.3)k.position.addScaledVector(d,dt*4.2/l);if(l<1&&b.y<2.2){if(touchedWall&&bounces<=1&&b.y>.25)res('One-tip-one-hand: OUT!',0,true,'#ff5a5f');else{const dd=-b.z;res(dd>16?'2 runs':'1 run',dd>16?2:1,false,'#fff')}break}}
   if(phase==='hit'&&b.z<-36){if(b.y>9)res('Over the roof: lost ball, OUT!',0,true,'#ff5a5f');else res('FOUR down the lane!',4,false,'#3dff8a')}
   if(phase==='hit'&&(Math.hypot(v.x,v.z)<.6||pt>5)){const dd=-b.z;const r=dd<6?0:dd<16?1:2;res(r?r+' run'+(r>1?'s':''):'No run',r,false,'#fff')}}
  else if(phase==='res'&&pt>1.5){balls++;if(outs>=3||balls>=18){st='over';MIV.over(runs);show(runs+' runs',outs+' out · tap to play another innings');begin(start)}else next()}}
 if(phase==='hit'){tmp.set(ball.position.x*.4,6,ball.position.z+9);C.position.lerp(tmp,Math.min(1,dt*3));C.lookAt(ball.position.x*.5,1,ball.position.z-4)}else{tmp.set(.6,3,5.5);C.position.lerp(tmp,Math.min(1,dt*5));C.lookAt(0,1,-12)}});