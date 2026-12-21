/* Drag Street: 400 m neon strip, launch on green, shift in the window. Best of three. */
NR.night({fog:.0065});NR.post();
const pa=NR.path([[0,40],[0,-200],[0,-520]],false,4);NR.road(pa,{w:5.5,lanes:1,c1:NR.PAL.magenta,c2:NR.PAL.cyan});NR.cityAlong(pa,{w:5.5,step:10,density:1.2,archStep:60,R:300});
const fin=new THREE.Mesh(new THREE.PlaneGeometry(11,2.4),new THREE.MeshBasicMaterial({map:NR.cv(128,32,(x,w,h)=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#ffffff':'#120c22';x.fillRect(i*8,j*8,8,8)}}),toneMapped:false}));fin.rotation.x=-Math.PI/2;fin.position.set(0,.04,-400);S.add(fin);
const gantry=new THREE.Mesh(new THREE.TorusGeometry(7.5,.25,8,40,Math.PI),NR.glowM(NR.PAL.acid));gantry.position.set(0,0,-400);S.add(gantry);
/* the light tree */const tree=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.14,.18,4.4,10),new THREE.MeshStandardMaterial({color:0x2b2540,metalness:.7,roughness:.3}));pole.position.y=2.2;tree.add(pole);const bulbs=[];
[0,1,2,3].forEach(i=>{const hs=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.2,16),new THREE.MeshStandardMaterial({color:0x111118,metalness:.8,roughness:.3}));hs.rotation.x=Math.PI/2;hs.position.set(0,3.9-i*.7,.12);tree.add(hs);const b=new THREE.Mesh(new THREE.CircleGeometry(.28,20),new THREE.MeshBasicMaterial({color:0x221a2a,toneMapped:false}));b.position.set(0,3.9-i*.7,.23);tree.add(b);bulbs.push(b)});tree.position.set(0,0,-7);tree.rotation.y=Math.PI;tree.traverse(o=>o.userData.mivS=1);S.add(tree);
const me=NR.car({color:0x7a1460,accent:NR.PAL.magenta}),rv=NR.car({color:0x14406a,accent:NR.PAL.cyan});me.g.rotation.y=rv.g.rotation.y=Math.PI;
const H=NR.hud.make({map:false});H.show(false);
const css=document.createElement('style');css.textContent='#dsb{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);width:min(80vw,440px);height:22px;border-radius:11px;background:#0a0716d0;border:1px solid #ffffff2a;overflow:hidden;z-index:4;box-shadow:0 0 20px #22e6ff22}#dsb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#22e6ff,#8b5cff 60%,#ff2fd6 85%,#ff2a3d);box-shadow:0 0 12px #ff2fd6}#dsb b{position:absolute;top:0;height:100%;border:2px solid #9dff3c;box-sizing:border-box;border-radius:6px;box-shadow:0 0 10px #9dff3c}#dsb em{position:absolute;left:0;right:0;top:-22px;text-align:center;font:700 11px Geist Mono,monospace;letter-spacing:.14em;color:#d8ffb8;font-style:normal}';document.head.appendChild(css);
const tach=document.createElement('div');tach.id='dsb';tach.innerHTML='<em>SHIFT IN THE GREEN</em><i></i><b></b>';document.body.appendChild(tach);const fill=tach.querySelector('i'),zone=tach.querySelector('b');
const GR=[3.2,2.1,1.5,1.15,.92];const Z=[.82,.94];let st='menu',ph='',tt=0,rpm=0,gear=0,v=0,d=0,rd=0,rvv=0,rgear=0,rrpm=0,launched=false,greenAt=0,perf=0,round=1,wins=0,rvSk=.9,rvDelay=.3,boostT=0;
function vmax(g){return 60/GR[g]}
function lamp(i,c){bulbs[i].material.color.setHex(c)}
function reset(){rpm=0;gear=0;v=0;d=0;rd=0;rvv=0;rgear=0;rrpm=0;launched=false;perf=0;ph='stage';tt=0;greenAt=1.6+Math.random()*1.2;bulbs.forEach((b,i)=>lamp(i,0x221a2a));rvSk=.88+round*.03+Math.random()*.04;rvDelay=.22+Math.random()*.15;NR.cam.reset()}
function act(){if(st!=='play')return;if(ph==='lights'){finish(false,'JUMP START');lamp(3,NR.PAL.red);return}
 if(ph==='race'&&!launched){launched=true;const r=tt;const q=r<.25?1:r<.45?.85:.7;perf+=q;v=q*5;H.big('REACTION '+r.toFixed(2),q===1?'PERFECT LAUNCH':'',q===1?'#9dff3c':'#ffb13b');beep(200,.2,'sawtooth',.08);boostT=q===1?.6:0;return}
 if(ph==='race'&&launched&&gear<4){const q=rpm>=Z[0]&&rpm<=Z[1]?1:rpm>Z[1]?.85:.75;perf+=q;gear++;H.big(q===1?'PERFECT SHIFT':rpm>Z[1]?'LATE SHIFT':'EARLY SHIFT','GEAR '+(gear+1),q===1?'#9dff3c':'#ff8bef');beep(q===1?900:400,.06,'triangle',.06);v*=q===1?1:q;if(q===1)boostT=.5}}
