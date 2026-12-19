S.background=new THREE.Color(0xeaf2ff);lights(1.05);
const MAP=['#############','#...#...#...#','#.#.#.#.#.#.#','#...........#','###.##.##.###','#...........#','#.#.#.#.#.#.#','#...#...#...#','##.#######.##','#...........#','#############'];
const H=MAP.length,W=MAP[0].length,CS=3;const grp=new THREE.Group();S.add(grp);
function wp(i,j){return new THREE.Vector3((i-W/2+.5)*CS,0,(j-H/2+.5)*CS)}function solid(x,z){const i=Math.floor(x/CS+W/2),j=Math.floor(z/CS+H/2);return i<0||j<0||i>=W||j>=H||MAP[j][i]==='#'}
const fl=new THREE.Mesh(new THREE.PlaneGeometry(W*CS,H*CS),mat(0xc8d0d8));fl.rotation.x=-Math.PI/2;grp.add(fl);for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(MAP[j][i]==='#'){const w=new THREE.Mesh(new THREE.BoxGeometry(CS,2.6,CS),mat(0xf2e6c8));w.position.copy(wp(i,j)).setY(1.3);grp.add(w)}
let spots=[],lockers=[],mon,st='menu',p=new THREE.Vector3(),done=0,hidden=null,prog=0,susp=0,score=0,level=1,time=0;
const PR=['Whoopee cushion','Fake spider','Glitter bomb','Rubber chicken','Confetti cannon','Googly eyes'];
function build(){spots.forEach(s=>grp.remove(s.m));lockers.forEach(l=>grp.remove(l.m));spots=[];lockers=[];const free=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(MAP[j][i]==='.')free.push([i,j]);free.sort(()=>Math.random()-.5);
 for(let k=0;k<3+level;k++){const [i,j]=free.pop();const m=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.08,20),new THREE.MeshBasicMaterial({color:0xff4fd8}));m.position.copy(wp(i,j)).setY(.05);grp.add(m);spots.push({m:m,done:false,name:PR[k%PR.length]})}
 for(let k=0;k<6;k++){const [i,j]=free.pop();const m=new THREE.Mesh(new THREE.BoxGeometry(1,2.2,.8),mat(0x2f7bff));m.position.copy(wp(i,j)).setY(1.1);m.position.x+=.9;grp.add(m);lockers.push({m:m})}
 if(!mon){mon=mkPerson(0xff9f1c,0,1);const sash=new THREE.Mesh(new THREE.BoxGeometry(.55,.12,.42),mat(0xffd23f));sash.position.y=1.3;mon.add(sash);const cone=new THREE.Mesh(new THREE.ConeGeometry(2.4,8,16,1,true),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}));cone.rotation.x=Math.PI/2;cone.position.set(0,.3,-4);mon.add(cone);mon.userData.cone=cone}
 mon.userData.s={x:wp(11,9).x,z:wp(11,9).z,h:0,tgt:null};p.copy(wp(1,1));done=0;hidden=null;prog=0;susp=0;time=120}
