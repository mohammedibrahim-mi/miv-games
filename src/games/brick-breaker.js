// Brick Breaker — bounce the ball off your paddle to smash brick patterns. Catch power-ups: multi-ball, wide paddle, laser, slow ball, extra life.
S.background=new THREE.Color(0x141233);
S.add(new THREE.HemisphereLight(0xffffff,0x4433aa,1));const key=new THREE.DirectionalLight(0xffffff,.7);key.position.set(2,6,10);S.add(key);
const W=9,TOP=7,BOT=-6,PY=-5.2,BRR=.18;
const back=new THREE.Mesh(new THREE.PlaneGeometry(W*2+1,14.5),new THREE.MeshBasicMaterial({color:0x1e1b4a}));back.position.set(0,.6,-.6);S.add(back);
for(let i=0;i<40;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.03,4,3),new THREE.MeshBasicMaterial({color:0xffffff}));s.position.set((Math.random()-.5)*W*2,Math.random()*14-6,-.55);S.add(s)}
const frameM=mat(0x8a5cff,{flatShading:false});[[-W-.2,.6,.4,14.6],[W+.2,.6,.4,14.6],[0,TOP+.2,W*2+.8,.4]].forEach(f=>{const m=new THREE.Mesh(new THREE.BoxGeometry(f[2],f[3],.6),frameM);m.position.set(f[0],f[1],0);S.add(m)});
const paddle=new THREE.Mesh(new THREE.BoxGeometry(1,.32,.6),new THREE.MeshStandardMaterial({color:0xff4f9a,roughness:.3}));paddle.position.y=PY;S.add(paddle);
const ballG=new THREE.SphereGeometry(BRR,18,12),ballMat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x8af0ff,emissiveIntensity:.4});
const BC=[0xff4f6d,0xff9a3d,0xffd23f,0x2fc77a,0x3d9bff,0x9b6bff];
const PU={multi:[0x3dd6ff,'Multi-ball'],wide:[0x2fc77a,'Wide paddle'],laser:[0xff4f6d,'Laser'],slow:[0xffd23f,'Slow ball'],life:[0xff8ac4,'Extra life']};
let st='menu',level=1,score=0,lives=3,balls=[],bricks=[],drops=[],shots=[],pw=1.6,px=0,wideT=0,laserT=0,slowT=0,stuck=true,combo=0,lasCool=0;
const LAY=[r=>true,(r,c)=>(r+c)%2===0,(r,c)=>Math.abs(c-5.5)<=r*.9+.5,(r,c)=>r%2===0||c===0||c===11,(r,c)=>!(r>1&&r<5&&c>3&&c<8),(r,c)=>Math.abs(c-5.5)+r<8];
function build(){bricks.forEach(b=>S.remove(b.m));bricks=[];const rows=Math.min(8,4+Math.floor(level/2)),f=LAY[(level-1)%LAY.length];
 for(let r=0;r<rows;r++)for(let c=0;c<12;c++){if(!f(r,c))continue;const hp=level>=3&&r<2?2:level>=5&&r===0?3:1;const steel=level>=4&&r===rows-1&&c%4===1;
  const m=new THREE.Mesh(new THREE.BoxGeometry(1.36,.48,.6),new THREE.MeshStandardMaterial({color:steel?0x9aa4b2:BC[(r+level)%BC.length],roughness:steel?.2:.45,metalness:steel?.6:0}));m.position.set(-W+.75+c*1.5,TOP-.8-r*.6,0);S.add(m);
  bricks.push({m:m,hp:steel?999:hp,steel:steel,x:m.position.x,y:m.position.y})}}
function newBall(){const m=new THREE.Mesh(ballG,ballMat);S.add(m);const b={m:m,x:px,y:PY+.4,vx:0,vy:0};balls.push(b);return b}
function resetBall(){balls.forEach(b=>S.remove(b.m));balls=[];newBall();stuck=true}
function launch(){if(st!=='play'||!stuck)return;stuck=false;const sp=spd();balls.forEach(b=>{b.vx=(Math.random()-.5)*3;b.vy=sp});beep(500,.05,'triangle',.06)}
function spd(){return(7+level*.5)*(slowT>0?.65:1)}
function hudT(){hud.textContent='Level '+level+' · Score '+score+' · Lives '+'♥'.repeat(Math.max(0,lives))+(combo>2?' · Combo ×'+combo:'')+(laserT>0?' · Laser':'')+(wideT>0?' · Wide':'')+(slowT>0?' · Slow':'')}
function hitBrick(b,ball){if(b.steel){beep(900,.03,'square',.04);return}b.hp--;combo++;if(b.hp>0){b.m.material.color.offsetHSL(0,0,.12);beep(400,.04,'square',.05);return}
 S.remove(b.m);bricks.splice(bricks.indexOf(b),1);const pts=10*level*Math.min(8,combo);score+=pts;MIV.score(score);MIV.fx(b.m.position,[b.m.material.color.getHex(),0xffffff],12,3);beep(520+Math.min(combo,12)*60,.06,'triangle',.07);shake=.03;
 if(Math.random()<.14){const ks=Object.keys(PU),k=ks[Math.floor(Math.random()*ks.length)];const m=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.3,16),new THREE.MeshStandardMaterial({color:PU[k][0],emissive:PU[k][0],emissiveIntensity:.35}));m.rotation.x=Math.PI/2;m.position.copy(b.m.position);S.add(m);drops.push({m:m,k:k})}
 if(!bricks.some(x=>!x.steel)){st='between';score+=200*level;MIV.score(score);say('Level '+level+' clear! +'+200*level,'#7dffb0',1300);MIV.fx(new THREE.Vector3(0,2,0),BC,50,7);setTimeout(()=>{level++;build();resetBall();st='play';hudT()},1500)}hudT()}
