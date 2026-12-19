S.background=new THREE.Color(0x7fd4ff);lights(1.1);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(80,80,40,40),mat(0x1f8fd0,{roughness:.25,flatShading:true}));sea.rotation.x=-Math.PI/2;S.add(sea);const AR=17;
const ring=new THREE.Mesh(new THREE.TorusGeometry(AR,.3,6,64),mat(0xffd23f));ring.rotation.x=Math.PI/2;S.add(ring);
function wave(x,z,t){return .35*Math.sin(x*.35+t*1.6)+.25*Math.sin(z*.4-t*1.2)}
function boat(c){const g=new THREE.Group();const h=new THREE.Mesh(new THREE.BoxGeometry(1.2,.5,2.2),mat(c));h.position.y=.25;const n=new THREE.Mesh(new THREE.ConeGeometry(.6,1,4),mat(c));n.rotation.x=-Math.PI/2;n.position.set(0,.25,-1.5);n.rotation.y=Math.PI/4;const gun=new THREE.Mesh(new THREE.BoxGeometry(.2,.2,.9),mat(0x333333));gun.position.set(0,.65,-.2);g.add(h,n,gun);S.add(g);return g}
const me=boat(0x2f7bff);let crates=[],buls=[],foes=[],st='menu',x=0,z=0,hp=5,score=0,wave_=0,cool=0,aimA=0,t0=0;
function crate(){const m=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.2,1.6),mat(0xc89a5a));const a=Math.random()*6.28,r=4+Math.random()*10;m.position.set(Math.cos(a)*r,0,Math.sin(a)*r);S.add(m);crates.push({m:m,vx:0,vz:0,hp:3})}
function spawnWave(){wave_++;const n=2+wave_;for(let i=0;i<n;i++){const a=Math.random()*6.28;const f={g:boat(0xff3b30),x:Math.cos(a)*(AR-2),z:Math.sin(a)*(AR-2),hp:2+Math.floor(wave_/3),cool:1+Math.random()*2,ang:0};foes.push(f)}say('Wave '+wave_,'#ffd23f',900)}
function fire(fx,fz,ang,mine){const b=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),new THREE.MeshBasicMaterial({color:mine?0xffd23f:0xff5a5f}));b.position.set(fx,.8,fz);S.add(b);buls.push({m:b,vx:Math.sin(ang)*22,vz:-Math.cos(ang)*22,mine:mine,l:1.4})}
function reset(){[...crates,...foes.map(f=>({m:f.g})),...buls].forEach(o=>S.remove(o.m));crates=[];foes=[];buls=[];x=0;z=0;hp=5;score=0;wave_=0;for(let i=0;i<7;i++)crate();spawnWave()}
const keyA={};let aimTouch=null;
function start(){reset();st='play';MIV.start()}
reset();show('Blast Bay','Twin-stick boat battle. Steer with WASD (or drag on the left half of the screen) and aim with the mouse (or drag on the right half); you fire automatically. The waves push the floating crates around, so your cover drifts! Sink every red boat to clear the wave. Five hits and you sink.');begin(start);
addEventListener('pointerdown',e=>{if(e.clientX>innerWidth/2)aimTouch={id:e.pointerId}});addEventListener('pointerup',e=>{if(aimTouch&&aimTouch.id===e.pointerId)aimTouch=null});
loop((dt,t)=>{t0=t;const p=sea.geometry.attributes.position;for(let i=0;i<p.count;i++){p.setZ(i,wave(p.getX(i),-p.getY(i),t))}p.needsUpdate=true;
 if(st==='play'){let mx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),mz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);if(P.down&&P.ox<innerWidth/2&&!aimTouch){const d=Math.hypot(P.sx-P.ox,P.sy-P.oy);if(d>8){mx=(P.sx-P.ox)/Math.max(d,40);mz=(P.sy-P.oy)/Math.max(d,40)}}
  x+=mx*dt*8;z+=mz*dt*8;const r=Math.hypot(x,z);if(r>AR-1){x*=(AR-1)/r;z*=(AR-1)/r}
  const g=groundPt(.5);if(g&&(!P.down||P.sx>innerWidth/2||!('ontouchstart' in window)))aimA=Math.atan2(g.x-x,-(g.z-z));
  cool-=dt;if(cool<=0){cool=.28;fire(x+Math.sin(aimA)*1.2,z-Math.cos(aimA)*1.2,aimA,true);beep(700,.02,'square',.02)}
  crates.forEach(c=>{const sx=Math.cos(t*1.6+c.m.position.x*.35)*.35*.35*3,sz=-Math.sin(c.m.position.z*.4-t*1.2)*.25*3;c.m.position.x+=sx*dt;c.m.position.z+=sz*dt;const rr=Math.hypot(c.m.position.x,c.m.position.z);if(rr>AR-2){c.m.position.x*=(AR-2)/rr;c.m.position.z*=(AR-2)/rr}c.m.position.y=wave(c.m.position.x,c.m.position.z,t)+.3;c.m.rotation.z=Math.sin(t+c.m.position.x)*.15});
  foes.forEach(f=>{const dx=x-f.x,dz=z-f.z,d=Math.hypot(dx,dz);const want=d>8?1:d<5?-1:0;f.ang=Math.atan2(dx,-dz);f.x+=dx/d*want*dt*3.2+Math.cos(t+f.cool)*dt*1.5;f.z+=dz/d*want*dt*3.2+Math.sin(t*1.3+f.cool)*dt*1.5;f.cool-=dt;if(f.cool<=0){f.cool=1.4-Math.min(.7,wave_*.06)+Math.random()*.6;fire(f.x,f.z,f.ang+(Math.random()-.5)*.2,false)}});
  buls=buls.filter(b=>{b.l-=dt;b.m.position.x+=b.vx*dt;b.m.position.z+=b.vz*dt;let dead=b.l<=0;const bp=b.m.position;
   for(const c of crates){if(Math.abs(bp.x-c.m.position.x)<.9&&Math.abs(bp.z-c.m.position.z)<.9){dead=true;c.m.position.x+=b.vx*.01;c.m.position.z+=b.vz*.01;break}}
   if(!dead&&b.mine)for(const f of foes){if(Math.hypot(bp.x-f.x,bp.z-f.z)<1.1){dead=true;f.hp--;beep(300,.05,'square',.04);if(f.hp<=0){f.dead=1;score+=50;MIV.score(score);shake=.1;beep(150,.3,'sawtooth',.07)}break}}
   if(!dead&&!b.mine&&Math.hypot(bp.x-x,bp.z-z)<1.1){dead=true;hp--;shake=.25;beep(120,.2,'sawtooth',.08);if(hp<=0){st='over';MIV.over(score);show(score+' points','Sunk on wave '+wave_+' · tap to sail again');begin(start)}}
   if(dead)S.remove(b.m);return !dead});
  foes=foes.filter(f=>{if(f.dead){S.remove(f.g);return false}return true});if(!foes.length&&st==='play'){score+=wave_*30;hp=Math.min(5,hp+1);spawnWave()}
  hud.textContent='Wave '+wave_+'   ·   Score '+score+'   ·   Hull '+'⬛'.repeat(Math.max(0,hp))+'   ·   Enemies '+foes.length}
 me.position.set(x,wave(x,z,t)+.1,z);me.rotation.y=-aimA;me.rotation.z=Math.sin(t*2)*.08;foes.forEach(f=>{f.g.position.set(f.x,wave(f.x,f.z,t)+.1,f.z);f.g.rotation.y=-f.ang});C.position.set(x*.4,26,z*.4+15);C.lookAt(x*.4,0,z*.4)});
