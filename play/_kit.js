
const MIV={_ppl:[],_l:null,_started:0,_overAt:0,_res:null,_last:null,_showAt:0,_meta:(typeof MIVMETA!=='undefined'?MIVMETA:{}),
 send(t,d){try{parent.postMessage({miv:1,t:t,d:d},'*')}catch(e){}},
 start(){this._started=1;this._cel=0;try{R.domElement.style.filter=''}catch(x){}this._overAt=0;this._res=null;this.send('start');if(this._mus)this._mus.go()},
 score(n){if(n!==this._l){const pv=this._l;this._l=n;this.send('score',n);try{if(this._started&&!paused&&typeof n==='number'&&typeof pv==='number'&&n>pv&&this._pop)this._pop(n-pv)}catch(e){}}},
 over(n){try{if(this._overFx)this._overFx(+n||0)}catch(e){}this._l=null;this._overAt=performance.now();this._overScore=+n||0;this._res=null;this.send('over',n);if(this._sfx)this._sfx(false);if(msg.style.display!=='none'&&performance.now()-this._showAt<3000&&this._last)this._card()}};
let paused=false,muted=false,T0=0;
addEventListener('message',e=>{const m=e.data;if(!m||!m.miv)return;
 if(m.t==='pause'){paused=true;document.body.classList.add('mivp');try{AC&&AC.state==='running'&&AC.suspend()}catch(x){}}
 if(m.t==='resume'){paused=false;document.body.classList.remove('mivp');try{AC&&AC.resume()}catch(x){}}
 if(m.t==='mute'){muted=!!m.d;if(MIV._mus)MIV._mus.sync()}
 if(m.t==='music'){MIV._meta.music=!!m.d;if(MIV._mus)MIV._mus.sync()}
 if(m.t==='quality'){MIV._meta.q=m.d;if(MIV._q)MIV._q(m.d)}
 if(m.t==='result'){MIV._res=m.d;try{const w=m.d&&(m.d.win||m.d.newBest||m.d.medalUp);R.domElement.style.transition='filter .8s';R.domElement.style.filter=w?'saturate(1.35) brightness(1.05)':'grayscale(.75) brightness(.9)';if(w&&!MIV._cel){MIV._cel=1;MIV._confetti&&MIV._confetti(m.d.medalUp?140:100)}}catch(x){}if(m.d&&m.d.newBest&&MIV._sfx)MIV._sfx(true);if(msg.style.display!=='none'&&MIV._mode==='over')MIV._card()}});
/* soft highlight roll-off: colours keep their hue instead of clipping to flat white under bright lights */
(function(){const TC=THREE.ShaderChunk&&THREE.ShaderChunk.tonemapping_pars_fragment,OLD='vec3 CustomToneMapping( vec3 color ) { return color; }';if(THREE.CustomToneMapping&&TC&&TC.indexOf(OLD)>=0){THREE.ShaderChunk.tonemapping_pars_fragment=TC.replace(OLD,'vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; float m = max( max( color.r, color.g ), color.b ); if ( m > 0.78 ) { float t = 0.78 + 0.22 * ( 1.0 - exp( -( m - 0.78 ) / 0.22 ) ); color *= t / m; } return color; }');MIV._tm=1}})();
const MOB=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&innerWidth<1100);MIV.mobile=MOB;
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});MIV._prMax=Math.min(devicePixelRatio,MIV._meta.q==='low'?1:(MOB?2:1.75));R.setPixelRatio(MIV._prMax);if(MIV._tm)R.toneMapping=THREE.CustomToneMapping;R.domElement.style.touchAction='none';document.body.appendChild(R.domElement);if(MOB)document.body.classList.add('mob');
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(60,1,.1,600);
function fit(){R.setSize(innerWidth||1,innerHeight||1);C.aspect=(innerWidth||1)/(innerHeight||1);C.updateProjectionMatrix()}addEventListener('resize',fit);fit();
/* On a busy device the frame can start before it is laid out: it measures 0 by 0 and no resize event follows. Watch for the real size */
{let w=innerWidth,h=innerHeight;addEventListener('resize',()=>{w=innerWidth;h=innerHeight});setInterval(()=>{if(innerWidth&&innerHeight&&(innerWidth!==w||innerHeight!==h))dispatchEvent(new Event('resize'))},200)}
const hud=document.getElementById('hud'),msg=document.getElementById('msg');
function show(t,s){MIV._last=[t,s];MIV._showAt=performance.now();MIV._card();msg.style.display='flex'}
function hide(){msg.style.display='none'}
function begin(fn){msg.onclick=()=>{msg.onclick=null;hide();T0=performance.now();MIV._intro=performance.now();try{R.domElement.style.filter=''}catch(x){}try{MIV._go&&MIV._go()}catch(x){}fn()}}
function ok(){return performance.now()-T0>220}
addEventListener('keydown',e=>{if((e.code==='Space'||e.code==='Enter')&&msg.style.display!=='none'&&msg.onclick){e.preventDefault();msg.onclick()}if(e.code==='KeyP'||(e.code==='Escape'&&msg.style.display==='none'))MIV.send('reqPause')});
let AC;function beep(f,d,type,v){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.value=v||.12;g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+(d||.1));o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+(d||.1))}catch(e){}}
/* warm key sun + cool sky / warm bounce fill: shapes read clearly and the sun casts the soft shadows set up in the look layer */
function lights(i){S.add(new THREE.HemisphereLight(0xe4efff,0x8c7a62,(i||.9)*.85));const d=new THREE.DirectionalLight(0xfff0d8,1.05);d.position.set(6,12,5);S.add(d);return d}
function mat(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,flatShading:false,roughness:.6,metalness:0},o||{}))}
let shake=0;const SH=new THREE.Vector3();
function loop(fn){let last=performance.now();function f(t){requestAnimationFrame(f);const dt=Math.min((t-last)/1000,.05);last=t;if(!paused)fn(dt,t/1000);if(MIV._frame)MIV._frame(dt,paused);const k=Math.min(shake,.45)*(MIV._meta.calm?.35:1);SH.set((Math.random()-.5)*k,(Math.random()-.5)*k,0);if(MIV._introOff)MIV._introOff(SH);C.position.add(SH);if(MIV._pre)MIV._pre();R.render(S,C);if(MIV._post)MIV._post();C.position.sub(SH);if(!paused){shake*=Math.pow(.88,dt*60);if(shake<.002)shake=0}}requestAnimationFrame(f)}
const keys={};addEventListener('keydown',e=>{keys[e.code]=1;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.code)>=0)e.preventDefault()});addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const P={x:0,y:0,sx:0,sy:0,ox:0,oy:0,down:false};
function pm(e){P.sx=e.clientX;P.sy=e.clientY;P.x=e.clientX/innerWidth*2-1;P.y=-(e.clientY/innerHeight)*2+1}
addEventListener('pointerdown',e=>{pm(e);P.down=true;P.ox=e.clientX;P.oy=e.clientY});addEventListener('pointermove',pm);addEventListener('pointerup',e=>{pm(e);P.down=false});addEventListener('pointercancel',()=>{P.down=false});
function joy(){let x=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),z=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);if(P.down){const dx=P.sx-P.ox,dy=P.sy-P.oy,l=Math.hypot(dx,dy);if(l>8){x=dx/Math.max(l,50);z=dy/Math.max(l,50)}}const T=MIV.tilt;if(T&&T.on&&!P.down){if(Math.abs(T.x)>.08)x=Math.max(-1,Math.min(1,T.x*1.6));if(Math.abs(T.y)>.12)z=Math.max(-1,Math.min(1,-T.y*1.6))}const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}return{x:x,z:z}}

const SAYEL=document.createElement('div');SAYEL.className='say';document.body.appendChild(SAYEL);
function say(t,c,ms){SAYEL.textContent=t;SAYEL.style.color=c||'#ffd23f';SAYEL.classList.remove('on');void SAYEL.offsetWidth;SAYEL.classList.add('on');clearTimeout(SAYEL._t);SAYEL._t=setTimeout(()=>SAYEL.classList.remove('on'),ms||1000);if(MIV._cheer)MIV._cheer(c)}
const RAY3=new THREE.Raycaster(),NDC=new THREE.Vector2();
function pick3(list){NDC.set(P.x,P.y);RAY3.setFromCamera(NDC,C);const h=RAY3.intersectObjects(list,true);if(!h.length)return null;let o=h[0].object;while(o&&list.indexOf(o)<0)o=o.parent;return o?{o:o,p:h[0].point}:null}
function groundPt(y){NDC.set(P.x,P.y);RAY3.setFromCamera(NDC,C);const pl=new THREE.Plane(new THREE.Vector3(0,1,0),-(y||0)),v=new THREE.Vector3();return RAY3.ray.intersectPlane(pl,v)?v:null}
function labelMesh(text,w,h,bg,fg,font){const cv=document.createElement('canvas');cv.width=256;cv.height=Math.round(256*h/w);const x=cv.getContext('2d');const tex=new THREE.CanvasTexture(cv);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true}));
 m.userData.set=t=>{x.clearRect(0,0,cv.width,cv.height);if(bg){x.fillStyle=bg;x.fillRect(0,0,cv.width,cv.height)}x.fillStyle=fg||'#141a3a';x.font=font||('bold '+Math.round(cv.height*.6)+'px Nunito,system-ui,sans-serif');x.textAlign='center';x.textBaseline='middle';x.fillText(t,cv.width/2,cv.height/2+2);tex.needsUpdate=true};m.userData.set(text);return m}
function btnBar(defs,pos){const bar=document.createElement('div');bar.className='mbar';bar.style.cssText='position:fixed;z-index:3;display:flex;gap:8px;flex-wrap:wrap;'+(pos||'right:12px;top:10px');defs.forEach(d=>{const b=document.createElement('button');b.textContent=d[0];b.className='mbtn';b.style.cssText='min-height:44px;padding:0 14px;border-radius:12px;border:1px solid #ffffff2e;background:'+(d[2]||'#ffd23f')+';color:#0b0d12;font:700 14px Sora,Nunito,system-ui,sans-serif;letter-spacing:.01em;cursor:pointer;box-shadow:0 6px 18px #0006,inset 0 1px 0 #ffffff66;touch-action:manipulation';b.onpointerdown=e=>e.stopPropagation();b.onpointerup=e=>e.stopPropagation();b.onclick=e=>{if(e&&e.stopPropagation)e.stopPropagation();beep(920,.035,'triangle',.04);d[1]()};bar.appendChild(b)});document.body.appendChild(bar);return bar}
function tapUp(fn){addEventListener('pointerup',()=>{if(Math.hypot(P.sx-P.ox,P.sy-P.oy)<12&&ok())fn()})}

function mkPerson(c,skin,back){const g=new THREE.Group();const fz=back?-1:1;const sk=skin||0xc98b5e,sm=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.6},o));
 const b=new THREE.Mesh(new THREE.CylinderGeometry(.21,.25,.74,14),sm({color:c}));b.position.y=1.06;
 const h=new THREE.Mesh(new THREE.SphereGeometry(.21,18,14),sm({color:sk}));h.position.y=1.7;
 const l=new THREE.Mesh(new THREE.CylinderGeometry(.25,.24,.2,14),sm({color:0x2b3448}));l.position.y=.66;
 const lm=sm({color:0x2b3448}),shm=sm({color:0x1b1f2a}),am=sm({color:c}),hm=sm({color:sk});
 const LEGS=[],ARMS=[];[-1,1].forEach(s=>{const lg=new THREE.CylinderGeometry(.085,.075,.56,10);lg.translate(0,-.28,0);const leg=new THREE.Mesh(lg,lm);leg.position.set(s*.11,-.08,0);l.add(leg);const sh=new THREE.Mesh(new THREE.BoxGeometry(.15,.09,.27),shm);sh.position.set(0,-.58,.04*fz);leg.add(sh);LEGS.push(leg);
  const ag=new THREE.CylinderGeometry(.065,.055,.6,10);ag.translate(0,-.3,0);const arm=new THREE.Mesh(ag,am);arm.position.set(s*.29,.27,0);arm.rotation.z=s*.07;b.add(arm);const hd=new THREE.Mesh(new THREE.SphereGeometry(.065,10,8),hm);hd.position.set(0,-.62,0);arm.add(hd);ARMS.push(arm)});
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.222,18,10,0,Math.PI*2,0,Math.PI*.52),sm({color:0x2a1d15}));hair.position.y=.02;hair.rotation.x=-.25*fz;h.add(hair);
 const em=new THREE.MeshBasicMaterial({color:0x111111});[-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.028,8,6),em);e.position.set(s*.075,.02,.19*fz);h.add(e)});
 const nk=new THREE.Mesh(new THREE.CylinderGeometry(.08,.09,.1,10),hm);nk.position.y=.42;b.add(nk);
 g.add(b,h,l);S.add(g);if(MIV._ppl)MIV._ppl.push({g:g,b:b,h:h,l:l,legs:LEGS,arms:ARMS,fz:fz,ph:Math.random()*6,sp:0,bob:0,p:null,id:Math.random()*9});return g}
function mkStumps(z,col){const g=new THREE.Group();[-.11,0,.11].forEach(x=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.72,10),mat(col||0xf3e2b3,{flatShading:false}));s.position.set(x,.36,0);g.add(s)});const bl=new THREE.Mesh(new THREE.BoxGeometry(.26,.03,.03),mat(col||0xf3e2b3));bl.position.y=.73;g.add(bl);g.position.z=z;S.add(g);return g}
function mkGround(o){o=o||{};const night=o.night;S.background=new THREE.Color(night?0x0e1a3a:0x87cefa);S.fog=new THREE.Fog(S.background.getHex(),50,140);
 if(night){S.add(new THREE.HemisphereLight(0xffffff,0x334466,.95));[[-30,25,-40],[30,25,-40],[-30,25,15],[30,25,15]].forEach(p=>{const t=new THREE.Mesh(new THREE.BoxGeometry(3,2,.4),new THREE.MeshBasicMaterial({color:0xfff7dc}));t.position.set(...p);S.add(t)})}else lights(1);
 const f=new THREE.Mesh(new THREE.CircleGeometry(65,48),mat(o.grass||0x4caf50));f.rotation.x=-Math.PI/2;f.position.z=-10;S.add(f);for(let i=0;i<7;i++){const r=new THREE.Mesh(new THREE.RingGeometry(i*9,i*9+4.5,48),mat(o.grass2||0x43a047));r.rotation.x=-Math.PI/2;r.position.set(0,.01,-10);S.add(r)}
 const st=new THREE.Mesh(new THREE.CylinderGeometry(72,66,16,40,1,true),new THREE.MeshStandardMaterial({color:o.stand||0x3b4a8f,side:THREE.BackSide,flatShading:true}));st.position.set(0,7,-10);S.add(st);
 const p=new THREE.Mesh(new THREE.PlaneGeometry(3,22),mat(o.pitch||0xd9c48f));p.rotation.x=-Math.PI/2;p.position.set(0,.02,-10);S.add(p);[0,-20].forEach(z=>{const c=new THREE.Mesh(new THREE.PlaneGeometry(3,.08),mat(0xffffff));c.rotation.x=-Math.PI/2;c.position.set(0,.03,z);S.add(c)})}
function mkTerrain(fn,opts){opts=opts||{};const CH=60,chunks={};const top=mat(opts.top||0x6cc04a),body=mat(opts.body||0x8b5a2b);
 function chunk(k){if(chunks[k])return;const g=new THREE.Group(),x0=k*CH;const sh=new THREE.Shape();sh.moveTo(x0,fn(x0)-40);for(let x=x0;x<=x0+CH;x++)sh.lineTo(x,fn(x));sh.lineTo(x0+CH,fn(x0+CH)-40);const d=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:4,bevelEnabled:false}),body);d.position.z=-2;g.add(d);
  const t=new THREE.Shape();t.moveTo(x0,fn(x0)-.35);for(let x=x0;x<=x0+CH;x++)t.lineTo(x,fn(x)+.02);for(let x=x0+CH;x>=x0;x--)t.lineTo(x,fn(x)-.35);const tm=new THREE.Mesh(new THREE.ExtrudeGeometry(t,{depth:4.2,bevelEnabled:false}),top);tm.position.z=-2.1;g.add(tm);
  if(opts.deco)for(let i=0;i<4;i++){const x=x0+Math.random()*CH;const m=opts.deco();m.position.set(x,fn(x)+(m.userData.dy||1.4),-5-Math.random()*6);g.add(m)}S.add(g);chunks[k]=g}
 return{update(cx){for(let k=Math.floor((cx-30)/CH);k<=Math.floor((cx+70)/CH);k++)chunk(k);for(const k in chunks)if((+k+1)*CH<cx-40){S.remove(chunks[k]);delete chunks[k]}},clear(){for(const k in chunks){S.remove(chunks[k]);delete chunks[k]}}}}
function slopeOf(fn,x){return(fn(x+.05)-fn(x-.05))/.1}

function wrapA(a){return Math.atan2(Math.sin(a),Math.cos(a))}
function HillPhys(fn,o){o=Object.assign({g:15,acc:9,brake:13,max:16,rev:-5,drag:.12,air:2.4},o||{});const s={x:2,y:0,vx:0,vy:0,ang:0,ground:true,air:0,airRot:0,landed:null,o:o};
 s.reset=x=>{s.x=x;s.y=fn(x);s.vx=s.vy=0;s.ang=Math.atan(slopeOf(fn,x));s.ground=true;s.air=0;s.airRot=0};
 s.step=(dt,gas,brk,extra)=>{s.landed=null;const n=3;for(let k=0;k<n;k++){const h=dt/n;s.vy-=o.g*h;if(extra)extra(s,h);s.x+=s.vx*h;s.y+=s.vy*h;const g=fn(s.x),sl=slopeOf(fn,s.x),sa=Math.atan(sl);
  if(s.y<=g){if(!s.ground&&!s.landed)s.landed={impact:-s.vy,diff:Math.abs(wrapA(s.ang-sa)),air:s.air,rot:s.airRot};s.y=g;s.ground=true;s.air=0;s.airRot=0;const q=Math.hypot(1,sl),tx=1/q,ty=sl/q;let sp=s.vx*tx+s.vy*ty;sp+=(gas*o.acc-brk*(sp>0?o.brake:o.acc*.6))*h-sp*o.drag*h;sp=Math.max(o.rev,Math.min(o.max,sp));s.vx=tx*sp;s.vy=ty*sp;s.ang+=wrapA(sa-s.ang)*Math.min(1,h*12)}
  else{s.ground=false;s.air+=h;const r=(gas-brk)*o.air*h;s.ang+=r;s.airRot+=r}}};s.reset(2);return s}
function mkPedals(){const k={};const b=btnBar([['BRAKE',()=>{},'#ff5a5f'],['GAS',()=>{},'#3dff8a']],'left:12px;right:12px;bottom:14px;justify-content:space-between');[...b.children].forEach((x,i)=>{const n=i?'G':'B';x.style.minWidth='84px';x.style.minHeight='64px';x.style.borderRadius='16px';x.onpointerdown=e=>{e.stopPropagation();k[n]=1};x.onpointerup=x.onpointerleave=x.onpointercancel=e=>{e.stopPropagation();k[n]=0}});return k}

/* ===== MIV kit v2: presentation layer shared by every game ===== */
(function(){
 const M=MIV._meta,esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 /* --- start / pause / game-over cards --- */
 const fmt=n=>(+n||0).toLocaleString('en-US');
 function feedback(r,sc){if(!r)return'';if(r.prev==null)return sc>0?'First score on the board. Now beat it.':'Every run teaches the course. Go again.';if(r.newBest)return'New personal best, +'+fmt(sc-r.prev)+' on your old record.';const b=r.best||0;if(b<=0)return'Keep going: your best is still waiting.';const p=sc/b;if(p>=.9)return'So close: '+fmt(b-sc)+' short of your best.';if(p>=.6)return'Solid run. Your best is '+fmt(b)+'.';return'Warm-up run. Your best is '+fmt(b)+'.'}
 function goalHTML(r,sc){if(!r)return'';let h='<div class="loop">';const md=['🥉','🥈','🥇'];h+='<div class="meds">'+md.map((m,i)=>'<i class="'+((r.medal||0)>i?'on':'')+((r.medalUp&&r.medal===i+1)?' up':'')+'">'+m+'</i>').join('')+'</div>';
 if(r.next){const gap=r.next.target-sc;h+='<div class="nx">'+(gap>0?(gap<=Math.max(2,r.next.target*.2)?'<strong>So close!</strong> Only '+fmt(gap)+' more for '+r.next.ic+' '+esc(r.next.name):'Next: '+r.next.ic+' '+esc(r.next.name)+' at <strong>'+fmt(r.next.target)+'</strong>'):'Next: '+r.next.ic+' '+esc(r.next.name)+' at <strong>'+fmt(r.next.target)+'</strong>')+'</div>'}
 else h+='<div class="nx">Score above 0 to win your first 🥉 medal.</div>';
 if(r.xp)h+='<div class="xpr"><span>+'+fmt(r.xp)+' XP</span><div class="xb"><i style="width:'+(r.lvlP||0)+'%"></i></div><em>Level '+(r.lvl||1)+(r.lvlUp?' ⬆':'')+'</em></div>';
 return h+'</div>'}
MIV._card=function(){const a=MIV._last||['',''],t=a[0],s=a[1]||'';const now=performance.now();let mode='mid';if(!MIV._started)mode='intro';else if(MIV._overAt&&now-MIV._overAt<9000)mode='over';MIV._mode=mode;
  let h='';if(mode==='intro'){const ctl=(M.ctl||'').split(/\s*[·,]\s*/).filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join('');
   h='<div class="cd intro"><div class="kick">'+esc(M.cat||'Miv Games')+'</div><b>'+t+'</b><small class="desc">'+s+'</small>'+(ctl?'<div class="ctl"><em>Controls</em>'+ctl+'</div>':'')+(M.best!=null?'<div class="pb">Your best · <strong>'+fmt(M.best)+'</strong></div>':'')+'<div class="acts"><span class="pri">▶ Play</span></div><div class="hint">'+(MOB?'Tap anywhere to start':'Click, tap or press Space · P pauses')+'</div></div>'}
  else if(mode==='over'){const r=MIV._res,sc=MIV._overScore;const nb=r&&r.newBest&&sc>0;const ach=(r&&r.unlocked||[]).map(x=>'<div class="ach"><i>'+esc(x.ic||'★')+'</i><span><strong>'+esc(x.n)+'</strong>'+esc(x.d||'')+'</span></div>').join('');const cont=/continue|next|level|round/i.test(s)&&!/again|play again|retry/i.test(s);
   const won=!!(r&&(r.win||r.newBest||r.medalUp)),lost=!!(r&&!won);h='<div class="cd over'+(nb?' nb':'')+(won?' won':lost?' lost':'')+'">'+(won?'<div class="badge win"><span class="rays"></span><em>🏆</em></div>':lost?'<div class="badge lose"><em>💔</em></div>':'')+'<div class="kick">'+(won?(r.newBest?'New personal best!':r.medalUp?'Medal won!':'Victory!'):nb?'New personal best':'Run complete')+'</div><b>'+t+'</b>'+(r&&r.pts?'<div class="ptsl">+'+fmt(r.pts)+' ⭐ points</div>':'')+'<div class="stats"><div><span>Score</span><strong>'+fmt(sc)+'</strong></div><div><span>Best</span><strong>'+(r?fmt(r.best):'…')+'</strong></div><div><span>Runs</span><strong>'+(r?fmt(r.plays):'…')+'</strong></div></div><p class="fb">'+esc(feedback(r,sc))+'</p>'+goalHTML(r,sc)+ach+(s?'<small>'+s+'</small>':'')+'<div class="acts"><span class="pri">'+(cont?'Continue':'↻ Play again')+'</span><button class="sec" data-home>Home</button></div></div>'}
  else h='<div class="cd"><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'<div class="acts"><span class="pri">Continue</span></div></div>';
  msg.innerHTML=h;const hb=msg.querySelector('[data-home]');if(hb){hb.onpointerdown=e=>e.stopPropagation();hb.onclick=e=>{e.stopPropagation();MIV.send('exit')}}};
 /* --- HUD: mirror the game's text HUD as glass chips --- */
 const H2=document.createElement('div');H2.id='hud2';document.body.appendChild(H2);let lastH='',lastInfo='';
 function renderHud(){const t=hud.textContent||'';if(t===lastH)return;lastH=t;const parts=t.split(/\s*·\s*|\s{3,}/).map(x=>x.trim()).filter(Boolean);
  H2.innerHTML=parts.map((p,i)=>{const m=p.match(/^(.*?)([-+]?[\d][\d,.:%/]*\s*\S{0,3})$/);return'<span class="ch'+(i?'':' c0')+'">'+(m&&m[1]?'<em>'+esc(m[1].trim())+'</em> '+esc(m[2]):esc(p))+'</span>'}).join('');
  const lv=t.match(/\b(Level|Wave|Round|Day|Stage|Lap|Hole|Case|Puzzle|Riddle|Match|Over|Ball|Lesson|Track|Floor|Zone|Room)\s*:?\s*(\d+)(?:\s*(?:\/|of)\s*(\d+))?/i);const pr=t.match(/(\d+)\s*\/\s*(\d+)/);
  const info=JSON.stringify({lv:lv?lv[1]+' '+lv[2]+(lv[3]?' / '+lv[3]:''):null,pr:pr&&+pr[2]>0&&+pr[2]<=500?[+pr[1],+pr[2]]:null});if(info!==lastInfo){lastInfo=info;MIV.send('hud',JSON.parse(info))}}
 new MutationObserver(renderHud).observe(hud,{childList:true,characterData:true,subtree:true});
 /* --- particles (pooled instanced mesh) --- */
 const PN=260,pg=new THREE.TetrahedronGeometry(.11,0),pm=new THREE.MeshBasicMaterial({color:0xffffff});let pool=null,pi=0;const pv=[],pp=[],pl=new Float32Array(PN),dm=new THREE.Object3D(),col=new THREE.Color();
 function ensure(){if(!pool){pool=new THREE.InstancedMesh(pg,pm,PN);pool.instanceMatrix.setUsage(THREE.DynamicDrawUsage);pool.frustumCulled=false;for(let i=0;i<PN;i++){pv.push(new THREE.Vector3());pp.push(new THREE.Vector3());dm.position.set(0,-999,0);dm.scale.setScalar(0);dm.updateMatrix();pool.setMatrixAt(i,dm.matrix);pool.setColorAt(i,col.set(0xffffff))}}if(pool.parent!==S)S.add(pool)}
 MIV.fx=function(p,c,n,sp){try{ensure();n=Math.min(n||18,60);sp=sp||4;for(let k=0;k<n;k++){const i=pi=(pi+1)%PN;pp[i].set(p.x,p.y,p.z);pv[i].set((Math.random()-.5)*2,Math.random()*1.4+.2,(Math.random()-.5)*2).normalize().multiplyScalar(sp*(.5+Math.random()*.7));pl[i]=.55+Math.random()*.45;pool.setColorAt(i,col.set(Array.isArray(c)?c[k%c.length]:(c||0xffd23f)))}pool.instanceColor.needsUpdate=true}catch(e){}};
 function stepFx(dt){if(!pool)return;let any=false;for(let i=0;i<PN;i++){if(pl[i]<=0)continue;any=true;pl[i]-=dt;pv[i].y-=9*dt;pp[i].addScaledVector(pv[i],dt);dm.position.copy(pp[i]);dm.rotation.set(pl[i]*9,pl[i]*7,0);dm.scale.setScalar(pl[i]>0?Math.min(1,pl[i]*2.2):0);if(pl[i]<=0)dm.position.y=-999;dm.updateMatrix();pool.setMatrixAt(i,dm.matrix)}if(any)pool.instanceMatrix.needsUpdate=true}
 const fwd=new THREE.Vector3(),up=new THREE.Vector3();
 MIV._cheer=function(c){if(!MIV._started||MIV._meta.calm)return;const s=String(c||'').toLowerCase();if(!/3dff8a|5eead4|22c55e|4ade80/.test(s))return;C.getWorldDirection(fwd);up.set(0,1,0).applyQuaternion(C.quaternion);const p=C.position.clone().addScaledVector(fwd,5).addScaledVector(up,1.2);MIV.fx(p,[0xffd23f,0x3dff8a,0x7fd4ff,0xff7ad9,0xffffff],22,3.2)};
 /* --- shadows that follow the camera, with adaptive quality --- */
 R.shadowMap.enabled=(M.q||'high')!=='low';R.shadowMap.type=THREE.PCFSoftShadowMap;
 let q=M.q||'high',sh=null,shDir=new THREE.Vector3(.4,1,.55).normalize(),own=null,fc=0,ft=0,fn=0,checked=false;const ctr=new THREE.Vector3(),gp=new THREE.Plane(new THREE.Vector3(0,1,0),0),ray=new THREE.Ray();
 function findLight(){let d=null;S.traverse(o=>{if(!d&&o.isDirectionalLight)d=o});return d}
 function tag(){S.traverse(o=>{if(!o.isMesh||o.userData._s)return;o.userData._s=1;const m=o.material;if(!m||Array.isArray(m)||m.transparent||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))return;o.receiveShadow=true;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const r=g.boundingSphere?g.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z):99;if(r<14&&!o.isInstancedMesh)o.castShadow=true})}
 MIV._q=function(v){q=v;MIV._prMax=Math.min(devicePixelRatio,q==='low'?1:(MOB?2:1.75));MIV._pr=MIV._prMax;R.setPixelRatio(MIV._prMax);fit();if(own)return;R.shadowMap.enabled=q!=='low';if(sh)sh.castShadow=q!=='low';S.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)})};
 /* --- geometry clean-up: free GPU buffers of objects that left the scene for good --- */
 let gone=[];const _orm=THREE.Object3D.prototype.remove;THREE.Object3D.prototype.remove=function(){for(let i=0;i<arguments.length;i++){const o=arguments[i];if(o&&o.isObject3D&&gone.length<6000)gone.push(o)}return _orm.apply(this,arguments)};
 const inScene=o=>{let p=o;while(p.parent)p=p.parent;return p===S};
 function sweep(){if(!gone.length)return;const live=new Set(),lt=new Set();S.traverse(o=>{if(o.geometry)live.add(o.geometry);const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>{if(x.map)lt.add(x.map)})});const g=gone;gone=[];g.forEach(o=>{if(inScene(o))return;o.traverse(c=>{if(c.geometry&&!live.has(c.geometry)&&c!==pool)c.geometry.dispose();const m=c.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>{if(x.map&&x.map.isCanvasTexture&&!lt.has(x.map))x.map.dispose()})})})}
 MIV._frame=function(dt,pz){stepFx(dt);fc++;if(fc%150===0)sweep();
  if(fc===2){let g=false;S.traverse(o=>{if(o.isLight&&o.castShadow)g=true});own=g?true:null}
  if(fc>3&&fc<400&&!pz&&!M.noadapt){ft+=dt;fn++;if(fn===90&&!checked){checked=true;if(ft/fn>.03&&q!=='low'&&!own){MIV._q('low');MIV.send('autolow')}}}
  if(own||q==='low')return;if(fc%20===2){const d=findLight();if(d&&d!==sh){sh=d;if(!sh.target.parent)S.add(sh.target);shDir.copy(sh.position).sub(sh.target.position).normalize();if(shDir.y<.2)shDir.set(.4,1,.55).normalize();sh.castShadow=true;sh.shadow.mapSize.set(1024,1024);const c=sh.shadow.camera;c.left=-24;c.right=24;c.top=24;c.bottom=-24;c.near=.5;c.far=160;c.updateProjectionMatrix();sh.shadow.bias=-.0008;if('normalBias' in sh.shadow)sh.shadow.normalBias=.03;sh.shadow.radius=3}tag()}
  if(sh){C.getWorldDirection(fwd);ray.set(C.position,fwd);let hit=fwd.y<-.05?ray.intersectPlane(gp,ctr):null;if(!hit||hit.distanceTo(C.position)>40)ctr.copy(C.position).addScaledVector(fwd,14);const s=48/1024;ctr.x=Math.round(ctr.x/s)*s;ctr.z=Math.round(ctr.z/s)*s;sh.target.position.copy(ctr);sh.position.copy(ctr).addScaledVector(shDir,60);sh.target.updateMatrixWorld()}};
 /* --- sound: game-over stings and generated background music --- */
 MIV._sfx=function(best){if(muted)return;const n=best?[523,659,784,1046]:[392,330];n.forEach((f,i)=>setTimeout(()=>beep(f,best?.22:.28,'triangle',.07),i*(best?110:170)))};
 const MOODS={drive:{bpm:122,sc:[0,2,3,5,7,8,10],kick:1,hat:1,root:45,prog:[0,5,3,6]},calm:{bpm:84,sc:[0,2,4,5,7,9,11],kick:0,hat:0,root:48,prog:[0,4,5,3]},sport:{bpm:104,sc:[0,2,4,5,7,9,11],kick:1,hat:0,root:50,prog:[0,3,4,4]},myst:{bpm:88,sc:[0,2,3,5,7,8,10],kick:0,hat:1,root:43,prog:[0,5,6,4]},play:{bpm:112,sc:[0,2,4,7,9],kick:1,hat:1,root:52,prog:[0,3,4,2]}};
 const catMood={Racing:'drive',Driving:'drive','Hill Climb':'drive',Runner:'drive',Action:'drive','Action & Shooting':'drive','Open World':'drive',Casino:'play','.io':'drive',Puzzle:'calm',Brain:'calm',Board:'calm',Casual:'calm',Cricket:'sport',Sports:'sport',Adventure:'myst',Strategy:'myst',Skill:'play',Arcade:'play',Physics:'play','2 Player':'play'};
 const mus={on:false,t:null,next:0,step:0,bus:null,noise:null,
  sync(){const want=!muted&&M.music!==false&&!M.nomusic&&MIV._started;if(want&&!this.on)this.go();else if(!want&&this.on)this.stop()},
  go(){if(muted||M.music===false||M.nomusic)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){return}if(this.on)return;this.on=true;const md=MOODS[catMood[M.cat]||'play'];this.md=md;this.bus=AC.createGain();this.bus.gain.value=0;this.bus.gain.linearRampToValueAtTime(.55,AC.currentTime+2);const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;this.bus.connect(lp);lp.connect(AC.destination);
   const b=AC.createBuffer(1,AC.sampleRate*.2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=b;this.next=AC.currentTime+.1;this.step=0;clearInterval(this.t);this.t=setInterval(()=>this.tick(),90)},
  stop(){this.on=false;clearInterval(this.t);if(this.bus&&AC){const g=this.bus;g.gain.cancelScheduledValues(AC.currentTime);g.gain.setTargetAtTime(0,AC.currentTime,.15);setTimeout(()=>{try{g.disconnect()}catch(e){}},900)}this.bus=null},
  nt(f,t,d,type,v,att){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(att||.01));g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(this.bus);o.start(t);o.stop(t+d+.05)},
  tick(){if(!this.on||!AC||!this.bus)return;if(paused||AC.state!=='running'){this.next=AC.currentTime+.1;return}const md=this.md,sp=60/md.bpm/4,hz=n=>440*Math.pow(2,(n-69)/12),deg=(i)=>{const L=md.sc.length;return md.sc[((i%L)+L)%L]+12*Math.floor(i/L)};
   while(this.next<AC.currentTime+.35){const s=this.step%16,bar=Math.floor(this.step/16)%4,ch=md.prog[bar],t=this.next;
    if(s===0)[0,2,4].forEach(k=>this.nt(hz(md.root+12+deg(ch+k)),t,sp*15,'triangle',.028,.35));
    if(s%4===2||s===0)this.nt(hz(md.root+deg(ch)-(s===0?0:0)),t,sp*3,'sine',.11,.01);
    if(s%2===0&&(this.step*7)%5!==0)this.nt(hz(md.root+24+deg(ch+[0,2,4,7,4,2][(this.step/2)%6|0])),t,sp*1.8,'sine',.025,.005);
    if(md.kick&&s%4===0){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g);g.connect(this.bus);o.start(t);o.stop(t+.2)}
    if(md.hat&&s%4===2){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=this.noise;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);n.connect(f);f.connect(g);g.connect(this.bus);n.start(t);n.stop(t+.06)}
    this.next+=sp;this.step++}}};
 MIV._mus=mus;
 addEventListener('pointerdown',()=>{if(AC&&AC.state==='suspended'&&!paused)AC.resume()},{capture:true});
})();
setTimeout(()=>MIV.send('ready'),60);

