// Knife Toss — throw knives into a spinning log without hitting the ones already stuck. Apples score bonus; every 5th log is a boss.
S.background=new THREE.Color(0xfff4ea);
S.add(new THREE.HemisphereLight(0xffffff,0xd9c3a8,1.05));const key=new THREE.DirectionalLight(0xffffff,.7);key.position.set(3,6,10);S.add(key);
const LY=1.9,LR=1.45,TY=-3.6;
const BOSSES=[['Oak Boss',0x9a6a3c],['Cheese Wheel',0xffc53d],['Donut',0xff8ac4],['Shield',0x9aa4b2],['Lemon',0xf2e24a]];
const logG=new THREE.Group();logG.position.y=LY;S.add(logG);
let logMesh=null,ring=null;
function bladeMesh(){const g=new THREE.Group();const bl=new THREE.Mesh(new THREE.BoxGeometry(.13,1.05,.05),new THREE.MeshStandardMaterial({color:0xe9eef5,metalness:.7,roughness:.2}));bl.position.y=.55;g.add(bl);
 const tip=new THREE.Mesh(new THREE.ConeGeometry(.092,.22,4),new THREE.MeshStandardMaterial({color:0xe9eef5,metalness:.7,roughness:.2}));tip.position.y=1.18;tip.rotation.y=Math.PI/4;g.add(tip);
 const gd=new THREE.Mesh(new THREE.BoxGeometry(.34,.08,.12),mat(0x3d3550));g.add(gd);const hd=new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,.62,10),mat(0x8a5cff));hd.position.y=-.33;g.add(hd);return g}
let st='menu',level=1,score=0,apples=0,left=0,need=0,stuck=[],appl=[],rot=0,spd=0,flying=null,cool=0,tt=0,fall=[],shards=[],boss=false,pattern=0;
const holder=bladeMesh();holder.position.set(0,TY,0);S.add(holder);
function makeLog(){if(logMesh)logG.remove(logMesh);if(ring)logG.remove(ring);boss=level%5===0;const b=BOSSES[(level/5-1)%BOSSES.length|0];
 logMesh=new THREE.Mesh(new THREE.CylinderGeometry(LR,LR,.9,36),new THREE.MeshStandardMaterial({color:boss?b[1]:0xb98552,roughness:.7}));logMesh.rotation.x=Math.PI/2;logG.add(logMesh);
 ring=new THREE.Mesh(new THREE.RingGeometry(.3,LR*.92,36,3),new THREE.MeshStandardMaterial({color:boss?new THREE.Color(b[1]).multiplyScalar(.8):0xd9a874,roughness:.8}));ring.position.z=.452;logG.add(ring);
 for(let k=1;k<4;k++){const r=new THREE.Mesh(new THREE.RingGeometry(LR*k/4.2,LR*k/4.2+.03,36),new THREE.MeshBasicMaterial({color:0x8a5a30}));r.position.z=.455;logG.add(r);r.userData.tmp=1}}
function clearLog(){stuck.forEach(k=>logG.remove(k.m));appl.forEach(a=>logG.remove(a.m));stuck=[];appl=[];logG.children.filter(c=>c.userData.tmp).forEach(c=>logG.remove(c))}
function setupLevel(){clearLog();makeLog();rot=0;need=boss?Math.min(11,8+Math.floor(level/5)):Math.min(10,5+Math.floor(level/2));left=need;pattern=boss?4:level%4;
 const pre=boss?3:Math.min(4,Math.floor(level/3));for(let i=0;i<pre;i++)stickAt(Math.random()*Math.PI*2,true);
 const an=Math.random()<.7?1+Math.floor(Math.random()*(boss?3:2)):0;for(let i=0;i<an;i++){let a,ok2,g=0;do{a=Math.random()*Math.PI*2;ok2=stuck.every(k=>angDist(k.a,a)>.5)&&appl.every(p=>angDist(p.a,a)>.6)}while(!ok2&&g++<30);addApple(a)}
 say((boss?BOSSES[(level/5-1)%BOSSES.length|0][0]+' · ':'')+'Level '+level,boss?'#ff4f9a':'#8a5cff',1000);hudT()}
function angDist(a,b){let d=Math.abs(a-b)%(Math.PI*2);return d>Math.PI?Math.PI*2-d:d}
function stickAt(a,pre){const m=bladeMesh();m.rotation.z=a+Math.PI/2;m.position.set(Math.cos(a)*(LR+1.02),Math.sin(a)*(LR+1.02),0);logG.add(m);stuck.push({a:a,m:m,pre:pre})}
function addApple(a){const g=new THREE.Group();const ap=new THREE.Mesh(new THREE.SphereGeometry(.24,16,12),new THREE.MeshStandardMaterial({color:0xe8324a,roughness:.3}));g.add(ap);const lf=new THREE.Mesh(new THREE.ConeGeometry(.06,.16,4),mat(0x3fae4a));lf.position.y=.26;g.add(lf);
 g.position.set(Math.cos(a)*(LR+.26),Math.sin(a)*(LR+.26),0);logG.add(g);appl.push({a:a,m:g})}
