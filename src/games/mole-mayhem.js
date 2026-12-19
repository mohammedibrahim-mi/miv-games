// Mole Mayhem — whack moles before they hide. Gold is worth more, helmets need two hits, bombs cost time, clocks add it.
S.background=new THREE.Color(0xcdeeff);S.fog=new THREE.Fog(0xcdeeff,20,45);
S.add(new THREE.HemisphereLight(0xffffff,0x8acb6a,1.05));const sun=new THREE.DirectionalLight(0xffffff,.75);sun.position.set(3,10,6);S.add(sun);
const lawn=new THREE.Mesh(new THREE.CylinderGeometry(7.5,7.8,.6,40),mat(0x7fd35a,{flatShading:false}));lawn.position.y=-.3;S.add(lawn);
for(let i=0;i<30;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),mat([0xff8ac4,0xffd23f,0xffffff,0x9b6bff][i%4]));const a=Math.random()*6.28,r=5.6+Math.random()*1.6;f.position.set(Math.cos(a)*r,.08,Math.sin(a)*r);S.add(f)}
const HOLES=[];const GX=[-2.6,0,2.6],GZ=[-2.4,0,2.4];
GZ.forEach(z=>GX.forEach(x=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(.78,.2,8,24),mat(0x9a6a3c,{flatShading:false}));ring.rotation.x=Math.PI/2;ring.position.set(x,.05,z);S.add(ring);
 const hole=new THREE.Mesh(new THREE.CircleGeometry(.72,24),new THREE.MeshBasicMaterial({color:0x2a1a10}));hole.rotation.x=-Math.PI/2;hole.position.set(x,.03,z);S.add(hole);
 const clip=new THREE.Group();clip.position.set(x,0,z);S.add(clip);HOLES.push({x:x,z:z,g:clip,m:null})}));
function moleMesh(k){const g=new THREE.Group();const col=k==='gold'?0xffc93d:k==='bomb'?0x2a2440:k==='clock'?0x3dd6ff:0xa8774f;
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.52,.56,1.2,18),mat(col,{flatShading:false,roughness:.5}));body.position.y=.6;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.53,18,14),mat(col,{flatShading:false,roughness:.5}));head.position.y=1.2;g.add(head);
 if(k==='bomb'){const fuse=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.4,6),mat(0xd9b27a));fuse.position.y=1.85;g.add(fuse);const sp=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),new THREE.MeshBasicMaterial({color:0xffa020}));sp.position.y=2.07;g.add(sp);g.userData.spark=sp}
 else{[-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0x1d1745}));e.position.set(s*.2,1.32,.45);g.add(e)});const n=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),mat(0xff8ac4));n.position.set(0,1.15,.52);g.add(n);
  [-1,1].forEach(s=>{const t=new THREE.Mesh(new THREE.BoxGeometry(.09,.13,.03),mat(0xffffff));t.position.set(s*.05,1.0,.5);g.add(t)})}
 if(k==='helmet'){const h=new THREE.Mesh(new THREE.SphereGeometry(.57,18,10,0,Math.PI*2,0,Math.PI/2),mat(0xff9a3d,{flatShading:false,metalness:.3}));h.position.y=1.24;g.add(h);g.userData.helm=h}
 if(k==='clock'){const f=new THREE.Mesh(new THREE.CircleGeometry(.3,20),new THREE.MeshBasicMaterial({color:0xffffff}));f.position.set(0,.65,.56);g.add(f);const hand=new THREE.Mesh(new THREE.BoxGeometry(.03,.2,.01),new THREE.MeshBasicMaterial({color:0x1d1745}));hand.position.set(0,.72,.57);g.add(hand)}
 if(k==='gold'){const cr=new THREE.Mesh(new THREE.ConeGeometry(.3,.35,5),mat(0xffe08a,{metalness:.5}));cr.position.y=1.82;g.add(cr)}
 return g}
const hammer=new THREE.Group();const hh=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.9,16),mat(0xff4f9a,{flatShading:false}));hh.rotation.z=Math.PI/2;hammer.add(hh);const hs=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,1.8,8),mat(0xf2e0b0));hs.position.y=.9;hammer.add(hs);S.add(hammer);hammer.visible=false;let hamT=0;
let st='menu',score=0,time=45,combo=0,best=0,hits=0,missed=0,spawnT=0,mol=[],elapsed=0;
function spawn(){const free=HOLES.filter(h=>!h.m);if(!free.length)return;const h=free[Math.floor(Math.random()*free.length)];const r=Math.random();const lvl=Math.min(1,elapsed/50);
 const k=r<.1+lvl*.06?'bomb':r<.2+lvl*.06?'gold':r<.3+lvl*.1&&elapsed>8?'helmet':r<.36+lvl*.1&&elapsed>12?'clock':'mole';const m=moleMesh(k);m.position.y=-1.9;h.g.add(m);
 h.m={g:m,k:k,hp:k==='helmet'?2:1,t:0,up:Math.max(.65,1.5-elapsed*.016)*(k==='gold'?.75:1),state:'rise'}}
