S.background=new THREE.Color(0x1d2433);lights(1.05);
const keyL=new THREE.DirectionalLight(0xfff1dc,.55);keyL.position.set(-6,9,10);S.add(keyL);
const PAL=[0xff5a5f,0x2f9bff,0xffc83d,0x3ddc84,0xb46cff,0xff8a3d];const PN=['red','blue','yellow','green','purple','orange'];
const BW=9.2,BH=7.6;
const backM=new THREE.MeshStandardMaterial({color:0x8a5a35,roughness:.85});
const back=new THREE.Mesh(new THREE.BoxGeometry(BW+1.2,BH+1.2,.5),backM);back.position.set(0,0,-.35);S.add(back);
for(let i=0;i<9;i++){const g=new THREE.Mesh(new THREE.BoxGeometry(BW+1.2,.02,.02),new THREE.MeshStandardMaterial({color:0x6f4529}));g.position.set(0,-BH/2+i*BH/8+(Math.random()-.5)*.3,-.09);S.add(g)}
const frameM=new THREE.MeshStandardMaterial({color:0x2b2f3a,roughness:.5,metalness:.3});
[[0,BH/2+.75,BW+2,.3],[0,-BH/2-.75,BW+2,.3]].forEach(a=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a[2],a[3],.7),frameM);m.position.set(a[0],a[1],-.2);S.add(m)});
const steel=new THREE.MeshStandardMaterial({color:0xc9ced8,metalness:.85,roughness:.3});
function rrect(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function screwMesh(col){const g=new THREE.Group();const head=new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,.16,22),new THREE.MeshStandardMaterial({color:col,metalness:.35,roughness:.35}));head.rotation.x=Math.PI/2;g.add(head);
 const sm=new THREE.MeshStandardMaterial({color:0x1b1f2a,roughness:.6});[0,1].forEach(k=>{const s=new THREE.Mesh(new THREE.BoxGeometry(.3,.05,.03),sm);s.position.z=.085;s.rotation.z=k*Math.PI/2+Math.PI/4;g.add(s)});
 const sh=new THREE.Mesh(new THREE.CylinderGeometry(.07,.05,.5,10),steel);sh.rotation.x=Math.PI/2;sh.position.z=-.3;g.add(sh);g.userData.head=head;return g}
/* ---- trays: two colour boxes above, a buffer below ---- */
const boxG=new THREE.Group();S.add(boxG);const bufG=new THREE.Group();S.add(bufG);
const BUF=5,bufSlots=[];for(let i=0;i<BUF;i++){const p=new THREE.Vector3((i-2)*.9,-BH/2-1.6,.2);bufSlots.push(p);const h=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.1,20),new THREE.MeshStandardMaterial({color:0x10131b,roughness:.9}));h.rotation.x=Math.PI/2;h.position.copy(p).setZ(.05);bufG.add(h)}
const bufTray=new THREE.Mesh(new THREE.BoxGeometry(BUF*.9+.5,.95,.25),new THREE.MeshStandardMaterial({color:0x3a4152,roughness:.6}));bufTray.position.set(0,-BH/2-1.6,-.05);bufG.add(bufTray);
let plates=[],screws=[],boxes=[],queue=[],buf=[],flying=[],level=1,lives=3,score=0,st='menu',lvT=0,combo=0,falling=[];
const tmpV=new THREE.Vector3();
function mkBox(slot,col){const g=new THREE.Group();const base=new THREE.Mesh(new THREE.BoxGeometry(2.6,.95,.4),new THREE.MeshStandardMaterial({color:PAL[col],roughness:.45}));g.add(base);const holes=[];for(let i=0;i<3;i++){const h=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.1,20),new THREE.MeshStandardMaterial({color:0x10131b}));h.rotation.x=Math.PI/2;h.position.set((i-1)*.8,0,.2);g.add(h);holes.push(new THREE.Vector3((i-1)*.8,0,.3))}
 g.position.set(slot?2.1:-2.1,BH/2+1.75,0);g.userData={col:col,fill:0,holes:holes,slot:slot,done:false};boxG.add(g);g.scale.setScalar(.01);g.userData.grow=0;return g}
