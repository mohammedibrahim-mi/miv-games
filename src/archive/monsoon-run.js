S.background=new THREE.Color(0x56677a);S.fog=new THREE.Fog(0x56677a,25,70);lights(.8);
const water=new THREE.Mesh(new THREE.BoxGeometry(400,40,30),new THREE.MeshPhysicalMaterial({color:0x3a6f8f,transparent:true,opacity:.75,roughness:.2}));S.add(water);
const back=[];for(let i=0;i<30;i++){const h=8+Math.random()*12;const b=new THREE.Mesh(new THREE.BoxGeometry(6,h,4),mat([0x8a8f9c,0x9c8a7a,0x7a8a9c][i%3]));b.position.set(i*8,h/2-2,-12);S.add(b);back.push(b)}
const rain=new THREE.Group();const rm=new THREE.MeshBasicMaterial({color:0xcfe3ff,transparent:true,opacity:.5});for(let i=0;i<220;i++){const d=new THREE.Mesh(new THREE.BoxGeometry(.03,.6,.03),rm);d.position.set(Math.random()*40-20,Math.random()*20,Math.random()*12-6);rain.add(d)}S.add(rain);
const KINDS=[['car',4,1.4,[0xef476f,0x06d6a0,0x118ab2,0xffd166]],['bus',9,3,[0xff9f1c,0x2ec4b6]],['auto',2.6,1.8,[0x2e9e5b]],['stall',3,2.4,[0xb5651d]],['truck',7,3.4,[0x5a6cff,0x8d6cff]]];
let plats=[],nextX=-4,st='menu',px=0,py=2,vx=0,vy=0,ground=null,wl=-3,best=0,jumps=0,coyote=0,buf=0,coins=[];
function plat(x){const k=KINDS[Math.floor(Math.random()*KINDS.length)],w=k[1],h=k[2]*(.8+Math.random()*.6)+Math.max(0,x)*.004;const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,2.4),mat(k[3][Math.floor(Math.random()*k[3].length)],{roughness:.4}));b.position.y=h/2;g.add(b);
 if(k[0]!=='stall'){[-w/2+.7,w/2-.7].forEach(wx=>{const wh=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,2.5,10),mat(0x111111));wh.rotation.x=Math.PI/2;wh.position.set(wx,.1,0);g.add(wh)})}else{const aw=new THREE.Mesh(new THREE.BoxGeometry(w+.4,.15,2.8),mat(0xff5a5f));aw.position.y=h+.1;g.add(aw)}
 const base=Math.max(0,x)*.01;g.position.set(x+w/2,base-1,0);S.add(g);const sink=k[0]==='stall'?.25:0;plats.push({g:g,x0:x,x1:x+w,top:base-1+h,sink:sink,k:k[0]});
 if(Math.random()<.5){const c=new THREE.Mesh(new THREE.TorusGeometry(.3,.1,8,16),mat(0xffd23f,{emissive:0x553300}));c.position.set(x+w/2,base-1+h+1,0);S.add(c);coins.push(c)}return x+w}
const pl=mkPerson(0xffd23f);pl.scale.setScalar(.8);const umb=new THREE.Mesh(new THREE.ConeGeometry(.9,.4,12,1,true),mat(0xff3b30,{side:THREE.DoubleSide}));umb.position.y=2.2;pl.add(umb);
let score=0;function reset(){plats.forEach(p=>S.remove(p.g));coins.forEach(c=>S.remove(c));plats=[];coins=[];nextX=-4;nextX=plat(-6);while(nextX<60)nextX=plat(nextX+1.5+Math.random()*2.5);px=(plats[0].x0+plats[0].x1)/2;py=plats[0].top;vx=vy=0;wl=-3;best=0;jumps=0;score=0;ground=plats[0]}
function jump(){if(st!=='play')return;buf=.15}
addEventListener('keydown',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code))jump()});addEventListener('pointerdown',e=>{if(st==='play'&&e.clientX>innerWidth*.35)jump()});
function start(){reset();st='play';MIV.start()}
reset();show('Monsoon Run','The city is flooding fast! Hop from car roofs to bus tops to market stalls and keep moving right before the water reaches you. Run with arrows/A-D (or hold the left third of the screen to run), jump with Space/up or tap the right side; you can jump once more in mid-air. Stalls sag when you stand on them.');begin(start);
C.position.set(4,6,16);
loop((dt,t)=>{rain.children.forEach(d=>{d.position.y-=dt*24;d.position.x-=dt*4;if(d.position.y<-2){d.position.y=20;d.position.x=Math.random()*40-20}});rain.position.x=px;
 if(st==='play'){let mv=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(P.down&&P.sx<innerWidth*.35)mv=1;vx+=(mv*7-vx)*Math.min(1,dt*8);
  buf-=dt;coyote-=dt;if(buf>0&&(ground||coyote>0)){vy=10.5;ground=null;coyote=0;buf=0;jumps=1;beep(560,.06,'triangle',.05)}else if(buf>0&&jumps===1&&!ground){vy=9;jumps=2;buf=0;beep(720,.06,'triangle',.05)}
  vy-=24*dt;px+=vx*dt;py+=vy*dt;const was=ground;ground=null;
  for(const p of plats){const top=p.top-(p.k==='stall'&&p.on?p.sink:0);if(px>p.x0-.2&&px<p.x1+.2&&vy<=0&&py<=top&&py>top-.6){py=top;vy=0;ground=p;jumps=0;p.on=1}else if(p.on&&!(px>p.x0-.2&&px<p.x1+.2))p.on=0;
   if(py<p.top-.6&&py>p.top-p.g.children[0].geometry.parameters.height-1&&px>p.x0-.3&&px<p.x1+.3){if(px<(p.x0+p.x1)/2&&vx>0){px=p.x0-.3;vx=0}else if(px>(p.x0+p.x1)/2&&vx<0){px=p.x1+.3;vx=0}}}
  if(was&&!ground)coyote=.1;best=Math.max(best,px);
  coins=coins.filter(c=>{if(Math.hypot(c.position.x-px,c.position.y-(py+.8))<1){S.remove(c);score+=20;beep(1200,.05,'triangle',.05);return false}c.rotation.y+=dt*3;return true});
  const rate=.35+best*.0025;wl=Math.max(wl+rate*dt,py-9);water.position.set(px,wl-20,0);
  while(nextX<px+60)nextX=plat(nextX+1.5+Math.random()*(2+Math.min(2,best*.005)));plats=plats.filter(p=>{if(p.x1<px-30){S.remove(p.g);return false}return true});
  back.forEach(b=>{if(b.position.x<px-40)b.position.x+=240});
  const tot=Math.floor(best)+score;MIV.score(tot);hud.textContent=Math.floor(best)+' m   ·   Coins '+score/20+'   ·   Water '+Math.max(0,(py-wl)).toFixed(1)+' m below you';
  if(py<wl+.2){st='over';beep(150,.6,'sawtooth',.1);MIV.over(tot);show(tot+' points','Swept away by the flood after '+Math.floor(best)+' m · tap to run again');begin(start)}}
 else water.position.set(px,wl-20,0);
 pl.position.set(px,py,0);pl.rotation.y=vx<-.3?-Math.PI/2:Math.PI/2;umb.rotation.z=Math.sin(t*3)*.15;C.position.x+=(px+4-C.position.x)*Math.min(1,dt*3);C.position.y+=(py+5-C.position.y)*Math.min(1,dt*3);C.lookAt(C.position.x,C.position.y-2.5,0)});
