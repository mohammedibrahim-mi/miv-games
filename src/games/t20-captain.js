/* T20 Captain: defend a total. Each over you pick the bowler and the field; the over plays out ball by ball, with highlights. */
CK.stadium({night:true,screenA:2.2});const PLn=CK.PL;const KIT=0x6d28d9,TRIM=0xfacc15;
const bat=[0,1].map(i=>CK.player({bat:true,pads:true,helmet:true,gloves:true,kit:0xf2f4f8,trim:0x0e7490,helmetCol:0x0e7490}));
const bowlerP=CK.player({kit:KIT,trim:TRIM,pants:0x1b1f2a});const keeper=CK.player({keeper:true,kit:KIT,trim:TRIM,pants:0x1b1f2a,helmet:true,helmetCol:0x1b1f2a});
const fld=[];for(let i=0;i<8;i++){const f=CK.player({kit:KIT,trim:TRIM,pants:0x1b1f2a,auto:true});f.pose('hands');fld.push(f)}
const ump=CK.umpire(-1.7,-PLn-1.6);const stB=CK.stumps(-PLn),stA=CK.stumps(0);const ball=CK.ball();ball.show(false);
const BOWLERS=[{n:'R. Okafor',t:'Pace',sk:.8,sp:37},{n:'D. Mehta',t:'Swing',sk:.76,sp:33,sw:2.2},{n:'K. Lindqvist',t:'Express',sk:.66,sp:40},{n:'S. Haidari',t:'Leg-spin',sk:.78,sp:23,tn:1.6},{n:'J. Tamura',t:'Off-spin',sk:.7,sp:24,tn:-1.2}];
const BATTERS=[['A. Silva','opener',.66,.45,'short'],['T. Nkosi','opener',.62,.55,'swing'],['M. Rahman','anchor',.74,.3,'spin'],['L. Brooks','hitter',.6,.85,'pace'],['P. Varga','all-rounder',.58,.6,'spin'],['Y. Ito','finisher',.6,.8,'yorker'],['C. Diallo','keeper-bat',.52,.55,'swing'],['F. Moreau','tail',.4,.6,'pace'],['B. Kaur','tail',.36,.5,'pace'],['E. Novak','tail',.3,.5,'pace'],['G. Osei','tail',.26,.5,'pace']];
const FIELDS=[['attack','Attack','Slips in, catchers close'],['balanced','Balanced','Ring field'],['defensive','Boundary','Sweepers out, singles on offer'],['death','Death','Long-on, long-off, deep square']];
let st='menu',target=0,runs=0,wk=0,balls=0,over=0,curB=null,lastB=null,fset='balanced',bb=[],striker=0,cur=[0,1],nextIn=2,bst=[],thisOver=[],hl=null,hlQ=[],ph='idle',pt=0,match=1,score=0;
const panel=document.createElement('div');panel.id='capt';document.body.appendChild(panel);
const css=document.createElement('style');css.textContent='#capt{position:fixed;z-index:5;left:50%;bottom:12px;transform:translateX(-50%);width:min(760px,calc(100vw - 20px));max-height:calc(100vh - 90px);overflow:auto;background:#0c0d12ee;border:1px solid #ffffff1c;border-radius:10px;padding:12px;color:#e8ebf2;font:500 13px Geist,system-ui,sans-serif;display:none}#capt h3{margin:0 0 2px;font:700 15px Geist,system-ui}#capt .sit{color:#9aa3b5;margin-bottom:10px;font:500 12px Geist Mono,monospace}#capt .row{display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:6px;margin-bottom:10px}#capt button{text-align:left;border:1px solid #ffffff1f;background:#ffffff08;color:#e8ebf2;border-radius:8px;padding:8px 9px;cursor:pointer;font:600 13px Geist,system-ui;min-height:44px;touch-action:manipulation}#capt button small{display:block;font:500 11px Geist Mono,monospace;color:#9aa3b5;margin-top:2px}#capt button.on{border-color:#ff8a5c;background:#ff8a5c22}#capt button:disabled{opacity:.35;cursor:default}#capt .go{background:#c6ff5c;color:#0c0d12;text-align:center;font-weight:800;width:100%}#capt .bat{display:flex;gap:14px;flex-wrap:wrap;margin-bottom:8px;font:500 12px Geist Mono,monospace}#capt .bat b{color:#fff}#capt .weak{color:#ff8a5c}#capt label{display:block;font:600 10px Geist;letter-spacing:.08em;text-transform:uppercase;color:#8d96a8;margin:4px 0}';document.head.appendChild(css);
function ovs(b){return Math.floor(b/6)+'.'+(b%6)}
function hudT(){hud.textContent='Over '+Math.min(20,over+1)+' · Runs '+runs+'/'+wk+' · Target '+target;CK.sb({team:'CPU',runs:runs,wk:wk,balls:balls,of:20,target:target,over:thisOver,label:'Chasing',extra:curB?[['Bowler',curB.n.split(' ')[1]]]:[]});CK.screen(runs+'/'+wk,'OVERS '+ovs(balls),'NEED '+Math.max(0,target-runs)+' OFF '+(120-balls))}
function batLine(i){const b=bst[i];return '<span><b>'+BATTERS[i][0]+'</b> '+b.r+' ('+b.b+')'+(i===cur[striker]?'*':'')+' · <span class="weak">weak vs '+BATTERS[i][4]+'</span></span>'}
function planner(){st='plan';ph='plan';const need=target-runs,left=120-balls;panel.style.display='block';
 let h='<h3>Over '+(over+1)+' of 20</h3><div class="sit">CPU '+runs+'/'+wk+' · need '+need+' off '+left+' · RRR '+(left?(need/left*6).toFixed(2):'-')+'</div><div class="bat">'+batLine(cur[0])+batLine(cur[1])+'</div><label>Bowler</label><div class="row">';
 BOWLERS.forEach((b,i)=>{const used=b.o>=4,cons=b===lastB;h+='<button data-b="'+i+'" '+(used||cons?'disabled':'')+' class="'+(b===curB?'on':'')+'">'+b.n+'<small>'+b.t+' · '+b.o+'/4 ov · '+b.r+'-'+b.w+(cons?' · just bowled':'')+'</small></button>'});
 h+='</div><label>Field</label><div class="row">';FIELDS.forEach(f=>{h+='<button data-f="'+f[0]+'" class="'+(f[0]===fset?'on':'')+'">'+f[1]+'<small>'+f[2]+'</small></button>'});h+='</div><button class="go" '+(curB&&curB!==lastB&&curB.o<4?'':'disabled')+'>Bowl the over</button>';
 panel.innerHTML=h;panel.querySelectorAll('[data-b]').forEach(b=>b.onclick=e=>{e.stopPropagation();curB=BOWLERS[+b.dataset.b];beep(800,.03,'triangle',.04);planner()});panel.querySelectorAll('[data-f]').forEach(b=>b.onclick=e=>{e.stopPropagation();fset=b.dataset.f;setField();beep(700,.03,'triangle',.04);planner()});
 panel.querySelector('.go').onclick=e=>{e.stopPropagation();if(!curB||curB===lastB||curB.o>=4)return;panel.style.display='none';playOver()};panel.onpointerdown=e=>e.stopPropagation();
 if(!curB||curB===lastB||curB.o>=4){const avail=BOWLERS.filter(b=>b!==lastB&&b.o<4);curB=avail[0]||null;if(curB)planner()}}
