S.background=new THREE.Color(0x2b1d5c);lights(1.1);
const COLS=8,ROWS=6,RAD=3.2,DY=.9;
const tower=new THREE.Group();S.add(tower);
const base=new THREE.Mesh(new THREE.CylinderGeometry(RAD+.8,RAD+1,.5,40),mat(0x3a2a7a));base.position.y=-.4;tower.add(base);
const core=new THREE.Mesh(new THREE.CylinderGeometry(RAD-.3,RAD-.3,ROWS*DY+.4,32),mat(0x1d2f8a,{roughness:.4}));for(let r=0;r<=ROWS;r++){const rg=new THREE.Mesh(new THREE.TorusGeometry(RAD+.05,.06,6,48),mat(0x5a7cff));rg.rotation.x=Math.PI/2;rg.position.y=r*DY-.1;tower.add(rg)}for(let c=0;c<COLS;c++)for(let r=0;r<ROWS;r++){const a=c/COLS*Math.PI*2;const sl=new THREE.Mesh(new THREE.CircleGeometry(.4,20),new THREE.MeshBasicMaterial({color:0x101a4a}));sl.position.set(Math.sin(a)*(RAD-.28),r*DY+.35,Math.cos(a)*(RAD-.28));sl.rotation.y=a;tower.add(sl)}core.position.y=ROWS*DY/2-.1;tower.add(core);
const hitG=new THREE.BoxGeometry(1.6,ROWS*DY+1,1),hits=[];
for(let c=0;c<COLS;c++){const a=c/COLS*Math.PI*2;const rail=new THREE.Mesh(new THREE.BoxGeometry(.12,ROWS*DY+.4,.5),mat(0x5a7cff));const ra=a+Math.PI/COLS;rail.position.set(Math.sin(ra)*RAD,ROWS*DY/2-.1,Math.cos(ra)*RAD);rail.rotation.y=ra;tower.add(rail);
 const h=new THREE.Mesh(hitG,new THREE.MeshBasicMaterial({visible:false}));h.position.set(Math.sin(a)*RAD,ROWS*DY/2,Math.cos(a)*RAD);h.rotation.y=a;h.userData.c=c;tower.add(h);hits.push(h)}
const discG=new THREE.CylinderGeometry(.42,.42,.22,24);discG.rotateX(Math.PI/2);const PM=[null,mat(0xffd23f,{roughness:.3}),mat(0xff5a5f,{roughness:.3})];
const ghost=new THREE.Mesh(discG,new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.45}));tower.add(ghost);
let G=[],D=[],st='menu',turn=1,rot=0,trot=0,hover=-1,drops=[],wins=0,moves=0;
function pos(c,r){const a=c/COLS*Math.PI*2;return new THREE.Vector3(Math.sin(a)*RAD,r*DY+.35,Math.cos(a)*RAD)}
function reset(){D.forEach(d=>tower.remove(d));D=[];G=[];for(let c=0;c<COLS;c++)G.push([]);turn=1;moves=0;hudT()}
function hudT(){hud.textContent=(turn===1?'Your turn (yellow)':'Thinking…')+'   ·   Wins '+wins}
function lines(g,who){let n4=0;const at=(c,r)=>{c=((c%COLS)+COLS)%COLS;return r>=0&&r<ROWS?(g[c][r]||0):-1};
 for(let c=0;c<COLS;c++)for(let r=0;r<ROWS;r++)for(const [dc,dr] of [[1,0],[0,1],[1,1],[1,-1]]){let k=0;for(let i=0;i<4;i++){if(at(c+dc*i,r+dr*i)===who)k++;else break}if(k===4)n4++}return n4}
function score(g){let s=0;const at=(c,r)=>{c=((c%COLS)+COLS)%COLS;return r>=0&&r<ROWS?(g[c][r]||0):-1};
 for(let c=0;c<COLS;c++)for(let r=0;r<ROWS;r++)for(const [dc,dr] of [[1,0],[0,1],[1,1],[1,-1]]){let a=0,b=0,bad=false;for(let i=0;i<4;i++){const v=at(c+dc*i,r+dr*i);if(v===-1){bad=true;break}if(v===2)a++;else if(v===1)b++}if(bad)continue;if(a&&!b)s+=[0,1,8,60,10000][a];if(b&&!a)s-=[0,1,9,80,10000][b]}return s}
