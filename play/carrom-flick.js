S.background=new THREE.Color(0x3a2416);lights(1.1);
/* ---------- board ---------- */
const B=4.4,PR=.32,PK=B-.35;
const frame=new THREE.Mesh(new THREE.BoxGeometry(2*B+1.2,.5,2*B+1.2),mat(0x3b2416));frame.position.y=-.3;S.add(frame);
const board=new THREE.Mesh(new THREE.BoxGeometry(2*B,.2,2*B),mat(0xe2b06a,{roughness:.35}));board.position.y=-.1;S.add(board);
const POCKETS=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[a*PK,b*PK]);
POCKETS.forEach(([x,z])=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(PR,PR,.22,20),new THREE.MeshBasicMaterial({color:0x111111}));p.position.set(x,.01,z);S.add(p)});
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.3,.025,6,48),mat(0x8a2a2a));ring.rotation.x=Math.PI/2;ring.position.y=.01;S.add(ring);
const BL=B-1.1,SLIM=B-1.45;
[1,-1].forEach(s=>{const l=new THREE.Mesh(new THREE.BoxGeometry(2*B-2.6,.01,.05),mat(0x141a3a));l.position.set(0,.01,s*BL);S.add(l);const l2=l.clone();l2.rotation.y=Math.PI/2;l2.position.set(s*BL,.01,0);S.add(l2);
 [1,-1].forEach(e=>{const c=new THREE.Mesh(new THREE.TorusGeometry(.2,.02,6,24),mat(0x8a2a2a));c.rotation.x=Math.PI/2;c.position.set(e*(SLIM+.18),.01,s*BL);S.add(c);const c2=c.clone();c2.position.set(s*BL,.01,e*(SLIM+.18));S.add(c2)})});

/* ---------- pieces ---------- */
const CR=.2,SR=.27,WHITE=0xfdf8ee,BLACK=0x26283a,MAXL=2.6,PWR=8.6,FRIC=2.2;
let pcs=[],striker=null,queen=null,st='menu';
const RG={};
function coin(c,x,z,r){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.09,28),mat(c,{roughness:.3,flatShading:false}));m.position.set(x,.05,z);const k=c+'_'+r;if(!RG[k])RG[k]=[new THREE.RingGeometry(r*.58,r*.7,28),new THREE.MeshBasicMaterial({color:c===WHITE?0x8a6a3a:c===BLACK?0x6a7090:0xffffff,transparent:true,opacity:.75})];const rg=new THREE.Mesh(RG[k][0],RG[k][1]);rg.rotation.x=-Math.PI/2;rg.position.y=.047;m.add(rg);S.add(m);return{m:m,x:x,z:z,vx:0,vz:0,r:r,c:c,in:false}}
function rack(){pcs.forEach(p=>S.remove(p.m));pcs=[];queen=Object.assign(coin(0xe0204a,0,0,CR),{q:true});pcs.push(queen);
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;pcs.push(Object.assign(coin(i%2?BLACK:WHITE,Math.cos(a)*.42,Math.sin(a)*.42,CR),{w:i%2===0}))}
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2+.26;pcs.push(Object.assign(coin(i%2?WHITE:BLACK,Math.cos(a)*.83,Math.sin(a)*.83,CR),{w:i%2===1}))}
 striker=Object.assign(coin(0x2f9bff,0,BL,SR),{s:true});pcs.push(striker);
 const halo=new THREE.Mesh(new THREE.RingGeometry(SR*1.12,SR*1.35,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8}));halo.rotation.x=-Math.PI/2;halo.position.y=-.03;striker.m.add(halo);striker.halo=halo}
const side=p=>p.q?'q':(p.w?'w':'b');
const left=sd=>pcs.filter(p=>!p.s&&!p.q&&!p.in&&side(p)===sd).length;