/* ===== Shared animation layer ===== */
(function(){
 const wp=new THREE.Vector3(),fw=new THREE.Vector3();let tt=0;
 // character walk / run cycles and idle breathing
 const prevFrame=MIV._frame;
 MIV._frame=function(dt,pz){if(prevFrame)prevFrame(dt,pz);if(pz||!dt)return;tt+=dt;
  const L=MIV._ppl;for(let i=L.length-1;i>=0;i--){const q=L[i],g=q.g;if(!g.parent){if(q.dead>120)L.splice(i,1);else q.dead=(q.dead||0)+1;continue}q.dead=0;
   g.getWorldPosition(wp);let v=0;if(q.p){const dx=wp.x-q.p.x,dz=wp.z-q.p.z;v=Math.sqrt(dx*dx+dz*dz)/dt;if(v>40)v=0}else q.p=new THREE.Vector3();q.p.copy(wp);
   if(g.userData.run!=null)v=g.userData.run;
   q.sp+=(v-q.sp)*Math.min(1,dt*8);const sp=q.sp;const moving=sp>.35&&g.visible;
   const a=moving?Math.min(.85,.18+sp*.09):0;q.amp=(q.amp||0)+(a-(q.amp||0))*Math.min(1,dt*10);const A=q.amp;
   q.ph+=dt*(moving?(5+Math.min(sp,12)*.9):0);
   const sw=Math.sin(q.ph)*A,idle=Math.sin(tt*1.7+q.id)*.045*(1-Math.min(1,A*3));
   q.legs[0].rotation.x=sw;q.legs[1].rotation.x=-sw;
   q.arms[0].rotation.x=-sw*.85+idle;q.arms[1].rotation.x=sw*.85-idle;
   const nb=Math.abs(Math.sin(q.ph))*A*.09+Math.sin(tt*1.7+q.id)*.008;const d=nb-q.bob;q.bob=nb;q.b.position.y+=d;q.h.position.y+=d;
   q.b.rotation.x+=(((moving?.08*Math.min(1,sp/6):0)*q.fz)-q.b.rotation.x)*Math.min(1,dt*6)}
 };
 // camera swoop-in at the start of a run
 MIV._introOff=function(v){if(!MIV._intro)return;const k=(performance.now()-MIV._intro)/850;if(k>=1){MIV._intro=0;return}const e=1-Math.pow(1-k,3),m=(1-e);C.getWorldDirection(fw);v.addScaledVector(fw,-2.6*m);v.y+=1.3*m};
 // overlay effects (score pops, level banner, confetti, game-over flash)
 const fx=document.createElement('div');fx.id='fxl';document.body.appendChild(fx);
 let pops=[];MIV._pop=function(d){const now=performance.now();pops=pops.filter(t=>now-t<2000);pops.push(now);if(pops.length>5)return;
  const e=document.createElement('div');e.className='pop';e.textContent='+'+(Math.round(d*100)/100).toLocaleString();e.style.left=(44+Math.random()*12)+'%';fx.appendChild(e);setTimeout(()=>e.remove(),1100);
  const c=document.querySelector('#hud2 .c0');if(c){c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump')}};
 let bestNow=(typeof MIVMETA!=='undefined'&&MIVMETA.best!=null)?+MIVMETA.best:null;
 MIV._overFx=function(n){const isBest=n>0&&(bestNow==null||n>bestNow);const f=document.createElement('div');f.className='flash'+(isBest?' gold':'');fx.appendChild(f);setTimeout(()=>f.remove(),900);
  if(isBest){bestNow=n;MIV._cel=1;setTimeout(()=>confetti(110),300)}else{shake=Math.max(shake,.3)}};
 function confetti(n){const cols=['#ff7ab6','#ffb36b','#ffd36e','#8f7bff','#6ff3ff','#7dffa1'];for(let i=0;i<n;i++){const e=document.createElement('i');e.className='cf';e.style.left=Math.random()*100+'%';e.style.background=cols[i%cols.length];e.style.animationDelay=(Math.random()*.5)+'s';e.style.animationDuration=(1.6+Math.random()*1.4)+'s';e.style.setProperty('--dx',((Math.random()-.5)*160)+'px');e.style.setProperty('--r',(Math.random()*900-450)+'deg');fx.appendChild(e);setTimeout(()=>e.remove(),3600)}}
 MIV._confetti=confetti;
 let lastLv=null;new MutationObserver(()=>{const t=hud.textContent||'';const m=t.match(/\b(Level|Wave|Stage|Round|Day|Floor|Zone|Room|Lesson|Puzzle|Riddle|Case|Match|Hole|Lap)\s*:?\s*(\d+)/i);if(!m)return;const v=+m[2];
  if(lastLv!=null&&v>lastLv&&MIV._started&&!paused){const e=document.createElement('div');e.className='lvb';e.innerHTML='<span>'+m[1].replace(/^./,c=>c.toUpperCase())+' '+v+'</span>';fx.appendChild(e);setTimeout(()=>e.remove(),1500)}lastLv=v}).observe(hud,{childList:true,characterData:true,subtree:true});
})();

(function(){const fx=document.getElementById('fxl');
 MIV._go=function(){if(!fx)return;const e=document.createElement('div');e.className='gosplash';e.innerHTML='<span>GO!</span>';fx.appendChild(e);setTimeout(()=>e.remove(),950)};
 const cnt=el=>{const raw=el.textContent.trim();const m=raw.match(/^([^\d-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/);if(!m)return;const to=parseFloat(m[2].replace(/,/g,''));if(!isFinite(to)||to===0)return;const dec=(m[2].split('.')[1]||'').length;const t0=performance.now();
  (function f(){const k=Math.min(1,(performance.now()-t0)/900),e=1-Math.pow(1-k,3);const v=to*e;el.textContent=m[1]+(dec?v.toFixed(dec):Math.round(v).toLocaleString())+m[3];if(k<1)requestAnimationFrame(f);else el.textContent=raw})()};
 new MutationObserver(()=>{const c=msg.querySelector('.cd.over:not(.counted)');if(!c)return;c.classList.add('counted');c.querySelectorAll('.stats strong').forEach((s,i)=>setTimeout(()=>cnt(s),120+i*120));const h=c.querySelector('b');if(h)cnt(h)}).observe(msg,{childList:true,subtree:true});
})();

/* ===== Kit v3: exposure balance, portrait camera, adaptive resolution, touch pad, tilt ===== */
(function(){
 const M=MIV._meta,DEG=Math.PI/180;
 /* --- balance scene lighting so light colours (white pieces, pale boards) never wash out --- */
 let L=[],scanN=0,saved=[];const CAP=1.35;
 function scan(){L=[];S.traverse(o=>{if(o.isAmbientLight||o.isHemisphereLight||o.isDirectionalLight)L.push(o)})}
 /* --- portrait phones: widen the view so landscape scenes still fit the narrow screen --- */
 let baseF=null,patF=null;
 function portrait(){const a=C.aspect;if(!M.asp&&a<.95&&!C.isOrthographicCamera){if(patF===null||Math.abs(C.fov-patF)>.001)baseF=C.fov;const k=Math.min(2.1,Math.pow(1/a,.85)),nf=2*Math.atan(Math.tan(baseF*DEG/2)*k)/DEG;if(Math.abs(nf-C.fov)>.001){C.fov=nf;C.updateProjectionMatrix()}patF=C.fov}
  else if(patF!==null){if(Math.abs(C.fov-patF)<.001){C.fov=baseF;C.updateProjectionMatrix()}patF=null}}
 MIV._pre=function(){if(scanN++%30===0)scan();let E=0;for(const l of L)if(l.visible&&l.parent)E+=l.intensity;saved.length=0;if(E>CAP){const k=CAP/E;for(const l of L){saved.push(l.intensity);l.intensity*=k}}portrait()};
 MIV._post=function(){if(saved.length)for(let i=0;i<L.length;i++)L[i].intensity=saved[i]};
 /* --- adaptive resolution: drop pixel ratio when frames run long, raise it back when smooth --- */
 MIV._pr=MIV._prMax;let acc=0,n=0,good=0;const prev=MIV._frame;
 MIV._frame=function(dt,pz){if(prev)prev(dt,pz);if(pz||!dt)return;acc+=dt;n++;if(n<90)return;const ft=acc/n;acc=0;n=0;
  const lo=MOB?.8:1;if(ft>.024&&MIV._pr>lo){MIV._pr=Math.max(lo,MIV._pr-.25);R.setPixelRatio(MIV._pr);fit();good=0}
  else if(ft<.0145){if(++good>=3&&MIV._pr<MIV._prMax){good=0;MIV._pr=Math.min(MIV._prMax,MIV._pr+.25);R.setPixelRatio(MIV._pr);fit()}}else good=0};
 /* --- virtual keys shared by the touch pad and tilt --- */
 const held={};
 function keyOf(c){return c.indexOf('Arrow')===0?c:c==='Space'?' ':c.indexOf('Key')===0?c.slice(3).toLowerCase():c.indexOf('Digit')===0?c.slice(5):c.indexOf('Shift')===0?'Shift':c}
 function fire(c,down){try{document.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:c,key:keyOf(c),bubbles:true,cancelable:true}))}catch(e){}}
 function hold(c,src,on){const s=held[c]||(held[c]=new Set());const was=s.size>0;if(on)s.add(src);else s.delete(src);const is=s.size>0;if(is!==was)fire(c,is)}
 MIV.vkey=hold;
 const KEYS=M.keys||[],has=c=>KEYS.indexOf(c)>=0;
 const AR={u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight'},WS={u:'KeyW',d:'KeyS',l:'KeyA',r:'KeyD'};
 const dirMap=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(has)?AR:['KeyW','KeyA','KeyS','KeyD'].some(has)?WS:null;
 const dirs=dirMap?['u','d','l','r'].filter(k=>has(dirMap[k])):[];
 const ctl=String(M.ctl||'');
 const ACT=['Space','ShiftLeft','Enter','KeyF','KeyE','KeyQ','KeyR','KeyC','KeyM','KeyX','KeyZ','KeyY','KeyO','KeyN','KeyB','KeyG','KeyH'];
 const acts=ACT.filter(c=>has(c)||(c==='ShiftLeft'&&has('ShiftRight'))).slice(0,4);
 function label(c){const nm=c==='Space'?'Space':c.indexOf('Shift')===0?'Shift':c==='Enter'?'Enter':c.slice(3);const m=ctl.match(new RegExp('(?:^|[^A-Za-z])'+nm+'(?:/[A-Za-z]+)?\\s+(?:to\\s+|for\\s+)?([a-z]{3,})','i'));const w=m&&!/^(or|and|the|then|play|keys?)$/i.test(m[1])?m[1]:'';return{k:nm==='Space'?'␣':nm==='Shift'?'⇧':nm==='Enter'?'⏎':nm,w:w}}
 const typing=MOB&&/\btype\b/i.test(ctl);
 if(!MOB||(!dirs.length&&!acts.length&&!typing))return;
 const stop=e=>{e.stopPropagation()};
 const shield=el=>{['pointerdown','pointermove','pointerup','pointercancel','click','mousedown','mouseup','touchstart','touchmove','touchend','dblclick','contextmenu'].forEach(t=>el.addEventListener(t,e=>{e.stopPropagation();if(t==='contextmenu'||t==='touchstart'||t==='touchmove')e.preventDefault()},{passive:false}))};
 const pad=document.createElement('div');pad.id='mpad';document.body.appendChild(pad);
 if(dirs.length){const dp=document.createElement('div');dp.className='dpad'+(dirs.length===2&&dirs.indexOf('l')>=0&&dirs.indexOf('r')>=0?' h':dirs.length===2?' v':'');
  const arrows={u:'▲',d:'▼',l:'◀',r:'▶'};dirs.forEach(k=>{const b=document.createElement('i');b.className='dk '+k;b.textContent=arrows[k];b.dataset.k=k;dp.appendChild(b)});const hub=document.createElement('b');hub.className='hub';dp.appendChild(hub);pad.appendChild(dp);shield(dp);
  let pid=null;const on={};
  function upd(e){const r=dp.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,dead=r.width*.12;const want={l:dx<-dead&&Math.abs(dx)>Math.abs(dy)*.42,r:dx>dead&&Math.abs(dx)>Math.abs(dy)*.42,u:dy<-dead&&Math.abs(dy)>Math.abs(dx)*.42,d:dy>dead&&Math.abs(dy)>Math.abs(dx)*.42};
   const lim=Math.min(1,Math.hypot(dx,dy)/(r.width*.36)),ang=Math.atan2(dy,dx);hub.style.transform='translate('+(Math.cos(ang)*lim*r.width*.2)+'px,'+(Math.sin(ang)*lim*r.width*.2)+'px)';
   dirs.forEach(k=>{const w=!!want[k];if(w!==!!on[k]){on[k]=w;hold(dirMap[k],'pad',w);dp.querySelector('.dk.'+k).classList.toggle('on',w);if(w&&navigator.vibrate)try{navigator.vibrate(8)}catch(x){}}})}
  function end(){pid=null;hub.style.transform='';dirs.forEach(k=>{if(on[k]){on[k]=false;hold(dirMap[k],'pad',false);dp.querySelector('.dk.'+k).classList.remove('on')}})}
  dp.addEventListener('pointerdown',e=>{e.preventDefault();if(pid!==null)return;pid=e.pointerId;try{dp.setPointerCapture(pid)}catch(x){}upd(e)});
  dp.addEventListener('pointermove',e=>{if(e.pointerId===pid)upd(e)});['pointerup','pointercancel','lostpointercapture'].forEach(t=>dp.addEventListener(t,e=>{if(e.pointerId===pid)end()}));MIV._padEnd=end}
 if(acts.length){const ab=document.createElement('div');ab.className='abtns n'+acts.length;acts.forEach(c=>{const b=document.createElement('i');b.className='ak';const lb=label(c);b.innerHTML='<span>'+lb.k+'</span>'+(lb.w?'<small>'+lb.w+'</small>':'');ab.appendChild(b);shield(b);let id=null;
   b.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;try{b.setPointerCapture(id)}catch(x){}b.classList.add('on');hold(c,'btn',true);if(navigator.vibrate)try{navigator.vibrate(10)}catch(x){}});
   ['pointerup','pointercancel','lostpointercapture'].forEach(t=>b.addEventListener(t,e=>{if(e.pointerId!==id)return;id=null;b.classList.remove('on');hold(c,'btn',false)}))});pad.appendChild(ab)}
 /* on-screen keyboard for typing games */
 if(typing){const inp=document.createElement('input');inp.id='mtype';inp.setAttribute('autocapitalize','off');inp.setAttribute('autocomplete','off');inp.setAttribute('autocorrect','off');inp.setAttribute('spellcheck','false');document.body.appendChild(inp);
  inp.addEventListener('input',()=>{const v=inp.value;inp.value='';for(const ch of v){if(!/[a-z0-9 ]/i.test(ch))continue;const c=ch===' '?'Space':/\d/.test(ch)?'Digit'+ch:'Key'+ch.toUpperCase();try{document.dispatchEvent(new KeyboardEvent('keydown',{code:c,key:ch,bubbles:true}));document.dispatchEvent(new KeyboardEvent('keyup',{code:c,key:ch,bubbles:true}))}catch(e){}}});
  const kb=document.createElement('button');kb.className='mkb';kb.textContent='⌨ Keyboard';shield(kb);kb.addEventListener('click',()=>inp.focus());pad.appendChild(kb);MIV._kbFocus=()=>{try{inp.focus()}catch(e){}}}
 /* show / hide toggle, remembered per game by the site */
 const tg=document.createElement('button');tg.id='padt';tg.setAttribute('aria-label','Show or hide touch controls');shield(tg);document.body.appendChild(tg);
 let pref=M.pad;const MINE=new Set(['mpad','padt','hud2','msg','fxl','hud','mtype']);let ownC=null,ownT=0;
 const own=()=>{const now=performance.now();if(ownC!==null&&now-ownT<1500)return ownC;ownT=now;ownC=false;for(const el of document.body.querySelectorAll('button,.mbar,.mbtn,[onclick]')){if(el.closest('#mpad,#padt,#msg,#hud2,#fxl'))continue;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||cs.pointerEvents==='none')continue;const r=el.getBoundingClientRect();if(r.width>20&&r.height>20&&r.bottom>innerHeight-170&&r.top<innerHeight){ownC=true;break}}return ownC};
 tg.addEventListener('click',()=>{pref=!vis();MIV.send('pad',pref);sync()});
 function vis(){return pref!=null?pref:!own()}
 function sync(){const live=MIV._started&&msg.style.display==='none'&&!paused;const v=live&&vis();document.body.classList.toggle('padon',v);document.body.classList.toggle('padlive',live);tg.textContent=v?'✕':'🎮';tg.title=v?'Hide controls':'Show controls';if(!v&&MIV._padEnd)MIV._padEnd()}
 setInterval(sync,250);
 const b0=begin;begin=function(fn){b0(function(){fn.apply(this,arguments);if(MIV._kbFocus)MIV._kbFocus()})};
})();

/* tilt steering: the site reads the phone's motion sensor and sends it here */
(function(){
 const M=MIV._meta;MIV.tilt={on:false,x:0,y:0};const st={};
 const KEYS=M.keys||[],has=c=>KEYS.indexOf(c)>=0,ar=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].some(has);
 const map=ar?{l:'ArrowLeft',r:'ArrowRight',u:'ArrowUp',d:'ArrowDown'}:{l:'KeyA',r:'KeyD',u:'KeyW',d:'KeyS'};
 function set(k,v){if(!!st[k]===v)return;st[k]=v;if(has(map[k])&&MIV.vkey)MIV.vkey(map[k],'tilt',v)}
 addEventListener('message',e=>{const m=e.data;if(!m||!m.miv||m.t!=='tilt')return;const d=m.d||{};MIV.tilt.on=!!d.on;MIV.tilt.x=+d.x||0;MIV.tilt.y=+d.y||0;
  const T=MIV.tilt,live=T.on&&MIV._started&&!paused;
  set('l',live&&(st.l?T.x<-.12:T.x<-.22));set('r',live&&(st.r?T.x>.12:T.x>.22));set('u',live&&(st.u?T.y>.18:T.y>.3));set('d',live&&(st.d?T.y<-.18:T.y<-.3))});
})();

/* ===== Look layer: rounded shapes, soft sun shadows, rim light, graded colour and sky =====
   Applies to every game without changes to game code. Quality "low" keeps shapes lighter and
   turns shadows off. A game can opt out of one piece by setting MIV.look.<piece>=false at its top. */
MIV.look={round:true,shadows:true,sky:true,rim:true};
(function(){
 const LOW=MIV._meta.q==='low',SEG0=LOW||MOB?1:2;let made=0;
 /* -- rounded boxes: a subdivided box whose vertices are pulled onto a rounded shell (groups and UVs kept) -- */
 const BaseBox=THREE.BoxGeometry;
 class RoundBox extends BaseBox{
  constructor(w,h,d,ws,hs,ds){w=w===undefined?1:w;h=h===undefined?1:h;d=d===undefined?1:d;
   const mn=Math.min(w,h,d),mx=Math.max(w,h,d),plain=(ws>1||hs>1||ds>1);
   const ok=MIV.look.round&&!plain&&mn>0&&mn/mx>.035&&made<4000;
   const s=!ok?0:(made<700?SEG0:1),n=2*s+1;super(w,h,d,ok?n:ws,ok?n:hs,ok?n:ds);if(!ok)return;made++;
   const r=Math.min(mn*.15,.22),hw=[w/2,h/2,d/2],ins=hw.map(v=>v-r),pos=this.attributes.position,nor=this.attributes.normal,p=[0,0,0];
   const map=(v,k)=>{const i=Math.round((v+hw[k])/(2*hw[k])*n);return i<=s?-hw[k]+r*i/s:i>=n-s?hw[k]-r*(n-i)/s:v};
   for(let i=0;i<pos.count;i++){p[0]=map(pos.getX(i),0);p[1]=map(pos.getY(i),1);p[2]=map(pos.getZ(i),2);
    const q=[0,0,0];let L=0;for(let k=0;k<3;k++){const c=Math.max(-ins[k],Math.min(ins[k],p[k]));q[k]=p[k]-c;L+=q[k]*q[k];p[k]=c}
    L=Math.sqrt(L);if(L>1e-7){for(let k=0;k<3;k++)q[k]/=L;pos.setXYZ(i,p[0]+q[0]*r,p[1]+q[1]*r,p[2]+q[2]*r);nor.setXYZ(i,q[0],q[1],q[2])}else pos.setXYZ(i,p[0],p[1],p[2])}
   this.parameters.widthSegments=ws||1;this.parameters.heightSegments=hs||1;this.parameters.depthSegments=ds||1}}
 THREE.BoxGeometry=RoundBox;if(THREE.BoxBufferGeometry===BaseBox)THREE.BoxBufferGeometry=RoundBox;
 /* -- smoother round shapes: games asking for a smooth-ish sphere / cylinder get a smoother one -- */
 const BaseSph=THREE.SphereGeometry,BaseCyl=THREE.CylinderGeometry,SR=LOW||MOB?22:30;
 class SmoothSphere extends BaseSph{constructor(r,ws,hs,a,b,c,d){ws=ws||8;hs=hs||6;if(ws>=10&&MIV.look.round){const k=Math.min(SR,Math.max(ws,Math.round(ws*1.5)))/ws;ws=Math.round(ws*k);hs=Math.max(hs,Math.round(hs*k))}super(r,ws,hs,a,b,c,d)}}
 class SmoothCyl extends BaseCyl{constructor(t,b,h,rs,hs,o,a,l){rs=rs||8;if(rs>=12&&MIV.look.round)rs=Math.min(Math.max(SR+2,rs),Math.max(rs,Math.round(rs*1.6)));super(t,b,h,rs,hs,o,a,l)}}
 THREE.SphereGeometry=SmoothSphere;if(THREE.SphereBufferGeometry===BaseSph)THREE.SphereBufferGeometry=SmoothSphere;
 THREE.CylinderGeometry=SmoothCyl;if(THREE.CylinderBufferGeometry===BaseCyl)THREE.CylinderBufferGeometry=SmoothCyl;
 /* -- shading: soft rim light on lit materials, and a light grade (a touch more saturation) in the tone map -- */
 const RIM='\n\tif(mivRim>0.0){float mivF=1.0-clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0);outgoingLight+=diffuseColor.rgb*pow(mivF,3.0)*0.32*mivRim+vec3(pow(mivF,5.0)*0.05*mivRim);}';
 ['standard','physical'].forEach(k=>{const L=THREE.ShaderLib[k];if(!L)return;const f=L.fragmentShader,m=f.match(/vec3 outgoingLight = [^;]+;/);if(m&&f.indexOf('mivRim')<0)L.fragmentShader='uniform float mivRim;\n'+f.replace(m[0],m[0]+RIM)});
 const rimU={value:1};THREE.ShaderLib.standard.uniforms.mivRim=rimU;if(THREE.ShaderLib.physical)THREE.ShaderLib.physical.uniforms.mivRim=rimU;
 const oc=THREE.Material.prototype.onBeforeCompile;
 /* uniforms are cloned per material from ShaderLib, so point every compiled program at the shared one */
 THREE.Material.prototype.onBeforeCompile=function(sh,r){if(sh.uniforms&&sh.uniforms.mivRim)sh.uniforms.mivRim=rimU;if(oc)oc.call(this,sh,r)};
 const TC=THREE.ShaderChunk.tonemapping_pars_fragment,TM='color *= t / m; }';
 if(MIV._tm&&TC.indexOf(TM)>=0)THREE.ShaderChunk.tonemapping_pars_fragment=TC.replace(TM,'color *= t / m; } float mivL = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) ); color = max( mix( vec3( mivL ), color, 1.1 ), 0.0 );');
 /* -- soft shadows from the strongest sun, fitted each frame to where the camera is looking -- */
 R.shadowMap.enabled=!LOW;R.shadowMap.type=THREE.PCFSoftShadowMap;
 let sun=null,own=null,scanN=0;const F=new THREE.Vector3(),D=new THREE.Vector3(),sp=new THREE.Vector3(),st=new THREE.Vector3(),fw=new THREE.Vector3(),SZ=MOB?1024:2048;
 function scan(){let best=null,bi=0,lit=false;S.traverse(o=>{if(o.isDirectionalLight&&o.visible){if(o.castShadow&&!o.userData.miv)lit=true;if(o.intensity>bi){bi=o.intensity;best=o}}});
  if(own===null)own=lit;   /* the game already set up its own shadows: leave them alone */
  if(own)return;sun=best;if(!sun)return;
  if(!sun.userData.miv){sun.userData.miv=1;sun.castShadow=true;sun.shadow.mapSize.set(SZ,SZ);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=3;if(!sun.target.parent)S.add(sun.target)}
  S.traverse(o=>{if(!o.isMesh||o.userData.mivS)return;o.userData.mivS=1;const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))return;
   o.receiveShadow=true;if(m.transparent&&m.opacity<.7)return;if(m.side===THREE.BackSide)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();
   const sc=Math.max(o.scale.x,o.scale.y,o.scale.z);if(g.boundingSphere&&g.boundingSphere.radius*sc>60)return;o.castShadow=true})}
 MIV._shadowScan=()=>{scanN=0;S.traverse(o=>{if(o.userData)o.userData.mivS=0})};
 /* -- graded sky: the flat background colour becomes a soft vertical gradient (horizon keeps the exact colour, so fog still matches) -- */
 const bgS=new THREE.Scene(),bgC=new THREE.OrthographicCamera(-1,1,1,-1,0,1),bgU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()}};
 bgS.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:bgU,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform vec3 top,hor;varying vec2 vU;void main(){float k=smoothstep(.42,1.,vU.y);vec3 c=mix(hor,top,k*k*(3.-2.*k));float v=distance(vU,vec2(.5,.45));c*=1.-.1*smoothstep(.45,.95,v);gl_FragColor=vec4(c,1.);}'})));
 const hsl={h:0,s:0,l:0};let bgSaved=null,skyOn=false;
 const prevPre=MIV._pre,prevPost=MIV._post;
 MIV._pre=function(){if(prevPre)prevPre();
  if(!LOW&&MIV.look.shadows&&scanN++%40===0)scan();
  if(sun&&!own&&MIV.look.shadows&&!LOW){C.getWorldDirection(fw);sp.copy(sun.position);st.copy(sun.target.position);D.copy(sp).sub(st);if(D.lengthSq()<1e-6)D.set(.5,1,.4);D.normalize();
   const cp=C.getWorldPosition(F).clone();let t=fw.y<-.05?(cp.y-(MIV.look.groundY||0))/-fw.y:18;t=Math.max(4,Math.min(70,t));F.copy(cp).addScaledVector(fw,t*.55);
   const sz=Math.max(6,Math.min(40,t*.62)),cam=sun.shadow.camera;if(cam.right!==sz){cam.left=-sz;cam.right=sz;cam.top=sz;cam.bottom=-sz;cam.near=.5;cam.far=sz*6;cam.updateProjectionMatrix()}
   sun.target.position.copy(F);sun.position.copy(F).addScaledVector(D,sz*2.5);sun.target.updateMatrixWorld();sun.userData.mivP=[sp.clone(),st.clone()]}
  skyOn=MIV.look.sky&&S.background&&S.background.isColor;
  if(skyOn){const b=S.background;b.getHSL(hsl);bgU.hor.value.copy(b);bgU.top.value.setHSL(hsl.h+(hsl.h>.45&&hsl.h<.75?.012:0),Math.min(1,hsl.s*1.12+.04),hsl.l*(hsl.l>.5?.78:.7));
   R.autoClear=false;R.setClearColor(b,1);R.clear();R.render(bgS,bgC);bgSaved=b;S.background=null}};
 MIV._post=function(){if(prevPost)prevPost();if(skyOn){S.background=bgSaved;R.autoClear=true;skyOn=false}
  if(sun&&sun.userData.mivP){sun.position.copy(sun.userData.mivP[0]);sun.target.position.copy(sun.userData.mivP[1]);sun.target.updateMatrixWorld();sun.userData.mivP=null}};
})();

/* ===== CK: shared cricket kit (stadium, cricketers, ball, stumps, scoreboard, camera) =====
   World convention: striker's stumps at z=0, bowler's stumps at z=-CK.PL, pitch runs along -z.
   A cricketer's local forward is +z; use p.face(angle) or p.lookAt(x,z) to turn them. */
