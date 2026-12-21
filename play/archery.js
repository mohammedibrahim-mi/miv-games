// Archery — draw, aim against the wind and loose. Ten arrows a round; hit the pass mark to move to farther, moving targets.
S.background=new THREE.Color(0xbfe6ff);S.fog=new THREE.Fog(0xbfe6ff,40,120);
S.add(new THREE.HemisphereLight(0xffffff,0x88aa77,1));const sun=new THREE.DirectionalLight(0xffffff,.75);sun.position.set(-6,14,4);S.add(sun);
const grass=new THREE.Mesh(new THREE.PlaneGeometry(200,200),mat(0x8fd16a,{flatShading:false}));grass.rotation.x=-Math.PI/2;S.add(grass);
for(let i=0;i<40;i++){const tr=new THREE.Group();const tk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,2,6),mat(0x8a5a30));tk.position.y=1;tr.add(tk);const cr=new THREE.Mesh(new THREE.ConeGeometry(1.3+Math.random()*.6,3.2,7),mat(new THREE.Color().setHSL(.28+Math.random()*.08,.5,.4)));cr.position.y=3.3;tr.add(cr);const a=(Math.random()-.5)*2.4;tr.position.set(Math.sin(a)*(40+Math.random()*25),0,-Math.cos(a)*(40+Math.random()*25));S.add(tr)}
const lane=new THREE.Mesh(new THREE.PlaneGeometry(5,60),mat(0xa6dd80,{flatShading:false}));lane.rotation.x=-Math.PI/2;lane.position.set(0,.01,-30);S.add(lane);
// target
const tgt=new THREE.Group();S.add(tgt);const TR=.9;
const RCOL=[0xffffff,0xffffff,0x1d1745,0x1d1745,0x3d9bff,0x3d9bff,0xff4f6d,0xff4f6d,0xffd23f,0xffd23f];
for(let i=0;i<10;i++){const r=new THREE.Mesh(new THREE.CircleGeometry(TR*(10-i)/10,40),new THREE.MeshStandardMaterial({color:RCOL[i],roughness:.7}));r.position.z=.002*i+.06;tgt.add(r)}
const boss=new THREE.Mesh(new THREE.CylinderGeometry(TR+.08,TR+.08,.12,40),mat(0xd9b27a));boss.rotation.x=Math.PI/2;tgt.add(boss);
const legs=new THREE.Group();[-.5,.5].forEach(x=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.08,1.6,.08),mat(0x8a5a30));l.position.set(x,-1.2,-.3);l.rotation.x=.25;legs.add(l)});tgt.add(legs);
// bow + arrows
const bow=new THREE.Group();const BA=Math.PI*.8,BR2=.5;const limb=new THREE.Mesh(new THREE.TorusGeometry(BR2,.022,6,28,BA),mat(0x6b3f1f));limb.rotation.set(0,Math.PI/2,-BA/2);limb.position.z=BR2*Math.cos(BA/2)*0;bow.add(limb);
const grip=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.16,8),mat(0x2a1d15));grip.position.z=-BR2;bow.add(grip);
const EY=BR2*Math.sin(BA/2),EZ=-BR2*Math.cos(BA/2);
const str=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,EY,EZ),new THREE.Vector3(0,0,EZ),new THREE.Vector3(0,-EY,EZ)]),new THREE.LineBasicMaterial({color:0xffffff}));bow.add(str);
C.add(bow);bow.position.set(.16,-.16,-.42);bow.scale.setScalar(.75);bow.rotation.z=-.12;S.add(C);
function arrowMesh(){const g=new THREE.Group();const sh=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.8,6),mat(0xf2e0b0));sh.rotation.x=Math.PI/2;g.add(sh);const tip=new THREE.Mesh(new THREE.ConeGeometry(.03,.09,6),mat(0x9aa4b2));tip.rotation.x=-Math.PI/2;tip.position.z=-.44;g.add(tip);
 [0,1,2].forEach(i=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(.05,.14),new THREE.MeshBasicMaterial({color:0xff4f9a,side:THREE.DoubleSide}));f.position.z=.34;f.rotation.z=i*2.09;f.rotation.y=Math.PI/2;g.add(f)});return g}
