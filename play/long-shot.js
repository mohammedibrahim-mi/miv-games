S.background=new THREE.Color(0xf6e7cf);lights(1.1);
const table=new THREE.Mesh(new THREE.BoxGeometry(40,1,30),mat(0xb08a5a));table.position.y=-.5;S.add(table);
let props=[],targets=[],dart=null,st='menu',level=1,score=0,darts=3,phase='aim',yaw=0,pitch=0,trail=[],camMode='scope';
const PAL=[0xe07a5f,0x81b29a,0xf2cc8f,0x3d405b,0x7a9cc6];
function prop(x,z,w,h,d,c){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,h/2,z);S.add(m);props.push(m);return m}
function target(x,y,z,move){const g=new THREE.Group();const r=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.12,24),mat(0xff3b30));r.rotation.x=Math.PI/2;const w=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.13,24),mat(0xffffff));w.rotation.x=Math.PI/2;const c=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.14,24),mat(0xff3b30));c.rotation.x=Math.PI/2;g.add(r,w,c);g.position.set(x,y,z);S.add(g);targets.push({g:g,base:new THREE.Vector3(x,y,z),move:move,ph:Math.random()*6,hit:false})}
function gen(){[...props,...targets.map(t=>t.g)].forEach(m=>S.remove(m));props=[];targets=[];
 for(let i=0;i<10+level*2;i++){const x=(Math.random()-.5)*24,z=-4-Math.random()*20;prop(x,z,1+Math.random()*3,1+Math.random()*5,1+Math.random()*3,PAL[i%5])}
 const n=Math.min(3,1+Math.floor(level/2));for(let i=0;i<n;i++){const z=-10-Math.random()*12;target((Math.random()-.5)*16,1+Math.random()*3,z,level>2&&Math.random()<.5?1+Math.random():0)}
 const wall=prop(0,-26,30,8,1,0xd8c8a8);darts=n+2;phase='aim';yaw=0;pitch=.05;hudT()}
function hudT(){hud.textContent='Level '+level+'   ·   Targets '+targets.filter(t=>!t.hit).length+'   ·   Darts '+darts+'   ·   Score '+score+'   ·   '+(phase==='aim'?'Aim, then tap to throw':'Steer the dart!')}
function throwDart(){if(phase!=='aim'||darts<=0||st!=='play')return;darts--;phase='fly';const m=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.7,8),mat(0x2f7bff));b.rotation.x=Math.PI/2;const tip=new THREE.Mesh(new THREE.ConeGeometry(.06,.2,8),mat(0x333333));tip.rotation.x=-Math.PI/2;tip.position.z=-.45;const f=new THREE.Mesh(new THREE.BoxGeometry(.25,.02,.15),mat(0xffd23f));f.position.z=.3;m.add(b,tip,f);m.position.set(0,2.2,6);S.add(m);dart={m:m,yaw:yaw,pitch:pitch,sp:6,t:0};beep(400,.08,'triangle',.05);hudT()}
function endDart(msg,c){say(msg,c,800);setTimeout(()=>{if(dart){S.remove(dart.m);dart=null}if(st!=='play')return;if(targets.every(t=>t.hit)){score+=darts*50+level*50;MIV.score(score);say('Level clear!','#3dff8a',1000);level++;setTimeout(gen,900)}else if(darts<=0){st='over';MIV.over(score);show(score+' points','Out of darts on level '+level+' · tap to play again');begin(start)}else{phase='aim';hudT()}},700)}
tapUp(()=>{if(st==='play'&&phase==='aim')throwDart()});addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter')throwDart()});
function start(){level=1;score=0;st='play';MIV.start();gen()}
show('Long Shot','A sniper puzzle in a toy diorama. Your dart flies slowly, and you STEER it in flight: move the pointer (or arrows) to bend its path around the blocks and into the red-and-white targets. Aim first, tap or Space to throw. Bullseyes score more; some targets move. Clear all targets before you run out of darts.');begin(start);
loop((dt,t)=>{targets.forEach(tg=>{if(tg.move&&!tg.hit){tg.g.position.x=tg.base.x+Math.sin(t*tg.move+tg.ph)*3}});
 if(st==='play'){const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),ky=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0);
  if(phase==='aim'){if(kx||ky){yaw-=kx*dt*.8;pitch+=ky*dt*.5}else{yaw=-P.x*.6;pitch=P.y*.35+.05}}
  if(phase==='fly'&&dart){dart.t+=dt;const sy=kx||ky?-kx*.9:-P.x*1.1,sp=kx||ky?ky*.7:P.y*.8;dart.yaw+=sy*dt;dart.pitch+=sp*dt-dt*.05;const d=new THREE.Vector3(-Math.sin(dart.yaw)*Math.cos(dart.pitch),Math.sin(dart.pitch),-Math.cos(dart.yaw)*Math.cos(dart.pitch));dart.m.position.addScaledVector(d,dart.sp*dt);dart.m.lookAt(dart.m.position.clone().add(d));
   const p=dart.m.position;for(const tg of targets){if(tg.hit)continue;const lp=p.clone().sub(tg.g.position);if(Math.abs(lp.z)<.25&&Math.hypot(lp.x,lp.y)<.47){tg.hit=true;const r=Math.hypot(lp.x,lp.y);const g=r<.15?150:r<.3?100:60;score+=g;MIV.score(score);beep(r<.15?1200:880,.2,'triangle');tg.g.rotation.x=-1.2;endDart(r<.15?'BULLSEYE! +'+g:'Hit! +'+g,'#3dff8a');phase='res';break}}
   if(phase==='fly'){if(p.y<0||Math.abs(p.x)>20||p.z<-27||dart.t>12)endDart('Missed','#ff9f43'),phase='res';else for(const m of props){const b=new THREE.Box3().setFromObject(m);if(b.containsPoint(p)){beep(200,.1,'square',.06);endDart('Thunk! Hit a block','#ff5a5f');phase='res';break}}}
   hudT()}}
 if(phase==='fly'&&dart){const d=new THREE.Vector3(-Math.sin(dart.yaw),0,-Math.cos(dart.yaw));C.position.copy(dart.m.position).addScaledVector(d,-2.2).add(new THREE.Vector3(0,.5,0));C.lookAt(dart.m.position.clone().addScaledVector(d,3))}
 else if(phase!=='res'){C.position.set(0,2.4,7);C.lookAt(-Math.sin(yaw)*10,2.4+Math.sin(pitch)*10,7-Math.cos(yaw)*10)}});