function setField(){const sp=CK.fieldSpots(fset==='attack'&&curB&&curB.tn?'spin':fset);fld.forEach((f,i)=>f.home=sp[i+1]||sp[i]);keeper.g.position.set(-.1,0,curB&&curB.tn?1.2:8)}
function simBall(){/* one delivery, resolved with the same physics as the playable games */
 const B=curB,bi=cur[striker],bt=BATTERS[bi],need=target-runs,left=120-balls,lv=Math.min(1,(match-1)*.08);
 let bz,bx;const deathF=fset==='death'||over>=17;if(deathF&&!B.tn)bz=Math.random()<.55?-.9-Math.random()*.6:-9.8-Math.random();else if(fset==='attack')bz=-5.2-Math.random()*2.4;else bz=-3.5-Math.random()*5.5;bx=.15+(Math.random()-.4)*.5;
 const err=(1-B.sk)*1.6;bz+=(Math.random()-.5)*err*3;bx+=(Math.random()-.5)*err*.8;
 const turn=B.tn?B.tn*(.7+Math.random()*.6):(Math.random()-.5)*.6,swing=B.sw?(Math.random()<.5?-1:1)*B.sw:0;
 const del=CK.delivery({bx:bx,bz:bz,speed:B.sp+(Math.random()-.5)*2,swing:swing,turn:turn,e:B.tn?.5:.56});
 const weak={short:!del.full&&bz<-7.2,swing:!!B.sw,spin:!!B.tn,pace:B.sp>35,yorker:del.lengthName==='yorker'}[bt[4]];
 const aggro=Math.min(1,Math.max(0,bt[3]*.6+(need/Math.max(1,left)-1.2)*.35+(left<24?.25:0)+(fset==='defensive'?-.15:0)));
 const pl=CK.aiBat(del,{skill:Math.max(.2,bt[2]-(weak?.18:0)+lv),aggro:aggro});if(weak)pl.err*=1.35;
 if(Math.abs(del.at.x)>1.05&&Math.random()<.85&&pl.shot!=='attack')return{type:'wide',runs:1,del:del,pl:pl};
 if(pl.shot==='leave'){if(del.hits)return{type:'out',how:'Bowled',del:del,pl:pl,hl:true};return{type:'dot',del:del,pl:pl}}
 const r=CK.strike(del,{err:pl.err,aim:pl.aim,loft:pl.loft,defend:pl.shot==='defend',win:B.tn?.15:.13});
 if(r.miss){if(del.hits)return{type:'out',how:del.height<.6&&Math.random()<.5?'LBW':'Bowled',del:del,pl:pl,hl:true};return{type:'dot',del:del,pl:pl}}
 const fl=fld.map(f=>({x:f.home[0],z:f.home[1],speed:6.6,reach:1.15}));fl.push({x:keeper.g.position.x,z:keeper.g.position.z,speed:4,reach:1.4});
 const h=CK.simHit(r.p0,r.v,fl,{runT:3.2});h.kind=r.kind;
 if(h.type==='catch'&&Math.random()<h.diff*.4)return{type:'runs',runs:1,drop:true,del:del,pl:pl,h:h,hl:true};
 if(h.type==='catch')return{type:'out',how:'Caught',del:del,pl:pl,h:h,hl:true};
 if(h.type==='six'||h.type==='four')return{type:'runs',runs:h.runs,del:del,pl:pl,h:h,hl:true};
 return{type:h.runs?'runs':'dot',runs:h.runs,del:del,pl:pl,h:h}}
