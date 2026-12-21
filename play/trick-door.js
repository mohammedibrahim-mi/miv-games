S.background=new THREE.Color(0xfff0f5);lights(1.1);
const RULES=[
 {n:'Normal… or is it?',tip:'No trick this time. Really!',f:{}},
 {n:'Reversed controls',tip:'Left and right were swapped.',f:{rev:1}},
 {n:'Moon gravity',tip:'Gravity was much weaker: short taps!',f:{grav:.35}},
 {n:'Fake floor',tip:'The pink tiles were not solid.',f:{fake:1}},
 {n:'Running door',tip:'The door runs away when you get close.',f:{shy:1}},
 {n:'Slippery',tip:'The floor was ice. Ease off early.',f:{ice:1}},
 {n:'Hidden spikes',tip:'Spikes pop up a moment after you step near.',f:{spikes:1}},
 {n:'Upside-down jump',tip:'Only the DOWN key (or ▼) made you jump.',f:{downjump:1}},
 {n:'Wind',tip:'A strong wind blew you backwards.',f:{wind:1}},
 {n:'Fake door',tip:'The first door was a fake. The real one was hidden at the start.',f:{fakedoor:1}}];
let level=0,ruleIdx=0,rule,tiles=[],st='menu',p=new THREE.Vector3(),v=new THREE.Vector3(),ground=false,door,fdoor,deaths=0,score=0,spk=[],revealed=false,lvT=0;
const grp=new THREE.Group();S.add(grp);const hero=new THREE.Mesh(new THREE.BoxGeometry(.7,.9,.7),mat(0x2f7bff));S.add(hero);const eyes=new THREE.Mesh(new THREE.BoxGeometry(.5,.15,.05),mat(0xffffff));eyes.position.set(0,.2,.36);hero.add(eyes);
function build(){while(grp.children.length)grp.remove(grp.children[0]);tiles=[];spk=[];const n=14+level;for(let i=0;i<n;i++){const gap=i>2&&i<n-2&&Math.random()<.18;if(gap)continue;const fake=rule.f.fake&&i>2&&i<n-2&&Math.random()<.35;const y=Math.floor(Math.sin(i*1.3+level)*1.2);const m=new THREE.Mesh(new THREE.BoxGeometry(1.95,1,2),mat(fake?0xff9fc8:0x7a6aaf));m.position.set(i*2,y-.5,0);grp.add(m);tiles.push({m:m,x:i*2,y:y,fake:fake})
  if(rule.f.spikes&&i>2&&i<n-2&&Math.random()<.3){const s=new THREE.Mesh(new THREE.ConeGeometry(.4,.8,6),mat(0x888888));s.position.set(i*2,y-.6,0);grp.add(s);spk.push({m:s,x:i*2,y:y,t:-1})}}
 const last=tiles[tiles.length-1];door=new THREE.Group();const d=new THREE.Mesh(new THREE.BoxGeometry(1.2,2,.3),mat(0xffd23f));d.position.y=1;const k=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),mat(0x333333));k.position.set(.4,1,.2);door.add(d,k);door.position.set(last.x,last.y,0);grp.add(door);door.userData.x=last.x;
 if(rule.f.fakedoor){fdoor=door;door=door.clone();door.position.set(tiles[0].x-1.3,tiles[0].y,-.6);door.children[0].material=mat(0xffe680,{transparent:true,opacity:.25});grp.add(door)}else fdoor=null;
 p.set(tiles[0].x,tiles[0].y+.45,0);v.set(0,0,0);revealed=false;lvT=0}
