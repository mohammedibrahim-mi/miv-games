S.background=new THREE.Color(0x87cefa);S.fog=new THREE.Fog(0x87cefa,40,120);lights(1);
const g0=new THREE.Mesh(new THREE.CircleGeometry(80,48),mat(0x4caf50));g0.rotation.x=-Math.PI/2;g0.position.z=-20;S.add(g0);
const pitch=new THREE.Mesh(new THREE.PlaneGeometry(3,22),mat(0xd9c48f));pitch.rotation.x=-Math.PI/2;pitch.position.set(-3.2,.02,-23);S.add(pitch);
const stand=new THREE.Mesh(new THREE.CylinderGeometry(75,70,14,40,1,true),new THREE.MeshStandardMaterial({color:0x3b4a8f,side:THREE.BackSide,flatShading:true}));stand.position.set(0,6,-20);S.add(stand);
function person(c,x,z){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(.5,.8,.32),mat(c));b.position.y=1.05;const h=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),mat(0xc98b5e));h.position.y=1.7;const l=new THREE.Mesh(new THREE.BoxGeometry(.44,.7,.28),mat(0xffffff));l.position.y=.35;g.add(b,h,l);g.position.set(x,0,z);S.add(g);return g}
const batter=person(0x2f5bff,-3.2,-12.5);const keeper=person(0xff9f43,-3.2,-9.8);keeper.scale.y=.8;
[-.12,0,.12].forEach(x=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.75,6),mat(0xf3e2b3));s.position.set(-3.2+x,.37,-12.1);S.add(s)});
const bat=new THREE.Mesh(new THREE.BoxGeometry(.12,.9,.05),mat(0xe9c46a));bat.position.set(-2.8,.9,-12.3);bat.rotation.z=.5;S.add(bat);
const glove=new THREE.Group();[-.22,.22].forEach(x=>{const gl=new THREE.Mesh(new THREE.SphereGeometry(.24,12,8),mat(0xffd23f));gl.scale.set(1,1.2,.6);gl.position.x=x;glove.add(gl)});const ring=new THREE.Mesh(new THREE.TorusGeometry(.55,.04,6,30),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}));glove.add(ring);glove.position.set(0,1.2,0);S.add(glove);
const ball=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),mat(0xd62828,{emissive:0x400000}));S.add(ball);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.14,12),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35}));shadow.rotation.x=-Math.PI/2;S.add(shadow);
const ban=document.createElement('div');ban.style.cssText='position:fixed;left:0;right:0;top:30%;text-align:center;font:400 clamp(36px,8vw,72px) "Lilita One",Impact,sans-serif;color:#fff;-webkit-text-stroke:3px #141a3a;text-shadow:0 5px 0 #141a3a;pointer-events:none;opacity:0;transition:opacity .2s';document.body.appendChild(ban);
function flash(t,c){ban.textContent=t;ban.style.color=c;ban.style.opacity=1;clearTimeout(ban._t);ban._t=setTimeout(()=>ban.style.opacity=0,800)}
let st='menu',catches=0,drops=0,phase='wait',pt=0,v=new THREE.Vector3(),tx=0,ty=0,streak=0;const PLANE=0;
function hudT(){hud.textContent='Catches '+catches+'   ·   Drops '+'✕'.repeat(drops)+'○'.repeat(Math.max(0,3-drops))+(streak>2?'   ·   streak '+streak:'')}
function nextBall(){phase='wait';pt=0;ball.visible=false;shadow.visible=false;bat.rotation.z=.5}
function edge(){phase='fly';pt=0;ball.visible=true;shadow.visible=true;ball.position.set(-2.9,.9,-12.2);bat.rotation.z=-.2;beep(260,.04,'square',.06);
 tx=(Math.random()-.5)*5.2;ty=.25+Math.random()*2.1;const T=Math.max(.42,.95-catches*.02)+(Math.random()-.5)*.12;
 v.set((tx-ball.position.x)/T,(ty-ball.position.y+.5*9.8*T*T)/T,(PLANE-ball.position.z)/T)}
function start(){catches=0;drops=0;streak=0;hudT();st='play';nextBall();MIV.start()}
nextBall();show('Slip Catch','You are in the slips. Move the gloves with your mouse/finger or arrows. Get them in front of the edge before it reaches you. Three drops and you are out.');begin(start);
C.position.set(0,1.4,3.2);C.lookAt(-1.6,1,-12);
const target=new THREE.Vector3(0,1.2,0);
loop(dt=>{
 if(P.down||Math.abs(P.x)>0||Math.abs(P.y)>0){const v3=new THREE.Vector3(P.x,P.y,.5).unproject(C).sub(C.position).normalize();const k=(PLANE-C.position.z)/v3.z;target.copy(C.position).addScaledVector(v3,k)}
 const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),ky=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0);if(kx||ky){target.x+=kx*dt*9;target.y+=ky*dt*7}
 target.x=Math.max(-3.2,Math.min(3.2,target.x));target.y=Math.max(.2,Math.min(2.6,target.y));
 const dv=target.clone().sub(glove.position);dv.z=0;const maxs=9*dt;if(dv.length()>maxs)dv.setLength(maxs);glove.position.add(dv);glove.rotation.z=-dv.x*2;
 if(st==='play'){pt+=dt;
  if(phase==='wait'&&pt>.9+Math.random()*.6)edge();
  else if(phase==='fly'){const pz=ball.position.z;v.y-=9.8*dt;ball.position.addScaledVector(v,dt);shadow.position.set(ball.position.x,.02,ball.position.z);
   if(pz<PLANE&&ball.position.z>=PLANE){const d=Math.hypot(ball.position.x-glove.position.x,ball.position.y-glove.position.y);
    if(d<.6){catches++;streak++;phase='done';pt=0;ball.visible=false;beep(880,.12,'triangle');shake=.06;flash(['Caught!','Howzat!','Safe hands!'][Math.floor(Math.random()*3)],'#ffd23f');MIV.score(catches)}
    else{drops++;streak=0;phase='miss';pt=0;beep(160,.25,'sawtooth',.08);flash('Dropped','#ff5a5f')}hudT()}}
  else if(phase==='miss'){v.y-=9.8*dt;ball.position.addScaledVector(v,dt);if(pt>.7){if(drops>=3){st='over';MIV.over(catches);show(catches+' catches','Tap to take guard again');begin(start)}else nextBall()}}
  else if(phase==='done'&&pt>.6)nextBall()}});