/* Book Cricket 3D: flip the pages, the last digit is the ball. A tiny pitch on the desk plays every result out. */
S.background=new THREE.Color(0x2a1e33);S.fog=new THREE.Fog(0x2a1e33,18,40);
S.add(new THREE.HemisphereLight(0xffe7c4,0x3a2a40,.75));const sunL=new THREE.DirectionalLight(0xffe2b8,1.05);sunL.position.set(-5,11,4);S.add(sunL);
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
/* desk with wood grain */
const wood=cv(1024,512,(x,w,h)=>{x.fillStyle='#8a5a34';x.fillRect(0,0,w,h);for(let i=0;i<220;i++){x.strokeStyle='rgba('+(60+Math.random()*50|0)+','+(30+Math.random()*25|0)+',15,'+(.08+Math.random()*.18)+')';x.lineWidth=1+Math.random()*3;x.beginPath();const y=Math.random()*h;x.moveTo(0,y);for(let k=0;k<=8;k++)x.lineTo(k*w/8,y+Math.sin(k*.9+i)*6+Math.random()*4);x.stroke()}});
const desk=new THREE.Mesh(new THREE.BoxGeometry(22,.5,13),new THREE.MeshStandardMaterial({map:wood,roughness:.55}));desk.position.y=-.25;S.add(desk);
/* lamp, pencil, eraser */
const lamp=new THREE.Group();const lm=mat(0x1f2a44,{metalness:.5,roughness:.35});const base=new THREE.Mesh(new THREE.CylinderGeometry(.7,.8,.15,24),lm);lamp.add(base);const arm=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,3.2,10),lm);arm.position.set(.3,1.6,0);arm.rotation.z=-.2;lamp.add(arm);
const shade=new THREE.Mesh(new THREE.ConeGeometry(.75,.9,24,1,true),new THREE.MeshStandardMaterial({color:0x1f2a44,side:THREE.DoubleSide,metalness:.4,roughness:.4}));shade.position.set(.75,3.1,0);shade.rotation.z=.9;lamp.add(shade);
const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),new THREE.MeshBasicMaterial({color:0xfff2c4}));bulb.position.set(.95,2.85,0);lamp.add(bulb);lamp.position.set(-7.2,0,-3.4);S.add(lamp);
const pl=new THREE.PointLight(0xffd9a0,.9,14);pl.position.set(-6,2.6,-2.6);S.add(pl);
const pencil=new THREE.Group();const pb=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,3,6),mat(0xf4c430));pb.rotation.z=Math.PI/2;pencil.add(pb);const tipP=new THREE.Mesh(new THREE.ConeGeometry(.09,.35,6),mat(0xe8c9a0));tipP.rotation.z=-Math.PI/2;tipP.position.x=1.67;pencil.add(tipP);pencil.position.set(-1.5,.09,3.3);pencil.rotation.y=.25;S.add(pencil);
/* the book: covers, page block, an open spread and three flipping pages that curl */
const BW=3,BH=4.2,TOP=.42;const book=new THREE.Group();S.add(book);book.position.set(-1.2,0,-.2);
const coverM=new THREE.MeshStandardMaterial({color:0x8b1e3f,roughness:.55});[-1,1].forEach(s=>{const c=new THREE.Mesh(new THREE.BoxGeometry(BW+.15,.08,BH+.2),coverM);c.position.set(s*(BW/2+.03),.04,0);book.add(c)});
const edge=cv(64,256,(x,w,h)=>{x.fillStyle='#f3ecd8';x.fillRect(0,0,w,h);for(let i=0;i<h;i+=2){x.fillStyle=i%4?'#e6dcc2':'#fbf6e8';x.fillRect(0,i,w,1)}});
const blockM=[new THREE.MeshStandardMaterial({map:edge,roughness:.9}),new THREE.MeshStandardMaterial({map:edge,roughness:.9}),new THREE.MeshStandardMaterial({color:0xfbf6e8,roughness:.9}),new THREE.MeshStandardMaterial({color:0xfbf6e8}),new THREE.MeshStandardMaterial({map:edge}),new THREE.MeshStandardMaterial({map:edge})];
[-1,1].forEach(s=>{const b=new THREE.Mesh(new THREE.BoxGeometry(BW,.3,BH,1,1,1),blockM);b.position.set(s*BW/2,.23,0);book.add(b)});
const goldGlow=new THREE.Mesh(new THREE.BoxGeometry(BW+.06,.32,BH+.06),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:0}));goldGlow.position.set(BW/2,.23,0);book.add(goldGlow);
function pageCanvas(){const c=document.createElement('canvas');c.width=360;c.height=500;const t=new THREE.CanvasTexture(c);t.anisotropy=4;return{c:c,t:t,n:-1}}
const LINES=[];for(let i=0;i<14;i++)LINES.push(.45+Math.random()*.5);
function drawPage(P,n,side,gold){if(P.n===n&&P.g===gold)return;P.n=n;P.g=gold;const x=P.c.getContext('2d'),w=360,h=500;x.fillStyle=gold?'#fff3c4':'#fbf6e8';x.fillRect(0,0,w,h);
 const sh=x.createLinearGradient(side<0?w:0,0,side<0?w-40:40,0);sh.addColorStop(0,'rgba(80,60,30,.22)');sh.addColorStop(1,'rgba(80,60,30,0)');x.fillStyle=sh;x.fillRect(side<0?w-40:0,0,40,h);
 x.fillStyle='#b9ae95';x.font='600 13px Geist,system-ui';x.textAlign='center';x.fillText('CHAPTER '+(1+Math.floor(n/40)),w/2,34);
 for(let i=0;i<13;i++){x.fillStyle='rgba(60,55,45,.3)';x.fillRect(34,62+i*22,(w-68)*LINES[(i+n)%14],7)}
 const d=n%10,col={0:'#d62839',2:'#1d2433',4:'#2b6cff',6:'#16a34a',8:'#9333ea'}[d];x.font='800 92px Geist,system-ui';x.textAlign=side<0?'left':'right';x.fillStyle='rgba(29,36,51,.9)';x.fillText(String(Math.floor(n/10)),side<0?30:w-30-56,h-34);x.fillStyle=col;x.fillText(String(d),side<0?30+x.measureText(String(Math.floor(n/10))).width:w-30,h-34);P.t.needsUpdate=true}
