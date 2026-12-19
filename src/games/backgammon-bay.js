S.background=new THREE.Color(0x0e5a6a);lights(1.1);
const brd=new THREE.Mesh(new THREE.BoxGeometry(16.4,.4,11),mat(0x6b3a1e));brd.position.y=-.25;S.add(brd);const felt=new THREE.Mesh(new THREE.BoxGeometry(15.4,.1,10),mat(0x2a7a4a));felt.position.y=0;S.add(felt);
const barM=new THREE.Mesh(new THREE.BoxGeometry(1,.3,10),mat(0x6b3a1e));barM.position.y=.1;S.add(barM);const tray=new THREE.Mesh(new THREE.BoxGeometry(1.2,.3,10),mat(0x5a2e16));tray.position.set(7.9,.1,0);S.add(tray);
function PX(i){return i<6?6.5-i:i<12?-1.5-(i-6):i<18?-6.5+(i-12):1.5+(i-18)}function isTop(i){return i>=12}
const hits=[];for(let i=0;i<24;i++){const sh=new THREE.Shape();sh.moveTo(-.48,0);sh.lineTo(.48,0);sh.lineTo(0,4.2);sh.lineTo(-.48,0);const tri=new THREE.Mesh(new THREE.ShapeGeometry(sh),mat(i%2?0xf2e2c0:0xb8442a,{side:THREE.DoubleSide}));tri.rotation.x=isTop(i)?Math.PI/2:-Math.PI/2;tri.position.set(PX(i),.06,isTop(i)?-4.9:4.9);S.add(tri);
 const hb=new THREE.Mesh(new THREE.BoxGeometry(.98,.1,4.6),new THREE.MeshBasicMaterial({color:0x3dff8a,transparent:true,opacity:0,depthWrite:false}));hb.position.set(PX(i),.12,isTop(i)?-2.6:2.6);hb.userData.p=i;S.add(hb);hits.push(hb)}
const barHit=new THREE.Mesh(new THREE.BoxGeometry(1,.1,10),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:0,depthWrite:false}));barHit.position.y=.3;barHit.userData.p=-1;S.add(barHit);hits.push(barHit);
const offHit=new THREE.Mesh(new THREE.BoxGeometry(1.2,.1,10),new THREE.MeshBasicMaterial({color:0x3dff8a,transparent:true,opacity:0,depthWrite:false}));offHit.position.set(7.9,.3,0);offHit.userData.p=24;S.add(offHit);hits.push(offHit);
const pool=[];const WM=mat(0xf6f0e2,{roughness:.4}),BM=mat(0x1c1c2a,{roughness:.4});for(let i=0;i<30;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.44,.44,.22,24),i<15?WM:BM);S.add(c);pool.push(c)}
const dice=[0,1].map(i=>{const d=labelMesh('',.9,.9,'#ffffff','#141a3a','900 190px Nunito');d.rotation.x=-Math.PI/2;d.position.set(i?-3.5:-5,.5,0);const cb=new THREE.Mesh(new THREE.BoxGeometry(.9,.9,.9),mat(0xffffff));cb.position.set(d.position.x,.05,0);S.add(cb,d);d.position.y=.51;return{l:d,c:cb}});
function init(){const b=new Array(24).fill(0);b[23]=2;b[12]=5;b[7]=3;b[5]=5;b[0]=-2;b[11]=-5;b[16]=-3;b[18]=-5;return{b:b,bar:[0,0],off:[0,0]}}
function cl(s){return{b:s.b.slice(),bar:s.bar.slice(),off:s.off.slice()}}
function own(s,i,sd){return sd?Math.max(0,-s.b[i]):Math.max(0,s.b[i])}function opp(s,i,sd){return own(s,i,1-sd)}
function home(s,sd){if(s.bar[sd])return false;for(let i=0;i<24;i++)if(own(s,i,sd)&&(sd?i<18:i>5))return false;return true}
function singles(s,sd,d){const out=[];if(s.bar[sd]){const t=sd?d-1:24-d;if(opp(s,t,sd)<2)out.push({f:-1,t:t,d:d});return out}const hm=home(s,sd);
 for(let i=0;i<24;i++){if(!own(s,i,sd))continue;const t=sd?i+d:i-d;if(t>=0&&t<24){if(opp(s,t,sd)<2)out.push({f:i,t:t,d:d})}else if(hm){const exact=sd?t===24:t===-1;let far=true;if(!exact){if(sd){for(let j=18;j<i;j++)if(own(s,j,sd))far=false}else{for(let j=i+1;j<6;j++)if(own(s,j,sd))far=false}}if(exact||far)out.push({f:i,t:24,d:d})}}return out}
