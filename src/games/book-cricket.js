S.background=new THREE.Color(0x3b2a5c);lights(1.1);
const desk=new THREE.Mesh(new THREE.BoxGeometry(14,.4,10),mat(0x9c6b3f));desk.position.y=-.2;S.add(desk);
const book=new THREE.Group();S.add(book);
const coverM=mat(0x2f5bff),paperM=mat(0xfaf6ea);
[-1,1].forEach(s=>{const c=new THREE.Mesh(new THREE.BoxGeometry(3.2,.1,4.4),coverM);c.position.set(s*1.65,.05,0);book.add(c);const st=new THREE.Mesh(new THREE.BoxGeometry(3,.35,4.2),paperM);st.position.set(s*1.6,.27,0);book.add(st)});
const left=labelMesh('',2.8,3.8,'#faf6ea','#141a3a');left.rotation.x=-Math.PI/2;left.position.set(-1.6,.46,0);book.add(left);
const right=labelMesh('',2.8,3.8,'#faf6ea','#141a3a');right.rotation.x=-Math.PI/2;right.position.set(1.6,.46,0);book.add(right);
const flipPiv=new THREE.Group();flipPiv.position.y=.47;book.add(flipPiv);const fp=new THREE.Mesh(new THREE.PlaneGeometry(2.9,4),new THREE.MeshStandardMaterial({color:0xfffdf5,side:THREE.DoubleSide}));fp.rotation.x=-Math.PI/2;fp.position.x=1.5;flipPiv.add(fp);
const bat=new THREE.Mesh(new THREE.BoxGeometry(.4,.12,3),mat(0xe9c46a));bat.position.set(-4.6,.08,.6);bat.rotation.y=.4;S.add(bat);const ball=new THREE.Mesh(new THREE.SphereGeometry(.3,14,10),mat(0xd62828));ball.position.set(4.4,.3,-1.4);S.add(ball);
const RULE={0:['OUT!',0,'#ff5a5f'],2:['2 runs',2,'#fff'],4:['FOUR!',4,'#3dff8a'],6:['SIX!',6,'#ffd23f'],8:['No ball +1',1,'#35e0ff']};
let st='menu',runs=0,wk=0,balls=0,flipping=false,page=2,ft=0,gold=false,goldPage=-1,hist=[];
function pageText(p){return String(p)}
function setPages(p){left.userData.set(String(p-1));right.userData.set(pageText(p))}
function hudT(){hud.textContent='Runs '+runs+' / '+wk+'   ·   Ball '+Math.min(18,balls+1)+'/18   ·   '+hist.slice(-6).join(' ')}
function startFlip(){flipping=true;gold=Math.random()<.18;goldPage=-1;beep(500,.05,'triangle',.05)}
function stopFlip(){flipping=false;const d=page%10;let r=RULE[d];let txt=r[0],add=r[1];if(gold&&d!==0){add*=2;txt='GOLD PAGE! '+txt+' ×2'}
 runs+=add;if(d===0){wk++;shake=.15;beep(120,.4,'sawtooth',.1)}else beep(400+add*90,.15,'triangle',.08);if(d!==8)balls++;hist.push(d===0?'W':add);say(txt,gold&&d?'#ffd23f':r[2],1200);hudT();MIV.score(runs);
 if(wk>=3||balls>=18){st='over';setTimeout(()=>{MIV.over(runs);show(runs+'/'+wk,'Book cricket innings over · tap to open a new book');begin(start)},900)}}
function act(){if(st!=='play'||!ok())return;if(flipping)stopFlip();else startFlip()}
addEventListener('pointerdown',act);addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat)act()});
function start(){runs=0;wk=0;balls=0;hist=[];page=2;setPages(page);st='play';hudT();MIV.start()}
setPages(2);show('Book Cricket 3D','Tap to start flipping, tap again to stop. The last digit of the right-hand page is your score: 0 is out, 2/4/6 are runs, 8 is a no-ball. Gold flashes double your runs.');begin(start);
C.position.set(0,7.5,4.6);C.lookAt(0,0,.3);
loop((dt,t)=>{if(flipping){ft+=dt*14;if(ft>=1){ft=0;page+=2+2*Math.floor(Math.random()*3);if(page>398)page=2+2*Math.floor(Math.random()*10);setPages(page);beep(900+Math.random()*200,.015,'square',.02)}flipPiv.rotation.z=ft*Math.PI;
 const glow=gold&&Math.sin(t*20)>0;right.material.color.set(glow?0xfff1a0:0xffffff)}else{flipPiv.rotation.z*=.8;right.material.color.set(0xffffff)}fp.visible=flipping;
 book.rotation.y=Math.sin(t*.4)*.03});