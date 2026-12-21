// Sky Stack v2 — stack through five sky stages; perfect streaks earn power-ups.
const STAGES=[
 {n:'Morning',sky:0x9fd8ff,fog:0xbfe6ff,h0:.58},
 {n:'Sunset',sky:0xffb38a,fog:0xffc9a8,h0:.02},
 {n:'Dusk',sky:0x8a6bd1,fog:0x9b82d8,h0:.78},
 {n:'Night',sky:0x1b2350,fog:0x26306a,h0:.62},
 {n:'Space',sky:0x07081a,fog:0x0b0d24,h0:.85}];
S.background=new THREE.Color(STAGES[0].sky);S.fog=new THREE.Fog(STAGES[0].fog,26,70);
const hemi=new THREE.HemisphereLight(0xffffff,0x6677aa,.95);S.add(hemi);const sun=new THREE.DirectionalLight(0xffffff,.85);sun.position.set(6,14,8);S.add(sun);
const H=.5,PER=.14;
let st='menu',stack=[],cur=null,fall=[],score=0,floors=0,combo=0,best=0,ph=0,stage=0,slow=0,guide=0,wind=0,windT=0,gems=[],bgT=new THREE.Color(STAGES[0].sky),endT=0;
const base=new THREE.Mesh(new THREE.CylinderGeometry(2.6,3.2,24,8),mat(0x6f7cff));base.position.y=-12-H/2;S.add(base);
// decor per stage
const decor=new THREE.Group();S.add(decor);
const cloudM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.9});
const starM=new THREE.MeshBasicMaterial({color:0xffffff});
function buildDecor(){while(decor.children.length)decor.remove(decor.children[0]);
 for(let i=0;i<26;i++){const g=new THREE.Group();const n=3+Math.floor(Math.random()*3);for(let k=0;k<n;k++){const s=new THREE.Mesh(new THREE.SphereGeometry(.7+Math.random()*.6,8,6),cloudM);s.position.set(k*.8,Math.random()*.3,Math.random()*.4);g.add(s)}
  const a=Math.random()*Math.PI*2,r=9+Math.random()*10;g.position.set(Math.cos(a)*r,Math.random()*30,Math.sin(a)*r);g.userData={a:a,r:r,v:.02+Math.random()*.04,kind:'cloud',y0:0};decor.add(g)}
 for(let i=0;i<160;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.06,4,3),starM);const a=Math.random()*Math.PI*2,r=20+Math.random()*16;s.position.set(Math.cos(a)*r,24+Math.random()*80,Math.sin(a)*r);s.userData={kind:'star'};decor.add(s)}
 [[0xff8a5c,2.2,34,-14],[0x8ad0ff,1.4,52,12],[0xe7c26b,3,74,-10]].forEach(p=>{const pl=new THREE.Mesh(new THREE.SphereGeometry(p[1],20,14),mat(p[0],{flatShading:false}));pl.position.set(p[3],p[2],-24);pl.userData={kind:'planet'};decor.add(pl);
  if(p[1]>2){const ring=new THREE.Mesh(new THREE.TorusGeometry(p[1]*1.6,.12,6,40),mat(0xffe6a8));ring.rotation.x=1.2;pl.add(ring)}})}
