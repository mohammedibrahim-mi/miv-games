S.background=new THREE.Color(0x0e1a3a);S.fog=new THREE.Fog(0x0e1a3a,40,120);S.add(new THREE.HemisphereLight(0xffffff,0x334466,1));
const f=new THREE.Mesh(new THREE.CircleGeometry(60,48),mat(0x3f9c46));f.rotation.x=-Math.PI/2;S.add(f);
const pitch=new THREE.Mesh(new THREE.PlaneGeometry(3,22),mat(0xd9c48f));pitch.rotation.x=-Math.PI/2;pitch.position.y=.02;S.add(pitch);
[11,-11].forEach(z=>[-.12,0,.12].forEach(x=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.75,6),mat(0xf3e2b3));s.position.set(x,.37,z);S.add(s)}));
const stand=new THREE.Mesh(new THREE.CylinderGeometry(66,60,16,40,1,true),new THREE.MeshStandardMaterial({color:0x26305c,side:THREE.BackSide,flatShading:true}));stand.position.y=7;S.add(stand);
const crowd=[];for(let i=0;i<220;i++){const a=Math.random()*Math.PI*2,r=58+Math.random()*4;const c=new THREE.Mesh(new THREE.BoxGeometry(.8,1,.8),new THREE.MeshBasicMaterial({color:[0xff5a5f,0xffd23f,0x2f9bff,0xffffff,0x3dd68c][i%5]}));c.position.set(Math.cos(a)*r,3+Math.random()*8,Math.sin(a)*r);S.add(c);crowd.push(c)}
const ball=new THREE.Mesh(new THREE.SphereGeometry(.15,10,8),mat(0xd62828,{emissive:0x400000}));S.add(ball);
const Q=[['How many legal balls are in an over?',['6','5','8','10'],0],['The ball crosses the boundary rope without bouncing. How many runs?',['4','6','5','2'],1],['The ball bounces before crossing the boundary. How many runs?',['6','3','4','2'],2],
['What does LBW stand for?',['Leg before wicket','Long ball wide','Late bat wicket','Leg behind wicket'],0],['How long is a cricket pitch, stump to stump?',['22 yards','20 yards','25 yards','18 yards'],0],
['How many players does each team have on the field?',['9','10','11','12'],2],['A batter is out for zero runs. What is that called?',['A blob','A duck','A nought out','A zero'],1],
['Three wickets with three consecutive deliveries by one bowler is a…',['Triple','Treble','Hat-trick','Trifecta'],2],['How many stumps stand at each end?',['2','3','4','1'],1],
['Maximum overs one bowler may bowl in a T20 innings?',['3','4','5','6'],1],['Maximum overs one bowler may bowl in a 50-over ODI?',['8','10','12','15'],1],
['What follows a front-foot no-ball in limited-overs internationals?',['A free hit','A penalty run only','A replay of the over','Nothing'],0],
['The two small pieces resting on top of the stumps are the…',['Pegs','Caps','Bails','Studs'],2],['The keeper breaks the wicket while the batter is out of the crease after missing the ball. That is…',['Run out','Stumped','Hit wicket','Retired'],1],
['A delivery too far from the batter to hit with a normal shot is called a…',['Wide','Bye','Bouncer','Dead ball'],0],['A Test match is scheduled to last up to how many days?',['3','4','5','6'],2],
['In the first powerplay of a T20, how many fielders may be outside the 30-yard circle?',['2','3','4','5'],0],['A full, fast ball aimed at the base of the stumps is a…',['Bouncer','Googly','Yorker','Slider'],2],
['Runs scored when the ball passes the batter without touching bat or body are…',['Leg byes','Byes','Wides','Overthrows'],1],['A leg-spinner\'s delivery that turns the opposite way to a leg-break is a…',['Doosra','Googly','Flipper','Carrom ball'],1]];
const panel=document.createElement('div');panel.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:min(680px,94vw);background:rgba(10,12,35,.88);border-radius:18px;padding:14px;color:#fff;font:700 17px Nunito,system-ui,sans-serif;display:none;z-index:2';
const qEl=document.createElement('div');qEl.style.cssText='font-size:clamp(16px,2.6vw,21px);margin-bottom:10px;line-height:1.3';const bar=document.createElement('div');bar.style.cssText='height:6px;border-radius:3px;background:#3dff8a;margin-bottom:10px;transition:width .1s linear';
const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px';panel.append(bar,qEl,grid);document.body.appendChild(panel);
let st='menu',order=[],qi=0,score=0,right=0,tleft=0,locked=false,streak=0,bt=0;
function ask(){const q=Q[order[qi]];qEl.textContent=(qi+1)+'/12 · '+q[0];grid.innerHTML='';locked=false;tleft=12;
 const idx=[0,1,2,3].sort(()=>Math.random()-.5);idx.forEach(i=>{const b=document.createElement('button');b.textContent=q[1][i];b.style.cssText='min-height:48px;border:0;border-radius:12px;background:#fff;color:#141a3a;font:800 16px Nunito,system-ui,sans-serif;cursor:pointer;padding:6px 10px';b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();answer(i,b)};b.dataset.i=i;grid.appendChild(b)})}
function answer(i,b){if(locked||st!=='play')return;locked=true;const q=Q[order[qi]];const ok2=i===q[2];[...grid.children].forEach(x=>{if(+x.dataset.i===q[2])x.style.background='#3dff8a';else if(x===b)x.style.background='#ff5a5f'});
 if(ok2){right++;streak++;const pts=10+Math.ceil(tleft)+(streak>2?5:0);score+=pts;say('+'+pts+(streak>2?'  streak!':''),'#3dff8a',900);beep(880,.12,'triangle');bt=0;ball.position.set(0,1,9);ball.userData.v=new THREE.Vector3((Math.random()-.5)*14,14,-30)}else{streak=0;say(i<0?'Time up':'Not quite','#ff5a5f',900);beep(180,.25,'square',.08)}
 hudT();MIV.score(score);setTimeout(()=>{qi++;if(qi>=12){st='over';panel.style.display='none';MIV.over(score);show(score+' points',right+'/12 correct · tap for a new quiz');begin(start)}else ask()},1300)}
function hudT(){hud.textContent='Score '+score+'   ·   Correct '+right+'   ·   Streak '+streak}
function start(){order=Q.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,12);qi=0;score=0;right=0;streak=0;st='play';panel.style.display='block';hudT();ask();MIV.start()}
show('Cricket Quiz Arena','12 cricket rule questions, 12 seconds each. Faster answers score more, and three in a row earns a streak bonus.');begin(start);
loop((dt,t)=>{C.position.set(Math.sin(t*.12)*22,9,Math.cos(t*.12)*22);C.lookAt(0,1,0);
 if(st==='play'&&!locked){tleft-=dt;bar.style.width=Math.max(0,tleft/12*100)+'%';bar.style.background=tleft<4?'#ff5a5f':'#3dff8a';if(tleft<=0)answer(-1,null)}
 if(ball.userData.v){bt+=dt;ball.userData.v.y-=16*dt;ball.position.addScaledVector(ball.userData.v,dt);if(ball.position.y<.15){ball.position.y=.15;ball.userData.v.y*=-.4}}
 crowd.forEach((c,i)=>c.position.y+=Math.sin(t*8+i)*(streak>2?.04:.008))});