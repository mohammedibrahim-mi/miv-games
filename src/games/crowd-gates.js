// Crowd Gates v2 — grow a crowd through maths gates, survive saws and squads, storm the castle, climb the bonus stairs.
S.background=new THREE.Color(0xaee3ff);S.fog=new THREE.Fog(0xaee3ff,40,110);
S.add(new THREE.HemisphereLight(0xffffff,0x88aa88,1));const sun=new THREE.DirectionalLight(0xffffff,.8);sun.position.set(5,14,8);S.add(sun);
const W=4.2,MAXV=320;
const track=new THREE.Group();S.add(track);
const blueG=new THREE.CylinderGeometry(.12,.15,.55,8);
const crowd=new THREE.InstancedMesh(blueG,new THREE.MeshStandardMaterial({color:0x3d7bff,roughness:.45}),MAXV);crowd.frustumCulled=false;S.add(crowd);
const heads=new THREE.InstancedMesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshStandardMaterial({color:0xffd7b0,roughness:.6}),MAXV);heads.frustumCulled=false;S.add(heads);
const dm=new THREE.Object3D();
const cnt=labelMesh('10',1.6,.7,'rgba(61,123,255,.92)','#fff');cnt.position.y=2.2;S.add(cnt);
let st='menu',level=1,n=10,score=0,px=0,tx=0,z=0,len=0,items=[],phase='run',fin=null,stairs=null,stepI=0,bonusMult=1,shown=0,coins=0,kills=0;
function clearTrack(){while(track.children.length)track.remove(track.children[0]);items=[]}
function gate(zz,ops){ops.forEach((o,i)=>{const x=i?W/2:-W/2;const good=o[0]==='+'||o[0]==='×';
 const pane=new THREE.Mesh(new THREE.BoxGeometry(W-.15,2.4,.12),new THREE.MeshStandardMaterial({color:good?0x3d9bff:0xff4d6d,transparent:true,opacity:.42,roughness:.1}));pane.position.set(x,1.2,zz);track.add(pane);
 [-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.18,2.6,.18),mat(0xffffff));p.position.set(x+s*(W/2-.08),1.3,zz);track.add(p)});
 const lb=labelMesh(o[0]+o[1],1.9,.85,good?'#2f7bff':'#ff3d63','#ffffff','bold 84px Sora,system-ui,sans-serif');lb.position.set(x,1.6,zz+.08);track.add(lb)});
 items.push({k:'gate',z:zz,ops:ops,done:false})}
function saw(zz){const g=new THREE.Group();const d=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.12,24),mat(0xe6ebf2,{metalness:.25,roughness:.35}));d.rotation.x=Math.PI/2;g.add(d);
 for(let i=0;i<12;i++){const t=new THREE.Mesh(new THREE.ConeGeometry(.12,.3,4),mat(0xff3d63));const a=i/12*Math.PI*2;t.position.set(Math.cos(a)*.95,Math.sin(a)*.95,0);t.rotation.z=a-Math.PI/2;d.add(t)}
 g.position.set(0,.9,zz);track.add(g);items.push({k:'saw',z:zz,m:g,d:d,ph:Math.random()*6,sp:1.2+Math.random()*.8+level*.1})}
function squad(zz,m){const g=new THREE.Group();const k=Math.min(m,60);for(let i=0;i<k;i++){const a=i*2.4,r=Math.sqrt(i)*.3;const b=new THREE.Mesh(blueG,mat(0xff4d6d,{flatShading:false}));b.position.set(Math.cos(a)*r,.35,Math.sin(a)*r);g.add(b)}
 const lb=labelMesh(String(m),1.4,.6,'rgba(255,77,109,.92)','#fff');lb.position.y=2;g.add(lb);g.position.set((Math.random()-.5)*W,0,zz);track.add(g);items.push({k:'squad',z:zz,m:g,n:m,lb:lb,done:false})}
function opsFor(){const L=level,r=()=>Math.random();const good=()=>r()<.55?['+',5+Math.floor(r()*(8+L*4))]:['×',2+(r()<.25+L*.03?1:0)];const bad=()=>r()<.6?['-',4+Math.floor(r()*(6+L*3))]:['÷',2];
 const a=r()<.7?[good(),bad()]:[good(),good()];return r()<.5?a:[a[1],a[0]]}
