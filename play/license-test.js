S.background=new THREE.Color(0xcfe9ff);S.fog=new THREE.Fog(0xcfe9ff,50,160);lights(1);
const road=new THREE.Mesh(new THREE.PlaneGeometry(8,3000),mat(0x4a4f5c));road.rotation.x=-Math.PI/2;road.position.z=-1450;S.add(road);
const grass=new THREE.Mesh(new THREE.PlaneGeometry(200,3000),mat(0x8bd450));grass.rotation.x=-Math.PI/2;grass.position.set(0,-.02,-1450);S.add(grass);
for(let i=0;i<300;i++){const d=new THREE.Mesh(new THREE.PlaneGeometry(.15,3),mat(0xffffff));d.rotation.x=-Math.PI/2;d.position.set(0,.02,-i*10);S.add(d);if(i%4===0){const t=new THREE.Mesh(new THREE.ConeGeometry(1.4,4,7),mat(0x2e9e5b));t.position.set((i%8?1:-1)*(8+Math.random()*4),2,-i*10);S.add(t)}}
const car=new THREE.Group();const cb=new THREE.Mesh(new THREE.BoxGeometry(1.8,.6,4),mat(0xffffff,{roughness:.4}));cb.position.y=.6;const ct=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,2),mat(0x1a2238));ct.position.set(0,1.1,.2);const L=new THREE.Mesh(new THREE.BoxGeometry(.9,.5,.06),mat(0xff3b30));L.position.set(0,1.5,1);car.add(cb,ct,L);S.add(car);
const ind=[-1,1].map(s=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.3,.2,.1),new THREE.MeshBasicMaterial({color:0x553300}));m.position.set(s*.75,.7,2.02);car.add(m);return m});
const examiner=document.createElement('div');examiner.style.cssText='position:fixed;left:50%;top:44px;transform:translateX(-50%);background:#fff;color:#141a3a;border-radius:14px;padding:8px 14px;font:800 16px Nunito,system-ui,sans-serif;box-shadow:0 4px 0 #0005;z-index:2;max-width:90vw;text-align:center';document.body.appendChild(examiner);
let ev=[],objs=[],st='menu',z=0,v=0,lane=1,x=1.9,sig=0,faults=0,ei=0,limit=50,stopT=0,stopped=false,ln=0;
function sign(text,zz,col){const s=labelMesh(text,1.8,1.8,col||'#ffffff','#141a3a','bold 90px Nunito,system-ui,sans-serif');s.position.set(5,2.6,zz);S.add(s);const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2,6),mat(0x666666));p.position.set(5,1,zz);S.add(p);objs.push(s,p)}
function build(){objs.forEach(o=>S.remove(o));objs=[];ev=[];let zz=-60;const kinds=['limit','stop','cross','merge','limit','stop','merge','cross','limit','stop'];
 kinds.forEach(k=>{if(k==='limit'){const lim=[30,40,60][Math.floor(Math.random()*3)];sign(String(lim),zz,'#ffffff');ev.push({k:k,z:zz,lim:lim,len:120})}
  if(k==='stop'){sign('STOP',zz,'#ff3b30');const l=new THREE.Mesh(new THREE.PlaneGeometry(8,.4),mat(0xffffff));l.rotation.x=-Math.PI/2;l.position.set(0,.03,zz);S.add(l);objs.push(l);ev.push({k:k,z:zz})}
  if(k==='cross'){for(let i=0;i<6;i++){const s=new THREE.Mesh(new THREE.PlaneGeometry(.8,3),mat(0xffffff));s.rotation.x=-Math.PI/2;s.position.set(-3.4+i*1.35,.03,zz-2);S.add(s);objs.push(s)}const p=mkPerson(0xff5a8a);p.position.set(-6,0,zz-2);objs.push(p);ev.push({k:k,z:zz,p:p,walking:false})}
  if(k==='merge'){const to=Math.random()<.5?0:1;for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.35,.9,10),mat(0xff7a1a));c.position.set(to===0?1.9:-1.9,.45,zz-10-i*4);S.add(c);objs.push(c)}sign(to===0?'⟵ MERGE':'MERGE ⟶',zz,'#ffd23f');ev.push({k:k,z:zz,to:to})}
  zz-=90+Math.random()*40});limit=50}
