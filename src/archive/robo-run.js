S.background=new THREE.Color(0x9fd8ff);S.fog=new THREE.Fog(0x9fd8ff,30,100);lights(1);
const floor=[];for(let i=0;i<60;i++){const t=new THREE.Mesh(new THREE.BoxGeometry(5,.4,4),mat(i%2?0x9aa7b8:0xaab6c6));t.position.set(0,-.2,-i*4);S.add(t);floor.push(t)}
const robo=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.9,.8,.7),mat(0xffd23f,{metalness:.3}));body.position.y=1.1;const head=new THREE.Mesh(new THREE.BoxGeometry(.6,.45,.5),mat(0xdfe6ff));head.position.y=1.75;const eye=new THREE.Mesh(new THREE.BoxGeometry(.45,.1,.05),new THREE.MeshBasicMaterial({color:0x35e0ff}));eye.position.set(0,1.78,-.26);robo.add(body,head,eye);
const parts={legs:new THREE.Group(),wheels:new THREE.Group(),jet:new THREE.Group()};[-.22,.22].forEach(x=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.2,.7,.2),mat(0x555c6e));l.position.set(x,.35,0);parts.legs.add(l)});
[-.45,.45].forEach(x=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.2,14),mat(0x222222));w.rotation.z=Math.PI/2;w.position.set(x,.35,0);parts.wheels.add(w)});
[-.25,.25].forEach(x=>{const j=new THREE.Mesh(new THREE.CylinderGeometry(.14,.2,.6,10),mat(0x888ea0));j.position.set(x,1,.45);parts.jet.add(j);const f=new THREE.Mesh(new THREE.ConeGeometry(.15,.5,8),new THREE.MeshBasicMaterial({color:0xff7a1a}));f.rotation.x=Math.PI;f.position.set(x,.5,.45);parts.jet.add(f)});
Object.values(parts).forEach(p=>robo.add(p));S.add(robo);
const COL={pit:0xff3b30,hurdle:0xffd23f,tunnel:0x35e0ff},NEED={pit:'jet',hurdle:'legs',tunnel:'wheels'};
let st='menu',mode='legs',obs=[],nextZ=-26,dist=0,spd=9,energy=1,ry=0,vy=0,pts=0,run=0;
function setMode(m){if(st!=='play'&&st!=='menu')return;mode=m;Object.keys(parts).forEach(k=>parts[k].visible=k===m);beep({legs:520,wheels:420,jet:680}[m],.06,'square',.05);hudT()}
function mk(type,z){const g=new THREE.Group();if(type==='pit'){const p=new THREE.Mesh(new THREE.BoxGeometry(5,.5,3.2),new THREE.MeshBasicMaterial({color:0x101828}));p.position.y=-.15;g.add(p)}
 if(type==='hurdle'){const h=new THREE.Mesh(new THREE.BoxGeometry(4.8,.7,.3),mat(0xffd23f));h.position.y=.6;g.add(h)}
 if(type==='tunnel'){const top=new THREE.Mesh(new THREE.BoxGeometry(5,1.4,2.4),mat(0x5a6cff));top.position.y=1.55;g.add(top);[-2.4,2.4].forEach(x=>{const s=new THREE.Mesh(new THREE.BoxGeometry(.2,1,2.4),mat(0x5a6cff));s.position.set(x,.5,0);g.add(s)})}
 const sg=new THREE.Mesh(new THREE.BoxGeometry(1.2,.6,.1),new THREE.MeshBasicMaterial({color:COL[type]}));sg.position.set(3,1.5,6);g.add(sg);g.position.z=z;S.add(g);return{g:g,type:type,done:false}}
function spawn(){while(nextZ>-110){const t=['pit','hurdle','tunnel'][Math.floor(Math.random()*3)];obs.push(mk(t,nextZ));nextZ-=Math.max(11,20-dist*.006)}}
function reset(){obs.forEach(o=>S.remove(o.g));obs=[];nextZ=-42;dist=0;spd=9;energy=1;ry=0;vy=0;pts=0;setMode('legs');spawn()}
function hudT(){hud.textContent=Math.floor(pts)+'   ·   Mode: '+mode.toUpperCase()+'   ·   Jet fuel '+Math.round(energy*100)+'%'}
const bar=btnBar([['1 Legs',()=>setMode('legs'),'#ffd23f'],['2 Wheels',()=>setMode('wheels'),'#35e0ff'],['3 Jet',()=>setMode('jet'),'#ff7a7a']],'left:50%;transform:translateX(-50%);bottom:14px;justify-content:center');[...bar.children].forEach(b=>b.style.minHeight='56px');
addEventListener('keydown',e=>{if(e.code==='Digit1'||e.code==='KeyA'||e.code==='ArrowLeft')setMode('legs');if(e.code==='Digit2'||e.code==='KeyS'||e.code==='ArrowDown')setMode('wheels');if(e.code==='Digit3'||e.code==='KeyD'||e.code==='ArrowUp'||e.code==='ArrowRight')setMode('jet')});
function start(){reset();st='play';MIV.start()}
reset();show('Robo Run','Swap your robot\'s parts before each obstacle. Yellow hurdle: LEGS (it jumps). Blue tunnel: WHEELS (it ducks low). Red pit: JET (it flies, using fuel). Wheels are fastest and refill fuel. Keys 1/2/3 or the buttons.');begin(start);
C.position.set(3,4,7);C.lookAt(0,1,-8);
loop((dt,t)=>{
 if(st==='play'){spd=Math.min(22,9+dist*.01)*(mode==='wheels'?1.15:1);const dz=spd*dt;dist+=dz;run+=dz;pts+=dz*(mode==='wheels'?1.2:1);
  if(mode==='jet'){energy=Math.max(0,energy-dt*.25);if(energy<=0)setMode('legs')}else energy=Math.min(1,energy+dt*(mode==='wheels'?.22:.12));
  floor.forEach(f=>{f.position.z+=dz;if(f.position.z>8)f.position.z-=240});obs.forEach(o=>o.g.position.z+=dz);nextZ+=dz;spawn();
  for(const o of obs){const z=o.g.position.z;if(o.type==='hurdle'&&mode==='legs'&&z>-3&&z<0&&ry===0)vy=8;if(!o.done&&z>-.6&&z<1.2){if(NEED[o.type]!==mode&&!(o.type==='hurdle'&&ry>.8)){st='over';shake=.4;beep(90,.6,'sawtooth',.12);MIV.over(Math.floor(pts));show(Math.floor(pts)+' points','Wrong parts for a '+o.type+' · tap to rebuild');begin(start);break}}if(z>1.2&&!o.done){o.done=true;pts+=25;beep(880,.05,'triangle',.05)}}
  obs=obs.filter(o=>{if(o.g.position.z>12){S.remove(o.g);return false}return true});vy-=24*dt;ry=Math.max(0,ry+vy*dt);if(ry===0)vy=Math.max(0,vy);MIV.score(Math.floor(pts));hudT()}
 const fly=mode==='jet'?1.6+Math.sin(t*6)*.1:0;robo.position.y=Math.max(ry,fly)+(mode==='wheels'?-.35:0);robo.scale.y=mode==='wheels'?.7:1;parts.legs.children.forEach((l,i)=>l.rotation.x=Math.sin(run*1.2+i*Math.PI)*.6);parts.wheels.children.forEach(w=>w.rotation.x-=dt*spd*2);parts.jet.children.forEach((j,i)=>{if(i%2)j.scale.y=1+Math.random()*.6})});