/* ---- geometry helpers for blocking and swinging ---- */
function plateHits(p,x,y,r){const c=Math.cos(-p.ang),s=Math.sin(-p.ang),dx=x-p.px,dy=y-p.py;const lx=dx*c-dy*s+p.pivot.x,ly=dx*s+dy*c+p.pivot.y;const qx=Math.max(-p.w/2,Math.min(p.w/2,lx)),qy=Math.max(-p.h/2,Math.min(p.h/2,ly));return Math.hypot(lx-qx,ly-qy)<r}
function worldOf(p,lx,ly){const c=Math.cos(p.ang),s=Math.sin(p.ang),ax=lx-p.pivot.x,ay=ly-p.pivot.y;return{x:p.px+ax*c-ay*s,y:p.py+ax*s+ay*c}}
function blocked(sc){const w=worldOf(sc.plate,sc.lx,sc.ly);for(const p of plates){if(p.gone||p.layer<=sc.plate.layer)continue;if(plateHits(p,w.x,w.y,.24))return true}return false}
/* ---- level generator with a solver so every level can be finished ---- */
function genLevel(n){const nPlates=Math.min(4+n,12),nCols=Math.min(2+Math.floor(n/2),6);for(let tries=0;tries<60;tries++){const P=[];let total=0;
  for(let i=0;i<nPlates;i++){const w=1.6+Math.random()*2.6,h=.9+Math.random()*1.6,ang=Math.random()<.3?(Math.random()-.5)*.8:0;const px=(Math.random()-.5)*(BW-w*.8),py=(Math.random()-.5)*(BH-h*.9);const ns=Math.random()<.55?2:Math.random()<.5?1:3;const ss=[];
   const cand=[[-w/2+.42,h/2-.4],[w/2-.42,h/2-.4],[-w/2+.42,-h/2+.4],[w/2-.42,-h/2+.4],[0,h/2-.4],[0,0]];cand.sort(()=>Math.random()-.5);for(let k=0;k<ns&&k<cand.length;k++)if(Math.abs(cand[k][0])<w/2&&Math.abs(cand[k][1])<h/2)ss.push(cand[k]);
   P.push({w,h,ang,px,py,ss,layer:i});total+=ss.length}
  const need=Math.ceil(total/3)*3;if(need!==total)continue;const cols=[];for(let i=0;i<total/3;i++)for(let k=0;k<3;k++)cols.push(i%nCols);cols.sort(()=>Math.random()-.5);
  const order=[];const seen=new Set();cols.forEach(c=>{});const q=[];for(let i=0;i<total/3;i++)q.push(i%nCols);q.sort(()=>Math.random()-.5);
  const lvl={P,cols,q};if(solvable(lvl))return lvl}return null}
function simPlates(lvl){return lvl.P.map(p=>({w:p.w,h:p.h,px:p.px,py:p.py,ang:p.ang,pivot:{x:0,y:0},layer:p.layer,gone:false,ss:p.ss.map(s=>({lx:s[0],ly:s[1],on:true}))}))}
function swingTo(p){const live=p.ss.filter(s=>s.on);if(live.length===0){p.gone=true;return}if(live.length===1){const s=live[0];const w=worldOf(p,s.lx,s.ly);p.pivot={x:s.lx,y:s.ly};p.px=w.x;p.py=w.y;p.ang=-Math.PI/2-Math.atan2(-s.ly,-s.lx);p.ang=Math.atan2(Math.sin(p.ang),Math.cos(p.ang))}}
function solvable(lvl){const SP=simPlates(lvl);let k=0;const flat=[];SP.forEach(p=>p.ss.forEach(s=>{s.col=lvl.cols[k++];s.p=p;flat.push(s)}));let nodes=0;
 function free(s){const w=worldOf(s.p,s.lx,s.ly);for(const p of SP){if(p.gone||p.layer<=s.p.layer)continue;if(plateHits(p,w.x,w.y,.24))return false}return true}
 function snap(){return SP.map(p=>[p.px,p.py,p.ang,p.pivot.x,p.pivot.y,p.gone])}
 function rest(sn){SP.forEach((p,i)=>{[p.px,p.py,p.ang]=sn[i];p.pivot={x:sn[i][3],y:sn[i][4]};p.gone=sn[i][5]})}
 function dfs(qi,box,bufA){if(++nodes>4000)return false;if(flat.every(s=>!s.on))return true;const cand=flat.filter(s=>s.on&&free(s));
  cand.sort((a,b)=>(b.col===box[0].c||b.col===box[1].c)-(a.col===box[0].c||a.col===box[1].c));
  for(const s of cand){let nb=box.map(b=>({c:b.c,f:b.f})),nq=qi,bb=bufA.slice();let bi=nb.findIndex(b=>b.c===s.col&&b.f<3);if(bi>=0)nb[bi].f++;else{if(bb.length>=BUF)continue;bb.push(s.col)}
   let changed=true;while(changed){changed=false;for(let j=0;j<2;j++){if(nb[j].f>=3){nb[j]={c:nq<lvl.q.length?lvl.q[nq]:-1,f:0};nq++;changed=true}}for(let j=0;j<2;j++){const ix=bb.indexOf(nb[j].c);if(ix>=0&&nb[j].f<3){bb.splice(ix,1);nb[j].f++;changed=true}}}
   const sn=snap();s.on=false;swingTo(s.p);if(dfs(nq,nb,bb))return true;s.on=true;rest(sn)}return false}
 const b0=[{c:lvl.q[0],f:0},{c:lvl.q[1]!=null?lvl.q[1]:-1,f:0}];return dfs(2,b0,[])}
