// Fruit Merge v2 — drop fruit into a jar; matching fruit merges up 11 tiers. Chain merges for combos, earn Shake and Pop power-ups.
S.background=new THREE.Color(0xfff1f7);
S.add(new THREE.HemisphereLight(0xffffff,0xd8c8ff,1.05));const key=new THREE.DirectionalLight(0xffffff,.7);key.position.set(3,8,10);S.add(key);
const TIERS=[['Cherry',.28,0xe8324a],['Strawberry',.36,0xff4d6d],['Grape',.46,0x8a4dff],['Lime',.56,0x7ed957],['Orange',.68,0xff9a2e],['Apple',.8,0xe94b3c],['Pear',.94,0xd6e35a],['Peach',1.08,0xffb38a],['Pineapple',1.22,0xffd23f],['Melon',1.38,0x9be08a],['Watermelon',1.56,0x2fa84f]];
const JW=4.2,JH=7.4,LINE=6.2;
// jar
const jar=new THREE.Group();S.add(jar);
const glass=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.22,roughness:.05,metalness:.1});
[[-JW-.1,JH/2,.2,JH+.2],[JW+.1,JH/2,.2,JH+.2]].forEach(w=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w[2],w[3],1.4),glass);m.position.set(w[0],w[1],0);jar.add(m)});
const floor=new THREE.Mesh(new THREE.BoxGeometry(JW*2+.4,.3,1.6),mat(0xffc6dd,{flatShading:false}));floor.position.y=-.15;jar.add(floor);
const back=new THREE.Mesh(new THREE.PlaneGeometry(JW*2,JH),new THREE.MeshBasicMaterial({color:0xfff8fb}));back.position.set(0,JH/2,-.75);jar.add(back);
const line=new THREE.Mesh(new THREE.PlaneGeometry(JW*2,.05),new THREE.MeshBasicMaterial({color:0xff4d6d,transparent:true,opacity:.5}));line.position.set(0,LINE,.71);jar.add(line);
const aim=new THREE.Mesh(new THREE.PlaneGeometry(.04,LINE+.6),new THREE.MeshBasicMaterial({color:0x8a5cff,transparent:true,opacity:.25}));aim.position.z=.72;S.add(aim);
const eyeM=new THREE.MeshBasicMaterial({color:0x1d1745}),leafM=mat(0x3fae4a);
function fruitMesh(t){const T=TIERS[t];const g=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(T[1],24,18),new THREE.MeshStandardMaterial({color:T[2],roughness:.35}));g.add(b);
 if(t===10){for(let k=0;k<6;k++){const s=new THREE.Mesh(new THREE.TorusGeometry(T[1]*.99,.035,4,30),mat(0x1d6b33));s.rotation.y=k/6*Math.PI;g.add(s)}}
 [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(T[1]*.11,8,6),eyeM);e.position.set(s*T[1]*.32,T[1]*.12,T[1]*.93);g.add(e)});
 const leaf=new THREE.Mesh(new THREE.ConeGeometry(T[1]*.22,T[1]*.45,5),leafM);leaf.position.y=T[1]*1.02;leaf.rotation.z=.5;g.add(leaf);S.add(g);return g}
