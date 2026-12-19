S.background=new THREE.Color(0xcfe6ff);S.fog=new THREE.Fog(0xcfe6ff,30,90);lights(1.1);
function gy(x){const a=1+Math.max(0,x)*.0035;return a*(2.6*Math.sin(x*.06)+1.3*Math.sin(x*.18+.7)+.35*Math.sin(x*.75))+x*.05}
function surf(x){if(x<20)return 'snow';const k=Math.floor(x/24);const h=Math.sin(k*78.233)*12345.678;return h-Math.floor(h)<.38?'ice':'snow'}
const ter=mkTerrain(gy,{top:0xffffff,body:0x9aa7b8,deco:()=>{const g=new THREE.Group();const t=new THREE.Mesh(new THREE.ConeGeometry(1.1,3,7),mat(0x2f6b4a));t.position.y=.5;const s=new THREE.Mesh(new THREE.ConeGeometry(.8,1.2,7),mat(0xffffff));s.position.y=1.6;g.add(t,s);g.userData.dy=1.4;return g}});
const iceM=new THREE.MeshStandardMaterial({color:0x8fdcff,roughness:.05,metalness:.2,transparent:true,opacity:.9});const ice={};
function iceChunk(k){if(ice[k]!==undefined)return;const x0=k*24;if(surf(x0+1)!=='ice'){ice[k]=null;return}const t=new THREE.Shape();t.moveTo(x0,gy(x0)-.3);for(let x=x0;x<=x0+24;x+=.5)t.lineTo(x,gy(x)+.04);for(let x=x0+24;x>=x0;x-=.5)t.lineTo(x,gy(x)-.3);const m=new THREE.Mesh(new THREE.ExtrudeGeometry(t,{depth:4.4,bevelEnabled:false}),iceM);m.position.z=-2.2;S.add(m);ice[k]=m}
function iceUpd(cx){for(let k=Math.floor((cx-30)/24);k<=Math.floor((cx+70)/24);k++)iceChunk(k);for(const k in ice)if(ice[k]&&(+k+1)*24<cx-40){S.remove(ice[k]);ice[k]=undefined;delete ice[k]}}
const sm=new THREE.Group();const bd=new THREE.Mesh(new THREE.BoxGeometry(2.2,.55,1),mat(0xff3b30,{roughness:.3}));bd.position.y=.75;const ws=new THREE.Mesh(new THREE.BoxGeometry(.1,.4,.9),mat(0x9fd8ff,{transparent:true,opacity:.6}));ws.position.set(.6,1.2,0);const seat=new THREE.Mesh(new THREE.BoxGeometry(.9,.2,.7),mat(0x141a3a));seat.position.set(-.3,1.1,0);
const trk=new THREE.Mesh(new THREE.BoxGeometry(1.6,.4,.8),mat(0x222222));trk.position.set(-.3,.25,0);const ski=new THREE.Mesh(new THREE.BoxGeometry(.9,.08,.9),mat(0x888888,{metalness:.6}));ski.position.set(1,.08,0);sm.add(bd,ws,seat,trk,ski);
const rider=mkPerson(0x2f5bff);S.remove(rider);rider.scale.setScalar(.7);rider.position.set(-.3,.55,0);rider.rotation.y=Math.PI/2;sm.add(rider);S.add(sm);
const spray=[];for(let i=0;i<40;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.12,5,4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true}));d.visible=false;S.add(d);spray.push({m:d,l:0,v:new THREE.Vector3()})}let si=0;
const ph=HillPhys(gy,{g:14,acc:8,brake:10,max:15,rev:-8,drag:.2,air:1.3});
let st='menu',fuel=1,best=0,cans=[],flips=0,pts=0;
function reset(){cans.forEach(c=>S.remove(c));cans=[];ter.clear();for(const k in ice){if(ice[k])S.remove(ice[k]);delete ice[k]}ph.reset(2);fuel=1;best=0;flips=0;pts=0;for(let i=1;i<50;i++){const x=i*70+Math.random()*20;const c=new THREE.Mesh(new THREE.BoxGeometry(.6,.8,.4),mat(0xffd23f));c.position.set(x,gy(x)+.6,0);c.userData.x=x;S.add(c);cans.push(c)}}
const ped=mkPedals();
function start(){reset();st='play';MIV.start()}
reset();show('Snow Climb','Ride a snowmobile up a frozen mountain. Fresh white snow is slow but grippy; glassy blue ice is fast but your track barely bites: on icy uphills you will slide back unless you arrive with speed. Gas and brake with right/left or the pedals, lean in the air for flips (+100 each). Grab yellow fuel cans.');begin(start);
function end(why){if(st!=='play')return;st='over';beep(110,.5,'sawtooth',.1);const sc=Math.floor(best)+pts;MIV.over(sc);show(sc+' points',why+' after '+Math.floor(best)+' m · tap to ride again');begin(start)}
loop((dt,t)=>{let gas=0,brk=0;if(st==='play'){gas=keys.ArrowRight||keys.KeyD||ped.G?1:0;brk=keys.ArrowLeft||keys.KeyA||ped.B?1:0}
 if(st==='play'){const sf=surf(ph.x),sl=slopeOf(gy,ph.x);if(sf==='ice'){ph.o.drag=.02;ph.o.acc=sl>.15?2.2:4;ph.o.brake=3;ph.o.max=20}else{ph.o.drag=.45;ph.o.acc=8.5;ph.o.brake=10;ph.o.max=13}
  ph.step(dt,gas&&fuel>0?1:0,brk);fuel-=dt*(.008+gas*.016);
  if(ph.landed){if(ph.landed.impact>16||ph.landed.diff>1.15)end('Crashed the snowmobile');else{const n=Math.floor(Math.abs(ph.landed.rot)/(Math.PI*2-.6));if(n>0){flips+=n;pts+=n*100;say(n>1?n+'× FLIP! +'+n*100:'FLIP! +100','#ff4fd8',900);beep(990,.2,'triangle')}}}
  if(ph.ground&&Math.abs(wrapA(ph.ang-Math.atan(sl)))>1.3)end('Rolled over');if(fuel<=0&&Math.abs(ph.vx)<.2)end('Out of fuel');best=Math.max(best,ph.x);
  if(ph.ground&&gas&&Math.random()<(sf==='ice'?.15:.6)){const d=spray[si++%spray.length];d.m.visible=true;d.l=1;d.m.position.set(ph.x-1.2,ph.y+.2,(Math.random()-.5));d.v.set(-2-Math.random()*3,1+Math.random()*2,(Math.random()-.5)*2);d.m.material.color.set(sf==='ice'?0x8fdcff:0xffffff)}
  cans=cans.filter(c=>{if(Math.abs(c.userData.x-ph.x)<1.2&&Math.abs(c.position.y-ph.y-.6)<1.8){S.remove(c);fuel=Math.min(1,fuel+.45);beep(1000,.12,'triangle');say('Fuel +45%','#ffd23f',600);return false}c.rotation.y+=dt*2;return true});
  ter.update(ph.x);iceUpd(ph.x);MIV.score(Math.floor(best)+pts);hud.textContent=Math.floor(best)+' m   ·   Fuel '+Math.max(0,Math.round(fuel*100))+'%   ·   Flips '+flips+'   ·   '+(sf==='ice'?'❄ ICE':'Snow')}
 spray.forEach(d=>{if(d.l>0){d.l-=dt*2;d.v.y-=8*dt;d.m.position.addScaledVector(d.v,dt);d.m.material.opacity=d.l;if(d.l<=0)d.m.visible=false}});
 sm.position.set(ph.x,ph.y,0);sm.rotation.z=ph.ang;C.position.set(ph.x+5,ph.y+4,15);C.lookAt(ph.x+5,ph.y+1.2,0)});
