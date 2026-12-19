S.background=new THREE.Color(0xa8e0ff);S.fog=new THREE.Fog(0xa8e0ff,30,90);lights(1);
function gy(x){const u=x+32.5;return -u*.18+3.2*Math.sin(u*.06)+1.6*Math.sin(u*.17+1)+.5*Math.sin(u*.6)+Math.max(0,Math.sin(u*.031))*6+5.8}
const ter=mkTerrain(gy,{top:0x6cc04a,body:0x8b5a2b,deco:()=>{const g=new THREE.Group();const h=new THREE.Mesh(new THREE.BoxGeometry(2,1.6,1.6),mat([0xff6b6b,0xffd166,0x4ecdc4][Math.floor(Math.random()*3)]));const r=new THREE.Mesh(new THREE.ConeGeometry(1.6,1,4),mat(0x8b3a2a));r.position.y=1.3;r.rotation.y=Math.PI/4;g.add(h,r);g.userData.dy=.8;return g}});
const cart=new THREE.Group();const box=new THREE.Mesh(new THREE.BoxGeometry(2.2,.5,1.2),mat(0xff9f1c));box.position.y=.65;const num=labelMesh('7',.5,.4,'#ffffff','#141a3a');num.position.set(0,.65,.61);cart.add(box,num);
const kid=new THREE.Group();const kb=new THREE.Mesh(new THREE.BoxGeometry(.4,.55,.35),mat(0x2f5bff));kb.position.y=1.15;const kh=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),mat(0xffd23f));kh.position.y=1.6;kid.add(kb,kh);cart.add(kid);
const wh=[];[[.8,.45],[.8,-.45],[-.8,.45],[-.8,-.45]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.15,14),mat(0x222222));w.rotation.x=Math.PI/2;w.position.set(x,.32,z);cart.add(w);wh.push(w)});S.add(cart);
const ph=HillPhys(gy,{g:14,acc:2.2,brake:9,max:30,rev:-12,drag:.05,air:1.6});
let st='menu',tuck=0,stam=1,stuck=0,best=0,flags=[],pts=0,flagN=0;
function mkFlag(x){const g=new THREE.Group();const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.4,6),mat(0xffffff));p.position.y=1.2;const f=new THREE.Mesh(new THREE.BoxGeometry(.9,.5,.04),mat(0x3dff8a));f.position.set(.45,2.1,0);g.add(p,f);g.position.set(x,gy(x),1.4);S.add(g);flags.push({g:g,x:x})}
function reset(){flags.forEach(f=>S.remove(f.g));flags=[];ter.clear();ph.reset(2);stam=1;stuck=0;best=0;pts=0;flagN=0;for(let i=1;i<6;i++)mkFlag(i*60)}
const ped=btnBar([['PUSH',()=>{},'#3dff8a'],['BRAKE',()=>{},'#ff5a5f'],['TUCK',()=>{},'#ffd23f']],'left:12px;right:12px;bottom:14px;justify-content:space-between');const hold={};['P','B','T'].forEach((n,i)=>{const b=ped.children[i];b.style.minHeight='60px';b.style.minWidth='76px';b.onpointerdown=e=>{e.stopPropagation();hold[n]=1};b.onpointerup=b.onpointerleave=b.onpointercancel=e=>{e.stopPropagation();hold[n]=0}});
function start(){reset();st='play';MIV.start()}
reset();show('Cart Climb','A soapbox cart has no engine: gravity is your fuel. Hold TUCK (down/S) on descents to cut air drag and build speed for the next hill. PUSH (right/D) gives a weak kick that tires you out, so save it for cresting tops. BRAKE (left/A) to survive rough dips. Roll back for 3 seconds and the race is over.');begin(start);
loop((dt,t)=>{let gas=0,brk=0;tuck=0;if(st==='play'){const push=keys.ArrowRight||keys.KeyD||hold.P;brk=keys.ArrowLeft||keys.KeyA||hold.B?1:0;tuck=keys.ArrowDown||keys.KeyS||hold.T?1:0;
  if(push&&stam>0){gas=1;stam=Math.max(0,stam-dt*.35)}else stam=Math.min(1,stam+dt*.06);ph.o.drag=tuck?.015:.09;ph.step(dt,gas,brk);
  if(ph.landed&&ph.landed.impact>13||ph.ground&&Math.abs(wrapA(ph.ang-Math.atan(slopeOf(gy,ph.x))))>1.3){st='over';shake=.4;beep(120,.5,'sawtooth',.1);end('The cart flipped')}
  if(ph.x>best)best=ph.x;if(ph.vx<.3&&ph.x<best-1)stuck+=dt;else if(ph.vx>.5)stuck=Math.max(0,stuck-dt*2);if(stuck>3&&st==='play')end('Rolled back down the hill');
  const f=flags.find(f=>!f.done&&ph.x>f.x);if(f){f.done=1;flagN++;pts+=100;stam=1;f.g.children[1].material.color.set(0xffd23f);say('Checkpoint! Energy refilled','#3dff8a',900);beep(880,.2,'triangle');mkFlag(flags[flags.length-1].x+60+flagN*4)}
  ter.update(ph.x);MIV.score(Math.floor(best)+pts);hud.textContent=Math.floor(best)+' m   ·   '+Math.round(Math.hypot(ph.vx,ph.vy)*3.6)+' km/h   ·   Push energy '+Math.round(stam*100)+'%'+(stuck>.5?'   ·   ROLLING BACK!':'')}
 cart.position.set(ph.x,ph.y,0);cart.rotation.z=ph.ang;kid.rotation.z=tuck?-.9:0;kid.position.y=tuck?-.3:0;wh.forEach(w=>w.rotation.y-=ph.vx*dt*3);
 C.position.set(ph.x+5,ph.y+4,15);C.lookAt(ph.x+5,ph.y+1,0)});
function end(why){if(st==='done')return;st='done';const sc=Math.floor(best)+pts;MIV.over(sc);show(sc+' points',why+' after '+Math.floor(best)+' m · tap to race again');begin(start)}
