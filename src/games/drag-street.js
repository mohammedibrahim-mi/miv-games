S.background=new THREE.Color(0x14102a);S.fog=new THREE.Fog(0x14102a,60,260);S.add(new THREE.AmbientLight(0x9a8aff,.6));const dl=new THREE.DirectionalLight(0xffffff,.6);dl.position.set(3,8,5);S.add(dl);
const strip=new THREE.Mesh(new THREE.PlaneGeometry(10,900),mat(0x2a2a33));strip.rotation.x=-Math.PI/2;strip.position.z=-420;S.add(strip);
for(let i=0;i<90;i++){[-5.2,5.2].forEach(x=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.15,.15,1),new THREE.MeshBasicMaterial({color:i%2?0xff4fd8:0x35e0ff}));l.position.set(x,.1,-i*10);S.add(l)})}
const mid=new THREE.Mesh(new THREE.PlaneGeometry(.2,900),new THREE.MeshBasicMaterial({color:0xffffff}));mid.rotation.x=-Math.PI/2;mid.position.set(0,.02,-420);S.add(mid);
const fin=new THREE.Mesh(new THREE.PlaneGeometry(10,2),new THREE.MeshBasicMaterial({color:0xffffff}));fin.rotation.x=-Math.PI/2;fin.position.set(0,.03,-400);S.add(fin);
for(let i=0;i<30;i++){[-1,1].forEach(s=>{const h=10+Math.random()*30;const b=new THREE.Mesh(new THREE.BoxGeometry(8,h,8),new THREE.MeshBasicMaterial({color:0x221a44}));b.position.set(s*(14+Math.random()*10),h/2,-i*16);S.add(b)})}
const tree=new THREE.Group();const pole=new THREE.Mesh(new THREE.BoxGeometry(.3,4,.3),mat(0x333333));pole.position.y=2;tree.add(pole);const bulbs=[];[0,1,2,3].forEach(i=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),new THREE.MeshBasicMaterial({color:0x333333}));b.position.set(0,3.6-i*.65,.3);tree.add(b);bulbs.push(b)});tree.position.set(0,0,-6);S.add(tree);
function car(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.9,.55,4.2),mat(c,{roughness:.3,metalness:.3}));b.position.y=.55;const t=new THREE.Mesh(new THREE.BoxGeometry(1.5,.45,1.8),mat(0x0a0a14));t.position.set(0,1,.3);const sp=new THREE.Mesh(new THREE.BoxGeometry(1.9,.08,.5),mat(0x111111));sp.position.set(0,1.1,1.9);g.add(b,t,sp);S.add(g);return g}
const me=car(0xff4fd8),rv=car(0x35e0ff);
const tach=document.createElement('div');tach.style.cssText='position:fixed;left:50%;bottom:80px;transform:translateX(-50%);width:min(80vw,420px);height:26px;border-radius:13px;background:#222;overflow:hidden;z-index:3;border:2px solid #fff';const fill=document.createElement('div');fill.style.cssText='height:100%;width:0;background:linear-gradient(90deg,#3dff8a,#ffd23f,#ff3b30)';const zone=document.createElement('div');zone.style.cssText='position:absolute;top:0;height:100%;border:3px solid #fff;box-sizing:border-box';tach.append(fill,zone);document.body.appendChild(tach);
const GR=[3.2,2.1,1.5,1.15,.92];const Z=[.82,.94];let st='menu',ph='',tt=0,rpm=0,gear=0,v=0,d=0,rd=0,rvv=0,rgear=0,rrpm=0,launched=false,greenAt=0,perf=0,round=1,wins=0,rvSk=.9,rvDelay=.3;
function vmax(g){return 60/GR[g]}
function reset(){rpm=0;gear=0;v=0;d=0;rd=0;rvv=0;rgear=0;rrpm=0;launched=false;perf=0;ph='stage';tt=0;greenAt=1.6+Math.random()*1.2;bulbs.forEach(b=>b.material.color.set(0x333333));rvSk=.88+round*.03+Math.random()*.04;rvDelay=.22+Math.random()*.15}
function act(){if(st!=='play')return;if(ph==='lights'){finish(false,'Jump start! Red light');bulbs[3].material.color.set(0xff3b30);return}
 if(ph==='race'&&!launched){launched=true;const r=tt;const q=r<.25?1:r<.45?.85:.7;perf+=q;v=q*5;say('Reaction '+r.toFixed(2)+' s'+(q===1?' · perfect!':''),q===1?'#3dff8a':'#ffd23f',800);beep(200,.2,'sawtooth',.08);return}
 if(ph==='race'&&launched&&gear<4){const q=rpm>=Z[0]&&rpm<=Z[1]?1:rpm>Z[1]?.85:.75;perf+=q;gear++;say(q===1?'Perfect shift':rpm>Z[1]?'Late shift':'Early shift',q===1?'#3dff8a':'#ff9f43',500);beep(q===1?900:400,.06,'triangle',.06);v*=q===1?1:q;}}
