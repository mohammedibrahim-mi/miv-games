S.background=new THREE.Color(0x3a2416);lights(1.1);
const B=4.4,PR=.32;
const frame=new THREE.Mesh(new THREE.BoxGeometry(2*B+1.2,.5,2*B+1.2),mat(0x3b2416));frame.position.y=-.3;S.add(frame);
const board=new THREE.Mesh(new THREE.BoxGeometry(2*B,.2,2*B),mat(0xf0cf95,{roughness:.25}));board.position.y=-.1;S.add(board);
[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(PR,PR,.22,20),new THREE.MeshBasicMaterial({color:0x111111}));p.position.set(a*(B-.35),.01,b*(B-.35));S.add(p)});
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.3,.025,6,48),mat(0x8a2a2a));ring.rotation.x=Math.PI/2;ring.position.y=.01;S.add(ring);
const BL=B-1.1;[1,-1].forEach(s=>{const l=new THREE.Mesh(new THREE.BoxGeometry(2*B-2.6,.01,.05),mat(0x141a3a));l.position.set(0,.01,s*BL);S.add(l);const l2=l.clone();l2.rotation.y=Math.PI/2;l2.position.set(s*BL,.01,0);S.add(l2)});
const CR=.2,SR=.27;let qShot=0,pcs=[],st='menu',striker=null,phase='place',shots=0,pts=0,aiming=false,moving=false,pocketedThis=0,queenPending=false;
function coin(c,x,z,r){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.09,24),mat(c,{roughness:.3}));m.position.set(x,.05,z);S.add(m);return{m:m,x:x,z:z,vx:0,vz:0,r:r,c:c,in:false}}
function rack(){pcs.forEach(p=>S.remove(p.m));pcs=[];pcs.push(Object.assign(coin(0xe0204a,0,0,CR),{q:true}));for(let i=0;i<6;i++){const a=i/6*Math.PI*2;pcs.push(Object.assign(coin(i%2?0x26283a:0xfaf3e0,Math.cos(a)*.42,Math.sin(a)*.42,CR),{w:i%2===0}))}
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2+.26;pcs.push(Object.assign(coin(i%2?0xfaf3e0:0x26283a,Math.cos(a)*.83,Math.sin(a)*.83,CR),{w:i%2===1}))}
 striker=Object.assign(coin(0x2f9bff,0,BL,SR),{s:true});pcs.push(striker)}