const CK=(function(){
 const MOBQ=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)||(MIV._meta&&MIV._meta.q==='low');
 const PL=20.12,V3=THREE.Vector3,TAU=Math.PI*2;
 const ck={PL:PL,low:MOBQ,list:[],stumpsL:[],balls:[]};
 const lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>v<a?a:v>b?b:v;ck.lerp=lerp;ck.clamp=clamp;
 function sm(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.62,metalness:0},o||{}))}
 function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
 function speckle(x,w,h,n,cols,a){for(let i=0;i<n;i++){x.globalAlpha=Math.random()*(a||.18);x.fillStyle=cols[i%cols.length];const s=1+Math.random()*2.5;x.fillRect(Math.random()*w,Math.random()*h,s,s)}x.globalAlpha=1}
 const noShadow=m=>{m.userData.mivS=1;return m};

 /* ---------------- stadium ---------------- */
 ck.stadium=function(o){o=o||{};const R=o.R||38,cz=o.cz!=null?o.cz:-PL/2,night=!!o.night,g=new THREE.Group();S.add(g);ck.R=R;ck.cz=cz;ck.night=night;
  const sky=o.sky!=null?o.sky:(night?0x0f1a36:0x9fcbea);S.background=new THREE.Color(sky);S.fog=new THREE.Fog(sky,R*2.4,R*5.5);
  S.add(new THREE.HemisphereLight(night?0xc4d4ff:0xeef6ff,night?0x22301c:0x6f7d4c,night?.8:.82));
  const sun=new THREE.DirectionalLight(night?0xeef3ff:0xfff0d6,night?.95:1.15);sun.position.set(-16,32,14);S.add(sun);ck.sun=sun;
  /* outfield: mowing stripes, the square and the 30-yard circle painted into one texture */
  const FR=R+7,TS=MOBQ?768:1536;
  const gt=canvasTex(TS,TS,(x,w,h)=>{const s=w/(FR*2),cx=w/2,cy=h/2;const a=o.grass||'#4f9a3e',b=o.grass2||'#5aa847';
   const nb=Math.round(FR*2/3.4);for(let i=0;i<nb;i++){x.fillStyle=i%2?a:b;x.fillRect(i*w/nb,0,w/nb+1,h)}
   x.fillStyle='rgba(255,255,230,.06)';x.fillRect(cx-7*s,cy-15*s,14*s,30*s);
   speckle(x,w,h,MOBQ?9000:26000,['#2f6b28','#78c25e','#3f8a33'],.22);
   x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=Math.max(2,.12*s);x.setLineDash([.9*s,.9*s]);x.beginPath();x.arc(cx,cy,R*.6*s,0,TAU);x.stroke();x.setLineDash([]);
   const gr=x.createRadialGradient(cx,cy,R*s,cx,cy,FR*s);gr.addColorStop(0,'rgba(20,45,20,.0)');gr.addColorStop(.06,'rgba(20,45,20,.28)');gr.addColorStop(1,'rgba(20,45,20,.45)');x.fillStyle=gr;x.beginPath();x.arc(cx,cy,FR*s,0,TAU);x.fill()});
  const field=new THREE.Mesh(new THREE.CircleGeometry(FR,96),sm(0xffffff,{map:gt,roughness:.95}));field.rotation.x=-Math.PI/2;field.position.set(0,0,cz);g.add(field);
  /* apron outside the field so the stands never float */
  const apron=new THREE.Mesh(new THREE.RingGeometry(FR-.2,R+40,96,1),sm(night?0x2a3140:0x5d6673,{roughness:.9}));apron.rotation.x=-Math.PI/2;apron.position.set(0,-.02,cz);g.add(apron);
  /* pitch with creases, wear and footmarks */
  const PW=3.05,PLEN=PL+2.6;
  const pt=canvasTex(256,MOBQ?1024:2048,(x,w,h)=>{const s=h/PLEN,u=w/PW;x.fillStyle=o.pitch||'#d2b47a';x.fillRect(0,0,w,h);
   const ed=x.createLinearGradient(0,0,w,0);ed.addColorStop(0,'rgba(90,140,60,.55)');ed.addColorStop(.14,'rgba(90,140,60,0)');ed.addColorStop(.86,'rgba(90,140,60,0)');ed.addColorStop(1,'rgba(90,140,60,.55)');x.fillStyle=ed;x.fillRect(0,0,w,h);
   speckle(x,w,h,MOBQ?6000:16000,['#9c7a4a','#efd9a6','#b8935e'],.3);
   const wear=(zc,r,a)=>{const gr=x.createRadialGradient(w/2,zc,0,w/2,zc,r);gr.addColorStop(0,'rgba(120,88,48,'+a+')');gr.addColorStop(1,'rgba(120,88,48,0)');x.fillStyle=gr;x.fillRect(0,zc-r,w,r*2)};
   const zEnd=1.3*s,zEnd2=h-1.3*s;wear(zEnd+.4*s,1.4*s,.45);wear(zEnd2-.4*s,1.4*s,.45);wear(zEnd+5.5*s,2.6*s,.2);wear(zEnd2-5.5*s,2.6*s,.2);
   x.fillStyle='rgba(255,255,255,.93)';const L=(x0,y0,ww,hh)=>x.fillRect(x0,y0,ww,hh);const lw=Math.max(2,.05*s);
   [[zEnd,1],[zEnd2,-1]].forEach(([z,d])=>{L(0,z+d*1.22*s-lw/2,w,lw);L(w/2-1.32*u,z-lw/2,2.64*u,lw);[-1.32,1.32].forEach(q=>{const xx=w/2+q*u-lw/2;L(xx,Math.min(z-d*.6*s,z+d*1.22*s),lw,1.82*s)})})});
  const pitch=new THREE.Mesh(new THREE.PlaneGeometry(PW,PLEN),sm(0xffffff,{map:pt,roughness:.95}));pitch.rotation.x=-Math.PI/2;pitch.position.set(0,.012,-PL/2);g.add(pitch);ck.pitch=pitch;
  /* boundary rope and boards */
  const rope=new THREE.Mesh(new THREE.TorusGeometry(R,.09,8,160),sm(o.rope||0xfafafa,{roughness:.4}));rope.rotation.x=Math.PI/2;rope.position.set(0,.09,cz);g.add(rope);
  const bt=canvasTex(1024,64,(x,w,h)=>{const C=['#ff8a5c','#1d2433','#c6ff5c','#1d2433','#8aa4ff','#1d2433'];for(let i=0;i<12;i++){x.fillStyle=C[i%C.length];x.fillRect(i*w/12,0,w/12,h);x.fillStyle=i%2?'#ffffff':'#0c0d12';x.font='700 34px Geist,system-ui,sans-serif';x.textAlign='center';x.fillText(['MIV','PLAY','MIV','SIX','MIV','FOUR'][i%6],(i+.5)*w/12,h*.68)}});bt.wrapS=THREE.RepeatWrapping;bt.repeat.set(-6,1);
  const boards=new THREE.Mesh(new THREE.CylinderGeometry(R+2.2,R+2.2,.8,128,1,true),new THREE.MeshStandardMaterial({map:bt,side:THREE.BackSide,roughness:.5,emissive:0xffffff,emissiveMap:bt,emissiveIntensity:night?.55:.15}));boards.position.set(0,.4,cz);g.add(noShadow(boards));
  /* tiered stands with an instanced crowd */
  const tiers=o.tiers||3,stM=sm(night?0x2a3245:0x5d6880,{side:THREE.BackSide,roughness:.85});let r0=R+3.4,y0=.6;const crowdSlots=[];
  for(let i=0;i<tiers;i++){const r1=r0+5.2,h=3.4;const t=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,h,96,1,true),i%2?stM:sm(night?0x232a3b:0x505a70,{side:THREE.BackSide,roughness:.85}));t.position.set(0,y0+h/2,cz);g.add(noShadow(t));crowdSlots.push([r0,r1,y0,h]);
   const lip=new THREE.Mesh(new THREE.TorusGeometry(r0,.12,6,128),sm(0xdfe5ee));lip.rotation.x=Math.PI/2;lip.position.set(0,y0,cz);g.add(noShadow(lip));r0=r1+.6;y0+=h+.9}
  const CN=o.crowd!=null?o.crowd:(MOBQ?1200:3200),cg=new THREE.CylinderGeometry(.2,.24,.68,6,1),cm=new THREE.MeshStandardMaterial({roughness:.8});
  const crowd=new THREE.InstancedMesh(cg,cm,CN);noShadow(crowd);crowd.frustumCulled=false;const dm=new THREE.Object3D(),col=new THREE.Color(),seats=[];
  const pal=night?[0xff8a5c,0xc6ff5c,0x8aa4ff,0xffffff,0xffd166,0x5eead4,0xff6b9a,0x9aa6bd]:[0xff8a5c,0x2b6cff,0xf4f4f4,0xffd166,0x3ddc84,0xe84855,0x1d2433,0x8aa4ff,0xc6ff5c];
  for(let i=0;i<CN;i++){let a;do{a=Math.random()*TAU}while(Math.abs(Math.sin(a))>.988);const ti=Math.floor(Math.random()*tiers),[ra,rb,yy,hh]=crowdSlots[ti];const f=.12+Math.random()*.8,r=ra+(rb-ra)*f;
   const p=new V3(Math.cos(a)*r,yy+hh*f+.36,cz+Math.sin(a)*r);seats.push({p:p,ph:Math.random()*TAU,a:a});dm.position.copy(p);dm.rotation.y=-a-Math.PI/2;dm.updateMatrix();crowd.setMatrixAt(i,dm.matrix);crowd.setColorAt(i,col.set(pal[(Math.random()*pal.length)|0]))}
  g.add(crowd);ck.crowd={m:crowd,seats:seats,t:0,lvl:0};
  /* sight screens behind both ends */
  [cz-(R+2.6),cz+(R+2.6)].forEach(z=>{const s=new THREE.Mesh(new THREE.BoxGeometry(11,6,.5),sm(night?0x111111:0xf4f6f8,{roughness:.7}));s.position.set(0,3.2,z);g.add(noShadow(s))});
  /* floodlight towers */
  const tM=sm(0x5b6272,{metalness:.4,roughness:.5}),lampM=new THREE.MeshStandardMaterial({color:0xffffff,emissive:night?0xfff4d6:0x9a9a9a,emissiveIntensity:night?1.4:.4});
  [.62,2.52,3.76,5.66].forEach(a=>{const r=r0+4,x=Math.cos(a)*r,z=cz+Math.sin(a)*r,hh=y0+16;const m=new THREE.Mesh(new THREE.CylinderGeometry(.35,.7,hh,10),tM);m.position.set(x,hh/2,z);g.add(noShadow(m));
   const head=new THREE.Group();head.position.set(x,hh+1.4,z);head.lookAt(0,0,cz);for(let i=0;i<3;i++)for(let j=0;j<4;j++){const l=new THREE.Mesh(new THREE.BoxGeometry(1.1,.9,.3),lampM);l.position.set((j-1.5)*1.2,(i-1)*1,0);head.add(noShadow(l))}g.add(head)});
  /* big screen */
  const sa=o.screenA!=null?o.screenA:-2.2,sr=r0+1.5;const scv=document.createElement('canvas');scv.width=512;scv.height=256;const stx=new THREE.CanvasTexture(scv);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(12,6),new THREE.MeshBasicMaterial({map:stx}));scr.position.set(Math.cos(sa)*sr,y0+5,cz+Math.sin(sa)*sr);scr.lookAt(0,4,cz);g.add(noShadow(scr));
  const frame=new THREE.Mesh(new THREE.BoxGeometry(12.6,6.6,.4),sm(0x1a1d26));frame.position.copy(scr.position);frame.quaternion.copy(scr.quaternion);frame.translateZ(-.25);g.add(noShadow(frame));
  ck.screen=function(l1,l2,l3,accent){const x=scv.getContext('2d');x.fillStyle='#0c0d12';x.fillRect(0,0,512,256);x.fillStyle=accent||'#ff8a5c';x.fillRect(0,0,512,10);x.textAlign='center';x.fillStyle='#ffffff';x.font='800 92px Geist,system-ui,sans-serif';x.fillText(l1||'',256,128);x.font='600 34px Geist Mono,monospace';x.fillStyle='#c9d0dc';x.fillText(l2||'',256,182);x.fillStyle=accent||'#ff8a5c';x.font='700 30px Geist Mono,monospace';x.fillText(l3||'',256,228);stx.needsUpdate=true};ck.screen('MIV','CRICKET','');
  ck.stage=g;return g};

 /* ---------------- stumps ---------------- */
 ck.stumps=function(z,o){o=o||{};const g=new THREE.Group(),m=sm(o.col||0xf1dfb0,{roughness:.45}),parts=[];
  [-.115,0,.115].forEach(x=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.019,.017,.71,12),m);s.position.set(x,.355,0);g.add(s);parts.push({m:s,x:x,y:.355,kind:'s'})});
  [-.057,.057].forEach(x=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.11,8),m);b.rotation.z=Math.PI/2;b.position.set(x,.72,0);g.add(b);parts.push({m:b,x:x,y:.72,kind:'b'})});
  g.position.set(o.x||0,0,z);S.add(g);const st={g:g,parts:parts,down:false,t:0};
  st.knock=function(dir,pow){if(st.down)return;st.down=true;pow=pow||1;parts.forEach((p,i)=>{p.v=new V3((Math.random()-.5)*1.4+(dir?dir.x:0)*.6,p.kind==='b'?2.4+Math.random()*2:0,(dir?dir.z:-1)*(p.kind==='b'?1.6:.0)+(Math.random()-.5));p.v.multiplyScalar(pow);p.av=new V3((Math.random()-.5)*14,(Math.random()-.5)*8,(Math.random()-.5)*14);if(p.kind==='s'){p.tip=(Math.abs(p.x-(dir?dir.x*.1:0))<.08?1:.55)*pow;p.ta=0}})};
  st.reset=function(){st.down=false;parts.forEach(p=>{p.v=null;p.m.position.set(p.x,p.y,0);p.m.rotation.set(0,0,p.kind==='b'?Math.PI/2:0)})};
  st.tick=function(dt){if(!st.down)return;parts.forEach(p=>{if(!p.v)return;if(p.kind==='b'){p.v.y-=9.8*dt;p.m.position.addScaledVector(p.v,dt);p.m.rotation.x+=p.av.x*dt;p.m.rotation.y+=p.av.y*dt;if(p.m.position.y<.012){p.m.position.y=.012;p.v.multiplyScalar(.35);p.v.y=Math.abs(p.v.y)*.3;p.av.multiplyScalar(.5)}}
   else{p.ta=Math.min(p.ta+dt*4*p.tip,p.tip*1.15);p.m.rotation.x=-p.ta*(p.v.z<0?-1:1)*.9;p.m.rotation.z=p.v.x*p.ta*.3;p.m.position.y=p.y*Math.cos(p.ta*.9)}})};
  st.led=function(on){m.emissive.set(on?0xff3b2f:0);m.emissiveIntensity=on?1.2:0};
  ck.stumpsL.push(st);return st};

 /* ---------------- cricketers ---------------- */
 const A=.29,B=.27;/* upper arm and forearm lengths */
 function limb(r1,r2,len,mt){const g=new THREE.Group();const geo=new THREE.CylinderGeometry(r1,r2,len,12);geo.translate(0,-len/2,0);const m=new THREE.Mesh(geo,mt);g.add(m);const j=new THREE.Mesh(new THREE.SphereGeometry(r1*1.02,12,10),mt);g.add(j);return g}
 const BASE={hy:0,lean:.05,tw:0,tl:0,hd:0,hp:0,lLf:0,lRf:0,lLa:.06,lRa:.06,kL:.05,kR:.05,aLf:0,aRf:0,aLa:.12,aRa:.12,eL:.15,eR:.15,rx:0,rz:0,ox:0,oz:0};
 ck.POSES={
  idle:{},
  stance:{lean:.32,hy:-.06,kL:.28,kR:.3,lLf:.18,lRf:.16,lLa:.2,lRa:.06,hd:1.15,hp:-.1,tw:.12,bat:[.04,-.3,.24, 0,0,-.22]},
  ready:{lean:.38,hy:-.08,kL:.32,kR:.36,lLf:.22,lRf:.2,lLa:.2,hd:1.2,hp:-.12,tw:.14,bat:[-.02,-.18,.2, 0,0,-.9]},
  backlift:{lean:.3,hy:-.05,kL:.25,kR:.32,lLf:.15,lRf:.16,lLa:.2,hd:1.2,hp:-.1,tw:-.32,bat:[-.12,.16,.12, 0,.2,-2.45]},
  drive:{lean:.5,hy:-.16,kL:.75,kR:.2,lLf:.65,lRf:-.15,lLa:.62,lRa:.0,ox:.38,hd:1.05,hp:-.32,tw:.2,bat:[.16,-.28,.3, 0,0,.3]},
  driveF:{lean:.3,hy:-.12,kL:.55,kR:.2,lLf:.5,lRf:-.2,lLa:.6,ox:.38,hd:.7,hp:-.05,tw:.75,bat:[.2,.28,.06, 0,-.3,3.1]},
  defend:{lean:.55,hy:-.14,kL:.7,kR:.2,lLf:.6,lRf:-.12,lLa:.58,ox:.34,hd:1.15,hp:-.35,tw:.18,bat:[.2,-.12,.3, 0,0,-.35]},
  backD:{lean:.3,hy:-.04,kL:.2,kR:.25,lLf:.1,lRf:.1,lLa:.2,ox:-.16,hd:1.2,hp:-.2,tw:.1,bat:[.08,-.02,.26, 0,0,-.2]},
  pull:{lean:.15,hy:-.08,kL:.3,kR:.35,lLf:.1,lRf:.12,lLa:.3,ox:-.12,hd:1.2,hp:.05,tw:.2,bat:[.05,.1,.36, -1.57,.25,0]},
  pullF:{lean:.1,hy:-.06,kL:.25,kR:.32,lLa:.35,ox:-.1,hd:.4,hp:0,tw:-.95,bat:[-.18,.25,.15, -1.4,-2.2,0]},
  cut:{lean:.42,hy:-.1,kL:.3,kR:.45,lLf:.12,lRf:.25,lRa:.3,oz:.25,hd:1.0,hp:-.25,tw:-.15,bat:[.0,-.05,.42, -1.3,-.55,0]},
  cutF:{lean:.42,hy:-.1,kL:.3,kR:.45,lRf:.25,lRa:.3,oz:.25,hd:.5,hp:-.2,tw:-.55,bat:[-.12,.05,.3, -1.1,-1.6,0]},
  sweep:{lean:.7,hy:-.42,kL:1.1,kR:1.6,lLf:.9,lRf:-.1,lLa:.6,ox:.3,hd:1.1,hp:-.4,tw:.25,bat:[.08,-.08,.4, -1.4,.4,0]},
  sweepF:{lean:.65,hy:-.42,kL:1.1,kR:1.6,lLf:.9,lRf:-.1,lLa:.6,ox:.3,hd:.6,hp:-.3,tw:-.6,bat:[-.1,.05,.3, -1.3,-1.8,0]},
  loft:{lean:.35,hy:-.12,kL:.55,kR:.2,lLf:.5,lRf:-.2,lLa:.6,ox:.38,hd:.8,hp:.15,tw:.55,bat:[.15,.4,.05, 0,-.4,3.4]},
  leave:{lean:.25,hy:-.06,kL:.3,kR:.25,lLf:.3,lLa:.45,ox:.2,hd:1.1,hp:-.15,tw:-.1,bat:[-.08,.42,.05, 0,.1,-2.9]},
  keep:{lean:.6,hy:-.5,kL:1.7,kR:1.7,lLf:1.1,lRf:1.1,lLa:.45,lRa:.45,hd:0,hp:-.2,hands:[[.08,-.52,.42],[-.08,-.52,.42]]},
  crouch:{lean:.55,hy:-.22,kL:.8,kR:.8,lLf:.6,lRf:.6,lLa:.35,lRa:.35,hp:-.2,hands:[[.14,-.42,.32],[-.14,-.42,.32]]},
  catch:{lean:.2,hy:-.05,kL:.25,kR:.25,lLf:.2,lRf:.2,lLa:.2,lRa:.2,hp:.1,hands:[[.1,.25,.45],[-.1,.25,.45]]},
  bowlLoad:{lean:-.25,hy:.12,lLf:1.1,kL:1.2,lRf:-.15,kR:.3,tw:-.9,tl:-.1,aLf:2.6,aLa:.2,eL:.1,aRf:-.6,aRa:.15,eR:.1,hd:.9,hp:.05},
  bowlRel:{lean:.25,hy:.02,lLf:.35,kL:.15,lRf:-.55,kR:.5,tw:.2,tl:.25,aLf:-.4,aLa:.35,eL:.4,aRf:3.1,aRa:-.05,eR:0,hd:0},
  bowlFol:{lean:.75,hy:-.16,lLf:.6,kL:.45,lRf:-.35,kR:.7,tw:.75,tl:.1,aLf:-.6,aLa:.3,eL:.6,aRf:5.7,aRa:-.25,eR:.3,hd:-.2,hp:-.2},
  throwLoad:{lean:-.1,tw:-1.1,lLf:.4,kL:.3,lRf:-.2,aLf:1.4,aLa:.1,aRf:-1.9,aRa:.5,eR:1.4,hd:1.1},
  throwRel:{lean:.45,tw:.6,lLf:.5,kL:.4,lRf:-.5,kR:.6,aLf:-.4,aLa:.3,aRf:1.4,aRa:.1,eR:.2,hd:.1,hp:-.1},
  celebrate:{lean:-.1,hy:.05,aLf:2.9,aRf:2.9,aLa:.35,aRa:.35,eL:.2,eR:.2,hp:.25},
  appeal:{lean:-.15,hy:.04,aLf:2.6,aRf:2.2,aLa:.5,aRa:.6,eL:.3,eR:.6,hp:.3,lLf:.3,kL:.4},
  dejected:{lean:.35,hp:-.5,aLf:.1,aRf:.1,aLa:.05,aRa:.05,eL:.25,eR:.25},
  hands:{lean:.2,hy:-.04,kL:.3,kR:.3,lLf:.2,lRf:.2,hp:-.1,hands:[[.2,-.32,.22],[-.2,-.32,.22]]},
  out:{aRf:3.05,aRa:-.05,eR:0,hp:.05},
  sigFour:{aRf:1.5,aRa:-.1,eR:0,aLf:.05},sigSix:{aLf:3.0,aRf:3.0,aLa:.25,aRa:.25,eL:0,eR:0},sigWide:{aLa:1.5,aRa:1.5,aLf:0,aRf:0,eL:0,eR:0},sigNo:{aLa:1.45,aLf:.1,eL:0}
 };
 const EU=new THREE.Euler(),QA=new THREE.Quaternion(),M4=new THREE.Matrix4(),vx=new V3(),vy=new V3(),vz=new V3(),tmp=new V3(),tmp2=new V3();
 function aimArm(arm,sh,tgt,side){/* two-bone IK in torso space, elbow kept down and out */
  tmp.copy(tgt).sub(sh);let d=tmp.length();const dm=A+B-.005;d=clamp(d,.12,dm);tmp.normalize();
  vy.copy(tmp).negate();vz.set(side*.5,-.6,-.35).normalize();vx.crossVectors(vz,vy).normalize();if(vx.lengthSq()<.01)vx.set(1,0,0);vz.crossVectors(vx,vy).normalize();
  M4.makeBasis(vx,vy,vz);arm.quaternion.setFromRotationMatrix(M4);
  const off=Math.acos(clamp((A*A+d*d-B*B)/(2*A*d),-1,1)),el=Math.PI-Math.acos(clamp((A*A+B*B-d*d)/(2*A*B),-1,1));
  QA.setFromAxisAngle(vx.set(1,0,0),off);arm.quaternion.multiply(QA);arm.userData.el.rotation.set(-el,0,0)}
 ck.player=function(o){o=o||{};const kit=o.kit!=null?o.kit:0xf3f4f6,trim=o.trim!=null?o.trim:0x1e3a8a,skin=o.skin!=null?o.skin:[0xc98b5e,0x8d5a3b,0xe0ac80,0x6b4428,0xb5784f][(Math.random()*5)|0];
  const shirt=sm(kit,{roughness:.7}),pants=sm(o.pants!=null?o.pants:kit,{roughness:.72}),skinM=sm(skin,{roughness:.55}),trimM=sm(trim,{roughness:.5}),white=sm(0xf7f7f5,{roughness:.55}),shoeM=sm(o.shoe!=null?o.shoe:0xf2f2f2,{roughness:.5});
  const root=new THREE.Group(),body=new THREE.Group(),hips=new THREE.Group();root.add(body);body.add(hips);hips.position.y=.96;
  const pelvis=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),pants);pelvis.scale.set(1.05,.7,.8);hips.add(pelvis);
  const torso=new THREE.Group();hips.add(torso);
  const chestG=new THREE.LatheGeometry([[0,0],[.15,0],[.165,.12],[.19,.3],[.205,.42],[.17,.5],[.07,.54],[0,.55]].map(p=>new THREE.Vector2(p[0],p[1])),20);const chest=new THREE.Mesh(chestG,shirt);chest.scale.set(1.08,1,.74);torso.add(chest);
  const collar=new THREE.Mesh(new THREE.TorusGeometry(.068,.018,8,18),trimM);collar.rotation.x=Math.PI/2;collar.position.y=.54;torso.add(collar);
  const stripe=new THREE.Mesh(new THREE.CylinderGeometry(.208,.2,.05,20,1,true),trimM);stripe.scale.set(1.08,1,.74);stripe.position.y=.4;torso.add(stripe);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.055,.062,.1,10),skinM);neck.position.y=.58;torso.add(neck);
  const head=new THREE.Group();head.position.y=.68;torso.add(head);const skull=new THREE.Mesh(new THREE.SphereGeometry(.112,20,16),skinM);skull.scale.set(.92,1.04,1);head.add(skull);
  const em=new THREE.MeshBasicMaterial({color:0x1a1410});[-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),em);e.position.set(s*.038,.015,.098);head.add(e)});
  const nose=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),skinM);nose.position.set(0,-.01,.11);head.add(nose);
  if(o.helmet){const hm=sm(o.helmetCol!=null?o.helmetCol:0x14213d,{roughness:.35,metalness:.1});const shell=new THREE.Mesh(new THREE.SphereGeometry(.132,20,14,0,TAU,0,Math.PI*.56),hm);shell.position.y=.02;head.add(shell);
   const peak=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.012,20,1,false,-1.1,2.2),hm);peak.position.set(0,.03,.03);head.add(peak);
   const gm=sm(0x9aa3b2,{metalness:.7,roughness:.3});for(let i=0;i<3;i++){const bar=new THREE.Mesh(new THREE.TorusGeometry(.12,.006,6,16,Math.PI*.7),gm);bar.rotation.set(Math.PI/2,0,Math.PI*.15);bar.position.set(0,-.02-i*.035,.0);head.add(bar)}
   const fl=new THREE.Mesh(new THREE.BoxGeometry(.02,.1,.006),gm);fl.position.set(0,-.06,.13);head.add(fl)}
  else if(o.hat){const hm=sm(o.hatCol||0xf4efe2,{roughness:.8});const top=new THREE.Mesh(new THREE.CylinderGeometry(.1,.12,.1,16),hm);top.position.y=.1;head.add(top);const brim=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.012,24),hm);brim.position.y=.06;head.add(brim)}
  else if(o.cap!==false){const cm=sm(o.capCol!=null?o.capCol:trim,{roughness:.6});const cap=new THREE.Mesh(new THREE.SphereGeometry(.118,18,10,0,TAU,0,Math.PI*.48),cm);cap.position.y=.02;head.add(cap);const bill=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.012,16,1,false,-1.2,2.4),cm);bill.scale.z=1.5;bill.position.set(0,.03,.06);head.add(bill)}
  else{const hair=new THREE.Mesh(new THREE.SphereGeometry(.116,18,10,0,TAU,0,Math.PI*.5),sm(0x1d1510,{roughness:.9}));hair.position.y=.015;hair.rotation.x=-.2;head.add(hair)}
  if(o.coat){const coat=new THREE.Mesh(new THREE.LatheGeometry([[0,-.42],[.2,-.42],[.2,-.1],[.19,.2],[.2,.42],[.15,.5],[0,.52]].map(p=>new THREE.Vector2(p[0],p[1])),20),sm(0xf6f6f2,{roughness:.8}));coat.scale.set(1.12,1,.8);torso.add(coat)}
  const arms=[],legs=[];
  [1,-1].forEach(s=>{const sh=new THREE.Group();sh.position.set(s*.205,.47,0);torso.add(sh);const up=limb(.058,.05,A,shirt);sh.add(up);
   const el=new THREE.Group();el.position.y=-A;up.add(el);const fo=limb(.046,.04,B,skinM);el.add(fo);
   const hand=new THREE.Group();hand.position.y=-B;el.add(hand);
   if(o.gloves||o.keeper){const gl=new THREE.Mesh(new THREE.BoxGeometry(o.keeper?.13:.085,o.keeper?.15:.11,o.keeper?.08:.075),o.keeper?sm(o.gloveCol||0xf2f2ee):white);gl.position.y=-.04;hand.add(gl)}
   else{const hm=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),skinM);hm.scale.set(.85,1.1,.7);hm.position.y=-.035;hand.add(hm)}
   sh.userData.el=el;arms.push({sh:sh,up:up,el:el,hand:hand,s:s});
   const hp=new THREE.Group();hp.position.set(s*.095,-.02,0);hips.add(hp);const th=limb(.085,.066,.44,pants);hp.add(th);const kn=new THREE.Group();kn.position.y=-.44;th.add(kn);
   const sn=limb(.063,.048,.44,pants);kn.add(sn);const shoe=new THREE.Mesh(new THREE.BoxGeometry(.1,.075,.25),shoeM);shoe.position.set(0,-.465,.05);sn.add(shoe);
   if(o.pads||o.keeper){const pad=new THREE.Mesh(new THREE.BoxGeometry(.15,.56,.1),white);pad.position.set(0,-.24,.06);sn.add(pad);const kr=new THREE.Mesh(new THREE.BoxGeometry(.15,.16,.1),white);kr.position.set(0,.06,.07);sn.add(kr)}
   legs.push({hp:hp,kn:kn,s:s})});
  let bat=null;if(o.bat){bat=new THREE.Group();const hand=new THREE.Mesh(new THREE.CylinderGeometry(.017,.017,.3,10),sm(o.gripCol||0x111827,{roughness:.9}));hand.position.y=-.01;bat.add(hand);
   const blade=new THREE.Mesh(new THREE.BoxGeometry(.108,.56,.045),sm(0xe8cf99,{roughness:.55}));blade.position.y=-.44;bat.add(blade);const spine=new THREE.Mesh(new THREE.BoxGeometry(.05,.48,.03),sm(0xdcc08a));spine.position.set(0,-.42,-.03);bat.add(spine);
   const st=new THREE.Mesh(new THREE.BoxGeometry(.11,.12,.047),sm(o.batSticker||0xff8a5c));st.position.y=-.3;st.position.z=.001;bat.add(st);torso.add(bat)}
  root.position.set(o.x||0,0,o.z||0);S.add(root);
  const p={g:root,root:root,body:body,hips:hips,torso:torso,head:head,arms:arms,legs:legs,bat:bat,o:o,cur:Object.assign({},BASE),tgt:Object.assign({},BASE),k:10,run:0,ph:Math.random()*6,batCur:[0,-.3,.2,0,0,0],batTgt:null,handsTgt:null,handsCur:null,fk:{},alive:true,dive:0,diveS:1};
  p.pose=function(name,k){const P=typeof name==='string'?ck.POSES[name]||{}:name;p.tgt=Object.assign({},BASE,P);p.k=k||10;p.batTgt=P.bat?P.bat.slice():(p.bat?p.batTgt:null);p.handsTgt=P.hands?P.hands.map(h=>h.slice()):null;p.poseName=typeof name==='string'?name:'custom';return p};
  p.snap=function(){Object.assign(p.cur,p.tgt);if(p.batTgt)p.batCur=p.batTgt.slice();if(p.handsTgt)p.handsCur=p.handsTgt.map(h=>h.slice());return p};
  p.face=function(a){root.rotation.y=a;return p};p.lookAt=function(x,z){root.rotation.y=Math.atan2(x-root.position.x,z-root.position.z);return p};
  p.handsTo=function(local){p.handsTgt=[[local[0]+.09,local[1],local[2]],[local[0]-.09,local[1],local[2]]];p.handsK=true};
  p.worldHand=function(i,out){return arms[i||0].hand.getWorldPosition(out||new V3())};
  p.batTip=function(out){out=out||new V3();if(!bat)return root.getWorldPosition(out);return out.set(0,-.62,0).applyMatrix4(bat.matrixWorld)};
  p.pose(o.pose||(o.bat?'stance':o.keeper?'keep':'idle')).snap();
  p.tick=function(dt){if(o.auto&&dt>0){const q=root.position;if(p._lp){const dx=q.x-p._lp.x,dz=q.z-p._lp.z,v=Math.hypot(dx,dz)/dt/root.scale.x;p.run+=(Math.min(1.3,v/4.5)-p.run)*Math.min(1,dt*8);if(o.autoFace&&v>.4)root.rotation.y=Math.atan2(dx,dz)}else p._lp=new V3();p._lp.copy(q)}const c=p.cur,t=p.tgt,k=Math.min(1,dt*p.k);for(const key in t)c[key]+=(t[key]-c[key])*k;
   if(p.batTgt&&bat){for(let i=0;i<6;i++)p.batCur[i]+=(p.batTgt[i]-p.batCur[i])*k}
   if(p.handsTgt){if(!p.handsCur)p.handsCur=p.handsTgt.map(h=>h.slice());for(let j=0;j<2;j++)for(let i=0;i<3;i++)p.handsCur[j][i]+=(p.handsTgt[j][i]-p.handsCur[j][i])*k}else p.handsCur=null;
   p.ph+=dt*(4+p.run*7);const r=clamp(p.run,0,1.4),sw=Math.sin(p.ph)*r,bob=Math.abs(Math.cos(p.ph))*r;
   body.position.y=c.hy+bob*.05;body.position.x=c.ox;body.position.z=c.oz;hips.rotation.y=c.tw*.35;
   torso.rotation.set(c.lean+r*.18,c.tw*.65,c.tl,'YXZ');head.rotation.set(c.hp,c.hd-c.tw*.65,0,'YXZ');
   legs.forEach((L,i)=>{const s=L.s,f=(s>0?c.lLf:c.lRf)+sw*.75*s,a=(s>0?c.lLa:c.lRa),kb=(s>0?c.kL:c.kR)+Math.max(0,-sw*s)*1.1*r+r*.15;L.hp.rotation.set(-f,0,s*a);L.kn.rotation.x=kb});
   body.rotation.set(c.rx,0,c.rz+p.dive*p.diveS*1.3);if(p.dive)body.position.y+=-p.dive*.55;
   if(bat){const b=p.batCur;bat.position.set(b[0],b[1]+.47,b[2]);bat.rotation.set(b[3],b[4],b[5],'YXZ');bat.updateMatrix()}
   arms.forEach((ar,i)=>{const s=ar.s;
    if(bat){tmp2.set(0,i===0?.07:-.06,0).applyQuaternion(bat.quaternion).add(bat.position);aimArm(ar.sh,ar.sh.position,tmp2,s);return}
    if(p.handsCur){tmp2.fromArray(p.handsCur[i]);tmp2.y+=.47;aimArm(ar.sh,ar.sh.position,tmp2,s);return}
    const f=(s>0?c.aLf:c.aRf)-sw*.65*s,a=(s>0?c.aLa:c.aRa),e=(s>0?c.eL:c.eR)+r*.6;EU.set(-f,0,s*a,'ZXY');ar.sh.quaternion.setFromEuler(EU);ar.el.rotation.set(-e,0,0)})};
  ck.list.push(p);return p};
 ck.umpire=function(x,z){const u=ck.player({kit:0xf4f4ef,pants:0x1b1f2a,trim:0x1b1f2a,hat:true,coat:true,shoe:0x15171c,x:x,z:z,cap:false});u.pose('hands');u.signal=function(n,ms){u.pose(n,8);clearTimeout(u._t);u._t=setTimeout(()=>u.pose('hands',5),ms||1600)};return u};

 /* ---------------- ball, trail and shadow ---------------- */
 const shTex=canvasTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
 ck.ball=function(o){o=o||{};const r=o.r||.072,g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),sm(o.col!=null?o.col:0xc8102e,{roughness:.28,metalness:.05,emissive:o.col!=null?o.col:0xc8102e,emissiveIntensity:.18}));g.add(m);
  const seam=new THREE.Mesh(new THREE.TorusGeometry(r*1.005,r*.07,6,24),sm(0xfff6e0,{roughness:.4}));g.add(seam);S.add(g);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;S.add(noShadow(sh));
  const TN=o.trail===false?0:14,tr=[],hist=[];const tm=new THREE.MeshBasicMaterial({color:o.trailCol||0xffffff,transparent:true,opacity:.35,depthWrite:false});
  for(let i=0;i<TN;i++){const t=new THREE.Mesh(new THREE.SphereGeometry(r*.9,10,8),tm.clone());t.visible=false;S.add(noShadow(t));tr.push(t)}
  const b={g:g,m:m,r:r,v:new V3(),spin:new V3(),live:false,trail:true,sh:sh,pos:g.position,ground:0};
  b.set=function(x,y,z){g.position.set(x,y,z);hist.length=0;return b};
  b.show=function(v){g.visible=v;sh.visible=v;if(!v)tr.forEach(t=>t.visible=false);return b};
  b.tick=function(dt){sh.position.set(g.position.x,b.ground+.015,g.position.z);const hgt=Math.max(0,g.position.y-b.ground);const s=r*4.2*(1+hgt*.25);sh.scale.set(s,s,s);sh.material.opacity=clamp(1-hgt*.08,.25,1);
   if(b.live){m.rotation.x+=dt*b.v.length()*2;seam.rotation.copy(m.rotation)}
   if(TN){if(b.trail&&g.visible&&b.live){hist.unshift(g.position.clone());if(hist.length>TN)hist.pop()}else if(hist.length)hist.pop();
    for(let i=0;i<TN;i++){const t=tr[i];if(i<hist.length&&i>0){t.visible=true;t.position.copy(hist[i]);const f=1-i/TN;t.scale.setScalar(f);t.material.opacity=.3*f}else t.visible=false}}};
  /* integrate: gravity, light drag, bounce off the ground; returns 'bounce' on a landing */
  b.fly=function(dt,o2){o2=o2||{};let ev=null;const n=3;for(let i=0;i<n;i++){const h=dt/n;b.v.y-=(o2.g||9.8)*h;b.v.multiplyScalar(1-(o2.drag||.02)*h);g.position.addScaledVector(b.v,h);
    if(g.position.y<b.ground+r){g.position.y=b.ground+r;if(b.v.y<-1.2){b.v.y=-b.v.y*(o2.e||.42);b.v.x*=(o2.f||.86);b.v.z*=(o2.f||.86);ev=ev||'bounce'}else{b.v.y=0;const fr=Math.max(0,1-(o2.roll||1.1)*h);b.v.x*=fr;b.v.z*=fr}}}return ev};
  ck.balls.push(b);return b};

 /* ---------------- deliveries: swing before the bounce, seam/spin after it ---------------- */
 /* o: {rx,ry,rz release; bx,bz bounce spot; speed m/s; swing lateral accel; turn lateral m/s after bounce; e bounce} */
 ck.delivery=function(o){const g=9.8,r=.07,rx=o.rx!=null?o.rx:.45,ry=o.ry||2.15,rz=o.rz!=null?o.rz:-PL+1.25,vz=o.speed||30,sw=o.swing||0,e=o.e||.55;
  const full=o.bz>-.25;const bz=full?.6:o.bz,tb=(bz-rz)/vz;const vx=((o.bx||0)-rx-.5*sw*tb*tb)/tb,vy=(r-ry+.5*g*tb*tb)/tb;
  const vyIn=vy-g*tb,vz2=vz*(o.slow||.9),vx2=vx+sw*tb*.6+(o.turn||0),vy2=-vyIn*e;
  const d={o:o,tb:full?99:tb,speed:vz,full:full,bx:o.bx||0,bz:o.bz,
   pos(t,out){out=out||new V3();if(t<=tb||full){out.set(rx+vx*t+.5*sw*t*t,ry+vy*t-.5*g*t*t,rz+vz*t);if(full&&out.y<r)out.y=r;return out}
    const u=t-tb;let y=r+vy2*u-.5*g*u*u;if(y<r)y=r;return out.set((o.bx||0)+vx2*u,y,bz+vz2*u)},
   tAt(z){return full||z<=bz?(z-rz)/vz:tb+(z-bz)/vz2}};
  const ta=d.tAt(0),pa=d.pos(ta);d.tArrive=ta;d.at=pa;d.hits=Math.abs(pa.x)<.14&&pa.y<.76;
  /* where the batter would have expected it to go judging only by the flight before the bounce */
  d.readX=full?pa.x:(o.bx||0)+(vx+sw*tb)*(ta-tb);d.dev=pa.x-d.readX;d.height=pa.y;
  d.lengthName=full?'full toss':bz>-2.2?'yorker':bz>-4.5?'full':bz>-7.2?'good length':bz>-9.5?'short of a length':'short';
  d.lineName=pa.x>.55?'wide outside off':pa.x>.2?'outside off':pa.x>-.2?'on the stumps':pa.x>-.55?'on the pads':'down leg';
  return d};

 /* ---------------- fielding: where the hit ball goes and who gets to it ---------------- */
 /* polar spot around the striker: a=0 straight down the ground, 90 square on the off side (+x), 180 the keeper, 270 square leg */
 ck.spot=function(a,d){const r=a*Math.PI/180;let x=Math.sin(r)*d,z=-Math.cos(r)*d;const R=(ck.R||38)-2.5,cz=ck.cz!=null?ck.cz:-PL/2,dz=z-cz,L=Math.hypot(x,dz);if(L>R){x*=R/L;z=cz+dz*R/L}return[x,z]};
 const FIELDS={
  attack:[[160,9],[150,9.5],[125,11],[95,17],[55,21],[20,23],[340,23],[290,19],[210,26]],
  balanced:[[155,9.5],[100,18],[62,22],[22,24],[338,24],[292,21],[255,19],[210,30],[140,30]],
  defensive:[[100,32],[62,40],[22,44],[338,44],[300,40],[262,34],[210,34],[140,34],[180,12]],
  death:[[95,30],[65,40],[20,45],[340,45],[305,40],[265,30],[200,32],[150,32],[45,20]],
  spin:[[165,3],[110,12],[70,20],[25,24],[335,24],[295,18],[250,14],[200,26],[300,40]],
  slips:[[162,9],[154,9.6],[146,10.4],[125,11],[90,16],[30,22],[330,22],[270,17],[205,24]]};
 ck.FIELDS=FIELDS;ck.fieldSpots=n=>(FIELDS[n]||FIELDS.balanced).map(q=>ck.spot(q[0],q[1]));
 /* simulate a struck ball against the fielders; returns the outcome and a sampled path for playback */
 ck.simHit=function(p0,v0,fielders,o){o=o||{};const R=ck.R||38,cz=ck.cz!=null?ck.cz:-PL/2,dt=1/60,p=p0.clone(),v=v0.clone(),path=[p.clone()];let bounced=false,res=null,t=0;
  const react=o.react||.32,spd=o.run||6.6;
  for(let i=0;i<600&&!res;i++){t+=dt;v.y-=9.8*dt;v.multiplyScalar(1-.03*dt);p.addScaledVector(v,dt);
   if(p.y<.07){p.y=.07;if(v.y<-1.5){v.y=-v.y*.38;v.x*=.72;v.z*=.72;bounced=true}else{v.y=0;bounced=true;const f=Math.max(0,1-1.0*dt);v.x*=f;v.z*=f}}
   path.push(p.clone());
   if(Math.hypot(p.x,p.z-cz)>R){res={type:bounced?'four':'six',runs:bounced?4:6,t:t,p:p.clone()};break}
   if(Math.hypot(v.x,v.z)<.6&&p.y<.1){res={type:'stop',t:t,p:p.clone()};}
   for(let k=0;k<fielders.length&&!res;k++){const f=fielders[k];if(f.skip)continue;const d=Math.hypot(p.x-f.x,p.z-f.z),reach=(f.reach||1.1)+(t>react?Math.max(0,t-react)*(f.speed||spd):0);
    if(d<=reach){if(!bounced&&p.y>.15&&p.y<2.6&&t>.25){const margin=reach-d,diff=clamp(1-margin/1.2,0,1);res={type:'catch',fi:k,t:t,p:p.clone(),diff:diff,dive:d>(f.reach||1.1)+Math.max(0,t-react)*(f.speed||spd)*.82}}
     else if(p.y<1.1&&(bounced||p.y<.6)){res={type:'field',fi:k,t:t,p:p.clone()}}}}}
  if(!res)res={type:'stop',t:t,p:p.clone()};
  if(res.type==='stop'){let bi=-1,bd=1e9;fielders.forEach((f,k)=>{if(f.skip)return;const d=Math.hypot(res.p.x-f.x,res.p.z-f.z);if(d<bd){bd=d;bi=k}});res.fi=bi;res.t=Math.max(res.t,react+bd/spd);res.type='field'}
  if(res.type==='field'){const f=fielders[res.fi],thr=Math.hypot(res.p.x,res.p.z+(o.endZ||0))/24+.55;const total=res.t+thr;res.runs=Math.max(0,Math.min(3,Math.floor((total-.7)/(o.runT||3.1))));res.close=((total-.7)/(o.runT||3.1))%1}
  res.path=path;res.dt=dt;return res};

 /* ---------------- bat on ball: shared by batting games and the computer batter ----------------
    err = swing timing error in seconds (+ late), aim degrees (0 straight, + off side), loft bool, win timing window */
 ck.strike=function(del,o){const short=!del.full&&del.bz<-7.2,zc=short?-.35:-.95,tb=del.tAt(zc);
  const natural=del.at.x>.25?55:del.at.x<-.2?-55:0,against=Math.min(1,Math.abs(o.aim-natural)/120),hard=(del.height>1.35?.25:0)+(Math.abs(del.at.x)>.85?.2:0)+Math.min(.3,Math.abs(del.dev)*.35);
  const win=(o.win||.135)*(1-.35*against)*(1-hard),err=o.err,q=Math.max(0,1-Math.abs(err)/win);
  if(Math.abs(err)>win*1.45)return{miss:true,q:0,tb:tb};
  const bp=del.pos(tb,new V3()),p0=new V3(bp.x,Math.max(.25,bp.y),bp.z);let ang,spd,elev,kind;
  if(q<.18){kind=err>0?'outside edge':'top edge';ang=err>0?140+Math.random()*25:o.aim+(Math.random()-.5)*40;spd=err>0?20+Math.random()*6:15+Math.random()*5;elev=err>0?.05+Math.random()*.12:.7+Math.random()*.25}
  else{kind=q>.82?'middled':q>.55?'well timed':'mistimed';ang=o.aim+err*260;spd=(o.loft?22:17)+q*(o.loft?15:16)+(del.speed-28)*.2;elev=o.loft?.42+q*.18:.05+Math.random()*.1+(q<.4?.25:0)}
  if(o.defend){kind='defended';spd=3+Math.random()*4;elev=.05;ang=o.aim+(Math.random()-.5)*50;if(q<.18){kind='edge';ang=150+Math.random()*15;spd=16;elev=.08}}
  const a=ang*Math.PI/180,v=new V3(Math.sin(a)*Math.cos(elev),Math.sin(elev),-Math.cos(a)*Math.cos(elev)).multiplyScalar(spd);return{p0:p0,v:v,q:q,kind:kind,tb:tb,ang:ang}};
 /* computer batter: reads the flight before the bounce, gets better at balls it has seen lately */
 ck.aiBat=function(del,o){o=o||{};const skill=o.skill||.6,seen=o.seen||0,short=!del.full&&del.bz<-7.2;
  const misread=Math.abs(del.dev)*(1.6-skill)*(1-seen*.5),bad=(del.full&&del.height<1.2)||del.bz<-10.5||Math.abs(del.at.x)>.75||del.at.x<-.4;
  const onStumps=Math.abs(del.readX)<.2;let shot='attack';
  if(!bad&&!onStumps&&del.at.x>.3&&Math.random()<.5+skill*.3)shot='leave';else if(!bad&&Math.random()>(.22+(o.aggro||0)*.55)*(del.lengthName==='good length'||del.lengthName==='yorker'?1:1.6))shot='defend';
  if(o.aggro)shot=shot==='leave'&&Math.random()<o.aggro*.6?'attack':shot;
  const sd=(bad?.035:.085)*(1.5-skill)+misread*.09+(del.speed>36?.025:0)+(del.lengthName==='yorker'?.035:0);
  let err=(Math.random()+Math.random()+Math.random()-1.5)*sd*1.4+(Math.random()<.5?1:-1)*misread*.05;
  const aim=short?(del.at.x>.15?75:-70):del.at.x>.25?40+Math.random()*35:del.at.x<-.15?-40-Math.random()*40:(Math.random()-.5)*50;
  const loft=shot==='attack'&&(bad||o.aggro>.5)&&Math.random()<.35+(o.aggro||0)*.4;
  return{shot:shot,err:err,aim:aim,loft:loft,misread:misread}};

 /* ---------------- camera rig ---------------- */
 const cam={p:new V3(0,2.6,6),l:new V3(0,1,-10),tp:new V3(0,2.6,6),tl:new V3(0,1,-10),k:4,on:false,fov:null};
 cam.to=function(p,l,k,fov){cam.tp.set(p[0],p[1],p[2]);cam.tl.set(l[0],l[1],l[2]);cam.k=k||4;if(fov)cam.fov=fov;if(!cam.on){cam.on=true;cam.p.copy(cam.tp);cam.l.copy(cam.tl)}return cam};
 cam.cut=function(p,l,fov){cam.to(p,l,4,fov);cam.p.copy(cam.tp);cam.l.copy(cam.tl);if(fov){cam.cf=fov;C.fov=fov;C.updateProjectionMatrix()}return cam};
 cam.follow=function(v,off,look,k){cam.tp.copy(v).add(tmp.set(off[0],off[1],off[2]));cam.tl.copy(v).add(tmp.set(look[0],look[1],look[2]));cam.k=k||4;cam.on=true};
 ck.cam=cam;

 /* ---------------- crowd, sound ---------------- */
 ck.cheer=function(l,ms){const c=ck.crowd;if(!c)return;c.lvl=Math.max(c.lvl,l||1);c.until=performance.now()+(ms||2200);ck.roar(.06+.06*(l||1),(ms||2200)/1000)};
 ck.roar=function(v,d){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate*Math.min(d||1.5,3),buf=AC.createBuffer(1,n,AC.sampleRate),ch=buf.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.96+(Math.random()*2-1)*.04;ch[i]=l*6*Math.min(1,i/(AC.sampleRate*.25))*Math.min(1,(n-i)/(AC.sampleRate*.6))}
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='bandpass';f.frequency.value=900;f.Q.value=.6;g.gain.value=v||.1;s.buffer=buf;s.connect(f);f.connect(g);g.connect(AC.destination);s.start()}catch(e){}};
 ck.knock=function(q){q=q==null?1:q;beep(1400+q*500,.05,'triangle',.11);beep(320+q*180,.09,'sine',.14);setTimeout(()=>beep(2400,.03,'square',.02),8)};
 ck.thud=function(){beep(140,.12,'sine',.12);beep(90,.08,'triangle',.06)};

 /* ---------------- DOM scoreboard, call banner, commentary ---------------- */
 let css=null,sbEl=null,callEl=null,comEl=null;
 function ensureCss(){if(css)return;css=document.createElement('style');css.textContent=
  '#cksb{position:fixed;z-index:4;left:50%;top:10px;transform:translateX(-50%);display:flex;align-items:stretch;gap:0;background:#0c0d12e8;border:1px solid #ffffff1c;border-radius:8px;font:600 13px Geist,system-ui,sans-serif;color:#e8ebf2;overflow:hidden;pointer-events:none;box-shadow:0 6px 24px #0007;max-width:calc(100vw - 20px)}'+
  '#cksb .t{background:#ff8a5c;color:#0c0d12;padding:7px 10px;font:800 12px Geist,system-ui;letter-spacing:.06em;display:flex;align-items:center}#cksb .s{padding:5px 12px;display:flex;flex-direction:column;justify-content:center;border-right:1px solid #ffffff14;white-space:nowrap}'+
  '#cksb b{font:700 19px Geist Mono,ui-monospace,monospace;color:#fff;line-height:1.05}#cksb small{font:600 10px Geist,system-ui;color:#8d96a8;letter-spacing:.08em;text-transform:uppercase}#cksb .o{display:flex;gap:4px;align-items:center;padding:0 10px}'+
  '#cksb .o i{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font:700 10px Geist Mono,monospace;font-style:normal;background:#ffffff12;color:#c9d0dc}#cksb .o i.f{background:#2b6cff;color:#fff}#cksb .o i.x{background:#a855f7;color:#fff}#cksb .o i.w{background:#ef4444;color:#fff}#cksb .o i.r{background:#ffffff2a;color:#fff}#cksb .o i.e{background:transparent;border:1px dashed #ffffff26}'+
  '#ckcall{position:fixed;z-index:5;left:50%;top:26%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;opacity:0}#ckcall b{display:block;font:900 clamp(44px,11vw,104px)/0.9 Geist,system-ui,sans-serif;letter-spacing:-.03em;color:#fff;text-shadow:0 6px 30px #0009}#ckcall span{display:inline-block;margin-top:10px;padding:5px 12px;border-radius:6px;background:#0c0d12d9;font:600 14px Geist,system-ui;color:#e8ebf2}'+
  '#ckcall.on{animation:ckc 1.7s cubic-bezier(.2,.9,.2,1) forwards}@keyframes ckc{0%{opacity:0;transform:translate(-50%,-30%) scale(.7)}12%{opacity:1;transform:translate(-50%,-50%) scale(1.04)}20%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-56%) scale(1)}}'+
  '#ckcom{position:fixed;z-index:4;left:50%;bottom:16px;transform:translateX(-50%);padding:7px 14px;border-radius:8px;background:#0c0d12d0;border:1px solid #ffffff14;font:500 13px Geist,system-ui,sans-serif;color:#dfe4ee;pointer-events:none;max-width:min(560px,calc(100vw - 24px));text-align:center;transition:opacity .3s}'+
  '@media (max-width:560px){#cksb{top:6px;font-size:11px}#cksb b{font-size:15px}#cksb .s{padding:4px 8px}#cksb .t{padding:6px 7px;font-size:10px}#cksb .o i{width:16px;height:16px;font-size:9px}#cksb .o{padding:0 6px;gap:3px}#ckcom{bottom:auto;top:58px;font-size:12px}}';document.head.appendChild(css)}
 /* sb({team:'IND',runs,wk,balls,of,target,ball:[...this over]}) */
 ck.sb=function(d){ensureCss();if(!sbEl){sbEl=document.createElement('div');sbEl.id='cksb';document.body.appendChild(sbEl);const h=document.getElementById('hud2');if(h)h.style.visibility='hidden'}
  const ov=d.balls!=null?Math.floor(d.balls/6)+'.'+(d.balls%6):'';let h='<div class="t">'+(d.team||'MIV')+'</div><div class="s"><b>'+(d.runs!=null?d.runs:0)+(d.wk!=null?'/'+d.wk:'')+'</b><small>'+(d.label||'Score')+'</small></div>';
  if(d.balls!=null)h+='<div class="s"><b>'+ov+(d.of?'<span style="color:#8d96a8;font-size:.7em"> /'+d.of+'</span>':'')+'</b><small>Overs</small></div>';
  if(d.target!=null){const need=Math.max(0,d.target-(d.runs||0)),left=d.of?d.of*6-(d.balls||0):null;h+='<div class="s"><b>'+need+(left!=null?'<span style="color:#8d96a8;font-size:.7em"> off '+left+'</span>':'')+'</b><small>Need</small></div>'}
  if(d.extra)d.extra.forEach(e=>{h+='<div class="s"><b>'+e[1]+'</b><small>'+e[0]+'</small></div>'});
  if(d.over){h+='<div class="o">';for(let i=0;i<Math.max(6,d.over.length);i++){const v=d.over[i];if(v==null){h+='<i class="e"></i>';continue}const c=v==='W'?'w':v==4?'f':v==6?'x':v==0||v==='•'?'':'r';h+='<i class="'+c+'">'+(v===0?'•':v)+'</i>'}h+='</div>'}
  sbEl.innerHTML=h};
 ck.call=function(big,small,col){ensureCss();if(!callEl){callEl=document.createElement('div');callEl.id='ckcall';document.body.appendChild(callEl)}callEl.innerHTML='<b style="color:'+(col||'#fff')+'">'+big+'</b>'+(small?'<span>'+small+'</span>':'');callEl.classList.remove('on');void callEl.offsetWidth;callEl.classList.add('on')};
 ck.com=function(t,ms){ensureCss();if(!comEl){comEl=document.createElement('div');comEl.id='ckcom';document.body.appendChild(comEl)}comEl.textContent=t;comEl.style.opacity=t?1:0;clearTimeout(comEl._t);if(ms)comEl._t=setTimeout(()=>comEl.style.opacity=0,ms)};
 ck.hideHud=function(){const h=document.getElementById('hud2');if(h)h.style.visibility='hidden'};

 /* ---------------- per-frame tick (runs before every render) ---------------- */
 let lastT=performance.now();const prevPre=MIV._pre;
 MIV._pre=function(){const now=performance.now(),dt=Math.min(.05,(now-lastT)/1000);lastT=now;
  if(!paused&&dt>0){for(const p of ck.list)if(p.alive)p.tick(dt);for(const s of ck.stumpsL)s.tick(dt);for(const b of ck.balls)b.tick(dt);
   const c=ck.crowd;if(c){c.t+=dt;const on=c.until&&now<c.until;if(on||c.lvl>0){if(!on)c.lvl=Math.max(0,c.lvl-dt*1.5);const step=MOBQ?2:1,dm=new THREE.Object3D();for(let i=(c.t*60|0)%step;i<c.seats.length;i+=step){const s=c.seats[i];dm.position.copy(s.p);dm.position.y+=Math.max(0,Math.sin(c.t*11+s.ph))*.22*c.lvl;dm.rotation.y=-s.a-Math.PI/2;dm.scale.y=1+.15*c.lvl*Math.max(0,Math.sin(c.t*9+s.ph));dm.updateMatrix();c.m.setMatrixAt(i,dm.matrix)}c.m.instanceMatrix.needsUpdate=true}}
   if(cam.on){const k=1-Math.exp(-cam.k*dt);cam.p.lerp(cam.tp,k);cam.l.lerp(cam.tl,k);C.position.copy(cam.p).add(SH);C.lookAt(cam.l);if(cam.fov){if(cam.cf==null)cam.cf=C.fov;cam.cf+=(cam.fov-cam.cf)*k;if(Math.abs(C.fov-cam.cf)>.01){C.fov=cam.cf;C.updateProjectionMatrix()}}}}
  if(prevPre)prevPre()};
 return ck})();