function apply(o){const bi=cur[striker],B=curB;let label;o.bn=BATTERS[bi][0];o.bw=B.n;
 if(o.type==='wide'){runs++;B.r++;thisOver.push('wd');return}
 bst[bi].b++;balls++;
 if(o.type==='out'){wk++;B.w++;thisOver.push('W');label=BATTERS[bi][0]+' '+o.how.toLowerCase()+' for '+bst[bi].r;CK.com(label+' · '+B.n,2400);if(nextIn<11)cur[striker]=nextIn++}
 else{const n=o.runs||0;runs+=n;B.r+=n;bst[bi].r+=n;thisOver.push(n);if(n%2)striker=1-striker}
 o.snap={runs:runs,wk:wk,balls:balls,ov:thisOver.slice()}}
function showSnap(n){CK.sb({team:'CPU',runs:n.runs,wk:n.wk,balls:n.balls,of:20,target:target,over:n.ov,label:'Chasing',extra:[['Bowler',curB.n.split(' ')[1]]]});hud.textContent='Over '+Math.min(20,Math.floor(n.balls/6)+1)+' · Runs '+n.runs+'/'+n.wk+' · Target '+target}
function playOver(){st='play';thisOver=[];setField();hlQ=[];
 const results=[];let legal=0;const pre={runs:runs,wk:wk,balls:balls,ov:[]};while(legal<6&&wk<10&&runs<target){const o=simBall();apply(o);results.push(o);if(o.type!=='wide')legal++}
 curB.o++;lastB=curB;over++;if(over%1===0)striker=1-striker;
 /* show it: highlights for the big moments, quick ticks for the rest */
 hlQ=results;ph='ticks';pt=0;tickI=0;showSnap(pre);CK.call('OVER '+over,curB.n+' · '+curB.t+' · '+FIELDS.find(f=>f[0]===fset)[1]+' field','#ff8a5c')}
