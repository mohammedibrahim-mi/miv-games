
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
