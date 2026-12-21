S.background=new THREE.Color(0x1b1f3a);lights(1.2);
const COL={px:0xff3b30,nx:0xff9f1c,py:0xffffff,ny:0xffd23f,pz:0x3dff8a,nz:0x2f7bff};const DIRS={px:[1,0,0],nx:[-1,0,0],py:[0,1,0],ny:[0,-1,0],pz:[0,0,1],nz:[0,0,-1]};
const root=new THREE.Group();S.add(root);const cubies=[],stickers=[];const coreM=mat(0x141414,{roughness:.6});
for(const x of[-.5,.5])for(const y of[-.5,.5])for(const z of[-.5,.5]){const g=new THREE.Group();const core=new THREE.Mesh(new THREE.BoxGeometry(.96,.96,.96),coreM);g.add(core);
 const sides=[[x>0,'px'],[x<0,'nx'],[y>0,'py'],[y<0,'ny'],[z>0,'pz'],[z<0,'nz']];sides.forEach(([on,k])=>{if(!on)return;const s=new THREE.Mesh(new THREE.PlaneGeometry(.8,.8),mat(COL[k],{roughness:.3}));const d=DIRS[k];s.position.set(d[0]*.485,d[1]*.485,d[2]*.485);s.lookAt(d[0]*2,d[1]*2,d[2]*2);s.userData.c=COL[k];g.add(s);stickers.push(s)});
 g.position.set(x,y,z);root.add(g);cubies.push(g)}
const tags={};const TL={px:'R',nx:'L',py:'U',ny:'D',pz:'F',nz:'B'};for(const k in DIRS){const l=labelMesh(TL[k],.5,.5,null,'#ffffff','900 200px Nunito');const d=DIRS[k];l.position.set(d[0]*1.45,d[1]*1.45,d[2]*1.45);S.add(l);tags[k]=l}
const MV={R:['x',1,-1],L:['x',-1,1],U:['y',1,-1],D:['y',-1,1],F:['z',1,-1],B:['z',-1,1]};
let anim=null,queue=[],hist=[],st='menu',level=1,moves=0,prime=false,score=0,scr=false,az=.7,el=.5,drag=null;
function doMove(n,inv,fast,rec){queue.push({n:n,inv:inv,fast:fast,rec:rec})}
function startAnim(){const q=queue.shift();const m=MV[q.n];const ax=m[0],side=m[1];const pv=new THREE.Group();root.add(pv);cubies.filter(c=>Math.sign(c.position[ax])===side).forEach(c=>pv.attach(c));anim={pv:pv,ax:ax,tgt:m[2]*(q.inv?-1:1)*Math.PI/2,t:0,dur:q.fast?.06:.22,q:q}}
function finish(){const a=anim;a.pv.rotation[a.ax]=a.tgt;a.pv.updateMatrixWorld();[...a.pv.children].forEach(c=>{root.attach(c);c.position.set(Math.round(c.position.x*2)/2,Math.round(c.position.y*2)/2,Math.round(c.position.z*2)/2);const m4=new THREE.Matrix4().makeRotationFromQuaternion(c.quaternion);const el4=m4.elements;for(let i=0;i<16;i++)el4[i]=Math.round(el4[i]);c.quaternion.setFromRotationMatrix(m4)});root.remove(a.pv);
 if(a.q.rec){moves++;hist.push(a.q);beep(420+moves%5*40,.04,'triangle',.05);if(solved()&&!queue.length)win()}anim=null}
function solved(){root.updateMatrixWorld();const v=new THREE.Vector3(),wq=new THREE.Quaternion();for(const k in DIRS){let c=null;const d=new THREE.Vector3(...DIRS[k]);for(const s of stickers){s.getWorldQuaternion(wq);v.set(0,0,1).applyQuaternion(wq);if(v.dot(d)>.9){if(c===null)c=s.userData.c;else if(c!==s.userData.c)return false}}}return true}
function scramble(n){let last='';const ks=Object.keys(MV);for(let i=0;i<n;i++){let k;do k=ks[Math.floor(Math.random()*6)];while(MV[k][0]===(MV[last]||[])[0]);last=k;doMove(k,Math.random()<.5,true,false)}}
function newLevel(){moves=0;hist=[];scr=true;scramble(Math.min(14,level));hud.textContent='Scrambling…'}
function win(){const par=Math.min(14,level);const g=Math.max(50,level*100-Math.max(0,moves-par)*15);score+=g;MIV.score(score);say('Solved in '+moves+' moves! +'+g,'#3dff8a',1400);beep(1046,.3,'triangle');level++;setTimeout(newLevel,1500)}
const defs=['R','L','U','D','F','B'].map(k=>[k,()=>tryMove(k),'#ffd23f']);defs.push(['′ prime',()=>{prime=!prime;upd()},'#ff9f43'],['↶ Undo',()=>undo(),'#7fd4ff'],['Give up',()=>giveUp(),'#ff5a5f']);
const bar=btnBar(defs,'left:8px;right:8px;bottom:10px;justify-content:center');[...bar.children].forEach(b=>b.addEventListener('pointerdown',e=>e.stopPropagation()));
function upd(){bar.children[6].style.outline=prime?'4px solid #141a3a':'none';[...bar.children].slice(0,6).forEach(b=>b.textContent=b.textContent[0]+(prime?'′':''))}
function tryMove(k){if(st!=='play'||scr||queue.length>2)return;doMove(k,prime,false,true)}
function undo(){if(st!=='play'||scr||!hist.length||anim)return;const h=hist.pop();doMove(h.n,!h.inv,false,false);moves++}
function giveUp(){if(st!=='play')return;st='over';MIV.over(score);show(score+' points','You reached level '+level+' · tap to start again');begin(start)}
addEventListener('keydown',e=>{const k=e.code.replace('Key','');if(MV[k]&&k.length===1){if(st==='play'&&!scr&&queue.length<3)doMove(k,e.shiftKey||prime,false,true)}if(e.code==='KeyZ')undo();if(e.code==='Quote'){prime=!prime;upd()}});
addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY}});addEventListener('pointermove',e=>{if(!drag)return;az-=(e.clientX-drag.x)*.01;el=Math.max(-1.3,Math.min(1.3,el+(e.clientY-drag.y)*.01));drag={x:e.clientX,y:e.clientY}});addEventListener('pointerup',()=>drag=null);
function start(){level=1;score=0;st='play';MIV.start();newLevel()}
show('Color Cubes','A pocket-sized 2×2 twisty cube. Each level scrambles it a little more (level 1 is a single twist). Turn faces with the R L U D F B buttons or keys (Shift or the prime button turns the other way); the letters float beside each face. Drag anywhere to look around. Solve it so every side is one colour, in as few moves as you can.');begin(start);
loop(dt=>{if(!anim&&queue.length)startAnim();if(anim){anim.t+=dt;const k=Math.min(1,anim.t/anim.dur);anim.pv.rotation[anim.ax]=anim.tgt*(1-Math.pow(1-k,3));if(k>=1){finish();if(scr&&!queue.length){scr=false;if(solved()){scr=true;scramble(2)}}}}
 if(st==='play'&&!scr)hud.textContent='Level '+level+'   ·   Moves '+moves+'   ·   Par '+Math.min(14,level)+'   ·   Score '+score;
 C.position.set(Math.cos(el)*Math.sin(az)*6,Math.sin(el)*6,Math.cos(el)*Math.cos(az)*6);C.lookAt(0,0,0);for(const k in tags)tags[k].quaternion.copy(C.quaternion)});
upd();
