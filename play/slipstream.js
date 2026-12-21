/* Slipstream: three laps of a neon street circuit; draft rivals to charge nitro. */
NR.night({fog:.0075});NR.post();
function TP(u){return new THREE.Vector3(70*Math.cos(u)+18*Math.cos(2*u),0,45*Math.sin(u)-10*Math.sin(3*u))}
const NS=400,TW=12;const pts=[],tans=[],nors=[],cum=[0];for(let i=0;i<=NS;i++){const u=i/NS*Math.PI*2;pts.push(TP(u))}for(let i=0;i<NS;i++){const t=pts[i+1].clone().sub(pts[i]);tans.push(t.clone().normalize());nors.push(new THREE.Vector3(-t.z,0,t.x).normalize());cum.push(cum[i]+t.length())}const LEN=cum[NS];
const pa=NR.path(pts.slice(0,NS).filter((p,i)=>i%4===0),true,2);NR.road(pa,{w:TW/2,lanes:1});NR.cityAlong(pa,{w:TW/2,step:12,archStep:90,R:260});
const sl=new THREE.Mesh(new THREE.PlaneGeometry(TW,1.6),new THREE.MeshBasicMaterial({map:NR.cv(128,16,(x,w,h)=>{for(let i=0;i<16;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#ffffff':'#120c22';x.fillRect(i*8,j*8,8,8)}}),toneMapped:false}));sl.rotation.x=-Math.PI/2;sl.position.copy(pts[0]).setY(.04);sl.rotation.z=Math.atan2(tans[0].x,tans[0].z);S.add(sl);
function sAt(d){d=((d%LEN)+LEN)%LEN;let lo=0,hi=NS;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=d)lo=m;else hi=m}const f=(d-cum[lo])/(cum[lo+1]-cum[lo]);return{p:pts[lo].clone().lerp(pts[lo+1],f),t:tans[lo],n:nors[lo],i:lo}}
function curv(d){const a=sAt(d).t,b=sAt(d+12).t;return Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z)}
const CARS=[[0x3a2a7a,NR.PAL.cyan,'You'],[0x7a1430,NR.PAL.red,'Rosso'],[0x14306a,NR.PAL.cyan,'Bleu'],[0x0f4a2a,NR.PAL.acid,'Verde'],[0x6a3a0a,NR.PAL.amber,'Arancia'],[0x4a1f6b,NR.PAL.magenta,'Viola']];
const models=CARS.map(c=>NR.car({color:c[0],accent:c[1]}));
const H=NR.hud.make({});H.show(false);H.mapPath([pts.map(p=>[p.x,p.z])],.8,TW);const pad=NR.pad({drift:false,gas:false});pad.show(false);
let cars=[],st='menu',boost=0,boosting=0,race=0,laps=3,drafting=0,finished=[],lastLap=1,dTimer=0;
function reset(){cars=CARS.map((c,i)=>({car:models[i],name:c[2],d:-(i*7)-4,x:(i%2?-2.5:2.5),v:0,me:i===0,skill:.9+Math.random()*.12,lane:(Math.random()-.5)*6,fin:0,px:0}));boost=0;boosting=0;race=0;finished=[];lastLap=1}
function fire(){if(boost>=.25&&st==='play'&&boosting<=0){boosting=boost*3.2;boost=0;beep(200,.4,'sawtooth',.06);H.big('NITRO','','#ff2fd6')}}
function start(){reset();st='count';race=-3;H.show(true);pad.show(true);NR.audio.start();NR.cam.reset();MIV.start()}
reset();show('Slipstream','Three laps against five rivals through the neon city. Your car accelerates by itself: steer with A/D or the arrows, S to brake. Tuck in right behind a rival to draft and charge nitro, then fire it with Shift on a straight. Corners have a speed limit; take them too fast and you slide wide.');begin(start);
loop((dt,t)=>{const inp=pad.read();
 if(st==='count'){race+=dt;if(Math.floor(race-dt)!==Math.floor(race))beep(race>=0?880:440,.2,'square',.06);if(Math.floor(race-dt)!==Math.floor(race))H.big(race<0?String(Math.ceil(-race)):'GO','',race<0?'#ffb13b':'#9dff3c');if(race>=0)st='play'}
 if(st==='play'){race+=dt;const me=cars[0];const s=inp.steer;if(inp.nitro)fire();
  drafting=0;cars.forEach(c=>{if(c.fin)return;const k=Math.abs(curv(c.d+8));const lim=34-k*90;let tp=c.me?(inp.brake?14:36):33*c.skill+Math.min(3,(cars[0].d-c.d)*.03);
   const ahead=cars.find(o=>o!==c&&o.d-c.d>1.5&&o.d-c.d<12&&Math.abs(o.x-c.x)<1.6);if(ahead){tp+=3;if(c.me)drafting=1}if(c.me&&boosting>0){tp+=9;boosting-=dt}
   c.px=c.x;if(!c.me){const tl=Math.max(-4.5,Math.min(4.5,-Math.sign(curv(c.d+20))*3.5+c.lane));const blk=cars.find(o=>o!==c&&o.d-c.d>0&&o.d-c.d<6&&Math.abs(o.x-c.x)<1.8);c.x+=((blk?c.x+(c.x>blk.x?1:-1)*2:tl)-c.x)*dt*1.5}
   else c.x+=s*dt*7;
   if(c.v>lim){c.x+=Math.sign(curv(c.d+8))*-1*(c.v-lim)*dt*.5}c.v+=(tp-c.v)*dt*(c.v<tp?.35:1.2);if(Math.abs(c.x)>TW/2-1){c.x=Math.sign(c.x)*(TW/2-1);c.v*=1-dt*1.5;if(c.me){shake=.05;if(Math.random()<.3)NR.sparks(c.car.g.position.clone().setY(.4),{x:0,z:0},0xffc46b,2)}}
   c.d+=c.v*dt;if(c.d>=LEN*laps&&!c.fin){c.fin=1;finished.push(c);if(c.me){st='over';const pos=finished.length;const sc=Math.max(0,(7-pos)*150-Math.floor(race));MIV.over(sc);H.show(false);pad.show(false);NR.audio.stop();NR.speed=NR.nitro=0;show(['','1st place!','2nd place','3rd place','4th place','5th place','6th place'][pos],'Race time '+race.toFixed(1)+' s · tap to race again');begin(start)}}});
  for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j];if(Math.abs(a.d-b.d)<4.4&&Math.abs(a.x-b.x)<1.9){const push=(1.9-Math.abs(a.x-b.x))/2*Math.sign(a.x-b.x||1);a.x+=push;b.x-=push;if(a.d>b.d){b.v*=.98}else a.v*=.98;if(a.me||b.me){beep(150,.04,'square',.04);shake=.08}}}
  if(drafting){boost=Math.min(1,boost+dt*.22);dTimer+=dt;if(dTimer>.6&&dTimer-dt<=.6)H.big('DRAFTING','NITRO CHARGING','#22e6ff')}else dTimer=0;
  const lap=Math.min(laps,1+Math.floor(Math.max(0,me.d)/LEN));if(lap!==lastLap){lastLap=lap;H.big(lap===laps?'FINAL LAP':'LAP '+lap,'','#ffb13b');NR.chime()}
  const pos=1+cars.filter(c=>c!==me&&c.d>me.d).length;MIV.score(Math.floor(me.d/10));
  hud.textContent='Lap '+lap+'/'+laps+'   ·   P'+pos+'/6'+(drafting?'   ·   DRAFT':'');
  const kmh=me.v*3.6,gb=NR.gearbox(kmh,1);NR.speed=Math.min(1,kmh/170);NR.nitro+=((boosting>0?1:0)-NR.nitro)*Math.min(1,dt*6);
  H.set({rpm:gb.rpm,kmh:kmh,gear:gb.gear,charge:boost,nitro:boosting>0,tcs:false,abs:inp.brake});NR.audio.set(gb.rpm,1,0,boosting>0?1:0,NR.speed)}
 cars.forEach(c=>{const a=sAt(c.d);const g=c.car.g;g.position.copy(a.p).addScaledVector(a.n,c.x);const lat=(c.x-c.px)/Math.max(dt,1e-3);g.rotation.y=Math.atan2(a.t.x,a.t.z)-Math.atan2(lat,Math.max(4,c.v))*.6;
  c.car.update(dt,{speed:c.v,steer:-Math.sign(lat)*Math.min(1,Math.abs(lat)/4),throttle:1,brake:c.me&&inp.brake,nitro:c.me&&boosting>0,yaw:curv(c.d)*2})});
 if(st==='menu'){const a=t*.08;C.position.set(Math.cos(a)*120,50,Math.sin(a)*120);C.lookAt(0,0,0)}
 else{const me=cars[0];NR.cam.chase(me.car,dt,{dist:6.8,h:2.3,yaw:curv(me.d)*3});H.map(me.car.g.position.x,me.car.g.position.z,me.car.g.rotation.y,null,(x,sc)=>{cars.forEach((c,i)=>{if(!i)return;x.fillStyle='#ffb13b';x.beginPath();x.arc(c.car.g.position.x,c.car.g.position.z,4/sc,0,7);x.fill()})})}});
