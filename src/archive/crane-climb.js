S.background=new THREE.Color(0xffe2b8);S.fog=new THREE.Fog(0xffe2b8,30,90);lights(1);
function gy(x){const a=1+Math.max(0,x)*.004;return a*(2.2*Math.sin(x*.07)+1.1*Math.sin(x*.21+1.5)+.3*Math.sin(x*.8))}
const ter=mkTerrain(gy,{top:0xc9a25a,body:0x8a6236,deco:()=>{const g=new THREE.Group();const c=new THREE.Mesh(new THREE.ConeGeometry(.5,1.2,8),mat(0xff7a1a));g.add(c);g.userData.dy=.6;return g}});
const tr=new THREE.Group();const cab=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.2,1.5),mat(0xffd23f));cab.position.set(1.3,1.3,0);const bed=new THREE.Mesh(new THREE.BoxGeometry(3.6,.5,1.6),mat(0x444a55));bed.position.set(0,.75,0);
const mast=new THREE.Mesh(new THREE.BoxGeometry(.3,2.6,.3),mat(0xffb020));mast.position.set(-1,2.3,0);const boom=new THREE.Mesh(new THREE.BoxGeometry(3.4,.25,.25),mat(0xffb020));boom.position.set(.5,3.55,0);tr.add(cab,bed,mast,boom);
const wh=[];[[1.2,.75],[1.2,-.75],[-1.2,.75],[-1.2,-.75]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.3,12),mat(0x1a1a1a));w.rotation.x=Math.PI/2;w.position.set(x,.45,z);tr.add(w);wh.push(w)});S.add(tr);
const hookP=new THREE.Object3D();hookP.position.set(2.1,3.5,0);tr.add(hookP);const rope=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1,6),mat(0x222222));S.add(rope);
const beamG=new THREE.Group();const beamM=new THREE.Mesh(new THREE.BoxGeometry(2.4,.3,.4),mat(0xd03a2a));beamG.add(beamM);S.add(beamG);
const ph=HillPhys(gy,{acc:7,brake:11,max:11,rev:-4,air:1.6});
let st='menu',th=0,om=0,len=2.2,pvx=0,dels=0,pts=0,sites=[],load=1,hits=0;
function mkSite(x){const g=new THREE.Group();const pad=new THREE.Mesh(new THREE.BoxGeometry(4,.15,2),mat(0x3dff8a));const lb=labelMesh('DROP',1.6,.5,'#141a3a','#ffffff');lb.position.set(0,1.6,1.1);const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.6,6),mat(0xffffff));p.position.set(0,.8,1.1);g.add(pad,lb,p);g.position.set(x,gy(x)+.05,2.2);S.add(g);sites.push({g:g,x:x})}
function reset(){sites.forEach(s=>S.remove(s.g));sites=[];ter.clear();ph.reset(2);th=0;om=0;pvx=0;dels=0;pts=0;load=1;hits=0;mkSite(80);beamM.scale.set(1,1,1)}
const ped=mkPedals();
function start(){reset();st='play';MIV.start()}
reset();show('Crane Climb','Deliver steel beams hanging from your crane truck. The beam swings like a pendulum: hard throttle or braking makes it sway, and big swings tip the truck or smash the beam into hills. Drive with right/left (or the pedals) and stop gently on each green DROP pad to deliver. Every beam gets heavier and longer.');begin(start);
function end(why){if(st!=='play')return;st='over';shake=.4;beep(110,.5,'sawtooth',.1);const sc=pts+Math.floor(ph.x);MIV.over(sc);show(sc+' points',why+' · '+dels+' beams delivered · tap to try again');begin(start)}
loop((dt,t)=>{let gas=0,brk=0;if(st==='play'){gas=keys.ArrowRight||keys.KeyD||ped.G?1:0;brk=keys.ArrowLeft||keys.KeyA||ped.B?1:0}
 if(st==='play'){ph.step(dt,gas,brk);const ax=(ph.vx-pvx)/Math.max(dt,1e-3);pvx=ph.vx;
  const g=14,L=len;om+=(-(g/L)*Math.sin(th)-(ax/L)*Math.cos(th)*load)*dt;om*=1-dt*.25;th+=om*dt;
  ph.ang+=Math.sin(th)*load*dt*.06*(ph.ground?1:0);
  if(Math.abs(th)>1.25)end('The beam swung too far and the crane toppled');
  if(ph.ground&&Math.abs(wrapA(ph.ang-Math.atan(slopeOf(gy,ph.x))))>1.2)end('The truck tipped over');
  const s=sites.find(s=>!s.done);if(s){if(Math.abs(ph.x-s.x)<2&&Math.abs(ph.vx)<.7&&Math.abs(th)<.35){s.done=1;dels++;const bonus=Math.max(0,100-hits*25);pts+=150+bonus;s.g.children[0].material.color.set(0xffd23f);say('Delivered! +'+(150+bonus),'#3dff8a',1000);beep(880,.2,'triangle');load=1+dels*.18;len=2.2+dels*.2;beamM.scale.set(1+dels*.12,1,1);hits=0;MIV.score(pts+Math.floor(ph.x));mkSite(s.x+90+dels*10)}else if(ph.x>s.x+5){s.done=1;say('Missed the drop pad!','#ff5a5f',900);mkSite(s.x+60)}}
  ter.update(ph.x);hud.textContent='Beams '+dels+'   ·   Swing '+Math.round(Math.abs(th)*57)+'°   ·   Next drop '+(s?Math.max(0,Math.round(s.x-ph.x)):0)+' m'}
 tr.position.set(ph.x,ph.y,0);tr.rotation.z=ph.ang;wh.forEach(w=>w.rotation.y-=ph.vx*dt*2.2);
 tr.updateMatrixWorld();const hp=new THREE.Vector3();hookP.getWorldPosition(hp);const bx=hp.x+Math.sin(th)*len,by=hp.y-Math.cos(th)*len;
 if(st==='play'&&by<gy(bx)+.2){om*=-.4;th*=.9;hits++;shake=.15;beep(160,.1,'square',.06);if(hits===1)say('Beam scraped the ground!','#ff9f43',700)}
 beamG.position.set(bx,by,0);beamG.rotation.z=th*.3;rope.position.set((hp.x+bx)/2,(hp.y+by)/2,0);rope.scale.y=len;rope.rotation.z=th;
 C.position.set(ph.x+3,ph.y+4.5,14);C.lookAt(ph.x+3,ph.y+1.8,0)});
