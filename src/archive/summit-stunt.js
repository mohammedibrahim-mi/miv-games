S.background=new THREE.Color(0xbfe4ff);S.fog=new THREE.Fog(0xbfe4ff,30,90);lights(1.05);
function gy(x){const base=-x*.32+3*Math.sin(x*.05);const k=Math.floor(x/35),f=x/35-k;const ramp=k>0&&f>.72&&f<.9?Math.pow((f-.72)/.18,2)*3.2:0;return base+ramp+.5*Math.sin(x*.4)}
const ter=mkTerrain(gy,{top:0x9a7a4a,body:0x6a5a3a,deco:()=>{const g=new THREE.Group();const t=new THREE.Mesh(new THREE.ConeGeometry(1,3.4,7),mat(0x2f6b3a));t.position.y=.8;g.add(t);g.userData.dy=1.2;return g}});
const peaks=new THREE.Mesh(new THREE.ConeGeometry(40,50,5),mat(0xdfe8f2));peaks.position.set(30,-10,-80);S.add(peaks);
const bike=new THREE.Group();[[.75],[-.75]].forEach(([x])=>{const w=new THREE.Mesh(new THREE.TorusGeometry(.42,.07,8,18),mat(0x222222));w.position.set(x,.42,0);bike.add(w)});const fr=new THREE.Mesh(new THREE.BoxGeometry(1.5,.08,.08),mat(0x3dff8a));fr.position.y=.75;bike.add(fr);const rider=mkPerson(0xff3b30);S.remove(rider);rider.scale.setScalar(.6);rider.position.set(0,.6,0);rider.rotation.y=Math.PI/2;bike.add(rider);S.add(bike);
const ph=HillPhys(gy,{g:14,acc:5,brake:10,max:24,rev:-3,drag:.08,air:2.4});
let st='menu',best=0,style=0,lastAir=0,combo=0,time=0,bigAir=0;
function start(){ter.clear();ph.reset(2);best=0;style=0;combo=0;time=90;st='play';MIV.start()}
const ped=mkPedals();ped.B&&0;
show('Summit Stunt','Bomb down the mountain on your bike and hit the kickers for style points. Pedal (right/GAS) and brake (left/BRAKE); in the air the same buttons rotate you backwards or forwards for flips. Points come from air time, flips, speed and, above all, a clean landing: land with the wheels matching the slope or you crash. 90 seconds on the clock.');begin(start);
loop((dt,t)=>{let gas=0,brk=0;if(st==='play'){gas=keys.ArrowRight||keys.KeyD||ped.G?1:0;brk=keys.ArrowLeft||keys.KeyA||ped.B?1:0}
 if(st==='play'){time-=dt;ph.step(dt,gas,brk);best=Math.max(best,ph.x);
  if(ph.landed){const L=ph.landed;if(L.diff>.75||L.impact>17){st='over';shake=.5;beep(110,.5,'sawtooth',.1);const sc=Math.floor(style+best);MIV.over(sc);show(sc+' points','Crashed: '+(L.diff>.75?'bad landing angle':'landed too hard')+' · tap to ride again');begin(start)}
   else if(L.air>.45){const flips=Math.floor(Math.abs(L.rot)/(Math.PI*2-.7));const clean=1-L.diff/.75;const sp=Math.hypot(ph.vx,ph.vy);const g=Math.round((L.air*40+flips*250+sp*3)*(.5+clean));combo++;style+=g*Math.min(3,combo);MIV.score(Math.floor(style+best));say((flips?flips+'× '+(L.rot>0?'BACKFLIP':'FRONTFLIP')+' ':'Air ')+'+'+g*Math.min(3,combo)+(clean>.8?' · PERFECT':''),flips?'#ff4fd8':'#3dff8a',1100);beep(700+flips*200,.2,'triangle')}}
  if(ph.ground&&Math.abs(wrapA(ph.ang-Math.atan(slopeOf(gy,ph.x))))>1.3&&st==='play'){st='over';const sc=Math.floor(style+best);MIV.over(sc);show(sc+' points','Wiped out · tap to ride again');begin(start)}
  if(ph.ground&&Math.hypot(ph.vx,ph.vy)<2)combo=0;
  if(time<=0&&st==='play'){st='over';const sc=Math.floor(style+best);MIV.over(sc);show(sc+' points','Run complete: '+Math.floor(best)+' m and '+Math.floor(style)+' style · tap to ride again');begin(start)}
  ter.update(ph.x);hud.textContent='Style '+Math.floor(style)+'   ·   '+Math.floor(best)+' m   ·   '+Math.round(Math.hypot(ph.vx,ph.vy)*3.6)+' km/h   ·   Combo ×'+Math.min(3,Math.max(1,combo))+'   ·   '+Math.ceil(time)+' s'}
 bike.position.set(ph.x,ph.y,0);bike.rotation.z=ph.ang;peaks.position.x=ph.x+30;peaks.position.y=ph.y-10;C.position.set(ph.x+3,ph.y+4,15);C.lookAt(ph.x+4,ph.y,0)});