let tickI=0,shown={runs:0,wk:0};
function showHL(o){hl=o;ph='hl';pt=0;const d=o.del;bowlerP.g.position.set(.6,0,-PLn-4);bowlerP.face(0);bowlerP.run=1;bowlerP.pose('idle');const b=bat[0];b.g.position.set(-.32,0,-1.05);b.face(Math.PI/2);b.pose('backlift',8);bat[1].g.position.set(-1.2,0,-PLn+1.4);bat[1].face(Math.PI);
 fld.forEach(f=>{f.g.position.set(f.home[0],0,f.home[1]);f.lookAt(0,-2);f.pose('crouch',6)});keeper.face(Math.PI);keeper.pose('keep',6);stA.reset();stA.led(false);ball.show(false);CK.cam.cut([.8,2.2,5.6],[0,.9,-11],48)}
function endMatch(){st='over';ph='done';panel.style.display='none';const won=runs<target;const sc=score+(won?500+(target-1-runs)*10+wk*20:wk*20+Math.max(0,120-balls));score=sc;MIV.over(sc);
 setTimeout(()=>{show(won?'Defended!':'They chased it',(won?'CPU finished '+runs+'/'+wk+', '+(target-1-runs)+' short. ':'CPU got there: '+runs+'/'+wk+' in '+ovs(balls)+'. ')+'Score '+sc+'. '+(won?'Next match: a bigger target is set for a better side.':'Tap to captain again.'));begin(()=>{if(won)match++;else{match=1;score=0}newMatch()})},won?2200:900);if(won){CK.call('WON','Defended '+(target-1),'#3dff8a');CK.cheer(2,4000)}}
