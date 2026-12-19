S.background=new THREE.Color(0xe9f3ff);lights(1.15);
const NETS=[[[0,1],[1,0],[1,1],[1,2],[1,3],[2,1]],[[0,0],[1,0],[1,1],[1,2],[1,3],[2,1]],[[0,0],[1,0],[1,1],[1,2],[1,3],[2,3]],[[0,0],[1,0],[1,1],[1,2],[1,3],[2,2]],[[0,1],[1,0],[1,1],[1,2],[1,3],[2,2]],[[0,0],[0,1],[1,1],[1,2],[1,3],[2,3]],[[0,0],[0,1],[1,1],[1,2],[2,2],[2,3]],[[0,0],[0,1],[0,2],[1,2],[1,3],[1,4]],[[0,0],[1,0],[1,1],[1,2],[2,2],[2,3]],[[0,1],[1,1],[1,0],[1,2],[1,3],[2,0]],[[0,0],[0,1],[1,1],[1,2],[1,3],[2,1]]];
const FC=[0xff3b30,0x3dff8a,0x2f7bff,0xffd23f,0xb46cff,0xff9f1c],FS=['★','●','▲','■','♥','✚'];
const V=(a,b,c)=>new THREE.Vector3(a,b,c);
function fold(net){const set=new Map(net.map(c=>[c[0]+','+c[1],c]));const r0=net[0];const res=new Map();const q=[[r0,V(0,-1,0),V(1,0,0),V(0,0,-1)]];res.set(r0[0]+','+r0[1],{n:V(0,-1,0),e:V(1,0,0),m:V(0,0,-1)});
 while(q.length){const [c,n,e,m]=q.shift();const nb=[[[c[0],c[1]+1],()=>[e.clone(),n.clone().negate(),m.clone()]],[[c[0],c[1]-1],()=>[e.clone().negate(),n.clone(),m.clone()]],[[c[0]-1,c[1]],()=>[m.clone(),e.clone(),n.clone().negate()]],[[c[0]+1,c[1]],()=>[m.clone().negate(),e.clone(),n.clone()]]];
  for(const [p,f] of nb){const k=p[0]+','+p[1];if(!set.has(k)||res.has(k))continue;const [nn,ne,nm]=f();res.set(k,{n:nn,e:ne,m:nm});q.push([p,nn,ne,nm])}}return net.map(c=>res.get(c[0]+','+c[1]))}
const NK=[V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,0),V(0,0,1),V(0,0,-1)];function nIdx(v){return NK.findIndex(k=>k.distanceTo(v)<.1)}
const tgt=new THREE.Group();S.add(tgt);function buildCube(cols){while(tgt.children.length)tgt.remove(tgt.children[0]);const box=new THREE.Mesh(new THREE.BoxGeometry(1.96,1.96,1.96),mat(0x222222));tgt.add(box);NK.forEach((n,i)=>{const p=labelMesh(FS[cols[i]],1.9,1.9,'#'+FC[cols[i]].toString(16).padStart(6,'0'),'#141a3a','900 170px Nunito');p.position.copy(n).multiplyScalar(1);p.lookAt(n.clone().multiplyScalar(3));tgt.add(p)})}
const opts=new THREE.Group();S.add(opts);let cands=[],st='menu',round=0,score=0,lives=3,time=0,cubeCols=[],lock=false,az=.6,el=.45,drag=null;
function netGroup(net,cellCol,ox){const g=new THREE.Group();let mx=0,my=0;net.forEach(c=>{mx=Math.max(mx,c[1]);my=Math.max(my,c[0])});const s=.82;net.forEach((c,i)=>{const p=labelMesh(FS[cellCol[i]],s*.96,s*.96,'#'+FC[cellCol[i]].toString(16).padStart(6,'0'),'#141a3a','900 170px Nunito');p.position.set((c[1]-mx/2)*s,-(c[0]-my/2)*s,0);g.add(p)});
 const hb=new THREE.Mesh(new THREE.PlaneGeometry(4.3,4.3),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}));hb.position.z=-.05;g.add(hb);g.position.set(ox,-3.4,0);opts.add(g);return{g:g,hb:hb}}
function newRound(){round++;while(opts.children.length)opts.remove(opts.children[0]);cands=[];
 const cols=[0,1,2,3,4,5].sort(()=>Math.random()-.5);cubeCols=cols;buildCube(cols);tgt.rotation.set(0,0,0);
 const n=Math.min(4,2+Math.floor(round/2));const right=Math.floor(Math.random()*n);
 for(let k=0;k<n;k++){const net=NETS[Math.floor(Math.random()*NETS.length)];const f=fold(net);const cc=f.map(o=>cols[nIdx(o.n)]);
  if(k!==right){const a=Math.floor(Math.random()*6);let b;do b=Math.floor(Math.random()*6);while(b===a);[cc[a],cc[b]]=[cc[b],cc[a]]}
  const ng=netGroup(net,cc,(k-(n-1)/2)*4.6);ng.ok=k===right;cands.push(ng)}time=Math.max(8,20-round*.6);lock=false}
tapUp(()=>{if(st!=='play'||lock)return;const h=pick3(cands.map(c=>c.hb));if(!h)return;const c=cands.find(c=>c.hb===h.o);lock=true;
 if(c.ok){const g=Math.round(100+time*10);score+=g;MIV.score(score);c.hb.material.color.set(0x3dff8a);say('Correct! +'+g,'#3dff8a',900);beep(880,.2,'triangle')}else{lives--;c.hb.material.color.set(0xff5a5f);cands.find(x=>x.ok).hb.material.color.set(0x3dff8a);say(lives>0?'That net folds into a different box':'Out of lives','#ff5a5f',1100);beep(160,.3,'sawtooth',.08)}
 setTimeout(()=>{if(lives<=0)end();else newRound()},1300)});
addEventListener('pointerdown',e=>{if(e.clientY<innerHeight*.55)drag={x:e.clientX,y:e.clientY}});addEventListener('pointermove',e=>{if(!drag)return;az+=(e.clientX-drag.x)*.012;el=Math.max(-1.4,Math.min(1.4,el+(e.clientY-drag.y)*.012));drag={x:e.clientX,y:e.clientY}});addEventListener('pointerup',()=>drag=null);
function end(){st='over';MIV.over(score);show(score+' points','You solved '+(round-1-(3-lives)+(lives>0?0:0))+' boxes · tap to fold again');begin(start)}
function start(){round=0;score=0;lives=3;st='play';MIV.start();newRound()}
show('Box Fold','The patterned box on top slowly turns: drag it to inspect every side. Below are flat cardboard nets. Only one of them folds into exactly this box, with every symbol on the right face and next to the right neighbours. Tap the correct net before the timer runs out. Three mistakes and you are done.');begin(start);
C.position.set(0,-.4,12);C.lookAt(0,-.4,0);
loop(dt=>{if(st==='play'&&!lock){time-=dt;if(time<=0){lock=true;lives--;cands.find(x=>x.ok).hb.material.color.set(0x3dff8a);say('Time up!','#ff9f43',900);setTimeout(()=>{if(lives<=0)end();else newRound()},1300)}}
 if(!drag)az+=dt*.35;tgt.position.set(0,2.1,0);tgt.rotation.set(el,az,0,'XYZ');
 if(st==='play')hud.textContent='Round '+round+'   ·   Score '+score+'   ·   Lives '+'❤'.repeat(Math.max(0,lives))+'   ·   '+Math.max(0,Math.ceil(time))+' s';
 const span=cands.length*4.6;C.position.z=Math.max(10,span*1.35/Math.min(1.7,innerWidth/innerHeight))});