function full(){return G.every(c=>c.length>=ROWS)}
function play(g,c,w){const n=g.map(x=>x.slice());n[c].push(w);return n}
function mm(g,d,a,b,w){if(lines(g,2))return 1e6+d;if(lines(g,1))return-1e6-d;if(d===0)return score(g);let best=w===2?-1e9:1e9;const order=[0,1,7,2,6,3,5,4];
 for(let i=0;i<COLS;i++){const c=(order[i]+Math.round(-trot/(Math.PI*2/COLS))+COLS*10)%COLS;if(g[c].length>=ROWS)continue;const v=mm(play(g,c,w),d-1,a,b,w===2?1:2);if(w===2){best=Math.max(best,v);a=Math.max(a,v)}else{best=Math.min(best,v);b=Math.min(b,v)}if(a>=b)break}return best===1e9||best===-1e9?0:best}
function ai(){let bc=-1,bv=-1e18;for(let c=0;c<COLS;c++){if(G[c].length>=ROWS)continue;const v=mm(play(G,c,2),4,-1e18,1e18,1)+Math.random()*3;if(v>bv){bv=v;bc=c}}return bc}
function drop(c,w){if(G[c].length>=ROWS)return false;const r=G[c].length;G[c].push(w);const d=new THREE.Mesh(discG,PM[w]);const p=pos(c,r);d.position.set(p.x,ROWS*DY+1.5,p.z);d.rotation.y=c/COLS*Math.PI*2;tower.add(d);D.push(d);drops.push({m:d,y:p.y,v:0});moves++;beep(w===1?600:420,.08,'triangle',.07);return true}
function check(){if(lines(G,1)){wins++;end('You connect four!',100+Math.max(0,40-moves));return true}if(lines(G,2)){end('The tower beat you',moves);return true}if(full()){end('Draw',50);return true}return false}
function end(t,sc){st='over';MIV.over(sc);setTimeout(()=>{show(t,'Tap to play again');begin(start)},1100)}
const ray=new THREE.Raycaster(),v2=new THREE.Vector2();
function pick(){v2.set(P.x,P.y);ray.setFromCamera(v2,C);const h=ray.intersectObjects(hits);return h.length?h[0].object.userData.c:-1}
let dragX=null;addEventListener('pointerdown',()=>{dragX=P.sx});addEventListener('pointermove',()=>{if(P.down&&dragX!==null){trot+=(P.sx-dragX)*.01;dragX=P.sx}});
addEventListener('pointerup',()=>{dragX=null;if(Math.hypot(P.sx-P.ox,P.sy-P.oy)<10&&st==='play'&&turn===1&&!drops.length&&ok()){const c=pick();if(c>=0&&drop(c,1)){if(!check()){turn=2;hudT();setTimeout(()=>{const a=ai();if(a>=0)drop(a,2);if(!check()){turn=1;hudT()}},350)}}}});
addEventListener('keydown',e=>{if(e.code==='ArrowLeft'||e.code==='KeyA')trot+=Math.PI*2/COLS;if(e.code==='ArrowRight'||e.code==='KeyD')trot-=Math.PI*2/COLS;
 if((e.code==='Space'||e.code==='Enter')&&st==='play'&&turn===1&&!drops.length&&ok()){const c=((Math.round(-trot/(Math.PI*2/COLS))%COLS)+COLS)%COLS;if(drop(c,1)&&!check()){turn=2;hudT();setTimeout(()=>{const a=ai();if(a>=0)drop(a,2);if(!check()){turn=1;hudT()}},350)}}});
function start(){reset();st='play';MIV.start()}
reset();show('Drop Four','Connect four around a tower: rows wrap all the way round. Drag or arrows to spin, tap a column (or Space for the front one) to drop. Beat the tower.');begin(start);
C.position.set(0,5.2,11);
loop(dt=>{rot+=(trot-rot)*Math.min(1,dt*8);tower.rotation.y=rot;
 drops=drops.filter(d=>{d.v-=30*dt;d.m.position.y+=d.v*dt;if(d.m.position.y<=d.y){d.m.position.y=d.y;if(d.v<-4){d.v*=-.25;return true}return false}return true});
 hover=st==='play'&&turn===1?pick():-1;if(hover>=0&&G[hover].length<ROWS){const p=pos(hover,ROWS);ghost.visible=true;ghost.position.set(p.x,ROWS*DY+.9,p.z);ghost.rotation.y=hover/COLS*Math.PI*2}else ghost.visible=false;
 const asp=C.aspect;C.position.set(0,5.4,asp<1?16/asp*.8:11.5);C.lookAt(0,2.4,0)});