buildDecor();
const hue=i=>new THREE.Color().setHSL((STAGES[Math.min(4,Math.floor(i/12))].h0+i*.018)%1,.72,.6);
function mk(b,i){b.m=new THREE.Mesh(new THREE.BoxGeometry(b.w,H,b.d),mat(hue(i),{flatShading:false,roughness:.45}));b.m.position.set(b.x,i*H,b.z);S.add(b.m);return b}
// guide ghost
const ghost=new THREE.Mesh(new THREE.BoxGeometry(1,H,1),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.28,depthWrite:false}));ghost.visible=false;S.add(ghost);
const gemG=new THREE.OctahedronGeometry(.22,0),gemM=new THREE.MeshStandardMaterial({color:0x5ef2ff,emissive:0x1a8a99,roughness:.2,metalness:.3});
function spawnGem(i){const p=stack[stack.length-1];if(Math.random()<.32&&i>2){const g=new THREE.Mesh(gemG,gemM);const ax=Math.random()<.5;g.position.set(p.x+(ax?(Math.random()-.5)*p.w*.7:0),i*H+.55,p.z+(!ax?(Math.random()-.5)*p.d*.7:0));g.userData.i=i;S.add(g);gems.push(g)}}
function next(){const p=stack[stack.length-1],ax=stack.length%2?'x':'z';cur=mk({x:p.x,z:p.z,w:p.w,d:p.d,ax:ax},stack.length);ph=Math.random()<.5?0:Math.PI;spawnGem(stack.length)}
function hudT(){hud.textContent='Score '+score+' · Stage '+(stage+1)+' '+STAGES[stage].n+' · Floor '+floors+(combo>1?' · Perfect ×'+combo:'')+(slow?' · Slow-mo '+slow:'')+(guide?' · Guide '+guide:'')}
function reset(){stack.concat(fall).forEach(b=>S.remove(b.m));gems.forEach(g=>S.remove(g));gems=[];if(cur)S.remove(cur.m);stack=[];fall=[];score=0;floors=0;combo=0;stage=0;slow=0;guide=0;wind=0;windT=6;endT=0;
 stack.push(mk({x:0,z:0,w:3,d:3},0));next();bgT.set(STAGES[0].sky);hudT()}
const NOTES=[523,587,659,698,784,880,988,1047,1175,1319];
function place(){const p=stack[stack.length-1],a=cur.ax,k=a==='x'?'w':'d',dl=cur[a]-p[a],ov=p[k]-Math.abs(dl);
 if(ov<=0){cur.vy=0;cur.vr=(Math.random()-.5)*3;fall.push(cur);cur=null;return over()}
 S.remove(cur.m);let gain=1;
 if(Math.abs(dl)<PER){cur[a]=p[a];combo++;gain+=Math.min(combo,5);beep(NOTES[Math.min(combo-1,9)],.22,'triangle',.14);
  MIV.fx(new THREE.Vector3(cur.x,stack.length*H,cur.z),[0xffffff,0xffe17a,0x8af0ff],14,3);
  if(combo%3===0){cur[k]=Math.min(3,cur[k]+.35);say('Perfect ×'+combo+' · block grows','#7dffb0',900)}
  if(combo===5){slow=6;say('Slow-mo unlocked!','#8af0ff',1100)}
  if(combo===8){guide=6;say('Guide line unlocked!','#ffd36e',1100)}
  if(combo===12){cur.w=Math.min(3,cur.w+.8);cur.d=Math.min(3,cur.d+.8);say('Mega block!','#ff8ac4',1100)}}
 else{combo=0;beep(240+Math.random()*40,.08,'square',.06);cur[k]=ov;cur[a]=p[a]+dl/2;const ch={x:cur.x,z:cur.z,w:cur.w,d:cur.d};ch[k]=Math.abs(dl);ch[a]=cur[a]+Math.sign(dl)*(ov+Math.abs(dl))/2;mk(ch,stack.length);ch.vy=1.5;ch.vr=Math.sign(dl)*2.5;fall.push(ch)
  if(Math.abs(dl)<PER*2.2)say('So close!','#ffd36e',600)}
 mk(cur,stack.length);stack.push(cur);
 // gems covered by the new block
 const y=stack.length-1;gems=gems.filter(g=>{if(g.userData.i!==y)return true;const inX=Math.abs(g.position.x-cur.x)<=cur.w/2,inZ=Math.abs(g.position.z-cur.z)<=cur.d/2;
  if(inX&&inZ){gain+=5;MIV.fx(g.position,[0x5ef2ff,0xffffff],20,4);beep(1500,.12,'sine',.1);say('+5 gem','#5ef2ff',600)}else MIV.fx(g.position,[0x5ef2ff],6,2);S.remove(g);return false});
 floors++;score+=gain;if(slow)slow--;if(guide)guide--;MIV.score(score);shake=.05;
 const ns=Math.min(4,Math.floor(floors/12));if(ns!==stage){stage=ns;bgT.set(STAGES[stage].sky);S.fog.color.set(STAGES[stage].fog);beep(392,.2,'triangle');setTimeout(()=>beep(523,.2,'triangle'),120);setTimeout(()=>beep(784,.3,'triangle'),240);score+=10;MIV.score(score)}
 if(floors%10===0)MIV.fx(new THREE.Vector3(cur.x,stack.length*H,cur.z),[0xff8ac4,0xffd36e,0x8af0ff,0x9dff9d],40,6);
 hudT();next()}
