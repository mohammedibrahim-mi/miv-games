S.background=new THREE.Color(0x1d1446);lights(1.1);C.position.set(0,0,14);C.lookAt(0,0,0);
const cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;pointer-events:none';document.body.appendChild(cv);const cx=cv.getContext('2d');
function cfit(){cv.width=innerWidth;cv.height=innerHeight}addEventListener('resize',cfit);cfit();
const cG=new THREE.OctahedronGeometry(.8,0);cG.scale(1,1.4,1);const bG=new THREE.IcosahedronGeometry(.7,0),bM=mat(0x222233,{emissive:0x880011});const pG=new THREE.TetrahedronGeometry(.18);
const HUES=[0x4fd8ff,0xff6fd8,0x7dff8a,0xffd24f,0xb48cff];
let st='menu',items=[],bits=[],trail=[],score=0,lives=3,spawnT=0,swipe=0;
function spawn(){const n=1+Math.floor(Math.random()*Math.min(3,1+score/15));for(let i=0;i<n;i++){const bomb=Math.random()<Math.min(.25,.08+score*.004);const m=new THREE.Mesh(bomb?bG:cG,bomb?bM:mat(HUES[Math.floor(Math.random()*5)],{emissive:0x111133}));const x=(Math.random()-.5)*10;m.position.set(x,-9,0);S.add(m);items.push({m:m,bomb:bomb,v:new THREE.Vector3(-x*.25+(Math.random()-.5)*2,11+Math.random()*3.5,0),spin:Math.random()*4})}}
function reset(){items.concat(bits).forEach(o=>S.remove(o.m));items=[];bits=[];score=0;lives=3;spawnT=.5;hudT()}
function hudT(){hud.textContent=score+'   '+'♥'.repeat(Math.max(0,lives))}
function start(){reset();st='play';MIV.start()}
function end(){st='over';shake=.5;MIV.over(score);show('Sliced '+score,'Tap to slice again');begin(start)}
function burst(p,c,n,sp){for(let i=0;i<n;i++){const m=new THREE.Mesh(pG,mat(c));m.position.copy(p);S.add(m);bits.push({m:m,v:new THREE.Vector3((Math.random()-.5)*sp,(Math.random()-.3)*sp,(Math.random()-.5)*sp),life:1})}}
addEventListener('pointerdown',e=>{swipe=0;trail=[{x:e.clientX,y:e.clientY,t:performance.now()}]});
addEventListener('pointermove',e=>{if(P.down)trail.push({x:e.clientX,y:e.clientY,t:performance.now()})});
addEventListener('pointerup',()=>{swipe=0});
function segD(px,py,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;let t=l?((px-a.x)*dx+(py-a.y)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-a.x-t*dx,py-a.y-t*dy)}
reset();show('Crystal Slice','Swipe through crystals. Cut several in one swipe for a combo. Never cut the dark bombs.');begin(start);
const V=new THREE.Vector3();
loop(dt=>{
 const now=performance.now();trail=trail.filter(p=>now-p.t<160);
 if(st==='play'){spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(.5,1.3-score*.012)}
  if(P.down&&trail.length>1&&ok()){const a=trail[trail.length-2],b=trail[trail.length-1];
   for(const it of items){if(it.cut)continue;V.copy(it.m.position).project(C);const sx=(V.x+1)/2*innerWidth,sy=(1-V.y)/2*innerHeight;
    if(segD(sx,sy,a,b)<Math.max(40,innerHeight*.06)){it.cut=1;if(it.bomb){burst(it.m.position,0xff3344,24,10);beep(70,.7,'sawtooth',.15);lives=0;hudT();end();break}
     swipe++;score+=swipe;beep(600+swipe*90,.1,'triangle');burst(it.m.position,it.m.material.color.getHex(),10,6);
     for(const sgn of[-1,1]){const h=new THREE.Mesh(it.m.geometry,it.m.material);h.position.copy(it.m.position);h.scale.set(.6,.6,.6);S.add(h);bits.push({m:h,v:new THREE.Vector3(sgn*3+it.v.x*.4,it.v.y*.4+2,0),life:1.6})}
     shake=.06;hudT();MIV.score(score)}}}}
 for(const it of items){it.v.y-=9*dt;it.m.position.addScaledVector(it.v,dt);it.m.rotation.x+=it.spin*dt;it.m.rotation.y+=dt*1.5;
  if(!it.cut&&it.m.position.y<-10&&it.v.y<0){it.cut=1;if(!it.bomb&&st==='play'){lives--;hudT();beep(180,.2,'square',.08);if(lives<=0)end()}}}
 items=items.filter(it=>{if(it.cut){S.remove(it.m);return false}return true});
 bits=bits.filter(b=>{b.v.y-=9*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.z+=dt*5;b.life-=dt;if(b.life<=0){S.remove(b.m);return false}return true});
 cx.clearRect(0,0,cv.width,cv.height);if(trail.length>1){cx.lineCap='round';for(let i=1;i<trail.length;i++){const k=i/trail.length;cx.strokeStyle='rgba(180,240,255,'+k+')';cx.lineWidth=2+k*9;cx.beginPath();cx.moveTo(trail[i-1].x,trail[i-1].y);cx.lineTo(trail[i].x,trail[i].y);cx.stroke()}}});