/* ---------- aim visuals ---------- */
function bar(col,w,op){const m=new THREE.Mesh(new THREE.BoxGeometry(w,.02,1),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op}));m.visible=false;S.add(m);return m}
function setBar(m,x1,z1,x2,z2){const L=Math.hypot(x2-x1,z2-z1);if(L<.01){m.visible=false;return}m.visible=true;m.scale.z=L;m.position.set((x1+x2)/2,.12,(z1+z2)/2);m.lookAt(x2,.12,z2)}
const pullBar=bar(0xffffff,.04,.55),guide=bar(0xffffff,.035,.7),coinGuide=bar(0xffd23f,.035,.85),powArrow=bar(0xff3b30,.07,.95);
const ghost=new THREE.Mesh(new THREE.RingGeometry(SR*.85,SR,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,side:THREE.DoubleSide}));ghost.rotation.x=-Math.PI/2;ghost.visible=false;S.add(ghost);
function hideAim(){[pullBar,guide,coinGuide,powArrow,ghost].forEach(m=>m.visible=false)}
/* first thing the striker would touch going from (x,z) in unit direction (dx,dz) */
function cast(x,z,dx,dz){let best=30,hit=null;for(const p of pcs){if(p.in||p.s)continue;const Rr=p.r+SR,fx=p.x-x,fz=p.z-z,b=fx*dx+fz*dz;if(b<=0)continue;const disc=b*b-(fx*fx+fz*fz-Rr*Rr);if(disc<0)continue;const t=b-Math.sqrt(disc);if(t>0&&t<best){best=t;hit=p}}
 const lim=B-SR,walls=[[dx,lim-x],[-dx,lim+x],[dz,lim-z],[-dz,lim+z]];for(const [v,dist] of walls)if(v>1e-6){const t=dist/v;if(t<best){best=t;hit=null}}return{t:best,hit:hit}}
function drawAim(dx,dz,L,fx,fz){const x=striker.x,z=striker.z;if(fx!==undefined)setBar(pullBar,x,z,fx,fz);else pullBar.visible=false;
 const c=cast(x,z,dx,dz),gx=x+dx*c.t,gz=z+dz*c.t;setBar(guide,x,z,gx,gz);ghost.visible=true;ghost.position.set(gx,.11,gz);
 if(c.hit){const ux=c.hit.x-gx,uz=c.hit.z-gz,ul=Math.hypot(ux,uz)||1;setBar(coinGuide,c.hit.x,c.hit.z,c.hit.x+ux/ul*1.4,c.hit.z+uz/ul*1.4)}else coinGuide.visible=false;
 const k=L/MAXL;setBar(powArrow,x,z,x+dx*(SR+.2+k*1.3),z+dz*(SR+.2+k*1.3));powArrow.material.color.setHSL(.33-.33*k,1,.5)}

/* ---------- turn state ---------- */
let turn='w',moving=false,shotLog=[],queenPend=null,queenBy=null,pts=0,moveT=0,ai=null,gest=null,turnNo=0;
function hudT(){const tw=turn==='w';hud.textContent='You (white) '+(9-left('w'))+'/9   ·   CPU (black) '+(9-left('b'))+'/9   ·   '+(st!=='play'?'':moving?'…':tw?'Your turn':'CPU turn')+(queenPend?'   ·   '+(queenPend==='w'?'cover the queen!':'CPU must cover the queen'):'')+(queenBy?'   ·   queen: '+(queenBy==='w'?'you':'CPU'):'')}
function overlaps(x,z){return pcs.some(p=>p!==striker&&!p.in&&Math.hypot(p.x-x,p.z-z)<p.r+SR+.01)}
function validStriker(){return !overlaps(striker.x,striker.z)}
function tint(){const ok=validStriker();striker.halo.material.color.set(!ok?0xff3b30:turn==='w'?0x3dff8a:0xffd23f)}
function placeStriker(){striker.in=false;striker.m.visible=true;striker.vx=striker.vz=0;striker.z=turn==='w'?BL:-BL;let x=0;for(let i=0;i<60;i++){const c=(i%2?1:-1)*Math.ceil(i/2)*.1;if(Math.abs(c)<=SLIM&&!overlaps(c,striker.z)){x=c;break}}striker.x=x;striker.m.position.set(striker.x,.05,striker.z);tint()}
function setStrikerX(x){striker.x=Math.max(-SLIM,Math.min(SLIM,x));striker.m.position.set(striker.x,.05,striker.z);tint()}
function respot(p){p.in=false;p.m.visible=true;p.vx=p.vz=0;for(let r=0;r<3;r+=.1)for(let a=0;a<6.28;a+=.35){const x=Math.cos(a)*r,z=Math.sin(a)*r;if(!pcs.some(o=>o!==p&&!o.in&&!o.s&&Math.hypot(o.x-x,o.z-z)<o.r+p.r+.01)){p.x=x;p.z=z;p.m.position.set(x,.05,z);return}if(r===0)break}}
function shoot(dx,dz,L){const sp=Math.min(L,MAXL)*PWR;striker.vx=dx*sp;striker.vz=dz*sp;moving=true;moveT=0;shotLog=[];hideAim();beep(260,.08,'square',.08);hudT()}
function score(){let p=10*(9-left('w'))+(queenBy==='w'?50:0);if(p!==pts){pts=p;MIV.score(pts)}}
function nextTurn(keep){if(!keep)turn=turn==='w'?'b':'w';turnNo++;placeStriker();hudT();if(turn==='b'){ai={t:0,ph:'think'};}else{ai=null;if(!keep)say('Your turn','#3dff8a',700)}}