addEventListener('pointerdown',e=>{if(ok())act()});addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp')act()});
function start(){round=1;wins=0;st='play';reset();MIV.start()}
reset();show('Drag Street','A 400 m drag race, best of three rounds. Watch the lights: three amber, then GREEN. Tap (or Space) the instant it turns green to launch; tapping early is a jump start and loses the round. Then tap to shift up each time the rev bar reaches the white box. Fast reactions and perfect shifts win.');begin(start);
function finish(won,why){if(ph==='done')return;ph='done';if(won)wins++;say(won?'You win round '+round+'!':why||'Rival wins round '+round,won?'#3dff8a':'#ff5a5f',1500);MIV.score(wins*300);setTimeout(()=>{if(st!=='play')return;if(wins>=2||round-wins>=2){st='over';const sc=wins*300+Math.round(perf*20);MIV.over(sc);show(wins>=2?'Street king!':'Beaten on the strip',wins+' – '+(round-wins)+' · tap to race again');begin(start)}else{round++;reset()}},1800)}
function stepCar(spd,g,dt,on){if(!on)return spd;const r=spd/vmax(g);const torque=Math.max(.25,1-Math.abs(r-.75)*1.3);spd+=torque*GR[g]*4*dt-spd*spd*.0008;if(r>1)spd=vmax(g)*1.0;return spd}
loop((dt,t)=>{if(st==='play'){tt+=dt;
  if(ph==='stage'){if(tt>.8){ph='lights';tt=0}}
  else if(ph==='lights'){const n=Math.min(3,Math.floor(tt/(greenAt/3))+1);bulbs.forEach((b,i)=>b.material.color.set(i<n&&i<3?0xffb020:0x333333));rpm=.3+Math.sin(t*20)*.03;if(tt>=greenAt){ph='race';tt=0;bulbs.slice(0,3).forEach(b=>b.material.color.set(0x333333));bulbs[3].material.color.set(0x3dff8a);beep(1200,.2,'square',.06)}}
  else if(ph==='race'){if(!launched&&tt>1.2){launched=true;v=2;say('Slow reaction!','#ff9f43',700)}
   if(launched){v=stepCar(v,gear,dt,true);rpm=v/vmax(gear);if(rpm>=1)shake=.03;d+=v*dt}
   if(tt>rvDelay){rvv=stepCar(rvv,rgear,dt*rvSk,true);rrpm=rvv/vmax(rgear);if(rrpm>.87&&rgear<4){rgear++;rvv*=.98}rd+=rvv*dt}
   if(d>=400||rd>=400)finish(d>=rd)}
  me.position.set(-2.4,0,-d);rv.position.set(2.4,0,-rd);zone.style.left=Z[0]*100+'%';zone.style.width=(Z[1]-Z[0])*100+'%';fill.style.width=Math.min(100,rpm*100)+'%';
  hud.textContent='Round '+round+'   ·   You '+wins+' – '+Math.max(0,round-1-wins+(ph==='done'&&!(d>=rd)?1:0))+' Rival   ·   Gear '+(gear+1)+'   ·   '+Math.round(v*3.6)+' km/h   ·   '+Math.max(0,Math.round(400-d))+' m'}
 C.position.set(1.6,3,-d+9);C.lookAt(0,1,-d-20);tach.style.display=st==='play'?'block':'none'});
