S.background=new THREE.Color(0x0b0620);S.fog=new THREE.Fog(0x0b0620,20,90);S.add(new THREE.AmbientLight(0xffffff,.5));
const SPD=16,BEAT=60/124;
const lines=[];for(let i=0;i<50;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(4,.05,.12),new THREE.MeshBasicMaterial({color:i%4?0x3a1a6a:0xff4fd8}));l.position.set(0,0,-i*BEAT*SPD/2);S.add(l);lines.push(l)}
[-2.1,2.1].forEach(x=>{const r=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,300),new THREE.MeshBasicMaterial({color:0x35e0ff}));r.position.set(x,.06,-140);S.add(r)});
const pillars=[];for(let i=0;i<24;i++)[-1,1].forEach(sd=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.6,4+Math.random()*6,.6),new THREE.MeshBasicMaterial({color:i%2?0xff4fd8:0x35e0ff,wireframe:true}));p.position.set(sd*(5+Math.random()*3),2,-i*6);S.add(p);pillars.push(p)});
const me=new THREE.Group();const core=new THREE.Mesh(new THREE.OctahedronGeometry(.45),new THREE.MeshBasicMaterial({color:0xffffff}));core.position.y=.9;const halo=new THREE.Mesh(new THREE.TorusGeometry(.6,.05,6,24),new THREE.MeshBasicMaterial({color:0xffd23f}));halo.position.y=.9;me.add(core,halo);S.add(me);
let st='menu',T=0,obs=[],nextBeat=4,lives=3,combo=0,score=0,jumpT=-9,slideT=-9,lastBeat=-1,perfect=0,muted2=false;
function mkObs(type,at){const m=type==='jump'?new THREE.Mesh(new THREE.BoxGeometry(4,.6,.3),new THREE.MeshBasicMaterial({color:0xff4fd8})):new THREE.Mesh(new THREE.BoxGeometry(4,.5,.3),new THREE.MeshBasicMaterial({color:0x35e0ff}));m.position.y=type==='jump'?.3:1.55;S.add(m);obs.push({m:m,type:type,at:at,done:false})}
function gen(){while(nextBeat*BEAT<T+5){const r=Math.random();const dens=Math.min(.75,.35+T*.006);if(r<dens){mkObs(Math.random()<.5?'jump':'slide',nextBeat*BEAT);nextBeat+=Math.random()<.3?1:2}else nextBeat+=1}}
function act(a){if(st!=='play'||!ok())return;if(a==='j'&&T-jumpT>.45&&T-slideT>.4){jumpT=T;judge('jump')}if(a==='s'&&T-slideT>.45&&T-jumpT>.4){slideT=T;judge('slide')}}
function judge(type){const o=obs.filter(o=>!o.done&&!o.j&&o.type===type).sort((a,b)=>a.at-b.at)[0];if(!o)return;const ideal=o.at-.12,e=Math.abs(T-ideal);if(e<.25){o.j=e<.07?'PERFECT':e<.15?'GREAT':'OK';}}
addEventListener('keydown',e=>{if(e.code==='ArrowUp'||e.code==='KeyW'||e.code==='Space')act('j');if(e.code==='ArrowDown'||e.code==='KeyS')act('s')});
addEventListener('pointerdown',()=>act(P.y>0?'j':'s'));
function hudT(){hud.textContent='Score '+score+'   ·   Combo ×'+combo+'   ·   '+'♥'.repeat(lives)}
function reset(){obs.forEach(o=>S.remove(o.m));obs=[];T=0;nextBeat=4;lives=3;combo=0;score=0;jumpT=slideT=-9;lastBeat=-1;perfect=0;hudT()}
function start(){reset();st='play';MIV.start()}
reset();show('Neon Sprint','Every obstacle lands on the beat. Pink bars: jump (Up/Space or tap the top half). Blue bars: slide (Down or tap the bottom half). Hit it just before the beat for PERFECT and build your combo. Three misses ends the track.');begin(start);
C.position.set(0,3.2,6);C.lookAt(0,1,-10);
loop((dt,t)=>{
 if(st==='play'){T+=dt;gen();const b=Math.floor(T/BEAT);if(b!==lastBeat){lastBeat=b;beep(b%2?90:70,.12,'sine',.25);if(b%4===2)beep(220,.05,'square',.04);halo.scale.setScalar(1.35)}
  if(Math.floor((T+BEAT/2)/BEAT)!==Math.floor((T+BEAT/2-dt)/BEAT))beep(6000,.02,'square',.015);
  for(const o of obs){o.m.position.z=(T-o.at)*SPD;if(!o.done&&T>=o.at){o.done=true;const inAir=T-jumpT<.45,slid=T-slideT<.45;const ok2=o.type==='jump'?inAir:slid;
    if(ok2){combo++;const g=o.j||'OK';const p={PERFECT:100,GREAT:70,OK:40}[g]*(1+Math.floor(combo/8));score+=p;if(g==='PERFECT')perfect++;say(g,g==='PERFECT'?'#ffd23f':g==='GREAT'?'#3dff8a':'#ffffff',350);o.m.material.color.set(0xffffff)}
    else{lives--;combo=0;shake=.3;beep(110,.3,'sawtooth',.12);say('MISS','#ff5a5f',500);if(lives<=0){st='over';MIV.over(score);show(score+' points',perfect+' perfect hits · tap to replay the track');begin(start)}}hudT();MIV.score(score)}}
  obs=obs.filter(o=>{if(o.m.position.z>8){S.remove(o.m);return false}return true});
  lines.forEach(l=>{l.position.z+=SPD*dt;if(l.position.z>6)l.position.z-=50*BEAT*SPD/2});pillars.forEach(p=>{p.position.z+=SPD*dt*.6;if(p.position.z>8)p.position.z-=144})}
 const air=T-jumpT<.45?Math.sin((T-jumpT)/.45*Math.PI)*1.6:0,sl=T-slideT<.45;me.position.y=air;me.scale.y=sl?.45:1;core.rotation.y+=dt*3;halo.scale.multiplyScalar(.92);if(halo.scale.x<1)halo.scale.setScalar(1)});