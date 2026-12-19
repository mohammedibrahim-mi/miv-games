S.background=new THREE.Color(0x7ec8ff);S.fog=new THREE.Fog(0x7ec8ff,30,70);lights(1);
for(let i=0;i<12;i++){const p=new THREE.Mesh(new THREE.PlaneGeometry(44,5),mat(i%2?0x4caf50:0x43a047));p.rotation.x=-Math.PI/2;p.position.set(0,0,8-i*5);S.add(p)}
const W=mat(0xffffff);const pg=new THREE.CylinderGeometry(.07,.07,2.44,10);
[-3.66,3.66].forEach(x=>{const p=new THREE.Mesh(pg,W);p.position.set(x,1.22,-16);S.add(p)});
const bar=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,7.46,10),W);bar.rotation.z=Math.PI/2;bar.position.set(0,2.44,-16);S.add(bar);
const net=new THREE.Mesh(new THREE.PlaneGeometry(7.32,2.44,14,5),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.5}));net.position.set(0,1.22,-17.2);S.add(net);
const keeper=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.8,.4),mat(0xff8a1f));keeper.position.set(0,.9,-15.7);S.add(keeper);
const wall=new THREE.Group();for(let i=-1;i<=1;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.5,1.8,.4),mat(0x2f5bff));b.position.set(i*.6,.9,0);wall.add(b)}wall.position.z=-9;S.add(wall);
const rings=[-2.8,2.8].map(x=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.45,.06,8,28),mat(0xffe14d,{emissive:0x8a6a00}));r.position.set(x,1.85,-15.95);S.add(r);return r});
const ball=new THREE.Mesh(new THREE.IcosahedronGeometry(.22,1),mat(0xffffff));S.add(ball);
let st='menu',shots=0,goals=0,v=new THREE.Vector3(),ax=0,ft=0,res='',resT=0,pts=[],tt=0;
function rb(){ball.position.set(0,.22,0);v.set(0,0,0);ax=0;ft=0;res=''}
function hudT(){hud.textContent='Goals '+goals+'  ·  Shot '+Math.min(10,shots+1)+'/10'+(res?'   '+res:'')}
function reset(){shots=0;goals=0;rb();hudT()}
function start(){reset();st='aim';MIV.start()}
addEventListener('pointerdown',e=>{if(st==='aim'&&ok())pts=[{x:e.clientX,y:e.clientY}]});
addEventListener('pointermove',e=>{if(st==='aim'&&P.down&&pts.length)pts.push({x:e.clientX,y:e.clientY})});
addEventListener('pointerup',e=>{if(st!=='aim'||pts.length<3)return;const a=pts[0],b=pts[pts.length-1],dx=b.x-a.x,dy=b.y-a.y;if(dy>-30){pts=[];return}
 const mid=pts[Math.floor(pts.length/2)],m=mid.x-(a.x+b.x)/2,Wd=innerWidth,Hd=innerHeight;
 v.set(dx/Wd*14+m/Wd*22,Math.min(9,-dy/Hd*13),-22);ax=-m/Wd*95;st='fly';ft=0;pts=[];beep(220,.12,'square',.08)});
reset();show('Curve Kick','Swipe up from the ball. Bend your swipe to curve the shot around the wall. Hit a gold ring for 3 points.');begin(start);
C.position.set(0,1.7,5.5);
loop((dt,t)=>{tt+=dt;
 const lvl=Math.min(1,.4+shots*.08);keeper.position.x=Math.sin(tt*1.4+shots)*2.4*lvl;
 wall.visible=shots>=3;wall.position.x=Math.sin(tt*.9)*2;
 rings.forEach(r=>r.rotation.z+=dt);
 if(st==='fly'){ft+=dt;const pz=ball.position.z;v.x+=ax*dt;v.y-=9.8*dt;ball.position.addScaledVector(v,dt);ball.rotation.x-=dt*12;
  if(ball.position.y<.22){ball.position.y=.22;v.y*=-.45;v.x*=.9;v.z*=.9}
  if(!res&&wall.visible&&pz>-9&&ball.position.z<=-9){for(const b of wall.children){if(Math.abs(ball.position.x-(wall.position.x+b.position.x))<.42&&ball.position.y<1.9){res='Blocked';v.z*=-.3;v.x*=.3;beep(140,.15,'square');break}}}
  if(!res&&pz>-16&&ball.position.z<=-16){const x=ball.position.x,y=ball.position.y;
   if(Math.abs(x)<3.55&&y<2.35){if(Math.abs(x-keeper.position.x)<.78&&y<1.95){res='Saved';v.z*=-.3;beep(160,.2,'square')}
    else{let p=1;rings.forEach(r=>{if(Math.hypot(x-r.position.x,y-r.position.y)<.55)p=3});goals+=p;res=p===3?'Top bin! +3':'Goal!';shake=.15;beep(p===3?1046:784,.25,'triangle');v.multiplyScalar(.2);MIV.score(goals)}}
   else{res='Miss';beep(200,.2,'sine')}}
  hudT();
  if((res&&(resT+=dt)>1.1)||ft>3){resT=0;shots++;if(shots>=10){st='over';MIV.over(goals);show(goals+' points','Tap for another 10 shots');begin(start)}else{rb();st='aim'}hudT()}}
 C.position.x+=(ball.position.x*.3-C.position.x)*.05;C.lookAt(0,1.1,-16)});