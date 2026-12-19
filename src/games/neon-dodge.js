S.background=new THREE.Color(0x07020f);S.add(new THREE.AmbientLight(0xffffff,.5));
const AR=8;const floor=new THREE.Mesh(new THREE.CircleGeometry(AR,64),new THREE.MeshBasicMaterial({color:0x140a2a}));floor.rotation.x=-Math.PI/2;S.add(floor);
const rim=new THREE.Mesh(new THREE.TorusGeometry(AR,.08,6,96),new THREE.MeshBasicMaterial({color:0x35e0ff}));rim.rotation.x=Math.PI/2;S.add(rim);
const grid=new THREE.GridHelper(16,16,0x3a1a6a,0x24104a);grid.position.y=.01;S.add(grid);
const me=new THREE.Mesh(new THREE.OctahedronGeometry(.3),new THREE.MeshBasicMaterial({color:0x3dff8a}));S.add(me);const halo=new THREE.Mesh(new THREE.RingGeometry(.4,.48,24),new THREE.MeshBasicMaterial({color:0x3dff8a,transparent:true,opacity:.5}));halo.rotation.x=-Math.PI/2;S.add(halo);
let st='menu',x=0,z=0,hz=[],beat=0,bt=0,bpm=118,time=0,hp=3,inv=0,score=0,pattern=0,orbs=[];const SC=[0,3,5,7,10,12];
const bulG=new THREE.SphereGeometry(.22,10,8);const COLS=[0xff4fd8,0x35e0ff,0xffd23f,0xff7a1a];
function bullet(px,pz,vx,vz,c){const m=new THREE.Mesh(bulG,new THREE.MeshBasicMaterial({color:c}));m.position.set(px,.3,pz);S.add(m);hz.push({m:m,vx:vx,vz:vz,t:'b'})}
function laser(ang,c){const m=new THREE.Mesh(new THREE.BoxGeometry(AR*2,.1,.35),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.25}));m.rotation.y=ang;m.position.y=.2;S.add(m);hz.push({m:m,t:'l',ang:ang,life:0,warn:.9})}
function onBeat(n){const bar=Math.floor(n/16),p=(bar+pattern)%6,c=COLS[bar%4];const root=110*Math.pow(2,SC[bar%6]/12);
 if(n%4===0)beep(root/2,.18,'sine',.16);if(n%2===1)beep(5000,.015,'square',.01);if(n%8===4)beep(root*2,.06,'square',.04);
 if(p===0&&n%2===0){const a=n*.4;for(let k=0;k<6;k++){const aa=a+k*Math.PI/3;bullet(0,0,Math.cos(aa)*4,Math.sin(aa)*4,c)}}
 if(p===1&&n%4===0){for(let k=0;k<12;k++){const aa=k/12*Math.PI*2;bullet(Math.cos(aa)*AR,Math.sin(aa)*AR,-Math.cos(aa)*3.5,-Math.sin(aa)*3.5,c)}}
 if(p===2&&n%4===0)laser(Math.random()*Math.PI,c);
 if(p===3&&n%2===0){const aa=Math.atan2(z,x);bullet(Math.cos(aa+Math.PI)*AR*.95,Math.sin(aa+Math.PI)*AR*.95,Math.cos(aa)*6,Math.sin(aa)*6,c)}
 if(p===4&&n%8===0){laser(n*.2,c);laser(n*.2+Math.PI/2,c)}
 if(p===5&&n%1===0){const aa=n*.7;bullet(0,0,Math.cos(aa)*5,Math.sin(aa)*5,c);bullet(0,0,Math.cos(aa+Math.PI)*5,Math.sin(aa+Math.PI)*5,c)}
 if(n%16===8){const a=Math.random()*6.28,r=Math.random()*AR*.7;const o=new THREE.Mesh(new THREE.TorusGeometry(.25,.07,8,16),new THREE.MeshBasicMaterial({color:0xffffff}));o.position.set(Math.cos(a)*r,.3,Math.sin(a)*r);S.add(o);orbs.push(o)}}
function reset(){hz.forEach(h=>S.remove(h.m));orbs.forEach(o=>S.remove(o));hz=[];orbs=[];x=0;z=3;beat=0;bt=0;time=0;hp=3;inv=0;score=0;bpm=118;pattern=Math.floor(Math.random()*6)}
function start(){reset();st='play';MIV.start()}
reset();show('Neon Dodge','Survive the beat! Every pattern of bullets and lasers is fired in time with the procedural soundtrack, so listen and move to the rhythm. Move with arrows/WASD or drag. Lasers flash a faint warning before they fire. Grab white rings for bonus points. Three hits and the song ends. The tempo climbs the longer you last.');begin(start);
loop((dt,t)=>{if(st==='play'){time+=dt;bpm=Math.min(170,118+time*.6);bt+=dt;const step=60/bpm/2;while(bt>=step){bt-=step;onBeat(beat++)}
  const j=joy();x+=j.x*dt*6.5;z+=j.z*dt*6.5;const r=Math.hypot(x,z);if(r>AR-.4){x*=(AR-.4)/r;z*=(AR-.4)/r}inv-=dt;score+=dt*10;
  hz=hz.filter(h=>{if(h.t==='b'){h.m.position.x+=h.vx*dt;h.m.position.z+=h.vz*dt;if(inv<=0&&Math.hypot(h.m.position.x-x,h.m.position.z-z)<.45)hit();if(Math.hypot(h.m.position.x,h.m.position.z)>AR+2){S.remove(h.m);return false}return true}
   h.life+=dt;if(h.life<h.warn){h.m.material.opacity=.15+Math.sin(h.life*30)*.1}else{h.m.material.opacity=1;h.m.scale.z=2;const ca=Math.cos(h.ang),sa=Math.sin(h.ang);const d=Math.abs(-sa*x-ca*z);if(inv<=0&&d<.4&&h.life<h.warn+.35)hit();if(h.life>h.warn+.4){S.remove(h.m);return false}}return true});
  orbs=orbs.filter(o=>{o.rotation.y+=dt*3;if(Math.hypot(o.position.x-x,o.position.z-z)<.6){S.remove(o);score+=150;beep(1500,.08,'triangle',.06);return false}return true});
  MIV.score(Math.floor(score));hud.textContent='Score '+Math.floor(score)+'   ·   '+Math.round(bpm)+' BPM   ·   Lives '+'💚'.repeat(Math.max(0,hp))}
 const pulse=1+Math.max(0,1-bt/(60/bpm/2))*.08;rim.scale.setScalar(pulse);me.position.set(x,.35,z);me.rotation.y+=dt*3;halo.position.set(x,.02,z);me.visible=inv<=0||Math.sin(t*40)>0;C.position.set(0,15,8);C.lookAt(0,0,.5)});
function hit(){hp--;inv=1.2;shake=.3;beep(120,.25,'sawtooth',.1);if(hp<=0){st='over';MIV.over(Math.floor(score));show(Math.floor(score)+' points','You lasted '+Math.floor(time)+' s, up to '+Math.round(bpm)+' BPM · tap to dance again');begin(start)}}
