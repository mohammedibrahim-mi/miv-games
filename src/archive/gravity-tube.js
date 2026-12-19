S.background=new THREE.Color(0x07040f);S.fog=new THREE.Fog(0x07040f,20,95);
S.add(new THREE.AmbientLight(0xffffff,.45));const pl=new THREE.PointLight(0xff4fd8,2,26);S.add(pl);
const RAD=4,SEG=20,NS=8,segs=[];
const tubeG=new THREE.CylinderGeometry(RAD,RAD,SEG,24,1,true);tubeG.rotateX(Math.PI/2);
const ringG=new THREE.TorusGeometry(RAD-.03,.045,6,48);
for(let i=0;i<NS;i++){const g=new THREE.Group();g.add(new THREE.Mesh(tubeG,new THREE.MeshStandardMaterial({color:i%2?0x1b1038:0x241449,side:THREE.BackSide,flatShading:true})));for(let k=0;k<4;k++){const r=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:k%2?0x35e0ff:0xff4fd8}));r.position.z=-SEG/2+k*SEG/4;g.add(r)}g.position.z=-i*SEG;S.add(g);segs.push(g)}
const me=new THREE.Mesh(new THREE.IcosahedronGeometry(.33,0),mat(0x35e0ff,{emissive:0x0b5a70}));S.add(me);
const obG=new THREE.BoxGeometry(1.3,1.2,1),obM=mat(0xff3355,{emissive:0x661020}),geG=new THREE.OctahedronGeometry(.3),geM=mat(0xffe14d,{emissive:0x8a6a00});
let st='menu',th=0,z=0,dist=0,gems=0,obs=[],nextZ=-30;
function place(o){o.m.position.set(Math.sin(o.th)*(RAD-.62),-Math.cos(o.th)*(RAD-.62),o.z);o.m.rotation.z=o.th}
function spawn(){while(nextZ>z-130){const n=1+Math.floor(Math.random()*Math.min(4,1+dist/400));for(let i=0;i<n;i++){const o={th:Math.random()*Math.PI*2,z:nextZ,gem:false,m:new THREE.Mesh(obG,obM)};place(o);S.add(o.m);obs.push(o)}if(Math.random()<.45){const o={th:Math.random()*Math.PI*2,z:nextZ-3,gem:true,m:new THREE.Mesh(geG,geM)};place(o);S.add(o.m);obs.push(o)}nextZ-=Math.max(6,13-dist*.006)}}
function reset(){obs.forEach(o=>S.remove(o.m));obs=[];th=0;z=0;dist=0;gems=0;nextZ=-30;segs.forEach((g,i)=>g.position.z=-i*SEG);spawn();hud.textContent='0'}
function start(){reset();st='play';MIV.start()}
reset();show('Gravity Tube','Left/Right or hold either side of the screen. Run on any wall; down is wherever you stand.');begin(start);
loop(dt=>{
 if(st==='play'){const spd=Math.min(36,14+dist*.02);z-=spd*dt;dist+=spd*dt;
  let s=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(P.down)s=P.x>0?1:-1;th+=s*2.9*dt;
  spawn();
  for(const o of obs){if(Math.abs(o.z-z)<.8){const da=Math.atan2(Math.sin(o.th-th),Math.cos(o.th-th));if(Math.abs(da)<(o.gem?.42:.3)){if(o.gem){o.dead=1;gems++;beep(990,.08,'triangle')}else{st='over';shake=.5;beep(90,.6,'sawtooth',.12);const sc=Math.floor(dist)+gems*25;MIV.over(sc);show('Score '+sc,'Tap to run again');begin(start);break}}}}
  obs=obs.filter(o=>{if(o.dead||o.z>z+6){S.remove(o.m);return false}return true});
  segs.forEach(g=>{if(g.position.z-SEG/2>z+8)g.position.z-=NS*SEG});
  const sc=Math.floor(dist)+gems*25;hud.textContent=sc;MIV.score(sc)}
 obs.forEach(o=>{if(o.gem)o.m.rotation.y+=dt*3});
 me.position.set(Math.sin(th)*(RAD-.55),-Math.cos(th)*(RAD-.55),z);me.rotation.x-=dt*8;
 C.up.set(-Math.sin(th),Math.cos(th),0);C.position.set(Math.sin(th)*1.5,-Math.cos(th)*1.5,z+4.5);C.lookAt(Math.sin(th)*1.1,-Math.cos(th)*1.1,z-12);
 pl.position.set(0,0,z-2)});