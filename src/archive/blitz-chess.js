S.background=new THREE.Color(0x101418);let clk={w:180,b:180};lights(1.05);
const table=new THREE.Mesh(new THREE.CylinderGeometry(9,9,.6,40),mat(0x6b4226));table.position.y=-.65;S.add(table);
const frame=new THREE.Mesh(new THREE.BoxGeometry(8.8,.5,8.8),mat(0x3b2416));frame.position.y=-.3;S.add(frame);
const tiles=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++){const t=new THREE.Mesh(new THREE.BoxGeometry(1,.2,1),mat((x+y)%2?0xdfe6f0:0x3d5a80));t.position.set(x-3.5,-.1,3.5-y);t.userData={x:x,y:y};S.add(t);tiles.push(t)}
const WM=mat(0xf7f3ea,{roughness:.45}),BM=mat(0x26283a,{roughness:.45});
function part(g,geo,y,m){const p=new THREE.Mesh(geo,m);p.position.y=y;g.add(p);return p}
function piece(t,c){const g=new THREE.Group(),m=c==='w'?WM:BM;part(g,new THREE.CylinderGeometry(.34,.38,.14,18),.07,m);
 if(t==='p'){part(g,new THREE.CylinderGeometry(.13,.25,.45,14),.36,m);part(g,new THREE.SphereGeometry(.17,14,10),.68,m)}
 if(t==='r'){part(g,new THREE.CylinderGeometry(.25,.3,.75,14),.5,m);for(let i=0;i<4;i++){const b=part(g,new THREE.BoxGeometry(.12,.14,.12),.93,m);b.position.x=Math.cos(i*Math.PI/2)*.19;b.position.z=Math.sin(i*Math.PI/2)*.19}}
 if(t==='n'){part(g,new THREE.CylinderGeometry(.2,.3,.45,14),.36,m);const h=part(g,new THREE.BoxGeometry(.24,.5,.44),.78,m);h.rotation.x=-.35;h.position.z=.06;const e=part(g,new THREE.ConeGeometry(.07,.16,6),1.07,m);e.position.z=-.08}
 if(t==='b'){part(g,new THREE.CylinderGeometry(.14,.28,.6,14),.43,m);part(g,new THREE.SphereGeometry(.2,14,10),.86,m);part(g,new THREE.SphereGeometry(.06,8,6),1.08,m)}
 if(t==='q'){part(g,new THREE.CylinderGeometry(.16,.3,.85,14),.55,m);part(g,new THREE.CylinderGeometry(.27,.17,.18,14),1.05,m);part(g,new THREE.SphereGeometry(.1,10,8),1.2,m)}
 if(t==='k'){part(g,new THREE.CylinderGeometry(.18,.31,.95,14),.6,m);part(g,new THREE.CylinderGeometry(.26,.18,.16,14),1.13,m);part(g,new THREE.BoxGeometry(.08,.3,.08),1.36,m);part(g,new THREE.BoxGeometry(.24,.08,.08),1.38,m)}
 if(c==='b'&&t==='n')g.rotation.y=Math.PI;S.add(g);return g}
const V={p:100,n:320,b:330,r:500,q:900,k:20000};
let B=[],meshes=[],turn='w',sel=-1,legal=[],st='menu',anim=[],captured=0,last=null;
const marks=[];const markG=new THREE.CylinderGeometry(.16,.16,.04,16),markM=new THREE.MeshBasicMaterial({color:0x3dff8a}),capM=new THREE.MeshBasicMaterial({color:0xff5a5f});
const selRing=new THREE.Mesh(new THREE.TorusGeometry(.42,.05,8,28),new THREE.MeshBasicMaterial({color:0xffd23f}));selRing.rotation.x=Math.PI/2;selRing.visible=false;S.add(selRing);
const ban=document.createElement('div');ban.style.cssText='position:fixed;left:0;right:0;top:12%;text-align:center;font:400 clamp(28px,6vw,52px) "Lilita One",Impact,sans-serif;color:#ffd23f;-webkit-text-stroke:2px #141a3a;text-shadow:0 4px 0 #141a3a;pointer-events:none;opacity:0;transition:opacity .2s';document.body.appendChild(ban);
function flash(t,ms){ban.textContent=t;ban.style.opacity=1;clearTimeout(ban._t);ban._t=setTimeout(()=>ban.style.opacity=0,ms||1100)}
function wpos(i){return new THREE.Vector3((i%8)-3.5,0,3.5-Math.floor(i/8))}
function setup(){meshes.forEach(m=>m&&S.remove(m));B=new Array(64).fill(null);meshes=new Array(64).fill(null);const back='rnbqkbnr';for(let x=0;x<8;x++){B[x]={t:back[x],c:'w'};B[8+x]={t:'p',c:'w'};B[48+x]={t:'p',c:'b'};B[56+x]={t:back[x],c:'b'}}
 for(let i=0;i<64;i++)if(B[i]){meshes[i]=piece(B[i].t,B[i].c);meshes[i].position.copy(wpos(i))}turn='w';sel=-1;legal=[];captured=0;last=null;clearMarks();selRing.visible=false}