function sees(){const m=mon.userData.s;const dx=p.x-m.x,dz=p.z-m.z,d=Math.hypot(dx,dz);if(d>8||hidden)return false;if(Math.abs(wrapA(Math.atan2(dx,-dz)-m.h))>.5)return false;for(let k=1;k<d/.4;k++){const t=k*.4/d;if(solid(m.x+dx*t,m.z+dz*t))return false}return true}
const pl=mkPerson(0x3dff8a);pl.scale.setScalar(.85);
function act(){if(st!=='play')return;if(hidden){hidden=null;pl.visible=true;say('Out of the locker','#ffffff',500);return}const l=lockers.find(l=>l.m.position.distanceTo(p.clone().setY(1.1))<1.6);if(l){hidden=l;pl.visible=false;beep(300,.1,'square',.05);say('Hiding in a locker…','#7fd4ff',700)}}
addEventListener('keydown',e=>{if(e.code==='KeyH'||e.code==='KeyE')act()});const hb=btnBar([['🚪 Hide / unhide',()=>act(),'#7fd4ff']],'right:12px;bottom:14px');hb.children[0].addEventListener('pointerdown',e=>e.stopPropagation());
function start(){level=1;score=0;st='play';MIV.start();build()}
show('Hallway Hide','Sneak around the school setting up harmless pranks while the hall monitor patrols. Stand still on a pink spot for two seconds to plant a prank. If the monitor\'s yellow gaze lands on you, suspicion rises; duck into a blue locker (H/E or the button) to hide until they pass. Plant every prank before the bell. Move with WASD/arrows or drag.');begin(start);
loop((dt,t)=>{if(st==='play'){time-=dt;const j=hidden?{x:0,z:0}:joy();const nx=p.x+j.x*dt*5,nz=p.z+j.z*dt*5;if(!solid(nx+Math.sign(j.x)*.35,p.z))p.x=nx;if(!solid(p.x,nz+Math.sign(j.z)*.35))p.z=nz;
  const sp=spots.find(s=>!s.done&&s.m.position.distanceTo(p.clone().setY(.05))<.9);if(sp&&Math.hypot(j.x,j.z)<.1&&!hidden){prog+=dt;sp.m.scale.setScalar(1+prog*.3);if(prog>=2){sp.done=true;sp.m.material.color.set(0x3dff8a);prog=0;done++;score+=100;MIV.score(score);say(sp.name+' planted!','#3dff8a',800);beep(900,.15,'triangle')}}else prog=0;
  const m=mon.userData.s;if(!m.tgt||Math.hypot(m.tgt.x-m.x,m.tgt.z-m.z)<.4){const i=Math.floor(m.x/CS+W/2),jj=Math.floor(m.z/CS+H/2);const nb=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>MAP[jj+b]&&MAP[jj+b][i+a]==='.');const d=nb[Math.floor(Math.random()*nb.length)];const w=wp(i+d[0],jj+d[1]);m.tgt={x:w.x,z:w.z}}
  const see=sees();if(see){susp+=dt*(1.4-Math.hypot(p.x-m.x,p.z-m.z)/8);m.tgt={x:p.x,z:p.z}}else susp=Math.max(0,susp-dt*.3);
  const dx=m.tgt.x-m.x,dz=m.tgt.z-m.z,dd=Math.hypot(dx,dz);if(dd>.05){m.h+=wrapA(Math.atan2(dx,-dz)-m.h)*Math.min(1,dt*5);const v=(susp>.4?3.4:2.2)*dt;m.x+=dx/dd*Math.min(v,dd);m.z+=dz/dd*Math.min(v,dd)}
  mon.position.set(m.x,0,m.z);mon.rotation.y=-m.h;mon.userData.cone.material.color.set(susp>.4?0xff5a5f:0xffd23f);
  if(susp>=1||(!hidden&&Math.hypot(p.x-m.x,p.z-m.z)<.8)){st='over';beep(300,.4,'square',.06);MIV.over(score);show(score+' points','"Detention!" The hall monitor caught you · tap to try again');begin(start)}
  if(done===spots.length){const g=200+Math.round(time)*3;score+=g;MIV.score(score);say('All pranks set! +'+g+' · next floor','#ffd23f',1500);beep(1046,.3,'triangle');level++;build()}
  if(time<=0&&st==='play'){st='over';MIV.over(score);show(score+' points','The bell rang · tap to prank again');begin(start)}
  hud.textContent='Floor '+level+'   ·   Pranks '+done+'/'+spots.length+'   ·   Score '+score+'   ·   '+Math.ceil(time)+' s   ·   '+(hidden?'HIDDEN':susp>.4?'⚠ "Who\'s there?"':'Unseen')+(prog>0?'   ·   Planting '+Math.round(prog/2*100)+'%':'')}
 pl.position.copy(p);C.position.set(p.x,15,p.z+9);C.lookAt(p.x,0,p.z)});