function start(){rack();turn='w';queenPend=queenBy=null;pts=0;shotLog=[];moving=false;ai=null;gest=null;turnNo=0;hideAim();placeStriker();st='play';hudT();MIV.start();MIV.score(0);say('Drag striker sideways · pull back to shoot','#ffffff',2200)}

function resolve(){const me=turn,op=me==='w'?'b':'w',who=me==='w'?'You':'CPU';
 const foul=shotLog.some(p=>p.s),ownIn=shotLog.filter(p=>!p.s&&!p.q&&side(p)===me),oppIn=shotLog.filter(p=>!p.s&&!p.q&&side(p)===op),qIn=shotLog.some(p=>p.q);let keep=false;
 if(foul){ownIn.forEach(respot);const mine=pcs.filter(p=>p.in&&!p.s&&!p.q&&side(p)===me);if(mine.length)respot(mine[0]);if(qIn||queenPend===me){respot(queen);queenPend=null}
  say('Foul! Striker pocketed'+(mine.length?' – a coin returns':''),'#ff5a5f',1400)}
 else{if(queenPend===me){if(ownIn.length){queenBy=me;queenPend=null;say(who+' covered the queen!','#ffd23f',1300)}else{respot(queen);queenPend=null;say('Queen not covered – back to centre','#ff5a5f',1300)}}
  if(qIn){if(ownIn.length){queenBy=me;say(who+' pocketed & covered the queen!','#ffd23f',1300)}else{queenPend=me;say(me==='w'?'Queen! Pocket a white next to cover it':'CPU pocketed the queen','#ffd23f',1400)}}
  keep=ownIn.length>0||qIn;if(oppIn.length&&!ownIn.length&&!qIn)say(me==='w'?'That was a CPU coin':'CPU sank your coin!',me==='w'?'#ff5a5f':'#3dff8a',1000)}
 /* the queen must be covered before a side's last coin goes down */
 ['w','b'].forEach(sd=>{if(left(sd)===0&&!queenBy){const p=pcs.filter(c=>c.in&&!c.s&&!c.q&&side(c)===sd);if(p.length){respot(p[p.length-1]);say('Cover the queen before your last coin!','#ff5a5f',1400)}if(sd===me)keep=false}});
 score();
 const wW=left('w')===0,wB=left('b')===0;
 if(wW||wB){const won=wW&&(!wB||me==='w');st='over';if(won)pts+=100+10*left('b');MIV.score(pts);MIV.over(pts);hudT();
  show(won?'You win! '+pts+' pts':'CPU wins',(won?'Board cleared'+(queenBy==='w'?' with the queen':'')+' · ':'You pocketed '+(9-left('w'))+'/9 · ')+'tap to play again');begin(start);return}
 nextTurn(keep)}

/* ---------- player input ---------- */
function myTurn(){return st==='play'&&turn==='w'&&!moving&&!ai}
addEventListener('pointerdown',()=>{if(!myTurn()||!ok())return;const g=groundPt(.05);if(!g)return;
 if(Math.hypot(g.x-striker.x,g.z-striker.z)<.75)gest={m:'pending',sx:P.sx,sy:P.sy,off:striker.x-g.x};
 else if(Math.abs(g.x)<B&&Math.abs(g.z)<B){gest={m:'slide',off:0};setStrikerX(g.x)}});
