S.background=new THREE.Color(0x1a1f2e);lights(1.1);
const safe=new THREE.Mesh(new THREE.BoxGeometry(9,9,3),mat(0x3a4256,{metalness:.5,roughness:.35}));safe.position.z=-1.6;S.add(safe);
const rim=new THREE.Mesh(new THREE.TorusGeometry(2.7,.18,12,48),mat(0xb8a060,{metalness:.8,roughness:.2}));S.add(rim);
const NUM=40;const cv=document.createElement('canvas');cv.width=512;cv.height=512;const x=cv.getContext('2d');x.fillStyle='#20242f';x.beginPath();x.arc(256,256,256,0,7);x.fill();x.fillStyle='#e9ecf5';x.strokeStyle='#e9ecf5';x.textAlign='center';x.textBaseline='middle';
for(let i=0;i<NUM;i++){const a=i/NUM*Math.PI*2-Math.PI/2;const r1=230,r2=i%5?205:190;x.lineWidth=i%5?3:6;x.beginPath();x.moveTo(256+Math.cos(a)*r1,256+Math.sin(a)*r1);x.lineTo(256+Math.cos(a)*r2,256+Math.sin(a)*r2);x.stroke();if(i%5===0){x.font='bold 34px Nunito,sans-serif';x.fillText(String(i),256+Math.cos(a)*160,256+Math.sin(a)*160)}}
x.fillStyle='#b8a060';x.beginPath();x.arc(256,256,70,0,7);x.fill();
const dial=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.5,.4,48),[mat(0x20242f),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(cv),roughness:.4}),mat(0x20242f)]);dial.rotation.x=Math.PI/2;S.add(dial);
const knob=new THREE.Mesh(new THREE.CylinderGeometry(.6,.7,.6,24),mat(0xb8a060,{metalness:.8,roughness:.2}));knob.rotation.x=Math.PI/2;knob.position.z=.45;S.add(knob);
const ptr=new THREE.Mesh(new THREE.ConeGeometry(.25,.5,3),mat(0xff3b30));ptr.rotation.z=Math.PI;ptr.position.set(0,3.1,.3);S.add(ptr);
const lights3=[];for(let i=0;i<4;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.2,12,8),mat(0x333333));l.position.set(-1.05+i*.7,-3.6,.1);S.add(l);lights3.push(l)}
let combo=[],stage=0,num=0,angle=0,dir=0,lastDir=0,st='menu',lvl=0,time=0,errs=0,passed=false,dragX=null;
function newLock(){const n=Math.min(4,3+Math.floor(lvl/2));combo=[];for(let i=0;i<n;i++){let v;do v=Math.floor(Math.random()*NUM);while(combo.includes(v));combo.push(v)}stage=0;passed=false;time=Math.max(35,70-lvl*4);lights3.forEach((l,i)=>{l.visible=i<n;l.material=mat(0x333333)});hudT()}
function need(){return stage%2===0?1:-1}
function hudT(){hud.textContent='Lock '+(lvl+1)+'   ·   Number '+(stage+1)+'/'+combo.length+' (turn '+(need()>0?'right ⟳':'left ⟲')+')   ·   '+Math.ceil(time)+'s   ·   Dial '+num}
function step(d){if(st!=='play')return;num=(num+d+NUM)%NUM;angle+=d;lastDir=d;const t=combo[stage];const dist=Math.min((num-t+NUM)%NUM,(t-num+NUM)%NUM);
 if(d===need()){if(num===t){beep(1400,.06,'square',.12);passed=true;dial.position.x=(Math.random()-.5)*.06}else if(dist<=2)beep(900,.02,'square',.03);else beep(400,.01,'square',.015)}else beep(300,.01,'square',.012);hudT()}
function setNum(){if(st!=='play')return;if(num===combo[stage]&&lastDir===need()){lights3[stage].material=mat(0x3dff8a,{emissive:0x1a8a40});stage++;passed=false;beep(700,.12,'triangle');if(stage>=combo.length){lvl++;const sc=lvl*100+Math.ceil(time);MIV.score(sc);beep(1046,.3,'triangle');say('Unlocked!','#3dff8a',1000);setTimeout(()=>{st='won';show('Safe cracked!','Tap for a tougher lock');begin(()=>{st='play';newLock()})},700)}else say('Click! Now turn '+(need()>0?'right':'left'),'#ffd23f',900)}
 else{errs++;stage=0;lights3.forEach(l=>l.material=mat(0x333333));shake=.15;beep(140,.3,'sawtooth',.1);say('Wrong: the lock resets','#ff5a5f',900)}hudT()}
addEventListener('keydown',e=>{if(e.code==='ArrowRight'||e.code==='KeyD')step(1);if(e.code==='ArrowLeft'||e.code==='KeyA')step(-1);if(e.code==='Space'||e.code==='Enter')setNum()});
addEventListener('pointerdown',()=>{dragX=P.sx});addEventListener('pointermove',()=>{if(!P.down||dragX===null||st!=='play')return;const d=P.sx-dragX;if(Math.abs(d)>14){const n=Math.trunc(d/14);for(let i=0;i<Math.abs(n);i++)step(Math.sign(n));dragX+=n*14}});addEventListener('pointerup',()=>{dragX=null});
btnBar([['⟲',()=>step(-1)],['SET',()=>setNum(),'#3dff8a'],['⟳',()=>step(1)]],'left:50%;transform:translateX(-50%);bottom:14px;justify-content:center');
function start(){lvl=0;errs=0;num=0;angle=0;st='play';newLock();MIV.start()}
newLock();show('Lock Pick','Crack the safe by ear. Turn the dial (drag, arrows or buttons) RIGHT to the first number, LEFT to the second, and so on. Faint ticks mean you are close; a loud CLICK means you are exactly on it, turning the right way. Press SET (Space) to lock each number in.');begin(start);
C.position.set(0,.6,10);C.lookAt(0,0,0);
loop(dt=>{dial.rotation.y+=((-angle/NUM*Math.PI*2)-dial.rotation.y)*Math.min(1,dt*14);knob.rotation.y=dial.rotation.y;dial.position.x*=.8;if(st==='play'){time-=dt;if(time<=0){st='over';MIV.over(lvl*100);show(lvl+' safes cracked','The alarm went off · tap to try again');begin(start)}else hud.textContent=hud.textContent.replace(/\d+s/,Math.ceil(time)+'s')}});