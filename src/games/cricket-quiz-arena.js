/* Cricket Quiz Arena: every rules question is acted out on the pitch first. */
CK.stadium({night:true,screenA:-2.3});const PLn=CK.PL;const KIT=0x0e7490,TRIM=0xfacc15;
const batter=CK.player({bat:true,pads:true,helmet:true,gloves:true,kit:0xf2f4f8,trim:0x8b1e3f,helmetCol:0x8b1e3f});const ns=CK.player({bat:true,pads:true,helmet:true,gloves:true,kit:0xf2f4f8,trim:0x8b1e3f,helmetCol:0x8b1e3f});
const bowler=CK.player({kit:KIT,trim:TRIM,pants:0x1b1f2a});const keeper=CK.player({keeper:true,kit:KIT,trim:TRIM,pants:0x1b1f2a,helmet:true,helmetCol:0x1b1f2a});const ump=CK.umpire(-1.7,-PLn-1.6);
const fld=[];for(let i=0;i<8;i++){const f=CK.player({kit:KIT,trim:TRIM,pants:0x1b1f2a});fld.push(f)}const stA=CK.stumps(0),stB=CK.stumps(-PLn);const ball=CK.ball();
/* question bank: [question, answers, correct index, scene, explanation] */
const Q=[
['The ball clears the rope without bouncing. How many runs?',['6','4','5','2'],0,'six','Over the rope on the full is six.'],
['It bounces once, then rolls over the rope. How many runs?',['6','3','4','2'],2,'four','Touching the ground first makes it four.'],
['The ball hits the pad in line with the stumps and would have hit them. The bowler appeals. The decision?',['LBW, out','Not out: it hit the pad','Dead ball','Leg bye'],0,'lbw','Leg before wicket: in line and going on to hit.'],
['The batter misses, is out of the crease, and the keeper breaks the wicket. That is…',['Run out','Stumped','Hit wicket','Bowled'],1,'stumped','Out of the crease, not attempting a run, keeper breaks the wicket: stumped.'],
['A direct hit breaks the wicket while the batter is still short of the crease. That is…',['Stumped','Run out','Obstruction','Not out'],1,'runout','Short of the crease when the wicket is broken: run out.'],
['The umpire stretches both arms out sideways. What is the signal?',['No ball','Wide','Bye','Four'],1,'wide','Both arms out horizontally means wide.'],
['The bowler\'s front foot lands completely beyond the popping crease. The call is…',['Wide','No ball','Dead ball','Fair delivery'],1,'noball','Some part of the front foot must be behind the popping crease.'],
['What follows a front-foot no-ball in limited-overs internationals?',['A free hit','A penalty over','Nothing','A replay of the over'],0,'noball','The next ball is a free hit.'],
['The ball beats the bat and knocks the bails off. The batter is…',['Bowled','Caught','LBW','Stumped'],0,'bowled','Ball hits the wicket from a delivery: bowled.'],
['A fielder catches it on the full before it touches the ground. The batter is…',['Caught','Not out','Run out','Stumped'],0,'caught','A clean catch on the full is out.'],
['How many legal deliveries make an over?',['5','6','8','10'],1,'over','Six legal balls; wides and no-balls are re-bowled.'],
['The umpire raises one finger above the head. That means…',['Out','Four','Bye','New ball'],0,'out','A raised index finger signals out.'],
['The umpire raises both arms straight above the head. That means…',['Out','Six','Wide','Dead ball'],1,'six','Both arms straight up is the signal for six.'],
['The umpire waves one arm from side to side across the chest. That means…',['Four','Wide','Short run','Leg bye'],0,'four','A sweeping wave across the body is four.'],
['How long is the pitch from stumps to stumps?',['20 yards','22 yards','24 yards','18 yards'],1,'field','22 yards, about 20.12 metres.'],
['How many players does each side have on the field?',['9','10','11','12'],2,'field','Eleven a side.'],
['In the first powerplay of a T20, how many fielders may be outside the 30-yard circle?',['2','3','4','5'],0,'field','Only two in the first six overs.'],
['Maximum overs one bowler may bowl in a T20 innings?',['3','4','5','6'],1,'over','Four overs each in a 20-over innings.'],
['Maximum overs one bowler may bowl in a 50-over ODI?',['8','10','12','15'],1,'over','Ten overs each in a 50-over innings.'],
['Runs taken when the ball passes the batter without touching bat or body are…',['Leg byes','Byes','Wides','Overthrows'],1,'wide','No contact with bat or body: byes.'],
['A full, fast ball aimed at the base of the stumps is a…',['Bouncer','Googly','Yorker','Slider'],2,'bowled','The yorker lands at the batter\'s feet.'],
['A leg-spinner\'s ball that turns the other way to a leg-break is a…',['Doosra','Googly','Flipper','Carrom ball'],1,'over','The googly is the leg-spinner\'s wrong\'un.'],
['The two small pieces resting on top of the stumps are the…',['Pegs','Bails','Caps','Studs'],1,'bowled','The bails must be dislodged for most dismissals.'],
['A batter out first ball, for zero, is out for a…',['Duck','Golden duck','Blob','Pair'],1,'caught','Out first ball for nought is a golden duck.'],
['Three wickets in three consecutive balls by one bowler is a…',['Treble','Hat-trick','Triple','Trifecta'],1,'bowled','A hat-trick.'],
['A Test match is scheduled for up to how many days?',['3','4','5','6'],2,'field','Five days.']];
const css=document.createElement('style');css.textContent='#qz{position:fixed;z-index:5;left:50%;bottom:14px;transform:translateX(-50%);width:min(700px,calc(100vw - 20px));background:#0c0d12ee;border:1px solid #ffffff1c;border-radius:10px;padding:14px;color:#e8ebf2;display:none}#qz .tm{height:4px;border-radius:2px;background:#c6ff5c;margin-bottom:10px;transition:width .1s linear}#qz .q{font:600 clamp(15px,2.4vw,19px)/1.35 Geist,system-ui,sans-serif;margin-bottom:12px}#qz .q small{display:block;font:500 11px Geist Mono,monospace;color:#8d96a8;margin-bottom:4px;letter-spacing:.06em}#qz .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}#qz button{min-height:48px;border:1px solid #ffffff1f;border-radius:8px;background:#ffffff0a;color:#e8ebf2;font:600 15px Geist,system-ui;cursor:pointer;padding:6px 10px;text-align:left;touch-action:manipulation}#qz button b{font:600 11px Geist Mono,monospace;color:#8d96a8;margin-right:8px}#qz button.ok{background:#16a34a;border-color:#16a34a;color:#fff}#qz button.no{background:#dc2626;border-color:#dc2626;color:#fff}#qz .ex{margin-top:10px;font:500 13px Geist,system-ui;color:#c9d0dc;min-height:18px}@media(max-width:520px){#qz .g{grid-template-columns:1fr}}';document.head.appendChild(css);
const panel=document.createElement('div');panel.id='qz';panel.innerHTML='<div class="tm"></div><div class="q"></div><div class="g"></div><div class="ex"></div>';document.body.appendChild(panel);panel.onpointerdown=e=>e.stopPropagation();
const tmEl=panel.querySelector('.tm'),qEl=panel.querySelector('.q'),gEl=panel.querySelector('.g'),exEl=panel.querySelector('.ex');
let st='menu',order=[],qi=0,score=0,right=0,streak=0,tleft=0,locked=false,scene='field',sT=0;const N=12,TL=15;
/* staging */
function reset(){stA.reset();stB.reset();stA.led(false);batter.g.position.set(-.32,0,-1.05);batter.face(Math.PI/2);batter.pose('stance').snap();ns.g.position.set(-1.2,0,-PLn+1.4);ns.face(Math.PI);ns.pose('idle').snap();
 bowler.g.position.set(.6,0,-PLn-6);bowler.face(0);bowler.pose('idle').snap();bowler.run=0;keeper.g.position.set(-.1,0,6);keeper.face(Math.PI);keeper.pose('keep').snap();ump.pose('hands').snap();ball.show(false);ball.live=false;
 const sp=CK.fieldSpots('balanced');fld.forEach((f,i)=>{f.g.position.set(sp[i+1][0],0,sp[i+1][1]);f.lookAt(0,-2);f.pose('crouch').snap();f.dive=0})}
