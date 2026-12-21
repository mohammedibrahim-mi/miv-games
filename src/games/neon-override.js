/* Neon Override: endless night highway through a megacity. Steer, shoot drones, dodge lasers. NR kit for the city and car, AX kit for flow and effects. */
NR.night({fog:.0082});NR.post();AX.fx();
const V=THREE.Vector3,pa=NR.path([[0,0],[40,260],[-60,520],[80,760],[330,820],[520,640],[470,380],[600,140],[520,-150],[270,-230],[90,-190]],true,4);
NR.road(pa,{w:7,lanes:3});NR.cityAlong(pa,{w:7,density:1,archStep:115,step:12});
const HW=6.1,LN=[5.25,1.75,-1.75,-5.25],TC=[0xd8dbe6,0x1d2a44,0x6b1430,0x2c6e8f,0xc7a43a,0x23203a,0x4a1f6b];
const car=NR.car({color:0x20183f,accent:NR.PAL.cyan});
const I=AX.input({bind:{left:['a','left'],right:['d','right'],fire:['w','up'],nitro:['space','shift']},mouse:{0:'fire'},stick:false,btn:[['left','◀','left:14px;bottom:18px;width:78px;height:78px;font-size:22px'],['right','▶','left:104px;bottom:18px;width:78px;height:78px;font-size:22px'],['fire','FIRE','right:14px;bottom:18px;width:86px;height:86px'],['nitro','NITRO','right:110px;bottom:18px;width:68px;height:68px']]});
const H=NR.hud.make({map:false});H.show(false);const U=AX.hud({coin:false});
const hearts=document.createElement('div');hearts.style.cssText='position:absolute;left:20px;top:16px;font:600 13px Geist,system-ui;display:flex;gap:7px;align-items:center';U.el.appendChild(hearts);
const heartUI=()=>{hearts.innerHTML='';for(let i=0;i<3;i++){const e=document.createElement('i');e.style.cssText='width:30px;height:10px;transform:skewX(-20deg);background:'+(i<hp?'#22e6ff':'#ffffff22');hearts.appendChild(e)}const s=document.createElement('span');s.textContent='Shield';s.style.marginLeft='6px';hearts.appendChild(s)};

/* ---- models, pooled ---- */
const b=AX.bx,cy=AX.cy,RX=[Math.PI/2,0,0];
const droneG=AX.merge([[new THREE.SphereGeometry(.55,20,14),0x2a2f3d,[0,0,0],0,[1.15,.62,1]],[cy(.62,.62,.1,24),0x11141c,[0,0,0]],[b(2.1,.09,.2),0x3a4152,[0,.12,0]],[b(.2,.09,1.7),0x3a4152,[0,.12,0]],[b(.16,.22,.5),0x11141c,[.42,-.3,-.25]],[b(.16,.22,.5),0x11141c,[-.42,-.3,-.25]]]);
const droneL=AX.merge([[new THREE.SphereGeometry(.2,14,10),0xff2a3d,[0,0,-.5]],[new THREE.TorusGeometry(.42,.035,8,24),0xff5a3d,[1.05,.2,0],RX],[new THREE.TorusGeometry(.42,.035,8,24),0xff5a3d,[-1.05,.2,0],RX],[new THREE.TorusGeometry(.42,.035,8,24),0xff5a3d,[0,.2,.85],RX],[new THREE.TorusGeometry(.42,.035,8,24),0xff5a3d,[0,.2,-.85],RX]]);
const cellG=AX.merge([[new THREE.OctahedronGeometry(.42),0x9dff3c,0],[new THREE.TorusGeometry(.62,.045,8,26),0xe8ffd0,0]]);
const heartG=AX.merge([[new THREE.OctahedronGeometry(.45),0x22e6ff,0],[new THREE.TorusGeometry(.7,.07,8,26),0xffffff,0]]);
const mk={drone(){const g=new THREE.Group();g.add(new THREE.Mesh(droneG,AX.mm),AX.noS(new THREE.Mesh(droneL,AX.gm)));const l=AX.noS(new THREE.Mesh(b(.05,.05,1),NR.glowM(0xff2a3d,{transparent:true,opacity:.55})));l.visible=false;g.add(l);g.aim=l;return g},
 cell(){return AX.noS(new THREE.Mesh(cellG,AX.gm))},heart(){return AX.noS(new THREE.Mesh(heartG,AX.gm))},
 car(){return NR.npc(TC[(Math.random()*TC.length)|0])},
 gate(){const g=new THREE.Group();g.p=[0,1].map(()=>{const q=new THREE.Group();q.add(AX.mesh([[cy(.22,.34,3.1,14),0x2a2f3d,[0,1.55,0]],[cy(.42,.5,.3,16),0x11141c,[0,.15,0]]],AX.mm),AX.noS(AX.mesh([[cy(.24,.24,.08,14),0xff2a3d,[0,3.05,0]],[cy(.31,.31,.06,14),0xffb13b,[0,.6,0]]],AX.gm)));g.add(q);return q});g.b=[.55,1.25,1.95].map(y=>{const m=AX.noS(new THREE.Mesh(b(1,.075,.075),NR.glowM(0xff2a3d)));m.position.y=y;g.add(m);const h=AX.noS(new THREE.Mesh(new THREE.PlaneGeometry(1,.55),new THREE.MeshBasicMaterial({map:NR.tex.streak,color:0xff2a3d,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false})));h.position.y=y;g.add(h);return m});return g},
 bolt(){return AX.noS(new THREE.Mesh(b(.14,.14,2.6),NR.glowM(0x7df3ff)))},shot(){return AX.noS(new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),NR.glowM(0xff5a3d)))}};