function next(){level++;ruleIdx=level<RULES.length?level:Math.floor(Math.random()*RULES.length);rule=RULES[ruleIdx];build();hudT()}
function hudT(){hud.textContent='Door '+(level+1)+'   ·   Deaths '+deaths+'   ·   Score '+score+'   ·   Rule: ???'}
function die(why){deaths++;shake=.25;beep(150,.25,'sawtooth',.08);say((why||'Ouch!')+'  ·  The rule was: '+rule.n+'. '+rule.tip,'#ff5a5f',2600);revealed=true;st='wait';setTimeout(()=>{if(deaths>=8){st='over';MIV.over(score);show(score+' points','Reached door '+(level+1)+' · tap to be trolled again');begin(start)}else{st='play';p.set(tiles[0].x,tiles[0].y+.45,0);v.set(0,0,0);build()}},2000);hud.textContent='Rule revealed: '+rule.n}
function jumpKey(down){if(st!=='play')return;if(rule.f.downjump?down:!down){if(ground){v.y=rule.f.grav?6:8.5;ground=false;beep(600,.05,'triangle',.05)}}else if(rule.f.downjump&&!down&&ground){v.y=-4;ground=false}}
addEventListener('keydown',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code))jumpKey(false);if(['ArrowDown','KeyS'].includes(e.code))jumpKey(true)});
const pads=btnBar([['◀',()=>{},'#ffffff'],['▶',()=>{},'#ffffff'],['JUMP',()=>jumpKey(false),'#ffd23f'],['▼',()=>jumpKey(true),'#ffd23f']],'left:12px;right:12px;bottom:14px;justify-content:space-between');const hold={};[...pads.children].forEach((b,i)=>{b.style.minWidth='64px';b.style.minHeight='58px';b.addEventListener('pointerdown',e=>{e.stopPropagation();if(i<2)hold[i]=1});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>{if(i<2)hold[i]=0}))});
function start(){level=-1;deaths=0;score=0;st='play';MIV.start();next()}
show('Trick Door','Reach the yellow door. Easy? Every door has a secret rule that changes how the game works, and it only tells you the rule AFTER you fail. Arrows/A-D (or the buttons) to move, Space/Up to jump. Learn each trick and beat it on the next try. Eight fails and it is game over.');begin(start);
loop((dt,t)=>{pads.style.display=st==='play'?'flex':'none';if(st==='play'&&rule){lvT+=dt;let mv=(keys.ArrowRight||keys.KeyD||hold[1]?1:0)-(keys.ArrowLeft||keys.KeyA||hold[0]?1:0);if(rule.f.rev)mv=-mv;const g=20*(rule.f.grav||1);
  if(rule.f.ice)v.x+=mv*dt*10-v.x*dt*.3;else v.x=mv*5.5;if(rule.f.wind)v.x-=dt*14*(rule.f.ice?0:1)+(!rule.f.ice?1.8:0);v.x=Math.max(-8,Math.min(8,v.x));v.y-=g*dt;const ny=p.y+v.y*dt;p.x+=v.x*dt;
  ground=false;for(const tl of tiles){if(Math.abs(p.x-tl.x)<1.05&&p.y>=tl.y+.4&&ny<tl.y+.45){if(tl.fake){tl.m.material.opacity=.3;tl.m.material.transparent=true;continue}p.y=tl.y+.45;v.y=0;ground=true;break}}if(!ground)p.y=ny;
  for(const tl of tiles){if(!tl.fake&&Math.abs(p.x-tl.x)<1.3&&p.y<tl.y+.3&&p.y>tl.y-1.1){p.x=tl.x+Math.sign(p.x-tl.x)*1.3;v.x=0}}
  spk.forEach(s=>{if(s.t<0&&Math.abs(p.x-s.x)<2.5)s.t=0;if(s.t>=0){s.t+=dt;s.m.position.y=s.y-.6+Math.min(1,s.t/.15)*1.1*(s.t>.45?1:0)+(s.t<=.45?0:0);if(s.t>.45&&Math.abs(p.x-s.x)<.7&&p.y<s.y+1.2)die('Spiked!')}});
  if(rule.f.shy&&door===door&&!fdoor){const dx=door.userData.x-p.x;if(dx<3&&dx>0&&door.position.x<door.userData.x+6){door.position.x+=dt*4;if(lvT>6)door.position.x=Math.max(door.userData.x,door.position.x-dt*8)}}
  if(p.y<-8&&st==='play')die('Fell!');
  if(st==='play'&&Math.abs(p.x-door.position.x)<.9&&Math.abs(p.y-door.position.y-.45)<1.2&&Math.abs(door.position.z)<1){const g2=Math.max(50,300-Math.floor(lvT)*10);score+=g2;MIV.score(score);say('Through! The trick was: '+rule.n,'#3dff8a',1800);beep(1046,.3,'triangle');next()}
  if(fdoor&&st==='play'&&Math.abs(p.x-fdoor.position.x)<.9&&Math.abs(p.y-fdoor.position.y-.45)<1.2){fdoor.visible=false;fdoor.position.y=-50;die('That door was painted on the wall!')}}
 hero.position.copy(p).setY(p.y+.0);hero.position.y=p.y;hero.rotation.z=-v.x*.03;C.position.set(p.x+2,p.y+3,11);C.lookAt(p.x+2,p.y+.5,0)});