function over(){st='over';endT=0;shake=.3;beep(110,.5,'sawtooth',.1);ghost.visible=false;MIV.over(score);
 show(floors+' floors · '+score+' points','Reached the '+STAGES[stage].n+' stage'+(stage<4?'. '+(12*(stage+1)-floors)+' more floors to reach '+STAGES[stage+1].n+'.':'. You made it to space!'));begin(start)}
function start(){reset();st='play';MIV.start()}
addEventListener('pointerdown',e=>{if(st==='play'&&ok()&&!(e.target&&e.target.closest&&e.target.closest('button')))place()});
addEventListener('keydown',e=>{if((e.code==='Space'||e.code==='ArrowDown')&&st==='play'&&ok())place()});
reset();show('Sky Stack','Tap or Space to drop each block. Line it up perfectly to keep its size and build a streak: streaks earn slow-mo, a guide line and a mega block. Climb through five sky stages to reach space, and cover the gems for bonus points.');begin(start);
C.position.set(8,7,8);let t0=0;
loop((dt,t)=>{t0+=dt;
 S.background.lerp(bgT,dt*1.5);
 if(cur&&st==='play'){
  windT-=dt;if(windT<0){windT=7+Math.random()*6;if(floors>15){wind=(Math.random()<.5?-1:1)*(.6+Math.min(1.4,floors*.02));say('Gust!','#cfe6ff',600)}}wind*=Math.pow(.6,dt);
  const spd=(1.9+Math.min(floors,60)*.055)*(slow?.55:1);ph+=dt*spd;const p=stack[stack.length-1];
  cur[cur.ax]=p[cur.ax]-Math.cos(ph)*(4.6+Math.min(floors*.03,1.5))+wind;cur.m.position.x=cur.x;cur.m.position.z=cur.z;
  ghost.visible=guide>0;if(guide){ghost.scale.set(cur.w,1,cur.d);ghost.position.set(p.x,stack.length*H,p.z)}}
 fall.forEach(b=>{b.vy-=20*dt;b.m.position.y+=b.vy*dt;b.m.rotation.z+=dt*(b.vr||1);b.m.rotation.x+=dt*.6});
 fall=fall.filter(b=>{if(b.m.position.y<(stack.length*H)-40){S.remove(b.m);return false}return true});
 gems.forEach(g=>{g.rotation.y+=dt*2.4;g.position.y+=Math.sin(t*3+g.userData.i)*.002});
 decor.children.forEach(o=>{const u=o.userData;if(u.kind==='cloud'){u.a+=u.v*dt;o.position.x=Math.cos(u.a)*u.r;o.position.z=Math.sin(u.a)*u.r;o.visible=stage<3}else if(u.kind==='star')o.visible=stage>=2;else if(u.kind==='planet'){o.visible=stage>=3;o.rotation.y+=dt*.1}});
 const ty=stack.length*H;let d=8,ly=ty;if(st==='over'){endT=Math.min(1,endT+dt*.6);d=8+stack.length*.32*endT;ly=ty-ty*.5*endT}
 C.position.x+=(d-C.position.x)*.08;C.position.y+=(ty+d*.8-C.position.y)*.08;C.position.z+=(d-C.position.z)*.08;C.lookAt(0,ly,0);
 sun.position.set(C.position.x,C.position.y+10,C.position.z);
});
