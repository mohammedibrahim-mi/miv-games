S.background=new THREE.Color(0xf0b88a);S.fog=new THREE.Fog(0xf0b88a,30,90);lights(1);
const floorM=new THREE.Mesh(new THREE.PlaneGeometry(40,600),mat(0x7a4a2a));floorM.rotation.x=-Math.PI/2;floorM.position.set(0,-12,-280);S.add(floorM);
[-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.BoxGeometry(4,50,600),mat(0xb8643a));w.position.set(s*16,10,-280);S.add(w)});
let pillars=[],nextZ=-10,st='menu',p=new THREE.Vector3(),v=new THREE.Vector3(),hook=null,best=0,rings=0,ringsM=[],wraps=0;
const rope=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xffffff}));S.add(rope);
const hero=new THREE.Mesh(new THREE.SphereGeometry(.4,14,10),mat(0x2f7bff));S.add(hero);const lava=new THREE.Mesh(new THREE.PlaneGeometry(40,600),new THREE.MeshBasicMaterial({color:0xff5a1a}));lava.rotation.x=-Math.PI/2;lava.position.set(0,-11.9,-280);S.add(lava);
function gen(){while(nextZ>p.z-120){const x=(Math.random()-.5)*20,h=8+Math.random()*10;const m=new THREE.Mesh(new THREE.CylinderGeometry(.8,1.1,h+14,10),mat(0x8a5a3a));m.position.set(x,(h-14)/2,nextZ);S.add(m);const top=new THREE.Mesh(new THREE.SphereGeometry(.5,10,8),mat(0xffd23f,{emissive:0x553300}));top.position.set(x,h,nextZ);S.add(top);pillars.push({m:m,t:top,pos:new THREE.Vector3(x,h,nextZ)});
  if(Math.random()<.4){const r=new THREE.Mesh(new THREE.TorusGeometry(.8,.12,8,20),mat(0x3dff8a,{emissive:0x115522}));r.position.set(x+(Math.random()-.5)*6,h-3-Math.random()*4,nextZ+5);S.add(r);ringsM.push(r)}nextZ-=9+Math.random()*5}}
function reset(){pillars.forEach(q=>{S.remove(q.m);S.remove(q.t)});ringsM.forEach(r=>S.remove(r));pillars=[];ringsM=[];nextZ=-10;p.set(0,15,5);v.set(0,1.5,-8);hook=null;best=0;rings=0;gen()}
function grab(){if(st!=='play'||hook)return;let bestP=null,bd=1e9;pillars.forEach(q=>{const d=q.pos.z-p.z;if(d<-2&&d>-26){const dist=q.pos.distanceTo(p);if(dist<bd&&dist<24){bd=dist;bestP=q}}});if(bestP){hook={a:bestP.pos.clone(),L:bd};beep(700,.05,'square',.05)}else beep(150,.05,'sine',.04)}
function release(){if(hook){hook=null;v.multiplyScalar(1.08);beep(500,.04,'triangle',.04)}}
addEventListener('pointerdown',()=>{if(ok())grab()});addEventListener('pointerup',release);addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat)grab()});addEventListener('keyup',e=>{if(e.code==='Space')release()});
function start(){reset();st='play';MIV.start()}
reset();show('Hookline','Swing down a canyon over lava. HOLD (mouse, finger or Space) to fire your grapple at the nearest glowing pillar top ahead and swing from it; RELEASE to let go and fly. Let go near the bottom of the swing to keep your speed. Steer a little with left/right. Fly through green rings for points. Touch the lava and it is over.');begin(start);
loop((dt,t)=>{if(st==='play'){const s=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);const sub=4,h=dt/sub;for(let k=0;k<sub;k++){v.y-=14*h;v.x+=s*6*h;v.multiplyScalar(1-h*.05);p.addScaledVector(v,h);
   if(hook){const d=p.clone().sub(hook.a);const l=d.length();if(l>hook.L){d.multiplyScalar(1/l);p.copy(hook.a).addScaledVector(d,hook.L);const vr=v.dot(d);if(vr>0)v.addScaledVector(d,-vr)}hook.L=Math.max(3,hook.L-h*2)}
   if(Math.abs(p.x)>13.5){p.x=Math.sign(p.x)*13.5;v.x*=-.5}}
  best=Math.max(best,-p.z);gen();pillars=pillars.filter(q=>{if(q.pos.z>p.z+20){S.remove(q.m);S.remove(q.t);return false}return true});
  ringsM=ringsM.filter(r=>{if(r.position.distanceTo(p)<1){S.remove(r);rings++;beep(1200,.08,'triangle');say('+50','#3dff8a',400);return false}r.rotation.y+=dt;if(r.position.z>p.z+20){S.remove(r);return false}return true});
  if(p.y<-11){st='over';beep(140,.5,'sawtooth',.1);const sc=Math.floor(best)+rings*50;MIV.over(sc);show(sc+' points','You fell into the lava after '+Math.floor(best)+' m · tap to swing again');begin(start)}
  const sc=Math.floor(best)+rings*50;MIV.score(sc);hud.textContent=Math.floor(best)+' m   ·   Rings '+rings+'   ·   '+Math.round(v.length()*3.6)+' km/h'+(hook?'   ·   SWINGING':'')}
 hero.position.copy(p);const pts=hook?[p.clone(),hook.a]:[p.clone(),p.clone()];rope.geometry.setFromPoints(pts);rope.visible=!!hook;lava.material.color.setHSL(.05,1,.5+Math.sin(t*3)*.05);pillars.forEach(q=>q.t.material.emissive.setHex(q.pos.z<p.z-2&&q.pos.z>p.z-26&&q.pos.distanceTo(p)<24?0xaa6600:0x221100));
 C.position.lerp(new THREE.Vector3(p.x*.6,p.y+4,p.z+11),Math.min(1,dt*4));C.lookAt(p.x*.6,p.y,p.z-10)});