function lose(){lives--;if(lives<0){st='over';MIV.over(score);show('Score '+score,'Reached level '+level+'. Tap to play again.');begin(start);return}say(lives?'Ball lost · '+lives+' left':'Last life!','#ff4f6d',900);beep(180,.3,'sawtooth',.08);combo=0;wideT=0;laserT=0;resetBall();hudT()}
function start(){level=1;score=0;lives=3;drops.forEach(d=>S.remove(d.m));drops=[];shots.forEach(s=>S.remove(s.m));shots=[];build();resetBall();st='play';MIV.start();hudT()}
addEventListener('pointermove',e=>{const v=new THREE.Vector3(e.clientX/innerWidth*2-1,0,.5).unproject(C);const d=v.sub(C.position).normalize();px=C.position.x+d.x*(-C.position.z/d.z)});
addEventListener('pointerdown',e=>{if(!(e.target.closest&&e.target.closest('button'))&&ok())launch()});addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp')launch()});
build();resetBall();show('Brick Breaker','Move the mouse or finger (or the arrow keys) to slide the paddle; tap or Space to launch. Smash every coloured brick; silver steel bricks cannot break. Catch falling power-ups: multi-ball, wide paddle, laser, slow ball and extra life. Quick chains build a combo.');begin(start);
C.position.set(0,.4,15.5);C.lookAt(0,.4,0);
loop((dt,t)=>{
 const k=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(k)px+=k*dt*14;
 wideT-=dt;laserT-=dt;slowT-=dt;lasCool-=dt;pw+=((wideT>0?2.8:1.6)-pw)*Math.min(1,dt*8);px=Math.max(-W+pw/2,Math.min(W-pw/2,px));paddle.position.x=px;paddle.scale.x=pw;paddle.material.color.set(laserT>0?0xff4f6d:0xff4f9a);
 if(st==='play'){if(stuck)balls.forEach(b=>{b.x=px;b.y=PY+.4});
  if(laserT>0&&lasCool<=0&&!stuck){lasCool=.35;[-1,1].forEach(s=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.08,.4,.08),new THREE.MeshBasicMaterial({color:0xff4f6d}));m.position.set(px+s*pw*.4,PY+.3,0);S.add(m);shots.push({m:m})});beep(1200,.03,'square',.03)}
  const sub=4,h=dt/sub;for(let s=0;s<sub;s++){for(let i=balls.length-1;i>=0;i--){const b=balls[i];if(stuck)break;const sp=spd();const l=Math.hypot(b.vx,b.vy)||1;b.vx=b.vx/l*sp;b.vy=b.vy/l*sp;b.x+=b.vx*h;b.y+=b.vy*h;
    if(b.x<-W+BRR){b.x=-W+BRR;b.vx=Math.abs(b.vx)}if(b.x>W-BRR){b.x=W-BRR;b.vx=-Math.abs(b.vx)}if(b.y>TOP-BRR){b.y=TOP-BRR;b.vy=-Math.abs(b.vy)}
    if(b.vy<0&&b.y<PY+.16+BRR&&b.y>PY-.2&&Math.abs(b.x-px)<pw/2+BRR){const o=(b.x-px)/(pw/2);b.vx=o*sp*.85;b.vy=Math.sqrt(Math.max(.2,sp*sp-b.vx*b.vx));combo=0;beep(320,.04,'triangle',.05);paddle.scale.y=.7}
    for(const br of bricks){const dx=b.x-br.x,dy=b.y-br.y;if(Math.abs(dx)<.68+BRR&&Math.abs(dy)<.24+BRR){const ox=.68+BRR-Math.abs(dx),oy=.24+BRR-Math.abs(dy);if(ox<oy){b.vx=Math.sign(dx)*Math.abs(b.vx);b.x+=Math.sign(dx)*ox}else{b.vy=Math.sign(dy)*Math.abs(b.vy);b.y+=Math.sign(dy)*oy}hitBrick(br,b);break}}
    if(b.y<BOT){S.remove(b.m);balls.splice(i,1)}}}
  if(!balls.length&&st==='play')lose();
  for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.m.position.y+=dt*16;let hit=false;for(const br of bricks){if(Math.abs(s.m.position.x-br.x)<.7&&Math.abs(s.m.position.y-br.y)<.3){hitBrick(br,null);hit=true;break}}if(hit||s.m.position.y>TOP){S.remove(s.m);shots.splice(i,1)}}
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.m.position.y-=dt*3.2;d.m.rotation.y+=dt*3;if(d.m.position.y<PY+.3&&d.m.position.y>PY-.3&&Math.abs(d.m.position.x-px)<pw/2+.3){const k=d.k;
    if(k==='multi'){const src=balls[0]||newBall();[1,2].forEach(j=>{const nb=newBall();nb.x=src.x;nb.y=src.y;nb.vx=(j-1.5)*6;nb.vy=Math.abs(src.vy)||spd()})}if(k==='wide')wideT=12;if(k==='laser')laserT=8;if(k==='slow')slowT=10;if(k==='life')lives++;
    say(PU[k][1]+'!','#'+PU[k][0].toString(16).padStart(6,'0'),800);beep(880,.12,'triangle',.08);S.remove(d.m);drops.splice(i,1);hudT()}else if(d.m.position.y<BOT){S.remove(d.m);drops.splice(i,1)}}}
 paddle.scale.y+=(1-paddle.scale.y)*Math.min(1,dt*10);
 balls.forEach(b=>b.m.position.set(b.x,b.y,0));
});