addEventListener('pointermove',()=>{if(!gest||!myTurn())return;const g=groundPt(.05);if(!g)return;
 if(gest.m==='pending'){const dx=P.sx-gest.sx,dy=P.sy-gest.sy;if(Math.hypot(dx,dy)<10)return;gest.m=(dy>6&&dy>Math.abs(dx)*.5)?'aim':'slide'}
 if(gest.m==='slide'){setStrikerX(g.x+gest.off);return}
 const dx=striker.x-g.x,dz=striker.z-g.z,L=Math.hypot(dx,dz);if(L<.25){hideAim();return}drawAim(dx/L,dz/L,Math.min(L,MAXL),g.x,g.z)});
addEventListener('pointerup',()=>{const g0=gest;gest=null;if(!g0||g0.m!=='aim'||!myTurn())return;hideAim();const g=groundPt(.05);if(!g)return;
 const dx=striker.x-g.x,dz=striker.z-g.z,L=Math.hypot(dx,dz);if(L<.3)return;
 if(!validStriker()){say('Move the striker off the coin first','#ff5a5f',1100);return}shoot(dx/L,dz/L,L)});
addEventListener('pointercancel',()=>{gest=null;hideAim()});

/* ---------- computer opponent ---------- */
function segD(px,pz,ax,az,bx,bz){const vx=bx-ax,vz=bz-az,l2=vx*vx+vz*vz||1;let t=((px-ax)*vx+(pz-az)*vz)/l2;t=Math.max(0,Math.min(1,t));return Math.hypot(px-ax-vx*t,pz-az-vz*t)}
function plan(){const sz=-BL,targets=pcs.filter(p=>!p.in&&!p.s&&(side(p)==='b'||(p.q&&queenPend!=='b'&&left('b')<9)));let best=null;
 for(const c of targets)for(const [px,pz] of POCKETS){const dcx=px-c.x,dcz=pz-c.z,dcp=Math.hypot(dcx,dcz),ux=dcx/dcp,uz=dcz/dcp,gx=c.x-ux*(CR+SR),gz=c.z-uz*(CR+SR);
  if(pcs.some(o=>o!==c&&!o.in&&!o.s&&segD(o.x,o.z,c.x,c.z,px,pz)<CR*2))continue;
  for(let i=0;i<=30;i++){const x=-SLIM+i/30*2*SLIM;if(overlaps(x,sz))continue;const vx=gx-x,vz=gz-sz,vl=Math.hypot(vx,vz);if(vz<.15)continue;const cs=(vx*ux+vz*uz)/vl;if(cs<.35)continue;
   if(pcs.some(o=>o!==c&&!o.in&&!o.s&&segD(o.x,o.z,x,sz,gx,gz)<o.r+SR))continue;
   const sc=cs*3-vl*.12-dcp*.18+(c.q?.6:0);if(!best||sc>best.sc){const vc=Math.sqrt(2*FRIC*(dcp+.6))*1.15,vs=vc/(1.17*cs),v0=Math.sqrt(vs*vs+2*FRIC*vl);best={sc:sc,x:x,dx:vx/vl,dz:vz/vl,L:Math.min(MAXL,v0/PWR)}}}}
 if(!best){/* no clean cut: break into the pack */const t=targets.length?targets[Math.floor(Math.random()*targets.length)]:{x:0,z:0};let x=0;for(let i=0;i<40;i++){x=(Math.random()*2-1)*SLIM;if(!overlaps(x,sz))break}const vx=t.x-x,vz=t.z-sz,vl=Math.hypot(vx,vz)||1;best={x:x,dx:vx/vl,dz:vz/vl,L:MAXL*.8}}
 const err=(Math.random()-.5)*.07,ca=Math.cos(err),sa=Math.sin(err);best={x:best.x,dx:best.dx*ca-best.dz*sa,dz:best.dx*sa+best.dz*ca,L:Math.min(MAXL,best.L*(.95+Math.random()*.12))};return best}