let st='menu',F=[],held=null,heldT=0,nextT=0,ax=0,score=0,combo=0,comboT=0,danger=0,coolDrop=0,shakeP=0,popP=0,unlocked=0,maxT=0,merges=0;
let nextM=null;
const prevL=labelMesh('Next',1.4,.4,null,'#4e4878');prevL.position.set(JW+1.6,JH+.35,0);S.add(prevL);
function pick(){const m=Math.min(4,1+Math.floor(maxT/2));return Math.floor(Math.random()*m)}
function newHeld(){heldT=nextT;nextT=pick();if(held)S.remove(held);held=fruitMesh(heldT);if(nextM)S.remove(nextM);nextM=fruitMesh(nextT);nextM.scale.setScalar(.6);nextM.position.set(JW+1.6,JH-.6,0)}
function hudT(){hud.textContent='Score '+score+(combo>1?' · Combo ×'+combo:'')+' · Biggest '+TIERS[maxT][0]+' · Shake '+shakeP+' · Pop '+popP+(danger>0?' · Danger!':'')}
function reset(){F.forEach(f=>S.remove(f.m));F=[];score=0;combo=0;danger=0;shakeP=1;popP=1;unlocked=0;maxT=0;merges=0;nextT=0;newHeld();hudT()}
function drop(){if(st!=='play'||coolDrop>0||!held)return;const r=TIERS[heldT][1];F.push({t:heldT,x:Math.max(-JW+r,Math.min(JW-r,ax)),y:JH+.2,px:0,py:0,vx:0,vy:0,m:held,age:0});F[F.length-1].px=F[F.length-1].x;F[F.length-1].py=F[F.length-1].y+.02;held=null;coolDrop=.45;beep(420,.06,'sine',.06);setTimeout(()=>{if(st==='play')newHeld()},250)}
function usePow(k){if(st!=='play')return;if(k==='shake'&&shakeP>0){shakeP--;F.forEach(f=>{f.px=f.x-(Math.random()-.5)*.25;f.py=f.y-.3-Math.random()*.2});shake=.35;say('Shake!','#8a5cff',700);beep(160,.3,'sawtooth',.08)}
 if(k==='pop'&&popP>0&&F.length){popP--;let mi=0;F.forEach((f,i)=>{if(f.t<F[mi].t)mi=i});const f=F[mi];const lo=F.filter(g=>g.t===f.t);lo.forEach(g=>{MIV.fx(new THREE.Vector3(g.x,g.y,.5),[TIERS[g.t][2],0xffffff],12,3);S.remove(g.m)});F=F.filter(g=>g.t!==f.t);say('Pop! cleared '+lo.length+' '+TIERS[f.t][0]+(lo.length>1?'s':''),'#ff4d6d',900);beep(900,.15,'triangle')}hudT()}
btnBar([['Shake',()=>usePow('shake'),'#c7b3ff'],['Pop',()=>usePow('pop'),'#ffb3c7']],'right:12px;bottom:14px');
addEventListener('pointermove',e=>{const p=groundPtZ(e);if(p!=null)ax=p});
addEventListener('pointerup',e=>{if(e.target&&e.target.closest&&e.target.closest('button'))return;const p=groundPtZ(e);if(p!=null)ax=p;if(ok())drop()});
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowDown')drop();if(e.code==='KeyQ')usePow('shake');if(e.code==='KeyE')usePow('pop')});
function groundPtZ(e){const v=new THREE.Vector3(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1,.5).unproject(C);const d=v.sub(C.position).normalize();const t=(0-C.position.z)/d.z;if(t<0)return null;return Math.max(-JW+.3,Math.min(JW-.3,C.position.x+d.x*t))}
function merge(a,b){const t=a.t+1;S.remove(a.m);S.remove(b.m);F=F.filter(f=>f!==a&&f!==b);const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
 combo=comboT>0?combo+1:1;comboT=1.3;merges++;const pts=(t*t+t)*5*Math.max(1,combo);score+=pts;MIV.score(score);
 MIV.fx(new THREE.Vector3(x,y,.6),[TIERS[Math.min(t,10)][2],0xffffff,0xffe17a],14+t*2,2+t*.3);beep(440*Math.pow(1.122,t+combo),.12,'triangle',.1);
 if(combo>=3)say('Combo ×'+combo+'  +'+pts,'#ff8ac4',700);
 if(t>10){say('Double watermelon! +1000','#2fa84f',1400);score+=1000;MIV.fx(new THREE.Vector3(x,y,.6),[0x2fa84f,0xffd36e,0xff8ac4],50,7);return}
 if(t>maxT){maxT=t;if(t>=4)say('New fruit: '+TIERS[t][0]+'!','#ffd36e',1100)}
 const n={t:t,x:x,y:y,px:x,py:y+.05,m:fruitMesh(t),age:1,pop:0};n.m.scale.setScalar(.5);F.push(n);
 if(merges%12===0){shakeP++;say('+1 Shake','#8a5cff',800)}if(merges%20===0){popP++;say('+1 Pop','#ff4d6d',800)}}