/* ===== CK.bowlGame: you bowl, the computer bats. Shared by Fast Bowler (pace) and Spin Wizard (spin). ===== */
CK.bowlGame=function(cfg){const spin=cfg.mode==='spin',PL=CK.PL,V=THREE.Vector3;
 CK.stadium({night:!spin&&cfg.night!==false,sky:spin?0xa9d4ef:null,pitch:spin?'#d9bf86':null,screenA:2.3});
 const HOME=0xd62839,TRIM=0xffd23f;
 const bat=[0,1].map(i=>CK.player({bat:true,pads:true,helmet:true,gloves:true,kit:0xeef1f6,trim:0x0f5132,helmetCol:0x0f5132,batSticker:i?0x8aa4ff:0xff8a5c}));
 const me=CK.player({kit:HOME,trim:TRIM,pants:0x1b1f2a,cap:true});const keeper=CK.player({keeper:true,kit:HOME,trim:TRIM,pants:0x1b1f2a,helmet:spin,helmetCol:0x1b1f2a});
 const ump=CK.umpire(-1.7,-PL-1.6);ump.face(0);const fld=[];for(let i=0;i<8;i++){const f=CK.player({kit:HOME,trim:TRIM,pants:0x1b1f2a});f.pose('hands');fld.push(f)}
 const stA=CK.stumps(0),stB=CK.stumps(-PL),ball=CK.ball();ball.show(false);
 /* target ring + pitch-map history */
 const tM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false});const tgt=new THREE.Group();const r1=new THREE.Mesh(new THREE.RingGeometry(.2,.27,32),tM);r1.rotation.x=-Math.PI/2;tgt.add(r1);const r2=new THREE.Mesh(new THREE.CircleGeometry(.06,16),tM);r2.rotation.x=-Math.PI/2;tgt.add(r2);tgt.position.set(.15,.03,-5.5);S.add(tgt);tgt.traverse(o=>o.userData.mivS=1);
 const zones=new THREE.Group();[[-PL+9,-10.4,0xff5a5f,'SHORT'],[-10.4,-7.2,0xffa24c,''],[-7.2,-4.5,0x3dff8a,'GOOD'],[-4.5,-2,0x8aa4ff,'FULL'],[-2,-.3,0xc6ff5c,'YORKER']].forEach(z=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(3.05,z[1]-z[0]),new THREE.MeshBasicMaterial({color:z[2],transparent:true,opacity:.13,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(0,.02,(z[0]+z[1])/2);zones.add(m)});S.add(zones);zones.traverse(o=>o.userData.mivS=1);
 const dots=[];function mapDot(x,z,c){const d=new THREE.Mesh(new THREE.CircleGeometry(.07,12),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,depthWrite:false}));d.rotation.x=-Math.PI/2;d.position.set(x,.025,z);d.userData.mivS=1;S.add(d);dots.push(d);if(dots.length>12)S.remove(dots.shift())}
 /* DOM: delivery picker, rhythm bar, swipe trail */
 const css=document.createElement('style');css.textContent='#ckpick{position:fixed;z-index:4;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 20px)}#ckpick button{min-height:42px;padding:0 13px;border-radius:8px;border:1px solid #ffffff22;background:#0c0d12d9;color:#e8ebf2;font:600 13px Geist,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}#ckpick button.on{background:#ff8a5c;color:#0c0d12;border-color:#ff8a5c}#ckpick button.go{background:#c6ff5c;color:#0c0d12;font-weight:800;min-width:96px}#ckpick button small{display:block;font:500 10px Geist Mono,monospace;opacity:.7}'+
  '#ckrh{position:fixed;z-index:4;left:50%;bottom:76px;transform:translateX(-50%);width:min(420px,80vw);height:16px;border-radius:8px;background:#0c0d12d9;border:1px solid #ffffff22;display:none;overflow:hidden}#ckrh i{position:absolute;top:0;bottom:0;background:#3dff8a55}#ckrh i.p{background:#3dff8a}#ckrh b{position:absolute;top:-2px;bottom:-2px;width:4px;border-radius:2px;background:#fff;box-shadow:0 0 10px #fff}#ckrh span{position:absolute;left:0;right:0;top:-22px;text-align:center;font:600 12px Geist,system-ui;color:#dfe4ee}'+
  '#ckswipe{position:fixed;inset:0;z-index:3;pointer-events:none}';document.head.appendChild(css);
 const pick=document.createElement('div');pick.id='ckpick';document.body.appendChild(pick);const rh=document.createElement('div');rh.id='ckrh';rh.innerHTML='<i style="left:38%;width:24%"></i><i class="p" style="left:46%;width:8%"></i><b></b><span>Tap on the delivery stride</span>';document.body.appendChild(rh);const needle=rh.querySelector('b');
 const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.id='ckswipe';const pl=document.createElementNS('http://www.w3.org/2000/svg','polyline');pl.setAttribute('fill','none');pl.setAttribute('stroke','#c6ff5c');pl.setAttribute('stroke-width','5');pl.setAttribute('stroke-linecap','round');pl.setAttribute('stroke-linejoin','round');pl.setAttribute('opacity','.85');sv.appendChild(pl);document.body.appendChild(sv);
 const TYPES=spin?[]:[['Outswing','away from the bat',{swing:2.3}],['Inswing','into the pads',{swing:-2.3}],['Seam','jags off the pitch',{seam:1}],['Slower','off-cutter',{slow:1}]];
 let st='menu',ph='aim',pt=0,type=0,runs=0,wk=0,balls=0,over=[],target=0,level=1,total=0,del=null,plan=null,rq=0,hist=[],hitRes=null,tap=false,striker=0,runAnim=null,swipe=null,fset=spin?'spin':'slips',charge=0,free=false,score=0,dotsRow=0;
 const OV=cfg.overs||2,TOT=OV*6;
 function buttons(){pick.innerHTML='';if(ph!=='aim'||st!=='play'){pick.style.display='none';return}pick.style.display='flex';
  TYPES.forEach((t,i)=>{const b=document.createElement('button');b.innerHTML=t[0]+'<small>'+(i+1)+'</small>';if(i===type)b.className='on';b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();type=i;buttons();beep(800,.03,'triangle',.04)};pick.appendChild(b)});
  const fb=document.createElement('button');fb.innerHTML=(fset==='defensive'?'Field: deep':'Field: attack')+'<small>F</small>';fb.onpointerdown=e=>e.stopPropagation();fb.onclick=e=>{e.stopPropagation();toggleField()};pick.appendChild(fb);
  if(!spin){const g=document.createElement('button');g.className='go';g.innerHTML='BOWL<small>SPACE</small>';g.onpointerdown=e=>e.stopPropagation();g.onclick=e=>{e.stopPropagation();runup()};pick.appendChild(g)}}
 function toggleField(){fset=fset==='defensive'?(spin?'spin':'slips'):'defensive';setField();buttons()}
 function setField(){const sp=CK.fieldSpots(fset);fld.forEach((f,i)=>f.home=sp[i+1]||sp[i])}
 function hudT(){hud.textContent='Over '+(Math.floor(balls/6)+1)+' · Wickets '+wk+' · Runs '+runs+' · Ball '+Math.min(TOT,balls+1)+'/'+TOT;CK.sb({team:'CPU',runs:runs,wk:wk,balls:balls,of:OV,target:target,over:over.slice(-6),label:'Spell '+level,extra:[['Need wkts',Math.max(0,cfg.wkts-wk)]]});CK.screen(runs+'/'+wk,'DEFEND '+(target-1),'BALL '+Math.min(TOT,balls+1)+' OF '+TOT,'#c6ff5c')}
 function place(){const s=bat[striker],n=bat[1-striker];s.g.position.set(-.32,0,-1.05);s.face(Math.PI/2);s.pose('stance',6);n.g.position.set(-1.3,0,-PL+1.4);n.face(Math.PI);n.pose('idle',6);n.batTgt=[0,-.5,.18,0,0,.15];
  keeper.g.position.set(-.1,0,spin?1.2:8.5);keeper.face(Math.PI);keeper.pose('keep',6);me.g.position.set(.55,0,-PL-(spin?5:13));me.face(0);me.pose('idle');me.run=0;charge=0}
 function aimCam(){CK.cam.to([.9,2.9,-PL-9],[0,.6,-4],4,46)}
 function next(){ph='aim';pt=0;del=null;hitRes=null;runAnim=null;ball.show(false);ball.live=false;stA.reset();stB.reset();stA.led(false);place();zones.visible=true;tgt.visible=!spin;aimCam();hudT();buttons();
  CK.com(spin?'Swipe up from the bottom of the screen: length from how far, turn from the hook at the end':'Pick a delivery, tap the pitch to aim, then BOWL',3000)}
 function runup(){if(ph!=='aim'||st!=='play')return;ph='runup';pt=0;buttons();zones.visible=false;me.run=1;if(!spin){rh.style.display='block'}rq=spin?.8:-1;CK._tapX=0;CK.com('',1)}
 function rhythmTap(){if(ph!=='runup'||spin||rq>=0)return;const x=needleX();CK._tapX=x;rq=Math.max(0,1-Math.abs(x-.5)/.18);rh.style.display='none';beep(rq>.75?1200:rq>.4?800:300,.06,'triangle',.08);CK.com(rq>.75?'Perfect rhythm':rq>.4?'Decent stride':x>.5?'Late: overstepping…':'Rushed it',1400)}
 function needleX(){return Math.min(1,pt/1.25)}
 function release(){const lv=Math.min(level,8);let o;
  if(spin){const s=swipe;o={bx:s.bx,bz:s.bz,speed:20+s.pace*3+lv*.2,swing:s.drift,turn:s.turn,e:.5,slow:.86,rx:.35,ry:2.05}}
  else{const t=TYPES[type][2],acc=Math.max(0,rq),spray=(1-acc)*.55,sp=31+acc*6+lv*.3;o={bx:tgt.position.x+(Math.random()-.5)*spray,bz:tgt.position.z+(Math.random()-.5)*spray*2,speed:t.slow?sp*.76:sp,swing:t.swing?t.swing*(.6+acc*.5):0,turn:t.seam?(Math.random()<.5?-1:1)*(.7+Math.random()*.8):(Math.random()-.5)*.3,e:.56}
   if(rq>=0&&rq<.12&&CK._tapX>.5){free=true}}
  del=CK.delivery(o);del.kind=spin?(o.turn>.45?'leg-break':o.turn<-.45?'googly':'top-spinner'):TYPES[type][0];
  ball.set(o.rx||.45,o.ry||2.15,-PL+1.25).show(true);ball.live=true;ph='ball';pt=0;me.pose('bowlRel',30);setTimeout(()=>me.pose('bowlFol',8),120);me.run=0;
  /* the batter's plan */
  const same=hist.slice(-3).filter(k=>k===del.kind).length/3,need=target-runs,left=TOT-balls;const aggro=Math.min(1,Math.max(0,(need/Math.max(1,left)-1)*.45+(left<6?.25:0)));
  plan=CK.aiBat(del,{skill:Math.min(.9,.5+lv*.05),seen:same,aggro:aggro});hist.push(del.kind);
  if(spin&&plan.shot==='attack'&&aggro>.2&&Math.random()<.25+aggro*.3){charge=1;plan.err+=(Math.random()-.4)*.06}
  bat[striker].pose('backlift',7);keeper.pose('crouch',5);fld.forEach(f=>f.pose('crouch',6));
  CK.com((free?'NO BALL · ':'')+Math.round(o.speed*3.6)+' km/h '+del.kind+' · '+del.lengthName+', '+del.lineName,2200);if(free){runs++;over.push('nb');ump.signal('sigNo',1400)}}
 function shotPose(){const short=!del.full&&del.bz<-7.2;if(plan.shot==='leave')return['leave','leave'];if(plan.shot==='defend')return[short?'backD':'defend','defend'];if(del.lengthName==='good length'&&spin&&Math.random()<.3)return['sweep','sweepF'];if(short)return plan.aim<0?['pull','pullF']:['cut','cutF'];if(plan.loft)return['drive','loft'];return plan.aim<-30?['drive','pullF']:['drive','driveF']}
 function out(how,line){if(free&&how!=='Run out'){CK.com('Free hit: no wicket for that. '+line,2200);over.push(0);ph='result';pt=0;hudT();return}
  wk++;over.push('W');score+=60+(how==='Bowled'?20:0);CK.call('OUT',how,'#ff5a5f');CK.com(line,2600);ump.signal('out',1800);me.pose('celebrate',6);fld.forEach(f=>f.pose('appeal',6));CK.cheer(1.2,2200);beep(660,.1,'triangle',.1);setTimeout(()=>beep(990,.18,'triangle',.1),110);shake=.1;ph='result';pt=0;hudT();MIV.score(score)}
 function runsScored(n,txt){runs+=n;over.push(n);if(n===0){score+=8;dotsRow++;if(dotsRow>=3)CK.com(dotsRow+' dots in a row: pressure building',1600)}else dotsRow=0;
  if(n===6){CK.call('SIX',txt,'#c6ff5c');ump.signal('sigSix',1600);CK.cheer(1.4,2600)}else if(n===4){CK.call('FOUR',txt,'#8aa4ff');ump.signal('sigFour',1600);CK.cheer(.9,2000)}else CK.com(txt,1800);ph='result';pt=0;hudT();MIV.score(score)}
 function endBall(){if(!free)balls++;else free=balls<0;free=false;hudT();
  if(runs>=target||wk>=cfg.wkts||balls>=TOT){const won=runs<target;st='end';ph='done';buttons();
   if(won){const bonus=(target-1-runs)*6+(cfg.wkts-wk<=0?80:0);score+=bonus;MIV.score(score);CK.call('DEFENDED',wk>=cfg.wkts?wk+' wickets':'Held them to '+runs,'#3dff8a');CK.cheer(2,3500);setTimeout(()=>{show('Spell '+level+' won',(wk>=cfg.wkts?'Bowled them out':'Defended '+(target-1))+'. Score '+score+'. The next batter is better and reads repeated deliveries faster: mix it up.');begin(()=>{level++;startSpell()})},2200)}
   else setTimeout(()=>{MIV.over(score);show('They chased it',runs+'/'+wk+' off '+balls+' balls. Score '+score+'. Vary pace, line and movement: the batter gets set against anything repeated.');begin(()=>{level=1;score=0;startSpell()})},1500);return}
  if(balls%6===0&&balls>0){CK.call('OVER',runs+'/'+wk+' · '+(target-runs)+' needed off '+(TOT-balls),'#fff');striker=1-striker}next()}
 function startSpell(){runs=0;wk=0;balls=0;over=[];hist=[];striker=0;target=cfg.target+Math.min(6,level-1)*(spin?-1:-1)+(level>3?2:0);st='play';MIV.start();setField();CK.call('SPELL '+level,'Defend '+(target-1)+' off '+OV+' overs · take '+cfg.wkts,'#ff8a5c');next()}
 place();setField();fld.forEach(f=>f.g.position.set(f.home[0],0,f.home[1]));CK.cam.cut([.9,2.9,-PL-9],[0,.6,-4],46);hudT();buttons();
 show(cfg.title,cfg.intro);begin(()=>{level=1;score=0;startSpell()});
 /* input */
 let downAt=null;const pts=[];
 addEventListener('keydown',e=>{if(st!=='play')return;if(e.code==='Space'){e.preventDefault();if(ph==='aim'&&!spin)runup();else if(ph==='runup')rhythmTap();else if(ph==='result')tap=true}const n=+e.key;if(n>=1&&n<=TYPES.length&&ph==='aim'){type=n-1;buttons()}if(e.code==='KeyF'&&ph==='aim')toggleField();
  if(spin&&ph==='aim'){const keyD={ArrowLeft:1.3,ArrowRight:-1.3,ArrowUp:0}[e.code];if(keyD!=null){swipe={bx:.15,bz:-5.2+Math.random(),turn:keyD,drift:(Math.random()-.5)*.6,pace:.6};runup()}}});
 addEventListener('pointerdown',e=>{if(st!=='play')return;if(ph==='result'&&pt>.5){tap=true;return}if(ph==='runup'){rhythmTap();return}if(ph!=='aim')return;
  if(spin){downAt=[e.clientX,e.clientY,performance.now()];pts.length=0;pts.push([e.clientX,e.clientY]);return}
  const g=groundPt(0);if(g&&g.z>-PL+6&&g.z<0&&Math.abs(g.x)<1.6){tgt.position.x=CK.clamp(g.x,-1.1,1.3);tgt.position.z=CK.clamp(g.z,-11.5,-.4);beep(700,.03,'sine',.04)}});
 addEventListener('pointermove',e=>{if(!downAt)return;pts.push([e.clientX,e.clientY]);pl.setAttribute('points',pts.map(p=>p.join(',')).join(' '))});
 addEventListener('pointerup',e=>{if(!downAt)return;const [sx,sy,t0]=downAt;downAt=null;const W=innerWidth,H=innerHeight,ex=e.clientX,ey=e.clientY,dy=(sy-ey)/H;setTimeout(()=>pl.setAttribute('points',''),400);if(dy<.12){CK.com('Swipe further up the screen to bowl',1500);return}
  const mid=pts[Math.floor(pts.length/2)]||[ (sx+ex)/2,(sy+ey)/2],lineMidX=(sx+ex)/2,curve=(mid[0]-lineMidX)/W,last=pts[Math.max(0,pts.length-4)]||[sx,sy],hook=(ex-last[0])/W,dur=(performance.now()-t0)/1000;
  swipe={bx:CK.clamp(-(sx/W-.5)*2.2+.2,-.7,1.1),bz:CK.clamp(-11+dy*14,-10.8,-1),turn:CK.clamp(-((ex-sx)/W*2+hook*10),-2.4,2.4),drift:CK.clamp(-curve*9,-1.6,1.6),pace:CK.clamp(dy/Math.max(.12,dur),0,1.5)};runup()});
 /* test hook for automated play-throughs */
 CK._bg={s:()=>[st,ph,runs,wk,balls,score,del&&del.kind,plan&&plan.shot,hitRes&&hitRes.type,charge],bot:()=>{if(st!=='play')return;if(ph==='aim'){if(spin){swipe={bx:.2,bz:-5-Math.random()*2,turn:(Math.random()-.5)*4,drift:Math.random()-.5,pace:.7}}else{type=(Math.random()*4)|0;tgt.position.set(Math.random()*.6,.03,-4-Math.random()*4)}runup()}else if(ph==='runup'&&!spin&&rq<0&&pt>.6)rhythmTap();else if(ph==='result')tap=true}};
 const tmp=new V();
 loop((dt)=>{
  fld.forEach(f=>{if(f.chase&&ph==='hit')return;if(!f.home)return;const p=f.g.position,dx=f.home[0]-p.x,dz=f.home[1]-p.z,d=Math.hypot(dx,dz);if(d>.15){const s=Math.min(d,dt*7.5);p.x+=dx/d*s;p.z+=dz/d*s;f.run=Math.min(1,d/2);f.lookAt(f.home[0]+dx,f.home[1]+dz)}else{f.run=0;f.lookAt(0,-3)}});
  if(st!=='play')return;pt+=dt;
  if(ph==='runup'){const T=spin?.85:1.35,from=-PL-(spin?5:13);me.g.position.z=from+Math.min(1,pt/T)*(-PL+.9-from);me.run=pt<T-.25?(spin?.6:1):.3;needle.style.left=(needleX()*100)+'%';
   CK.cam.to([.9+pt*.1,2.6,me.g.position.z-6],[0,.8,-3],3,44);
   if(pt>T-.3&&me.poseName!=='bowlLoad')me.pose('bowlLoad',14);if(pt>=T){if(rq<0){rq=.15;rh.style.display='none';CK.com('Missed the stride',1200)}release()}}
  else if(ph==='ball'){const p=del.pos(pt,tmp);ball.g.position.copy(p);me.g.position.z+=dt*Math.max(0,2.4-pt*3);
   if(!del._b&&pt>=del.tb){del._b=1;CK.thud();mapDot(del.bx,del.bz,del.lengthName==='good length'?0x3dff8a:del.lengthName.indexOf('short')>=0?0xff5a5f:0x8aa4ff)}
   if(charge&&pt>del.tb*.4){const b=bat[striker];b.g.position.z=Math.max(-2.3,b.g.position.z-dt*5);b.run=.8}
   const b=bat[striker],sp=shotPose(),tSwing=del.tAt(!del.full&&del.bz<-7.2?-.35:-.95)+plan.err-.11;
   if(!del._sw&&pt>=tSwing){del._sw=1;b.run=0;b.pose(sp[0],plan.shot==='leave'?7:24);setTimeout(()=>{if(b.poseName===sp[0])b.pose(sp[1],9)},170)}
   if(!del._hit&&plan.shot!=='leave'&&pt>=tSwing+.11){del._hit=1;const r=CK.strike(del,{err:plan.err,aim:plan.aim,loft:plan.loft,defend:plan.shot==='defend',win:spin?.15:.13});
    if(!r.miss){const fl=fld.map(f=>({x:f.g.position.x,z:f.g.position.z,speed:6.6,reach:1.15}));fl.push({x:keeper.g.position.x,z:keeper.g.position.z,speed:4,reach:1.4});
     hitRes=CK.simHit(r.p0,r.v,fl,{runT:3.2});hitRes.kind=r.kind;hitRes.q=r.q;if(hitRes.type==='catch'&&Math.random()<hitRes.diff*.4)hitRes.drop=true;CK.knock(r.q);
     const f=hitRes.fi<8?fld[hitRes.fi]:null;if(f){f.chase=hitRes.p.clone();f.chaseT=hitRes.t}ph='hit';pt=0;ball.trail=true;return}
    del._miss=1;CK.com(plan.shot==='defend'?'Beaten! Got the edge past… no, missed it':'Swing and a miss',1500)}
   if(p.z>-.1&&!del._done){del._done=1;const missed=plan.shot==='leave'||del._miss;
    if(missed&&del.hits){if(charge){out('Bowled','Charged down and missed: '+del.kind+' through the gate.')}else if(plan.shot!=='leave'&&del.height<.6&&Math.random()<.55){ball.live=false;out('LBW','Trapped in front by the '+del.kind+'.');return}else out('Bowled',(plan.shot==='leave'?'Left it and lost the stumps':'Clean bowled')+' with the '+del.kind+'.');stA.knock(new V(del.at.x*.4,0,1),1.2);stA.led(true);return}
    if(missed&&charge){out('Stumped','Down the track, beaten in the flight, and the keeper whips the bails off.');stA.knock(new V(0,0,-1),.7);return}
    if(missed){const wide=Math.abs(del.at.x)>1.05;if(wide){runs++;over.push('wd');balls--;CK.call('WIDE','',"#fff");ump.signal('sigWide',1400);ph='result';pt=0;hudT()}else runsScored(0,(plan.shot==='leave'?'Left alone':'Beaten')+' · '+del.lengthName+' '+del.kind)}}
   if(p.z>3)ball.show(false)}
  else if(ph==='hit'){const r=hitRes;ball.g.position.copy(r.path[Math.min(r.path.length-1,Math.floor(pt/r.dt))]);const f=r.fi!=null&&r.fi<8?fld[r.fi]:null;
   if(f&&f.chase){const p=f.g.position,dx=f.chase.x-p.x,dz=f.chase.z-p.z,d=Math.hypot(dx,dz);if(pt>.3&&d>.2){const s=Math.min(d,dt*Math.max(6.6,d/Math.max(.05,f.chaseT-pt)));p.x+=dx/d*s;p.z+=dz/d*s;f.run=1.2;f.lookAt(f.chase.x,f.chase.z)}else f.run=0;if(r.type==='catch'&&pt>r.t-.25&&f.poseName!=='catch'){f.pose('catch',14);if(r.dive){f.dive=1;f.diveS=1}}}
   if(r.type==='field'&&r.runs>0&&!runAnim&&pt>.35)runAnim={n:r.runs,t:0};
   const bp=ball.g.position;CK.cam.to([bp.x*.4-3,7+Math.max(0,bp.y)*.5,bp.z*.4-14],[bp.x,bp.y*.4,bp.z],2.4,50);
   if(pt>=r.t){const nm=f?'the fielder':'the keeper';if(r.type==='six')runsScored(6,'Launched for six off the '+del.kind);else if(r.type==='four')runsScored(4,r.kind+' '+del.kind+', away for four');
    else if(r.type==='catch'){if(r.drop){if(f){f.dive=0;f.pose('dejected',5)}runsScored(1,'Dropped! A chance goes down.')}else{if(f){setTimeout(()=>f.dive=0,600)}out('Caught',r.kind==='outside edge'||r.kind==='edge'?'Edged and taken: the '+del.kind+' found the edge.':r.kind==='top edge'?'Top edge, held.':'Holes out to '+nm+'.')}}
    else{if(f)f.pose('throwRel',10);runsScored(r.runs,r.runs?r.runs+' run'+(r.runs>1?'s':'')+' · '+r.kind:'Fielded · '+(r.kind==='defended'?'solid defence':'no run'))}}}
  else if(ph==='result'){if(runAnim){runAnim.t+=dt;const k=Math.min(runAnim.n,runAnim.t/1.15),done=Math.floor(k),fr=k>=runAnim.n?0:k-done,A=-1.05,B=-PL+1.4;
    [0,1].forEach(i=>{const b=bat[i];let from=i===striker?A:B;if(done%2)from=from===A?B:A;const to=from===A?B:A;b.g.position.z=from+(to-from)*fr;b.g.position.x=i===striker?-.55:-1.3;b.run=k>=runAnim.n?0:1.2;b.face(to<from?Math.PI:0);if(b.poseName!=='idle')b.pose('idle',6)})}
   const wait=runAnim?Math.max(1.6,runAnim.n*1.15+.4):1.7;if(pt>wait||(tap&&pt>.5)){tap=false;if(runAnim&&runAnim.n%2)striker=1-striker;bat.forEach(b=>b.run=0);fld.forEach(f=>{f.chase=null;f.dive=0;f.pose('hands',5)});endBall()}}
 })};