function build(){plates.forEach(p=>S.remove(p.g));screws.forEach(s=>{if(s.g.parent)s.g.parent.remove(s.g)});boxes.forEach(b=>boxG.remove(b));buf.forEach(s=>S.remove(s.g));flying.forEach(f=>S.remove(f.s.g));falling.forEach(p=>S.remove(p.g));
 plates=[];screws=[];boxes=[];buf=[];flying=[];falling=[];let lvl=null;for(let i=0;i<8&&!lvl;i++)lvl=genLevel(level);if(!lvl){level=Math.max(1,level-1);lvl=genLevel(level)}
 let k=0;lvl.P.forEach((d,i)=>{const sh=rrect(d.w,d.h,.28);d.ss.forEach(s=>{const hp=new THREE.Path();hp.absarc(s[0],s[1],.17,0,Math.PI*2,true);sh.holes.push(hp)});const col=new THREE.Color().setHSL((i*.137+level*.05)%1,.55,.62);
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:true,bevelThickness:.04,bevelSize:.05,bevelSegments:3,curveSegments:16}),new THREE.MeshStandardMaterial({color:col,roughness:.28,metalness:.05,transparent:true,opacity:.93}));
  const g=new THREE.Group();g.add(m);m.position.z=-.08;g.position.set(d.px,d.py,.12+i*.24);g.rotation.z=d.ang;S.add(g);const p={g:g,w:d.w,h:d.h,px:d.px,py:d.py,ang:d.ang,tang:d.ang,pivot:{x:0,y:0},layer:i,gone:false,av:0,vy:0};plates.push(p);
  d.ss.forEach(s=>{const sg=screwMesh(PAL[lvl.cols[k]]);sg.position.set(s[0],s[1],.2);g.add(sg);screws.push({g:sg,plate:p,lx:s[0],ly:s[1],col:lvl.cols[k],on:true});k++})});
 queue=lvl.q.slice();boxes=[mkBox(0,queue.shift()),mkBox(1,queue.length?queue.shift():-1)];if(boxes[1].userData.col<0){boxG.remove(boxes[1]);boxes[1]=null}lvT=0;combo=0;say('Level '+level,'#ffd23f',900)}
function plateOf(sc){return sc.plate}
function fly(sc,target,parent,done){const from=new THREE.Vector3();sc.g.getWorldPosition(from);if(sc.g.parent)sc.g.parent.remove(sc.g);S.add(sc.g);sc.g.position.copy(from);flying.push({s:sc,from:from,to:target.clone(),t:0,parent:parent,done:done});beep(780,.05,'triangle',.06)}
function pickTarget(sc){for(const b of boxes){if(b&&!b.userData.done&&b.userData.col===sc.col&&b.userData.fill+(b.userData.pend||0)<3){const i=b.userData.fill+(b.userData.pend||0);b.userData.pend=(b.userData.pend||0)+1;const w=b.userData.holes[i].clone();return{box:b,local:w}}}return null}
function toBox(sc,t){fly(sc,t.box.localToWorld(t.local.clone()),t.box,()=>{t.box.userData.pend--;t.box.userData.fill++;const w=t.box.worldToLocal(sc.g.position.clone());S.remove(sc.g);t.box.add(sc.g);sc.g.position.copy(w);sc.g.rotation.set(0,0,0);if(t.box.userData.fill>=3)closeBox(t.box)})}
function closeBox(b){b.userData.done=true;score+=30*level;MIV.score(score);say('+'+30*level,'#3dff8a',500);beep(1046,.15,'triangle',.08);const wp=new THREE.Vector3();b.getWorldPosition(wp);MIV.fx(wp,PAL[b.userData.col],26,3.5);
 setTimeout(()=>{boxG.remove(b);const slot=b.userData.slot;const nc=queue.length?queue.shift():-1;const nb=nc>=0?mkBox(slot,nc):null;boxes[slot]=nb;if(nb)drainBuf()},380)}