function over(){st='over';shake=.4;beep(110,.6,'sawtooth',.1);MIV.over(score);show('Score '+score,'Biggest fruit: '+TIERS[maxT][0]+'. '+(maxT<10?'Next to discover: '+TIERS[maxT+1][0]+'.':'You grew a watermelon!')+' Tap to play again.');begin(start)}
function start(){reset();st='play';MIV.start()}
reset();show('Fruit Merge','Move to aim, tap or Space to drop. Two of the same fruit merge into the next one; chain merges quickly for combo points. Merges earn Shake (Q) and Pop (E) power-ups. Do not let the fruit stay above the red line.');begin(start);
C.position.set(0,JH/2+.6,11.5);C.lookAt(0,JH/2-.3,0);
loop((dt,t)=>{
 coolDrop-=dt;comboT-=dt;if(comboT<=0)combo=0;
 if(held){const r=TIERS[heldT][1];held.position.set(Math.max(-JW+r,Math.min(JW-r,ax)),JH+.5+Math.sin(t*4)*.05,0);held.rotation.z=Math.sin(t*2)*.1;aim.position.set(held.position.x,(LINE+.6)/2,0)}
 if(nextM)nextM.rotation.y+=dt;
 if(st==='play'){const sub=4,h=Math.min(dt,1/30)/sub;
  for(let s2=0;s2<sub;s2++){F.forEach(f=>{const vx=(f.x-f.px)*.995,vy=(f.y-f.py)*.995;f.px=f.x;f.py=f.y;f.x+=vx;f.y+=vy-18*h*h});
   for(let it=0;it<3;it++){for(let i=0;i<F.length;i++){const a=F[i],ra=TIERS[a.t][1]*(a.m.scale.x<1?.85:1);
     if(a.x<-JW+ra)a.x=-JW+ra;if(a.x>JW-ra)a.x=JW-ra;if(a.y<ra)a.y=ra;
     for(let j=i+1;j<F.length;j++){const b=F[j],rb=TIERS[b.t][1];const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=ra+rb;
      if(d<m&&d>1e-4){if(a.t===b.t&&a.t<11&&!a.dead&&!b.dead){a.dead=b.dead=1;continue}const o=(m-d)/2,nx=dx/d,ny=dy/d;const wa=TIERS[b.t][1]/(m),wb=TIERS[a.t][1]/(m);a.x-=nx*o*2*wa;a.y-=ny*o*2*wa;b.x+=nx*o*2*wb;b.y+=ny*o*2*wb}}}}}
  const dead=F.filter(f=>f.dead);for(let i=0;i<dead.length;i++)for(let j=i+1;j<dead.length;j++){const a=dead[i],b=dead[j];if(a.t===b.t&&F.includes(a)&&F.includes(b)&&Math.hypot(a.x-b.x,a.y-b.y)<(TIERS[a.t][1]*2+.05)){merge(a,b);break}}
  F.forEach(f=>{f.dead=0;f.age+=dt});
  let over2=F.some(f=>f.age>1.2&&f.y+TIERS[f.t][1]>LINE&&Math.abs(f.y-f.py)<.01);danger=over2?danger+dt:Math.max(0,danger-dt*2);
  line.material.opacity=.4+(danger>0?.5*Math.abs(Math.sin(t*10)):0);if(danger>2.4)over();hudT()}
 F.forEach(f=>{f.m.position.set(f.x,f.y,0);if(f.m.scale.x<1)f.m.scale.setScalar(Math.min(1,f.m.scale.x+dt*5));f.m.rotation.z-=(f.x-f.px)/TIERS[f.t][1]})
});
