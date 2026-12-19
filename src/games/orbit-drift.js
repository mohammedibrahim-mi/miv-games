S.background=new THREE.Color(0xffc49a);S.fog=new THREE.Fog(0xffc49a,16,42);lights(1);
const cells=[],map={};let gx=0,gz=0,gd='z',gi=0,idx=0;
const tg=new THREE.BoxGeometry(1,.4,1),tm=[mat(0x6b5bd6),mat(0x7d6ee6)],gg=new THREE.OctahedronGeometry(.22),gm=mat(0x3ef0c0,{emissive:0x1a8a70});
function add(x,z){const m=new THREE.Mesh(tg,tm[gi%2]);m.position.set(x,-.2,z);S.add(m);const c={x:x,z:z,i:gi++,m:m};if(gi>8&&Math.random()<.12){c.gem=new THREE.Mesh(gg,gm);c.gem.position.set(x,.5,z);S.add(c.gem)}cells.push(c);map[x+','+z]=c}
function gen(){while(cells[cells.length-1].i<idx+50){const run=2+Math.floor(Math.random()*4);for(let k=0;k<run;k++){if(gd==='z')gz++;else gx++;add(gx,gz)}gd=gd==='z'?'x':'z'}}
const car=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.5,.25,.8),mat(0xff3b5c));body.position.y=.2;const cab=new THREE.Mesh(new THREE.BoxGeometry(.4,.2,.38),mat(0xffffff));cab.position.set(0,.42,-.06);car.add(body,cab);S.add(car);
let st='menu',dir='z',bonus=0,vy=0,rot=0;
function reset(){cells.forEach(c=>{S.remove(c.m);if(c.gem)S.remove(c.gem)});cells.length=0;for(const k in map)delete map[k];gi=0;idx=0;for(let k=0;k<12;k++)add(0,k);gx=0;gz=11;gd='z';gen();car.position.set(0,0,0);car.rotation.set(0,0,0);dir='z';rot=0;bonus=0;vy=0;hud.textContent='0'}
function start(){reset();st='play';MIV.start()}
function flip(){if(st!=='play'||!ok())return;dir=dir==='z'?'x':'z';beep(dir==='z'?520:620,.05,'triangle',.06)}
addEventListener('pointerdown',flip);addEventListener('keydown',e=>{if(e.code==='Space')flip()});
reset();show('Orbit Drift','Tap or Space to switch drift direction. Stay on the sky road and grab gems.');begin(start);
loop(dt=>{
 if(st==='play'){const spd=Math.min(9,4+idx*.025);if(dir==='z')car.position.z+=spd*dt;else car.position.x+=spd*dt;
  const c=map[Math.round(car.position.x)+','+Math.round(car.position.z)];
  if(!c){st='fall';vy=0;beep(150,.4,'sawtooth',.1);shake=.15}
  else{if(c.i>idx){idx=c.i;gen();while(cells[0].i<idx-8){const o=cells.shift();S.remove(o.m);if(o.gem)S.remove(o.gem);delete map[o.x+','+o.z]}}
   if(c.gem){S.remove(c.gem);c.gem=null;bonus+=5;beep(880,.1,'triangle')}
   hud.textContent=idx+bonus;MIV.score(idx+bonus)}}
 if(st==='fall'){vy-=20*dt;car.position.y+=vy*dt;car.rotation.z+=dt*3;if(car.position.y<-8){st='over';MIV.over(idx+bonus);show('Score '+(idx+bonus),'Tap to drive again');begin(start)}}
 const tr=dir==='z'?0:Math.PI/2;rot+=(tr-rot)*Math.min(1,dt*8);car.rotation.y=rot-(tr-rot)*.7;
 cells.forEach(c=>{if(c.gem)c.gem.rotation.y+=dt*2});
 const p=car.position;C.position.set(p.x-5,8,p.z-5);C.lookAt(p.x+2,0,p.z+2)});