function aiTick(dt){ai.t+=dt;
 if(ai.ph==='think'&&ai.t>.7){ai.p=plan();ai.x0=striker.x;ai.ph='slide';ai.t=0}
 else if(ai.ph==='slide'){const k=Math.min(1,ai.t/.7),e=k*k*(3-2*k);setStrikerX(ai.x0+(ai.p.x-ai.x0)*e);if(k>=1){ai.ph='aim';ai.t=0}}
 else if(ai.ph==='aim'){const k=Math.min(1,ai.t/.8);drawAim(ai.p.dx,ai.p.dz,ai.p.L*k);if(ai.t>1){const p=ai.p;ai=null;if(!validStriker())placeStriker();shoot(p.dx,p.dz,p.L)}}}

rack();placeStriker();show('Carrom Flick','You play WHITE against the computer (BLACK). Drag the striker left/right along your baseline, then press on it and pull back to aim – release to strike. Pocket your own coin to shoot again. Pocket the red queen and cover it with one of yours on the same or next shot. Sinking the striker is a foul. First to clear all 9 coins wins.');begin(start);

/* ---------- physics ---------- */
function step(h){for(const p of pcs){if(p.in)continue;p.x+=p.vx*h;p.z+=p.vz*h;const sp=Math.hypot(p.vx,p.vz);if(sp>0){const dec=Math.max(0,sp-FRIC*h)/sp;p.vx*=dec;p.vz*=dec}
  const lim=B-p.r;if(Math.abs(p.x)>lim){p.x=Math.sign(p.x)*lim;p.vx*=-.75;if(sp>1)beep(180,.02,'sine',.03)}if(Math.abs(p.z)>lim){p.z=Math.sign(p.z)*lim;p.vz*=-.75;if(sp>1)beep(180,.02,'sine',.03)}
  for(const [px,pz] of POCKETS)if(Math.hypot(p.x-px,p.z-pz)<PR){p.in=true;p.m.visible=false;p.vx=p.vz=0;shotLog.push(p);beep(p.s?140:660,.12,'triangle');
   if(!p.s&&!p.q){say(side(p)==='w'?'White in!':'Black in!',side(p)==='w'?'#3dff8a':'#ffb03a',600)}hudT();break}}
 for(let i=0;i<pcs.length;i++)for(let k=i+1;k<pcs.length;k++){const a=pcs[i],b=pcs[k];if(a.in||b.in)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),m=a.r+b.r;if(d>0&&d<m){const nx=dx/d,nz=dz/d,ov=(m-d)/2;a.x-=nx*ov;a.z-=nz*ov;b.x+=nx*ov;b.z+=nz*ov;const ma=a.s?1.6:1,mb=b.s?1.6:1;const rv=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(rv<0){const j=-(1.9)*rv/(1/ma+1/mb);a.vx-=j/ma*nx;a.vz-=j/ma*nz;b.vx+=j/mb*nx;b.vz+=j/mb*nz;if(-rv>1)beep(900,.015,'square',.03)}}}}

addEventListener('keydown',e=>{if(!myTurn()||gest)return;if(e.code==='ArrowLeft'||e.code==='KeyA')setStrikerX(striker.x-.12);if(e.code==='ArrowRight'||e.code==='KeyD')setStrikerX(striker.x+.12)});
loop(dt=>{
 if(st==='play'){if(moving){moveT+=dt;for(let s=0;s<8;s++)step(dt/8);if(moveT>15||pcs.every(p=>p.in||Math.hypot(p.vx,p.vz)<.03)){moving=false;pcs.forEach(p=>{p.vx=p.vz=0});resolve()}}
  else if(ai)aiTick(dt)}
 pcs.forEach(p=>{if(!p.in)p.m.position.set(p.x,.05,p.z)});
 if(striker&&striker.halo){striker.halo.visible=st==='play'&&!moving;striker.halo.material.opacity=.55+.35*Math.sin(performance.now()/180)}
 const asp=C.aspect,d=asp<1?12.5/asp:10.5;C.position.set(0,d,d*.42);C.lookAt(0,0,.3)});
