S.background=new THREE.Color(0xffd29a);S.fog=new THREE.Fog(0xffd29a,30,80);lights(1);
function gy(x){return-x*.12+2.4*Math.sin(x*.09)+1.4*Math.sin(x*.23+2)+.6*Math.sin(x*.5)}
function sl(x){return(gy(x+.05)-gy(x-.05))/.1}
const CH=60,chunks={},roadM=mat(0x4a4f5c),hillM=mat(0x8bd450);
function chunk(k){if(chunks[k])return;const g=new THREE.Group(),x0=k*CH;const sh=new THREE.Shape();sh.moveTo(x0,gy(x0)-40);for(let x=x0;x<=x0+CH;x++)sh.lineTo(x,gy(x)-.3);sh.lineTo(x0+CH,gy(x0+CH)-40);
 const h=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:8,bevelEnabled:false}),hillM);h.position.z=-6;g.add(h);
 const rd=new THREE.Shape();rd.moveTo(x0,gy(x0)-.3);for(let x=x0;x<=x0+CH;x++)rd.lineTo(x,gy(x));for(let x=x0+CH;x>=x0;x--)rd.lineTo(x,gy(x)-.3);const r=new THREE.Mesh(new THREE.ExtrudeGeometry(rd,{depth:3,bevelEnabled:false}),roadM);r.position.z=-1.5;g.add(r);
 for(let x=x0;x<x0+CH;x+=4){const d=new THREE.Mesh(new THREE.BoxGeometry(1.4,.05,.12),mat(0xffffff));d.position.set(x,gy(x)+.02,0);d.rotation.z=Math.atan(sl(x));g.add(d)}
 for(let i=0;i<5;i++){const x=x0+Math.random()*CH;const t=new THREE.Mesh(new THREE.ConeGeometry(1+Math.random(),3+Math.random()*2,7),mat(0x2e9e5b));t.position.set(x,gy(x)+1.4,-3.5-Math.random()*3);g.add(t)}
 S.add(g);chunks[k]=g}
const me=new THREE.Group();const board=new THREE.Mesh(new THREE.BoxGeometry(1.4,.08,.4),mat(0xff5a5f));board.position.y=.15;[-.5,.5].forEach(x=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.42,10),mat(0xffd23f));w.rotation.x=Math.PI/2;w.position.set(x,.07,0);me.add(w)});
const rider=new THREE.Group();const lg=new THREE.Mesh(new THREE.BoxGeometry(.3,.7,.3),mat(0x2b2d42));lg.position.y=.55;const tr=new THREE.Mesh(new THREE.BoxGeometry(.4,.65,.32),mat(0x35e0ff));tr.position.y=1.2;const hd=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),mat(0xffd1a1));hd.position.y=1.72;const hel=new THREE.Mesh(new THREE.SphereGeometry(.25,10,6,0,Math.PI*2,0,Math.PI/2),mat(0xff5a5f));hel.position.y=1.76;rider.add(lg,tr,hd,hel);me.add(board,rider);S.add(me);
const ban=document.createElement('div');ban.style.cssText='position:fixed;left:0;right:0;top:22%;text-align:center;font:400 clamp(26px,5vw,44px) "Lilita One",Impact,sans-serif;color:#fff;-webkit-text-stroke:2px #141a3a;text-shadow:0 4px 0 #141a3a;pointer-events:none;opacity:0;transition:opacity .2s';document.body.appendChild(ban);
function flash(t,c){ban.textContent=t;ban.style.color=c;ban.style.opacity=1;clearTimeout(ban._t);ban._t=setTimeout(()=>ban.style.opacity=0,600)}
let st='menu',x=0,v=6,pump=false,stall=0,dist=0,good=0,crouch=0,lastFlash=0;
function upd(){for(let k=Math.floor((x-30)/CH);k<=Math.floor((x+60)/CH);k++)chunk(k);for(const k in chunks)if((+k+1)*CH<x-40){S.remove(chunks[k]);delete chunks[k]}}
function reset(){for(const k in chunks){S.remove(chunks[k]);delete chunks[k]}x=0;v=6;stall=0;dist=0;good=0;upd();hud.textContent='0 m'}
function start(){reset();st='play';MIV.start()}
addEventListener('pointerdown',()=>{pump=true});addEventListener('pointerup',()=>{pump=false});addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowDown')pump=true});addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowDown')pump=false});
reset();show('Skate Hills','Hold (tap, mouse or Space) to crouch and pump on DOWNHILLS to gain speed. Let go on uphills or you lose speed. If you stall, the run is over.');begin(start);
loop(dt=>{
 const s=sl(x),ang=Math.atan(s),down=s<-.03;
 if(st==='play'){let a=-9.8*Math.sin(ang)*.9-v*.05-.9;const p=pump&&ok();if(p){a+=down?5.5:-4.5;if(performance.now()-lastFlash>900){if(down){good++;flash('Pump!','#3dff8a')}else flash('Too early','#ff5a5f');lastFlash=performance.now()}}
  v=Math.max(0,Math.min(26,v+a*dt));x+=v*Math.cos(ang)*dt;dist=x;
  if(v<.6){stall+=dt;if(stall>1.2){st='over';beep(120,.5,'sawtooth',.1);const sc=Math.floor(dist)+good*3;MIV.over(sc);show(Math.floor(dist)+' m','You stalled · tap to roll again');begin(start)}}else stall=0;
  upd();const sc=Math.floor(dist)+good*3;hud.textContent=Math.floor(dist)+' m   ·   '+Math.round(v*3.6)+' km/h';MIV.score(sc)}
 crouch+=((pump?1:0)-crouch)*Math.min(1,dt*10);rider.scale.y=1-crouch*.3;rider.position.y=0;
 me.position.set(x,gy(x),0);me.rotation.z=ang;
 C.position.set(x+4,gy(x)+4,13);C.lookAt(x+4,gy(x)+.8,0)});