const leftP=pageCanvas(),rightP=pageCanvas();
const lp=new THREE.Mesh(new THREE.PlaneGeometry(BW-.06,BH-.06),new THREE.MeshStandardMaterial({map:leftP.t,roughness:.9}));lp.rotation.x=-Math.PI/2;lp.position.set(-BW/2,TOP-.035,0);book.add(lp);
const rp=new THREE.Mesh(new THREE.PlaneGeometry(BW-.06,BH-.06),new THREE.MeshStandardMaterial({map:rightP.t,roughness:.9}));rp.rotation.x=-Math.PI/2;rp.position.set(BW/2,TOP-.035,0);book.add(rp);
const flips=[0,1,2].map(()=>{const g=new THREE.PlaneGeometry(BW-.06,BH-.06,18,1);g.translate((BW-.06)/2,0,0);g.rotateX(-Math.PI/2);const P=pageCanvas();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:P.t,side:THREE.DoubleSide,roughness:.9}));m.position.y=TOP-.02;book.add(m);m.visible=false;
 return{m:m,P:P,base:Float32Array.from(g.attributes.position.array),a:0,on:false}});
function bend(f,a){const pos=f.m.geometry.attributes.position,b=f.base,W=BW-.06,c=-.9*Math.sin(a);for(let i=0;i<pos.count;i++){const x=b[i*3],u=x/W;let X,Y;if(Math.abs(c)<1e-3){X=x*Math.cos(a);Y=x*Math.sin(a)}else{X=W/c*(Math.sin(a+c*u)-Math.sin(a));Y=W/c*(Math.cos(a)-Math.cos(a+c*u))}pos.setX(i,X);pos.setY(i,Math.max(0,Y));pos.setZ(i,b[i*3+2])}pos.needsUpdate=true;f.m.geometry.computeVertexNormals()}
/* bookmark power-up */
const mark=new THREE.Mesh(new THREE.BoxGeometry(.28,.02,1.6),mat(0x2b6cff));mark.position.set(BW*.62,TOP+.02,BH/2+.5);book.add(mark);mark.visible=false;
/* the desk pitch */
const dio=new THREE.Group();dio.position.set(5.3,0,-.4);S.add(dio);const disc=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.75,.22,48),mat(0x4f9a3e,{roughness:.9}));disc.position.y=.11;dio.add(disc);
const rim=new THREE.Mesh(new THREE.TorusGeometry(2.6,.04,6,64),mat(0xffffff));rim.rotation.x=Math.PI/2;rim.position.y=.23;dio.add(rim);
const strip=new THREE.Mesh(new THREE.BoxGeometry(.5,.02,3.6),mat(0xd2b47a,{roughness:.95}));strip.position.y=.23;dio.add(strip);
const SC=.2;const mini=new THREE.Group();mini.position.set(0,.235,1.4);mini.scale.setScalar(SC);dio.add(mini);
const bt=CK.player({bat:true,pads:true,helmet:true,gloves:true,kit:0xf2f4f8,trim:0x8b1e3f,helmetCol:0x8b1e3f});mini.add(bt.g);bt.g.position.set(-.32,0,-1.05);bt.face(Math.PI/2);
const bw=CK.player({kit:0x2b6cff,trim:0xffd23f});mini.add(bw.g);bw.g.position.set(.6,0,-13.5);bw.face(0);
const sA=CK.stumps(0);mini.add(sA.g);const sB=CK.stumps(-14);mini.add(sB.g);
const mb=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),mat(0xc8102e));dio.add(mb);mb.visible=false;
/* game */
const RULE={0:['OUT',0],2:['2',2],4:['FOUR',4],6:['SIX',6],8:['NO BALL',1]};
let busy=false,st='menu',inn=1,runs=0,wk=0,balls=0,target=0,yours=0,page=2,flipping=false,stopIn=-1,rate=13,acc=0,gold=false,shield=false,over=[],res=null,resT=0,auto=false,autoT=0,lastFlip=0,score=0;
const MAXB=12,MAXW=3;
function hudT(){const lbl=inn===1?'Your innings':'CPU chasing';hud.textContent=(inn===1?'You':'CPU')+' '+runs+'/'+wk+' · Ball '+Math.min(MAXB,balls+1)+'/'+MAXB+(inn===2?' · Target '+target:'');CK.sb({team:inn===1?'YOU':'CPU',runs:runs,wk:wk,balls:balls,of:2,target:inn===2?target:null,over:over.slice(-6),label:lbl,extra:shield?[['Bookmark','saves 1']]:[]})}
function setSpread(){drawPage(leftP,page-1,-1,false);drawPage(rightP,page,1,gold)}
function startFlip(){if(flipping)return;flipping=true;stopIn=-1;gold=Math.random()<.16;goldGlow.material.opacity=0;beep(500,.05,'triangle',.05);CK.com(gold?'Gold edge! This ball counts double':'',gold?1400:1)}
function stopFlip(){if(!flipping||stopIn>=0)return;stopIn=1+Math.floor(Math.random()*2);beep(700,.04,'triangle',.05)}
function settle(){flipping=false;const d=page%10,r=RULE[d];let add=r[1],txt=r[0];if(gold&&d!==0){add*=2}
 if(d===0&&shield){shield=false;mark.visible=false;txt='SAVED';add=0;CK.call('SAVED','The bookmark keeps you in','#8aa4ff');over.push(0);balls++;play('defend')}
 else if(d===0){wk++;over.push('W');balls++;CK.call('OUT','Page '+page,'#ff5a5f');beep(120,.4,'sawtooth',.1);shake=.12;play('out')}
 else{runs+=add;if(d!==8)balls++;over.push(d===8?'nb':add);CK.call(d===8?'NO BALL':txt==='FOUR'||txt==='SIX'?(gold?txt+' ×2':txt):add+' RUNS',(gold?'Gold page · ':'')+'page '+page,d===6?'#c6ff5c':d===4?'#8aa4ff':'#fff');beep(400+add*80,.15,'triangle',.08);play(d===6?'six':d===4?'four':d===8?'nb':'two')}
 if(page%50===0&&!shield){shield=true;mark.visible=true;CK.com('Page '+page+': a bookmark! It saves your next wicket',2200)}
 hudT();if(inn===1){yours=runs;score=runs;MIV.score(score)}res={t:0};
 const done=wk>=MAXW||balls>=MAXB||(inn===2&&runs>=target);if(done){busy=true;setTimeout(endInnings,1500)}}
