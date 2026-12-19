S.background=new THREE.Color(0x9fd8a0);S.fog=new THREE.Fog(0x9fd8a0,25,80);lights(.95);
const BR=[];function base(x){const a=1+Math.max(0,x)*.003;return a*(2.2*Math.sin(x*.07)+1*Math.sin(x*.19+.5)+.3*Math.sin(x*.8))+x*.03}
for(let i=0;i<40;i++){const x0=70+i*95+Math.random()*30;BR.push({x0:x0,x1:x0+14+Math.random()*6})}
let sag=0,sagX=0;function inBr(x){return BR.find(b=>x>b.x0&&x<b.x1)}
function gy(x){const b=inBr(x);if(!b)return base(x);const y0=base(b.x0),y1=base(b.x1),u=(x-b.x0)/(b.x1-b.x0);let y=y0+(y1-y0)*u-Math.sin(u*Math.PI)*.6;if(b===brNow){const d=Math.abs(x-sagX);y-=sag*Math.max(0,1-d/5)}return y}
function pitY(x){return base(x)-6}
const ter=mkTerrain(x=>inBr(x)?pitY(x):base(x),{top:0x5a8a2a,body:0x6b4a2a,deco:()=>{const g=new THREE.Group();const t=new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,7,7),mat(0x5a3a1a));t.position.y=2;const c=new THREE.Mesh(new THREE.SphereGeometry(2.4,8,6),mat(0x1f6b2a));c.position.y=5.6;g.add(t,c);g.userData.dy=1.5;return g}});
let brNow=null;const planks=new Map();
function bridgeMesh(b){const g=new THREE.Group();const n=Math.ceil((b.x1-b.x0)/.6);const ps=[];for(let i=0;i<n;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(.5,.12,2.6),mat(i%3?0x9a6a3a:0x7a4a2a));g.add(p);ps.push(p)}const ropeM=mat(0xc8a46a);const r1=[],r2=[];for(let i=0;i<n;i++){[r1,r2].forEach((arr,k)=>{const r=new THREE.Mesh(new THREE.BoxGeometry(.62,.05,.05),ropeM);g.add(r);arr.push(r)})}
 [b.x0,b.x1].forEach(x=>[-1.3,1.3].forEach(z=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,2.2,6),mat(0x5a3a1a));p.position.set(x,base(x)+.8,z);g.add(p)}));S.add(g);b.g=g;b.ps=ps;b.r1=r1;b.r2=r2;b.n=n}