const aimL=new THREE.Mesh(new THREE.BoxGeometry(.05,.02,1),new THREE.MeshBasicMaterial({color:0xff3b30}));aimL.visible=false;S.add(aimL);
function hudT(){hud.textContent='Points '+pts+'   ·   Strikes left '+(15-shots)+(queenPending?'   ·   cover the queen!':'')}
function resetStriker(){striker.in=false;striker.m.visible=true;striker.x=0;striker.z=BL;striker.vx=striker.vz=0;phase='place';pocketedThis=0}
function start(){rack();shots=0;pts=0;queenPending=false;resetStriker();st='play';hudT();MIV.start()}
let downAt=null;
addEventListener('pointerdown',()=>{if(st!=='play'||moving||!ok())return;const g=groundPt(.05);if(!g)return;if(Math.hypot(g.x-striker.x,g.z-striker.z)<.6){aiming=true;downAt=g}else{phase='place'}});
addEventListener('pointermove',()=>{if(st!=='play'||moving)return;const g=groundPt(.05);if(!g)return;if(aiming){const d=new THREE.Vector3(striker.x-g.x,0,striker.z-g.z);const L=Math.min(3,d.length());aimL.visible=L>.15;aimL.scale.z=L*1.6;d.normalize();aimL.position.set(striker.x+d.x*L*.8,.12,striker.z+d.z*L*.8);aimL.lookAt(striker.x+d.x*3,.12,striker.z+d.z*3)}else if(P.down&&phase==='place'){striker.x=Math.max(-BL+.4,Math.min(BL-.4,g.x));if(!pcs.some(p=>p!==striker&&!p.in&&Math.hypot(p.x-striker.x,p.z-striker.z)<p.r+SR))striker.m.position.x=striker.x}});
addEventListener('pointerup',()=>{if(!aiming)return;aiming=false;aimL.visible=false;const g=groundPt(.05);if(!g)return;const d=new THREE.Vector3(striker.x-g.x,0,striker.z-g.z);const L=Math.min(3,d.length());if(L<.2)return;d.normalize();striker.vx=d.x*L*7.5;striker.vz=d.z*L*7.5;moving=true;shots++;beep(260,.08,'square',.08);hudT()});
rack();show('Carrom Flick','Drag the blue striker along your baseline to position it. Then press on the striker and pull back to aim; release to flick. White coins 20, black 10, the red queen 50 if you pocket another coin on the next strike. 15 strikes.');begin(start);
function step(h){for(const p of pcs){if(p.in)continue;p.x+=p.vx*h;p.z+=p.vz*h;const sp=Math.hypot(p.vx,p.vz);if(sp>0){const dec=Math.max(0,sp-2.2*h)/sp;p.vx*=dec;p.vz*=dec}
  const lim=B-p.r;if(Math.abs(p.x)>lim){p.x=Math.sign(p.x)*lim;p.vx*=-.75;if(sp>1)beep(180,.02,'sine',.03)}if(Math.abs(p.z)>lim){p.z=Math.sign(p.z)*lim;p.vz*=-.75;if(sp>1)beep(180,.02,'sine',.03)}
  for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])if(Math.hypot(p.x-a*(B-.35),p.z-b*(B-.35))<PR){p.in=true;p.m.visible=false;if(p.s){pts=Math.max(0,pts-10);say('Striker in! -10','#ff5a5f',800)}else if(p.q){queenPending=true;qShot=shots;say('Queen pocketed: now cover it!','#ffd23f',1200);pocketedThis++}else{const v=p.w?20:10;pts+=v;pocketedThis++;say('+'+v,'#3dff8a',600);if(queenPending){queenPending=false;pts+=50;say('Queen covered! +50','#ffd23f',1000)}}beep(660,.12,'triangle');hudT();MIV.score(pts)}}
 for(let i=0;i<pcs.length;i++)for(let k=i+1;k<pcs.length;k++){const a=pcs[i],b=pcs[k];if(a.in||b.in)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),m=a.r+b.r;if(d>0&&d<m){const nx=dx/d,nz=dz/d,ov=(m-d)/2;a.x-=nx*ov;a.z-=nz*ov;b.x+=nx*ov;b.z+=nz*ov;const ma=a.s?1.6:1,mb=b.s?1.6:1;const rv=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(rv<0){const j=-(1.9)*rv/(1/ma+1/mb);a.vx-=j/ma*nx;a.vz-=j/ma*nz;b.vx+=j/mb*nx;b.vz+=j/mb*nz;if(-rv>1)beep(900,.015,'square',.03)}}}}
loop(dt=>{if(moving){for(let s=0;s<6;s++)step(dt/6);if(pcs.every(p=>p.in||Math.hypot(p.vx,p.vz)<.03)){moving=false;pcs.forEach(p=>{p.vx=p.vz=0});
  if(queenPending&&shots>qShot&&pocketedThis===0){const q=pcs.find(p=>p.q);q.in=false;q.x=0;q.z=0;q.m.visible=true;queenPending=false;say('Queen not covered: back to the centre','#ff5a5f',1200)}
  const left=pcs.filter(p=>!p.s&&!p.q&&!p.in).length;if(shots>=15||left===0){st='over';if(left===0)pts+=100;MIV.over(pts);show(pts+' points',(left===0?'Board cleared! +100 · ':'')+'tap to play again');begin(start)}resetStriker();hudT()}}
 pcs.forEach(p=>{if(!p.in)p.m.position.set(p.x,.05,p.z)});
 const asp=C.aspect,d=asp<1?12.5/asp:10.5;C.position.set(0,d,d*.42);C.lookAt(0,0,.3)});