const pool={};function get(k){const q=pool[k]||(pool[k]=[]);const m=q.pop()||mk[k]();S.add(m);m.visible=true;return m}function put(k,m){S.remove(m);pool[k].push(m)}
let ents=[],st='menu',mode='std',s=0,s0=0,off=0,vx=0,spd=0,hp=3,inv=0,charge=.5,nit=0,cool=0,drones=0,cells=0,near=0,sector=1,nextS=0,slow=0,side=1,aS=0;
const add=(k,e)=>{e.k=k;e.m=get(k);ents.push(e);return e};
const kill=e=>{e.dead=true};
const dist=()=>s-s0;
const lvl=()=>Math.min(8,sector-1+(mode==='hard'?2:0));
function spawn(at){const L=lvl(),r=Math.random();
 if(r<.40){const l=(Math.random()*4)|0;add('car',{s:at,o:LN[l],v:13+Math.random()*9,hp:3,y:0});if(Math.random()<.18+L*.07){const l2=(l+1+(Math.random()*3|0))%4;add('car',{s:at+9+Math.random()*12,o:LN[l2],v:13+Math.random()*7,hp:3,y:0})}}
 else if(r<.62){const n=1+(Math.random()<L*.12?1:0);for(let i=0;i<n;i++)add('drone',{s:at-40+i*7,o:(Math.random()*2-1)*4.5,hp:2,y:1.5,ph:Math.random()*6,cd:1.2+Math.random()*1.5,rel:9+L})}
 else if(r<.82){const w=4.6+Math.min(2.4,L*.4),c=(Math.random()*2-1)*(HW-w/2+.6),mv=L>=1&&Math.random()<.3+L*.05;add('gate',{s:at,o:c,w:w,y:0,mv:mv?(Math.random()<.5?-1:1)*(1.2+L*.18):0})}
 else{const o0=(Math.random()*2-1)*4.6,k=(Math.random()*2-1)*1.1;for(let i=0;i<5;i++)add('cell',{s:at+i*7,o:NR.clamp(o0+k*i,-5,5),y:1})}
 if(hp<3&&Math.random()<.05)add('heart',{s:at+18,o:LN[(Math.random()*4)|0],y:1.1})}
function reset(){ents.forEach(e=>put(e.k,e.m));ents=[];s0=s=s%pa.len;off=-1.75;vx=0;spd=mode==='hard'?34:26;hp=3;inv=0;charge=.5;nit=0;cool=0;drones=cells=near=0;sector=1;slow=0;nextS=s+110;car.g.visible=true;car.g.rotation.z=0;NR.cam.reset();heartUI();S.fog.color.setHex(0x090518)}
function start(){reset();st='count';H.show(true);U.show(true);I.play(true);NR.audio.start();MIV.start();AX.count(()=>{st='play';U.big('Sector 1','Shoot the drones, avoid the lasers','#22e6ff')})}
function menu(){AX.modes('Choose your run',[{id:'std',name:'Night run',desc:'Starts at 95 km/h. The road gets faster and busier every 500 metres.'},{id:'hard',name:'Overdrive',desc:'Starts two sectors ahead, and pays 1.5 times the coins.'}],m=>{mode=m;start()})}
function hurt(){if(inv>0||st!=='play')return;hp--;heartUI();shake=.45;U.hurt?U.hurt(0):0;AX.sfx.crash();car.g.localToWorld(tmp.set(0,.6,1.6));NR.sparks(tmp,{x:0,z:0},0x7df3ff,26);AX.flash(tmp,0x7df3ff,5);if(hp<=0){st='dead';slow=1.9;AX.boom(tmp.clone(),3.4);U.big('Shield down','','#ff5a5f')}else{inv=1.9;spd*=.72;U.big('Hit',hp+(hp===1?' shield left':' shields left'),'#ff5a5f')}}
function over(){st='over';H.show(false);U.show(false);I.play(false);NR.audio.stop();NR.speed=NR.nitro=0;const d=Math.floor(dist()),sc=d+drones*50+cells*10+near*20;AX.over({score:sc,coins:(d/20+drones*6+cells)*(mode==='hard'?1.5:1),title:'Run over · '+d.toLocaleString('en-US')+' m',stats:drones+' drones destroyed · '+cells+' energy cells · sector '+sector,again:start,menu:menu})}
const tmp=new V(),tmp2=new V();
function fire(){cool=.13;[-.72,.72].forEach(x=>{add('bolt',{s:s+3.2,o:off+x,y:.85,v:spd+130,life:1.1})});AX.sfx.shot('laser');car.g.localToWorld(tmp.set(0,.8,2.6));AX.flash(tmp,0x55e6ff,1.6)}
function place(m,ss,o,y,yaw){const a=pa.at(ss);m.position.set(a.p.x+a.n.x*o,y,a.p.z+a.n.z*o);m.rotation.y=Math.atan2(a.t.x,a.t.z)+(yaw||0);return a}
function blow(e,col){tmp.copy(e.m.position);tmp.y+=.5;AX.boom(tmp,e.k==='car'?3.2:2.2);kill(e)}
show('Neon Override','An endless night highway through a neon megacity. Weave through traffic, shoot down security drones, and slip past the laser barriers. Energy cells charge your nitro. You have three shields.');begin(menu);

