S.background=new THREE.Color(0xffc98a);S.fog=new THREE.Fog(0xffc98a,30,90);lights(1);
function gy(x){return 4*Math.sin(x*.045)+2.2*Math.sin(x*.11+1)+.8*Math.sin(x*.27)}
const ter=mkTerrain(gy,{top:0xf0c27a,body:0xd9a45a});const ph=HillPhys(gy,{acc:10,max:20,g:13,air:2.6});const pd=mkPedals();
const bg=new THREE.Group();const fr=new THREE.Mesh(new THREE.BoxGeometry(2.2,.3,1.3),mat(0xff5a1f));fr.position.y=.75;const cage=new THREE.Mesh(new THREE.BoxGeometry(1.2,.9,1.2),new THREE.MeshBasicMaterial({color:0x222222,wireframe:true}));cage.position.set(-.2,1.35,0);const drv=new THREE.Mesh(new THREE.SphereGeometry(.26,10,8),mat(0xffd23f));drv.position.set(-.2,1.25,0);
const wh=[];[-.85,.85].forEach(x=>[.8,-.8].forEach(z=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.4,12),mat(0x1a1a1a));w.rotation.x=Math.PI/2;w.position.set(x,.55,z);bg.add(w);wh.push(w)}));bg.add(fr,cage,drv);S.add(bg);
const dust=[];for(let i=0;i<40;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.4,6,4),new THREE.MeshBasicMaterial({color:0xe8c27a,transparent:true,opacity:0}));S.add(d);dust.push({m:d,l:0})}let di=0;
let st='menu',time=0,pts=0,combo=1,nitro=1,best=0;
function reset(){ter.clear();ph.reset(2);time=60;pts=0;combo=1;nitro=1;best=0;ter.update(2)}
function start(){reset();st='play';MIV.start()}
reset();show('Dune Buggy','60 seconds of dune jumping. Right/D or GAS, Left/A or BRAKE (in the air they tilt you). Hold Space or Up for nitro. Points come from air time and clean landings: land parallel to the slope to keep your combo going.');begin(start);
loop(dt=>{let gas=keys.ArrowRight||keys.KeyD||pd.G?1:0,brk=keys.ArrowLeft||keys.KeyA||pd.B?1:0,nit=keys.Space||keys.ArrowUp||keys.KeyW;if(st!=='play'){gas=brk=0;nit=0}
 if(st==='play'){time-=dt;const useN=nit&&nitro>0;if(useN)nitro=Math.max(0,nitro-dt*.35);else nitro=Math.min(1,nitro+dt*.05);ph.o.max=useN?26:20;
  ph.step(dt,gas||(useN?1:0),brk,(s,h)=>{if(useN&&s.ground){s.vx+=Math.cos(s.ang)*9*h;s.vy+=Math.sin(s.ang)*9*h}});
  if(ph.landed){const L=ph.landed;if(L.diff>1.25){st='over';shake=.4;beep(100,.5,'sawtooth',.1);MIV.over(Math.round(pts));show(Math.round(pts)+' points','Rolled the buggy · tap to ride again');begin(start)}else if(L.air>.5){const clean=L.diff<.25,flip=Math.abs(L.rot)>5.6;const g=Math.round((L.air*40+(flip?200:0))*combo*(clean?1.5:1));pts+=g;best=Math.max(best,L.air);if(clean){combo=Math.min(8,combo+1);say((flip?'FLIP + ':'')+'Clean landing! +'+g+'  ×'+combo,'#3dff8a',900);beep(880,.15,'triangle')}else{combo=1;say('+'+g+' (rough landing)','#ffd23f',800);beep(300,.1,'square',.06)}MIV.score(Math.round(pts))}}
  if(ph.ground&&Math.abs(ph.vx)>6){const d=dust[di++%dust.length];d.l=1;d.m.position.set(ph.x-1.2,ph.y+.3,(Math.random()-.5)*1.2);d.m.scale.setScalar(.6)}
  if(time<=0&&st==='play'){st='over';MIV.over(Math.round(pts));show(Math.round(pts)+' points','Longest air '+best.toFixed(1)+' s · tap to ride again');begin(start)}
  hud.textContent=Math.round(pts)+' pts   ·   Combo ×'+combo+'   ·   Nitro '+Math.round(nitro*100)+'%   ·   '+Math.ceil(Math.max(0,time))+'s'+(!ph.ground?'   ·   AIR '+ph.air.toFixed(1):'');ter.update(ph.x)}
 dust.forEach(d=>{if(d.l>0){d.l-=dt*1.5;d.m.scale.multiplyScalar(1+dt*2);d.m.position.y+=dt*.6}d.m.material.opacity=Math.max(0,d.l*.5)});
 bg.position.set(ph.x,ph.y,0);bg.rotation.z=ph.ang;wh.forEach(w=>w.rotation.y-=ph.vx*dt*1.8);C.position.set(ph.x+4,ph.y+4.5,16);C.lookAt(ph.x+4,ph.y+1.5,0)});