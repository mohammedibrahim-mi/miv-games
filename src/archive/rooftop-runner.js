S.background=new THREE.Color(0xff9e7a);S.fog=new THREE.Fog(0xff9e7a,25,90);lights(1);
const sun=new THREE.Mesh(new THREE.CircleGeometry(8,32),new THREE.MeshBasicMaterial({color:0xfff0a8}));sun.position.set(20,14,-60);S.add(sun);
const far=[];for(let i=0;i<40;i++){const h=8+Math.random()*22;const b=new THREE.Mesh(new THREE.BoxGeometry(5+Math.random()*4,h,4),new THREE.MeshBasicMaterial({color:0x7a4f8c}));b.position.set(i*7-40,h/2-12,-35);S.add(b);far.push(b)}
const BC=[0x3b4a8f,0x5a3d7a,0x2f6f8f,0x8f3b6b,0x4f5d75];const winM=new THREE.MeshBasicMaterial({color:0xffe08a});
let roofs=[],st='menu',x=0,y=0,vy=0,spd=9,onG=true,jumps=0,holdT=0,holding=false,lastEnd=0,lastH=0,dist=0,coins=[],got=0,run=0;
function roof(x0,w,h){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(w,30,6),mat(BC[Math.floor(Math.random()*BC.length)]));b.position.set(w/2,h-15,0);g.add(b);
 const lip=new THREE.Mesh(new THREE.BoxGeometry(w,.3,6.2),mat(0xd8dde8));lip.position.set(w/2,h,0);g.add(lip);
 for(let r=1;r<6;r++)for(let c=.8;c<w-.5;c+=1.6)if(Math.random()<.55){const wn=new THREE.Mesh(new THREE.PlaneGeometry(.7,.9),winM);wn.position.set(c,h-r*2.2,3.01);g.add(wn)}
 if(Math.random()<.5){const t=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,1.6,10),mat(0xa0a8b8));t.position.set(w*Math.random()*.6+1,h+1.1,-1.8);g.add(t)}
 g.position.x=x0;S.add(g);roofs.push({x0:x0,x1:x0+w,h:h,g:g})}
function gen(){while(lastEnd<x+70){const gap=Math.min(5.2,1.6+Math.random()*(1.2+dist*.004)),w=5+Math.random()*10,h=Math.max(-3,Math.min(3,lastH+(Math.random()-.5)*3.2));const x0=lastEnd+gap;roof(x0,w,h);
  if(Math.random()<.6)for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.TorusGeometry(.28,.08,6,14),mat(0xffd23f,{emissive:0x7a5c00}));c.position.set(x0+1.5+i*1.1,h+1.2+Math.sin(i)*.3,0);S.add(c);coins.push(c)}
  lastEnd=x0+w;lastH=h}}
const me=new THREE.Group();const tor=new THREE.Mesh(new THREE.BoxGeometry(.45,.7,.35),mat(0x35e0ff));tor.position.y=.95;const hd=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),mat(0xffd1a1));hd.position.y=1.55;const hood=new THREE.Mesh(new THREE.SphereGeometry(.27,10,6,0,Math.PI*2,0,Math.PI/2),mat(0x141a3a));hood.position.y=1.6;
const legs=[-.1,.1].map(z=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.16,.6,.16),mat(0x141a3a));l.position.set(0,.3,z);me.add(l);return l});me.add(tor,hd,hood);S.add(me);
function groundAt(px){for(const r of roofs)if(px>=r.x0-.2&&px<=r.x1+.2)return r;return null}
function reset(){roofs.forEach(r=>S.remove(r.g));coins.forEach(c=>S.remove(c));roofs=[];coins=[];lastEnd=0;lastH=0;roof(-10,40,0);lastEnd=30;x=0;y=0;vy=0;spd=9;dist=0;got=0;jumps=0;onG=true;gen();hud.textContent='0'}
function press(){if(st!=='play'||!ok())return;holding=true;if(onG||jumps<2){vy=jumps===0?10.5:9;jumps++;onG=false;holdT=0;beep(jumps===1?560:760,.08,'triangle',.07)}}
function rel(){holding=false}
addEventListener('pointerdown',press);addEventListener('pointerup',rel);addEventListener('keydown',e=>{if((e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW')&&!e.repeat)press()});addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW')rel()});
function start(){reset();st='play';MIV.start()}
function end(t){st='over';shake=.3;beep(100,.5,'sawtooth',.1);const sc=Math.floor(dist)+got*5;MIV.over(sc);show(sc+' points',t+' · tap to run again');begin(start)}
reset();show('Rooftop Runner','Tap or Space to jump, hold for a longer jump, tap again in the air to double jump. Clear the gaps between rooftops and grab the rings.');begin(start);
loop(dt=>{
 if(st==='play'){spd=Math.min(19,9+dist*.012);const px=x;x+=spd*dt;dist+=spd*dt;run+=dt*spd;
  if(holding&&vy>0&&holdT<.22){holdT+=dt;vy+=18*dt}vy-=34*dt;const py=y;y+=vy*dt;
  const r=groundAt(x);if(r&&vy<=0&&py>=r.h-.05&&y<=r.h){y=r.h;vy=0;if(!onG)beep(220,.04,'sine',.04);onG=true;jumps=0}else onG=false;
  if(r&&y<r.h-.35&&px<r.x0){end('Crashed into a wall')}
  if(y<-14)end('Fell between buildings');
  coins.forEach(c=>{if(!c.dead&&Math.abs(c.position.x-x)<.6&&Math.abs(c.position.y-(y+1))<1){c.dead=1;S.remove(c);got++;beep(1200,.05,'triangle',.05)}});coins=coins.filter(c=>!c.dead&&c.position.x>x-20);
  roofs=roofs.filter(r=>{if(r.x1<x-25){S.remove(r.g);return false}return true});gen();
  far.forEach(b=>{b.position.x+=spd*dt*.7;if(b.position.x<x-60)b.position.x+=280});
  const sc=Math.floor(dist)+got*5;hud.textContent=sc+'   ·   rings '+got;MIV.score(sc)}
 me.position.set(x,y,0);const sw=onG?Math.sin(run*1.2)*.7:.5;legs[0].rotation.z=sw;legs[1].rotation.z=-sw;me.rotation.z=onG?-.08:-vy*.015;
 coins.forEach(c=>c.rotation.y+=dt*3);
 C.position.set(x+5,y*.5+3.5,13);C.lookAt(x+5,y*.5+1,0);sun.position.x=x+20});