
const GAMES=RAW.split('\n').map((l,n)=>{const p=l.split('|');return{id:p[0],name:p[1],cat:p[2],imp:p[3],hook:p[4],ctl:p[5],n:n,play:true}});
const BY={};GAMES.forEach(g=>BY[g.id]=g);
/* Shelf order: Racing always first, Cricket always last */
const CATS=['Racing','Action & Shooting','Open World','Casino','Driving','Arcade','Puzzle','Board','Skill','Adventure','Casual','Physics','Sports','Strategy','2 Player','Cricket'];
const HOT=['neon-override','palm-vice','royal-casino','apex-strike'];
/* these games pay into the coin wallet themselves */
const PAYS=[...HOT,'turbo-drift','stickman-sixes'];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>(+n||0).toLocaleString('en-US');
const ico=(n,c)=>`<svg class="ico${c?' '+c:''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const cover=id=>'covers/'+id+'.jpg';
const catSlug=c=>c.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const PO=PO_LIST;
const ORD={};PO.forEach((id,i)=>ORD[id]=i);GAMES.forEach(g=>{if(ORD[g.id]==null)ORD[g.id]=999+g.n});
const NOMUSIC=['palm-vice','neon-sprint','neon-dodge','night-cruise'];
const FEATURED=FEATURED_LIST,TREND_POOL=TREND_LIST,POPULAR=POPULAR_LIST,NEW_IDS=NEW_LIST,UPD_IDS=UPD_LIST;

/* ---- Save store: cookie when it fits, always mirrored to localStorage; newest copy wins ---- */
const Store=(()=>{let mode='cookie';const blank={v:2,ts:0,best:{},last:{},recent:[],fav:[],plays:{},time:{},muted:false,music:true,q:'high',ach:{},first:{},xp:0,pts:0,coins:1000,wins:0,mis:{date:'',ids:[],prog:{},done:{},bonus:false,seen:[],cats:{},runs:0,pb:0,medal:0},daily:{date:'',done:false,count:0,streak:0,last:''}};
 function rc(){try{const m=document.cookie.match(/(?:^|; )miv=([^;]*)/);return m?JSON.parse(decodeURIComponent(m[1])):null}catch(e){return null}}
 function rl(){try{return JSON.parse(localStorage.getItem('miv')||'null')}catch(e){return null}}
 const c=rc(),l=rl();let data=(c&&l)?((c.ts||0)>=(l.ts||0)?c:l):(c||l);
 data=Object.assign({},blank,data||{});for(const k of['best','last','plays','time','ach','first'])data[k]=Object.assign({},data[k]||{});data.mis=Object.assign({},blank.mis,data.mis||{});for(const k in data.best)if(data.first[k]==null&&data.best[k]>0)data.first[k]=data.best[k];data.daily=Object.assign({},blank.daily,data.daily||{});
 function save(){data.recent=data.recent.slice(0,24);data.ts=Date.now();const s=JSON.stringify(data);let ok=false;
  if(s.length<3600){try{document.cookie='miv='+encodeURIComponent(s)+';max-age=31536000;path=/;SameSite=None;Secure';ok=rc()!==null&&rc().ts===data.ts}catch(e){}}
  else{try{document.cookie='miv=;max-age=0;path=/;SameSite=None;Secure'}catch(e){}}
  let ls=false;try{localStorage.setItem('miv',s);ls=true}catch(e){}
  mode=ok?'cookie':ls?'local':'memory'}
 save();return{data:data,save:save,mode:()=>mode}})();
const D=Store.data;
function showMode(){$('#saveMode').textContent={cookie:'a browser cookie (kept for a year) with a local backup',local:'your browser’s local storage',memory:'this tab only, because storage is blocked here'}[Store.mode()]}

/* ---- Player profile: stats, XP, achievements ---- */
function stats(){const ids=Object.keys(D.plays).filter(id=>BY[id]&&D.plays[id]>0);const s={played:ids.length,runs:ids.reduce((a,id)=>a+D.plays[id],0),pbs:Object.keys(D.best).filter(id=>BY[id]&&D.best[id]>0).length,maxPlays:Math.max(0,...ids.map(id=>D.plays[id])),favs:D.fav.length,daily:D.daily.count||0,time:Object.values(D.time).reduce((a,b)=>a+b,0),catDone:{}};
 CATS.forEach(c=>{const l=GAMES.filter(g=>g.cat===c);s.catDone[c]=l.length>0&&l.every(g=>D.plays[g.id]>0)});return s}
const CAT_IC={Cricket:'🏏',Driving:'🚗',Runner:'🏃',"Hill Climb":'⛰️',Puzzle:'🧩',Board:'♟️','Action & Shooting':'💥','Open World':'🌃',Casino:'🎰',Racing:'🏁',Skill:'🎯',Sports:'⚽',Arcade:'🕹️','2 Player':'🤝',Physics:'🧪',Adventure:'🗺️','.io':'🌐',Strategy:'🏰',Brain:'🧠',Casual:'🌸'};
const ACH=[['first','First Steps','Finish your first run','🎮',s=>s.runs>=1],['explore10','Explorer','Play 10 different games','🧭',s=>s.played>=10],['explore50','Globetrotter','Play 50 different games','🌍',s=>s.played>=50],['explore100','Centurion','Play 100 different games','💯',s=>s.played>=100],['explore200','Completionist','Play every game in the library','👑',s=>GAMES.every(g=>D.plays[g.id])],
 ['gold1','Golden','Win your first gold medal','🥇',s=>GAMES.some(g=>medalOf(g.id)===3)],['gold10','Gold Rush','Win gold in 10 games','🏅',s=>GAMES.filter(g=>medalOf(g.id)===3).length>=10],['misall','Mission Ready','Finish all three daily missions in one day','🎯',s=>!!D.mis.bonus],['runs25','Regular','Finish 25 runs','🔁',s=>s.runs>=25],['runs100','Dedicated','Finish 100 runs','🔥',s=>s.runs>=100],['runs500','Marathon','Finish 500 runs','🏃',s=>s.runs>=500],['pb10','Record Breaker','Hold a personal best in 10 games','📈',s=>s.pbs>=10],['pb50','Hall of Fame','Hold a personal best in 50 games','🏛️',s=>s.pbs>=50],
 ['grind','Practice Makes Perfect','Play one game 10 times','🎯',s=>s.maxPlays>=10],['comeback','Comeback','Beat a personal best by 50% or more','🚀',(s,c)=>!!(c&&c.prev>0&&c.score>=c.prev*1.5)],['fav5','Curator','Favourite 5 games','💛',s=>s.favs>=5],['daily1','Daily Challenger','Complete a daily challenge','📅',s=>s.daily>=1],['daily7','Week Warrior','Complete 7 daily challenges','🗓️',s=>s.daily>=7],['hour','Time Well Spent','Play for an hour in total','⏱️',s=>s.time>=3600],
 ...CATS.map(c=>['g_'+(c==='Action & Shooting'?'Action':c.replace(/\W/g,'')),c+' Master','Play every '+c+' game',CAT_IC[c]||'⭐',s=>s.catDone[c]])];
function lvlOf(xp){const l=Math.floor(Math.sqrt(xp/40))+1;const a=40*(l-1)*(l-1),b=40*l*l;return{l:l,p:Math.round((xp-a)/(b-a)*100),next:b-xp}}
function addXP(n){const before=lvlOf(D.xp).l;D.xp+=n;const after=lvlOf(D.xp).l;if(after>before)toast('⬆️','Level '+after,'You levelled up. Keep playing to climb.');renderLvl()}
function renderLvl(){const L=lvlOf(D.xp);$('#lvl').style.setProperty('--p',L.p);$('#lvlN').textContent=L.l;$('#lvlT').textContent=$('#lvl').title='Level '+L.l+' · '+fmt(D.xp)+' XP'}
function checkAch(ctx){const s=stats(),out=[];ACH.forEach(a=>{if(D.ach[a[0]])return;let ok=false;try{ok=a[4](s,ctx)}catch(e){}if(ok){D.ach[a[0]]=Date.now();out.push({id:a[0],n:a[1],d:a[2],ic:a[3]})}});if(out.length){Store.save();out.forEach(a=>toast(a.ic,'Achievement: '+a.n,a.d));addXP(60*out.length)}return out}
function toast(ic,t,d){const el=document.createElement('div');el.className='toast';el.innerHTML=`<i>${esc(ic)}</i><div><b>${esc(t)}</b><small>${esc(d)}</small></div>`;$('#toasts').appendChild(el);setTimeout(()=>{el.style.transition='opacity .4s';el.style.opacity=0;setTimeout(()=>el.remove(),450)},3800)}

/* ---- Daily challenge ---- */
function today(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function hashS(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h}
function seeded(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function dailyGame(){const pool=GAMES.filter(g=>g.play&&g.cat!=='Casino');return pool[hashS('miv'+today())%pool.length]}
function syncDaily(){const t=today();if(D.daily.date!==t){D.daily.date=t;D.daily.done=false;Store.save()}}


/* ---- Replay loop: medals, goals, daily missions ---- */
const MED=['','🥉','🥈','🥇'],MEDN=['','Bronze','Silver','Gold'];
function medalT(id){const f=D.first[id];if(!(f>0))return null;const r=v=>v>=100?Math.ceil(v/10)*10:Math.ceil(v);return[f,Math.max(f+1,r(f*1.6)),Math.max(f+2,r(f*2.5))]}
function medalOf(id){const b=D.best[id],t=medalT(id);if(!t||!(b>0))return 0;return b>=t[2]?3:b>=t[1]?2:1}
function nextGoal(id){const m=medalOf(id),t=medalT(id);if(!t)return null;if(m<3)return{name:MEDN[m+1],ic:MED[m+1],target:t[m]};return{name:'your best',ic:'🏆',target:D.best[id]+1}}
function medalHTML(id){if(!D.plays[id])return'';const m=medalOf(id);return`<span class="medal" title="${m?MEDN[m]+' medal':'No medal yet'}"><i class="${m>=1?'on':''}">🥉</i><i class="${m>=2?'on':''}">🥈</i><i class="${m>=3?'on':''}">🥇</i></span>`}
function medalCount(){let n=0;GAMES.forEach(g=>n+=medalOf(g.id));return n}
function rngDay(seed){let x=seed;return()=>{x=(x*1103515245+12345)&0x7fffffff;return x/0x7fffffff}}
function syncMis(){const t=today(),M=D.mis;if(M.date===t&&M.ids.every(q=>!q[0].startsWith('cat:')||CATS.includes(q[0].slice(4))))return;const r=rngDay([...t].reduce((a,c)=>a*31+c.charCodeAt(0)&0xffffff,7));
 const cs=CATS.filter(c=>GAMES.filter(g=>g.cat===c).length>=3);const cat=cs[Math.floor(r()*cs.length)];
 const A=[['play3','Play 3 different games',3,'🎮'],['runs6','Finish 6 runs',6,'🔁']],B=[['pb','Set a new personal best',1,'🏆'],['medal','Win a new medal in any game',1,'🏅']];
 const a=A[Math.floor(r()*2)],b=B[Math.floor(r()*2)],c=['cat:'+cat,'Play 2 '+cat+' games',2,CAT_IC[cat]||'⭐'];
 D.mis={date:t,ids:[a,b,c],prog:{},done:{},bonus:false,seen:[],cats:{},runs:0,pb:0,medal:0};Store.save()}
function misUpdate(ev){syncMis();const M=D.mis;M.runs++;if(M.seen.indexOf(ev.id)<0)M.seen.push(ev.id);if(ev.nb)M.pb++;if(ev.medalUp)M.medal++;const g=BY[ev.id];
 let gained=0;const out=[];M.ids.forEach(q=>{const k=q[0];let v=0;if(k==='play3')v=M.seen.length;else if(k==='runs6')v=M.runs;else if(k==='pb')v=M.pb;else if(k==='medal')v=M.medal;else if(k.startsWith('cat:')){const c=k.slice(4);v=M.seen.filter(i=>BY[i]&&BY[i].cat===c).length}
  M.prog[k]=Math.min(v,q[2]);if(v>=q[2]&&!M.done[k]){M.done[k]=1;gained+=75;out.push(q)}});
 if(!M.bonus&&M.ids.every(q=>M.done[q[0]])){M.bonus=true;gained+=150;out.push(['bonus','All daily missions done',1,'🎁'])}
 out.forEach(q=>toast(q[3],q[0]==='bonus'?'All missions complete':'Mission complete',q[0]==='bonus'?'+150 XP bonus. New missions tomorrow.':q[1]+' · +75 XP'));return{xp:gained,done:out.map(q=>({n:q[0]==='bonus'?'All daily missions done':'Mission: '+q[1],d:q[0]==='bonus'?'+150 XP':'+75 XP',ic:q[3]}))}}
function renderMis(){syncMis();const M=D.mis,el=$('#mis');if(!el)return;const n=M.ids.filter(q=>M.done[q[0]]).length;
 el.innerHTML=`<div class="mh"><h3>Daily missions</h3><span class="bonus">${n}/3 done · ${M.bonus?'Bonus collected':'Finish all three for +150 XP'}</span></div>`+M.ids.map(q=>{const v=M.prog[q[0]]||0,d=!!M.done[q[0]];return`<div class="row${d?' done':''}"><i>${q[3]}</i><div><b>${esc(q[1])}</b><div class="bar"><span style="width:${Math.round(v/q[2]*100)}%"></span></div></div><em>${d?'✓ +75 XP':v+' / '+q[2]}</em></div>`}).join('')}
/* ---- Corner counters: games played + points (points come from wins) ---- */
let shownPts=null;
function playedCount(){return GAMES.filter(g=>D.plays[g.id]>0).length}
function renderCorner(bump){const n=playedCount();$('#cGamesN').textContent=n;$('#cGamesT').textContent='/'+GAMES.length+' played';if(bump){const e=$('#cGames');e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
 if(shownPts==null){shownPts=D.pts||0;$('#cPtsN').textContent=fmt(shownPts)}$('#cPts').title=(D.wins||0)+' wins so far'}
/* ---- Coin wallet: one balance shared by every game. Play coins only: they cannot be bought or cashed out ---- */
const COIN0=1000,COIN_LOW=100;let shownCoins=null,coinRaf=0;
function coins(){return Math.max(0,Math.round(+D.coins||0))}
function renderCoins(anim){const to=coins(),el=$('#coinN');$('#coinBox').classList.toggle('low',to<COIN_LOW);$('#coinFree').hidden=to>=COIN_LOW;$('#coinBox').title=fmt(to)+' play coins. Free, shared by every game, no cash value.';cancelAnimationFrame(coinRaf);
 if(!anim||shownCoins==null||matchMedia('(prefers-reduced-motion: reduce)').matches){shownCoins=to;el.textContent=fmt(to);return}
 const from=shownCoins,t0=performance.now();(function f(){const k=Math.min(1,(performance.now()-t0)/700),e=1-Math.pow(1-k,3);shownCoins=Math.round(from+(to-from)*e);el.textContent=fmt(shownCoins);if(k<1)coinRaf=requestAnimationFrame(f)})()}
function addCoins(n){n=Math.round(+n);if(!Number.isFinite(n)||!n)return;D.coins=Math.min(1e9,Math.max(0,coins()+n));Store.save();renderCoins(true)}
function refillCoins(){if(coins()>=COIN_LOW)return false;D.coins=COIN0;Store.save();renderCoins(true);post('wallet',D.coins);return true}
/* ---- Site sounds: tiny synthesised blips, on the same switch as the games ---- */
let siteAC=null;
function blip(notes){if(D.muted)return;try{siteAC=siteAC||new (window.AudioContext||window.webkitAudioContext)();if(siteAC.state==='suspended')siteAC.resume();const t=siteAC.currentTime;notes.forEach((f,i)=>{const o=siteAC.createOscillator(),g=siteAC.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t+i*.07);g.gain.linearRampToValueAtTime(.09,t+i*.07+.008);g.gain.exponentialRampToValueAtTime(.0008,t+i*.07+.2);o.connect(g).connect(siteAC.destination);o.start(t+i*.07);o.stop(t+i*.07+.22)})}catch(e){}}
function renderSnd(){const b=$('#sndBtn');b.classList.toggle('off',!!D.muted);b.setAttribute('aria-pressed',String(!D.muted));b.title=D.muted?'Sound is off':'Sound is on'}
$('#sndBtn').onclick=()=>{D.muted=!D.muted;Store.save();renderSnd();blip([660,880])};
$('#coinFree').onclick=()=>{if(refillCoins()){blip([988,1319,1568]);toast('🪙','Topped up to '+fmt(COIN0)+' coins','Free, whenever you drop below '+COIN_LOW+'.')}};
function addPts(n){if(!n)return;const from=D.pts||0;D.pts=from+n;const el=$('#cPtsN'),chip=$('#cPts');const t0=performance.now(),dur=1200;
 const fly=document.createElement('div');fly.className='ptsfly';fly.textContent='+'+fmt(n)+' pts';document.body.appendChild(fly);const r=chip.getBoundingClientRect();fly.style.setProperty('--tx',(r.left+r.width/2-innerWidth/2)+'px');fly.style.setProperty('--ty',(r.top+r.height/2-innerHeight/2)+'px');setTimeout(()=>fly.remove(),1500);
 setTimeout(()=>{chip.classList.remove('gain');void chip.offsetWidth;chip.classList.add('gain');(function tick(){const k=Math.min(1,(performance.now()-t0-700)/dur),e=1-Math.pow(1-Math.max(0,k),3);shownPts=Math.round(from+n*e);el.textContent=fmt(shownPts);if(k<1)requestAnimationFrame(tick)})()},700)}
/* ---- What's new page ---- */
const UPD_NEW=[...PAYS,'night-courier','helix-drop','knife-toss','bubble-pop','hoop-shot','turf-paint','archery','mini-golf','sky-glide','brick-breaker','mole-mayhem','color-hop'],UPD_REB=['sky-stack','metro-dash','crowd-gates','fruit-merge','serpent-lanes'],UPD_RED=['nut-bolt-sort','beach-cricket','nets-session','rain-delay','moon-rover','stump-cam'];
const RELEASES=[['21 Dec 2026','MIV City 7: life in Chennai','The city now has a daily life. Eat, sleep and train, take three new tasks each morning, and build five skills. Race for five cups, ride real metro trains, chase a target at Chepauk, play Kuthu sets, visit fifteen landmarks and rescue people who need help. A new guide explains every control and lists the cheat codes. Upright phones also get a much closer view.'],['21 Dec 2026','MIV City 7: Chennai','Palm Vice Sandbox is now MIV City 7, set in a 3D Chennai: named main roads, flyovers, metro lines, the Cooum and Adyar rivers, Marina Beach and fourteen landmarks. You can swim, dive and escape a sinking car, traffic keeps left, and the new city map zooms and shows every street name. Your old progress carries over.'],['21 Dec 2026','Palm Vice, the full city','Palm Vice Sandbox is now a complete open world: five districts, a ten-mission story, Club Malibu you can walk into, boats, a helicopter and a tank, five-star police, shops, outfits, property and twenty golden flamingos. Your city saves itself on this device.'],['21 Dec 2026','Hot Games','Six new 3D games: Neon Override, Palm Vice Sandbox, Royal 3D Casino, Apex Strike FPS, Turbo Drift 3D and Stickman Sixes 3D. They share a new coin wallet, and the shelves now start with Racing and end with Cricket. Every racing and cricket game was rebuilt too, and Night Courier joined the racing shelf.'],['17 Dec 2026','Version 3 · Unique games','The library was trimmed to one game per gameplay type (89 repeats removed), 11 brand-new games were added, 5 favourites were rebuilt from scratch, and medals, goals, daily missions and points arrived.'],['16 Dec 2026','Bright glass redesign','A new bright liquid-glass look for the whole site and every in-game card, with characters that now face the right way.'],['15 Dec 2026','Version 2 · Next-gen engine','Shadows, particles, music, a new player bar, achievements, XP and six redesigned games.']];
function countUp(el,to){const t0=performance.now();(function f(){const k=Math.min(1,(performance.now()-t0)/1100),e=1-Math.pow(1-k,3);el.textContent=fmt(Math.round(to*e));if(k<1)requestAnimationFrame(f)})()}
function renderUpd(){const box=$('#updBody');const gs=ids=>ids.filter(i=>BY[i]).map(i=>card(BY[i],{tag:UPD_NEW.includes(i)?'New':UPD_REB.includes(i)?'Rebuilt':'Redesigned',tagc:UPD_NEW.includes(i)?'new':''})).join('');
 box.innerHTML=`<div class="ustats">${[['Games in the library',GAMES.length,'🎮'],['Brand-new games',UPD_NEW.length,'✨'],['Rebuilt from scratch',UPD_REB.length,'🛠️'],['Repeats removed',89,'🧹'],['You have played',playedCount(),'🕹️'],['Your points',D.pts||0,'⭐']].map(x=>`<div class="ust"><i>${x[2]}</i><b data-n="${x[1]}">0</b><span>${x[0]}</span></div>`).join('')}</div>
 <section class="sec"><div class="sh"><div><h2>Brand-new games</h2><p>Gameplay the library never had before.</p></div></div><div class="grid">${gs(UPD_NEW)}</div></section>
 <section class="sec"><div class="sh"><div><h2>Rebuilt from scratch</h2><p>Favourites rewritten with levels, power-ups, combos and stages.</p></div></div><div class="grid">${gs(UPD_REB)}</div></section>
 <section class="sec"><div class="sh"><div><h2>Redesigned earlier</h2><p>Games that got a new core loop in the previous update.</p></div></div><div class="grid">${gs(UPD_RED)}</div></section>
 <section class="sec"><div class="sh"><div><h2>Release notes</h2></div></div><ol class="tl">${RELEASES.map(r=>`<li><time>${r[0]}</time><b>${esc(r[1])}</b><p>${esc(r[2])}</p></li>`).join('')}</ol></section>`;
 box.querySelectorAll('.ust b').forEach((b,i)=>setTimeout(()=>countUp(b,+b.dataset.n),120+i*90))}
/* ---- Motion: page transitions, nav pill, card entrances, ripples ---- */
function pageIn(sel){const el=$(sel);if(!el)return;el.classList.remove('pgin');void el.offsetWidth;el.classList.add('pgin')}
function movePill(){const a=document.querySelector('nav.main a[aria-current=page]'),pill=$('#navPill');if(!pill)return;if(!a||!a.offsetWidth){pill.style.opacity=0;return}pill.style.opacity=1;pill.style.width=a.offsetWidth+'px';pill.style.transform='translateX('+a.offsetLeft+'px)'}
addEventListener('resize',movePill);
const cardIO='IntersectionObserver' in window?new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){const c=e.target;const sib=[...c.parentNode.children].filter(x=>x.classList.contains('card')&&!x.classList.contains('in'));c.style.animationDelay=Math.min(6,Math.max(0,sib.indexOf(c)))*60+'ms';c.classList.add('in');cardIO.unobserve(c)}})},{rootMargin:'40px'}):null;
new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;const cs=n.classList&&n.classList.contains('card')?[n]:[...(n.querySelectorAll?n.querySelectorAll('.card:not(.in)'):[])];cs.forEach(c=>{if(cardIO)cardIO.observe(c);else c.classList.add('in')})}))}).observe(document.body,{childList:true,subtree:true});
document.querySelectorAll('.card').forEach(c=>{if(cardIO)cardIO.observe(c);else c.classList.add('in')});
/* ---- Section reveal hooks (classes only; the stylesheet keeps motion quiet) ---- */
addEventListener('scroll',()=>document.body.classList.toggle('scrolled',document.documentElement.scrollTop>20),{passive:true});
const secIO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');secIO.unobserve(e.target)}}),{threshold:.08}):null;
function watchSecs(){document.querySelectorAll('.dev:not(.seen),.sh:not(.seen),.mis:not(.seen),.daily:not(.seen),.ust:not(.seen),.stat:not(.seen),.ach:not(.seen),.tl li:not(.seen)').forEach(s=>{if(secIO)secIO.observe(s);else s.classList.add('seen')})}
new MutationObserver(()=>{clearTimeout(window._ws);window._ws=setTimeout(watchSecs,30)}).observe(document.body,{childList:true,subtree:true});setTimeout(watchSecs,50);
/* ---- Choose a game ---- */
let pickCat='All';
function renderPick(){const chips=['All',...CATS.filter(c=>GAMES.some(g=>g.cat===c))];$('#pickChips').innerHTML=chips.map(c=>`<button role="tab" data-pc="${esc(c)}" aria-selected="${c===pickCat}">${esc(c)}<em>${c==='All'?GAMES.length:GAMES.filter(g=>g.cat===c).length}</em></button>`).join('');
 let L=pickCat==='All'?GAMES.slice().sort((a,b)=>((ORD[a.id]??999)-(ORD[b.id]??999))):GAMES.filter(g=>g.cat===pickCat);if(pickCat==='All'){const fresh=['turbo-drift','stickman-sixes','night-courier','helix-drop','knife-toss','bubble-pop','hoop-shot','sky-stack','metro-dash','crowd-gates','fruit-merge'].map(i=>BY[i]).filter(Boolean);L=[...fresh,...L.filter(g=>!fresh.includes(g))]}
 $('#pickGrid').innerHTML=L.slice(0,pickCat==='All'?18:24).map(g=>card(g)).join('');$('#pickAll').href='#library'+(pickCat==='All'?'':'/'+encodeURIComponent(pickCat));$('#pickAll').textContent=pickCat==='All'?'See all '+GAMES.length:'See all '+pickCat}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#pickChips button');if(!b)return;pickCat=b.dataset.pc;renderPick();const g=$('#pickGrid');g.classList.remove('swap');void g.offsetWidth;g.classList.add('swap')});
/* ---- Cards ---- */
function card(g,o){o=o||{};const b=D.best[g.id];const tag=o.tag?`<span class="tag ${o.tagc||''}">${esc(o.tag)}</span>`:'';
 return`<a class="card" href="#${g.id}" data-id="${g.id}" aria-label="Play ${esc(g.name)}, ${esc(g.cat)}"><div class="pic"><img src="${cover(g.id)}" alt="" loading="lazy" decoding="async" width="440" height="440">${tag}${b!=null&&b>0?`<span class="pb">Best ${fmt(b)}</span>`:''}${medalHTML(g.id)}<span class="play">${ico('play')}Play</span></div><div class="meta"><span class="t">${esc(g.name)}</span><span class="c">${esc(g.cat)}</span>${o.nodesc?'':`<span class="d">${esc(g.hook)}</span>`}</div></a>`}

/* ---- Home ---- */
let heroI=0,heroT=null,heroList=[];
function setHero(i){if($('#hero').hidden){clearTimeout(heroT);return}const dir=i<heroI?-1:1;heroI=(i+heroList.length)%heroList.length;try{const hc=$('#hero');hc.style.setProperty('--hd',dir);hc.classList.remove('hswap');void hc.offsetWidth;hc.classList.add('hswap')}catch(e){}const g=heroList[heroI];$('#heroBg').style.backgroundImage=`url(${cover(g.id)})`;$('#heroArt').src=cover(g.id);$('#heroArt').alt=g.name+' artwork';$('#heroKick').textContent='Featured · '+g.cat;$('#heroTitle').textContent=g.name;$('#heroDesc').textContent=g.hook;
 const b=D.best[g.id];$('#heroChips').innerHTML=`<span class="chip">${esc(g.imp)}</span><span class="chip">${esc(g.ctl)}</span>`+(b!=null&&b>0?`<span class="chip a">Your best ${fmt(b)}</span>`:'');
 const f=D.fav.includes(g.id);$('#heroFav span').textContent=f?'In your favourites':'Add to favourites';$('#heroFav').setAttribute('aria-pressed',f);
 $$('#heroSel button').forEach((x,k)=>{x.setAttribute('aria-current',k===heroI);x.setAttribute('aria-selected',k===heroI)});clearTimeout(heroT);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)heroT=setTimeout(()=>{if(!$('#hero').classList.contains('held')&&!cur&&page==='home')setHero(heroI+1);else setHero(heroI)},8000)}
function renderHome(){syncDaily();const used=new Set(),take=(ids,n)=>{const out=[];for(const id of ids){if(out.length>=n)break;if(BY[id]&&!used.has(id)){used.add(id);out.push(BY[id])}}return out};
 HOT.forEach(id=>used.add(id));
 $('#hotGrid').innerHTML=HOT.map(id=>BY[id]).filter(Boolean).map(g=>{const b=D.best[g.id];return`<a class="hot" href="#${g.id}" data-id="${g.id}" aria-label="Play ${esc(g.name)}, ${esc(g.cat)}"><img src="covers/hot/${g.id}.jpg" alt="" width="720" height="540" decoding="async"><div class="hm"><small>${esc(g.cat)}${b>0?' · Best '+fmt(b):''}</small><h3>${esc(g.name)}</h3><p>${esc(g.hook)}</p><span class="btn pri">${ico('play')}Play now</span></div></a>`}).join('');
 heroList=FEATURED.map(id=>BY[id]).filter(Boolean);try{renderPick()}catch(e){}
 $('#heroSel').innerHTML=heroList.map((g,k)=>`<button role="tab" aria-label="${esc(g.name)}" data-k="${k}"><img src="${cover(g.id)}" alt=""><b></b></button>`).join('');setHero(heroI);
 const cont=take(D.recent,12);$('#secCont').hidden=!cont.length;$('#rowCont').innerHTML=cont.map(g=>card(g,{tag:D.last[g.id]!=null?'Last '+fmt(D.last[g.id]):null})).join('');
 try{renderMis()}catch(e){}const dg=dailyGame();used.add(dg.id);const db=D.best[dg.id];$('#daily').innerHTML=`<img src="${cover(dg.id)}" alt=""><div><div class="kick">${esc(dg.cat)} · ${D.daily.done?'Completed today':'Today only'}</div><h3>${esc(dg.name)}</h3><p>${db!=null&&db>0?'Beat your personal best of <strong>'+fmt(db)+'</strong>.':'Post your first score.'} Reward: 100 XP.${D.daily.streak>1?' Streak: '+D.daily.streak+' days.':''}</p>${D.daily.done?'<div class="done">✓ Done. Come back tomorrow for a new game.</div>':''}</div><a class="btn pri" href="#${dg.id}">${ico('play')}${D.daily.done?'Play again':'Take the challenge'}</a>`;
 const r=seeded(hashS('trend'+today()));const pool=TREND_POOL.slice().sort(()=>r()-.5);const tr=take(pool,10);$('#rowTrend').innerHTML=tr.map((g,k)=>`<div class="rank"><span class="n" aria-hidden="true">${k+1}</span>${card(g,{nodesc:1})}</div>`).join('');
 const nw=take(NEW_IDS.concat(UPD_IDS),16);$('#rowNew').innerHTML=nw.map(g=>card(g,UPD_IDS.includes(g.id)?{tag:'Updated',tagc:'upd'}:{tag:'New',tagc:'new'})).join('');
 const catScore={};Object.keys(D.plays).forEach(id=>{const g=BY[id];if(g)catScore[g.cat]=(catScore[g.cat]||0)+D.plays[id]});D.fav.forEach(id=>{const g=BY[id];if(g)catScore[g.cat]=(catScore[g.cat]||0)+5});
 const tops=Object.keys(catScore).sort((a,b)=>catScore[b]-catScore[a]).slice(0,3);let recIds;
 if(tops.length){recIds=GAMES.filter(g=>tops.includes(g.cat)&&!D.plays[g.id]).sort((a,b)=>tops.indexOf(a.cat)-tops.indexOf(b.cat)||ORD[a.id]-ORD[b.id]).map(g=>g.id);$('#recTitle').textContent='Recommended for you';$('#recSub').textContent='Because you play '+tops.join(', ')+' games.'}
 else{recIds=CATS.map(c=>GAMES.filter(g=>g.cat===c).sort((a,b)=>ORD[a.id]-ORD[b.id]).map(g=>g.id).find(id=>!used.has(id))).filter(Boolean);$('#recTitle').textContent='Start here';$('#recSub').textContent='One standout game from every genre.'}
 const rec=take(recIds,14);$('#secRec').hidden=!rec.length;$('#rowRec').innerHTML=rec.map(g=>card(g)).join('');
 $('#cats').innerHTML=CATS.map(c=>{const n=GAMES.filter(g=>g.cat===c).length;return n?`<a class="cat" href="#library/${encodeURIComponent(c)}"><img src="covers/cat/${catSlug(c)}.png" alt="" loading="lazy" decoding="async" width="660" height="372"><b>${esc(c)}</b><small>${n}</small></a>`:''}).join('');
 const popIds=POPULAR.slice().sort((a,b)=>(D.plays[b]||0)-(D.plays[a]||0));const pop=take(popIds,14);$('#rowPop').innerHTML=pop.map(g=>card(g)).join('');
 const fav=take(D.fav,20);$('#secFav').hidden=!fav.length;$('#rowFav').innerHTML=fav.map(g=>card(g)).join('');
 const s=stats(),L=lvlOf(D.xp);$('#statMini').innerHTML=statTiles(s,L).slice(0,4).join('');
 $$('main .sec .nav').forEach(n=>{if(!n.children.length)n.innerHTML=`<button aria-label="Scroll left">${ico('left')}</button><button aria-label="Scroll right">${ico('right')}</button>`})}
function statTiles(s,L){const t=Math.round(s.time/60);return[`<div class="stat"><span>Player level</span><strong>${L.l}</strong><em>${fmt(L.next)} XP to level ${L.l+1}</em><div class="xp"><i style="width:${L.p}%"></i></div></div>`,`<div class="stat"><span>Games played</span><strong>${s.played}<small style="font-size:15px;color:var(--mu)"> / ${GAMES.length}</small></strong><em>${s.runs} runs finished</em></div>`,`<div class="stat"><span>Personal bests</span><strong>${s.pbs}</strong><em>games with a score on the board</em></div>`,`<div class="stat"><span>Achievements</span><strong>${Object.keys(D.ach).length}<small style="font-size:15px;color:var(--mu)"> / ${ACH.length}</small></strong><em>${Object.keys(D.ach).length?'keep collecting':'finish a run to start'}</em></div>`,`<div class="stat"><span>Time played</span><strong>${t>=60?Math.floor(t/60)+'h '+(t%60)+'m':t+'m'}</strong><em>across all games</em></div>`,`<div class="stat"><span>Daily streak</span><strong>${D.daily.streak||0}</strong><em>${D.daily.count||0} challenges completed</em></div>`]}
document.addEventListener('click',e=>{const nb=e.target.closest('.sh .nav button');if(nb){const row=nb.closest('.sec').querySelector('.row');row.scrollBy({left:(nb===nb.parentNode.firstElementChild?-1:1)*row.clientWidth*.85,behavior:'smooth'})}const hs=e.target.closest('#heroSel button');if(hs)setHero(+hs.dataset.k)});
$('#hero').addEventListener('pointerenter',()=>$('#hero').classList.add('held'));$('#hero').addEventListener('pointerleave',()=>$('#hero').classList.remove('held'));
$('#heroPlay').onclick=()=>{location.hash=heroList[heroI].id};
$('#heroFav').onclick=()=>{toggleFav(heroList[heroI].id);setHero(heroI)};

/* ---- Library ---- */
let lcat='All',half='all',sortBy='feat',q='';
function renderLib(){const list0=GAMES.filter(g=>(lcat==='All'||g.cat===lcat)&&(!q||(g.name+' '+g.cat+' '+g.imp+' '+g.hook).toLowerCase().includes(q)));
 $('#filters').innerHTML=['All',...CATS].map(c=>`<button aria-pressed="${c===lcat}" data-c="${esc(c)}">${esc(c)}<span>${c==='All'?GAMES.length:GAMES.filter(g=>g.cat===c).length}</span></button>`).join('');
 $$('.seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.half===half));$('#sort').value=sortBy;
 const srt=l=>{const a=l.slice();if(sortBy==='az')a.sort((x,y)=>x.name.localeCompare(y.name));else if(sortBy==='played')a.sort((x,y)=>(D.plays[y.id]||0)-(D.plays[x.id]||0)||ORD[x.id]-ORD[y.id]);else if(sortBy==='best')a.sort((x,y)=>(D.best[y.id]||0)-(D.best[x.id]||0)||ORD[x.id]-ORD[y.id]);else if(sortBy==='cat')a.sort((x,y)=>CATS.indexOf(x.cat)-CATS.indexOf(y.cat)||ORD[x.id]-ORD[y.id]);else a.sort((x,y)=>x.n-y.n);return a};
 $('#libTitle').textContent=q?'Results for “'+q+'”':lcat==='All'?'All '+GAMES.length+' games':lcat+' games';
 const grid=l=>l.length?`<div class="grid">${srt(l).map(g=>card(g)).join('')}</div>`:`<div class="grid"><div class="empty">No games match. Try “race”, “puzzle”, “cricket” or “2 player”.</div></div>`;
 let h='';const nn=n=>n+' '+(n===1?'game':'games');if(half==='all'&&!q&&lcat==='All'){h=CATS.filter(c=>list0.some(g=>g.cat===c)).map(c=>{const l=list0.filter(g=>g.cat===c);return `<div class="lsub"><h2>${c}</h2><span>${nn(l.length)}</span></div>`+grid(l)}).join('')}else{h=`<div class="lsub"><h2>${q?'Matching games':lcat==='All'?'Every game':lcat}</h2><span>${nn(list0.length)}</span></div>`+grid(list0)}$('#libBody').innerHTML=h}
$('#filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;lcat=b.dataset.c;history.replaceState(null,'','#library'+(lcat==='All'?'':'/'+encodeURIComponent(lcat)));renderLib()});
$$('.seg button').forEach(b=>b.onclick=()=>{half=b.dataset.half;renderLib()});
$('#sort').onchange=e=>{sortBy=e.target.value;renderLib()};
let qT;$('#q').addEventListener('input',e=>{const nq=e.target.value.trim().toLowerCase();if(nq&&!q&&lcat!=='All'){lcat='All';try{history.replaceState(null,'','#library')}catch(x){}}q=nq;clearTimeout(qT);qT=setTimeout(()=>{if(page!=='lib'){if(q){lcat='All';go('#library')}}else renderLib()},90)});
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'){const f=$('#libBody .card');if(f&&q)location.hash=f.dataset.id}});

/* ---- Stats page ---- */
function renderStats(){const s=stats(),L=lvlOf(D.xp);$('#statFull').innerHTML=statTiles(s,L).join('');const n=Object.keys(D.ach).length;$('#achSub').textContent=n+' of '+ACH.length+' unlocked';
 $('#achList').innerHTML=ACH.map(a=>`<div class="ach${D.ach[a[0]]?' on':''}"><i>${a[3]}</i><div><b>${esc(a[1])}</b><small>${esc(a[2])}${D.ach[a[0]]?' · unlocked '+new Date(D.ach[a[0]]).toLocaleDateString():''}</small></div></div>`).join('');
 const bl=Object.keys(D.best).filter(id=>BY[id]&&D.best[id]>0).sort((a,b)=>(D.plays[b]||0)-(D.plays[a]||0)).map(id=>BY[id]);$('#bestGrid').innerHTML=bl.length?bl.map(g=>card(g,{nodesc:1})).join(''):'<div class="empty">No personal bests yet. Finish a run in any game to set one.</div>';
 const rl=D.recent.map(id=>BY[id]).filter(Boolean);$('#recentGrid').innerHTML=rl.length?rl.map(g=>card(g,{nodesc:1,tag:D.last[g.id]!=null?'Last '+fmt(D.last[g.id]):null})).join(''):'<div class="empty">Nothing yet. Pick any game to start.</div>'}

/* ---- Pages and routing ---- */
let page='home';
function showPage(p){const changed=page!==p;page=p;$('#pgHome').hidden=p!=='home';$('#pgLib').hidden=p!=='lib';$('#pgStats').hidden=p!=='stats';$('#pgUpd').hidden=p!=='upd';$('#navHome').setAttribute('aria-current',p==='home'?'page':'false');$('#navLib').setAttribute('aria-current',p==='lib'?'page':'false');$('#navStats').setAttribute('aria-current',p==='stats'?'page':'false');$('#navUpd').setAttribute('aria-current',p==='upd'?'page':'false');
 if(p==='home')renderHome();if(p==='lib')renderLib();if(p==='stats')renderStats();if(p==='upd')renderUpd();movePill();document.querySelectorAll('.tabbar [data-tab]').forEach(t=>t.setAttribute('aria-current',t.dataset.tab===p?'page':'false'));if(changed)pageIn({home:'#pgHome',lib:'#pgLib',stats:'#pgStats',upd:'#pgUpd'}[p])}
function go(h){if(location.hash===h)route();else location.hash=h}
document.addEventListener('click',e=>{const a=e.target.closest('[data-go=home]');if(a){e.preventDefault();q='';$('#q').value='';lcat='All';if(cur)close(true);try{history.pushState(null,'',location.pathname+location.search)}catch(x){location.hash=''}showPage('home');scrollTo({top:0})}});
function route(){const h=decodeURIComponent(location.hash.slice(1));if(h.startsWith('library')){let c=h.split('/')[1];if(c==='Action')c='Action & Shooting';if(c&&CATS.includes(c))lcat=c;if(cur)close(true);if(page!=='lib'){showPage('lib');scrollTo({top:0})}else renderLib();return}
 if(h==='stats'){if(cur)close(true);showPage('stats');scrollTo({top:0});return}  if(h==='updates'){if(cur)close(true);showPage('upd');scrollTo({top:0});return}
 if(h&&BY[h]){open(h);return}if(cur)close(true);if(page!=='home'||!h)showPage(page==='home'?'home':page)}
addEventListener('hashchange',route);

/* ---- Player ---- */
let cur=null,frame=null,overs=0,adTimer=null,isPaused=false,t0=0,autoLow=false,lastScore=0;
const view=$('#view'),stage=$('#stage');
function post(t,d){if(frame&&frame.contentWindow)frame.contentWindow.postMessage({miv:1,t:t,d:d},'*')}
const KEYC={};function keysOf(id){if(KEYC[id])return KEYC[id];const src=SRC['g:'+id]||'';const k=new Set(src.match(/\b(Arrow(?:Up|Down|Left|Right)|Key[A-Z]|Space|Enter|Shift(?:Left|Right)|Digit[0-9])\b/g)||[]);if(/\bjoy\(\)/.test(src))['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].forEach(x=>k.add(x));k.delete('KeyP');return KEYC[id]={keys:[...k],asp:/C\.aspect|innerWidth\s*<\s*innerHeight|innerHeight\s*>\s*innerWidth/.test(src)}}
const TOUCH=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window);
/* A game may keep one small save of its own (story progress, money, outfits). It stays on this device */
const SAVEMAX=20000;
function readSave(id){try{return JSON.parse(localStorage.getItem('miv.save.'+id)||'null')}catch(e){return null}}
function writeSave(id,d){try{const s=JSON.stringify(d);if(s&&s.length<=SAVEMAX)localStorage.setItem('miv.save.'+id,s)}catch(e){}}
/* Optional extras for the MIV City 7 hero: models/player.glb and images/hero-portrait.png. Missing files are normal, the built-in hero is used */
let heroFiles=null;
function heroAssets(){return heroFiles||(heroFiles=(async()=>{const get=async(u,f)=>{try{const r=await fetch(BASE+u);return r.ok?await f(r):null}catch(e){return null}};
 const [glb,pic]=await Promise.all([get('models/player.glb',async r=>{const b=await r.arrayBuffer();return b.byteLength>20&&new DataView(b).getUint32(0,true)===0x46546C67?b:null}),get('images/hero-portrait.png',async r=>{const b=await r.blob();if(!/^image\//.test(b.type)||b.size>6e6)return null;return new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=()=>ok(null);f.readAsDataURL(b)})})]);
 const loader=glb?await get('vendor/GLTFLoader.js',r=>r.text()):null;return{glb:loader?glb:null,loader:loader,pic:pic}})())}
function meta(g){const kk=keysOf(g.id);return JSON.stringify({keys:kk.keys,asp:kk.asp,pad:(D.pad||{})[g.id],id:g.id,name:g.name,cat:g.cat,ctl:g.ctl,coins:coins(),best:D.best[g.id]!=null?D.best[g.id]:null,music:D.music!==false,q:D.q||'high',nomusic:NOMUSIC.includes(g.id),save:readSave(g.id),calm:matchMedia('(prefers-reduced-motion: reduce)').matches}).replace(/</g,'\\u003c')}
/* ---- Game files: the page ships without them. The engine is fetched once in the background and each game's code when it is opened.
   Everything is inlined into the frame, because sandboxed frames cannot share a cache and would download it again for every game ---- */
const SRC={},WAIT={},BASE=location.origin+location.pathname.replace(/[^/]*$/,'');
function grab(key,url){if(SRC[key])return Promise.resolve(SRC[key]);if(WAIT[key])return WAIT[key];
 const once=()=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),45000);return fetch(url,{signal:c.signal}).then(r=>{if(!r.ok)throw Error(r.status+' '+url);return r.text()}).then(x=>{if(!x||/<\/script/i.test(x))throw Error('bad file '+url);return x}).finally(()=>clearTimeout(t))};
 return WAIT[key]=once().catch(once).then(x=>{delete WAIT[key];return SRC[key]=x},e=>{delete WAIT[key];throw e})}
const grabGame=id=>grab('g:'+id,BASE+'play/'+id+'.js?v='+VERS[id]);
const grabEngine=()=>Promise.all([grab('three',BASE+'vendor/three.min.js').catch(()=>grab('three',THREE_URL)),grab('kit',BASE+'play/_kit.js?v='+VERS._kit),grab('css',BASE+'play/_kit.css?v='+VERS._css)]);
grabEngine().catch(()=>{});
/* a finger or pointer landing on a card starts its download early */
document.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('[data-id]');if(c&&BY[c.dataset.id])grabGame(c.dataset.id).catch(()=>{})},{passive:true});
function doc(g){return'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@500&family=Sora:wght@500;600;700;800&family=Inter:wght@400;500&family=Lilita+One&family=Nunito:wght@700;800&display=swap" rel="stylesheet" media="print" onload="this.media=\'all\'"><style>'+SRC.css+'</style></head><body><div id="hud"></div><div id="msg"></div>'+'<script>'+SRC.three+'<\/script><script>const MIVMETA='+meta(g)+';\n'+SRC.kit+'\n'+SRC['g:'+g.id]+'<\/script></body></html>'}
function rel(g){const r=seeded(hashS(g.id));return GAMES.filter(x=>x.id!==g.id&&x.cat===g.cat).sort((a,b)=>(D.plays[a.id]?1:0)-(D.plays[b.id]?1:0)||r()-.5).slice(0,6)}
function fmtT(s){const m=Math.round((s||0)/60);return m>=60?Math.floor(m/60)+'h '+(m%60)+'m':m+'m'}
function updateSide(g){const b=D.best[g.id];try{const m=medalOf(g.id),ng=nextGoal(g.id);$('#sMed').innerHTML=[1,2,3].map(k=>`<i class="${m>=k?'on':''}">${MED[k]}</i>`).join('');$('#sGoal').textContent=ng?'Next: '+ng.ic+' '+ng.name+' at '+fmt(ng.target):'Finish a run with a score to win bronze.'}catch(e){}$('#vBest').textContent=b!=null?fmt(b):'–';$('#sBest').textContent=b!=null?fmt(b):'–';$('#sRuns').textContent=fmt(D.plays[g.id]||0);$('#sTime').textContent=fmtT(D.time[g.id]);
 const f=D.fav.includes(g.id);$('#bFav').setAttribute('aria-pressed',f);$('#bFav').title=f?'Remove from favourites':'Add to favourites';
 $('#bMute').classList.toggle('off',!!D.muted);$('#bMute').title=D.muted?'Sound effects: off':'Sound effects: on';$('#bMusic').classList.toggle('off',D.music===false||NOMUSIC.includes(g.id));$('#bMusic').title=NOMUSIC.includes(g.id)?'This game makes its own music':D.music===false?'Music: off':'Music: on';
 $('#bGfx').classList.toggle('off',(D.q||'high')==='low'||autoLow);$('#bGfx').title='Graphics: '+((D.q||'high')==='low'?'low (faster)':autoLow?'auto-reduced for speed':'high (shadows on)')}
$$('[data-proxy]').forEach(b=>b.onclick=()=>{const t=$('#'+b.dataset.proxy);if(b.dataset.proxy==='bHelp')$('#pauseOv').classList.remove('on');t.click();syncProxy()});
function syncProxy(){$$('[data-proxy]').forEach(b=>{const t=$('#'+b.dataset.proxy);b.classList.toggle('off',t.classList.contains('off'));b.setAttribute('aria-pressed',t.getAttribute('aria-pressed')||'false')})}
function setPause(p){if($('#adbreak').classList.contains('on'))return;syncProxy();if(!cur)return;isPaused=p;$('#pauseOv').classList.toggle('on',p);post(p?'pause':'resume');$('#bPause').innerHTML=ico(p?'play':'pause');$('#bPause').setAttribute('aria-label',p?'Resume':'Pause');if(!p){try{frame.focus()}catch(e){}}}
function load(g){clearTimeout(window._ab);clearInterval(adTimer);flushTime();if(frame){frame.remove();frame=null}$$('#stage .over').forEach(o=>o.classList.remove('on'));isPaused=false;autoLow=false;$('#bPause').innerHTML=ico('pause');
 $('#vScore').textContent='0';$('#vLvBox').hidden=true;lastScore=0;
 const tk=++loadTk,ld=$('#gload');ld.className='';clearTimeout(loadT);loadT=setTimeout(()=>{if(tk===loadTk)ld.className='on'},180);$('#gloadT').textContent='Loading '+g.name;
 Promise.all([grabEngine(),grabGame(g.id)]).then(()=>{if(tk!==loadTk||cur!==g)return;clearTimeout(loadT);ld.className='';mount(g)},()=>{if(tk!==loadTk||cur!==g)return;clearTimeout(loadT);$('#gloadT').textContent=g.name+' could not load. Check your connection.';ld.className='on fail'})}
let loadTk=0,loadT=0;$('#gloadB').onclick=()=>{if(cur)load(cur)};
function mount(g){frame=document.createElement('iframe');frame.setAttribute('sandbox','allow-scripts allow-pointer-lock');frame.setAttribute('allow','autoplay; gamepad; fullscreen');frame.title=g.name;frame.srcdoc=doc(g);stage.prepend(frame);Tilt.sync(g);frame.addEventListener('load',()=>{post('mute',D.muted);if(isPaused||$('#helpOv').classList.contains('on'))post('pause');if(Tilt.on)post('tilt',{on:true,x:0,y:0});try{frame.focus()}catch(e){}})}
function open(id){const g=BY[id];if(!g)return;cur=g;$('#vTitle').textContent=g.name;$('#vCat').textContent=g.cat;$('#vHook').textContent=g.hook;$('#vCtl').innerHTML='<strong style="color:var(--tx)">Controls:</strong> '+esc(g.ctl);
 $('#pTitle').textContent=g.name;$('#pCtl').textContent='Controls: '+g.ctl;$('#hTitle').textContent=g.name;$('#hCat').textContent=g.cat+' · How to play';$('#hHook').textContent=g.hook;$('#hCtl').textContent=g.ctl;$('#hImp').textContent='A fresh take on the classic '+g.imp.toLowerCase()+' game.';
 $('#vRel').innerHTML=rel(g).map(x=>`<button data-id="${x.id}" title="${esc(x.name)}" aria-label="Play ${esc(x.name)}"><img src="${cover(x.id)}" alt="" loading="lazy"></button>`).join('');
 updateSide(g);clearTimeout(window._vc);view.classList.remove('closing');view.classList.add('on');document.body.style.overflow='hidden';load(g);
 D.recent=[g.id,...D.recent.filter(x=>x!==g.id)];Store.save()}
function flushTime(){if(cur&&t0){const s=Math.min(1800,(performance.now()-t0)/1000);D.time[cur.id]=Math.round((D.time[cur.id]||0)+s);t0=0;Store.save()}}
function close(silent){flushTime();loadTk++;clearTimeout(loadT);if(Tilt.on)Tilt.stop();if(frame){frame.remove();frame=null}clearInterval(adTimer);clearTimeout(window._ab);if(document.fullscreenElement)try{document.exitFullscreen()}catch(e){}view.classList.add('closing');clearTimeout(window._vc);window._vc=setTimeout(()=>view.classList.remove('on','fs','closing'),280);document.body.style.overflow='';cur=null;
 if(!silent&&BY[decodeURIComponent(location.hash.slice(1))]){try{history.replaceState(null,'',location.pathname+location.search+(page==='lib'?'#library':page==='stats'?'#stats':''))}catch(e){location.hash=''}}showPage(page)}
$('#vRel').addEventListener('click',e=>{const b=e.target.closest('button');if(b)location.hash=b.dataset.id});
/* ---- Tilt steering: the game frame cannot read motion sensors, so the site does and forwards them ---- */
const Tilt={on:false,z:null,last:0,x:0,y:0,
 can(){return TOUCH&&('DeviceOrientationEvent' in window)},
 ev(e){if(!Tilt.on||e.beta==null)return;const a=((screen.orientation&&screen.orientation.angle)!=null?screen.orientation.angle:(window.orientation||0))|0;let lr,fb;if(a===90){lr=e.beta;fb=-e.gamma}else if(a===-90||a===270){lr=-e.beta;fb=e.gamma}else{lr=e.gamma;fb=e.beta}
  if(!Tilt.z)Tilt.z={lr:lr,fb:fb};const cl=v=>Math.max(-1,Math.min(1,v));Tilt.x=cl((lr-Tilt.z.lr)/24);Tilt.y=cl(-(fb-Tilt.z.fb)/24);const now=performance.now();if(now-Tilt.last>33){Tilt.last=now;post('tilt',{on:true,x:Tilt.x,y:Tilt.y})}},
 async toggle(){if(this.on){this.stop();return}try{if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission){const r=await DeviceOrientationEvent.requestPermission();if(r!=='granted'){toast('📱','Tilt needs motion access','Allow motion and orientation access in your browser settings, then try again.');return}}}catch(e){}
  this.on=true;this.z=null;addEventListener('deviceorientation',this.ev);$('#bTilt').setAttribute('aria-pressed','true');toast('📱','Tilt steering on','Hold the phone the way you like, then tilt to steer. Tap the tilt button again to switch off.')},
 stop(){this.on=false;removeEventListener('deviceorientation',this.ev);post('tilt',{on:false,x:0,y:0});const b=$('#bTilt');if(b)b.setAttribute('aria-pressed','false')},
 sync(g){const b=$('#bTilt');if(!b)return;const k=keysOf(g.id).keys;const ok=this.can()&&k.some(x=>/^(Arrow(Left|Right)|Key[AD])$/.test(x));b.hidden=!ok;if(!ok&&this.on)this.stop();if(this.on){this.z=null}}};
$('#bTilt').onclick=()=>Tilt.toggle();
$('#bClose').onclick=()=>close();$('#pExit').onclick=()=>close();
$('#bRestart').onclick=$('#pRestart').onclick=()=>{if(cur)load(cur)};
$('#bPause').onclick=()=>setPause(!isPaused);$('#pResume').onclick=()=>setPause(false);
$('#bHelp').onclick=()=>{$('#helpOv').classList.add('on');post('pause')};$('#hOk').onclick=()=>{$('#helpOv').classList.remove('on');if(isPaused)$('#pauseOv').classList.add('on');else post('resume');try{frame.focus()}catch(e){}};
$('#bMute').onclick=()=>{D.muted=!D.muted;Store.save();renderSnd();post('mute',D.muted);updateSide(cur)};
$('#bMusic').onclick=()=>{if(NOMUSIC.includes(cur.id))return toast('🎵','Built-in soundtrack','This game plays its own music.');D.music=D.music===false;Store.save();post('music',D.music);updateSide(cur)};
$('#bGfx').onclick=()=>{D.q=(D.q||'high')==='high'&&!autoLow?'low':'high';autoLow=false;Store.save();post('quality',D.q);updateSide(cur);toast('🎛️','Graphics: '+(D.q==='high'?'high':'low'),D.q==='high'?'Shadows and sharper rendering are on.':'Faster rendering for older devices.')};
function toggleFav(id){D.fav=D.fav.includes(id)?D.fav.filter(x=>x!==id):[id,...D.fav];Store.save();checkAch()}
$('#bFav').onclick=()=>{if(!cur)return;toggleFav(cur.id);updateSide(cur)};
function fsOn(){return !!document.fullscreenElement||view.classList.contains('pfs')}
$('#bFull').onclick=()=>{if(fsOn()){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});view.classList.remove('fs','pfs');return}
 const p=view.requestFullscreen?view.requestFullscreen({navigationUI:'hide'}):null;if(p&&p.then)p.then(()=>{try{if(cur&&(/Driving|Racing|Open World/.test(cur.cat)||cur.id==='apex-strike')&&screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>view.classList.add('fs','pfs'));else view.classList.add('fs','pfs');try{frame.focus()}catch(e){}};
document.addEventListener('fullscreenchange',()=>{view.classList.toggle('fs',!!document.fullscreenElement||view.classList.contains('pfs'))});
addEventListener('keydown',e=>{if(!cur)return;if(e.key==='Escape'){if($('#helpOv').classList.contains('on'))return $('#hOk').click();if(view.classList.contains('pfs'))return view.classList.remove('fs','pfs');setPause(!isPaused)}else if((e.key==='p'||e.key==='P')&&e.target.tagName!=='INPUT')setPause(!isPaused)});
function adBreak(){if(isPaused||$('#helpOv').classList.contains('on')){clearTimeout(window._ab);window._ab=setTimeout(()=>{if(cur&&frame&&!document.hidden)adBreak()},4000);return}const ab=$('#adbreak'),btn=$('#adSkip');let n=5;post('pause');ab.classList.add('on');btn.disabled=true;btn.textContent='Continue in '+n;clearInterval(adTimer);
 adTimer=setInterval(()=>{n--;if(n>0){btn.textContent='Continue in '+n}else{clearInterval(adTimer);btn.disabled=false;btn.textContent='Continue'}},1000)}
$('#adSkip').onclick=()=>{$('#adbreak').classList.remove('on');if(!isPaused)post('resume');try{frame.focus()}catch(e){}};
addEventListener('message',e=>{if(!frame||e.source!==frame.contentWindow)return;const m=e.data;if(!m||!m.miv||!cur)return;const id=cur.id;
 if(m.t==='start'){D.plays[id]=(D.plays[id]||0)+1;t0=performance.now();lastScore=0;$('#vScore').textContent='0';Store.save();updateSide(cur)}
 else if(m.t==='score'){const s=+m.d||0;lastScore=s;$('#vScore').textContent=fmt(s)}
 else if(m.t==='hud'){const d=m.d||{};if(d.lv){const p=d.lv.split(' ');$('#vLvL').textContent=p[0];$('#vLv').textContent=p.slice(1).join(' ');$('#vLvBox').hidden=false}else $('#vLvBox').hidden=true;const pr=$('#vProg');if(d.pr&&d.lv){pr.hidden=false;pr.firstElementChild.style.width=Math.min(100,d.pr[0]/d.pr[1]*100)+'%'}else pr.hidden=true}
 else if(m.t==='reqPause'){if(!$('#adbreak').classList.contains('on'))setPause(!isPaused)}
 else if(m.t==='coins'){if(PAYS.includes(id))addCoins(m.d)}
 else if(m.t==='save'){writeSave(id,m.d)}
 else if(m.t==='wantAssets'){if(id==='palm-vice')heroAssets().then(a=>{if(cur&&cur.id===id&&(a.glb||a.pic))post('assets',a)})}
 else if(m.t==='refill'){refillCoins()}
 else if(m.t==='exit'){close()}
 else if(m.t==='autolow'){autoLow=true;updateSide(cur)}
 else if(m.t==='pad'){D.pad=D.pad||{};D.pad[id]=!!m.d;Store.save()}
 else if(m.t==='over'){const s=+m.d||0;$('#vScore').textContent=fmt(s);const prev=D.best[id]!=null?D.best[id]:null;const nb=s>0&&(prev==null||s>prev);const m0=medalOf(id);if(s>0&&D.first[id]==null)D.first[id]=s;if(prev==null||s>prev)D.best[id]=s;const m1=medalOf(id),medalUp=m1>m0;D.last[id]=s;flushTime();t0=performance.now();
  let xp=10+(s>0?5:0)+(nb?25:0);syncDaily();const dg=dailyGame();let dailyNow=false;if(dg.id===id&&!D.daily.done&&(nb||(prev!=null&&s>=prev&&s>0))){D.daily.done=true;D.daily.count=(D.daily.count||0)+1;const y=new Date(Date.now()-864e5);const yd=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();D.daily.streak=D.daily.last===yd?(D.daily.streak||0)+1:1;D.daily.last=today();xp+=100;dailyNow=true}
  let medXP=medalUp?[0,30,60,120][m1]:0;const firstPlay=!(D.plays[id]>1);xp+=medXP;const mr=misUpdate({id:id,nb:nb,medalUp:medalUp});xp+=mr.xp;const L0=lvlOf(D.xp);Store.save();addXP(xp);const L1=lvlOf(D.xp);const un=checkAch({score:s,prev:prev});if(medalUp){toast(MED[m1],MEDN[m1]+' medal',BY[id].name+' · +'+medXP+' XP');un.unshift({n:MEDN[m1]+' medal won',d:'+'+medXP+' XP',ic:MED[m1]})}un.push(...mr.done);if(nb&&!PAYS.includes(id)){addCoins(25);un.push({n:'+25 coins',d:'For a new best',ic:'🪙'})}renderMis();if(dailyNow){toast('📅','Daily challenge complete','+100 XP. Streak: '+D.daily.streak+(D.daily.streak===1?' day':' days'));un.unshift({n:'Daily challenge complete',d:'+100 XP',ic:'📅'})}
  const win=nb||medalUp||dailyNow;const ptsGain=win?(nb?25+Math.min(75,Math.round(Math.log10(Math.max(10,s))*10)):0)+(medalUp?[0,50,100,200][m1]:0)+(dailyNow?100:0)+mr.xp:0;if(win){D.wins=(D.wins||0)+1;addPts(ptsGain)}Store.save();renderCorner(firstPlay);const ng=nextGoal(id);post('result',{win:win,pts:ptsGain,totalPts:D.pts,score:s,best:D.best[id]!=null?D.best[id]:s,prev:prev,newBest:nb,plays:D.plays[id]||1,medal:m1,medalUp:medalUp,next:ng,xp:xp,lvl:L1.l,lvlP:L1.p,lvlUp:L1.l>L0.l,unlocked:un.map(a=>({n:a.n,d:a.d||'',ic:a.ic}))});updateSide(cur);
  overs++;}});
document.addEventListener('visibilitychange',()=>{if(!cur)return;if(document.hidden)post('pause');else if(!isPaused&&!$('#helpOv').classList.contains('on')&&!$('#adbreak').classList.contains('on'))post('resume')});
addEventListener('pagehide',flushTime);

renderCorner(false);renderCoins();renderSnd();setTimeout(movePill,60);$('#footCats').textContent=CATS.map(c=>c+' '+GAMES.filter(g=>g.cat===c).length).join(' · ');
renderLvl();showMode();showPage('home');route();

/* ---- Brand hero: cover mosaic and "Surprise me" ---- */
(function(){const m=$('#bhMosaic');if(!m)return;const pool=[...new Set([].concat(FEATURED,POPULAR,TREND_POOL))].filter(id=>BY[id]).slice(0,12);while(pool.length<12)pool.push(GAMES[pool.length%GAMES.length].id);
 m.innerHTML=[0,1,2].map(c=>'<div class="col">'+pool.slice(c*4,c*4+4).concat(pool.slice(c*4,c*4+4)).map(id=>`<a href="#${id}" tabindex="-1"><img src="${cover(id)}" alt="" loading="lazy" decoding="async"><span>${esc(BY[id].name)}</span></a>`).join('')+'</div>').join('');
 const gc=$('#bhGenres');if(gc)gc.textContent=CATS.filter(c=>GAMES.some(g=>g.cat===c)).length;
 $('#bhPlay').onclick=()=>{const L=GAMES.filter(g=>g.cat!=='Casino'),g=L[Math.floor(Math.random()*L.length)];location.hash=g.id}})();