function placeBridge(b){for(let i=0;i<b.n;i++){const x=b.x0+(i+.5)*(b.x1-b.x0)/b.n;const y=gy(x);const sl=Math.atan(slopeOf(gy,x));b.ps[i].position.set(x,y-.06,0);b.ps[i].rotation.z=sl;b.r1[i].position.set(x,y+.9,1.3);b.r2[i].position.set(x,y+.9,-1.3);b.r1[i].rotation.z=b.r2[i].rotation.z=sl}}
const jp=new THREE.Group();const bd=new THREE.Mesh(new THREE.BoxGeometry(2.4,.7,1.5),mat(0x8a7a3a));bd.position.y=1.05;const rb=new THREE.Mesh(new THREE.BoxGeometry(1.3,.08,1.5),mat(0x2a2a2a));rb.position.set(-.4,2.1,0);const rp=new THREE.Mesh(new THREE.BoxGeometry(.08,.8,1.5),mat(0x2a2a2a));rp.position.set(.2,1.7,0);jp.add(bd,rb,rp);
const wh=[];[[.95,.8],[.95,-.8],[-.95,.8],[-.95,-.8]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.35,12),mat(0x1a1a1a));w.rotation.x=Math.PI/2;w.position.set(x,.5,z);jp.add(w);wh.push(w)});S.add(jp);
const mudM=mat(0x4a2e14,{roughness:.2});const muds=[];for(let i=0;i<50;i++){const x=40+i*60+Math.random()*30;if(inBr(x)||inBr(x+8))continue;const m=new THREE.Mesh(new THREE.BoxGeometry(8,.12,3),mudM);muds.push({x:x,m:m});S.add(m)}
const ph=HillPhys(gy,{acc:8,brake:12,max:13,rev:-5,air:1.6});
let st='menu',best=0,fuel=1,crossed=0,pts=0,mudSpray=0;
function reset(){ter.clear();ph.reset(2);best=0;fuel=1;crossed=0;pts=0;BR.forEach(b=>{b.done=0;if(!b.g)bridgeMesh(b)});muds.forEach(m=>{m.m.position.set(m.x,base(m.x)+.02,0);m.m.rotation.z=Math.atan(slopeOf(base,m.x))})}
const ped=mkPedals();
function start(){reset();st='play';MIV.start()}
reset();show('Jungle Jeep','Drive a jeep along muddy jungle tracks. Rope bridges over the ravines sag and sway under your weight: cross them at a steady medium pace, because a hard landing snaps the planks and too slow lets the dip trap you. Dark mud patches sap your grip: build speed before them. Gas and brake with right/left or the pedals.');begin(start);
function end(why){if(st!=='play')return;st='over';shake=.4;beep(110,.5,'sawtooth',.1);const sc=Math.floor(best)+pts;MIV.over(sc);show(sc+' points',why+' · '+crossed+' bridges crossed · tap to drive again');begin(start)}
loop((dt,t)=>{let gas=0,brk=0;if(st==='play'){gas=keys.ArrowRight||keys.KeyD||ped.G?1:0;brk=keys.ArrowLeft||keys.KeyA||ped.B?1:0}
 brNow=inBr(ph.x)||null;if(brNow){sagX=ph.x;sag+=((ph.ground?1.4:0)+Math.sin(t*5)*.15-sag)*Math.min(1,dt*4)}else sag*=1-Math.min(1,dt*4);
 if(st==='play'){const onMud=muds.some(m=>Math.abs(m.x-ph.x)<4);ph.o.acc=onMud?3.2:8;ph.o.drag=onMud?.9:.12;
  ph.step(dt,fuel>0?gas:0,brk);fuel-=dt*(.006+gas*.012);best=Math.max(best,ph.x);
  if(ph.landed&&ph.landed.impact>9&&inBr(ph.x))end('The planks snapped under a hard landing');else if(ph.landed&&ph.landed.impact>13)end('Smashed the axle');
  if(ph.ground&&Math.abs(wrapA(ph.ang-Math.atan(slopeOf(gy,ph.x))))>1.25)end('Rolled the jeep');if(fuel<=0&&Math.abs(ph.vx)<.2)end('Out of fuel');
  const b=BR.find(b=>!b.done&&ph.x>b.x1);if(b){b.done=1;crossed++;pts+=100;fuel=Math.min(1,fuel+.25);say('Bridge crossed! +100','#3dff8a',800);beep(880,.15,'triangle')}
  if(onMud&&gas&&Math.random()<.4){shake=.03}
  ter.update(ph.x);MIV.score(Math.floor(best)+pts);hud.textContent=Math.floor(best)+' m   ·   Bridges '+crossed+'   ·   Fuel '+Math.max(0,Math.round(fuel*100))+'%'+(onMud?'   ·   MUD':'')+(brNow?'   ·   Bridge sway '+Math.round(sag*100)+'%':'')}
 BR.forEach(b=>{if(b.g){const vis=Math.abs(b.x0-ph.x)<90;b.g.visible=vis;if(vis)placeBridge(b)}});
 jp.position.set(ph.x,ph.y,0);jp.rotation.z=ph.ang;jp.rotation.x=brNow?Math.sin(t*4)*sag*.05:0;wh.forEach(w=>w.rotation.y-=ph.vx*dt*2);C.position.set(ph.x+4,ph.y+3.8,14);C.lookAt(ph.x+4,ph.y+1.2,0)});