/* ===== NR: neon night-city racing kit (post FX, city, road, car, arcade physics, chase cam, HUD, audio) =====
   Car forward is +z in its own space; heading h turns it (h grows = turning left). */
const NR=(function(){
 const LOWQ=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)||(MIV._meta&&MIV._meta.q==='low');const MOBW=()=>innerWidth<640;
 const V3=THREE.Vector3,TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k;
 const nr={low:LOWQ,speed:0,nitro:0,shakeK:0,clamp:clamp,lerp:lerp};
 const PAL={cyan:0x22e6ff,magenta:0xff2fd6,purple:0x8b5cff,acid:0x9dff3c,amber:0xffb13b,red:0xff2a3d,white:0xf4f7ff};nr.PAL=PAL;
 function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}nr.cv=cv;
 const glowM=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c,toneMapped:false},o||{}));nr.glowM=glowM;
 const noSh=m=>{m.userData.mivS=1;return m};
 const grad=cv(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
 const streak=cv(32,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);const g2=x.createLinearGradient(0,0,w,0);g2.addColorStop(0,'rgba(0,0,0,1)');g2.addColorStop(.5,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=g2;x.fillRect(0,0,w,h)});
 nr.tex={grad:grad,streak:streak};

 /* ---------------- sky, fog, lights ---------------- */
 nr.night=function(o){o=o||{};const c=o.sky!=null?o.sky:0x090518;S.background=new THREE.Color(c);S.fog=new THREE.FogExp2(c,o.fog||.0105);
  S.add(new THREE.HemisphereLight(0x6a5cff,0x120a20,.55));const moon=new THREE.DirectionalLight(0xb9a8ff,.55);moon.position.set(-30,60,20);S.add(moon);nr.moon=moon;
  /* stars */const sg=new THREE.BufferGeometry(),sp=[];for(let i=0;i<500;i++){const a=Math.random()*TAU,e=.15+Math.random()*1.2,r=420;sp.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r)}sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
  const st=new THREE.Points(sg,new THREE.PointsMaterial({color:0xcfc6ff,size:1.4,sizeAttenuation:false,fog:false,toneMapped:false}));S.add(st);nr.stars=st;if(o.env!==false)nr.env();return moon};
 nr.env=function(){try{const t=cv(512,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#05030c');g.addColorStop(.42,'#1a1036');g.addColorStop(.5,'#3a1d5c');g.addColorStop(.56,'#120c22');g.addColorStop(1,'#07060c');x.fillStyle=g;x.fillRect(0,0,w,h);
   const cols=['#22e6ff','#ff2fd6','#8b5cff','#ffb13b','#9dff3c','#ffffff'];for(let i=0;i<70;i++){x.fillStyle=cols[i%cols.length];x.globalAlpha=.25+Math.random()*.6;const bw=4+Math.random()*30,bh=2+Math.random()*30;x.fillRect(Math.random()*w,h*.18+Math.random()*h*.34,bw,bh)}
   x.globalAlpha=.7;x.fillStyle='#ff2fd6';x.fillRect(0,h*.5,w,2);x.fillStyle='#22e6ff';x.fillRect(0,h*.47,w,1.5);x.globalAlpha=1});t.mapping=THREE.EquirectangularReflectionMapping;
  const pm=new THREE.PMREMGenerator(R);const rt=pm.fromEquirectangular(t);S.environment=rt.texture;pm.dispose();nr.envTex=rt.texture}catch(e){}};

 /* ---------------- post: bloom, chromatic aberration, radial blur, speed lines, vignette ---------------- */
 const POST={on:false,w2:[2,2],w4:[2,2]};nr.postFX=POST;
 nr.post=function(o){o=o||{};if(POST.on)return;if(LOWQ&&!o.force){POST.on=false;return}POST.on=true;const gl2=R.capabilities.isWebGL2;
  const mk=(w,h,ms)=>{const t=ms&&gl2&&THREE.WebGLMultisampleRenderTarget?new THREE.WebGLMultisampleRenderTarget(w,h,{format:THREE.RGBAFormat}):new THREE.WebGLRenderTarget(w,h,{format:THREE.RGBAFormat});if(ms&&t.samples!==undefined)t.samples=4;t.texture.minFilter=THREE.LinearFilter;t.texture.generateMipmaps=false;return t};
  let W=0,H=0;const scene=mk(4,4,true),a1=mk(4,4),b1=mk(4,4),a2=mk(4,4),b2=mk(4,4);
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));q.frustumCulled=false;const qs=new THREE.Scene();qs.add(q);
  const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const bright=new THREE.ShaderMaterial({uniforms:{t:{value:null},th:{value:o.threshold||.78}},vertexShader:VS,fragmentShader:'uniform sampler2D t;uniform float th;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;float m=max(c.r,max(c.g,c.b));float k=smoothstep(th,th+.18,m);gl_FragColor=vec4(c*k,1.);}',depthTest:false,depthWrite:false});
  const blur=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:VS,fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=texture2D(t,vUv+d*1.385).rgb*.316;c+=texture2D(t,vUv-d*1.385).rgb*.316;c+=texture2D(t,vUv+d*3.23).rgb*.07;c+=texture2D(t,vUv-d*3.23).rgb*.07;gl_FragColor=vec4(c,1.);}',depthTest:false,depthWrite:false});
  const comp=new THREE.ShaderMaterial({uniforms:{t:{value:null},b1:{value:null},b2:{value:null},bi:{value:o.bloom||1.15},ca:{value:0},rb:{value:0},sl:{value:0},time:{value:0},asp:{value:1}},vertexShader:VS,
   fragmentShader:'uniform sampler2D t,b1,b2;uniform float bi,ca,rb,sl,time,asp;varying vec2 vUv;float h(float n){return fract(sin(n)*43758.5453);}void main(){vec2 c=vUv-.5;float r=length(c*vec2(asp,1.));vec2 dir=c;vec3 col;'+
   'float k=ca*(.4+r*1.6);col.r=texture2D(t,vUv-dir*k*.012).r;col.g=texture2D(t,vUv).g;col.b=texture2D(t,vUv+dir*k*.012).b;'+
   'if(rb>.001){vec3 acc=col;float wsum=1.;for(int i=1;i<7;i++){float f=float(i)/6.;vec2 uv2=vUv-dir*f*rb*.06*r;acc+=texture2D(t,uv2).rgb*(1.-f*.5);wsum+=1.-f*.5;}col=acc/wsum;}'+
   'col+=(texture2D(b1,vUv).rgb*.9+texture2D(b2,vUv).rgb*1.1)*bi;'+
   'if(sl>.01){float a=atan(c.y,c.x);float lane=floor(a*90./6.2832);float s=step(.9,h(lane*1.7+floor(time*24.+h(lane)*9.)))*smoothstep(.22,.62,r)*sl;col+=vec3(.75,.85,1.)*s*.55;}'+
   'col*=1.-smoothstep(.45,.95,r)*.55;gl_FragColor=vec4(col,1.);}',depthTest:false,depthWrite:false});
  POST.comp=comp;POST.mats=[bright,blur,comp];
  function size(){const v=R.getDrawingBufferSize(new THREE.Vector2());if(v.x===W&&v.y===H)return;W=v.x;H=v.y;scene.setSize(W,H);const w2=Math.max(2,W>>1),h2=Math.max(2,H>>1),w4=Math.max(2,W>>2),h4=Math.max(2,H>>2);a1.setSize(w2,h2);b1.setSize(w2,h2);a2.setSize(w4,h4);b2.setSize(w4,h4);POST.w2=[w2,h2];POST.w4=[w4,h4]}
  const pass=(m,tgt)=>{q.material=m;R.setRenderTarget(tgt);R.render(qs,cam)};
  const prevPre=MIV._pre,prevPost=MIV._post;let active=false,t0=performance.now();
  MIV._pre=function(){active=POST.on&&!(MIV.look&&MIV.look.postOff);if(active){size();R.setRenderTarget(scene)}if(prevPre)prevPre()};
  MIV._post=function(){if(prevPost)prevPost();if(!active)return;const ac=R.autoClear;R.autoClear=true;
   bright.uniforms.t.value=scene.texture;pass(bright,a1);blur.uniforms.t.value=a1.texture;blur.uniforms.d.value.set(1/POST.w2[0],0);pass(blur,b1);blur.uniforms.t.value=b1.texture;blur.uniforms.d.value.set(0,1/POST.w2[1]);pass(blur,a1);
   blur.uniforms.t.value=a1.texture;blur.uniforms.d.value.set(2/POST.w4[0],0);pass(blur,a2);blur.uniforms.t.value=a2.texture;blur.uniforms.d.value.set(0,2/POST.w4[1]);pass(blur,b2);
   const u=comp.uniforms;u.t.value=scene.texture;u.b1.value=a1.texture;u.b2.value=b2.texture;const sp=clamp(nr.speed,0,1),ni=clamp(nr.nitro,0,1);u.ca.value=sp*.6+ni*1.4;u.rb.value=Math.max(0,sp-.45)*.7+ni*.9;u.sl.value=Math.max(0,sp-.55)*1.4+ni;u.time.value=(performance.now()-t0)/1000;u.asp.value=W/Math.max(1,H);
   pass(comp,null);R.autoClear=ac}};

 /* ---------------- paths and roads ---------------- */
 nr.path=function(pts,closed,step){const curve=new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p:new V3(p[0],0,p[1])),closed!==false,'centripetal');const L=curve.getLength(),N=Math.max(8,Math.round(L/(step||2)));const S2=[];
  for(let i=0;i<=N;i++){const u=i/N,p=curve.getPointAt(u%1===0&&i===N&&closed!==false?0:u),t=curve.getTangentAt(u%1===0&&i===N&&closed!==false?0:u);t.y=0;t.normalize();S2.push({p:p,t:t,n:new V3(t.z,0,-t.x),s:u*L})}
  const pa={curve:curve,len:L,samples:S2,closed:closed!==false};
  pa.at=s=>{s=pa.closed?((s%L)+L)%L:clamp(s,0,L);const f=s/L*N,i=Math.min(N-1,Math.floor(f)),k=f-i,a=S2[i],b=S2[i+1];return{p:a.p.clone().lerp(b.p,k),t:a.t.clone().lerp(b.t,k).normalize(),n:a.n.clone().lerp(b.n,k).normalize(),s:s}};
  /* nearest sample, searching around a hint index for speed */
  pa.near=(pos,hint)=>{let bi=0,bd=1e18;const n=S2.length;const from=hint==null?0:hint-40,to=hint==null?n:hint+40;for(let j=from;j<to;j++){const i=((j%n)+n)%n,q=S2[i].p,d=(q.x-pos.x)**2+(q.z-pos.z)**2;if(d<bd){bd=d;bi=i}}const sm=S2[bi];const off=(pos.x-sm.p.x)*sm.n.x+(pos.z-sm.p.z)*sm.n.z;return{i:bi,s:sm.s,off:off,d:Math.sqrt(bd),sm:sm}};
  return pa};
 const asphalt=()=>cv(256,256,(x,w,h)=>{x.fillStyle='#1a1724';x.fillRect(0,0,w,h);for(let i=0;i<5000;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.04)':'rgba(0,0,0,.18)';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}});
 const puddle=()=>cv(256,256,(x,w,h)=>{x.fillStyle='#b0b0b0';x.fillRect(0,0,w,h);for(let i=0;i<14;i++){const g=x.createRadialGradient(0,0,0,0,0,1);const px=Math.random()*w,py=Math.random()*h,r=18+Math.random()*50;const gg=x.createRadialGradient(px,py,0,px,py,r);gg.addColorStop(0,'#101010');gg.addColorStop(1,'rgba(16,16,16,0)');x.fillStyle=gg;x.fillRect(0,0,w,h)}});
 /* ribbon along a path between two lateral offsets */
 function ribbon(pa,o1,o2,y,mt,vRep,par){const S2=pa.samples,pos=[],uv=[],idx=[];S2.forEach((sm,i)=>{const a=sm.p.clone().addScaledVector(sm.n,o1),b=sm.p.clone().addScaledVector(sm.n,o2);pos.push(a.x,y,a.z,b.x,y,b.z);const v=sm.s/(vRep||8);uv.push(0,v,1,v);if(i<S2.length-1)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,mt);(par||S).add(m);return m}
 nr.ribbon=ribbon;
 nr.road=function(pa,o){o=o||{};const G=new THREE.Group();S.add(G);const w=o.w||7,ast=asphalt();ast.wrapS=ast.wrapT=THREE.RepeatWrapping;ast.repeat.set(2,1);const pud=puddle();pud.wrapS=pud.wrapT=THREE.RepeatWrapping;
  const road=ribbon(pa,-w,w,.01,new THREE.MeshStandardMaterial({map:ast,roughnessMap:pud,roughness:1,metalness:.35,color:0xffffff}),12,G);road.receiveShadow=true;
  const c1=o.c1!=null?o.c1:PAL.cyan,c2=o.c2!=null?o.c2:PAL.magenta;noSh(ribbon(pa,-w-.35,-w,.03,glowM(c1),8,G));noSh(ribbon(pa,w,w+.35,.03,glowM(c2),8,G));
  /* sidewalks */if(o.walks!==false){ribbon(pa,-w-4.5,-w-.35,.12,new THREE.MeshStandardMaterial({color:0x221d30,roughness:.8}),6,G);ribbon(pa,w+.35,w+4.5,.12,new THREE.MeshStandardMaterial({color:0x221d30,roughness:.8}),6,G)}
  /* lane dashes */if(o.dashes!==false){const dash=new THREE.InstancedMesh(new THREE.PlaneGeometry(.16,2.2),glowM(0xe9e4ff,{transparent:true,opacity:.75}),Math.ceil(pa.len/8)*(o.lanes||1));noSh(dash);let k=0,dm=new THREE.Object3D();const lanes=o.lanes||1;
   for(let s=0;s<pa.len;s+=8)for(let l=0;l<lanes;l++){const a=pa.at(s),off=lanes===1?0:-w+(l+1)*2*w/(lanes+1);dm.position.copy(a.p).addScaledVector(a.n,off);dm.position.y=.025;dm.rotation.set(-Math.PI/2,0,Math.atan2(a.t.x,a.t.z));dm.updateMatrix();dash.setMatrixAt(k++,dm.matrix)}dash.count=k;G.add(dash)}
  G.road=road;return G};

 /* ---------------- neon city ---------------- */
 const WINC=['#22e6ff','#ff2fd6','#8b5cff','#9dff3c','#ffb13b','#ffe9c4'];
 function windowTex(seed){return cv(128,256,(x,w,h)=>{const base=WINC[seed%WINC.length];x.fillStyle=['#0b0916','#0d0b1a','#090b14','#100a16','#0a0c12','#0c0a10'][seed%6];x.fillRect(0,0,w,h);const C2=12,R2=36,cw=w/C2,ch=h/R2;
  for(let r=0;r<R2;r++){const rowOn=Math.random()<.8;for(let c=0;c<C2;c++){if(!rowOn||Math.random()>.36)continue;const q=Math.random();x.fillStyle=q<.55?'#ffe2b0':q<.8?'#bfe6ff':base;x.globalAlpha=.35+Math.random()*.65;x.fillRect(c*cw+1.5,r*ch+1.5,cw-3,ch-2.5)}}
  x.globalAlpha=.5;x.fillStyle=base;for(let r=0;r<R2;r+=6)x.fillRect(0,r*ch,w,1);x.globalAlpha=.95;x.fillRect(0,0,2,h);x.fillRect(w-2,0,2,h);x.globalAlpha=1})}
 function towerMat(seed){const t=windowTex(seed);t.wrapS=t.wrapT=THREE.RepeatWrapping;const m=new THREE.MeshStandardMaterial({color:0x2a2440,map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:1.05,roughness:.5,metalness:.3});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_INSTANCING\n vec2 mivS=vec2(max(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz)),length(instanceMatrix[1].xyz));\n #ifdef USE_UV\n vUv*=mivS/vec2(10.,30.);\n #endif\n#endif')};m.customProgramCacheKey=()=>'tower';return m}
 const SIGNS=['BAR','CYBER','HOTEL','RAMEN','NEON','24H','ARCADE','CLUB','DATA','PARTS','NOODLE','MIV','SUSHI','TAXI','HACK','DRIVE','GRID','ZERO'];
 function signTex(txt,col,vert){return cv(vert?96:256,vert?320:96,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='rgba(10,6,20,.82)';x.fillRect(4,4,w-8,h-8);x.strokeStyle=col;x.lineWidth=5;x.shadowColor=col;x.shadowBlur=16;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#ffffff';x.font='800 '+(vert?54:58)+'px Geist,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
  if(vert){const L=txt.slice(0,5).split('');L.forEach((c,i)=>x.fillText(c,w/2,30+i*(h-50)/Math.max(1,L.length-1||1)*(L.length>1?1:0)+(L.length===1?h/2-30:0)))}else x.fillText(txt,w/2,h/2+3)})}
 nr.cityAlong=function(pa,o){o=o||{};const w=(o.w||7)+5,dens=o.density||1,G=new THREE.Group();S.add(G);const seeds=5,mats=[],lists=[];for(let i=0;i<seeds;i++){mats.push(towerMat(i));lists.push([])}
  const box=new THREE.BoxGeometry(1,1,1,1,2,1);box.translate(0,.5,0);const dm=new THREE.Object3D();const signs=[],lamps=[],strips=[],beacons=[],refl=[];
  const step=(o.step||10)/dens;
  for(let s=0;s<pa.len;s+=step)(o.sides||[-1,1]).forEach(side=>{if(Math.random()<(o.skip||.06))return;const a=pa.at(s+Math.random()*2);const depth=8+Math.random()*10,wid=step*(.7+Math.random()*.5),off=w+depth/2+Math.random()*2,h=(o.hMin||10)+Math.random()*(o.hMax||55)*(Math.random()<.2?1.6:1);
   const p=a.p.clone().addScaledVector(a.n,side*off);/* keep clear of every part of the road */const nn=pa.near(p);if(nn.d<w+depth*.5-1)return;
   const ang=Math.atan2(a.t.x,a.t.z);lists[(Math.random()*seeds)|0].push([p.x,p.z,wid,h,depth,ang]);
   /* tiered top */if(h>30&&Math.random()<.6)lists[(Math.random()*seeds)|0].push([p.x,p.z,wid*.6,h+6+Math.random()*10,depth*.6,ang,h]);
   if(h>34&&Math.random()<.55)beacons.push(new V3(p.x,h+(h>30?16:0)+3,p.z));
   if(Math.random()<.5)strips.push([p.clone().addScaledVector(a.n,-side*depth/2).addScaledVector(a.t,wid/2*(Math.random()<.5?1:-1)),h,[PAL.cyan,PAL.magenta,PAL.purple,PAL.acid,PAL.amber][(Math.random()*5)|0]]);
   if(Math.random()<.55*dens){const col=['#22e6ff','#ff2fd6','#9dff3c','#ffb13b','#8b5cff','#ff3b5c'][(Math.random()*6)|0],vert=Math.random()<.45;signs.push({p:p.clone().addScaledVector(a.n,-side*(depth/2+.6)).setY(vert?6+Math.random()*8:4+Math.random()*10),ang:ang+(side>0?-Math.PI/2:Math.PI/2),txt:SIGNS[(Math.random()*SIGNS.length)|0],col:col,vert:vert,face:a.n.clone().multiplyScalar(-side)})}});
  lists.forEach((L,i)=>{if(!L.length)return;const im=new THREE.InstancedMesh(box,mats[i],L.length);L.forEach((b,k)=>{dm.position.set(b[0],b[6]||0,b[1]);dm.rotation.set(0,b[5],0);dm.scale.set(b[2],b[3]-(b[6]||0),b[4]);dm.updateMatrix();im.setMatrixAt(k,dm.matrix)});im.castShadow=false;im.receiveShadow=false;noSh(im);G.add(im)});
  /* signs: a shared texture per word keeps it cheap */const texC={};signs.forEach(sg=>{const k=sg.txt+sg.col+sg.vert;const t=texC[k]||(texC[k]=signTex(sg.txt,sg.col,sg.vert));const m=new THREE.Mesh(new THREE.PlaneGeometry(sg.vert?1.6:5,sg.vert?5.4:1.9),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,side:THREE.DoubleSide,color:0xffffff}));
   m.position.copy(sg.p);m.lookAt(sg.p.clone().add(sg.face));G.add(noSh(m));refl.push([sg.p,new THREE.Color(sg.col),1.4])});
  /* vertical light strips up the corners */if(strips.length){const sm=new THREE.InstancedMesh(new THREE.BoxGeometry(.22,1,.22,1,2,1),glowM(0xffffff),strips.length);strips.forEach((q,k)=>{dm.position.set(q[0].x,q[1]/2,q[0].z);dm.rotation.set(0,0,0);dm.scale.set(1,q[1],1);dm.updateMatrix();sm.setMatrixAt(k,dm.matrix);sm.setColorAt(k,new THREE.Color(q[2]))});G.add(noSh(sm))}
  /* aviation beacons */if(beacons.length){const bm=glowM(PAL.red);const bi=new THREE.InstancedMesh(new THREE.SphereGeometry(.45,8,6),bm,beacons.length);beacons.forEach((b,k)=>{dm.position.copy(b);dm.scale.setScalar(1);dm.rotation.set(0,0,0);dm.updateMatrix();bi.setMatrixAt(k,dm.matrix)});G.add(noSh(bi));nr._beacon=bm}
  /* street lamps */const lampN=Math.ceil(pa.len/(o.lampStep||18))*2;const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.08,.11,6,6),new THREE.MeshStandardMaterial({color:0x2b2540,metalness:.6,roughness:.4}),lampN),head=new THREE.InstancedMesh(new THREE.BoxGeometry(1.4,.14,.32,1,2,1),glowM(0xffffff),lampN);let li=0;
  for(let s=0;s<pa.len;s+=(o.lampStep||18))(o.lampSides||o.sides||[-1,1]).forEach(side=>{const a=pa.at(s+(side>0?9:0));const p=a.p.clone().addScaledVector(a.n,side*(w-3.2));dm.position.set(p.x,3,p.z);dm.rotation.set(0,0,0);dm.scale.set(1,1,1);dm.updateMatrix();pole.setMatrixAt(li,dm.matrix);
   const hp=a.p.clone().addScaledVector(a.n,side*(w-3.9));dm.position.set(hp.x,6,hp.z);dm.rotation.set(0,Math.atan2(a.t.x,a.t.z),0);dm.updateMatrix();head.setMatrixAt(li,dm.matrix);const col=new THREE.Color(side>0?PAL.magenta:PAL.cyan).lerp(new THREE.Color(0xffffff),.35);head.setColorAt(li,col);li++;refl.push([hp.clone().setY(0),col,1])});
  pole.count=head.count=li;G.add(noSh(pole),noSh(head));
  /* overhead arches */if(o.arches!==false){const AM=[glowM(PAL.magenta),glowM(PAL.cyan),glowM(PAL.purple)];for(let s=30;s<pa.len;s+=(o.archStep||70)){const a=pa.at(s);const ar=new THREE.Mesh(new THREE.TorusGeometry(w-2,.16,6,40,Math.PI),AM[(s/70|0)%3]);ar.position.copy(a.p);ar.rotation.y=Math.atan2(a.t.x,a.t.z);G.add(noSh(ar));const ar2=ar.clone();ar2.scale.setScalar(.94);ar2.material=AM[((s/70|0)+1)%3];G.add(ar2);refl.push([a.p.clone(),new THREE.Color(AM[(s/70|0)%3].color),1.6])}}
  /* wet-road reflections: additive streaks under every light */const rm=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:streak,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:.55}),refl.length);
  refl.forEach((r,k)=>{const nn=pa.near(r[0]);const sm=nn.sm;const p=r[0].clone();if(Math.abs(nn.off)>w+2){p.copy(sm.p).addScaledVector(sm.n,Math.sign(nn.off)*(w-1.5))}dm.position.set(p.x,.035,p.z);dm.rotation.set(-Math.PI/2,0,Math.atan2(sm.t.x,sm.t.z)+Math.PI);dm.scale.set(1.1*r[2],7*r[2],1);dm.updateMatrix();rm.setMatrixAt(k,dm.matrix);rm.setColorAt(k,r[1])});G.add(noSh(rm));
  /* far skyline */if(o.skyline!==false)G.add(nr.skyline(o.cx||0,o.cz||0,o.R||Math.max(260,pa.len/4)));return G};
 nr.skyline=function(cx,cz,Rr){const N=LOWQ?90:180,box=new THREE.BoxGeometry(1,1,1,1,2,1);box.translate(0,.5,0);const m=towerMat(7);const im=new THREE.InstancedMesh(box,m,N),dm=new THREE.Object3D();
  for(let i=0;i<N;i++){const a=Math.random()*TAU,r=Rr+Math.random()*120;dm.position.set(cx+Math.cos(a)*r,0,cz+Math.sin(a)*r);dm.rotation.set(0,Math.random()*3,0);dm.scale.set(14+Math.random()*20,40+Math.random()*120,14+Math.random()*20);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)}S.add(noSh(im));return im};
