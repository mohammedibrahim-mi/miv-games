S.background=new THREE.Color(0xffc49a);S.fog=new THREE.Fog(0xffc49a,30,110);lights(1);
const LX=[-3,0,3];const gnd=new THREE.Mesh(new THREE.PlaneGeometry(200,400),mat(0xa89a8a));gnd.rotation.x=-Math.PI/2;gnd.position.z=-150;S.add(gnd);
LX.forEach(x=>[-.5,.5].forEach(o=>{const r=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,400),mat(0xd7dde8));r.position.set(x+o,.05,-150);S.add(r)}));
const TC=[0x2f5bff,0xff5a5f,0x06d6a0,0xffd23f,0xb46cff];
let lanes=[],st='menu',lane=1,px=0,py=3.2,vy=0,air=false,dist=0,base=10,coins=0,run=0,cz=[],jumpX=0;
function car(lx,z,len,c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(2.4,3,len),mat(c));b.position.y=1.5;const w=new THREE.Mesh(new THREE.BoxGeometry(2.45,.6,len-.6),mat(0xe8f4ff));w.position.y=2.2;const roof=new THREE.Mesh(new THREE.BoxGeometry(2.2,.1,len-.2),mat(0x9aa0ad));roof.position.y=3.05;g.add(b,w,roof);g.position.set(LX[lx],0,z);S.add(g);return{g:g,len:len,z:z}}
function fill(L){const ln=lanes[L];while(ln.tail>-160){const gap=!ln.cars.length?-14:ln.cars.length&&Math.random()<.25?10+Math.random()*12:1.4+Math.random()*1.6;const len=ln.cars.length?9+Math.random()*4:34+L*8;const z=ln.tail-gap-len/2;const c=car(L,z,len,ln.col);ln.cars.push(c);if(Math.random()<.4){for(let k=0;k<3;k++){const m=new THREE.Mesh(new THREE.TorusGeometry(.3,.08,6,14),mat(0xffd23f,{emissive:0x7a5c00}));m.position.set(0,3.9,-len/2+2+k*1.6);c.g.add(m);m.userData.coin=1}}ln.tail=z-len/2}}
function reset(){lanes.forEach(l=>l.cars.forEach(c=>S.remove(c.g)));lanes=[0,1,2].map(i=>({cars:[],tail:6,spd:[7,12,17][i],col:TC[i]}));lanes.forEach((_,i)=>fill(i));lane=1;px=0;py=3.1;vy=0;air=false;dist=0;coins=0;hud.textContent='0'}
function under(L){for(const c of lanes[L].cars){const z=c.g.position.z;if(Math.abs(z)<c.len/2-.1)return c}return null}
function jump(dir){if(st!=='play'||!ok()||air)return;air=true;vy=dir?7.5:9;if(dir){const nl=lane+dir;if(nl<0||nl>2){air=false;return}lane=nl}beep(dir?620:720,.07,'triangle',.06)}
addEventListener('keydown',e=>{const k=e.code;if(k==='ArrowLeft'||k==='KeyA')jump(-1);if(k==='ArrowRight'||k==='KeyD')jump(1);if(k==='ArrowUp'||k==='KeyW'||k==='Space')jump(0)});
addEventListener('pointerup',()=>{const dx=P.sx-P.ox,dy=P.sy-P.oy;if(Math.hypot(dx,dy)<20){jump(0);return}if(Math.abs(dx)>Math.abs(dy))jump(dx<0?-1:1);else jump(0)});
const me=new THREE.Group();const bd=new THREE.Mesh(new THREE.BoxGeometry(.5,.8,.35),mat(0xffffff));bd.position.y=.95;const hd=new THREE.Mesh(new THREE.SphereGeometry(.25,10,8),mat(0xffd1a1));hd.position.y=1.6;const cap=new THREE.Mesh(new THREE.SphereGeometry(.27,10,6,0,Math.PI*2,0,Math.PI/2),mat(0xff3b30));cap.position.y=1.65;const legs=[-.12,.12].map(x=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.18,.55,.18),mat(0x2b2d42));l.position.set(x,.28,0);me.add(l);return l});me.add(bd,hd,cap);S.add(me);
function start(){reset();st='play';MIV.start()}
reset();show('Rail Hopper','Three trains, three speeds. You run on the roofs: jump the gaps between carriages (Up/Space/tap) and hop sideways onto another train (Left/Right or swipe) before yours runs out. The middle and right trains go faster.');begin(start);
C.position.set(0,7.5,8);
loop(dt=>{
 if(st==='play'){const sp=lanes[lane].spd*(1+dist*.0006);lanes.forEach((ln,i)=>{const s=ln.spd*(1+dist*.0006);ln.cars.forEach(c=>c.g.position.z+=s*dt);ln.tail+=s*dt;ln.cars=ln.cars.filter(c=>{if(c.g.position.z-c.len/2>14){S.remove(c.g);return false}return true});fill(i)});
  dist+=sp*dt;run+=sp*dt;vy-=22*dt;py+=vy*dt;const c=under(lane);
  if(c&&py<=3.1&&vy<=0){if(py>2.3){py=3.1;vy=0;if(air)beep(260,.04,'sine',.04);air=false;c.g.children.forEach(m=>{if(m.userData.coin&&!m.userData.got&&Math.abs(c.g.position.z+m.position.z)<1){m.userData.got=1;m.visible=false;coins++;beep(1200,.05,'triangle',.05)}})}else{st='over';shake=.4;beep(90,.6,'sawtooth',.12)}}
  if(!c&&py<=3.1)air=true;
  if(py<-1&&st==='play'){st='over'}
  if(st==='over'){const s=Math.floor(dist)+coins*10;MIV.over(s);show(s+' points','Fell off the train · tap to hop again');begin(start)}
  const s=Math.floor(dist)+coins*10;hud.textContent=s+'   ·   coins '+coins;MIV.score(s)}
 px+=(LX[lane]-px)*Math.min(1,dt*10);me.position.set(px,py,0);const sw=air?.5:Math.sin(run*.8)*.6;legs[0].rotation.x=sw;legs[1].rotation.x=-sw;
 C.position.x+=(px*.5-C.position.x)*.1;C.lookAt(px*.4,2.5,-12)});