function hudT(){hud.textContent='Score '+score+' · Time '+Math.ceil(time)+' · Combo ×'+Math.max(1,combo)+' · Whacked '+hits}
function whack(h){if(!h.m||h.m.state==='down'||h.m.state==='hit')return;const M=h.m;hamT=.25;hammer.position.set(h.x+.9,2.6,h.z+.4);hammer.visible=true;
 if(M.k==='bomb'){time=Math.max(0,time-5);combo=0;shake=.4;MIV.fx(new THREE.Vector3(h.x,1.2,h.z),[0xff9a3d,0xffd23f,0x2a2440],30,6);beep(90,.4,'sawtooth',.12);say('BOOM! −5 s','#ff4f6d',800);M.state='hit';M.t=0;hudT();return}
 M.hp--;if(M.hp>0){if(M.g.userData.helm){M.g.remove(M.g.userData.helm);MIV.fx(new THREE.Vector3(h.x,1.4,h.z),[0xff9a3d,0xffffff],10,3)}beep(700,.05,'square',.07);M.g.scale.y=.8;return}
 combo++;hits++;const base=M.k==='gold'?50:M.k==='helmet'?25:M.k==='clock'?10:10;const pts=base*Math.min(10,combo);score+=pts;if(M.k==='clock'){time+=4;say('+4 seconds','#3dd6ff',700)}else if(combo>=5&&combo%5===0)say('Combo ×'+combo+'!','#ff4f9a',700);
 MIV.score(score);MIV.fx(new THREE.Vector3(h.x,1.3,h.z),M.k==='gold'?[0xffd23f,0xffffff,0xff8ac4]:[0xffffff,0xa8774f],M.k==='gold'?26:12,4);beep(520+Math.min(combo,12)*55,.07,'triangle',.08);shake=.06;M.state='hit';M.t=0;hudT()}
function start(){HOLES.forEach(h=>{if(h.m){h.g.remove(h.m.g);h.m=null}});score=0;time=45;combo=0;hits=0;missed=0;elapsed=0;spawnT=.5;st='play';MIV.start();hudT()}
addEventListener('pointerdown',e=>{if(st!=='play'||!ok())return;const meshes=HOLES.filter(h=>h.m).map(h=>h.m.g);const hit=pick3(meshes);if(hit){const h=HOLES.find(h=>h.m&&h.m.g===hit);if(h)whack(h)}else{combo=0;beep(200,.04,'sine',.04);const p=groundPt(0);if(p){hammer.position.set(p.x+.9,2.6,p.z+.4);hammer.visible=true;hamT=.25}hudT()}});
const KEYS={Digit7:0,Digit8:1,Digit9:2,Digit4:3,Digit5:4,Digit6:5,Digit1:6,Digit2:7,Digit3:8,KeyQ:0,KeyW:1,KeyE:2,KeyA:3,KeyS:4,KeyD:5,KeyZ:6,KeyX:7,KeyC:8};
addEventListener('keydown',e=>{if(st==='play'&&KEYS[e.code]!=null)whack(HOLES[KEYS[e.code]])});
show('Mole Mayhem','Tap the moles before they duck back down (or use the keys Q W E / A S D / Z X C). Gold moles are worth five times as much, helmet moles need two hits, clock moles add four seconds, and bombs cost you five. Back-to-back hits build a combo multiplier.');begin(start);
C.position.set(0,9,8.2);C.lookAt(0,0,.4);
loop((dt,t)=>{
 if(st==='play'){time-=dt;elapsed+=dt;spawnT-=dt;if(spawnT<=0){spawn();if(elapsed>20&&Math.random()<.35)spawn();spawnT=Math.max(.35,.95-elapsed*.012)}
  if(time<=0){time=0;st='over';MIV.over(score);show('Score '+score,hits+' moles whacked, best combo this game: '+best+'. Tap to play again.');begin(start)}
  if(Math.floor(t*4)!==hudT.k){hudT.k=Math.floor(t*4);hudT()}best=Math.max(best,combo)}
 HOLES.forEach(h=>{const M=h.m;if(!M)return;M.t+=dt;const g=M.g;
  if(M.state==='rise'){g.position.y=Math.min(0,-1.9+M.t*9);if(g.position.y>=0){M.state='up';M.t=0}}
  else if(M.state==='up'){g.position.y=Math.sin(M.t*10)*.03;if(M.t>M.up){M.state='down';M.t=0;if(M.k!=='bomb'&&st==='play'){combo=0;missed++}}}
  else if(M.state==='down'){g.position.y=-M.t*8;if(g.position.y<-1.9){h.g.remove(g);h.m=null}}
  else if(M.state==='hit'){g.scale.y=Math.max(.3,1-M.t*3);g.position.y=-M.t*5;if(M.t>.4){h.g.remove(g);h.m=null}}
  g.scale.x=g.scale.z=1+(M.state==='up'?Math.sin(M.t*8)*.02:0);if(g.userData.spark)g.userData.spark.scale.setScalar(.8+Math.random()*.6);if(M.state!=='hit'&&g.scale.y<1)g.scale.y=Math.min(1,g.scale.y+dt*3)});
 if(hamT>0){hamT-=dt;hammer.rotation.z=-1.2+(1-hamT/.25)*1.2;if(hamT<=0)hammer.visible=false}
});