/* ---------------- open city grid: streets on lines O+k*B, blocks between them ---------------- */
 nr.cityGrid=function(o){o=o||{};const n=o.n||6,B=o.B||70,w=o.w||8,O=-n*B/2,span=n*B,G=new THREE.Group();S.add(G);const dm=new THREE.Object3D();const refl=[];
  const ast=asphalt();ast.wrapS=ast.wrapT=THREE.RepeatWrapping;ast.repeat.set(span/14,span/14);const pud=puddle();pud.wrapS=pud.wrapT=THREE.RepeatWrapping;pud.repeat.set(span/40,span/40);
  const gnd=new THREE.Mesh(new THREE.PlaneGeometry(span+B*3,span+B*3),new THREE.MeshStandardMaterial({map:ast,roughnessMap:pud,roughness:1,metalness:.3,envMapIntensity:.55}));gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;G.add(gnd);
  const L=B-2*w,NB=(n+2)*(n+2);/* sidewalk slabs (one ring of blocks beyond the outer streets) */const slab=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1,1,2,1),new THREE.MeshStandardMaterial({color:0x221d30,roughness:.75,metalness:.1}),NB);
  const curbN=NB*4,curb=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1,2,1,1),glowM(0xffffff),curbN);let ci=0,si=0;
  const seeds=5,mats=[],lists=[];for(let i=0;i<seeds;i++){mats.push(towerMat(i));lists.push([])}const signs=[],beacons=[],strips=[];
  const isPark=(i,j)=>o.park&&o.park.some(q=>q[0]===i&&q[1]===j);
  for(let i=-1;i<=n;i++)for(let j=-1;j<=n;j++){const cx=O+(i+.5)*B,cz=O+(j+.5)*B,ring=i<0||j<0||i>=n||j>=n;dm.rotation.set(0,0,0);dm.position.set(cx,.12,cz);dm.scale.set(L,.24,L);dm.updateMatrix();slab.setMatrixAt(si++,dm.matrix);
   [[0,1],[0,-1],[1,0],[-1,0]].forEach((q,k)=>{dm.position.set(cx+q[0]*L/2,.2,cz+q[1]*L/2);dm.scale.set(q[0]?.18:L,.1,q[0]?L:.18);dm.updateMatrix();curb.setMatrixAt(ci,dm.matrix);curb.setColorAt(ci++,new THREE.Color((i+j+k)%2?PAL.cyan:PAL.magenta))});
   if(isPark(i,j))continue;
   const lots=2,ls=(L-3)/lots;for(let a=0;a<lots;a++)for(let b=0;b<lots;b++){if(Math.random()<.08)continue;const lx=cx-L/2+1.5+(a+.5)*ls,lz=cz-L/2+1.5+(b+.5)*ls;const ww=ls*(.72+Math.random()*.2),dd=ls*(.72+Math.random()*.2);
    const tall=Math.random()<(ring?.5:.3),h=tall?60+Math.random()*80:14+Math.random()*36;lists[(Math.random()*seeds)|0].push([lx,lz,ww,h,dd,0]);
    if(h>34&&Math.random()<.7)lists[(Math.random()*seeds)|0].push([lx,lz,ww*.62,h+6+Math.random()*16,dd*.62,0,h]);
    if(h>40)beacons.push(new V3(lx,h+(h>34?22:0)+1.5,lz));
    if(Math.random()<.6)strips.push([new V3(lx+(Math.random()<.5?-1:1)*ww/2,0,lz+(Math.random()<.5?-1:1)*dd/2),h,[PAL.cyan,PAL.magenta,PAL.purple,PAL.acid,PAL.amber][(Math.random()*5)|0]]);
    /* signs on faces that look onto a street */const fx=a===0?-1:1,fz=b===0?-1:1;[[fx,0],[0,fz]].forEach(f=>{if(Math.random()>(ring?.3:.62))return;const col=['#22e6ff','#ff2fd6','#9dff3c','#ffb13b','#8b5cff','#ff3b5c'][(Math.random()*6)|0],vert=Math.random()<.45;
     const p=new V3(lx+f[0]*(ww/2+.5),vert?7+Math.random()*9:4.5+Math.random()*9,lz+f[1]*(dd/2+.5));if(!vert){p.x+=f[1]*(Math.random()-.5)*ww*.4;p.z+=f[0]*(Math.random()-.5)*dd*.4}signs.push({p:p,face:new V3(f[0],0,f[1]),txt:SIGNS[(Math.random()*SIGNS.length)|0],col:col,vert:vert})})}}
  G.add(noSh(slab));curb.count=ci;G.add(noSh(curb));
  const box=new THREE.BoxGeometry(1,1,1,1,2,1);box.translate(0,.5,0);
  lists.forEach((Ls,i)=>{if(!Ls.length)return;const im=new THREE.InstancedMesh(box,mats[i],Ls.length);Ls.forEach((b,k)=>{dm.position.set(b[0],(b[6]||0)+.24,b[1]);dm.rotation.set(0,0,0);dm.scale.set(b[2],b[3]-(b[6]||0),b[4]);dm.updateMatrix();im.setMatrixAt(k,dm.matrix)});G.add(noSh(im))});
  const texC={};signs.forEach(sg=>{const k=sg.txt+sg.col+sg.vert;const t=texC[k]||(texC[k]=signTex(sg.txt,sg.col,sg.vert));const m=new THREE.Mesh(new THREE.PlaneGeometry(sg.vert?1.8:6,sg.vert?6:2.2),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,side:THREE.DoubleSide}));m.position.copy(sg.p);m.lookAt(sg.p.clone().add(sg.face));G.add(noSh(m));
   refl.push([sg.p.clone().addScaledVector(sg.face,w*.6),new THREE.Color(sg.col),1.3,sg.face.x?0:1])});
  if(strips.length){const sm=new THREE.InstancedMesh(new THREE.BoxGeometry(.25,1,.25,1,2,1),glowM(0xffffff),strips.length);strips.forEach((q,k)=>{dm.position.set(q[0].x,q[1]/2+.24,q[0].z);dm.rotation.set(0,0,0);dm.scale.set(1,q[1],1);dm.updateMatrix();sm.setMatrixAt(k,dm.matrix);sm.setColorAt(k,new THREE.Color(q[2]))});G.add(noSh(sm))}
  if(beacons.length){const bm=glowM(PAL.red);const bi=new THREE.InstancedMesh(new THREE.SphereGeometry(.55,8,6),bm,beacons.length);beacons.forEach((b,k)=>{dm.position.copy(b);dm.scale.setScalar(1);dm.rotation.set(0,0,0);dm.updateMatrix();bi.setMatrixAt(k,dm.matrix)});G.add(noSh(bi));nr._beacon=bm;
   const ant=new THREE.InstancedMesh(new THREE.CylinderGeometry(.06,.1,1,5),new THREE.MeshStandardMaterial({color:0x3a3550,metalness:.7,roughness:.4}),beacons.length);beacons.forEach((b,k)=>{dm.position.set(b.x,b.y-1.5,b.z);dm.scale.set(1,3,1);dm.updateMatrix();ant.setMatrixAt(k,dm.matrix)});G.add(noSh(ant))}
  /* lamps along every street, both sides */const LS=o.lampStep||24,lampPts=[];for(let k=0;k<=n;k++)for(let s=0;s<span;s+=LS){if((s%B)<w*1.6||(s%B)>B-w*1.6)continue;[-1,1].forEach(side=>{lampPts.push([O+k*B+side*(w-.7),O+s,side,'z']);lampPts.push([O+s,O+k*B+side*(w-.7),side,'x'])})}
  const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.12,6.5,6),new THREE.MeshStandardMaterial({color:0x2b2540,metalness:.6,roughness:.4}),lampPts.length),head=new THREE.InstancedMesh(new THREE.BoxGeometry(1.6,.14,.34,1,2,1),glowM(0xffffff),lampPts.length);
  lampPts.forEach((q,k)=>{const x=q[3]==='z'?q[0]:q[0],z=q[1];dm.rotation.set(0,0,0);dm.scale.set(1,1,1);dm.position.set(x,3.25,z);dm.updateMatrix();pole.setMatrixAt(k,dm.matrix);
   const hx=q[3]==='z'?x-q[2]*.75:x,hz=q[3]==='x'?z-q[2]*.75:z;dm.position.set(hx,6.4,hz);dm.rotation.set(0,q[3]==='z'?0:Math.PI/2,0);dm.updateMatrix();head.setMatrixAt(k,dm.matrix);const col=new THREE.Color(q[2]>0?PAL.magenta:PAL.cyan).lerp(new THREE.Color(0xffffff),.4);head.setColorAt(k,col);refl.push([new V3(hx,0,hz),col,.9,q[3]==='z'?1:0])});
  G.add(noSh(pole),noSh(head));
  /* lane dashes */const dashes=[];for(let k=0;k<=n;k++)for(let s=-B/2;s<span+B/2;s+=7){const m=((s%B)+B)%B;if(m<w+1||m>B-w-1)continue;dashes.push([O+k*B,O+s,0]);dashes.push([O+s,O+k*B,1])}
  const dash=new THREE.InstancedMesh(new THREE.PlaneGeometry(.18,2.4),glowM(0xe9e4ff,{transparent:true,opacity:.7}),dashes.length);dashes.forEach((q,k)=>{dm.position.set(q[0],.02,q[1]);dm.rotation.set(-Math.PI/2,0,q[2]?Math.PI/2:0);dm.scale.set(1,1,1);dm.updateMatrix();dash.setMatrixAt(k,dm.matrix)});G.add(noSh(dash));
  /* arches over a few street segments */const AM=[glowM(PAL.magenta),glowM(PAL.cyan),glowM(PAL.purple)];for(let k=0;k<(o.arches||10);k++){const ax=Math.random()<.5,line=(Math.random()*(n+1))|0,seg=(Math.random()*n)|0,p=ax?new V3(O+seg*B+B/2,0,O+line*B):new V3(O+line*B,0,O+seg*B+B/2);
   [0,1].forEach(e=>{const ar=new THREE.Mesh(new THREE.TorusGeometry(w+1-e*.6,.2,6,40,Math.PI),AM[(k+e)%3]);ar.position.copy(p);ar.position[ax?'x':'z']+=e*1.2;ar.rotation.y=ax?Math.PI/2:0;G.add(noSh(ar))});refl.push([p.clone(),new THREE.Color(AM[k%3].color),1.6,ax?0:1])}
  /* wet reflections */const rm=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:streak,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:.5}),refl.length);
  refl.forEach((r,k)=>{dm.position.set(r[0].x,.03,r[0].z);dm.rotation.set(-Math.PI/2,0,r[3]?0:Math.PI/2);dm.scale.set(1.2*r[2],7*r[2],1);dm.updateMatrix();rm.setMatrixAt(k,dm.matrix);rm.setColorAt(k,r[1])});G.add(noSh(rm));
  G.add(nr.skyline(0,0,span*.5+B*2));
  const city={n:n,B:B,w:w,O:O,span:span,g:G};
  city.node=(i,j)=>new V3(O+i*B,0,O+j*B);
  city.street=(x,z)=>{const ux=x-O,uz=z-O,kx=Math.round(ux/B),kz=Math.round(uz/B);return{dx:ux-kx*B,dz:uz-kz*B,kx:kx,kz:kz}};
  /* push a point (radius r) back onto the streets; returns the push normal or null */
  city.collide=function(p,r){r=r||1;const lim=w-r;let nx=0,nz=0;const lo=O-lim,hi=O+span+lim;if(p.x<lo){p.x=lo;nx=1}if(p.x>hi){p.x=hi;nx=-1}if(p.z<lo){p.z=lo;nz=1}if(p.z>hi){p.z=hi;nz=-1}
   const s=city.street(p.x,p.z);const ax=Math.abs(s.dx),az=Math.abs(s.dz);if(ax>lim&&az>lim){if(ax-lim<az-lim){const sg=Math.sign(s.dx);p.x-=sg*(ax-lim);nx=-sg}else{const sg=Math.sign(s.dz);p.z-=sg*(az-lim);nz=-sg}}return nx||nz?new V3(nx,0,nz):null};
  city.snap=function(p){/* nearest street point and the axis heading along it */const s=city.street(p.x,p.z);if(Math.abs(s.dx)<Math.abs(s.dz))return{p:new V3(O+s.kx*B,0,p.z),h:0};return{p:new V3(p.x,0,O+s.kz*B),h:Math.PI/2}};
  city.mapPaths=[];for(let k=0;k<=n;k++){city.mapPaths.push([[O+k*B,O],[O+k*B,O+span]]);city.mapPaths.push([[O,O+k*B],[O+span,O+k*B]])}
  city.randSpot=function(avoid,minD){for(let t=0;t<60;t++){const ax=Math.random()<.5,line=(Math.random()*(n+1))|0,f=.25+Math.random()*.5,seg=(Math.random()*n)|0;const p=ax?new V3(O+(seg+f)*B,0,O+line*B):new V3(O+line*B,0,O+(seg+f)*B);if(!avoid||p.distanceTo(avoid)>=(minD||0))return p}return new V3(O,0,O)};
  return city};

 /* ---------------- traffic cars that wander a city grid ---------------- */
 let npcGeo=null;const npcMats={};
 nr.npc=function(col){if(!npcGeo){const sh=new THREE.Shape();[[-2.05,.3],[-2.1,.75],[-1.2,.85],[-.6,1.32],[.6,1.34],[1.25,.9],[2.05,.72],[2.1,.3]].forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));sh.lineTo(-2.05,.3);
   const g=new THREE.ExtrudeGeometry(sh,{depth:1.6,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:2});g.translate(0,0,-.8);g.rotateY(-Math.PI/2);const wg=new THREE.CylinderGeometry(.34,.34,.26,14);wg.rotateZ(Math.PI/2);
   npcGeo={body:g,wheel:wg,bar:new THREE.BoxGeometry(1.5,.08,.05,2,1,1),hl:new THREE.BoxGeometry(.4,.07,.05,2,1,1),win:new THREE.BoxGeometry(1.5,.38,2.2,1,1,2)}}
  const k=col.toString(16);const m=npcMats[k]||(npcMats[k]=new THREE.MeshStandardMaterial({color:col,metalness:.7,roughness:.32}));const dark=npcMats.d||(npcMats.d=new THREE.MeshStandardMaterial({color:0x0a0d16,metalness:.9,roughness:.12})),tire=npcMats.t||(npcMats.t=new THREE.MeshStandardMaterial({color:0x111116,roughness:.8}));
  const tl=npcMats.tl||(npcMats.tl=glowM(0xff2238)),hl=npcMats.hl||(npcMats.hl=glowM(0xe8f6ff));
  const g=new THREE.Group();g.add(new THREE.Mesh(npcGeo.body,m));const wn=new THREE.Mesh(npcGeo.win,dark);wn.position.set(0,1.08,.05);g.add(wn);[[.86,1.3],[-.86,1.3],[.86,-1.3],[-.86,-1.3]].forEach(q=>{const w=new THREE.Mesh(npcGeo.wheel,tire);w.position.set(q[0],.34,q[1]);g.add(w)});
  const t=new THREE.Mesh(npcGeo.bar,tl);t.position.set(0,.68,-2.16);g.add(noSh(t));[-.6,.6].forEach(x=>{const h=new THREE.Mesh(npcGeo.hl,hl);h.position.set(x,.62,2.14);g.add(noSh(h))});S.add(g);return g};
 nr.traffic=function(city,N){const cols=[0xd8dbe6,0x1d2a44,0x6b1430,0x23203a,0xc7a43a,0x2c6e8f,0x111111,0x8e8e9a],list=[];
  for(let q=0;q<N;q++){const i=(Math.random()*(city.n+1))|0,j=(Math.random()*(city.n+1))|0;const c={g:nr.npc(cols[q%cols.length]),a:[i,j],b:null,t:0,v:9+Math.random()*7,hit:0};pick(c);c.t=Math.random();list.push(c)}
  function pick(c){const o=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>{const x=c.a[0]+d[0],y=c.a[1]+d[1];if(x<0||y<0||x>city.n||y>city.n)return false;if(c.p&&x===c.p[0]&&y===c.p[1])return false;return true});const d=o[(Math.random()*o.length)|0];c.b=[c.a[0]+d[0],c.a[1]+d[1]];c.t=0}
  const A=new V3(),Bv=new V3();
  list.step=function(dt){list.forEach(c=>{if(c.hit>0){c.hit-=dt}else c.t+=c.v*dt/city.B;if(c.t>=1){c.p=c.a;c.a=c.b;pick(c)}A.copy(city.node(c.a[0],c.a[1]));Bv.copy(city.node(c.b[0],c.b[1]));const dx=Math.sign(Bv.x-A.x),dz=Math.sign(Bv.z-A.z);
   c.g.position.copy(A).lerp(Bv,c.t);c.g.position.x+=-dz*3.6;c.g.position.z+=dx*3.6;/* ease the corners */const h=Math.atan2(dx,dz);let dh=h-c.g.rotation.y;dh=Math.atan2(Math.sin(dh),Math.cos(dh));c.g.rotation.y+=dh*Math.min(1,dt*8)})};
  return list};


 /* ---------------- hero car ---------------- */
 nr.car=function(o){o=o||{};const body=o.color!=null?o.color:0x1b1530,acc=o.accent!=null?o.accent:PAL.cyan,g=new THREE.Group(),rig=new THREE.Group();g.add(rig);
  const paint=new THREE.MeshStandardMaterial({color:body,metalness:.75,roughness:.28}),dark=new THREE.MeshStandardMaterial({color:0x0b0b12,metalness:.5,roughness:.45}),glass=new THREE.MeshStandardMaterial({color:0x0a1022,metalness:.95,roughness:.08});
  /* side profile, extruded across the width */const sh=new THREE.Shape();const P2=[[-2.2,.32],[-2.25,.62],[-2.0,.8],[-1.1,.86],[-.55,1.18],[.45,1.22],[1.25,.92],[2.05,.66],[2.25,.5],[2.2,.3]];sh.moveTo(P2[0][0],P2[0][1]);P2.slice(1).forEach(p=>sh.lineTo(p[0],p[1]));sh.lineTo(-2.2,.32);
  const bg=new THREE.ExtrudeGeometry(sh,{depth:1.7,bevelEnabled:true,bevelThickness:.12,bevelSize:.1,bevelSegments:3,curveSegments:4});bg.translate(0,0,-.85);bg.rotateY(-Math.PI/2);const bm=new THREE.Mesh(bg,paint);rig.add(bm);
  const gs=new THREE.Shape();[[-1.05,.86],[-.52,1.16],[.42,1.2],[1.1,.93],[-1.05,.86]].forEach((p,i)=>i?gs.lineTo(p[0],p[1]):gs.moveTo(p[0],p[1]));const gg=new THREE.ExtrudeGeometry(gs,{depth:1.42,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2});gg.translate(0,.03,-.71);gg.rotateY(-Math.PI/2);rig.add(new THREE.Mesh(gg,glass));
  /* louvers, spoiler, splitter */for(let i=0;i<5;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(1.3,.03,.08,1,1,2),dark);l.position.set(0,.98-i*.055,-1.15-i*.17);l.rotation.x=-.35;rig.add(l)}
  const wing=new THREE.Mesh(new THREE.BoxGeometry(1.9,.05,.42,2,1,1),paint);wing.position.set(0,1.12,-2.05);wing.rotation.x=.08;rig.add(wing);[-.6,.6].forEach(x=>{const st=new THREE.Mesh(new THREE.BoxGeometry(.06,.36,.16,1,2,1),dark);st.position.set(x,.92,-2.0);rig.add(st)});
  const spl=new THREE.Mesh(new THREE.BoxGeometry(1.95,.05,.3,2,1,1),dark);spl.position.set(0,.27,2.25);rig.add(spl);
  /* lights */const tail=new THREE.Mesh(new THREE.BoxGeometry(1.86,.07,.05,2,1,1),glowM(PAL.red));tail.position.set(0,.74,-2.33);rig.add(noSh(tail));
  const headM=glowM(0xdffbff);[-1,1].forEach(s=>{const hl=new THREE.Mesh(new THREE.BoxGeometry(.5,.05,.05,2,1,1),headM);hl.position.set(s*.62,.62,2.3);hl.rotation.y=s*-.12;rig.add(noSh(hl))});
  const sideM=glowM(acc);[-1,1].forEach(s=>{const sl=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,3.1,1,1,2),sideM);sl.position.set(s*1.0,.36,0);rig.add(noSh(sl))});
  const under=new THREE.Mesh(new THREE.PlaneGeometry(3.2,5.6),new THREE.MeshBasicMaterial({map:grad,color:acc,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));under.rotation.x=-Math.PI/2;under.position.y=.03;g.add(noSh(under));
  /* wheels */const wheels=[];const tireG=new THREE.CylinderGeometry(.36,.36,.3,22);tireG.rotateZ(Math.PI/2);const rimG=new THREE.CylinderGeometry(.25,.25,.32,14);rimG.rotateZ(Math.PI/2);const ringG=new THREE.TorusGeometry(.27,.025,6,22);ringG.rotateY(Math.PI/2);
  const tireM=new THREE.MeshStandardMaterial({color:0x0d0d10,roughness:.85}),rimM=new THREE.MeshStandardMaterial({color:0x6f7384,metalness:.9,roughness:.25}),ringM=glowM(acc);
  [[.9,1.38],[-.9,1.38],[.9,-1.38],[-.9,-1.38]].forEach((q,i)=>{const piv=new THREE.Group();piv.position.set(q[0],.36,q[1]);rig.add(piv);const sp=new THREE.Group();piv.add(sp);sp.add(new THREE.Mesh(tireG,tireM));sp.add(new THREE.Mesh(rimG,rimM));const rg=new THREE.Mesh(ringG,ringM);rg.position.x=q[0]>0?.16:-.16;sp.add(noSh(rg));
   for(let k=0;k<5;k++){const spk=new THREE.Mesh(new THREE.BoxGeometry(.33,.04,.05,1,1,2),rimM);spk.rotation.x=k/5*Math.PI;spk.position.x=q[0]>0?.12:-.12;sp.add(spk)}wheels.push({piv:piv,sp:sp,front:i<2,x:q[0]})});
  /* nitro flames */const fl=[];const fm=new THREE.MeshBasicMaterial({map:grad,color:0xff4fe6,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});const core=new THREE.MeshBasicMaterial({color:0xffa6f4,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
  [-.42,.42].forEach(x=>{const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.18,12),new THREE.MeshStandardMaterial({color:0x8a8fa0,metalness:1,roughness:.2}));pipe.rotation.x=Math.PI/2;pipe.position.set(x,.42,-2.34);rig.add(pipe);
   const fg=new THREE.Group();fg.position.set(x,.42,-2.42);const c1=new THREE.Mesh(new THREE.ConeGeometry(.16,1,12,1,true),fm);c1.rotation.x=-Math.PI/2;c1.position.z=-.5;fg.add(c1);const c2=new THREE.Mesh(new THREE.ConeGeometry(.07,.7,10,1,true),core);c2.rotation.x=-Math.PI/2;c2.position.z=-.35;fg.add(c2);rig.add(noSh(fg));fg.traverse(m=>m.userData.mivS=1);fl.push(fg)});
  g.userData.car=1;S.add(g);
  const car={g:g,rig:rig,wheels:wheels,flames:fl,tail:tail,under:under,acc:acc,steer:0,roll:0,pitch:0,spin:0};
  car.update=function(dt,st){/* st: {speed, steer, throttle, brake, nitro, slip, yaw} */const v=st.speed||0;car.spin+=v*dt/.36;car.steer+=((st.steer||0)*.5-car.steer)*Math.min(1,dt*10);
   wheels.forEach(w=>{w.sp.rotation.x=car.spin;if(w.front)w.piv.rotation.y=car.steer});
   const tr=-(st.yaw||0)*v*.012+(st.slip||0)*.08,tp=(st.brake?.035:0)-(st.throttle||0)*.02-(st.nitro?.03:0);car.roll+=(clamp(tr,-.1,.1)-car.roll)*Math.min(1,dt*6);car.pitch+=(tp-car.pitch)*Math.min(1,dt*6);rig.rotation.set(car.pitch,0,car.roll);rig.position.y=Math.sin(performance.now()/90)*.004*Math.min(1,v/20);
   const th=st.throttle||0,ni=st.nitro?1:0;fl.forEach((f,i)=>{const k=ni?2.6+Math.random()*.9:.2+th*.55*(.7+Math.random()*.5);const r=ni?1.5:.55+th*.35;f.scale.set(r,r,k);f.visible=th>.3||ni});fm.color.setHex(ni?0xff4fe6:0x8b5cff);
   tail.material.color.setHex(st.brake?0xff5060:0xd0182b);tail.scale.y=st.brake?1.6:1;under.material.opacity=.65+Math.sin(performance.now()/180)*.15};
  return car};

 /* ---------------- arcade driving model ---------------- */
 nr.drive=function(o){o=Object.assign({acc:16,top:62,rev:-12,grip:7.5,drift:1.25,turn:2.3,drag:.0016,roll:.9,nitroAcc:16,nitroTop:24},o||{});
  const d={x:0,z:0,h:0,vx:0,vz:0,yaw:0,speed:0,vF:0,vL:0,slip:0,nitro:1,boost:false,drifting:false,gear:1,rpm:1000,o:o,hand:false,tcs:false,abs:false,driftT:0};
  d.step=function(dt,inp){const fx=Math.sin(d.h),fz=Math.cos(d.h),lx=Math.cos(d.h),lz=-Math.sin(d.h);let vF=d.vx*fx+d.vz*fz,vL=d.vx*lx+d.vz*lz;
   d.boost=!!inp.nitro&&d.nitro>.02&&vF>2;const top=o.top+(d.boost?o.nitroTop:0)+(inp.topAdd||0);let a=0;
   if(inp.throttle>0){a=inp.throttle*o.acc*(1-Math.max(0,vF)/top*.85)*(vF<0?2:1);if(d.boost)a+=o.nitroAcc}
   if(inp.brake>0){if(vF>.5)a-=inp.brake*o.acc*1.9;else a-=inp.brake*o.acc*.6}
   if(vF<o.rev&&a<0)a=0;vF+=a*dt;vF-=(o.drag*vF*Math.abs(vF)+o.roll*Math.sign(vF)*(inp.throttle?0:.6))*dt;if(Math.abs(vF)<.05&&!inp.throttle&&!inp.brake)vF=0;
   d.hand=!!inp.hand;const sp=Math.hypot(vF,vL);const grip=(d.hand?o.drift:o.grip)*(inp.gripK||1);vL*=Math.exp(-grip*dt);
   const sf=clamp(vF/7,-1,1)*(1/(1+Math.abs(vF)*.012));let yawT=-(inp.steer||0)*o.turn*sf*(d.hand?1.45:1);if(d.drifting)yawT*=1.15;d.yaw+=(yawT-d.yaw)*Math.min(1,dt*(d.hand?6:9));d.h+=d.yaw*dt;
   /* sliding: a hard turn at speed (or the handbrake) pushes the tail out */if((d.hand||Math.abs(inp.steer||0)>.6)&&vF>14)vL+=-d.yaw*vF*dt*(d.hand?.55:.18);
   if(d.boost)d.nitro=Math.max(0,d.nitro-dt*.32);else d.nitro=Math.min(1,d.nitro+dt*(d.drifting?.2:.05));
   const nfx=Math.sin(d.h),nfz=Math.cos(d.h),nlx=Math.cos(d.h),nlz=-Math.sin(d.h);d.vx=nfx*vF+nlx*vL;d.vz=nfz*vF+nlz*vL;d.x+=d.vx*dt;d.z+=d.vz*dt;
   d.vF=vF;d.vL=vL;d.speed=sp;d.slip=Math.atan2(vL,Math.max(1,Math.abs(vF)));const was=d.drifting;d.drifting=Math.abs(d.slip)>.2&&sp>11;if(d.drifting)d.driftT+=dt;else d.driftT=0;
   const kmh=Math.abs(vF)*3.6,GB=[0,40,75,110,150,195,260];let gr=1;while(gr<6&&kmh>GB[gr])gr++;d.gear=vF<-.5?'R':gr;const lo=GB[gr-1],hi=GB[gr];d.rpm=Math.round(1000+clamp((kmh-lo)/(hi-lo),0,1)*6800*(gr===1?1:.85)+(gr>1?900:0)+(inp.throttle&&kmh<5?2500:0));
   d.tcs=inp.throttle&&vF<18&&inp.throttle>.8;d.abs=inp.brake&&vF>12;return{driftStart:!was&&d.drifting,driftEnd:was&&!d.drifting}};
  d.place=(x,z,h)=>{d.x=x;d.z=z;d.h=h;d.vx=d.vz=0;d.yaw=0};return d};

 /* ---------------- chase camera ---------------- */
 const cam={p:new V3(),v:new V3(),l:new V3(),init:false,fov:65,roll:0};nr.cam=cam;
 cam.chase=function(car,dt,o){o=o||{};const d=o.dist||6.2,hgt=o.h||2.1,sp=clamp(nr.speed,0,1),ni=nr.nitro;const g=car.g,h=g.rotation.y;const fx=Math.sin(h),fz=Math.cos(h);
  const tp=new V3(g.position.x-fx*(d+sp*1.2),g.position.y+hgt+sp*.25,g.position.z-fz*(d+sp*1.2));if(!cam.init){cam.p.copy(tp);cam.v.set(0,0,0);cam.l.copy(g.position);cam.pt=tp.clone();cam.init=true}
  const vt=tp.clone().sub(cam.pt).divideScalar(Math.max(dt,1e-3));cam.pt.copy(tp);if(vt.length()>120)vt.set(0,0,0);
  const k=o.k||30,dmp=2*Math.sqrt(k);const ax=(tp.x-cam.p.x)*k-(cam.v.x-vt.x)*dmp,ay=(tp.y-cam.p.y)*k-(cam.v.y-vt.y)*dmp,az=(tp.z-cam.p.z)*k-(cam.v.z-vt.z)*dmp;cam.v.x+=ax*dt;cam.v.y+=ay*dt;cam.v.z+=az*dt;cam.p.addScaledVector(cam.v,dt);
  const lt=new V3(g.position.x+fx*4.5,g.position.y+.9,g.position.z+fz*4.5);cam.l.lerp(lt,Math.min(1,dt*12));C.position.copy(cam.p);
  if(ni>0){C.position.x+=(Math.random()-.5)*.05*ni;C.position.y+=(Math.random()-.5)*.05*ni}C.lookAt(cam.l);
  cam.roll+=((o.yaw||0)*-.05*Math.min(1,sp*1.5)-cam.roll)*Math.min(1,dt*4);C.rotateZ(cam.roll);
  const ft=(o.fov0||65)+sp*17+ni*10;cam.fov+=(ft-cam.fov)*Math.min(1,dt*4);if(Math.abs(C.fov-cam.fov)>.02){C.fov=cam.fov;C.updateProjectionMatrix()}};
 cam.reset=()=>{cam.init=false};
 nr.fov=function(dt,base){const ft=(base||65)+clamp(nr.speed,0,1)*17+nr.nitro*10;cam.fov+=(ft-cam.fov)*Math.min(1,dt*4);if(Math.abs(C.fov-cam.fov)>.02){C.fov=cam.fov;C.updateProjectionMatrix()}};
 nr.gearbox=function(kmh,th){const GB=[0,40,75,110,150,195,260];let g=1;while(g<6&&kmh>GB[g])g++;const lo=GB[g-1],hi=GB[g];return{gear:g,rpm:Math.round(1000+clamp((kmh-lo)/(hi-lo),0,1)*6800*(g===1?1:.85)+(g>1?900:0)+(th&&kmh<5?2500:0))}};
 nr.ghostify=function(car,col){car.g.traverse(m=>{if(m.material){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=Math.min(m.material.opacity,.28);m.material.depthWrite=false;if(m.material.color&&col!=null)m.material.color.setHex(col)}m.userData.mivS=1;m.castShadow=false})};

 /* ---------------- sparks and tyre trails ---------------- */
 const SPN=160,spG=new THREE.BoxGeometry(.04,.04,.4,1,1,2),spM=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});let spI=null,spk=[],spi=0;const dmS=new THREE.Object3D();
 nr.sparks=function(p,v,col,n){if(!spI){spI=new THREE.InstancedMesh(spG,spM,SPN);spI.frustumCulled=false;noSh(spI);S.add(spI);for(let i=0;i<SPN;i++){spk.push({p:new V3(),v:new V3(),l:0});dmS.position.set(0,-99,0);dmS.updateMatrix();spI.setMatrixAt(i,dmS.matrix);spI.setColorAt(i,new THREE.Color(0))}}
  for(let k=0;k<(n||3);k++){const s=spk[spi=(spi+1)%SPN];s.p.copy(p);s.v.set(v.x+(Math.random()-.5)*4,1+Math.random()*2.5,v.z+(Math.random()-.5)*4);s.l=.25+Math.random()*.35;spI.setColorAt(spi,new THREE.Color(col||0xffc46b))}spI.instanceColor.needsUpdate=true};
 const TRN=LOWQ?120:260,trG=new THREE.PlaneGeometry(.26,.7);trG.rotateX(-Math.PI/2);const trM=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});let trI=null,trs=[],tri=0;const tcol=new THREE.Color();
 nr.trail=function(p,h,col){if(!trI){trI=new THREE.InstancedMesh(trG,trM,TRN);trI.frustumCulled=false;noSh(trI);S.add(trI);for(let i=0;i<TRN;i++){trs.push({l:0,c:new THREE.Color()});dmS.position.set(0,-99,0);dmS.updateMatrix();trI.setMatrixAt(i,dmS.matrix);trI.setColorAt(i,tcol.set(0))}}
  const i=tri=(tri+1)%TRN;dmS.position.set(p.x,.04,p.z);dmS.rotation.set(0,h,0);dmS.scale.set(1,1,1);dmS.updateMatrix();trI.setMatrixAt(i,dmS.matrix);trI.instanceMatrix.needsUpdate=true;trs[i].l=2.4;trs[i].c.set(col||PAL.magenta)};
 function stepFx(dt){if(spI){let any=false;for(let i=0;i<SPN;i++){const s=spk[i];if(s.l<=0)continue;any=true;s.l-=dt;s.v.y-=14*dt;s.p.addScaledVector(s.v,dt);if(s.p.y<.03){s.p.y=.03;s.v.y*=-.3}dmS.position.copy(s.p);dmS.lookAt(s.p.x+s.v.x,s.p.y+s.v.y,s.p.z+s.v.z);dmS.scale.setScalar(s.l>0?1:0);if(s.l<=0)dmS.position.y=-99;dmS.updateMatrix();spI.setMatrixAt(i,dmS.matrix)}if(any)spI.instanceMatrix.needsUpdate=true}
  if(trI){let any=false;for(let i=0;i<TRN;i++){const t=trs[i];if(t.l<=0)continue;any=true;t.l-=dt;trI.setColorAt(i,tcol.copy(t.c).multiplyScalar(Math.max(0,t.l/2.4)*.8))}if(any)trI.instanceColor.needsUpdate=true}}

 /* ---------------- audio: engine, nitro, tyres ---------------- */
 const au={on:false};nr.audio=au;
 au.start=function(){if(au.on)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o1=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o1.type='sawtooth';o2.type='square';o2.detune.value=-12;f.type='lowpass';f.frequency.value=600;g.gain.value=0;o1.connect(f);o2.connect(f);f.connect(g);g.connect(AC.destination);o1.start();o2.start();
  const n=AC.sampleRate*2,buf=AC.createBuffer(1,n,AC.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<n;i++)ch[i]=Math.random()*2-1;const mkN=(type,fr,q)=>{const s=AC.createBufferSource();s.buffer=buf;s.loop=true;const fi=AC.createBiquadFilter();fi.type=type;fi.frequency.value=fr;fi.Q.value=q;const gg=AC.createGain();gg.gain.value=0;s.connect(fi);fi.connect(gg);gg.connect(AC.destination);s.start();return{g:gg,f:fi}};
  au.o1=o1;au.o2=o2;au.f=f;au.g=g;au.sc=mkN('bandpass',2100,6);au.ni=mkN('highpass',1800,.7);au.wind=mkN('lowpass',500,.5);au.on=true}catch(e){}};
 au.set=function(rpm,th,slip,ni,spd){if(!au.on)return;const t=AC.currentTime,off=muted||paused;const fr=28+rpm/60*.55;au.o1.frequency.setTargetAtTime(fr,t,.04);au.o2.frequency.setTargetAtTime(fr*2.01,t,.04);au.f.frequency.setTargetAtTime(380+th*1700+rpm*.05,t,.06);
  au.g.gain.setTargetAtTime(off?0:.035+th*.045,t,.06);au.sc.g.gain.setTargetAtTime(off?0:clamp(slip,0,1)*.11,t,.05);au.sc.f.frequency.setTargetAtTime(1700+clamp(slip,0,1)*900,t,.05);au.ni.g.gain.setTargetAtTime(off?0:ni*.07,t,.08);au.wind.g.gain.setTargetAtTime(off?0:clamp(spd,0,1)*.05,t,.2)};
 au.stop=function(){if(au.on)au.set(800,0,0,0,0)};
 nr.chime=function(){beep(880,.09,'triangle',.07);setTimeout(()=>beep(1320,.12,'triangle',.07),80);setTimeout(()=>beep(1760,.18,'sine',.06),170)};

 /* ---------------- HUD: tach, minimap, drift panel, compass, dispatch ---------------- */
 let hudEl=null;const H={};nr.hud=H;
 H.make=function(o){o=o||{};if(hudEl)return H;const css=document.createElement('style');css.textContent=
  '#nrh{position:fixed;inset:0;pointer-events:none;z-index:4;font-family:Geist,system-ui,sans-serif;color:#e8f6ff}#nrh .tach{position:absolute;right:18px;bottom:18px;width:178px;height:178px}#nrh .tach svg{width:100%;height:100%;filter:drop-shadow(0 0 6px #22e6ff66)}'+
  '#nrh .spd{position:absolute;left:0;right:0;top:56px;text-align:center;font:700 40px/1 Geist Mono,monospace;color:#fff;text-shadow:0 0 12px #22e6ffaa}#nrh .unit{position:absolute;left:0;right:0;top:100px;text-align:center;font:600 10px Geist;letter-spacing:.2em;color:#8fdcff}#nrh .gear{position:absolute;left:0;right:0;top:118px;text-align:center;font:700 15px Geist Mono,monospace;color:#ff5af0}'+
  '#nrh .nb{position:absolute;right:30px;bottom:6px;width:118px;height:6px;border-radius:3px;background:#ffffff18;overflow:hidden}#nrh .nb i{display:block;height:100%;width:50%;background:linear-gradient(90deg,#8b5cff,#ff2fd6);box-shadow:0 0 10px #ff2fd6}#nrh .bdg{position:absolute;right:200px;bottom:22px;display:flex;flex-direction:column;gap:6px}#nrh .bdg span{font:700 10px Geist Mono,monospace;padding:3px 6px;border:1px solid #ffffff2a;border-radius:4px;color:#ffffff55}#nrh .bdg span.on{color:#ffb13b;border-color:#ffb13b;box-shadow:0 0 8px #ffb13b88}'+
  '#nrh .map{position:absolute;left:18px;bottom:18px;width:156px;height:156px;border-radius:50%;overflow:hidden;border:1px solid #22e6ff55;box-shadow:0 0 18px #22e6ff33,inset 0 0 30px #000;background:#0a0716cc}#nrh .map canvas{width:100%;height:100%}'+
  '#nrh .drift{position:absolute;left:18px;top:16px;display:flex;gap:12px;align-items:center;padding:10px 14px 10px 10px;background:#0a0716b8;border:1px solid #ff2fd655;border-radius:10px;box-shadow:0 0 16px #ff2fd622}#nrh .ring{width:54px;height:54px}#nrh .drift b{display:block;font:700 22px Geist Mono,monospace;color:#fff}#nrh .drift small{display:block;font:600 10px Geist;letter-spacing:.14em;color:#ff8bef;text-transform:uppercase}#nrh .drift em{font-style:normal;color:#9aa;font:500 11px Geist Mono,monospace}'+
  '#nrh .cmp{position:absolute;left:50%;top:14px;transform:translateX(-50%);width:min(420px,60vw);height:34px;border-radius:8px;background:#0a0716b8;border:1px solid #ffb13b55;overflow:hidden;box-shadow:0 0 14px #ffb13b22}#nrh .cmp .t{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:8px;font:700 12px Geist Mono,monospace;letter-spacing:.12em;color:#ffd38a}#nrh .cmp .mk{position:absolute;top:4px;bottom:4px;width:3px;background:#ffb13b;box-shadow:0 0 8px #ffb13b;border-radius:2px}#nrh .cmp .tk{position:absolute;bottom:0;width:1px;height:6px;background:#ffffff33}'+
  '#nrh .toast{position:absolute;right:18px;top:16px;width:min(330px,44vw);background:#0a0716e0;border:1px solid #22e6ff66;border-left:3px solid #22e6ff;border-radius:8px;padding:10px 12px;transform:translateX(120%);transition:transform .35s cubic-bezier(.2,.9,.2,1);box-shadow:0 0 22px #22e6ff22}#nrh .toast.on{transform:none}#nrh .toast .hd{display:flex;justify-content:space-between;font:700 10px Geist Mono,monospace;letter-spacing:.12em;color:#22e6ff}#nrh .toast .fr{font:700 13px Geist;color:#ff8bef;margin:6px 0 4px}#nrh .toast .tx{font:500 13px/1.4 Geist Mono,monospace;color:#e8f6ff;min-height:36px}'+
  '#nrh .big{position:absolute;left:50%;top:30%;transform:translate(-50%,-50%);font:900 clamp(34px,8vw,84px)/1 Geist,system-ui;letter-spacing:-.02em;color:#fff;text-shadow:0 0 24px #ff2fd6,0 0 6px #fff;opacity:0;text-align:center}#nrh .big small{display:block;font:600 14px Geist Mono,monospace;letter-spacing:.14em;color:#8fdcff;text-shadow:none;margin-top:8px}#nrh .big.on{animation:nrb 1.5s ease-out forwards}@keyframes nrb{0%{opacity:0;transform:translate(-50%,-40%) scale(.8)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.05)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-58%)}}'+
  '@media (max-width:640px),(max-height:480px){#nrh .tach{width:120px;height:120px;right:8px;bottom:auto;top:52px}#nrh .spd{top:36px;font-size:26px}#nrh .unit{top:64px}#nrh .gear{top:78px;font-size:12px}#nrh .nb{right:14px;top:176px;bottom:auto;width:96px}#nrh .bdg{display:none}#nrh .map{width:96px;height:96px;left:8px;top:52px;bottom:auto}#nrh .drift{top:auto;bottom:118px;left:8px;padding:6px 10px 6px 6px}#nrh .ring{width:38px;height:38px}#nrh .drift b{font-size:16px}#nrh .cmp{top:8px;height:28px}#nrh .toast{top:auto;bottom:118px;right:8px;width:56vw}}@media (max-height:480px) and (min-width:641px){#nrh .tach{top:34px;transform:scale(.84);transform-origin:100% 0}#nrh .nb{top:138px}#nrh .toast{width:min(330px,44vw);top:16px;bottom:auto}}';document.head.appendChild(css);
  hudEl=document.createElement('div');hudEl.id='nrh';const TAU2=2*Math.PI*70;
  hudEl.innerHTML='<div class="tach"><svg viewBox="0 0 180 180"><circle cx="90" cy="90" r="70" fill="#0a0716cc" stroke="#ffffff14" stroke-width="2"/><circle class="bg" cx="90" cy="90" r="70" fill="none" stroke="#ffffff1c" stroke-width="9" stroke-dasharray="'+(TAU2*.75)+' '+TAU2+'" transform="rotate(135 90 90)"/><circle class="rl" cx="90" cy="90" r="70" fill="none" stroke="#ff2a3d" stroke-width="9" stroke-dasharray="'+(TAU2*.12)+' '+TAU2+'" stroke-dashoffset="'+(-TAU2*.63)+'" transform="rotate(135 90 90)" opacity=".55"/><circle class="rpm" cx="90" cy="90" r="70" fill="none" stroke="#22e6ff" stroke-width="9" stroke-linecap="round" stroke-dasharray="0 '+TAU2+'" transform="rotate(135 90 90)"/></svg><div class="spd">0</div><div class="unit">KM/H</div><div class="gear">AUTO · 1</div></div>'+
   '<div class="nb"><i></i></div><div class="bdg"><span class="tcs">TCS</span><span class="abs">ABS</span></div>'+(o.map!==false?'<div class="map"><canvas width="240" height="240"></canvas></div>':'')+(o.drift?'<div class="drift"><svg class="ring" viewBox="0 0 60 60"><circle cx="30" cy="30" r="25" fill="none" stroke="#ffffff1c" stroke-width="5"/><circle class="mr" cx="30" cy="30" r="25" fill="none" stroke="#ff2fd6" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 158" transform="rotate(-90 30 30)"/><text class="mx" x="30" y="36" text-anchor="middle" fill="#fff" font-family="Geist Mono,monospace" font-weight="700" font-size="16">x1</text></svg><div><small>Drift</small><b class="dc">0</b><em class="db">combo 0 · best 0</em></div></div>':'')+
   (o.compass?'<div class="cmp"><div class="tks"></div><div class="mk"></div><div class="t">—</div></div>':'')+'<div class="toast"><div class="hd"><span class="ln">INCOMING</span><span>●</span></div><div class="fr"></div><div class="tx"></div></div><div class="big"></div>';
  document.body.appendChild(hudEl);H.el=hudEl;H.rpmC=hudEl.querySelector('.rpm');H.TAU2=TAU2;H.spd=hudEl.querySelector('.spd');H.gear=hudEl.querySelector('.gear');H.nb=hudEl.querySelector('.nb i');H.tcs=hudEl.querySelector('.tcs');H.abs=hudEl.querySelector('.abs');
  H.cv=hudEl.querySelector('.map canvas');H.dc=hudEl.querySelector('.dc');H.db=hudEl.querySelector('.db');H.mr=hudEl.querySelector('.mr');H.mx=hudEl.querySelector('.mx');H.cmp=hudEl.querySelector('.cmp');H.toastEl=hudEl.querySelector('.toast');H.bigEl=hudEl.querySelector('.big');
  if(H.cmp){const tk=H.cmp.querySelector('.tks');for(let i=0;i<24;i++){const t=document.createElement('i');t.className='tk';t.style.left=(i/24*100)+'%';tk.appendChild(t)}}
  const h2=document.getElementById('hud2');if(h2)h2.style.visibility='hidden';return H};
 H.show=function(v){if(hudEl)hudEl.style.display=v?'block':'none'};
 H.set=function(d){if(!hudEl)return;const k=clamp((d.rpm-800)/7800,0,1);H.rpmC.setAttribute('stroke-dasharray',(H.TAU2*.75*k)+' '+H.TAU2);H.rpmC.setAttribute('stroke',k>.84?'#ff2a3d':d.nitro?'#ff2fd6':'#22e6ff');H.spd.textContent=Math.round(d.kmh);H.gear.textContent=(d.gear==='R'?'R':'AUTO · '+d.gear);H.nb.style.width=Math.round(d.charge*100)+'%';H.tcs.className='tcs'+(d.tcs?' on':'');H.abs.className='abs'+(d.abs?' on':'')};
 /* map: pts = [[x,z]...] closed polyline, or a draw(ctx, worldToMap) callback */
 let mapBase=null;H.mapPath=function(paths,scale,w){if(!H.cv)return;mapBase={paths:paths,scale:scale||1.4,w:w}};
 H.map=function(px,pz,h,tgt,extra){if(!H.cv||!mapBase)return;const x=H.cv.getContext('2d'),W=240,sc=mapBase.scale;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,W);x.translate(W/2,W/2);x.rotate(h+Math.PI);x.scale(sc,sc);x.translate(-px,-pz);
  x.strokeStyle='#2c2448';x.lineWidth=mapBase.w||14;x.lineCap='round';x.lineJoin='round';mapBase.paths.forEach(pp=>{x.beginPath();pp.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke()});x.strokeStyle='#22e6ff88';x.lineWidth=2/sc;mapBase.paths.forEach(pp=>{x.beginPath();pp.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke()});
  if(extra)extra(x,sc);x.setTransform(1,0,0,1,0,0);
  if(tgt){const dx=tgt[0]-px,dz=tgt[1]-pz,c=Math.cos(h+Math.PI),s=Math.sin(h+Math.PI);let mx=(dx*c-dz*s)*sc,my=(dx*s+dz*c)*sc;const L=Math.hypot(mx,my),R2=W/2-14;if(L>R2){mx*=R2/L;my*=R2/L}x.fillStyle='#ffb13b';x.shadowColor='#ffb13b';x.shadowBlur=12;x.beginPath();x.arc(W/2+mx,W/2+my,8,0,TAU);x.fill();x.shadowBlur=0}
  x.fillStyle='#ff2fd6';x.shadowColor='#ff2fd6';x.shadowBlur=10;x.beginPath();x.moveTo(W/2,W/2-12);x.lineTo(W/2+8,W/2+9);x.lineTo(W/2,W/2+4);x.lineTo(W/2-8,W/2+9);x.closePath();x.fill();x.shadowBlur=0};
 H.drift=function(m,cur,combo,best){if(!H.dc)return;H.dc.textContent=Math.round(cur);H.db.textContent='combo '+Math.round(combo)+' · best '+Math.round(best);H.mx.textContent='x'+m;H.mr.setAttribute('stroke-dasharray',(158*((cur%1000)/1000))+' 158')};
 H.compass=function(label,dist,bearing){if(!H.cmp)return;H.cmp.querySelector('.t').textContent=label+' • '+Math.round(dist)+' M';const b=((bearing+Math.PI)%(TAU)+TAU)%TAU-Math.PI;H.cmp.querySelector('.mk').style.left=(50+clamp(b/(Math.PI/2),-1,1)*46)+'%'};
 let tw=null;H.toast=function(sender,text,link,ms){if(!H.toastEl)return;const e=H.toastEl;e.querySelector('.ln').textContent='INCOMING • LINK '+(link||(100+Math.random()*90|0)+'.'+(Math.random()*99|0)+'.'+(Math.random()*99|0));e.querySelector('.fr').textContent=sender;const tx=e.querySelector('.tx');tx.textContent='';e.classList.add('on');clearInterval(tw);let i=0;tw=setInterval(()=>{tx.textContent=text.slice(0,++i);if(i%3===0)beep(1900,.01,'square',.012);if(i>=text.length)clearInterval(tw)},28);clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms||5200)};
 H.big=function(t,sub,col){if(!H.bigEl)return;H.bigEl.innerHTML=t+(sub?'<small>'+sub+'</small>':'');H.bigEl.style.textShadow='0 0 24px '+(col||'#ff2fd6')+',0 0 6px #fff';H.bigEl.classList.remove('on');void H.bigEl.offsetWidth;H.bigEl.classList.add('on')};

 /* ---------------- touch driving pad ---------------- */
 nr.pad=function(o){o=o||{};const st={steer:0,gas:0,brake:0,hand:0,nitro:0};const css=document.createElement('style');css.textContent='#nrp{position:fixed;left:0;right:0;bottom:0;height:110px;z-index:5;pointer-events:none;display:none}#nrp button{position:absolute;bottom:14px;pointer-events:auto;border-radius:14px;border:1px solid #ffffff2a;background:#0a0716c8;color:#e8f6ff;font:700 12px Geist Mono,monospace;letter-spacing:.08em;touch-action:none;user-select:none;-webkit-user-select:none}#nrp button.on{background:#22e6ff33;border-color:#22e6ff;box-shadow:0 0 14px #22e6ff66}#nrp .L{left:12px;width:74px;height:74px}#nrp .R{left:94px;width:74px;height:74px}#nrp .G{right:12px;width:86px;height:86px;border-color:#9dff3c88}#nrp .B{right:106px;width:66px;height:66px}#nrp .D{right:106px;bottom:88px;width:66px;height:44px}#nrp .N{right:12px;bottom:108px;width:86px;height:44px;border-color:#ff2fd688;color:#ff8bef}#nrp .X{left:12px;bottom:96px;width:44px;height:36px}@media (hover:none),(max-width:820px){#nrp{display:block}}';document.head.appendChild(css);
  const el=document.createElement('div');el.id='nrp';const defs=[['L','◀',v=>st.steer=v?-1:(st.steer<0?0:st.steer)],['R','▶',v=>st.steer=v?1:(st.steer>0?0:st.steer)]];if(o.gas!==false)defs.push(['G','GAS',v=>st.gas=v]);if(o.brake!==false)defs.push(['B','BRAKE',v=>st.brake=v]);if(o.drift!==false)defs.push(['D','DRIFT',v=>st.hand=v]);if(o.nitro!==false)defs.push(['N','NITRO',v=>st.nitro=v]);if(o.onReset)defs.push(['X','↺',v=>{if(v)o.onReset()}]);
  defs.forEach(d=>{const b=document.createElement('button');b.className=d[0];b.textContent=d[1];const on=e=>{e.preventDefault();e.stopPropagation();b.classList.add('on');d[2](1)},off=e=>{e.preventDefault();e.stopPropagation();b.classList.remove('on');d[2](0)};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off);el.appendChild(b)});document.body.appendChild(el);st.el=el;
  addEventListener('keydown',e=>{if(paused)return;if(e.code==='KeyR'&&o.onReset&&!e.repeat)o.onReset();if(e.code==='KeyM'&&!e.repeat){muted=!muted;if(MIV._mus&&MIV._mus.sync)MIV._mus.sync()}});
  st.read=function(){const k=keys;return{throttle:Math.max(st.gas,k.ArrowUp||k.KeyW?1:0),brake:Math.max(st.brake,k.ArrowDown||k.KeyS?1:0),steer:clamp(st.steer+((k.ArrowRight||k.KeyD)?1:0)-((k.ArrowLeft||k.KeyA)?1:0),-1,1),hand:st.hand||k.Space?1:0,nitro:st.nitro||k.ShiftLeft||k.ShiftRight?1:0}};st.show=v=>el.style.display=v?'':'none';return st};

 /* ---------------- per-frame tick ---------------- */
 let last=performance.now();const prevPre=MIV._pre;MIV._pre=function(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;if(!paused){stepFx(dt);if(nr._beacon)nr._beacon.color.setHex(Math.sin(now/300)>.2?PAL.red:0x330008)}if(prevPre)prevPre()};
 return nr})();