function play(k){bt.pose(k==='out'?'drive':k==='defend'?'defend':k==='six'?'drive':'drive',22);setTimeout(()=>bt.pose(k==='six'?'loft':k==='out'?'dejected':k==='defend'?'defend':'driveF',9),170);bw.pose('bowlRel',20);setTimeout(()=>bw.pose('bowlFol',8),150);
 if(k==='out'){sA.knock(new THREE.Vector3(0,0,1),1.2);sA.g.position.set(0,0,0)}mb.visible=true;mb.userData={k:k,t:0};if(k!=='out'&&k!=='defend')CK.knock(k==='six'?1:.6)}
function endInnings(){busy=false;if(inn===1){inn=2;target=runs+1;runs=0;wk=0;balls=0;over=[];page=2+2*Math.floor(Math.random()*40);setSpread();shield=false;mark.visible=false;CK.call('INNINGS BREAK','CPU needs '+target+' off 12','#ff8a5c');hudT();auto=true;autoT=-1.2;return}
 st='over';auto=false;const won=runs<target;const sc=yours+(won?60+(target-1-runs)*5:0);MIV.over(sc);setTimeout(()=>{show(won?'You win!':runs>=target?'CPU won':'Tied',(won?'Defended '+yours+'. ':'CPU chased '+target+'. ')+'Score '+sc+'. Tap to open a new book.');begin(start)},1100)}