const DIRS={n:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]],k:[[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]};DIRS.q=DIRS.k;
function pseudo(b,c){const mv=[];for(let i=0;i<64;i++){const p=b[i];if(!p||p.c!==c)continue;const x=i%8,y=Math.floor(i/8);
 if(p.t==='p'){const d=c==='w'?1:-1,y1=y+d;if(y1>=0&&y1<8&&!b[y1*8+x]){mv.push([i,y1*8+x]);const sy=c==='w'?1:6;if(y===sy&&!b[(y+2*d)*8+x])mv.push([i,(y+2*d)*8+x])}
  [-1,1].forEach(dx=>{const nx=x+dx;if(nx<0||nx>7||y1<0||y1>7)return;const q=b[y1*8+nx];if(q&&q.c!==c)mv.push([i,y1*8+nx])})}
 else{const slide=p.t==='b'||p.t==='r'||p.t==='q';for(const [dx,dy] of DIRS[p.t]){let nx=x+dx,ny=y+dy;while(nx>=0&&nx<8&&ny>=0&&ny<8){const q=b[ny*8+nx];if(!q)mv.push([i,ny*8+nx]);else{if(q.c!==c)mv.push([i,ny*8+nx]);break}if(!slide)break;nx+=dx;ny+=dy}}}}return mv}
function apply(b,m){const n=b.slice();const p=n[m[0]];n[m[1]]=(p.t==='p'&&(m[1]<8||m[1]>=56))?{t:'q',c:p.c}:p;n[m[0]]=null;return n}
function attacked(b,sq,by){return pseudo(b,by).some(m=>m[1]===sq)}
function kingSq(b,c){return b.findIndex(p=>p&&p.t==='k'&&p.c===c)}
function inCheck(b,c){const k=kingSq(b,c);return k<0||attacked(b,k,c==='w'?'b':'w')}
function legalMoves(b,c){return pseudo(b,c).filter(m=>!inCheck(apply(b,m),c))}
const CEN=[0,1,2,3,3,2,1,0];
function evalB(b){let s=0;for(let i=0;i<64;i++){const p=b[i];if(!p)continue;let v=V[p.t];if(p.t!=='k')v+=(CEN[i%8]+CEN[Math.floor(i/8)])*(p.t==='p'?4:6);if(p.t==='p')v+=(p.c==='w'?Math.floor(i/8):7-Math.floor(i/8))*6;s+=p.c==='b'?v:-v}return s}
function search(b,depth,a,be,c){if(depth===0)return evalB(b);const ms=pseudo(b,c);let best=c==='b'?-1e9:1e9;
 ms.sort((x,y)=>(b[y[1]]?V[b[y[1]].t]:0)-(b[x[1]]?V[b[x[1]].t]:0));
 for(const m of ms){const tg=b[m[1]];if(tg&&tg.t==='k')return c==='b'?1e7:-1e7;const v=search(apply(b,m),depth-1,a,be,c==='b'?'w':'b');if(c==='b'){if(v>best)best=v;if(best>a)a=best}else{if(v<best)best=v;if(best<be)be=best}if(a>=be)break}return best}