addEventListener('pointerdown',e=>{if(ok())act()});addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp')act()});
function start(){round=1;wins=0;st='play';reset();H.show(true);NR.audio.start();MIV.start()}
reset();show('Drag Street','A 400 m drag race down a neon strip, best of three rounds. Watch the tree: three amber, then GREEN. Tap (or Space) the instant it turns green to launch; tapping early is a jump start and loses the round. Then tap to shift each time the rev bar reaches the green box. Perfect shifts fire a short nitro burst.');begin(start);
function finish(won,why){if(ph==='done')return;ph='done';if(won)wins++;H.big(won?'ROUND '+round+' WON':why||'RIVAL TAKES ROUND '+round,'',won?'#9dff3c':'#ff2a3d');MIV.score(wins*300);setTimeout(()=>{if(st!=='play')return;if(wins>=2||round-wins>=2){st='over';H.show(false);NR.audio.stop();NR.speed=NR.nitro=0;const sc=wins*300+Math.round(perf*20);MIV.over(sc);show(wins>=2?'Street king!':'Beaten on the strip',wins+' – '+(round-wins)+' · tap to race again');begin(start)}else{round++;reset()}},1800)}
function stepCar(spd,g,dt,on){if(!on)return spd;const r=spd/vmax(g);const torque=Math.max(.25,1-Math.abs(r-.75)*1.3);spd+=torque*GR[g]*4*dt-spd*spd*.0008;if(r>1)spd=vmax(g)*1.0;return spd}
loop((dt,t)=>{if(st==='play'){tt+=dt;
  if(ph==='stage'){if(tt>.8){ph='lights';tt=0}}
  else if(ph==='lights'){const n=Math.min(3,Math.floor(tt/(greenAt/3))+1);bulbs.forEach((b,i)=>lamp(i,i<n&&i<3?NR.PAL.amber:0x221a2a));rpm=.3+Math.sin(t*20)*.03;if(tt>=greenAt){ph='race';tt=0;[0,1,2].forEach(i=>lamp(i,0x221a2a));lamp(3,NR.PAL.acid);beep(1200,.2,'square',.06)}}
  else if(ph==='race'){if(!launched&&tt>1.2){launched=true;v=2;H.big('SLOW REACTION','','#ff8bef')}
   if(launched){v=stepCar(v,gear,dt,true);if(boostT>0){boostT-=dt;v+=dt*6}rpm=v/vmax(gear);if(rpm>=1)shake=.03;d+=v*dt}
   if(tt>rvDelay){rvv=stepCar(rvv,rgear,dt*rvSk,true);rrpm=rvv/vmax(rgear);if(rrpm>.87&&rgear<4){rgear++;rvv*=.98}rd+=rvv*dt}
   if(d>=400||rd>=400)finish(d>=rd)}
  zone.style.left=Z[0]*100+'%';zone.style.width=(Z[1]-Z[0])*100+'%';fill.style.width=Math.min(100,rpm*100)+'%';
  const kmh=v*3.6;NR.speed=Math.min(1,kmh/200);NR.nitro+=((boostT>0?1:0)-NR.nitro)*Math.min(1,dt*8);H.set({rpm:1000+rpm*7600,kmh:kmh,gear:gear+1,charge:Math.max(0,1-d/400),nitro:boostT>0,tcs:launched&&tt<.6,abs:false});NR.audio.set(1000+Math.min(1.05,rpm)*7600,ph==='race'||ph==='lights'?1:0,ph==='race'&&tt<.5&&launched?.6:0,boostT>0?1:0,NR.speed);
  hud.textContent='Round '+round+'   ·   You '+wins+' – '+Math.max(0,round-1-wins+(ph==='done'&&!(d>=rd)?1:0))+' Rival   ·   '+Math.max(0,Math.round(400-d))+' m'}
 me.g.position.set(-2.6,0,-d);rv.g.position.set(2.6,0,-rd);me.update(dt,{speed:v,throttle:ph==='race'&&launched?1:.2,nitro:boostT>0});rv.update(dt,{speed:rvv,throttle:ph==='race'?1:.2});
 C.position.set(1.4-NR.speed*.6,2.6-NR.speed*.5,-d+8.5+NR.speed*1.5);C.lookAt(-.8,1,-d-20);NR.fov(dt,58);tach.style.display=st==='play'?'block':'none'});
