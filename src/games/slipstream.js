S.background=new THREE.Color(0x87c8ff);S.fog=new THREE.Fog(0x87c8ff,60,220);lights(1.1);
function TP(u){return new THREE.Vector3(70*Math.cos(u)+18*Math.cos(2*u),0,45*Math.sin(u)-10*Math.sin(3*u))}
const NS=400,TW=12;const pts=[],tans=[],nors=[],cum=[0];for(let i=0;i<=NS;i++){const u=i/NS*Math.PI*2;pts.push(TP(u))}for(let i=0;i<NS;i++){const t=pts[i+1].clone().sub(pts[i]);tans.push(t.clone().normalize());nors.push(new THREE.Vector3(-t.z,0,t.x).normalize());cum.push(cum[i]+t.length())}const LEN=cum[NS];
const g=new THREE.BufferGeometry();const vs=[],idx=[];for(let i=0;i<=NS;i++){const k=i%NS;const p=pts[i],n=nors[k];vs.push(p.x+n.x*TW/2,.02,p.z+n.z*TW/2,p.x-n.x*TW/2,.02,p.z-n.z*TW/2);if(i<NS)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}g.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));g.setIndex(idx);g.computeVertexNormals();
S.add(new THREE.Mesh(g,mat(0x444852,{side:THREE.DoubleSide})));const grass=new THREE.Mesh(new THREE.PlaneGeometry(500,500),mat(0x5cb85c));grass.rotation.x=-Math.PI/2;grass.position.y=-.02;S.add(grass);
for(let i=0;i<NS;i+=4){[1,-1].forEach(s=>{const k=new THREE.Mesh(new THREE.BoxGeometry(1.2,.12,.5),mat((i/4)%2?0xff3b30:0xffffff));const p=pts[i],n=nors[i];k.position.set(p.x+n.x*s*(TW/2+.4),.06,p.z+n.z*s*(TW/2+.4));k.lookAt(p.x+n.x*s*10,.06,p.z+n.z*s*10);S.add(k)})}
const startL=new THREE.Mesh(new THREE.PlaneGeometry(TW,1.5),new THREE.MeshBasicMaterial({color:0xffffff}));startL.rotation.x=-Math.PI/2;startL.position.copy(pts[0]).setY(.04);startL.rotation.z=Math.atan2(tans[0].x,tans[0].z);S.add(startL);
const stands=new THREE.Mesh(new THREE.BoxGeometry(40,6,8),mat(0x9aa0ad));stands.position.set(0,3,-70);S.add(stands);
function sAt(d){d=((d%LEN)+LEN)%LEN;let lo=0,hi=NS;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=d)lo=m;else hi=m}const f=(d-cum[lo])/(cum[lo+1]-cum[lo]);return{p:pts[lo].clone().lerp(pts[lo+1],f),t:tans[lo],n:nors[lo],i:lo}}
function curv(d){const a=sAt(d).t,b=sAt(d+12).t;return Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z)}
function carM(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.6,.5,3.6),mat(c,{roughness:.3}));b.position.y=.45;const w=new THREE.Mesh(new THREE.BoxGeometry(2,.1,.6),mat(0x141a3a));w.position.set(0,.85,1.6);const ck=new THREE.Mesh(new THREE.BoxGeometry(.8,.4,1),mat(0x141a3a));ck.position.set(0,.8,-.2);g.add(b,w,ck);S.add(g);return g}
const CARS=[[0xffd23f,'You'],[0xff3b30,'Rosso'],[0x2f7bff,'Bleu'],[0x3dff8a,'Verde'],[0xff9f1c,'Arancia'],[0xb46cff,'Viola']];
let cars=[],st='menu',boost=0,boosting=0,race=0,laps=3,drafting=0,finished=[];
function reset(){cars.forEach(c=>S.remove(c.g));cars=CARS.map((c,i)=>({g:carM(c[0]),name:c[1],d:-(i*7)-4,x:(i%2?-2.5:2.5),v:0,me:i===0,skill:.9+Math.random()*.12,lane:(Math.random()-.5)*6,fin:0}));boost=0;boosting=0;race=0;finished=[]}
const bb=btnBar([['🔥 BOOST',()=>{if(boost>=.25&&st==='play'){boosting=boost*3.2;boost=0;beep(200,.4,'sawtooth',.06)}},'#ff9f43']],'right:12px;bottom:14px');bb.children[0].style.minHeight='60px';bb.children[0].addEventListener('pointerdown',e=>e.stopPropagation());
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ShiftLeft')bb.children[0].onclick()});
function start(){reset();st='count';race=-3;MIV.start()}
reset();show('Slipstream','Three laps against five rivals. Your car accelerates by itself: steer with left/right (or drag). Tuck in right behind a rival to draft: the air is easier there and your BOOST meter fills. Fire boost (Space or button) on a straight to blast past. Corners have a speed limit; take them too fast and you drift wide onto the kerbs.');begin(start);
const tmp=new THREE.Vector3();
loop((dt,t)=>{if(st==='count'){race+=dt;if(Math.floor(race-dt)!==Math.floor(race))beep(race>=0?880:440,.2,'square',.06);hud.textContent=race<0?'Starting in '+Math.ceil(-race)+'…':'GO!';if(race>=0)st='play'}
 if(st==='play'){race+=dt;const me=cars[0];let s=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(P.down)s=Math.max(-1,Math.min(1,(P.sx-P.ox)/50));
  drafting=0;cars.forEach(c=>{if(c.fin)return;const k=Math.abs(curv(c.d+8));const lim=34-k*90;let top=c.me?36:33*c.skill+Math.min(3,(cars[0].d-c.d)*.03);
   const ahead=cars.find(o=>o!==c&&o.d-c.d>1.5&&o.d-c.d<12&&Math.abs(o.x-c.x)<1.6);if(ahead){top+=3;if(c.me)drafting=1}if(c.me&&boosting>0){top+=9;boosting-=dt}
   if(!c.me){const tl=Math.max(-4.5,Math.min(4.5,-Math.sign(curv(c.d+20))*3.5+c.lane));const blk=cars.find(o=>o!==c&&o.d-c.d>0&&o.d-c.d<6&&Math.abs(o.x-c.x)<1.8);c.x+=((blk?c.x+(c.x>blk.x?1:-1)*2:tl)-c.x)*dt*1.5}
   else c.x+=s*dt*7;
   if(c.v>lim){c.x+=Math.sign(curv(c.d+8))*-1*(c.v-lim)*dt*.5}c.v+=(top-c.v)*dt*(c.v<top?.35:1.2);if(Math.abs(c.x)>TW/2-.8){c.x=Math.sign(c.x)*(TW/2-.8);c.v*=1-dt*1.5;if(c.me)shake=.04}
   c.d+=c.v*dt;if(c.d>=LEN*laps&&!c.fin){c.fin=1;finished.push(c);if(c.me){st='over';const pos=finished.length;const sc=Math.max(0,(7-pos)*150-Math.floor(race));MIV.over(sc);show(['','1st place!','2nd place','3rd place','4th place','5th place','6th place'][pos],'Race time '+race.toFixed(1)+' s · tap to race again');begin(start)}}});
  for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j];if(Math.abs(a.d-b.d)<3.6&&Math.abs(a.x-b.x)<1.7){const push=(1.7-Math.abs(a.x-b.x))/2*Math.sign(a.x-b.x||1);a.x+=push;b.x-=push;if(a.d>b.d){b.v*=.98}else a.v*=.98;if(a.me||b.me)beep(150,.04,'square',.04)}}
  if(drafting)boost=Math.min(1,boost+dt*.22);const pos=1+cars.filter(c=>c!==me&&c.d>me.d).length;MIV.score(Math.floor(me.d/10));
  hud.textContent='Lap '+Math.min(laps,1+Math.floor(Math.max(0,me.d)/LEN))+'/'+laps+'   ·   Position '+pos+'/6   ·   '+Math.round(me.v*3.6)+' km/h   ·   Boost '+Math.round(boost*100)+'%'+(drafting?'   ·   DRAFTING':'')+(boosting>0?'   ·   🔥':'')}
 cars.forEach(c=>{const a=sAt(c.d);c.g.position.copy(a.p).addScaledVector(a.n,c.x);c.g.rotation.y=Math.atan2(a.t.x,a.t.z)});
 const me=cars[0],a=sAt(me.d);tmp.copy(me.g.position).addScaledVector(a.t,-8).setY(3.4);C.position.lerp(tmp,Math.min(1,dt*6));const la=sAt(me.d+10);C.lookAt(la.p.x+la.n.x*me.x*.5,1,la.p.z+la.n.z*me.x*.5);bb.children[0].style.opacity=boost>=.25?1:.5});