const nocked=arrowMesh();bow.add(nocked);nocked.position.set(0,0,EZ-.4);
const balloons=[];
let hT=0,st='menu',round=1,arrowsLeft=10,roundPts=0,score=0,need=0,dist=16,wind=0,mv=0,draw=0,drawing=false,yaw=0,pitch=0,flying=[],stuck=[],streak=0,sway=0,tt=0;
const ui=document.createElement('div');ui.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);display:flex;gap:10px;align-items:center;z-index:3;font:700 13px Sora,system-ui,sans-serif;color:#1d1745';ui.innerHTML='<span id="wd" style="padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.85);box-shadow:inset 0 1px 0 #fff,0 4px 14px rgba(40,20,90,.2)"></span><span style="width:140px;height:10px;border-radius:9px;background:rgba(255,255,255,.7);overflow:hidden"><i id="pw" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#ff4f9a,#ff9a3d)"></i></span>';document.body.appendChild(ui);
const reticle=document.createElement('div');reticle.style.cssText='position:fixed;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;border:2px solid rgba(255,255,255,.95);box-shadow:0 0 0 1px rgba(29,23,69,.5);z-index:3;pointer-events:none';document.body.appendChild(reticle);
function setupRound(){dist=14+round*3.2;wind=(Math.random()-.5)*Math.min(5,.6+round*.75);mv=round>=3?Math.min(2.2,.4+(round-3)*.35):0;arrowsLeft=10;roundPts=0;need=Math.min(80,48+round*4);
 tgt.position.set(0,1.6,-dist);stuck.forEach(a=>a.parent&&a.parent.remove(a));stuck=[];balloons.forEach(b=>S.remove(b.m));balloons.length=0;
 const nb=round>=2?2+Math.floor(round/2):0;for(let i=0;i<nb;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.28,16,12),new THREE.MeshStandardMaterial({color:[0xff4f9a,0xffd23f,0x3d9bff,0x2fc77a][i%4],roughness:.3}));const st2=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,-1,0)]),new THREE.LineBasicMaterial({color:0xffffff}));m.add(st2);
  m.position.set((Math.random()-.5)*8,2.6+Math.random()*2,-dist+2+Math.random()*4);S.add(m);balloons.push({m:m,y0:m.position.y,ph:Math.random()*6})}
 document.getElementById('wd').textContent='Wind '+(wind<0?'← ':'→ ')+Math.abs(wind).toFixed(1)+' · Round '+round+' · '+Math.round(dist)+' m';say('Round '+round+' · need '+need+' points','#3d7bff',1300);hudT()}
function hudT(){hud.textContent='Round '+round+' · Score '+score+' · This round '+roundPts+'/'+need+' · Arrows '+arrowsLeft+(streak>1?' · Bullseye streak '+streak:'')}
function loose(){if(st!=='play'||draw<.08||arrowsLeft<=0){draw=0;drawing=false;return}const a=arrowMesh();const p=new THREE.Vector3();nocked.getWorldPosition(p);a.position.copy(p);
 const dir=new THREE.Vector3(0,0,-1).applyQuaternion(C.quaternion);const sp=18+draw*34;a.userData.v=dir.multiplyScalar(sp);S.add(a);flying.push(a);arrowsLeft--;draw=0;drawing=false;nocked.visible=false;setTimeout(()=>nocked.visible=true,350);beep(180,.1,'triangle',.08);hudT()}
function scoreHit(p){const lp=tgt.worldToLocal(p.clone());const r=Math.hypot(lp.x,lp.y);if(r>TR)return 0;return 10-Math.min(9,Math.floor(r/TR*10))}
function endRound(){if(roundPts>=need){score+=arrowsLeft*0;say('Round '+round+' passed!','#2fc77a',1300);beep(523,.15,'triangle');setTimeout(()=>beep(784,.2,'triangle'),120);MIV.fx(tgt.position,[0xffd23f,0xff4f6d,0x3d9bff],40,6);st='between';setTimeout(()=>{round++;setupRound();st='play'},1600)}
 else{st='over';MIV.over(score);show('Score '+score,'Round '+round+': '+roundPts+' of the '+need+' points needed at '+Math.round(dist)+' m. Tap to start again.');begin(start)}}