function act(){if(st!=='play'||auto||busy||!ok()||res&&res.t<.4)return;if(!flipping)startFlip();else stopFlip()}
addEventListener('pointerdown',act);addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat){e.preventDefault();act()}});
function start(){inn=1;runs=0;wk=0;balls=0;over=[];page=2;shield=false;mark.visible=false;setSpread();st='play';auto=false;res=null;hudT();MIV.start();sA.reset();CK.com('Tap to start flipping, tap again to stop',2400)}
setSpread();hudT();bt.pose('stance').snap();
show('Book Cricket 3D','The classroom game, on a real desk. Tap to start flipping, tap again to stop: the pages carry on for a moment, then the last digit of the right-hand page is the ball. 0 is out, 2, 4 and 6 are runs, 8 is a no-ball worth one and a free flip. A gold edge doubles the runs, and every 50th page leaves a bookmark that saves your next wicket. You bat 12 balls, then the computer chases your total. The little pitch plays every ball out.');begin(start);
CK.cam.cut([1.6,8.4,7.6],[1.4,0,-.2],46);
loop((dt,t)=>{
 /* page flipping: up to three pages in the air at once */
 if(flipping||flips.some(f=>f.on)){if(flipping){acc+=dt*rate;if(acc>=1){acc=0;page+=2+2*Math.floor(Math.random()*3);if(page>398)page=2+2*Math.floor(Math.random()*10);const f=flips.find(f=>!f.on);if(f){f.on=true;f.a=0;f.m.visible=true;drawPage(f.P,page-1,-1,false)}drawPage(rightP,page,1,gold);beep(900+Math.random()*300,.012,'square',.015);if(stopIn>=0){stopIn--;if(stopIn<0){rate=13;settle()}else rate*=.6}}}
  flips.forEach(f=>{if(!f.on)return;f.a+=dt*Math.PI*3.4;if(f.a>=Math.PI){f.on=false;f.m.visible=false;drawPage(leftP,f.P.n,-1,false);return}bend(f,f.a)})}
 goldGlow.material.opacity=gold&&flipping?.35+.25*Math.sin(t*18):0;
 /* computer innings: it flips by itself */
 if(st==='play'&&auto&&!busy){autoT+=dt;if(!flipping&&!res&&autoT>.2){startFlip();autoT=0}else if(flipping&&stopIn<0&&autoT>.5+Math.random()*.4)stopFlip();if(res&&res.t>1.1){res=null;autoT=0}}
 if(res){res.t+=dt;if(res.t>1.3&&!auto){res=null;bt.pose('stance',6);bw.pose('idle',6);sA.reset()}if(auto&&res&&res.t>1.1){bt.pose('stance',6);bw.pose('idle',6);sA.reset()}}
 if(mb.visible){const u=mb.userData;u.t+=dt;const k=u.k,tt=u.t;let x=0,y=.45,z=1.4-.2;if(k==='six'){x=-tt*1.2;y=.45+tt*2.4-tt*tt*2.2;z=1.2-tt*2.6}else if(k==='four'){x=tt*2.2;y=.27;z=1.2-tt*1.6}else if(k==='two'||k==='nb'){x=-tt*1.1;y=.27;z=1.2-tt*.8}else{z=1.2+tt*.3;y=.3}mb.position.set(x,Math.max(.27,y),z);if(tt>1.2)mb.visible=false}
 CK.cam.to([1.6+Math.sin(t*.2)*.3,8.4,7.6],[1.4,0,-.2],2,46)});