function stage(s){scene=s;sT=0;reset();if(s==='stumped'){keeper.g.position.set(-.1,0,1.1)}if(s==='field')CK.cam.to([0,26,18],[0,0,-10],2.5,50);else CK.cam.to([.9,2.3,5.6],[0,.9,-11],3,48)}
const tmp=new THREE.Vector3();let del=null;
function bowlAt(t,o){/* shared run-up and delivery; returns the delivery once released */const T=.9;if(t<T){bowler.g.position.z=-PLn-6+t/T*6.9;bowler.run=1;if(t>T-.3&&bowler.poseName!=='bowlLoad')bowler.pose('bowlLoad',14);return null}
 if(!del){del=CK.delivery(o);bowler.pose('bowlRel',28);setTimeout(()=>bowler.pose('bowlFol',8),120);bowler.run=0;ball.set(.45,2.15,-PLn+1.25).show(true);ball.live=true;batter.pose('backlift',7)}return del}
function direct(dt){sT+=dt;const t=sT,s=scene;
 if(s==='field'){return}
 const lofted=s==='six'||s==='caught',o=s==='bowled'?{bx:0,bz:-1.4,speed:36}:s==='lbw'?{bx:-.02,bz:-5.5,speed:34,swing:-1}:s==='wide'?{bx:1.6,bz:-6,speed:33}:s==='noball'?{bx:.2,bz:-6,speed:34}:{bx:.15,bz:-4,speed:33};
 const d=bowlAt(t,o);if(!d)return;const u=t-.9,tc=d.tAt(-.95);
 if(s==='noball'&&!d._nb){d._nb=1;ump.signal('sigNo',2200);CK.com('Front foot landed over the line',2000)}
 if(u<tc||s==='bowled'||s==='lbw'||s==='wide'||s==='stumped'||s==='noball'||s==='over'||s==='out'){
  let p=d.pos(Math.min(u,s==='lbw'?tc+.05:9),tmp);if(s==='lbw'&&u>tc+.05){p=d.pos(tc+.05,tmp);p.z+=(u-tc-.05)*-.8;p.y=Math.max(.07,p.y-(u-tc)*2)}ball.g.position.copy(p);
  if(s==='bowled'&&u>d.tArrive&&!d._k){d._k=1;stA.knock(new THREE.Vector3(0,0,1),1.2);stA.led(true);bowler.pose('appeal',6);setTimeout(()=>ump.signal('out',2400),300)}
  if(s==='lbw'&&u>tc&&!d._k){d._k=1;CK.thud();batter.pose('defend',12);bowler.pose('appeal',6);fld.forEach(f=>f.pose('appeal',6));setTimeout(()=>ump.signal('out',2400),600)}
  if(s==='wide'&&u>d.tArrive&&!d._k){d._k=1;ump.signal('sigWide',2400);batter.pose('leave',8)}
  if(s==='stumped'){if(u>.15)batter.g.position.z=Math.max(-2.6,batter.g.position.z-dt*5);if(u>tc-.12&&!d._s){d._s=1;batter.pose('drive',20)}if(u>d.tArrive+.2&&!d._k){d._k=1;keeper.pose('catch',14);stA.knock(new THREE.Vector3(0,0,-1),.7);stA.led(true);setTimeout(()=>ump.signal('out',2400),400)}if(u>d.tArrive)ball.g.position.copy(keeper.worldHand(0,tmp))}
  if((s==='over'||s==='noball'||s==='out')&&u>tc-.12&&!d._s){d._s=1;batter.pose('defend',20);if(s==='out'){setTimeout(()=>{ump.signal('out',2400)},500)}}
  if(s==='six'||s==='four'||s==='caught'||s==='runout'){if(u>=tc-.12&&!d._s){d._s=1;batter.pose('drive',24);setTimeout(()=>batter.pose(lofted?'loft':'driveF',9),170)}}
  return}
 /* after contact */
 if(!d.h){const v=s==='six'?new THREE.Vector3(-6,16,-24):s==='four'?new THREE.Vector3(14,1.5,-12):s==='caught'?new THREE.Vector3(5,13,-14):new THREE.Vector3(4,.8,-7);d.h={p0:d.pos(tc,new THREE.Vector3()),v:v,t:0};CK.knock(1);if(s==='runout'){d.run=0}}
 const h=d.h;h.t+=dt;const p=tmp.copy(h.p0).addScaledVector(h.v,h.t);p.y-=.5*9.8*h.t*h.t;if(s==='four'||s==='runout'){p.y=Math.max(.07,p.y);if(s==='four'){const k=Math.max(.2,1-h.t*.12);p.copy(h.p0).addScaledVector(h.v,h.t*k);p.y=.07}}
 if(s==='caught'){const f=fld[2];const catchT=1.5;if(h.t>=catchT){p.copy(f.worldHand(0,tmp));if(!d._c){d._c=1;f.pose('catch',14);setTimeout(()=>ump.signal('out',2400),400);CK.cheer(1,1600)}}else{const tgt=h.p0.clone().addScaledVector(h.v,catchT);tgt.y=0;const fp=f.g.position;fp.lerp(tgt,Math.min(1,dt*2.5));f.lookAt(tgt.x,tgt.z);f.run=1}}
 if(s==='runout'){/* batters run; a fielder picks up and hits the non-striker's end */batter.run=1.2;batter.face(Math.PI);batter.g.position.z=Math.max(-PLn+1.5,batter.g.position.z-dt*6.2);ns.run=1.2;ns.face(0);ns.g.position.z=Math.min(-2.5,ns.g.position.z+dt*6.2);
  if(h.t>1.1&&!d._th){d._th=1;h.p0.copy(p);h.v.set(-p.x/0.7,3,(-PLn-p.z)/0.7);h.t=0}if(d._th&&h.t>.7&&!d._k){d._k=1;stB.knock(new THREE.Vector3(0,0,-1),1.2);stB.led(true);setTimeout(()=>ump.signal('out',2400),300)}if(d._k)p.copy(stB.g.position).setY(.07)}
 if(s==='six'&&h.t>1.4&&!d._sg){d._sg=1;ump.signal('sigSix',2400);CK.cheer(1.5,2200)}if(s==='four'&&h.t>1.6&&!d._sg){d._sg=1;ump.signal('sigFour',2400);CK.cheer(1,1800)}
 ball.g.position.copy(p);const bp=ball.g.position;if(s!=='runout')CK.cam.to([bp.x*.4+2,6+bp.y*.5,bp.z*.4+12],[bp.x,bp.y*.5,bp.z],2.4,52)}