function start(){round=1;score=0;streak=0;flying.forEach(a=>S.remove(a));flying=[];setupRound();st='play';MIV.start()}
addEventListener('pointerdown',e=>{if(st==='play'&&ok()&&!(e.target.closest&&e.target.closest('button'))){drawing=true;draw=0}});addEventListener('pointerup',()=>{if(drawing)loose()});
addEventListener('pointermove',e=>{yaw=-(e.clientX/innerWidth-.5)*.5;pitch=-(e.clientY/innerHeight-.5)*.32});
addEventListener('keydown',e=>{if(e.code==='Space'&&!drawing&&st==='play'){drawing=true;draw=0}});addEventListener('keyup',e=>{if(e.code==='Space'&&drawing)loose()});
setupRound();show('Archery','Aim with the mouse or finger (or the arrow keys). Hold the mouse button, finger or Space to draw, then release. A full draw flies flatter. Wind pushes arrows sideways, so aim into it. Score enough in ten arrows to reach the next round, where targets move farther away and start to slide.');begin(start);
C.position.set(0,1.6,0);
loop((dt,t)=>{tt+=dt;
 const k=(keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0),kv=(keys.ArrowUp?1:0)-(keys.ArrowDown?1:0);yaw=Math.max(-.25,Math.min(.25,yaw+k*dt*.25));pitch=Math.max(-.16,Math.min(.2,pitch+kv*dt*.2));
 if(drawing)draw=Math.min(1,draw+dt*1.6);const tired=drawing&&draw>=1?Math.min(1,(sway+=dt)/3):(sway=0,0);
 const sx=Math.sin(t*1.3)*.004+Math.sin(t*2.7)*.002+(tired?Math.sin(t*7)*.01*tired:0),sy=Math.cos(t*1.1)*.004+(tired?Math.cos(t*6)*.008*tired:0);
 C.rotation.set(pitch+sy,yaw+sx,0,'YXZ');
 nocked.position.z=EZ-.4+draw*.3;str.geometry.setFromPoints([new THREE.Vector3(0,EY,EZ),new THREE.Vector3(0,0,EZ+draw*.3),new THREE.Vector3(0,-EY,EZ)]);
 document.getElementById('pw').style.width=draw*100+'%';
 if(mv)tgt.position.x=Math.sin(t*mv*.7)*Math.min(4,1.5+round*.3);
 balloons.forEach(b=>{b.m.position.y=b.y0+Math.sin(t*1.5+b.ph)*.25;b.m.position.x+=Math.sin(t*.5+b.ph)*.004+wind*.0008});
 for(let i=flying.length-1;i>=0;i--){const a=flying[i],v=a.userData.v;const prev=a.position.clone();v.y-=9.8*dt;v.x+=wind*dt;a.position.addScaledVector(v,dt);a.lookAt(a.position.clone().add(v));a.rotateY(Math.PI);
  let done=false;
  for(let j=balloons.length-1;j>=0;j--){if(balloons[j].m.position.distanceTo(a.position)<.4){score+=5;roundPts+=5;MIV.score(score);MIV.fx(balloons[j].m.position,[balloons[j].m.material.color.getHex(),0xffffff],18,4);beep(1000,.08,'square',.06);say('Pop! +5','#ff4f9a',600);S.remove(balloons[j].m);balloons.splice(j,1)}}
  const tz=tgt.position.z+.06;if(prev.z>tz&&a.position.z<=tz){const f=(prev.z-tz)/(prev.z-a.position.z);const hp=prev.clone().lerp(a.position,f);const s=scoreHit(hp);
   if(s>0){a.position.copy(hp);tgt.attach(a);stuck.push(a);flying.splice(i,1);done=true;roundPts+=s;score+=s;if(s===10){streak++;const b=streak>1?streak*2:0;score+=b;roundPts+=b;say('Bullseye!'+(b?' +'+b:''),'#ffd23f',900);MIV.fx(hp,[0xffd23f,0xffffff,0xff4f6d],26,4);beep(1320,.15,'triangle',.1)}else{streak=0;say('+'+s,s>=8?'#ff4f6d':'#3d7bff',500);beep(300+s*40,.08,'triangle',.08)}shake=.04;MIV.score(score)}}
  if(!done&&(a.position.y<0||a.position.z<-120)){if(a.position.y<0){a.position.y=.02;stuck.push(a);flying.splice(i,1)}else{S.remove(a);flying.splice(i,1)}streak=0}}
 if(st==='play'&&arrowsLeft<=0&&!flying.length)endRound();
 if(Math.floor(t*4)!==hT){hT=Math.floor(t*4);if(st==='play')hudT()}
});
