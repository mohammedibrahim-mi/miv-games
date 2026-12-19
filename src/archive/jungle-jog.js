S.background=new THREE.Color(0x9be7c4);S.fog=new THREE.Fog(0x9be7c4,20,70);lights(1);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),mat(0x2f7a3a));ground.position.y=-6;ground.rotation.x=-Math.PI/2;S.add(ground);
const DIR=[[0,-1],[1,0],[0,1],[-1,0]];const W=3;
let segs=[],obs=[],st='menu',si=0,s=0,spd=9,pend=0,py=0,vy=0,slide=0,dist=0,lat=0,gems=0,run=0;
const tileM=mat(0xc8a46a),edgeM=mat(0x8a6a3a),leafM=[mat(0x2e9e5b),mat(0x3fb86b),mat(0x1f8a4c)];
function addSeg(){const last=segs[segs.length-1];let start,dir;if(!last){start=new THREE.Vector3(0,0,8);dir=0}else{const d=DIR[last.dir];start=new THREE.Vector3(last.start.x+d[0]*last.len,0,last.start.z+d[1]*last.len);dir=(last.dir+(Math.random()<.5?1:3))%4}
 const len=segs.length===0?40:16+Math.floor(Math.random()*16);const d=DIR[dir];const g=new THREE.Group();
 const t=new THREE.Mesh(new THREE.BoxGeometry(d[0]?len+W:W,1,d[0]?W:len+W),tileM);t.position.set(start.x+d[0]*len/2,-.5,start.z+d[1]*len/2);g.add(t);
 [-1,1].forEach(sd=>{const e=new THREE.Mesh(new THREE.BoxGeometry(d[0]?len:.3,.3,d[0]?.3:len),edgeM);e.position.set(start.x+d[0]*len/2+(d[0]?0:sd*W/2),.05,start.z+d[1]*len/2+(d[0]?sd*W/2:0));g.add(e)});
 for(let i=0;i<len;i+=3){[-1,1].forEach(sd=>{if(Math.random()<.55){const px=start.x+d[0]*i+(d[0]?0:sd*(W/2+2+Math.random()*3)),pz=start.z+d[1]*i+(d[0]?sd*(W/2+2+Math.random()*3):0);const tr=new THREE.Mesh(new THREE.ConeGeometry(1.4,4+Math.random()*3,6),leafM[i%3]);tr.position.set(px,1.5,pz);g.add(tr);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.3,.4,8,6),mat(0x6b4a2a));trunk.position.set(px,-3,pz);g.add(trunk)}})}
 S.add(g);const seg={start:start,dir:dir,len:len,g:g};segs.push(seg);
 if(segs.length>2)for(let p=6;p<len-5;p+=7+Math.random()*6){const r=Math.random();const type=r<.4?'log':r<.75?'branch':'gem';const m=new THREE.Group();
  if(type==='log'){const l=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,W,10),mat(0x7a4b2a));l.rotation.set(0,0,Math.PI/2);l.position.y=.35;m.add(l)}
  if(type==='branch'){const b=new THREE.Mesh(new THREE.BoxGeometry(W+.6,.4,.4),mat(0x5a3a1a));b.position.y=1.5;m.add(b);const lv=new THREE.Mesh(new THREE.DodecahedronGeometry(.6,0),leafM[0]);lv.position.y=1.8;m.add(lv)}
  if(type==='gem'){const gm=new THREE.Mesh(new THREE.OctahedronGeometry(.35),mat(0x35e0ff,{emissive:0x0b5a70}));gm.position.y=1;m.add(gm)}
  m.position.set(start.x+d[0]*p,0,start.z+d[1]*p);m.rotation.y=d[0]?Math.PI/2:0;S.add(m);obs.push({m:m,seg:segs.length-1,p:p,type:type})}}
