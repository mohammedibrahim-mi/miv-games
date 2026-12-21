S.background=new THREE.Color(0xf6e2cc);lights(1.1);
const ROOMS=[
 {name:'Nursery',plats:[[0,0,40,1,0xc89a6a],[6,2.8,6,.4,0xff9fc8],[14,5.6,5,.4,0xffd23f]],gap:{x:28,top:1.2,w:2},crate:{x:39.5,w:1},keyP:[16,6.8],door:36,mush:[[2,'grow'],[25,'shrink']]},
 {name:'Kitchen',plats:[[0,0,40,1,0xa8c8a8],[22,4.8,5,.4,0xffffff]],gap:{x:8,top:1.1,w:2},crate:{x:16,w:2},keyP:[24,6],door:36,mush:[[3,'shrink'],[12,'grow']]},
 {name:'Attic',plats:[[0,0,40,1,0x9a8a7a],[6,2.8,4,.4,0x8a6a4a],[12,5.6,4,.4,0x8a6a4a],[18,8.4,4,.4,0x8a6a4a]],gap:{x:32,top:1.1,w:2},crate:{x:39.5,w:1},keyP:[20,9.6],door:37,mush:[[2,'grow'],[28.5,'shrink']]}];
let room=0,grp=new THREE.Group(),st='menu',p=new THREE.Vector3(),v=new THREE.Vector3(),big=false,scale=.5,hasKey=false,crate=null,gapM=null,keyM=null,doorM=null,mush=[],score=0,time=0,ground=false;S.add(grp);
const hero=mkPerson(0x2f7bff);
function build(){while(grp.children.length)grp.remove(grp.children[0]);const R=ROOMS[room];const wall=new THREE.Mesh(new THREE.PlaneGeometry(60,30),mat(0xf2d8c0));wall.position.set(20,10,-2);grp.add(wall);
 R.plats.forEach(([x,y,w,h,c])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,3),mat(c));m.position.set(x+w/2,y-h/2,0);grp.add(m)});
 gapM=new THREE.Group();const wl=new THREE.Mesh(new THREE.BoxGeometry(R.gap.w,10,3),mat(0xd8b898));wl.position.set(R.gap.x,R.gap.top+5,0);const hole=new THREE.Mesh(new THREE.BoxGeometry(R.gap.w+.1,R.gap.top,1.2),mat(0x2a1a10));hole.position.set(R.gap.x,R.gap.top/2,0);gapM.add(wl,hole);grp.add(gapM);
 crate={x:R.crate.x,w:R.crate.w,m:new THREE.Mesh(new THREE.BoxGeometry(R.crate.w,R.crate.w,2.5),mat(0xb07a3a))};crate.m.position.set(crate.x,R.crate.w/2,0);grp.add(crate.m);
 keyM=new THREE.Mesh(new THREE.TorusGeometry(.35,.12,8,16),mat(0xffd23f,{emissive:0x553300}));keyM.position.set(R.keyP[0],R.keyP[1],0);grp.add(keyM);
 doorM=new THREE.Mesh(new THREE.BoxGeometry(2,4,.3),mat(0x8a3a2a));doorM.position.set(R.door,2,-1);grp.add(doorM);
 mush=R.mush.map(([x,k])=>{const g=new THREE.Group();const st_=new THREE.Mesh(new THREE.CylinderGeometry(.2,.25,.6,8),mat(0xffffff));st_.position.y=.3;const cap=new THREE.Mesh(new THREE.SphereGeometry(.55,12,8,0,6.3,0,1.6),mat(k==='grow'?0xff3b30:0x2f7bff));cap.position.y=.6;g.add(st_,cap);g.position.set(x,0,.8);grp.add(g);return{x:x,k:k,g:g}});
 p.set(1,0,0);v.set(0,0,0);hasKey=false;big=false;scale=.5;time=60;say('Room '+(room+1)+': the '+R.name,'#ffd23f',1200)}
