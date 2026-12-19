S.background=new THREE.Color(0x14303a);lights(1.05);
const table=new THREE.Mesh(new THREE.CylinderGeometry(9,9,.6,40),mat(0x6b4226));table.position.y=-.65;S.add(table);
const frame=new THREE.Mesh(new THREE.BoxGeometry(8.8,.5,8.8),mat(0x3b2416));frame.position.y=-.3;S.add(frame);
const tiles=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++){const t=new THREE.Mesh(new THREE.BoxGeometry(1,.2,1),mat((x+y)%2?0xf0d9b5:0xa86f43));t.position.set(x-3.5,-.1,3.5-y);t.userData={x:x,y:y};S.add(t);tiles.push(t)}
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
let B=[],meshes=[],turn='w',sel=-1,legal=[],st='menu',anim=[],captured=0,last=null,pi=0,stage=0,score=0,lives=3,hintUsed=0,solved=0;
const marks=[];const markG=new THREE.CylinderGeometry(.16,.16,.04,16),markM=new THREE.MeshBasicMaterial({color:0x3dff8a}),capM=new THREE.MeshBasicMaterial({color:0xff5a5f});
const selRing=new THREE.Mesh(new THREE.TorusGeometry(.42,.05,8,28),new THREE.MeshBasicMaterial({color:0xffd23f}));selRing.rotation.x=Math.PI/2;selRing.visible=false;S.add(selRing);
const ban=document.createElement('div');ban.style.cssText='position:fixed;left:0;right:0;top:12%;text-align:center;font:400 clamp(28px,6vw,52px) "Lilita One",Impact,sans-serif;color:#ffd23f;-webkit-text-stroke:2px #141a3a;text-shadow:0 4px 0 #141a3a;pointer-events:none;opacity:0;transition:opacity .2s';document.body.appendChild(ban);
function flash(t,ms){ban.textContent=t;ban.style.opacity=1;clearTimeout(ban._t);ban._t=setTimeout(()=>ban.style.opacity=0,ms||1100)}
function wpos(i){return new THREE.Vector3((i%8)-3.5,0,3.5-Math.floor(i/8))}
function setupStd(){meshes.forEach(m=>m&&S.remove(m));B=new Array(64).fill(null);meshes=new Array(64).fill(null);const back='rnbqkbnr';for(let x=0;x<8;x++){B[x]={t:back[x],c:'w'};B[8+x]={t:'p',c:'w'};B[48+x]={t:'p',c:'b'};B[56+x]={t:back[x],c:'b'}}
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

const PUZ=["..Q.........r......................K.Q.....n......p.........k...:2,42", "............K...............b..p......PQ.....N...............k..:39,60", "..R..K...B...........p..............B..........Q...k............:2,50", ".......................p....p.K.......Rr........N...pP..B......k:53,61", "...K....Rp.....................p.............k..............R.Q.:8,9", "......N.p...............R.K.........N......k........R...........:24,48", "....n..Q..........n........K.................Qp.k......p........:7,55", "...R........pn..K.........R..............................kr.....:3,1", "...........p........K.............p.....k.....N..........Q....R.:62,54", "..................R.........K.......pP.n....Q........N...k......:44,41", ".Q...........n......B..............K........P.....B...........k.:1,46", "....Q..............K.................Rn.P.........p........k....:37,35", "..KQn.................pR....p.........................kN......B.:3,30", ".......B......R..pK..........................QB....k............:14,11", "...R.....R...r...........K...R..............k...................:29,13", "....B.....p.p.B................K......B.....k.......P...........:52,60", ".......n.....R...K.........Q...p...p........P.k......p........B.:27,30", ".KB.......B............p............N...........k........R......:36,42", "K.....R.........p..............Q..p...........p...k...........Q.:6,46", "......................R..Bp.....N..K...........p..B.........k...:35,44", "...R..............K................Q.....B...........b...k......:35,53", "........P..nQ.................K.........R.....................k.:12,52", "...........p.....Qb...........p..K...................R.....k...n:17,35", "r..........PK.B....Q................N.............p..p...k......:19,33", "..n...R.............p...........K.P..R.......b..k.........R.....:6,54", "......K......P........n...............R...........Q.Pk..........:52,60", ".......R.............R........K........................p.k......:7,55", "................K........rN......R......Rpk....p......r.......Q.:62,58", "...........................Q.......p.K....k........P........B...:51,59", ".......n...K......................N.....P..........R..........k.:40,48", ".......K.....N...............R...........p...........P..Q..n...k:53,61", "..B............p...K............N.....R...B....................k:42,28", "..................Q....p..p.K.R...........k.....Q....r..........:18,26", "..B........n..K.............P...........p......kR.......Q.......:56,62", "R..K..................................Q....Pr....p..p.....Bkr...:58,44", "Q............K........P...........n..n...R........k.P...........:0,48", "..n.......R..pK..............R.....QP........n..........n...k...:10,58", "..........p..........B....KB....Q.............p.......p..b...k..:32,59", ".....r........K.................Qp..RP...........k..........R...:60,52", "....N...........p..K......P..R..............R....k..............:29,53"];
function mated(b,c){return inCheck(b,c)&&legalMoves(b,c).length===0}
function mateIn1(b){return legalMoves(b,'w').filter(m=>mated(apply(b,m),'b'))}
let order=[],key=null;
function loadP(){const [bs,k]=PUZ[order[pi%order.length]].split(':');key=k.split(',').map(Number);meshes.forEach(m=>m&&S.remove(m));B=new Array(64).fill(null);meshes=new Array(64).fill(null);for(let i=0;i<64;i++){const ch=bs[i];if(ch==='.')continue;const c=ch===ch.toUpperCase()?'w':'b';B[i]={t:ch.toLowerCase(),c:c};meshes[i]=piece(B[i].t,c);meshes[i].position.copy(wpos(i))}turn='w';sel=-1;legal=[];stage=0;hintUsed=0;clearMarks();selRing.visible=false;hudT();flash('Puzzle '+(solved+1)+': White mates in 2',1600)}
function clearMarks(){marks.forEach(m=>S.remove(m));marks.length=0}
function showMarks(){clearMarks();legal.forEach(m=>{const k=new THREE.Mesh(markG,B[m[1]]?capM:markM);k.position.copy(wpos(m[1]));k.position.y=.03;S.add(k);marks.push(k)})}
function doMove(m){const tg=B[m[1]];if(tg&&meshes[m[1]])S.remove(meshes[m[1]]);const p=B[m[0]];const mm=meshes[m[0]];B=apply(B,m);meshes[m[1]]=mm;meshes[m[0]]=null;
 if(B[m[1]].t!==p.t){S.remove(mm);meshes[m[1]]=piece('q',p.c);meshes[m[1]].position.copy(wpos(m[0]))}
 anim.push({m:meshes[m[1]],from:wpos(m[0]),to:wpos(m[1]),t:0,hop:p.t==='n'});last=m;beep(tg?300:520,.08,tg?'square':'triangle',.07)}
function hudT(){hud.textContent='Solved '+solved+'   ·   Score '+score+'   ·   Lives '+'❤'.repeat(Math.max(0,lives))+'   ·   '+(stage===0?'Find the first move':stage===1?'Black replied: now deliver mate!':'')}
function fail(msg){lives--;beep(150,.4,'sawtooth',.08);flash(msg,1600);hudT();setTimeout(()=>{if(lives<=0){st='over';MIV.over(score);show(score+' points',solved+' puzzles solved · tap to try more');begin(start)}else loadP()},1700)}
function hint(){if(st!=='play'||stage!==0||hintUsed)return;hintUsed=1;sel=key[0];legal=legalMoves(B,'w').filter(m=>m[0]===key[0]);showMarks();selRing.visible=true;selRing.position.copy(wpos(key[0]));selRing.position.y=.04;flash('Hint: move this piece',1200)}
const hb=btnBar([['💡 Hint',()=>hint(),'#ffd23f'],['⏭ Skip',()=>{if(st==='play'){lives--;hudT();if(lives<=0){st='over';MIV.over(score);show(score+' points','Tap to try more puzzles');begin(start)}else{pi++;loadP()}}},'#7fd4ff']],'left:50%;transform:translateX(-50%);bottom:14px');[...hb.children].forEach(b=>b.addEventListener('pointerdown',e=>e.stopPropagation()));
const ray=new THREE.Raycaster(),mv2=new THREE.Vector2();
function play(mv){sel=-1;legal=[];clearMarks();selRing.visible=false;
 if(stage===0){if(mv[0]!==key[0]||mv[1]!==key[1]){doMove(mv);setTimeout(()=>fail('Not the key move: Black escapes!'),500);stage=9;return}doMove(mv);stage=5;setTimeout(()=>{const reps=legalMoves(B,'b');const rep=reps[Math.floor(Math.random()*reps.length)];doMove(rep);stage=1;hudT()},700);return}
 if(stage===1){doMove(mv);stage=9;setTimeout(()=>{if(mated(B,'b')){const g=hintUsed?50:120;score+=g;solved++;MIV.score(score);flash('Checkmate! +'+g,1500);beep(1046,.3,'triangle');setTimeout(()=>{pi++;loadP()},1600)}else fail('No mate: Black survives!')},500)}}
function tap(){if(st!=='play'||(stage!==0&&stage!==1)||anim.length||!ok())return;mv2.set(P.x,P.y);ray.setFromCamera(mv2,C);const objs=tiles.concat(meshes.filter(Boolean));const h=ray.intersectObjects(objs,true);if(!h.length)return;
 let o=h[0].object;while(o.parent&&o.parent!==S&&!o.userData.hasOwnProperty('x'))o=o.parent;let i;if(o.userData.hasOwnProperty('x'))i=o.userData.y*8+o.userData.x;else i=meshes.indexOf(o);if(i<0)return;
 const mv=legal.find(m=>m[1]===i);if(sel>=0&&mv){play(mv);return}
 if(B[i]&&B[i].c==='w'){sel=i;legal=legalMoves(B,'w').filter(m=>m[0]===i);showMarks();selRing.visible=true;selRing.position.copy(wpos(i));selRing.position.y=.04;beep(640,.04,'triangle',.05)}else{sel=-1;legal=[];clearMarks();selRing.visible=false}}
addEventListener('pointerup',()=>{if(Math.hypot(P.sx-P.ox,P.sy-P.oy)<12)tap()});
function start(){order=PUZ.map((_,i)=>i).sort(()=>Math.random()-.5);pi=0;score=0;lives=3;solved=0;st='play';MIV.start();loadP()}
show('Mate in Two','Chess puzzles: White to move and force checkmate in two moves, whatever Black does. Tap a white piece, then a green dot. Find the one key first move; the computer answers with a random defence and then you must deliver mate. Every puzzle has exactly one key move. Hints cost points; wrong answers cost a life.');begin(start);
loop(dt=>{anim=anim.filter(a=>{a.t=Math.min(1,a.t+dt*4);a.m.position.lerpVectors(a.from,a.to,a.t);a.m.position.y=(a.hop?1.2:.25)*Math.sin(a.t*Math.PI);return a.t<1});
 selRing.rotation.z+=dt*2;const asp=C.aspect,d=asp<1.25?11.5/asp:8.6;C.position.set(0,d*.86,d*.58);C.lookAt(0,-.6,.5)});
