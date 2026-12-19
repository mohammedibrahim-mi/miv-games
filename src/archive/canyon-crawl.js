S.background=new THREE.Color(0xf4c58a);S.fog=new THREE.Fog(0xf4c58a,25,80);lights(1);
function step(x){const k=Math.floor(x/7),f=x/7-k;const h=Math.sin(k*12.9898)*43758.5453;const r=h-Math.floor(h);const rise=(r-.35)*3.4*Math.min(1,.4+Math.max(0,x)*.004);const e=f<.7?0:(f-.7)/.3;return rise*(e*e*(3-2*e))}
const PRE=[0];function pre(k){if(k<=0)return 0;while(PRE.length<=k){const i=PRE.length-1;PRE.push(PRE[i]+step(i*7+6.999))}return PRE[k]}
function gy(x){return pre(Math.floor(x/7))+step(x)+.25*Math.sin(x*1.7)+.12*Math.sin(x*3.9)+2*Math.sin(x*.02)}
const ter=mkTerrain(gy,{top:0xc0703a,body:0x8a4a26,deco:()=>{const r=new THREE.Mesh(new THREE.BoxGeometry(1+Math.random()*2,2+Math.random()*5,1.5),mat(0xa85a30));r.userData.dy=1.5;return r}});
[[-30,0xb8643a],[-45,0xa0522d]].forEach(([z,c])=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(600,40),mat(c));w.position.set(200,10,z);S.add(w)});
const jp=new THREE.Group();const bd=new THREE.Mesh(new THREE.BoxGeometry(2.4,.7,1.5),mat(0x2e9e5b));bd.position.y=1.25;const cg=new THREE.Mesh(new THREE.BoxGeometry(.06,.9,1.4),mat(0x222222));cg.position.set(-.2,1.95,0);const rb=new THREE.Mesh(new THREE.BoxGeometry(1.2,.06,1.4),mat(0x222222));rb.position.set(-.5,2.4,0);jp.add(bd,cg,rb);
const wh=[];[[1,.85],[1,-.85],[-1,.85],[-1,-.85]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.45,12),mat(0x1a1a1a));w.rotation.x=Math.PI/2;w.position.set(x,.6,z);jp.add(w);wh.push(w)});S.add(jp);
const dust=[];for(let i=0;i<30;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.18,6,4),new THREE.MeshBasicMaterial({color:0xe0b080,transparent:true,opacity:.7}));d.visible=false;S.add(d);dust.push({m:d,l:0,v:new THREE.Vector3()})}let di=0;
const ph=HillPhys(gy,{g:14,acc:6,brake:14,max:5,rev:-3,drag:.4,air:1});
let st='menu',lock=false,batt=1,time=0,slip=0,best=0,gems=[],gotG=0;
const ped=mkPedals();const lb=btnBar([['🔒 Diff lock',()=>{lock=!lock}]],'left:50%;transform:translateX(-50%);bottom:14px');addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='KeyL')lock=!lock});
function reset(){gems.forEach(g=>S.remove(g));gems=[];ter.clear();ph.reset(2);lock=false;batt=1;time=150;slip=0;best=0;gotG=0;for(let i=1;i<60;i++){const x=i*22+Math.random()*8;const g=new THREE.Mesh(new THREE.OctahedronGeometry(.35),new THREE.MeshBasicMaterial({color:0x35e0ff}));g.position.set(x,gy(x)+1.2,0);g.userData.x=x;S.add(g);gems.push(g)}}
function start(){reset();st='play';MIV.start()}
reset();show('Canyon Crawl','Slow, technical rock crawling up a desert canyon. Ledges are steep: too much throttle on a rock face spins the tyres (dust!) and you slide back. Ease on with the GAS pedal or right arrow, and switch on DIFF LOCK (Space) for extra grip on the big steps. The lock drains the battery and recharges when off. Climb as far as you can in 150 s.');begin(start);
function end(why){if(st!=='play')return;st='over';beep(120,.5,'sawtooth',.1);const sc=Math.floor(best)*2+gotG*30;MIV.over(sc);show(sc+' points',why+' · '+Math.floor(best)+' m climbed · tap to crawl again');begin(start)}
loop((dt,t)=>{let gas=0,brk=0;if(st==='play'){gas=keys.ArrowRight||keys.KeyD||ped.G?1:0;brk=keys.ArrowLeft||keys.KeyA||ped.B?1:0}
 if(st==='play'){time-=dt;if(lock){batt-=dt*.09;if(batt<=0){batt=0;lock=false;say('Battery empty: lock off','#ff9f43',800)}}else batt=Math.min(1,batt+dt*.05);
  const sl=Math.abs(slopeOf(gy,ph.x+.6)),lim=lock?1.9:1.05;let g=gas;slip=0;if(ph.ground&&gas&&sl>lim*.7){const over=(sl-lim*.7)/(lim*.3);if(over>1){g=0;slip=1}else g=gas*(1-over*.6)}
  if(slip&&Math.random()<.5){const d=dust[di++%dust.length];d.m.visible=true;d.l=1;d.m.position.set(ph.x-1,ph.y+.3,(Math.random()-.5)*2);d.v.set(-1-Math.random()*2,1+Math.random(),(Math.random()-.5)*2);if(Math.random()<.2)beep(70,.05,'sawtooth',.03)}
  ph.o.acc=lock?8:6;ph.step(dt,g,brk);if(ph.landed&&ph.landed.impact>11)end('Smashed down a ledge');if(ph.ground&&Math.abs(wrapA(ph.ang-Math.atan(slopeOf(gy,ph.x))))>1.25)end('Rolled the jeep');best=Math.max(best,ph.x);
  gems=gems.filter(g=>{if(Math.abs(g.userData.x-ph.x)<1.2&&Math.abs(g.position.y-ph.y-1)<1.6){S.remove(g);gotG++;beep(1200,.08,'triangle',.05);return false}g.rotation.y+=dt*2;return true});
  if(time<=0)end('Time up');ter.update(ph.x);MIV.score(Math.floor(best)*2+gotG*30);hud.textContent=Math.floor(best)+' m   ·   Gems '+gotG+'   ·   Lock '+(lock?'ON':'off')+' '+Math.round(batt*100)+'%   ·   '+Math.ceil(time)+' s'+(slip?'   ·   WHEELSPIN!':'')}
 dust.forEach(d=>{if(d.l>0){d.l-=dt*1.5;d.m.position.addScaledVector(d.v,dt);d.m.material.opacity=d.l*.7;if(d.l<=0)d.m.visible=false}});lb.children[0].style.background=lock?'#3dff8a':'#ffd23f';
 jp.position.set(ph.x,ph.y,0);jp.rotation.z=ph.ang;wh.forEach((w,i)=>{w.rotation.y-=(ph.vx+(slip?6:0))*dt*1.7;w.position.y=.6+Math.sin(t*9+i)*.03*Math.abs(ph.vx)});C.position.set(ph.x+2.5,ph.y+3.5,11);C.lookAt(ph.x+2.5,ph.y+1.3,0)});