function apply(s,m,sd){const n=cl(s),sg=sd?-1:1;if(m.f<0)n.bar[sd]--;else n.b[m.f]-=sg;if(m.t===24)n.off[sd]++;else{if(opp(n,m.t,sd)===1){n.b[m.t]=0;n.bar[1-sd]++}n.b[m.t]+=sg}return n}
function seqs(s,sd,dl){const res=[];const seen=new Set();(function rec(st,rem,path){let any=false;const tried=new Set();for(let k=0;k<rem.length;k++){const d=rem[k];if(tried.has(d))continue;tried.add(d);const r2=rem.slice();r2.splice(k,1);for(const m of singles(st,sd,d)){any=true;rec(apply(st,m,sd),r2,path.concat([m]))}}if(!any){const key=JSON.stringify(st)+(path[0]?path[0].f+'_'+path[0].t+'_'+path[0].d:'');if(!seen.has(key)){seen.add(key);res.push({p:path,s:st})}}})(s,dl,[]);
 let mx=0;res.forEach(r=>mx=Math.max(mx,r.p.length));let f=res.filter(r=>r.p.length===mx);if(mx===1&&dl.length===2&&dl[0]!==dl[1]){const hi=Math.max(dl[0],dl[1]);const h=f.filter(r=>r.p[0].d===hi);if(h.length)f=h}return f}
function pip(s,sd){let p=s.bar[sd]*25;for(let i=0;i<24;i++)p+=own(s,i,sd)*(sd?24-i:i+1);return p}
function evalB(s){let v=s.off[1]*14+s.bar[0]*16+(pip(s,0)-pip(s,1))*1.2;let wBack=-1;for(let i=23;i>=0;i--)if(own(s,i,0)){wBack=i;break}if(s.bar[0])wBack=24;
 for(let i=0;i<24;i++){const n=own(s,i,1);if(n===1&&wBack>i)v-=6+(i>17?4:0);if(n>=2)v+=i>=18?4:2}return v}
let G=init(),turn=0,dl=[],sel=null,legal=[],st='menu',moves=0,busy=false;
function render(){let k=0,w=0,bl=0;const put=(c,x,y,z)=>{c.visible=true;c.position.set(x,y,z)};pool.forEach(c=>c.visible=false);const W=pool.slice(0,15),B=pool.slice(15);
 for(let i=0;i<24;i++){const n=Math.abs(G.b[i]);const arr=G.b[i]>0?W:B;for(let j=0;j<n;j++){const c=G.b[i]>0?arr[w++]:arr[bl++];const sp=n>5?4/n:.9;const zz=(isTop(i)?-4.5+j*sp:4.5-j*sp);put(c,PX(i),.17+(n>5?j*.01:0),zz)}}
 for(let j=0;j<G.bar[0];j++)put(W[w++],0,.4+j*.23,1.5);for(let j=0;j<G.bar[1];j++)put(B[bl++],0,.4+j*.23,-1.5);for(let j=0;j<G.off[0];j++){const c=W[w++];put(c,7.9,.3+j*.05,4.5-j*.28);c.rotation.x=Math.PI/2}for(let j=0;j<G.off[1];j++){const c=B[bl++];put(c,7.9,.3+j*.05,-4.5+j*.28);c.rotation.x=Math.PI/2}
 pool.forEach(c=>{if(c.position.x<7.5)c.rotation.x=0});
 hits.forEach(h=>h.material.opacity=0);if(turn===0&&st==='play'&&!busy){const fm=firsts();if(sel===null){fm.forEach(m=>{const h=m.f<0?barHit:hits[m.f];h.material.color.set(0xffd23f);h.material.opacity=.3})}else{const h=sel<0?barHit:hits[sel];h.material.color.set(0xffd23f);h.material.opacity=.45;fm.filter(m=>m.f===sel).forEach(m=>{const t=m.t===24?offHit:hits[m.t];t.material.color.set(0x3dff8a);t.material.opacity=.4})}}
 dice.forEach((d,i)=>{const v=dl[i];d.c.visible=d.l.visible=!!v;if(v)d.l.userData.set(String(v))});
 hud.textContent=(turn===0?'Your move (white)':'Computer thinking…')+'   ·   Dice '+(dl.join(' ')||'-')+'   ·   Off: you '+G.off[0]+' / cpu '+G.off[1]+'   ·   Pips '+pip(G,0)+' vs '+pip(G,1)}