function hudT(){hud.textContent='Level '+level+' · Score '+score+' · Knives '+left+'/'+need+' · Apples '+apples}
function throwK(){if(st!=='play'||flying||cool>0||left<=0)return;flying=bladeMesh();flying.position.set(0,TY,0);S.add(flying);holder.visible=false;cool=.12;beep(700,.04,'sine',.05)}
function speedAt(t){const L=level;switch(pattern){case 0:return 1.4+L*.05;case 1:return(1.6+L*.05)*(1+.6*Math.sin(t*1.3));case 2:return(Math.sin(t*.7)>0?1:-1)*(1.5+L*.05);case 3:return(1.2+L*.05)+Math.max(0,Math.sin(t*2.1))*2.4;default:return Math.sin(t*.9)*3.2+(Math.sin(t*2.3)>.7?2:0)}}
function shatter(){const c=logMesh.material.color.getHex();for(let i=0;i<14;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),mat(c));p.position.set(0,LY,0);p.userData.v=new THREE.Vector3((Math.random()-.5)*10,Math.random()*8+2,(Math.random()-.5)*4);p.userData.s=Math.random()*6;S.add(p);shards.push(p)}
 stuck.forEach(k=>{const w=new THREE.Vector3();k.m.getWorldPosition(w);logG.remove(k.m);k.m.position.copy(w);k.m.rotation.z+=rot;S.add(k.m);k.m.userData.v=new THREE.Vector3((Math.random()-.5)*8,Math.random()*6+2,0);k.m.userData.s=(Math.random()-.5)*12;shards.push(k.m)});stuck=[];
 logG.visible=false;MIV.fx(new THREE.Vector3(0,LY,0),[0xffd36e,0xb98552,0xff8ac4],40,7);shake=.25}
function fail(k){st='over';k.userData.v=new THREE.Vector3((Math.random()<.5?-1:1)*3,-6,2);k.userData.s=10;fall.push(k);shake=.3;beep(140,.4,'sawtooth',.1);MIV.over(score);
 setTimeout(()=>{show('Score '+score,'Reached level '+level+(boss?' (a boss log)':'')+' and collected '+apples+' apples. Tap to try again.');begin(start)},700)}
function start(){level=1;score=0;apples=0;logG.visible=true;shards.forEach(s=>S.remove(s));shards=[];fall.forEach(f=>S.remove(f));fall=[];if(flying){S.remove(flying);flying=null}holder.visible=true;setupLevel();st='play';MIV.start()}
addEventListener('pointerdown',e=>{if(!(e.target&&e.target.closest&&e.target.closest('button'))&&ok())throwK()});
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp')throwK()});
setupLevel();show('Knife Toss','Tap or Space to throw. Stick every knife into the spinning log without touching a knife already there. Hit apples for bonus points. Each log spins differently, and every fifth log is a tricky boss.');begin(start);
C.position.set(0,.4,9.6);C.lookAt(0,.2,0);
loop((dt,t)=>{tt+=dt;cool-=dt;
 if(st==='play'||st==='clear'){spd=speedAt(tt);rot+=spd*dt;logG.rotation.z=rot}
 if(flying&&st==='play'){flying.position.y+=dt*34;const tipY=flying.position.y+1.28;
  if(tipY>=LY-LR+.02){const a=(-Math.PI/2-rot)%(Math.PI*2);const la=a<0?a+Math.PI*2:a;
   if(stuck.some(k=>angDist(k.a,la)<.2)){const k=flying;flying=null;fail(k)}
   else{S.remove(flying);flying=null;stickAt(la,false);left--;score+=1;MIV.score(score);shake=.06;beep(240,.06,'square',.06);MIV.fx(new THREE.Vector3(0,LY-LR,0.5),[0xd9a874,0xffffff],8,3);
    appl=appl.filter(p=>{if(angDist(p.a,la)<.28){apples++;score+=3;MIV.score(score);const w=new THREE.Vector3();p.m.getWorldPosition(w);MIV.fx(w,[0xe8324a,0xffffff,0x7dffb0],18,4);beep(1100,.1,'triangle',.08);say('+3 apple','#e8324a',500);logG.remove(p.m);return false}return true});
    holder.visible=true;holder.position.y=TY-.6;
    if(left<=0){st='clear';score+=boss?20:5;MIV.score(score);setTimeout(()=>{shatter();say(boss?'Boss beaten!':'Log cleared!','#7dffb0',900);beep(523,.12,'triangle');setTimeout(()=>beep(784,.2,'triangle'),110)},200);
     setTimeout(()=>{if(st!=='clear')return;shards.forEach(s=>S.remove(s));shards=[];logG.visible=true;level++;setupLevel();st='play'},1400)}}
   hudT()}}
 holder.position.y+=(TY-holder.position.y)*Math.min(1,dt*12);
 [...fall,...shards].forEach(o=>{const v=o.userData.v;if(!v)return;v.y-=22*dt;o.position.addScaledVector(v,dt);o.rotation.z+=(o.userData.s||0)*dt});
 // knives remaining indicator: tilt holder slightly for life
 holder.rotation.z=Math.sin(t*3)*.03;
});