loop((rdt,t)=>{let dt=rdt;
 if(st==='dead'){slow-=rdt;dt=rdt*.22;if(slow<=0)over()}
 const live=st==='play'||st==='dead';let ste=0,boost=0;
 if(st==='play'||st==='count'){ste=(I.down('left')?1:0)-(I.down('right')?1:0);const T=MIV.tilt;if(!ste&&T&&T.on&&Math.abs(T.x)>.08)ste=-NR.clamp(T.x*1.6,-1,1)}
 if(live){
  const d=dist(),sec=1+Math.floor(d/500);if(sec!==sector&&st==='play'){sector=sec;U.big('Sector '+sector,'Faster traffic, more drones','#ff7ae8');NR.chime();const c=[0x090518,0x04121c,0x1a0618,0x0a1406,0x180a04][(sector-1)%5];S.fog.color.setHex(c);if(S.background.isColor)S.background.setHex(c)}
  boost=st==='play'&&I.down('nitro')&&charge>.02?1:0;charge=boost?Math.max(0,charge-dt*.3):Math.min(1,charge+dt*.012);
  const base=(mode==='hard'?34:26)+Math.min(30,d*.006+(sector-1)*2.4),tgt=st==='dead'?6:base+(boost?24:0);spd+=(tgt-spd)*Math.min(1,dt*(boost?2.4:1.3));
  vx+=(ste*(9+spd*.13)-vx)*Math.min(1,dt*9);off=NR.clamp(off+vx*dt,-HW,HW);if(Math.abs(off)>=HW)vx*=.3;const ps=s;s+=spd*dt;inv=Math.max(0,inv-dt);
  cool-=dt;if(st==='play'&&I.down('fire')&&cool<=0)fire();
  while(nextS<s+190){spawn(nextS);nextS+=Math.max(17,36-lvl()*2.6)*(.8+Math.random()*.5)}
  for(const e of ents){if(e.dead)continue;const eo=e.s;
   if(e.k==='car'){e.s+=e.v*dt;place(e.m,e.s,e.o,0);const ds=e.s-s,dx=Math.abs(e.o-off);if(ds>-3.9&&ds<4.1&&dx<1.8&&inv<=0){hurt();blow(e)}else if(!e.pass&&ds<-2){e.pass=1;if(dx<2.7&&st==='play'){near++;charge=Math.min(1,charge+.08);AX.pop(tmp.copy(e.m.position).setY(2),'Near miss +20','#22e6ff',17);beep(880,.06,'triangle',.05)}}}
   else if(e.k==='drone'){const ds=e.s-s;e.s+=(ds<55?spd-e.rel:0)*dt;e.ph+=dt;e.o=NR.clamp(e.o+Math.cos(e.ph*1.3)*2.6*dt,-5.6,5.6);e.y=1.45+Math.sin(e.ph*2.2)*.25;place(e.m,e.s,e.o,e.y);e.m.rotation.z=-Math.cos(e.ph*1.3)*.2;e.m.children[1].rotation.y=0;
    e.cd-=dt;const al=e.m.aim;if(ds>14&&ds<60&&e.cd<.7){al.visible=true;al.scale.z=ds;al.position.z=-ds/2;if(e.cd<=0){e.cd=1.7+Math.random()*1.4;al.visible=false;add('shot',{s:e.s-1,o:e.o,y:1.1,v:spd-46,life:3});AX.sfx.shot('laser',.6)}}else al.visible=false;
    if(Math.abs(e.s-s)<2.6&&Math.abs(e.o-off)<1.75&&inv<=0){hurt();blow(e)}}
   else if(e.k==='gate'){if(e.mv){e.o+=e.mv*dt;const m=HW-e.w/2+.7;if(Math.abs(e.o)>m){e.o=Math.sign(e.o)*m;e.mv*=-1}}place(e.m,e.s,e.o,0);e.m.p[0].position.x=-e.w/2;e.m.p[1].position.x=e.w/2;e.m.b.forEach((q,i)=>{q.scale.x=e.w-.3;q.scale.y=q.scale.z=1+Math.sin(t*30+i*2)*.25});
    if(ps+1.9<=e.s&&s+2.1>=e.s||(s+2>e.s&&s-2<e.s))if(Math.abs(e.o-off)<e.w/2+.85&&inv<=0)hurt()}
   else if(e.k==='cell'||e.k==='heart'){const a=place(e.m,e.s,e.o,e.y+Math.sin(t*3+e.s)*.12);e.m.rotation.y=t*2.4;if(Math.abs(e.s-s)<2.4&&Math.abs(e.o-off)<1.7&&st==='play'){kill(e);if(e.k==='cell'){cells++;charge=Math.min(1,charge+.12);AX.sfx.pick();AX.pop(tmp.copy(e.m.position),'+10','#b8ff6a',18)}else{hp=Math.min(3,hp+1);heartUI();NR.chime();U.big('Shield restored','','#22e6ff')}}}
   else if(e.k==='bolt'){e.s+=e.v*dt;e.life-=dt;place(e.m,e.s,e.o,e.y);if(e.life<=0)kill(e);else for(const q of ents){if(q.dead||(q.k!=='drone'&&q.k!=='car'))continue;const L=q.k==='car'?2.2:.9;if(q.s+L>eo-1&&q.s-L<e.s+1&&Math.abs(q.o-e.o)<(q.k==='car'?1.05:1.25)){kill(e);q.hp--;NR.sparks(tmp.copy(q.m.position).setY(1.1),{x:0,z:0},0x7df3ff,5);if(q.hp<=0){if(q.k==='drone'){drones++;AX.pop(tmp.copy(q.m.position).setY(2.4),'+50','#ffb13b',24);charge=Math.min(1,charge+.06)}else AX.pop(tmp.copy(q.m.position).setY(2.2),'Cleared','#fff',16);blow(q)}else AX.sfx.hit();break}}}
   else if(e.k==='shot'){e.s+=e.v*dt;e.life-=dt;place(e.m,e.s,e.o,e.y);if(e.life<=0)kill(e);else if(Math.min(eo-ps,e.s-s)<2.3&&Math.max(eo-ps,e.s-s)>-2.3&&Math.abs(e.o-off)<1.25){kill(e);hurt()}}
   if(e.s<s-16)kill(e)}
  ents=ents.filter(e=>{if(e.dead){put(e.k,e.m);return false}return true});
  NR.speed=Math.min(1,spd*3.6/250);NR.nitro+=(boost-NR.nitro)*Math.min(1,dt*6);const kmh=spd*3.6,gb=NR.gearbox(kmh,1);H.set({rpm:gb.rpm,kmh:kmh,gear:gb.gear,charge:charge,nitro:boost,tcs:false,abs:false});NR.audio.set(gb.rpm,.8,0,boost,NR.speed);
  const sc=Math.floor(dist())+drones*50+cells*10+near*20;U.top(Math.floor(dist()).toLocaleString('en-US')+' m','Sector '+sector+' · '+drones+' drones · '+sc.toLocaleString('en-US')+' points');MIV.score(sc);
  car.g.visible=inv<=0||Math.floor(inv*12)%2===0}
 else if(st!=='count'){s+=dt*18;off=0}
 place(car.g,s,off,0,vx*.018);if(st==='dead'){car.g.rotation.y+=(1.9-slow)*2.2;car.g.position.y=Math.sin((1.9-slow)/1.9*Math.PI)*1.1;car.g.rotation.z=(1.9-slow)*.7}
 car.update(dt,{speed:st==='count'?0:spd||18,steer:ste,throttle:1,brake:0,nitro:!!boost,yaw:vx*.05});
 if(st==='menu'||st==='over'){const a=pa.at(s+16);C.position.set(a.p.x+a.n.x*4.6,2.1,a.p.z+a.n.z*4.6);C.lookAt(car.g.position.x,.9,car.g.position.z);if(C.fov!==55){C.fov=55;C.updateProjectionMatrix()}}
 else NR.cam.chase(car,rdt,{yaw:-vx*.05,dist:6.6,h:2.5})});