function drainBuf(){for(let i=0;i<buf.length;i++){const sc=buf[i];const t=pickTarget(sc);if(t){buf.splice(i,1);i--;toBox(sc,t)}}layoutBuf()}
function layoutBuf(){buf.forEach((sc,i)=>{sc.slot=i;if(!flying.some(f=>f.s===sc))sc.g.position.copy(bufSlots[i]).setZ(.25)})}
function unscrew(sc){if(blocked(sc)){beep(180,.12,'sawtooth',.05);sc.shake=.3;return}sc.on=false;const p=sc.plate;const t=pickTarget(sc);
 if(t)toBox(sc,t);else{if(buf.length>=BUF){lives--;MIV.score(score);say(lives>0?'Buffer full! '+lives+' '+(lives>1?'lives':'life')+' left':'Out of space','#ff5a5f',1400);beep(140,.4,'sawtooth',.08);shake=.25;if(lives<=0){st='over';MIV.over(score);setTimeout(()=>{show(score+' points','Reached level '+level+' · tap to play again');begin(start)},1200)}else setTimeout(build,1300);return}
  buf.push(sc);const i=buf.length-1;fly(sc,bufSlots[i].clone().setZ(.25),null,()=>{})}
 const live=screws.filter(s=>s.plate===p&&s.on);if(live.length===1){const s=live[0];const w=worldOf(p,s.lx,s.ly);p.px=w.x;p.py=w.y;p.pivot={x:s.lx,y:s.ly};p.g.children.forEach(c=>{c.position.x-=s.lx;c.position.y-=s.ly});p.g.position.set(w.x,w.y,p.g.position.z);p.tang=-Math.PI/2-Math.atan2(-s.ly,-s.lx);p.tang=p.ang+Math.atan2(Math.sin(p.tang-p.ang),Math.cos(p.tang-p.ang))}
 if(live.length===0){p.gone=true;p.vy=0;p.av=(Math.random()-.5)*3;falling.push(p);plates.splice(plates.indexOf(p),1);score+=10*level;MIV.score(score);beep(330,.18,'triangle',.06)}}
addEventListener('pointerdown',()=>{if(st!=='play'||!ok())return;const list=screws.filter(s=>s.on).map(s=>s.g);const h=pick3(list);if(h){const sc=screws.find(s=>s.g===h.o);if(sc)unscrew(sc)}});
function start(){score=0;level=1;lives=3;st='play';MIV.start();build()}
show('Bolt Jam','Tap a screw to unscrew it. Screws fly into the colour box that matches them; if no box matches, they wait in the five-slot tray at the bottom. Screws under another plate are stuck until that plate moves. A plate held by one screw swings on it, and a plate with no screws drops away. Clear every plate to finish the level. Fill the tray and you lose a life. Every level is checked by a solver, so it can always be beaten.');begin(start);
loop((dt,t)=>{if(st==='play'){lvT+=dt;
  flying=flying.filter(f=>{f.t=Math.min(1,f.t+dt*2.6);const e=f.t<.5?2*f.t*f.t:1-Math.pow(-2*f.t+2,2)/2;f.s.g.position.lerpVectors(f.from,f.to,e);f.s.g.position.z+=Math.sin(f.t*Math.PI)*1.6;f.s.g.rotation.z+=dt*22;if(f.t>=1){f.done&&f.done();if(!f.parent)layoutBuf();return false}return true});
  plates.forEach(p=>{if(Math.abs(p.tang-p.ang)>.001){p.av+=(p.tang-p.ang)*dt*28;p.av*=Math.pow(.05,dt);p.ang+=p.av*dt;p.g.rotation.z=p.ang}});
  falling=falling.filter(p=>{p.vy-=18*dt;p.g.position.y+=p.vy*dt;p.g.position.z+=dt*2;p.g.rotation.z+=p.av*dt;if(p.g.position.y<-14){S.remove(p.g);return false}return true});
  screws.forEach(s=>{if(s.on){s.g.rotation.z=(s.shake>0?Math.sin(t*60)*.3*s.shake:0);if(s.shake>0)s.shake-=dt;const b=blocked(s);s.g.userData.head.material.emissive.setHex(b?0x000000:0x222222);s.g.children[0].scale.setScalar(b?.92:1)}});
  boxes.forEach(b=>{if(b&&b.scale.x<1)b.scale.setScalar(Math.min(1,b.scale.x+dt*5))});
  if(!screws.some(s=>s.on)&&!flying.length&&!falling.length&&!buf.length&&st==='play'){st='won';const bonus=Math.max(0,Math.round(200-lvT*4))*level;score+=100*level+bonus;MIV.score(score);say('Level clear! +'+(100*level+bonus),'#3dff8a',1300);beep(1318,.3,'triangle',.08);MIV.fx(new THREE.Vector3(0,0,2),PAL,50,5);setTimeout(()=>{level++;st='play';build()},1500)}
  hud.textContent='Level '+level+'   ·   Score '+score+'   ·   Lives '+'♥'.repeat(Math.max(0,lives))+'   ·   Tray '+buf.length+'/'+BUF}
 const fy=Math.tan(Math.PI/6),dist=Math.max(7.2/fy,6.3/(fy*C.aspect));C.position.set(Math.sin(t*.25)*.35,-.6,dist);C.lookAt(0,.1,0)});