function build(){clearTrack();len=60+level*18;
 const ground=new THREE.Mesh(new THREE.BoxGeometry(W*2+.4,.4,len+60),mat(0xf3efe6));ground.position.set(0,-.2,-(len+60)/2+10);track.add(ground);
 [-1,1].forEach(s=>{const rail=new THREE.Mesh(new THREE.BoxGeometry(.3,.5,len+60),mat(0xff9ec6));rail.position.set(s*(W+.15),.1,-(len+60)/2+10);track.add(rail)});
 for(let zz=-14;zz>-len;zz-=14){const r=Math.random();if(r<.55)gate(zz,opsFor());else if(r<.78)saw(zz);else squad(zz,Math.floor(6+level*5+Math.random()*level*6))}
 // castle + boss army
 const cz=-len-10;const castle=new THREE.Group();const keep=new THREE.Mesh(new THREE.BoxGeometry(6,5,3),mat(0xd9c7a8));keep.position.y=2.5;castle.add(keep);
 [-3,3].forEach(x=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(1,1,6.5,10),mat(0xcbb593));t.position.set(x,3.25,0);castle.add(t);const r=new THREE.Mesh(new THREE.ConeGeometry(1.25,1.6,10),mat(0xff4d6d));r.position.set(x,7.3,0);castle.add(r)});
 castle.position.set(0,0,cz-4);track.add(castle);
 fin={z:cz,n:Math.floor(12+level*14+Math.random()*level*8)};squad(cz,fin.n);items[items.length-1].k='boss';
 // bonus stairs
 stairs=[];for(let i=0;i<10;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(W*1.4,.5,1.6),mat(new THREE.Color().setHSL(i/10,.75,.62)));s.position.set(0,.25+i*.5,cz-8-i*1.6);track.add(s);const lb=labelMesh('×'+(i+1),1.2,.5,null,'#fff');lb.position.set(0,.55+i*.5,cz-8-i*1.6+.81);track.add(lb);stairs.push(s)}
 track.position.z=0;z=0;phase='run'}
function setN(v,why){const o=n;n=Math.max(0,Math.round(v));if(n>o){MIV.fx(new THREE.Vector3(px,1,0),[0x3d9bff,0xffffff],Math.min(30,8+n-o),4);beep(620+Math.min(600,n*2),.1,'triangle',.08)}else if(n<o){beep(200,.12,'square',.06)}
 cnt.userData.set(String(n));if(n<=0)lose(why)}