function ask(){const q=Q[order[qi]];del=null;stage(q[3]);qEl.innerHTML='<small>QUESTION '+(qi+1)+' OF '+N+'</small>'+q[0];gEl.innerHTML='';exEl.textContent='';locked=false;tleft=TL;
 [0,1,2,3].sort(()=>Math.random()-.5).forEach((i,k)=>{const b=document.createElement('button');b.innerHTML='<b>'+'ABCD'[k]+'</b>'+q[1][i];b.dataset.i=i;b.onclick=e=>{e.stopPropagation();answer(i,b)};gEl.appendChild(b)});hudT()}
function answer(i,b){if(locked||st!=='play')return;locked=true;const q=Q[order[qi]],ok2=i===q[2];[...gEl.children].forEach(x=>{if(+x.dataset.i===q[2])x.className='ok';else if(x===b)x.className='no'});exEl.textContent=q[4];
 if(ok2){right++;streak++;const pts=Math.round((50+tleft*5)*(1+Math.min(5,streak-1)*.2));score+=pts;MIV.score(score);CK.call('+'+pts,streak>2?streak+' in a row':'Correct','#3dff8a');beep(880,.1,'triangle',.08);setTimeout(()=>beep(1320,.14,'triangle',.07),90);if(streak>2)CK.cheer(.8,1500)}
 else{streak=0;CK.call(i<0?'TIME':'NO','','#ff5a5f');beep(180,.25,'square',.08)}hudT();
 setTimeout(()=>{qi++;if(qi>=N){st='over';panel.style.display='none';MIV.over(score);show(score+' points',right+'/'+N+' correct. Tap for a new set of questions.');begin(start)}else ask()},2300)}
function hudT(){hud.textContent='Question '+Math.min(N,qi+1)+'/'+N+' · Score '+score+' · Streak '+streak;CK.sb({team:'QUIZ',runs:score,label:'Points',extra:[['Correct',right+'/'+N],['Streak',streak]]})}
function start(){order=Q.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,N);qi=0;score=0;right=0;streak=0;st='play';panel.style.display='block';MIV.start();ask()}
reset();stage('field');hudT();
show('Cricket Quiz Arena','Twelve rules questions, each one acted out on the pitch first: watch the replay, then answer. Fifteen seconds per question; quick answers and streaks score more.');begin(start);
loop(dt=>{direct(dt);if(scene==='field'){CK.cam.to([Math.sin(performance.now()/7000)*26,18,-10+Math.cos(performance.now()/7000)*26],[0,0,-10],1.2,50)}
 if(st==='play'&&!locked){tleft-=dt;tmEl.style.width=Math.max(0,tleft/TL*100)+'%';tmEl.style.background=tleft<5?'#ff5a5f':'#c6ff5c';if(tleft<=0)answer(-1,null)}
 if(scene!=='field'&&sT>6.5){del=null;stage(scene)}});