function newMatch(){BOWLERS.forEach(b=>{b.o=0;b.r=0;b.w=0});bst=BATTERS.map(()=>({r:0,b:0}));runs=0;wk=0;balls=0;over=0;cur=[0,1];nextIn=2;striker=0;lastB=null;curB=null;fset='balanced';target=150+Math.floor(Math.random()*20)+(match-1)*6;MIV.start();hudT();setField();fld.forEach(f=>f.g.position.set(f.home[0],0,f.home[1]));planner()}
BOWLERS.forEach(b=>{b.o=0;b.r=0;b.w=0});bst=BATTERS.map(()=>({r:0,b:0}));setField();fld.forEach(f=>f.g.position.set(f.home[0],0,f.home[1]));CK.cam.cut([0,14,26],[0,0,-10],50);bat[0].g.position.set(-.32,0,-1.05);bat[0].face(Math.PI/2);bat[1].g.position.set(-1.2,0,-PLn+1.4);bat[1].face(Math.PI);keeper.face(Math.PI);keeper.pose('keep');hudT();
show('T20 Captain','You captain the fielding side and must defend a total over 20 overs. Before every over pick a bowler (four overs each, never two in a row) and a field. Each batter has a weakness: pace, swing, spin, short balls or yorkers, so match your bowler to the batter on strike. Every ball is played out by the physics engine; boundaries and wickets are shown as highlights (tap to skip). Win and the next side is stronger.');begin(()=>{match=1;score=0;newMatch()});
addEventListener('pointerdown',()=>{if(ph==='hl'&&pt>.5){pt=99}});addEventListener('keydown',e=>{if(e.code==='Space'&&ph==='hl')pt=99});
const tmp=new THREE.Vector3();
loop(dt=>{fld.forEach(f=>{if(ph==='hl'&&f.chase)return;if(!f.home)return;const p=f.g.position,dx=f.home[0]-p.x,dz=f.home[1]-p.z,d=Math.hypot(dx,dz);if(d>.1){const s=Math.min(d,dt*7);p.x+=dx/d*s;p.z+=dz/d*s;f.face(Math.atan2(dx,dz))}});
 if(ph==='plan'){CK.cam.to([Math.sin(performance.now()/9000)*30,16,-10+Math.cos(performance.now()/9000)*30],[0,0,-10],1,50);return}
 if(ph==='ticks'){pt+=dt;if(pt>.9){pt=.55;if(tickI>=hlQ.length){ph='idle';hudT();if(runs>=target||wk>=10||over>=20)endMatch();else planner();return}const o=hlQ[tickI++];if(o.hl){showHL(o);return}showSnap(o.snap);CK.com(o.bn+': '+(o.type==='wide'?'wide':o.type==='dot'?'dot ball':o.runs+' run'+(o.runs>1?'s':'')),900);beep(o.type==='dot'?300:600,.04,'triangle',.04)}return}
 if(ph==='hl'){pt+=dt;const o=hl,d=o.del;const T=.8;
  if(pt<T){bowlerP.g.position.z=-PLn-4+pt/T*4.9;if(pt>T-.3&&bowlerP.poseName!=='bowlLoad')bowlerP.pose('bowlLoad',14);return}
  if(!o._rel){o._rel=1;bowlerP.pose('bowlRel',28);setTimeout(()=>bowlerP.pose('bowlFol',8),120);bowlerP.run=0;ball.set(.45,2.15,-PLn+1.25).show(true);ball.live=true;CK.com(o.bw+' to '+o.bn+' · '+Math.round(d.speed*3.6)+' km/h, '+d.lengthName,2000)}
  const tb=pt-T,tc=d.tAt(!d.full&&d.bz<-7.2?-.35:-.95);
  if(!o.h||tb<tc){ball.g.position.copy(d.pos(tb,tmp));if(!o._sw&&tb>tc-.12&&o.pl.shot!=='leave'){o._sw=1;const sh=!d.full&&d.bz<-7.2?(o.pl.aim<0?['pull','pullF']:['cut','cutF']):o.pl.loft?['drive','loft']:['drive','driveF'];bat[0].pose(sh[0],24);setTimeout(()=>bat[0].pose(sh[1],9),170)}
   if(!o.h&&tb>d.tArrive&&!o._x){o._x=1;stA.knock(new THREE.Vector3(0,0,1),1.2);stA.led(true);CK.call('OUT',o.how,'#ff5a5f');ump.signal('out',1600);bowlerP.pose('appeal',6);CK.cheer(1.2,2000)}
   if(!o.h&&tb>d.tArrive+1.6)pt=99;}
  else{const h=o.h,ht=tb-tc;if(!o._k){o._k=1;CK.knock(.9)}ball.g.position.copy(h.path[Math.min(h.path.length-1,Math.floor(ht/h.dt))]);const bp=ball.g.position;CK.cam.to([bp.x*.45+2,7+bp.y*.5,bp.z*.45+12],[bp.x,bp.y*.4,bp.z],2.6,52);
   const f=h.fi!=null&&h.fi<8?fld[h.fi]:null;if(f&&ht<h.t){const p=f.g.position,dx=h.p.x-p.x,dz=h.p.z-p.z,dd=Math.hypot(dx,dz);if(ht>.3&&dd>.2){const s=Math.min(dd,dt*Math.max(6.6,dd/Math.max(.05,h.t-ht)));p.x+=dx/dd*s;p.z+=dz/dd*s;f.lookAt(h.p.x,h.p.z)}}
   if(ht>=h.t&&!o._x){o._x=1;if(o.type==='out'){CK.call('OUT','Caught','#ff5a5f');ump.signal('out',1600);if(f)f.pose('celebrate',6);CK.cheer(1.2,2000)}else if(o.drop){CK.call('DROPPED','A chance goes down','#ffd23f');if(f)f.pose('dejected',5)}else if(o.runs===6){CK.call('SIX','','#c6ff5c');ump.signal('sigSix',1500);CK.cheer(1.4,2200)}else{CK.call('FOUR','','#8aa4ff');ump.signal('sigFour',1500);CK.cheer(1,2000)}}
   if(ht>h.t+1.5)pt=99}
  if(pt>=99){showSnap(o.snap);ph='ticks';pt=.5;ball.show(false);ball.live=false;fld.forEach(f=>f.pose('hands',5));CK.cam.to([0,14,26],[0,0,-10],2,50)}return}
});