function aiMove(){const ms=legalMoves(B,'b');if(!ms.length)return null;let best=null,bv=-1e9;for(const m of ms){const v=search(apply(B,m),2,-1e9,1e9,'w')+Math.random()*8;if(v>bv){bv=v;best=m}}return best}
function clearMarks(){marks.forEach(m=>S.remove(m));marks.length=0}
function showMarks(){clearMarks();legal.forEach(m=>{const k=new THREE.Mesh(markG,B[m[1]]?capM:markM);k.position.copy(wpos(m[1]));k.position.y=.03;S.add(k);marks.push(k)})}
function doMove(m){const tg=B[m[1]];if(tg){if(meshes[m[1]])S.remove(meshes[m[1]]);if(tg.c==='b')captured+=V[tg.t]/100}const p=B[m[0]];const mm=meshes[m[0]];B=apply(B,m);meshes[m[1]]=mm;meshes[m[0]]=null;
 if(B[m[1]].t!==p.t){S.remove(mm);meshes[m[1]]=piece('q',p.c);meshes[m[1]].position.copy(wpos(m[0]))}
 anim.push({m:meshes[m[1]],from:wpos(m[0]),to:wpos(m[1]),t:0,hop:p.t==='n'});last=m;beep(tg?300:520,.08,tg?'square':'triangle',.07);if(tg)shake=.05}
function finish(text,sc){st='over';flash(text,2500);MIV.over(sc);setTimeout(()=>{show(text,'Tap to play again');begin(start)},1400)}
function afterMove(){const c=turn==='w'?'b':'w';turn=c;const ms=legalMoves(B,c);const chk=inCheck(B,c);hudT();
 if(!ms.length){if(chk)finish(c==='b'?'Checkmate! You win':'Checkmate',c==='b'?100+Math.round(captured):Math.round(captured));else finish('Stalemate',50);return false}
 if(chk)flash('Check!');return true}
function fmt(t){t=Math.max(0,t);return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function hudT(){hud.textContent='You '+fmt(clk.w)+'   ·   Rival '+fmt(clk.b)+'   ·   '+(turn==='w'?'Your move':'Rival thinking…')+'   ·   Captured '+Math.round(captured)}
const ray=new THREE.Raycaster(),mv2=new THREE.Vector2();
function tap(){if(st!=='play'||turn!=='w'||anim.length||!ok())return;mv2.set(P.x,P.y);ray.setFromCamera(mv2,C);const objs=tiles.concat(meshes.filter(Boolean));const h=ray.intersectObjects(objs,true);if(!h.length)return;
 let o=h[0].object;while(o.parent&&o.parent!==S&&!o.userData.hasOwnProperty('x'))o=o.parent;let i;if(o.userData.hasOwnProperty('x'))i=o.userData.y*8+o.userData.x;else i=meshes.indexOf(o);if(i<0)return;
 const mv=legal.find(m=>m[1]===i);if(sel>=0&&mv){sel=-1;legal=[];clearMarks();selRing.visible=false;doMove(mv);if(afterMove())setTimeout(()=>{const a=aiMove();if(a){doMove(a);afterMove()}},Math.max(80,600*clk.w/180));return}
 if(B[i]&&B[i].c==='w'){sel=i;legal=legalMoves(B,'w').filter(m=>m[0]===i);showMarks();selRing.visible=true;selRing.position.copy(wpos(i));selRing.position.y=.04;beep(640,.04,'triangle',.05)}else{sel=-1;legal=[];clearMarks();selRing.visible=false}}
addEventListener('pointerup',()=>{if(Math.hypot(P.sx-P.ox,P.sy-P.oy)<12)tap()});
function start(){setup();clk={w:180,b:180};st='play';hudT();MIV.start()}
setup();show('Blitz Chess','Three-minute chess. Your clock runs whenever it is your move; run out and you lose. The rival thinks quickly, and gets faster as your clock runs down. Tap a piece, then a green dot.');begin(start);
loop(dt=>{if(st==='play'&&!anim.length){clk[turn]-=dt;if(clk[turn]<=0){finish(turn==='w'?'Flag fell: you lost on time':'Rival flagged: you win on time!',turn==='w'?Math.round(captured):100+Math.round(clk.w));}else if(Math.floor(clk[turn]*10)%5===0)hudT()}anim=anim.filter(a=>{a.t=Math.min(1,a.t+dt*4);a.m.position.lerpVectors(a.from,a.to,a.t);a.m.position.y=(a.hop?1.2:.25)*Math.sin(a.t*Math.PI);return a.t<1});
 selRing.rotation.z+=dt*2;const asp=C.aspect,d=asp<1.25?11.5/asp:8.6;C.position.set(0,d*.86,d*.58);C.lookAt(0,-.6,.5)});