function plats(){const R=ROOMS[room];const out=R.plats.map(([x,y,w])=>({x0:x,x1:x+w,y:y}));out.push({x0:crate.x-crate.w/2,x1:crate.x+crate.w/2,y:crate.w});return out}
function jump(){if(st==='play'&&ground){v.y=big?11:7.5;beep(600,.05,'triangle',.05)}}
addEventListener('keydown',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code))jump()});const pads=btnBar([['◀',()=>{},'#ffffff'],['▶',()=>{},'#ffffff'],['JUMP',()=>jump(),'#ffd23f']],'left:12px;right:12px;bottom:14px;justify-content:space-between');const hold={};[...pads.children].forEach((b,i)=>{b.style.minWidth='64px';b.style.minHeight='58px';b.addEventListener('pointerdown',e=>{e.stopPropagation();hold[i]=1});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>hold[i]=0))});
function start(){room=0;score=0;st='play';MIV.start();build()}
show('Tiny House Escape','You are trapped in a giant dollhouse! Step on RED mushrooms to grow big (jump higher and push heavy crates) and BLUE ones to shrink (fit through mouse holes in walls). Grab the golden key in each room and reach the door. Arrows/A-D or the buttons to move, Space/Up to jump. Three rooms to escape.');begin(start);
loop((dt,t)=>{pads.style.display=st==='play'?'flex':'none';if(st==='play'){time-=dt;const R=ROOMS[room];const mv=(keys.ArrowRight||keys.KeyD||hold[1]?1:0)-(keys.ArrowLeft||keys.KeyA||hold[0]?1:0);v.x=mv*(big?5:4);v.y-=20*dt;const prevY=p.y;let nx=p.x+v.x*dt;const hw=big?.5:.2,hh=big?2:1;
  if(Math.abs(nx-R.gap.x)<R.gap.w/2+hw&&(p.y+hh>R.gap.top||big)){nx=p.x;if(big&&Math.random()<.02)say('Too big for that hole!','#ff9f43',600)}
  if(Math.abs(nx-crate.x)<crate.w/2+hw&&p.y<crate.w-.1){if(big){crate.x+=v.x*dt;crate.m.position.x=crate.x;if(Math.random()<.1)beep(90,.05,'sawtooth',.03)}else nx=p.x}
  p.x=Math.max(0,Math.min(39,nx));p.y+=v.y*dt;ground=false;for(const pl of plats()){if(p.x>pl.x0-hw&&p.x<pl.x1+hw&&prevY>=pl.y-.05&&p.y<=pl.y){p.y=pl.y;v.y=0;ground=true}}if(p.y<0){p.y=0;v.y=0;ground=true}
  mush.forEach(m=>{if(Math.abs(m.x-p.x)<.7&&p.y<1){const want=m.k==='grow';if(want!==big){big=want;beep(want?300:900,.3,'sine',.07);say(want?'GROW!':'shrink…','#ffffff',500)}}});scale+=((big?1.1:.5)-scale)*Math.min(1,dt*6);
  if(!hasKey&&Math.abs(keyM.position.x-p.x)<.9&&Math.abs(keyM.position.y-(p.y+hh/2))<hh/2+.6){hasKey=true;keyM.visible=false;beep(1200,.15,'triangle');say('Got the key!','#ffd23f',700)}
  if(hasKey&&Math.abs(R.door-p.x)<1&&p.y<1){const g=200+Math.round(time)*5;score+=g;MIV.score(score);beep(1046,.3,'triangle');if(room>=2){st='over';MIV.over(score);show('You escaped the dollhouse!',score+' points · tap to play again');begin(start)}else{say('Next room! +'+g,'#3dff8a',1000);room++;build()}}
  if(time<=0&&st==='play'){st='over';MIV.over(score);show(score+' points','Out of time in the '+R.name+' · tap to try again');begin(start)}
  hud.textContent='Room '+(room+1)+'/3: '+R.name+'   ·   '+(hasKey?'🔑 Key! Go to the door':'Find the golden key')+'   ·   You are '+(big?'BIG':'small')+'   ·   '+Math.ceil(time)+' s'}
 hero.position.copy(p);hero.scale.setScalar(scale);hero.rotation.y=v.x>0?Math.PI/2:v.x<0?-Math.PI/2:0;if(keyM)keyM.rotation.y+=dt*3;C.position.set(p.x+2,p.y+4,16);C.lookAt(p.x+2,p.y+2.5,0)});