/* ===== AX: arcade kit (characters, guns, world collision, rays, input with mouse look and touch, FX, sound, HUD, modes, countdown, coins) =====
   Characters face +z; heading h turns them (h grows = turning left), the same convention as NR. */
const AX=(function(){
 const V3=THREE.Vector3,TAU=Math.PI*2,cl=NR.clamp,lp=NR.lerp,ax={};const DN=new V3(0,-1,0);
 const noS=m=>{m.traverse(o=>o.userData.mivS=1);return m};ax.noS=noS;
 const angD=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));ax.angD=angD;
 ax.fwd=(h,o)=>(o||new V3()).set(Math.sin(h),0,Math.cos(h));
 /* ---- geometry: merge many coloured parts into one mesh ---- */
 ax.bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d,1,1,2);
 const cy=(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,s||10);ax.cy=cy;
 ax.merge=function(parts){const P=[],N=[],K=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),c=new THREE.Color();
  parts.forEach(p=>{const g=p[0].index?p[0].toNonIndexed():p[0].clone(),t=p[2]||[0,0,0],r=p[3]||[0,0,0],s=p[4]||[1,1,1];m.compose(new V3(t[0],t[1],t[2]),q.setFromEuler(e.set(r[0],r[1],r[2])),new V3(s[0],s[1],s[2]));g.applyMatrix4(m);
   const a=g.attributes.position.array,b=g.attributes.normal.array;c.set(p[1]);for(let i=0;i<a.length;i+=3){P.push(a[i],a[i+1],a[i+2]);N.push(b[i],b[i+1],b[i+2]);K.push(c.r,c.g,c.b)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));return g};
 ax.vm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.05});ax.mm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.6});ax.gm=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
 ax.mesh=(parts,mt)=>new THREE.Mesh(ax.merge(parts),mt||ax.vm);
 /* instanced copies: items [x,y,z,ry,sx,sy,sz] */
 ax.inst=function(geo,mt,items,cols){const im=new THREE.InstancedMesh(geo,mt,Math.max(1,items.length)),d=new THREE.Object3D(),c=new THREE.Color();items.forEach((q,i)=>{d.position.set(q[0],q[1],q[2]);d.rotation.set(0,q[3]||0,0);d.scale.set(q[4]==null?1:q[4],q[5]==null?(q[4]==null?1:q[4]):q[5],q[6]==null?(q[4]==null?1:q[4]):q[6]);d.updateMatrix();im.setMatrixAt(i,d.matrix);if(cols)im.setColorAt(i,c.set(cols[i%cols.length]))});im.count=items.length;im.frustumCulled=false;S.add(im);return im};
 /* a sky dome with a sun, clouds and a horizon glow; stays centred on the camera */
 ax.sky=function(o){const m=new THREE.Mesh(new THREE.SphereGeometry(480,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color(o.top)},b:{value:new THREE.Color(o.mid)},c:{value:new THREE.Color(o.hor)},s:{value:new V3(...o.sun).normalize()},sc:{value:new THREE.Color(o.sunC||0xffffff)},ss:{value:o.size||.9985},cl:{value:o.clouds==null?.5:o.clouds},t:{value:0}},
   vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform vec3 a,b,c,s,sc;uniform float ss,cl,t;varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float v=0.,k=.5;for(int i=0;i<4;i++){v+=k*n(p);p*=2.1;k*=.5;}return v;}void main(){vec3 q=normalize(d);float y=max(q.y,0.);vec3 col=mix(c,b,smoothstep(0.,.22,y));col=mix(col,a,smoothstep(.16,.75,y));float m=max(dot(q,s),0.);col+=sc*(pow(m,8.)*.22+pow(m,60.)*.35);if(q.y>.02){vec2 u=q.xz/(q.y+.18)*1.6+t*.01;float f=smoothstep(.5,.85,fb(u));col=mix(col,mix(sc,vec3(1.),.45),f*cl*smoothstep(.02,.2,q.y));}col=mix(col,sc,smoothstep(ss,ss+.0006,m));gl_FragColor=vec4(col,1.);}'}));
  m.frustumCulled=false;m.renderOrder=-10;noS(m);S.add(m);MIV.look.sky=false;S.background=new THREE.Color(o.hor);ax._sky=m;return m};
 /* reflections drawn from a small painted panorama */
 ax.env=function(draw){try{const t=NR.cv(512,256,draw);t.mapping=THREE.EquirectangularReflectionMapping;const pm2=new THREE.PMREMGenerator(R);S.environment=pm2.fromEquirectangular(t).texture;pm2.dispose()}catch(e){}};
 ax.envSky=(a,b,g,sun)=>ax.env((x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,a);q.addColorStop(.48,b);q.addColorStop(.52,g);q.addColorStop(1,g);x.fillStyle=q;x.fillRect(0,0,w,h);const r=x.createRadialGradient(w*.3,h*.3,0,w*.3,h*.3,60);r.addColorStop(0,sun);r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,w,h)});
 /* tiled facade that keeps its scale on stretched instanced boxes */
 ax.facade=function(tex,tw,th,o,em){tex.wrapS=tex.wrapT=THREE.RepeatWrapping;const m=new THREE.MeshStandardMaterial(Object.assign({map:tex,roughness:.75},o||{}));if(em){em.wrapS=em.wrapT=THREE.RepeatWrapping;m.emissiveMap=em}
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n#if defined(USE_INSTANCING)&&defined(USE_UV)\n vec2 axS=vec2(abs(normal.x)>.5?length(instanceMatrix[2].xyz):length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));vUv*=axS/vec2('+tw.toFixed(2)+','+th.toFixed(2)+');if(abs(normal.y)>.5)vUv=vec2(.002);\n#endif')};m.customProgramCacheKey=()=>'fac'+tw+'_'+th;return m};

 /* ---- guns: grip at the origin, barrel along +z ---- */
 ax.gun=function(type,acc){const a=acc||0x22e6ff,D1=0x1a1d24,D2=0x2c313c,b=ax.bx,rx=[Math.PI/2,0,0];let p,mz,fore,glow;
  if(type==='shotgun'){p=[[b(.055,.08,.34),D1,[0,.05,.08]],[cy(.02,.02,.5,12),D2,[0,.075,.45],rx],[cy(.024,.024,.4,12),D1,[0,.03,.4],rx],[b(.06,.055,.18),0x6b4326,[0,.03,.38]],[b(.045,.11,.07),0x6b4326,[0,-.03,-.03],[.35,0,0]],[b(.045,.1,.24),0x6b4326,[0,.02,-.2],[.1,0,0]],[b(.012,.02,.02),0xffffff,[0,.105,.66]]];mz=[0,.075,.72];fore=[0,.01,.38];glow=[[b(.058,.012,.1),a,[0,.075,.08]]]}
  else if(type==='pistol'){p=[[b(.036,.045,.2),D2,[0,.045,.06]],[b(.032,.035,.16),D1,[0,.015,.06]],[b(.034,.12,.05),D1,[0,-.045,-.01],[.18,0,0]],[cy(.012,.012,.04,8),0x000000,[0,.05,.17],rx]];mz=[0,.05,.2];fore=[.02,-.02,.02];glow=[[b(.038,.008,.08),a,[0,.05,.05]]]}
  else{p=[[b(.05,.085,.36),D1,[0,.045,.08]],[b(.056,.05,.24),D2,[0,.05,.36]],[cy(.013,.013,.22,10),0x0c0d10,[0,.055,.56],rx],[cy(.02,.02,.07,10),D2,[0,.055,.66],rx],[b(.034,.15,.07),D2,[0,-.055,.13],[-.22,0,0]],[b(.038,.11,.05),D1,[0,-.04,-.04],[.3,0,0]],[b(.04,.06,.2),D1,[0,.035,-.19]],[b(.044,.11,.05),D2,[0,.015,-.29]],[b(.02,.03,.2),D2,[0,.1,.1]],[cy(.024,.024,.09,12),D1,[0,.135,.08],rx]];mz=[0,.055,.71];fore=[0,.02,.36];glow=[[b(.058,.01,.18),a,[0,.03,.34]],[cy(.018,.018,.092,12),a,[0,.135,.08],rx]]}
  const g=new THREE.Group();g.add(ax.mesh(p,ax.mm));g.add(noS(ax.mesh(glow,ax.gm)));g.muz=new V3(...mz);g.fore=new V3(...fore);return g};

 /* ---- jointed character ---- */
 const LA=.29,LB=.28,TA=.45,TB=.44;const _t=new V3(),_p=new V3(),_e=new V3(),_f=new V3(),_q=new THREE.Quaternion();
 ax.ik=function(a,x,y,z,px,py,pz){_t.set(x,y,z).sub(a.up.position);const d=cl(_t.length(),.1,LA+LB-.004);_t.normalize();_p.set(px,py,pz);_p.addScaledVector(_t,-_p.dot(_t)).normalize();const ca=cl((LA*LA+d*d-LB*LB)/(2*LA*d),-1,1),sa=Math.sqrt(1-ca*ca);_e.copy(_t).multiplyScalar(LA*ca).addScaledVector(_p,LA*sa);
  a.up.quaternion.setFromUnitVectors(DN,_f.copy(_e).normalize());_f.copy(_t).multiplyScalar(d).sub(_e).normalize().applyQuaternion(_q.copy(a.up.quaternion).invert());a.lo.quaternion.setFromUnitVectors(DN,_f)};
 ax.men=[];
 ax.man=function(o){o=o||{};const g=new THREE.Group();g.rotation.order='YXZ';S.add(g);const sk=o.skin||0xc98b5e,jk=o.jacket||0x2f3a55,sh=o.shirt||0xe8e8ea,pn=o.pants||0x232838,so=o.shoes||0x15171c,st=o.stick,k=st?.42:o.slim?.88:1,sp=(r,a,b)=>new THREE.SphereGeometry(r,a||14,b||10);
  const T=new THREE.Group();T.position.y=.93;g.add(T);const prof=[[0,0],[.15,0],[.165,.07],[.145,.2],[.185,.35],[.195,.43],[.14,.51],[.06,.55],[.052,.62]].map(p=>new THREE.Vector2(p[0]*(st?.5:k),p[1]));
  const tp=[[new THREE.LatheGeometry(prof,16),jk,0,0,[1,1,st?1:.68]]];
  if(!st){tp.push([sp(.15),pn,[0,.0,0],0,[1.02,.75,.74]],[cy(.156,.158,.045,16),0x14161b,[0,.045,0],0,[k,1,.7]],[ax.bx(.05,.04,.02),0xc9b27a,[0,.045,.112*k]],[ax.bx(.1,.34,.02),sh,[0,.3,.121*k],[-.08,0,0]]);
   if(o.vest)tp.push([ax.bx(.34*k,.34,.29),o.vest,[0,.29,0]],[ax.bx(.09,.09,.05),0x20242c,[-.09,.2,.16]],[ax.bx(.09,.09,.05),0x20242c,[.03,.2,.16]],[ax.bx(.26,.2,.1),0x20242c,[0,.32,-.18]]);
   if(o.coat)tp.push([new THREE.LatheGeometry([[.2,0],[.17,.35],[.155,.5]].map(p=>new THREE.Vector2(p[0]*k,p[1])),16,.5,TAU-1),jk,[0,-.42,0],0,[1,1,.75]]);if(o.tie)tp.push([ax.bx(.035,.26,.015),o.tie,[0,.33,.137*k],[-.08,0,0]])}
  T.add(new THREE.Mesh(ax.merge(tp),ax.vm));if(o.glow)T.add(noS(ax.mesh([[ax.bx(.012,.36,.012),o.glow,[.08,.29,.135]],[ax.bx(.012,.36,.012),o.glow,[-.08,.29,.135]],[ax.bx(.24,.014,.014),o.glow,[0,.4,-.14]]],ax.gm)));
  const Hd=new THREE.Group();Hd.position.y=.6;T.add(Hd);const hr=o.hair==null?0x2a1d15:o.hair,hp=st?[[sp(.17,20,16),sk,[0,.17,0]]]:[[sp(.112,18,14),sk,[0,.125,0],0,[.92,1.14,1]],[cy(.05,.055,.1,12),sk,[0,0,0]],[sp(.02,8,6),sk,[0,.11,.112],0,[.8,1.2,1]],[sp(.022,8,6),sk,[.103,.12,0]],[sp(.022,8,6),sk,[-.103,.12,0]],[sp(.014,8,6),0x15161a,[.04,.142,.098]],[sp(.014,8,6),0x15161a,[-.04,.142,.098]]];
  if(!st&&o.style!=='bald'&&!o.helmet){const s=o.style;hp.push([new THREE.SphereGeometry(.12,18,10,0,TAU,0,1.75),hr,[0,.14,-.012],[-.42,0,0],[.96,1.12,1.02]]);if(s==='long')hp.push([ax.cy(.1,.085,.24,14),hr,[0,.04,-.055],0,[1,1,.6]]);if(s==='mohawk')for(let i=0;i<5;i++)hp.push([ax.bx(.02,.09,.05),o.glow||0xff2fd6,[0,.27-Math.abs(i-1.5)*.02,.07-i*.045],[-.25*i+.3,0,0]]);if(s==='bun')hp.push([sp(.05),hr,[0,.2,-.13]])}
  if(o.helmet)hp.push([new THREE.SphereGeometry(.14,20,12,0,TAU,0,1.72),o.helmet,[0,.135,0],[-.1,0,0],[.95,1.1,1.05]],[ax.bx(.2,.03,.09),o.helmet,[0,.17,.12]]);if(o.cap)hp.push([new THREE.SphereGeometry(.124,18,10,0,TAU,0,1.45),o.cap,[0,.15,0],[-.12,0,0],[.98,1.1,1.05]],[ax.bx(.15,.014,.11),o.cap,[0,.185,.15],[.12,0,0]]);
  Hd.add(new THREE.Mesh(ax.merge(hp),ax.vm));if(o.visor)Hd.add(noS(ax.mesh([[ax.bx(.19,.045,.03),o.visor,[0,.142,.1]]],ax.gm)));if(o.shades)Hd.add(ax.mesh([[ax.bx(.085,.04,.02),0x0a0a0c,[.045,.142,.106]],[ax.bx(.085,.04,.02),0x0a0a0c,[-.045,.142,.106]],[ax.bx(.2,.01,.02),0x0a0a0c,[0,.156,.1]]],ax.mm));
  const w=st?.6:1,mk=(parent,x,y,z,L,parts)=>{const G=new THREE.Group();G.position.set(x,y,z);parent.add(G);G.add(new THREE.Mesh(ax.merge(parts),ax.vm));return G};
  const slv=o.bare?sk:jk;const arms=[-1,1].map(s=>{const up=mk(T,s*(st?.13:.205*k),st?.5:.45,0,LA,[[sp(.062*w),jk,0],[cy(.056*w,.044*w,LA),o.bare==='all'?sk:jk,[0,-LA/2,0]],[sp(.045*w),slv,[0,-LA,0]]]);const lo=mk(up,0,-LA,0,LB,[[cy(.043*w,.034*w,LB),slv,[0,-LB/2,0]],[sp(.044*w),o.gloves||sk,[0,-LB-.02,0],0,[.8,1.25,1]]]);return{up:up,lo:lo,s:s}});
  const legs=[-1,1].map(s=>{const up=mk(g,s*(st?.07:.088*k),.93,0,TA,[[sp(.085*w),pn,0],[cy(.083*w,.06*w,TA),pn,[0,-TA/2,0]],[sp(.06*w),pn,[0,-TA,0]]]);const lo=mk(up,0,-TA,0,TB,[[cy(.058*w,.042*w,TB),o.shorts?sk:pn,[0,-TB/2+.02,0]],[sp(.055,12,8),so,[0,-TB+.02,.045],0,[1,.72,1.9]]]);return{up:up,lo:lo,s:s}});
  const blob=new THREE.Mesh(new THREE.PlaneGeometry(.9,.9),new THREE.MeshBasicMaterial({map:NR.tex.grad,color:0,transparent:true,opacity:.42,depthWrite:false}));blob.rotation.x=-Math.PI/2;blob.position.y=.02;noS(blob);g.add(blob);
  const m={g:g,T:T,head:Hd,arms:arms,legs:legs,blob:blob,ph:Math.random()*6,hold:null,aimK:0,kick:0,sp:0,deadT:0,dead:false,punch:0,h:1.75};
  m.give=function(type,acc){if(m.hold)T.remove(m.hold);m.hold=null;if(!type)return;m.hold=type.isObject3D?type:ax.gun(type,acc);m.hold.rotation.order='YXZ';T.add(m.hold)};
  m.muzzle=o2=>m.hold.localToWorld((o2||new V3()).copy(m.hold.muz));
  m.upd=function(dt,s){s=s||{};if(m.dead){m.deadT+=dt;const kk=Math.min(1,m.deadT*2.6),e=1-(1-kk)*(1-kk);g.rotation.x=-1.5*e*(m.fallS||1);g.position.y=(m.baseY||0)+.13*e;legs.forEach((l,i)=>{l.up.rotation.x=-.5*e*(i?1:.3);l.lo.rotation.x=.8*e*(i?1:.4)});arms.forEach((a,i)=>{a.up.rotation.set(-1.2*e,0,(i?1:-1)*.9*e);a.lo.rotation.set(-.3,0,0)});blob.visible=false;if(m.deadT>3)g.position.y-=(m.deadT-3)*.5;return}
   m.sp+=((s.spd||0)-m.sp)*Math.min(1,dt*12);const v=m.sp,A=Math.min(1,v/2.2),run=cl((v-2.4)/3.2,0,1),dir=s.back?-1:1;m.ph+=dt*(3.6+v*1.45)*(v>.1?1:0)*dir;const sw=(.5+run*.42)*A;
   legs.forEach((l,i)=>{const q=m.ph+(i?Math.PI:0),c=s.crouch?.7:0;l.up.rotation.x=-Math.sin(q)*sw-c-(s.air?.5*(i?1:.2):0);l.lo.rotation.x=(.08+Math.max(0,Math.cos(q))*(.75+run*.75))*A+c*1.7+(s.air?.8:0);l.up.rotation.z=l.s*.02});
   const cr=s.crouch?.32:0;T.position.y=lp(T.position.y,.93-cr+Math.abs(Math.sin(m.ph))*.035*A-(run*.03),Math.min(1,dt*14));legs.forEach(l=>l.up.position.y=T.position.y);T.rotation.x=run*.16+(s.crouch?.25:0);T.rotation.y=Math.sin(m.ph)*.1*A*(m.hold?.3:1);T.rotation.z=(s.lean||0)*.1;Hd.rotation.x=-T.rotation.x*.7-(s.pitch||0)*.45;
   m.aimK+=((s.aim?1:0)-m.aimK)*Math.min(1,dt*14);m.kick=Math.max(0,m.kick-dt*7);m.punch=Math.max(0,m.punch-dt*3.2);
   if(m.custom){m.custom(m,dt,s)}
   else if(m.hold&&!m.hide){const K=m.aimK,hd=m.hold,pt=(s.pitch||0)*K,b=Math.sin(m.ph*2)*.015*A;hd.position.set(lp(-.13,-.1,K),lp(.2,.44,K)+b+Math.sin(performance.now()/700)*.004+pt*.12,lp(.2,.3,K)-m.kick*.06);hd.rotation.set(-pt+lp(.42,0,K)-m.kick*.12-T.rotation.x*K,lp(.75,0,K)-T.rotation.y*K,0);hd.updateMatrix();
    _f.set(0,-.03,-.02).applyMatrix4(hd.matrix);ax.ik(arms[0],_f.x,_f.y,_f.z,-.7,-1,-.3);const fo=new V3().copy(hd.fore).applyMatrix4(hd.matrix);ax.ik(arms[1],fo.x,fo.y,fo.z,.7,-1,-.1)}
   else arms.forEach((a,i)=>{const q=m.ph+(i?0:Math.PI);if(m.punch>0&&((m.pside||0)===i)){const e=Math.sin(Math.min(1,(1-m.punch)*1.6)*Math.PI);ax.ik(a,a.s*.1,.42,.2+e*.36,a.s,-.6,-.2);return}if(s.guard){ax.ik(a,a.s*.12,.42,.26,a.s,-1,0);return}if(s.hands){ax.ik(a,a.s*.22,.72+Math.sin(performance.now()/160+i)*.06,.1,a.s,0,-.3);return}
     a.up.rotation.set(Math.sin(q)*(-.55-run*.4)*A,0,a.s*(.1+run*.06));a.lo.rotation.set(-(.18+run*1.25)*(.3+A*.7),0,0)})};
  m.die=function(s){m.dead=true;m.deadT=0;m.fallS=s||1;m.baseY=g.position.y;if(m.hold)m.hold.visible=true};
  m.revive=function(){m.dead=false;m.deadT=0;g.rotation.x=0;blob.visible=true;g.visible=true};m.remove=()=>S.remove(g);return m};

 /* ---- day-time cars: side profile with cut wheel arches, tapered in plan and toward the roof. o: {type:'wedge'|'coupe'|'sedan'|'gt', color, stripe, num} ---- */
 const glassM=new THREE.MeshStandardMaterial({color:0x10161d,roughness:.08,metalness:.35,envMapIntensity:1.5}),wheelG={};
 const PROF={wedge:{L:4.3,W:1.86,wh:[1.32,-1.3],r:.335,b:[[-2.12,.42],[-2.14,.78],[-2.02,.9],[-1.1,.93],[.45,.8],[1.7,.62],[2.12,.5],[2.14,.36]],c:[[-1.55,.88],[-.75,1.2],[-.1,1.22],[.95,.74]],rf:[-.78,-.08]},
  coupe:{L:4.45,W:1.84,wh:[1.36,-1.32],r:.34,b:[[-2.2,.42],[-2.24,.72],[-2.12,.96],[-1.2,1],[.6,.96],[1.9,.86],[2.2,.72],[2.22,.4]],c:[[-1.5,.95],[-.85,1.34],[.05,1.36],[.82,.93]],rf:[-.86,.03]},
  sedan:{L:4.7,W:1.86,wh:[1.42,-1.4],r:.34,b:[[-2.32,.44],[-2.36,.78],[-2.28,1],[-1.35,1.02],[.75,.98],[2.1,.9],[2.34,.74],[2.34,.42]],c:[[-1.55,.98],[-1.05,1.46],[.2,1.48],[.98,.95]],rf:[-1.06,.18]},
  gt:{L:4.6,W:1.98,wh:[1.4,-1.36],r:.36,b:[[-2.2,.3],[-2.26,.7],[-2.1,.93],[-1.2,.98],[.55,.88],[1.8,.68],[2.24,.48],[2.3,.2]],c:[[-1.75,.9],[-.8,1.2],[.05,1.22],[1,.82]],rf:[-.84,.02]}};
 function hull(pts,w,z0,taper,belt,arch,r){const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(i>1&&i<pts.length-1){const n=pts[i+1],k=.22;s.lineTo(b[0]-(b[0]-a[0])*k,b[1]-(b[1]-a[1])*k);s.quadraticCurveTo(b[0],b[1],b[0]+(n[0]-b[0])*k,b[1]+(n[1]-b[1])*k)}else s.lineTo(b[0],b[1])}
  if(arch){const y=pts[pts.length-1][1];const y2=Math.min(y,pts[0][1]);arch.forEach(z=>{const R=r+.075,cyy=r,dy=Math.max(0,y2-cyy),dx=Math.sqrt(R*R-dy*dy),a0=Math.atan2(dy,dx);s.lineTo(z+dx,y2);s.absarc(z,cyy,R,a0,Math.PI-a0,false)})}s.closePath();
  const bv=.07,g0=new THREE.ExtrudeGeometry(s,{depth:w-bv*2,bevelEnabled:true,bevelSize:bv*.55,bevelThickness:bv,bevelSegments:2,curveSegments:8,steps:1});g0.translate(0,0,-(w-bv*2)/2);g0.rotateY(-Math.PI/2);const p=g0.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i),e=Math.max(0,Math.abs(z)-1.5);p.setX(i,p.getX(i)*(1-taper*Math.max(0,y-belt))*(1-e*e*.32))}g0.computeVertexNormals();return g0}
 const cols2=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),k=new THREE.Color(c);for(let i=0;i<n;i++){a[i*3]=k.r;a[i*3+1]=k.g;a[i*3+2]=k.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
 const hc={};
 ax.auto=function(o){o=o||{};const ty=o.type||'wedge',q=PROF[ty],G=new THREE.Group(),rig=new THREE.Group();G.add(rig);const h=hc[ty]||(hc[ty]={b:hull(q.b,q.W,0,.12,.55,q.wh,q.r),c:hull(q.c,q.W*.86,0,.42,.92)});
  const paint=new THREE.MeshStandardMaterial({color:o.color==null?0xd8455f:o.color,roughness:.24,metalness:.35,envMapIntensity:1.1}),W=q.W,L=q.L/2;rig.add(new THREE.Mesh(h.b,paint),new THREE.Mesh(h.c,glassM));
  const B=ax.bx,K=0x15171b,rl=q.rf[1]-q.rf[0],ry=(q.c[1][1]+q.c[2][1])/2;
  const roof=ax.mesh([[B(W*.66,.05,rl+.1),0xffffff,[0,ry+.045,(q.rf[0]+q.rf[1])/2]]],paint.clone());roof.material.vertexColors=false;rig.add(roof);
  const dk=[[B(W*.8,.12,.16),K,[0,.36,L-.1]],[B(W*.84,.14,.16),K,[0,.42,-L+.08]],[B(W*.99,.1,q.L*.42),K,[0,.27,0]],[B(.06,.1,.16),K,[W*.5,.98-(ty==='wedge'||ty==='gt'?.1:0),.62]],[B(.06,.1,.16),K,[-W*.5,.98-(ty==='wedge'||ty==='gt'?.1:0),.62]],[B(.34,.11,.02),0xe9e6da,[0,.5,-L-.02]],[cy(.045,.045,.12,12),0x8a8f98,[.5,.32,-L-.02],[Math.PI/2,0,0]],[cy(.045,.045,.12,12),0x8a8f98,[-.5,.32,-L-.02],[Math.PI/2,0,0]]];
  const top=z=>{const b=q.b;for(let i=1;i<b.length-1;i++)if(z>=b[i][0]&&z<=b[i+1][0]){const k=(z-b[i][0])/(b[i+1][0]-b[i][0]||1);return b[i][1]+(b[i+1][1]-b[i][1])*k}return b[1][1]};
  if(o.stripe!=null)[[1.1,1.5],[-1.75,.7]].forEach(s=>{const a=s[0]-s[1]/2,b=s[0]+s[1]/2,ya=top(a),yb=top(b);[-.2,.2].forEach(x=>dk.push([B(.24,.012,Math.hypot(s[1],yb-ya)),o.stripe,[x,(ya+yb)/2+.05,s[0]],[-Math.atan2(yb-ya,s[1]),0,0]]))});
  if(ty==='wedge')for(let i=0;i<4;i++)dk.push([B(W*.6,.025,.09),K,[0,top(-1.75+i*.16)+.05+(.02*i),-1.8+i*.17]]);
  if(ty==='gt'){dk.push([B(W*.98,.04,.34),K,[0,1.32,-1.98]],[B(.05,.36,.12),K,[.55,1.13,-1.96]],[B(.05,.36,.12),K,[-.55,1.13,-1.96]],[B(.03,.2,.38),o.stripe||0xffffff,[W*.49,1.32,-1.98]],[B(.03,.2,.38),o.stripe||0xffffff,[-W*.49,1.32,-1.98]],[B(W*.9,.04,.3),K,[0,.18,L-.1]])}
  if(ty==='sedan'&&o.taxi)dk.push([B(.5,.16,.2),0xfff1b0,[0,1.6,-.4]]);rig.add(ax.mesh(dk,ax.vm));
  const hl=ty==='sedan'?.72:ty==='coupe'?.7:.56,gl=[[B(.36,.09,.06),0xfff3cf,[W*.33,hl,L-.04-(ty==='gt'?.05:0)],[-.35,0,0]],[B(.36,.09,.06),0xfff3cf,[-W*.33,hl,L-.04-(ty==='gt'?.05:0)],[-.35,0,0]],[B(W*.8,.07,.05),0xd81f33,[0,ty==='wedge'?.72:ty==='gt'?.7:.78,-L-.02]]];rig.add(noS(ax.mesh(gl,ax.gm)));
  const br=noS(new THREE.Mesh(B(W*.82,.08,.05),NR.glowM(0xff3a4a)));br.position.set(0,ty==='wedge'?.72:ty==='gt'?.7:.78,-L-.035);br.visible=false;rig.add(br);
  if(o.num!=null){const nt=NR.cv(128,128,x=>{x.fillStyle='#fff';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.fillStyle='#111';x.font='800 84px Geist,system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(o.num,64,70)});const nm=new THREE.MeshStandardMaterial({map:nt,transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2});[1,-1].forEach(s=>{const m=noS(new THREE.Mesh(new THREE.PlaneGeometry(.52,.52),nm));m.position.set(s*(W/2+.014),.66,-.05);m.rotation.y=s*Math.PI/2;rig.add(m)});const m=noS(new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),nm));m.position.set(0,ry+.078,(q.rf[0]+q.rf[1])/2);m.rotation.set(-Math.PI/2,0,Math.PI);rig.add(m)}
  const wk=q.r;if(!wheelG[wk]){const P2=[[cy(wk,wk,.24,28),0x14151a,0,[0,0,Math.PI/2]],[cy(wk*.68,wk*.68,.25,24),0xb9bec8,0,[0,0,Math.PI/2]],[cy(wk*.55,wk*.55,.255,24),0x23262d,0,[0,0,Math.PI/2]],[cy(.05,.05,.27,12),0xd8dbe0,0,[0,0,Math.PI/2]]];for(let i=0;i<5;i++){const a=i/5*TAU;P2.push([B(.262,.055,wk*.62),0xc7ccd6,[0,Math.cos(a)*wk*.33,Math.sin(a)*wk*.33],[Math.PI/2-a+Math.PI/2+Math.PI/2,0,0]])}wheelG[wk]=ax.merge(P2)}
  const ws=[];q.wh.forEach((z,i)=>[-1,1].forEach(s=>{const p=new THREE.Group();p.position.set(s*(W/2-.12),wk,z);const m=new THREE.Mesh(wheelG[wk],ax.mm);p.add(m);G.add(p);ws.push({p:p,m:m,f:i===0})}));
  const blob=noS(new THREE.Mesh(new THREE.PlaneGeometry(W*1.5,q.L*1.25),new THREE.MeshBasicMaterial({map:NR.tex.grad,color:0,transparent:true,opacity:.5,depthWrite:false})));blob.rotation.x=-Math.PI/2;blob.position.y=.03;G.add(blob);S.add(G);
  const c={g:G,rig:rig,wheels:ws,W:W,L:q.L,r:0,st:0,ps:0,upd:function(dt,s){s=s||{};c.r+=(s.speed||0)*dt/wk;c.st+=((s.steer||0)*.45-c.st)*Math.min(1,dt*10);const a=((s.speed||0)-c.ps)/Math.max(dt,.001);c.ps=s.speed||0;ws.forEach(w=>{w.m.rotation.x=c.r%TAU;w.p.rotation.y=w.f?c.st:0});rig.rotation.x+=(cl(-a*.0035,-.045,.045)-rig.rotation.x)*Math.min(1,dt*6);rig.rotation.z+=(cl((s.yaw||0)*(s.speed||0)*.0022,-.07,.07)-rig.rotation.z)*Math.min(1,dt*6);br.visible=!!s.brake}};return c};
 /* one palm tree as a single coloured geometry */
 ax.palm=function(H){H=H||7;const P2=[];let x=0,y=0;const n=7;for(let i=0;i<n;i++){const k=i/n,a=.05+k*.09,h=H/n;P2.push([cy(.13-.05*k+.012,.16-.05*k,h*1.04,9),i%2?0x9c7a58:0x8a6a4a,[x+Math.sin(a)*h/2,y+h/2,0],[0,0,-a]]);x+=Math.sin(a)*h;y+=Math.cos(a)*h}
  for(let i=0;i<13;i++){const a=i/13*TAU+(i%2)*.2,up=i%3===0?.75:i%3===1?.35:.05,L=2.5+(i%3)*.25,g=new THREE.PlaneGeometry(.62,L,2,7),p=g.attributes.position;for(let j=0;j<p.count;j++){const t=(p.getY(j)+L/2)/L,xx=p.getX(j)*(Math.sin(Math.min(1,t*1.15+.12)*Math.PI)*.95+.05);p.setXYZ(j,xx,up*t*1.5-t*t*(1.55+up*.5)-Math.abs(xx)*.55,t*L)}g.computeVertexNormals();const g2=g.clone(),ix=g2.index.array;for(let j=0;j<ix.length;j+=3){const q=ix[j];ix[j]=ix[j+1];ix[j+1]=q}g2.computeVertexNormals();const c=[0x3f8f4a,0x4fa356,0x2f7a41][i%3];P2.push([g,c,[x,y,0],[0,a,0]],[g2,c,[x,y,0],[0,a,0]])}
  for(let i=0;i<4;i++)P2.push([new THREE.SphereGeometry(.13,10,8),0x6b4a2a,[x+Math.cos(i*1.6)*.17,y-.1,Math.sin(i*1.6)*.17]]);return ax.merge(P2)};

 /* ---- world: axis-aligned boxes, rays, pushes ---- */
 ax.boxes=[];ax.box=(x,z,w,d,h,y0,tag)=>{const b={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:y0||0,y1:(y0||0)+h,tag:tag};ax.boxes.push(b);return b};
 ax.unbox=b=>{const i=ax.boxes.indexOf(b);if(i>=0)ax.boxes.splice(i,1)};
 ax.push=function(p,r,y){let hit=null;for(const b of ax.boxes){if(b.y1<=y+.46||b.y0>=y+1.6)continue;const qx=cl(p.x,b.x0,b.x1),qz=cl(p.z,b.z0,b.z1),dx=p.x-qx,dz=p.z-qz,d2=dx*dx+dz*dz;if(d2>=r*r)continue;if(d2>1e-8){const d=Math.sqrt(d2);p.x+=dx/d*(r-d);p.z+=dz/d*(r-d);hit={x:dx/d,z:dz/d,b:b}}else{const l=p.x-b.x0,ri=b.x1-p.x,f=p.z-b.z0,k=b.z1-p.z,m=Math.min(l,ri,f,k);hit={x:0,z:0,b:b};if(m===l){p.x=b.x0-r;hit.x=-1}else if(m===ri){p.x=b.x1+r;hit.x=1}else if(m===f){p.z=b.z0-r;hit.z=-1}else{p.z=b.z1+r;hit.z=1}}}return hit};
 ax.floor=function(p,y,r){let f=0;for(const b of ax.boxes)if(b.y1<=y+.46&&b.y1>f&&p.x>b.x0-(r||.2)&&p.x<b.x1+(r||.2)&&p.z>b.z0-(r||.2)&&p.z<b.z1+(r||.2))f=b.y1;return f};
 ax.ray=function(o,d,max,list,skip){let t=max,n=null,bx=null,man=null,head=false;if(d.y<-1e-5){const g=-o.y/d.y;if(g>0&&g<t){t=g;n=new V3(0,1,0)}}
  for(const b of ax.boxes){let a=-1e9,z=1e9,ax0=0,s0=1,ok2=true;for(let i=0;i<3;i++){const O=i===0?o.x:i===1?o.y:o.z,D=i===0?d.x:i===1?d.y:d.z,l=i===0?b.x0:i===1?b.y0:b.z0,h=i===0?b.x1:i===1?b.y1:b.z1;if(Math.abs(D)<1e-7){if(O<l||O>h){ok2=false;break}}else{let u=(l-O)/D,v=(h-O)/D,sg=-1;if(u>v){const q=u;u=v;v=q;sg=1}if(u>a){a=u;ax0=i;s0=sg}if(v<z)z=v;if(a>z){ok2=false;break}}}if(ok2&&a>1e-4&&a<t){t=a;n=new V3(ax0===0?s0:0,ax0===1?s0:0,ax0===2?s0:0);bx=b}}
  if(list)for(const f of list){if(f===skip||f.dead||f.off)continue;const g=(f.g||f.man.g).position,sc=f.scale||1,hy=g.y+(f.headY||1.64)*sc,hr=.17*sc;{const x=g.x-o.x,y=hy-o.y,z=g.z-o.z,b=x*d.x+y*d.y+z*d.z,c=x*x+y*y+z*z-hr*hr,q=b*b-c;if(q>0){const u=b-Math.sqrt(q);if(u>0&&u<t){t=u;man=f;head=true;n=d.clone().negate()}}}
   {const r=.3*sc,x=o.x-g.x,z=o.z-g.z,a=d.x*d.x+d.z*d.z,b=x*d.x+z*d.z,c=x*x+z*z-r*r,q=b*b-a*c;if(a>1e-7&&q>0){const u=(-b-Math.sqrt(q))/a,y=o.y+d.y*u;if(u>0&&u<t&&y>g.y&&y<g.y+1.48*sc){t=u;man=f;head=false;n=d.clone().negate()}}}}
  return{t:t,p:o.clone().addScaledVector(d,t),n:n,box:man?null:bx,man:man,head:head,hit:!!n}};
 const _d=new V3();ax.los=function(a,b){_d.copy(b).sub(a);const L=_d.length();_d.divideScalar(L||1);return ax.ray(a,_d,L-.05).t>=L-.06};
 /* shortest-path field toward a point, for enemies walking round cover */
 ax.flow=function(x0,z0,w,d,cs,inf){const W=Math.ceil(w/cs),D=Math.ceil(d/cs),bl=new Uint8Array(W*D),ds=new Int16Array(W*D),Q=new Int32Array(W*D);const f={};f.scan=()=>{for(let j=0;j<D;j++)for(let i=0;i<W;i++){const x=x0+(i+.5)*cs,z=z0+(j+.5)*cs;bl[j*W+i]=ax.boxes.some(b=>b.y1>.5&&b.y0<1.4&&x>b.x0-inf&&x<b.x1+inf&&z>b.z0-inf&&z<b.z1+inf)?1:0}};f.scan();
  const ix=(x,z)=>cl(Math.floor((z-z0)/cs),0,D-1)*W+cl(Math.floor((x-x0)/cs),0,W-1);
  f.to=(x,z)=>{ds.fill(-1);let s=ix(x,z);if(bl[s]){let bd=1e9,b=s;for(let j=0;j<D;j++)for(let i=0;i<W;i++){const k=j*W+i;if(bl[k])continue;const q=(x0+(i+.5)*cs-x)**2+(z0+(j+.5)*cs-z)**2;if(q<bd){bd=q;b=k}}s=b}let a=0,e=0;Q[e++]=s;ds[s]=0;while(a<e){const k=Q[a++],i=k%W,j=(k/W)|0,n=ds[k]+1;if(i>0&&ds[k-1]<0&&!bl[k-1]){ds[k-1]=n;Q[e++]=k-1}if(i<W-1&&ds[k+1]<0&&!bl[k+1]){ds[k+1]=n;Q[e++]=k+1}if(j>0&&ds[k-W]<0&&!bl[k-W]){ds[k-W]=n;Q[e++]=k-W}if(j<D-1&&ds[k+W]<0&&!bl[k+W]){ds[k+W]=n;Q[e++]=k+W}}};
  f.dir=(p,o)=>{const k=ix(p.x,p.z),i=k%W,j=(k/W)|0;let bd=ds[k]<0?9999:ds[k],bi=0,bj=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b)continue;const u=i+a,v=j+b;if(u<0||v<0||u>=W||v>=D)continue;const q=v*W+u;if(ds[q]<0)continue;if(a&&b&&(bl[j*W+u]||bl[v*W+i]))continue;const c=ds[q]+(a&&b?.4:0);if(c<bd){bd=c;bi=a;bj=b}}return o.set(bi,0,bj).normalize()};
  f.free=(x,z)=>!bl[ix(x,z)];return f};

 /* ---- effects ---- */
 let trc=[],ti=0,bm=[],bi=0,smk=[],si=0,lt=null;const trG=ax.bx(.035,.035,1);
 ax.fx=function(){lt=new THREE.PointLight(0xffd9a0,0,16,2);S.add(lt);for(let i=0;i<24;i++){const m=new THREE.Mesh(trG,new THREE.MeshBasicMaterial({color:0xffe2a8,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.visible=false;noS(m);S.add(m);trc.push({m:m,l:0})}
  for(let i=0;i<5;i++){const g=new THREE.Group(),s=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false})),r=new THREE.Mesh(new THREE.RingGeometry(.8,1,40),new THREE.MeshBasicMaterial({color:0xffe0a0,transparent:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));r.rotation.x=-Math.PI/2;g.add(s,r);noS(g);g.visible=false;S.add(g);bm.push({g:g,s:s,r:r,l:0,z:1})}
  for(let i=0;i<36;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:NR.tex.grad,color:0x777777,transparent:true,depthWrite:false}));s.visible=false;S.add(s);smk.push({s:s,l:0,m:1,v:new V3(),k:1})}};
 ax.trace=function(a,b,col){const q=trc[ti=(ti+1)%trc.length];if(!q)return;const L=a.distanceTo(b);q.m.position.copy(a).lerp(b,.5);q.m.lookAt(b);q.m.scale.set(1,1,L);q.m.material.color.set(col||0xffe2a8);q.m.visible=true;q.l=.07};
 ax.flash=function(p,col,k){if(!lt)return;lt.position.copy(p);lt.color.set(col||0xffd9a0);lt.intensity=k||2.4};
 ax.smoke=function(p,n,size,col,life){for(let i=0;i<n;i++){const q=smk[si=(si+1)%smk.length];if(!q)return;q.s.position.copy(p).add(_d.set((Math.random()-.5)*size,Math.random()*size*.5,(Math.random()-.5)*size));q.v.set((Math.random()-.5)*1.2,.7+Math.random(),(Math.random()-.5)*1.2);q.l=q.m=(life||1.1)*(.7+Math.random()*.6);q.k=size;q.s.material.color.set(col||0x777777);q.s.visible=true}};
 ax.boom=function(p,z){const b=bm[bi=(bi+1)%bm.length];b.g.position.copy(p);b.l=.5;b.z=z||3;b.g.visible=true;NR.sparks(p,{x:0,z:0},0xffb04a,26);ax.smoke(p,8,b.z*.6,0x5a4a44,1.6);ax.flash(p.clone().setY(p.y+1),0xffa040,6);shake=Math.max(shake,.35);ax.sfx.boom()};
 /* dark tyre marks that fade */
 let skI=null,skN=0,skL=null;const skD=new THREE.Object3D();ax.skid=function(p,h,len){const N=220;if(!skI){const g=new THREE.PlaneGeometry(.24,1);g.rotateX(-Math.PI/2);skI=noS(new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0x0c0a10,transparent:true,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),N));skI.frustumCulled=false;S.add(skI);skD.position.set(0,-99,0);skD.updateMatrix();for(let i=0;i<N;i++)skI.setMatrixAt(i,skD.matrix)}skD.position.set(p.x,.035,p.z);skD.rotation.set(0,h,0);skD.scale.set(1,1,len||.8);skD.updateMatrix();skI.setMatrixAt(skN=(skN+1)%N,skD.matrix);skI.instanceMatrix.needsUpdate=true};
 /* ---- floating pop-ups and world markers ---- */
 const pops=[];let layer=null;const lay=()=>layer||(layer=document.body.appendChild(Object.assign(document.createElement('div'),{id:'axl'})));
 ax.pop=function(p,t,col,sz){const e=document.createElement('div');e.className='axp';e.textContent=t;e.style.color=col||'#fff';e.style.fontSize=(sz||20)+'px';lay().appendChild(e);pops.push({e:e,p:p.clone(),l:.9});if(pops.length>24){const q=pops.shift();q.e.remove()}};
 const _s=new V3();function proj(p,e,dy){_s.copy(p).project(C);const b=_s.z>1;if(b)return false;e.style.transform='translate(-50%,-50%) translate('+((_s.x*.5+.5)*innerWidth).toFixed(1)+'px,'+((-_s.y*.5+.5)*innerHeight+(dy||0)).toFixed(1)+'px)';return true}
 ax.marker=function(col,label){const e=document.createElement('div');e.className='axm';e.innerHTML='<i></i><b></b>';e.style.color=col;lay().appendChild(e);const m={p:null,e:e,label:label||''};m.set=(p,l)=>{m.p=p?p.clone():null;if(l!=null)m.label=l;if(!p)e.style.display='none'};m.tick=from=>{if(!m.p)return;_s.copy(m.p).project(C);let x=_s.x,y=_s.y;if(_s.z>1){x=-x;y=-1}const k=Math.max(Math.abs(x)/.9,Math.abs(y)/.72,1);const off=k>1||_s.z>1;if(_s.z>1&&k===1){y=-.72}x/=k;y/=k;e.style.display='';e.className='axm'+(off?' off':'');e.style.transform='translate(-50%,-50%) translate('+((x*.5+.5)*innerWidth).toFixed(1)+'px,'+((-y*.5+.5)*innerHeight).toFixed(1)+'px)';e.lastChild.textContent=(m.label?m.label+' ':'')+Math.round(m.p.distanceTo(from))+' m'};return m};
 /* a soft column of light that marks a place */
 ax.beam=function(col,r){r=r||2.2;const g=new THREE.Group();const fade=NR.cv(8,128,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.7,'rgba(255,255,255,.3)');q.addColorStop(1,'rgba(255,255,255,.95)');x.fillStyle=q;x.fillRect(0,0,w,h)});const mt=new THREE.MeshBasicMaterial({map:fade,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false});
  const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,34,36,1,true),mt);c.position.y=17;const ring=new THREE.Mesh(new THREE.TorusGeometry(r*1.05,.09,8,44),NR.glowM(col));ring.rotation.x=Math.PI/2;ring.position.y=.15;const pool=new THREE.Mesh(new THREE.PlaneGeometry(r*4,r*4),new THREE.MeshBasicMaterial({map:NR.tex.grad,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));pool.rotation.x=-Math.PI/2;pool.position.y=.06;g.add(c,ring,pool);noS(g);g.visible=false;S.add(g);g.tick=t=>{ring.scale.setScalar(1+Math.sin(t*4)*.08);c.rotation.y=t*.4};return g};

 /* ---- sound ---- */
 const sf={};ax.sfx=sf;let nb=null,sirG=null;
 function actx(){if(muted)return null;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();return AC}catch(e){return null}}
 function noise(d,type,f0,f1,v,q){const a=actx();if(!a)return;if(!nb){nb=a.createBuffer(1,a.sampleRate,a.sampleRate);const c=nb.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}const s=a.createBufferSource();s.buffer=nb;s.loop=true;const f=a.createBiquadFilter();f.type=type;f.Q.value=q||.7;f.frequency.setValueAtTime(f0,a.currentTime);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),a.currentTime+d);const g=a.createGain();g.gain.setValueAtTime(v,a.currentTime);g.gain.exponentialRampToValueAtTime(.0008,a.currentTime+d);s.connect(f);f.connect(g);g.connect(a.destination);s.start(a.currentTime,Math.random()*.5);s.stop(a.currentTime+d+.02)}
 function sweep(type,f0,f1,d,v){const a=actx();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,a.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),a.currentTime+d);g.gain.setValueAtTime(v,a.currentTime);g.gain.exponentialRampToValueAtTime(.0008,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d+.02)}
 sf.noise=noise;sf.sweep=sweep;
 sf.shot=(k,v)=>{v=v||1;if(k==='shotgun'){noise(.34,'lowpass',3600,180,.42*v);sweep('triangle',150,38,.2,.3*v)}else if(k==='laser'){sweep('sawtooth',1700,240,.13,.06*v);noise(.06,'highpass',4000,2000,.05*v)}else if(k==='pistol'){noise(.16,'lowpass',5200,400,.3*v);sweep('triangle',220,60,.1,.2*v)}else{noise(.13,'lowpass',5600,500,.26*v);sweep('triangle',190,52,.09,.2*v)}};
 sf.boom=()=>{noise(.9,'lowpass',1400,50,.55);sweep('sine',95,24,.7,.4)};sf.hit=()=>sweep('square',1500,900,.045,.05);sf.head=()=>{sweep('square',2300,1500,.07,.07);sweep('sine',3100,2600,.12,.05)};sf.hurt=()=>{noise(.12,'lowpass',900,200,.22);sweep('sawtooth',170,90,.12,.08)};sf.crash=k=>{noise(.35,'lowpass',2600,150,.35*(k||1));sweep('square',110,40,.2,.12*(k||1))};
 sf.reload=()=>{noise(.05,'bandpass',2600,1800,.16,4);setTimeout(()=>noise(.05,'bandpass',1700,1300,.18,4),260);setTimeout(()=>noise(.06,'bandpass',3300,1800,.2,4),620)};sf.empty=()=>noise(.03,'bandpass',3000,2500,.12,5);sf.step=()=>noise(.05,'lowpass',420,160,.07);sf.coin=()=>{sweep('sine',988,988,.08,.07);setTimeout(()=>sweep('sine',1319,1319,.22,.07),70)};sf.pick=()=>sweep('triangle',520,1180,.14,.08);sf.jump=()=>noise(.09,'lowpass',600,250,.08);sf.click=()=>noise(.025,'bandpass',2400,1700,.12,3);
 sf.siren=v=>{const a=AC;if(!a)return;if(!sirG){if(!v)return;const o=a.createOscillator(),l=a.createOscillator(),lg=a.createGain();sirG=a.createGain();sirG.gain.value=0;o.type='triangle';o.frequency.value=780;l.frequency.value=.55;lg.gain.value=260;l.connect(lg);lg.connect(o.frequency);o.connect(sirG);sirG.connect(a.destination);o.start();l.start()}sirG.gain.setTargetAtTime(muted||paused?0:v*.05,a.currentTime,.12)};

 /* ---- input: keyboard, mouse look with pointer lock, two-thumb touch ---- */
 ax.input=function(o){o=o||{};const I={yaw:0,pitch:0,on:false,free:false,touch:false,tx:0,tz:0};const held={},edge={},b={};const code=k=>k.length===1?(/\d/.test(k)?'Digit'+k:'Key'+k.toUpperCase()):k==='space'?'Space':k==='shift'?'ShiftLeft':k==='left'?'ArrowLeft':k==='right'?'ArrowRight':k==='up'?'ArrowUp':k==='down'?'ArrowDown':k;
  for(const n in o.bind||{})[].concat(o.bind[n]).forEach(k=>{b[code(k)]=n});const set=(n,v)=>{if(v&&!held[n])edge[n]=1;held[n]=v?1:0};
  addEventListener('keydown',e=>{if(e.repeat)return;const n=b[e.code];if(n&&!paused)set(n,1)});addEventListener('keyup',e=>{const n=b[e.code];if(n)set(n,0)});addEventListener('blur',()=>{for(const n in held)held[n]=0});
  const cvs=R.domElement;const lock=()=>{if(!o.look||I.touch||I.free||document.pointerLockElement)return;try{const p=cvs.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}};I.lock=lock;I.unlock=()=>{I._rel=1;try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}};
  document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){I._rel=0;return}held.m0=held.m2=0;if(I.on&&!paused&&!I._rel)MIV.send('reqPause');I._rel=0});
  addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;if(e.target!==cvs)return;if(I.on&&!paused)lock();const n=o.mouse&&o.mouse[e.button];if(n&&I.on)set(n,1)});addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')return;const n=o.mouse&&o.mouse[e.button];if(n)set(n,0)});
  addEventListener('mousemove',e=>{if(!I.on||!o.look||I.touch||I.free||paused)return;const k=.0022*(I.sens||1);I.yaw-=cl(e.movementX||0,-140,140)*k;I.pitch=cl(I.pitch-cl(e.movementY||0,-140,140)*k,-1.25,1.25)});
  let L=null,Lk=null;const stick=document.createElement('div');stick.id='axs';if(o.touch!==false&&o.stick!==false)stick.className='rest';stick.innerHTML='<i></i>';document.body.appendChild(stick);
  if(o.touch!==false){cvs.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||!I.on)return;I.touch=true;document.body.classList.add('axt');if(e.clientX<innerWidth*.45&&o.stick!==false&&!L){L={id:e.pointerId,x:e.clientX,y:e.clientY};stick.style.cssText='display:block;opacity:1;left:'+e.clientX+'px;top:'+e.clientY+'px'}else if(!Lk)Lk={id:e.pointerId,x:e.clientX,y:e.clientY}});
   addEventListener('pointermove',e=>{if(L&&e.pointerId===L.id){const dx=e.clientX-L.x,dy=e.clientY-L.y,d=Math.hypot(dx,dy),k=Math.min(1,d/52);I.tx=d?dx/d*k:0;I.tz=d?-dy/d*k:0;stick.firstChild.style.transform='translate('+I.tx*40+'px,'+-I.tz*40+'px)'}else if(Lk&&e.pointerId===Lk.id){I.yaw-=(e.clientX-Lk.x)*.0062;I.pitch=cl(I.pitch-(e.clientY-Lk.y)*.0052,-1.25,1.25);Lk.x=e.clientX;Lk.y=e.clientY}});
   const up=e=>{if(L&&e.pointerId===L.id){L=null;I.tx=I.tz=0;stick.style.cssText='';stick.firstChild.style.transform=''}if(Lk&&e.pointerId===Lk.id)Lk=null};addEventListener('pointerup',up);addEventListener('pointercancel',up)}
  /* touch buttons: [name,label,css]; dragging a button also turns the view */
  const bar=document.createElement('div');bar.id='axb';document.body.appendChild(bar);(o.btn||[]).forEach(q=>{const e=document.createElement('button');e.textContent=q[1];e.style.cssText=q[2]||'';e.dataset.n=q[0];let id=null,x=0,y=0;e.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();I.touch=true;id=v.pointerId;x=v.clientX;y=v.clientY;try{e.setPointerCapture(id)}catch(_){}set(q[0],1);e.classList.add('on')});e.addEventListener('pointermove',v=>{if(v.pointerId!==id||!o.look)return;I.yaw-=(v.clientX-x)*.0062;I.pitch=cl(I.pitch-(v.clientY-y)*.0052,-1.25,1.25);x=v.clientX;y=v.clientY});const f=v=>{if(v.pointerId!==id)return;v.stopPropagation();id=null;set(q[0],0);e.classList.remove('on')};e.addEventListener('pointerup',f);e.addEventListener('pointercancel',f);bar.appendChild(e)});
  I.btn=(n,v)=>{const e=bar.querySelector('[data-n="'+n+'"]');if(e)e.style.display=v?'':'none'};
  I.down=n=>held[n]||0;I.hit=n=>{const v=edge[n]||0;edge[n]=0;return v};I.set=set;I.clear=()=>{for(const n in held)held[n]=0;for(const n in edge)edge[n]=0};
  I.play=v=>{I.on=v;document.body.classList.toggle('axon',!!v);I.clear();if(v)lock();else I.unlock()};
  I.move=()=>{const k=keys;let x=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0)+I.tx,z=(k.ArrowUp||k.KeyW?1:0)-(k.ArrowDown||k.KeyS?1:0)+I.tz;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}return{x:x,z:z,l:Math.min(1,l)}};ax.I=I;return I};

 /* ---- third-person camera with wall avoidance ---- */
 const cam3={f:0,d:3.4,p:new V3(),init:false};ax.cam3=function(pos,I,dt,o){o=o||{};const h=I.yaw,cp=Math.cos(I.pitch),dir=new V3(Math.sin(h)*cp,Math.sin(I.pitch),Math.cos(h)*cp),side=o.side==null?.5:o.side,pv=new V3(pos.x-Math.cos(h)*side,pos.y+(o.h||1.6),pos.z+Math.sin(h)*side);const want=o.d||3.6,back=dir.clone().negate();const q=ax.ray(pv,back,want+.3);const dd=Math.max(.7,Math.min(want,q.t-.25));cam3.d+=(dd-cam3.d)*(dd<cam3.d?1:Math.min(1,dt*6));const cp3=pv.clone().addScaledVector(back,cam3.d);cp3.y=Math.max(o.min==null?.35:o.min,cp3.y);if(!cam3.init||o.cut){cam3.p.copy(cp3);cam3.init=true}else cam3.p.lerp(cp3,Math.min(1,dt*22));C.position.copy(cam3.p);C.up.set(0,1,0);C.lookAt(cam3.p.x+dir.x*20,cam3.p.y+dir.y*20,cam3.p.z+dir.z*20);const f=o.fov||62;/* eases its own value: on portrait screens the kit widens C.fov */cam3.f=!cam3.f||o.cut||Math.abs(cam3.f-f)<.05?f:cam3.f+(f-cam3.f)*Math.min(1,dt*8);if(C.fov!==cam3.f){C.fov=cam3.f;C.updateProjectionMatrix()}return dir};

 /* ---- HUD shell ---- */
 const css=document.createElement('style');css.textContent='#axl,#axh,#axc{position:fixed;inset:0;pointer-events:none;z-index:4;overflow:hidden;font-family:Geist,system-ui,sans-serif;color:#fff}.axp{position:absolute;left:0;top:0;font:800 20px Geist,system-ui;text-shadow:0 2px 6px #000a;white-space:nowrap}.axm{position:absolute;left:0;top:0;text-align:center;filter:drop-shadow(0 1px 4px #000)}.axm i{display:block;width:14px;height:14px;margin:0 auto 6px;background:currentColor;transform:rotate(45deg)}.axm b{font:600 12px Geist Mono,ui-monospace,monospace;color:#fff;white-space:nowrap}.axm.off i{border-radius:50%}'+
  '#axb{display:none;position:fixed;inset:0;pointer-events:none;z-index:6}#axb button{position:absolute;pointer-events:auto;width:62px;height:62px;border-radius:50%;border:1px solid #ffffff55;background:#0a0d16a8;color:#fff;font:600 11px Geist,system-ui;touch-action:none;user-select:none;-webkit-user-select:none}#axb button.on{background:#ffffff44}@media (pointer:coarse){.axon #axb{display:block}.axon #axs.rest{display:block;opacity:.6;left:84px;top:calc(100% - 88px)}}.axon #padt,.axon #mpad{display:none!important}.axon.axt #axb{display:block}#axs{display:none;position:fixed;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;border:1px solid #ffffff44;background:#0a0d1655;z-index:5;pointer-events:none}#axs i{position:absolute;left:32px;top:32px;width:48px;height:48px;border-radius:50%;background:#ffffff66}'+
  '#axc{display:flex;align-items:center;justify-content:center}#axc b{font:800 clamp(80px,20vw,170px)/1 Geist,system-ui;text-shadow:0 6px 40px #000a}#axc b.go{animation:axc .9s ease-out forwards}@keyframes axc{0%{transform:scale(1.7);opacity:0}25%{transform:scale(1);opacity:1}80%{opacity:1}100%{opacity:0;transform:scale(.86)}}'+
  '#axo{position:fixed;inset:0;z-index:7;display:flex;align-items:center;justify-content:center;background:#07080dcc;padding:16px}#axo>div{width:min(94vw,560px);font-family:Geist,system-ui;color:#f1f0ec}#axo h3{margin:0 0 14px;font:600 24px Geist,system-ui;letter-spacing:-.02em}#axo button{display:block;width:100%;text-align:left;margin:0 0 10px;padding:15px 18px;border-radius:10px;border:1px solid #ffffff26;background:#151821;color:inherit;font:600 17px Geist,system-ui;cursor:pointer}#axo button:hover,#axo button:focus-visible{border-color:#fff;background:#1d212d;outline:0}#axo small{display:block;margin-top:4px;font:400 13.5px/1.45 Geist,system-ui;color:#aeb0ba}'+
  '#axr{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:30;min-height:44px;padding:0 20px;border-radius:10px;border:1px solid #ffffff40;background:#151821;color:#fff;font:600 15px Geist,system-ui;cursor:pointer}#axh .hp{position:absolute;left:20px;bottom:20px;width:230px}#axh .hp b{font:700 34px/1 Geist Mono,ui-monospace,monospace}#axh .hp span{font:500 12px Geist,system-ui,sans-serif;color:#d8dae2;margin-left:8px}#axh .hp i{display:block;height:6px;margin-top:8px;border-radius:3px;background:#ffffff26;overflow:hidden}#axh .hp i u{display:block;height:100%;background:#8fdcb0;transition:width .15s}#axh .am{position:absolute;right:20px;bottom:20px;text-align:right}#axh .am b{font:700 40px/1 Geist Mono,ui-monospace,monospace}#axh .am b small{font-size:18px;color:#c9ccd6}#axh .am span{display:block;font:500 13px Geist,system-ui,sans-serif;color:#d8dae2;margin-top:6px}#axh .top{position:absolute;left:50%;top:14px;transform:translateX(-50%);text-align:center;text-shadow:0 1px 6px #000c}#axh .top b{display:block;font:600 19px Geist,system-ui,sans-serif}#axh .top span{font:500 13px Geist,system-ui,sans-serif;color:#e3e4ea}'+
  '#axh .xh{position:absolute;left:50%;top:50%;width:0;height:0}#axh .xh i{position:absolute;background:#fff;box-shadow:0 0 3px #000}#axh .hm{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px;opacity:0;transform:rotate(45deg)}#axh .hm::before,#axh .hm::after{content:"";position:absolute;background:var(--h,#fff)}#axh .hm::before{left:12px;top:0;width:2px;height:26px}#axh .hm::after{top:12px;left:0;height:2px;width:26px}#axh .dm{position:absolute;inset:0;opacity:0;box-shadow:inset 0 0 130px 30px #ff1f2f}#axh .big{position:absolute;left:0;right:0;top:27%;text-align:center;opacity:0;font:800 clamp(34px,7vw,72px)/1 Geist,system-ui;text-shadow:0 4px 26px #000b}#axh .big small{display:block;margin-top:10px;font:500 16px Geist,system-ui,sans-serif;color:#ecedf2}#axh .big.on{animation:axg 1.7s ease-out forwards}@keyframes axg{0%{opacity:0;transform:scale(1.25)}12%{opacity:1;transform:none}78%{opacity:1}100%{opacity:0}}#axh .tip{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);padding:8px 14px;border-radius:8px;background:#0a0d16cc;font:500 14px Geist,system-ui,sans-serif;display:none;white-space:nowrap}'+
  '#axh .coin{position:absolute;right:20px;top:14px;font:600 16px Geist Mono,ui-monospace,monospace;color:#ffd87a;text-shadow:0 1px 5px #000c}@media(max-width:640px),(max-height:480px){#axh .hp{left:12px;top:12px;bottom:auto;width:130px}#axh .hp b{font-size:24px}#axh .am{right:12px;bottom:auto;top:40px}#axh .am b{font-size:26px}#axh .coin{right:12px;top:12px}#axh .top b{font-size:15px}}@media(max-width:640px){#axh .top{top:50px}#axh .top span{font-size:11.5px}}.axon #hud2,.axon #hud{visibility:hidden}';document.head.appendChild(css);
 ax.hud=function(o){o=o||{};const e=document.createElement('div');e.id='axh';e.style.display='none';e.innerHTML='<div class="dm"></div><div class="top"><b></b><span></span></div>'+(o.coin!==false?'<div class="coin"></div>':'')+(o.hp?'<div class="hp"><b>100</b><span>'+(o.hp===true?'health':o.hp)+'</span><i><u></u></i></div>':'')+(o.ammo?'<div class="am"><b></b><span></span></div>':'')+(o.cross?'<div class="xh"><i></i><i></i><i></i><i></i><i></i></div><div class="hm"></div>':'')+'<div class="big"></div><div class="tip"></div>';document.body.appendChild(e);const q=s=>e.querySelector(s),H={el:e};
  H.show=v=>e.style.display=v?'':'none';H.top=(a,b)=>{q('.top b').textContent=a;q('.top span').textContent=b||''};H.hp=(v,m)=>{q('.hp b').textContent=Math.max(0,Math.ceil(v));const u=q('.hp u');u.style.width=cl(v/m*100,0,100)+'%';u.style.background=v/m<.3?'#ff5a5f':v/m<.6?'#ffc857':'#8fdcb0'};H.ammo=(a,b,n)=>{q('.am b').innerHTML=a+'<small> / '+b+'</small>';q('.am span').textContent=n};H.coin=n=>{q('.coin').textContent=Math.round(n).toLocaleString('en-US')+' coins'};
  H.cross=s=>{const I=e.querySelectorAll('.xh i'),g=4+s;[[-1,-1,2,2],[-1,-g-9,2,9],[-1,g,2,9],[-g-9,-1,9,2],[g,-1,9,2]].forEach((p,i)=>{I[i].style.cssText='left:'+p[0]+'px;top:'+p[1]+'px;width:'+p[2]+'px;height:'+p[3]+'px'})};if(o.cross)H.cross(4);
  H.hit=k=>{const m=q('.hm');m.style.setProperty('--h',k?'#ffcf4a':'#fff');m.style.transition='none';m.style.opacity=1;void m.offsetWidth;m.style.transition='opacity .25s';m.style.opacity=0};H.hurt=k=>{const m=q('.dm');m.style.transition='none';m.style.opacity=k||.7;void m.offsetWidth;m.style.transition='opacity .7s';m.style.opacity=0};
  H.big=(a,b,c)=>{const m=q('.big');m.textContent=a;m.style.color=c||'#fff';if(b){const s=document.createElement('small');s.textContent=b;m.appendChild(s)}m.classList.remove('on');void m.offsetWidth;m.classList.add('on')};let tp='';H.tip=t=>{t=t||'';if(t===tp)return;tp=t;const m=q('.tip');m.textContent=t;m.style.display=t?'block':'none'};return H};

 /* ---- flow: mode picker, 3-2-1, coins ---- */
 ax.modes=function(title,list,cb){const o=document.createElement('div');o.id='axo';const w=document.createElement('div'),h=document.createElement('h3');h.textContent=title;w.appendChild(h);list.forEach(m=>{const b=document.createElement('button'),s=document.createElement('small');b.textContent=m.name;s.textContent=m.desc;b.appendChild(s);b.dataset.m=m.id;b.onclick=e=>{e.stopPropagation();o.remove();ax.sfx.click();cb(m.id)};w.appendChild(b)});['pointerdown','pointerup'].forEach(t=>o.addEventListener(t,e=>e.stopPropagation()));o.appendChild(w);document.body.appendChild(o);setTimeout(()=>{const b=o.querySelector('button');if(b)b.focus()},50)};
 let cd=0,cb0=null,ce=null;ax.count=function(cb,from){cd=(from||3)+.001;cb0=cb;ce=ce||document.body.appendChild(Object.assign(document.createElement('div'),{id:'axc'}));ax._cn=0};ax.counting=()=>cd>0;
 function cshow(t){ce.innerHTML='<b class="go"></b>';ce.firstChild.textContent=t}
 let bal=MIV._meta.coins==null?1000:+MIV._meta.coins;ax.coins=()=>bal;ax.earn=function(n){n=Math.round(n);if(!n)return bal;bal=Math.max(0,bal+n);MIV.send('coins',n);return bal};/* free top-up when nearly out of play coins; the site applies the same rule */ax.refill=()=>{if(bal>=100)return bal;bal=1000;MIV.send('refill');return bal};addEventListener('message',e=>{const m=e.data;if(m&&m.miv&&m.t==='wallet'){bal=+m.d||0;if(ax.onCoins)ax.onCoins(bal)}});
 /* result card: pays coins, "Play again" restarts at once, an extra button goes back to the mode picker */
 ax.over=function(o){const n=Math.round(o.coins||0);if(n)ax.earn(n);MIV.over(Math.round(o.score));let nx=o.again,b=null;show(o.title,o.stats+(n?' · <strong>+'+n+' coins</strong>':''));if(o.menu){b=document.createElement('button');b.id='axr';b.textContent=o.menuText||'Change mode';b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();nx=o.menu;if(msg.onclick)msg.onclick()};document.body.appendChild(b)}begin(()=>{if(b)b.remove();nx()})};
 const pf=MIV._frame;MIV._frame=function(dt,pz){if(pf)pf(dt,pz);if(pz){if(document.pointerLockElement&&ax.I)ax.I.unlock();sf.siren(0);return}
  if(cd>0){const n=Math.ceil(cd);if(n!==ax._cn){ax._cn=n;cshow(n);beep(440,.16,'square',.06)}cd-=dt;if(cd<=0){cd=0;cshow('GO');beep(880,.35,'square',.07);const f=cb0;cb0=null;if(f)f()}}
  for(const q of trc)if(q.l>0){q.l-=dt;q.m.material.opacity=Math.max(0,q.l/.07);if(q.l<=0)q.m.visible=false}if(lt&&lt.intensity>0)lt.intensity=Math.max(0,lt.intensity-dt*(18+lt.intensity*8));
  for(const b of bm)if(b.l>0){b.l-=dt;const k=1-b.l/.5;b.s.scale.setScalar(b.z*(.25+k*.75));b.s.material.opacity=(1-k)*.95;b.r.scale.setScalar(b.z*(.4+k*1.9));b.r.material.opacity=1-k;if(b.l<=0)b.g.visible=false}
  for(const q of smk)if(q.l>0){q.l-=dt;const k=1-q.l/q.m;q.s.position.addScaledVector(q.v,dt);q.s.scale.setScalar(q.k*(.5+k*1.6));q.s.material.opacity=(1-k)*.42;if(q.l<=0)q.s.visible=false}
  for(let i=pops.length-1;i>=0;i--){const q=pops[i];q.l-=dt;q.p.y+=dt*1.1;q.e.style.opacity=cl(q.l*2.4,0,1);if(!proj(q.p,q.e))q.e.style.opacity=0;if(q.l<=0){q.e.remove();pops.splice(i,1)}}
  if(ax._sky){ax._sky.position.copy(C.position);ax._sky.material.uniforms.t.value+=dt}};
 return ax})();