function hudT(){MIV.score(score);hud.textContent='Level '+level+' · Crowd '+n+' · Score '+score+(phase==='stairs'?' · Bonus ×'+bonusMult:'')}
function lose(why){if(st!=='play')return;st='over';shake=.4;beep(110,.6,'sawtooth',.1);MIV.over(score);show('Score '+score,(why||'Your crowd ran out')+' on level '+level+'. Tap to try again from level 1.');begin(start)}
function start(){level=1;score=0;n=10;st='play';build();cnt.userData.set(String(n));hudT();MIV.start();say('Level 1','#3d9bff',900)}
addEventListener('keydown',e=>{});
let dragX=null;addEventListener('pointerdown',e=>{dragX=e.clientX});addEventListener('pointerup',()=>{dragX=null});
addEventListener('pointermove',e=>{if(dragX!=null&&st==='play'){tx=Math.max(-W+.6,Math.min(W-.6,tx+(e.clientX-dragX)/innerWidth*14));dragX=e.clientX}});
build();show('Crowd Gates','Drag or use the arrow keys to steer your crowd. Pick the gate that grows it most, dodge the saws, outnumber red squads, then storm the castle and climb the bonus stairs: every step multiplies your score. Each level is longer and tougher.');begin(start);
C.position.set(0,9,10);
loop((dt,t)=>{
 if(st==='play'){const k=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);tx=Math.max(-W+.6,Math.min(W-.6,tx+k*dt*9));
  const spd=phase==='run'?7.5+level*.4:phase==='battle'?1.2:5;if(phase!=='done'){z+=spd*dt;track.position.z=z}
  const rad=Math.min(W-.4,.35+Math.sqrt(n)*.17);const lim=W-rad;px+=(Math.max(-lim,Math.min(lim,tx))-px)*Math.min(1,dt*10);
  items.forEach(it=>{const wz=it.z+z;
   if(it.k==='gate'&&!it.done&&wz>-.2){it.done=true;const o=it.ops[px<0?0:1];const v=o[1];let nv=n;if(o[0]==='+')nv=n+v;if(o[0]==='-')nv=n-v;if(o[0]==='×')nv=n*v;if(o[0]==='÷')nv=n/v;say(o[0]+v,o[0]==='+'||o[0]==='×'?'#3d9bff':'#ff4d6d',600);setN(nv,'A bad gate emptied your crowd')}
   if(it.k==='saw'){it.d.rotation.y+=dt*14;const sx=Math.sin(t*it.sp+it.ph)*(W-1);it.m.position.x=sx;if(Math.abs(wz)<.8&&Math.abs(sx-px)<rad+.6){it.cool=(it.cool||0)-dt;if(it.cool<=0){it.cool=.12;setN(n-Math.max(1,Math.round(n*.06)),'The saws got everyone');MIV.fx(new THREE.Vector3(sx,1,0),[0xff4d6d,0xffffff],8,3);shake=.08}}}
   if((it.k==='squad'||it.k==='boss')&&!it.done&&wz>-1.2&&(it.k==='boss'||Math.abs(it.m.position.x-px)<rad+1.2)){phase='battle';it.fight=(it.fight||0)+dt;
    if(it.fight>.08){it.fight=0;const d=Math.max(1,Math.round(Math.min(n,it.n)*.12));it.n-=d;kills+=d;score+=d;setN(n-d,it.k==='boss'?'The castle guard won':'A red squad wiped you out');it.lb.userData.set(String(Math.max(0,it.n)));MIV.fx(it.m.position.clone().setY(.8).add(track.position),[0xff4d6d,0x3d9bff],6,3);
     for(let q=0;q<d&&it.m.children.length>1;q++)it.m.remove(it.m.children[0]);
     if(it.n<=0&&n>0){it.done=true;track.remove(it.m);phase='run';say(it.k==='boss'?'Castle taken!':'Squad beaten!','#7dffb0',800);if(it.k==='boss'){phase='stairs';stepI=0;bonusMult=1}}}}});
  if(phase==='stairs'){const sz=fin.z-8+z;const idx=Math.floor((sz+.8)/1.6);if(sz>10*1.6+1.5){finish()}if(idx>=stepI&&idx<10){const need=Math.max(1,Math.ceil(level*1.5));if(n>need){stepI=idx+1;bonusMult=stepI;setN(n-need);beep(400+stepI*80,.12,'triangle',.1);MIV.fx(new THREE.Vector3(px,stepI*.5+.6,0),[0xffd36e,0xff8ac4],10,3)}else{finish()}}else if(idx>=10)finish()}
  hudT()}
 // draw crowd
 const show2=Math.min(n,MAXV);const rad=.35+Math.sqrt(Math.max(n,1))*.17;const y0=phase==='stairs'?stepI*.5:0;
 for(let i=0;i<MAXV;i++){if(i<show2){const a=i*2.39996,r=Math.sqrt(i/Math.max(show2,1))*rad;const bob=Math.abs(Math.sin(t*12+i))*.08;dm.position.set(px+Math.cos(a)*r,y0+.38+bob,Math.sin(a)*r*.8);dm.scale.setScalar(1)}else{dm.position.set(0,-50,0);dm.scale.setScalar(.001)}
  dm.updateMatrix();crowd.setMatrixAt(i,dm.matrix);dm.position.y+=.33;dm.updateMatrix();heads.setMatrixAt(i,dm.matrix)}
 crowd.instanceMatrix.needsUpdate=true;heads.instanceMatrix.needsUpdate=true;
 cnt.position.set(px,y0+2+rad*.4,0);cnt.lookAt(C.position);
 C.position.x+=(px*.5-C.position.x)*Math.min(1,dt*4);C.position.y+=(9+y0+rad*1.2-C.position.y)*Math.min(1,dt*3);C.position.z=10+rad*.8;C.lookAt(px*.4,y0,-6);
});
function finish(){if(phase==='done')return;phase='done';const gain=n*bonusMult;score+=gain;MIV.score(score);say('Bonus ×'+bonusMult+' · +'+gain,'#ffd36e',1400);MIV.fx(new THREE.Vector3(px,stepI*.5+1,0),[0xffd36e,0xff8ac4,0x8af0ff,0x7dffb0],50,7);
 setTimeout(()=>{if(st!=='play')return;level++;const keep=Math.max(10,Math.round(n*.25));n=keep;build();cnt.userData.set(String(n));say('Level '+level+' · start with '+keep,'#3d9bff',1300);hudT()},1700)}