function firsts(){const out=[];const k=new Set();legal.forEach(r=>{if(r.p.length){const m=r.p[0],key=m.f+','+m.t+','+m.d;if(!k.has(key)){k.add(key);out.push(m)}}});return out}
function roll(){const a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6);beep(500,.05,'square',.04);setTimeout(()=>beep(650,.05,'square',.04),80);return a===b?[a,a,a,a]:[a,b]}
function startTurn(){if(st!=='play')return;dl=roll();sel=null;if(turn===0){legal=seqs(G,0,dl);if(!legal[0].p.length){say('No legal moves: turn passes','#ffd23f',1100);render();setTimeout(()=>{turn=1;startTurn()},1300)}else render()}else{render();busy=true;setTimeout(cpu,700)}}
function cpu(){const L=seqs(G,1,dl);let best=L[0],bv=-1e9;L.forEach(r=>{const v=evalB(r.s)+Math.random()*.5;if(v>bv){bv=v;best=r}});const path=best.p.slice();if(!path.length)say('Computer cannot move','#ffffff',900);
 (function stepM(){if(!path.length){busy=false;dl=[];if(!check()){turn=0;setTimeout(startTurn,500)}return}const m=path.shift();const hitN=G.bar[0];G=apply(G,m,1);dl.splice(dl.indexOf(m.d),1);if(G.bar[0]>hitN){say('Computer hit your checker!','#ff5a5f',900);beep(160,.2,'square',.08)}else beep(380,.05,'triangle',.05);render();setTimeout(stepM,450)})()}
function check(){if(G.off[0]===15||G.off[1]===15){st='over';const won=G.off[0]===15;const gam=won?G.off[1]===0:G.off[0]===0;const sc=won?(gam?400:200)+(15-G.off[1])*10:G.off[0]*10;MIV.over(sc);show(won?(gam?'Gammon! You win':'You win!'):'Computer wins',sc+' points · '+moves+' moves · tap to play again');begin(start);return true}return false}
function doMove(m){const hitN=G.bar[1];G=apply(G,m,0);moves++;dl.splice(dl.indexOf(m.d),1);sel=null;if(G.bar[1]>hitN){say('Hit! Sent to the bar','#3dff8a',800);beep(900,.12,'triangle')}else beep(520,.05,'triangle',.05);MIV.score(G.off[0]*10+moves);
 if(check())return;legal=dl.length?seqs(G,0,dl):[];if(!legal.length||!legal[0].p.length){dl=[];render();turn=1;setTimeout(startTurn,600)}else render()}
tapUp(()=>{if(st!=='play'||turn!==0||busy)return;const h=pick3(hits);const fm=firsts();if(!h){sel=null;render();return}const p=h.o.userData.p;
 if(sel!==null){const c=fm.filter(m=>m.f===sel&&m.t===p).sort((a,b)=>a.d-b.d);if(c.length){doMove(c[0]);return}}
 const src=fm.filter(m=>m.f===p);if(src.length){sel=p;const ts=[...new Set(src.map(m=>m.t))];render()}else{sel=null;render()}});
function start(){G=init();turn=0;moves=0;dl=[];sel=null;busy=false;st='play';MIV.start();setTimeout(startTurn,300)}
render();show('Backgammon Bay','Classic backgammon against the computer. You are white and move counter-clockwise toward your home in the bottom right, then bear off into the tray. Tap a glowing checker, then a green point to move it. Single checkers can be hit and sent to the bar; you must re-enter them first. First to bear off all 15 wins.');begin(start);
C.position.set(0,15,8.5);C.lookAt(0,0,.6);
loop(()=>{});