function fault(t){faults++;beep(160,.25,'square',.08);say('Fault: '+t,'#ff5a5f',1200);shake=.06}
function hudT(){hud.textContent=Math.round(v*3.6)+' km/h   ·   Limit '+limit+'   ·   Faults '+faults+'/10'+(sig?'   ·   Signalling '+(sig<0?'left':'right'):'')}
function setSig(s){sig=sig===s?0:s;beep(700,.04,'square',.04)}
const ctr={};const bar=btnBar([['◀ Signal',()=>setSig(-1),'#ffd23f'],['Lane ◀',()=>{lane=0;laneCheck()}],['Lane ▶',()=>{lane=1;laneCheck()}],['Signal ▶',()=>setSig(1),'#ffd23f']],'left:50%;transform:translateX(-50%);bottom:84px;justify-content:center');
const pb=btnBar([['BRAKE',()=>{},'#ff5a5f'],['GAS',()=>{},'#3dff8a']],'right:12px;bottom:14px');[...pb.children].forEach((b,i)=>{const k=i?'G':'B';b.style.minWidth='72px';b.style.minHeight='60px';b.onpointerdown=e=>{e.stopPropagation();ctr[k]=1};b.onpointerup=b.onpointerleave=e=>{e.stopPropagation();ctr[k]=0}});
function laneCheck(){const want=lane===0?-1:1;if(Math.abs(x-(lane?1.9:-1.9))>1){if(sig!==want)fault('no signal before changing lane');sig=0}}
addEventListener('keydown',e=>{if(e.code==='KeyQ')setSig(-1);if(e.code==='KeyE')setSig(1);if((e.code==='ArrowLeft'||e.code==='KeyA')&&lane!==0){lane=0;laneCheck()}if((e.code==='ArrowRight'||e.code==='KeyD')&&lane!==1){lane=1;laneCheck()}});
function start(){z=0;v=0;lane=1;x=1.9;sig=0;faults=0;ei=0;build();st='play';hudT();MIV.start()}
build();show('License Test','Drive the test route: Up/W or GAS, Down/S or BRAKE. Obey speed signs, stop completely at STOP lines, wait for people on crossings, and signal (Q/E or the yellow buttons) BEFORE changing lanes with arrows or the Lane buttons. 10 faults fails the test.');begin(start);
loop((dt,t)=>{
 if(st==='play'){const g=keys.ArrowUp||keys.KeyW||ctr.G,b=keys.ArrowDown||keys.KeyS||keys.Space||ctr.B;v+=(g?4.5:0)*dt-(b?9:0)*dt-(g||b?0:.5)*dt;v=Math.max(0,Math.min(25,v));z-=v*dt;x+=((lane?1.9:-1.9)-x)*Math.min(1,dt*2.5);
  const e=ev[ei];if(e){const d=z-2-e.z;
   if(e.k==='limit'&&d<0){limit=e.lim;if(!e.shown){e.shown=1;say('Speed limit '+e.lim,'#fff',900)}}
   if(e.k==='stop'){if(d<6&&d>-1&&v<.2&&!e.ok){e.ok=1;say('Good stop','#3dff8a',700);beep(800,.1,'triangle')}if(d<-1){if(!e.ok)fault('did not stop at the STOP line');ei++}}
   if(e.k==='cross'){if(d<30&&!e.walking){e.walking=true}if(e.walking&&e.p.position.x<6){e.p.position.x+=dt*1.6;e.p.rotation.y=Math.PI/2}const onRoad=e.p.position.x>-4.2&&e.p.position.x<4.2;if(d<0&&d>-4&&onRoad&&v>.5&&!e.f){e.f=1;fault('did not give way at the crossing')}if(d<-4)ei++}
   if(e.k==='merge'){const need=e.to===0?-1.9:1.9;if(d<-12&&Math.abs(x-need)>1.2&&!e.f){e.f=1;fault('stayed in the closed lane');shake=.1}if(d<-36)ei++}
   if(e.k==='limit'&&d<0)ei++}
  if(v*3.6>limit+5){ln+=dt;if(ln>1.5){ln=0;fault('speeding')}}else ln=0;
  if(faults>=10){st='over';MIV.over(0);show('Test failed','10 faults · tap to retake the test');begin(start)}
  else if(ei>=ev.length&&z<ev[ev.length-1].z-30){st='over';const s=Math.max(0,100-faults*8);MIV.over(s);show(faults<=4?'You passed!':'Test failed',faults+' faults · score '+s+' · tap to drive again');begin(start)}
  examiner.textContent=e?({limit:'Watch for the speed limit sign',stop:'Stop at the STOP line ahead',cross:'Pedestrian crossing ahead',merge:'Lane closed ahead: signal and merge '+(e.to===0?'left':'right')})[e.k]:'Finish the route';hudT()}
 ind.forEach((m,i)=>m.material.color.set(sig===(i?1:-1)&&Math.sin(t*10)>0?0xffb000:0x553300));car.position.set(x,0,z);car.rotation.y=Math.PI+(((lane?1.9:-1.9)-x)*-.08);C.position.set(x*.5,5,z+10);C.lookAt(x*.3,1,z-14)});