const me=new THREE.Group();const bd=new THREE.Mesh(new THREE.BoxGeometry(.5,.8,.35),mat(0xff9f43));bd.position.y=1;const hd=new THREE.Mesh(new THREE.SphereGeometry(.25,10,8),mat(0xffd1a1));hd.position.y=1.6;const hat=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.08,14),mat(0xc8a46a));hat.position.y=1.8;const hat2=new THREE.Mesh(new THREE.CylinderGeometry(.2,.25,.2,12),mat(0xc8a46a));hat2.position.y=1.9;
const legs=[-.12,.12].map(x=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.18,.6,.18),mat(0x5a3a1a));l.position.set(x,.3,0);me.add(l);return l});me.add(bd,hd,hat,hat2);S.add(me);
function reset(){segs.forEach(g=>S.remove(g.g));obs.forEach(o=>S.remove(o.m));segs=[];obs=[];for(let i=0;i<6;i++)addSeg();si=0;s=0;spd=9;pend=0;py=0;vy=0;slide=0;dist=0;gems=0;lat=0;hud.textContent='0'}
function act(a){if(st!=='play'||!ok())return;if(a==='l')pend=3;if(a==='r')pend=1;if(a==='u'&&py<.01){vy=9;beep(700,.08,'triangle',.06)}if(a==='d'){slide=.7;beep(300,.06,'square',.05)}}
addEventListener('keydown',e=>{const k=e.code;if(k==='ArrowLeft'||k==='KeyA')act('l');if(k==='ArrowRight'||k==='KeyD')act('r');if(k==='ArrowUp'||k==='KeyW'||k==='Space')act('u');if(k==='ArrowDown'||k==='KeyS')act('d')});
addEventListener('pointerup',()=>{const dx=P.sx-P.ox,dy=P.sy-P.oy;if(Math.hypot(dx,dy)<25)return;if(Math.abs(dx)>Math.abs(dy))act(dx<0?'l':'r');else act(dy<0?'u':'d')});
function start(){reset();st='play';MIV.start()}
function end(t){st='over';shake=.4;beep(90,.6,'sawtooth',.12);const sc=Math.floor(dist)+gems*15;MIV.over(sc);show(sc+' points',t+' · tap to run again');begin(start)}
reset();show('Jungle Jog','The trail turns! Swipe or press Left/Right before each corner to turn. Up/swipe up jumps logs, Down/swipe down slides under branches. Grab blue gems.');begin(start);
const camT=new THREE.Vector3(),look=new THREE.Vector3();
loop(dt=>{
 const seg=segs[si],d=DIR[seg.dir];
 if(st==='play'){spd=Math.min(20,9+dist*.012);s+=spd*dt;dist+=spd*dt;run+=dt*spd;
  if(s>=seg.len){const nx=segs[si+1];const need=(nx.dir-seg.dir+4)%4;if(pend===need){s-=seg.len;si++;pend=0;beep(600,.05,'triangle',.05);addSeg();if(si>3){S.remove(segs[si-4].g)}}else{end('Ran off the trail');}}
  vy-=26*dt;py=Math.max(0,py+vy*dt);if(py===0)vy=0;slide=Math.max(0,slide-dt);
  for(const o of obs){if(o.seg!==si||o.dead)continue;if(Math.abs(o.p-s)<.5){if(o.type==='gem'){o.dead=1;S.remove(o.m);gems++;beep(1200,.06,'triangle',.06)}else if(o.type==='log'&&py<.6)end('Tripped over a log');else if(o.type==='branch'&&slide<=0)end('Hit a branch')}}
  obs=obs.filter(o=>{if(o.seg<si-1){S.remove(o.m);return false}return!o.dead});const sc=Math.floor(dist)+gems*15;hud.textContent=sc+'   ·   gems '+gems+(pend?'   ·   turn '+(pend===3?'left':'right')+' ready':'');MIV.score(sc)}
 const sg=segs[si],dd=DIR[sg.dir];const px=sg.start.x+dd[0]*s,pz=sg.start.z+dd[1]*s;me.position.set(px,py,pz);me.rotation.y=Math.atan2(dd[0],dd[1])+Math.PI;me.scale.y=slide>0?.55:1;const sw=Math.sin(run*.9)*.6;legs[0].rotation.x=sw;legs[1].rotation.x=-sw;
 camT.set(px-dd[0]*7,4.5,pz-dd[1]*7);C.position.lerp(camT,Math.min(1,dt*5));look.set(px+dd[0]*6,1,pz+dd[1]*6);C.lookAt(look);
 obs.forEach(o=>{if(o.type==='gem')o.m.rotation.y+=dt*3})});