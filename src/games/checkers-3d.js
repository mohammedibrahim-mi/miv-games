S.background=new THREE.Color(0x173a3a);lights(1.05);
const table=new THREE.Mesh(new THREE.CylinderGeometry(9,9,.6,40),mat(0x5a3a22));table.position.y=-.65;S.add(table);
const fr=new THREE.Mesh(new THREE.BoxGeometry(8.8,.5,8.8),mat(0x2a1a10));fr.position.y=-.3;S.add(fr);
const tiles=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++){const t=new THREE.Mesh(new THREE.BoxGeometry(1,.2,1),mat((x+y)%2?0xf2e6c9:0x2f6f5a));t.position.set(x-3.5,-.1,3.5-y);t.userData={x:x,y:y};S.add(t);tiles.push(t)}
const RM=mat(0xff5a5f,{roughness:.35}),BM=mat(0x26283a,{roughness:.35}),GM=mat(0xffd23f,{emissive:0x5a4500});
function disc(c,king){const g=new THREE.Group();const a=new THREE.Mesh(new THREE.CylinderGeometry(.38,.4,.16,24),c==='r'?RM:BM);a.position.y=.08;g.add(a);const r=new THREE.Mesh(new THREE.TorusGeometry(.26,.035,6,24),GM);r.rotation.x=Math.PI/2;r.position.y=.17;g.add(r);
 if(king){const b=a.clone();b.position.y=.25;g.add(b);const cr=new THREE.Mesh(new THREE.ConeGeometry(.16,.22,5),GM);cr.position.y=.45;g.add(cr)}S.add(g);return g}
let B=[],M=[],turn='r',sel=-1,opts=[],st='menu',anim=[];
const marks=[];const markG=new THREE.CylinderGeometry(.18,.18,.04,16),markM=new THREE.MeshBasicMaterial({color:0x3dff8a});
const ring=new THREE.Mesh(new THREE.TorusGeometry(.46,.05,8,28),new THREE.MeshBasicMaterial({color:0xffd23f}));ring.rotation.x=Math.PI/2;ring.visible=false;S.add(ring);
const ban=document.createElement('div');ban.style.cssText='position:fixed;left:0;right:0;top:12%;text-align:center;font:400 clamp(28px,6vw,50px) "Lilita One",Impact,sans-serif;color:#ffd23f;-webkit-text-stroke:2px #141a3a;text-shadow:0 4px 0 #141a3a;pointer-events:none;opacity:0;transition:opacity .2s';document.body.appendChild(ban);
function flash(t,ms){ban.textContent=t;ban.style.opacity=1;clearTimeout(ban._t);ban._t=setTimeout(()=>ban.style.opacity=0,ms||1000)}
function wp(i){return new THREE.Vector3((i%8)-3.5,0,3.5-Math.floor(i/8))}
function setup(){M.forEach(m=>m&&S.remove(m));B=new Array(64).fill(null);M=new Array(64).fill(null);for(let i=0;i<64;i++){const x=i%8,y=Math.floor(i/8);if((x+y)%2===0){if(y<3)B[i]={c:'r',k:false};if(y>4)B[i]={c:'b',k:false}}}
 for(let i=0;i<64;i++)if(B[i]){M[i]=disc(B[i].c,false);M[i].position.copy(wp(i))}turn='r';sel=-1;opts=[];clearMarks();ring.visible=false}
function dirs(p){return p.k?[[1,1],[-1,1],[1,-1],[-1,-1]]:p.c==='r'?[[1,1],[-1,1]]:[[1,-1],[-1,-1]]}
function caps(b,i,p,path,taken,out){let ext=false;const x=i%8,y=Math.floor(i/8);for(const [dx,dy] of dirs(p)){const mx=x+dx,my=y+dy,tx=x+2*dx,ty=y+2*dy;if(tx<0||tx>7||ty<0||ty>7)continue;const m=my*8+mx,t=ty*8+tx;const q=b[m];
 if(q&&q.c!==p.c&&!b[t]&&taken.indexOf(m)<0){ext=true;const nb=b.slice();nb[t]=p;nb[i]=null;const crown=!p.k&&((p.c==='r'&&ty===7)||(p.c==='b'&&ty===0));if(crown)out.push({path:path.concat(t),taken:taken.concat(m)});else caps(nb,t,p,path.concat(t),taken.concat(m),out)}}
 if(!ext&&taken.length)out.push({path:path,taken:taken})}
function moves(b,c){const cap=[],sim=[];for(let i=0;i<64;i++){const p=b[i];if(!p||p.c!==c)continue;caps(b,i,p,[i],[],cap);const x=i%8,y=Math.floor(i/8);for(const [dx,dy] of dirs(p)){const tx=x+dx,ty=y+dy;if(tx<0||tx>7||ty<0||ty>7)continue;if(!b[ty*8+tx])sim.push({path:[i,ty*8+tx],taken:[]})}}return cap.length?cap:sim}
function apply(b,m){const n=b.slice();const f=m.path[0],t=m.path[m.path.length-1];let p=n[f];n[f]=null;m.taken.forEach(k=>n[k]=null);const ty=Math.floor(t/8);if(!p.k&&((p.c==='r'&&ty===7)||(p.c==='b'&&ty===0)))p={c:p.c,k:true};n[t]=p;return n}
function ev(b){let s=0;for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const y=Math.floor(i/8);let v=p.k?175:100+(p.c==='b'?7-y:y)*4;s+=p.c==='b'?v:-v}return s}
function mm(b,d,a,be,c){const ms=moves(b,c);if(!ms.length)return c==='b'?-9999:9999;if(d===0)return ev(b);let best=c==='b'?-1e9:1e9;for(const m of ms){const v=mm(apply(b,m),d-1,a,be,c==='b'?'r':'b');if(c==='b'){best=Math.max(best,v);a=Math.max(a,v)}else{best=Math.min(best,v);be=Math.min(be,v)}if(a>=be)break}return best}
function ai(){const ms=moves(B,'b');let best=null,bv=-1e9;for(const m of ms){const v=mm(apply(B,m),4,-1e9,1e9,'r')+Math.random()*6;if(v>bv){bv=v;best=m}}return best}
function clearMarks(){marks.forEach(m=>S.remove(m));marks.length=0}
function doMove(m){const f=m.path[0],t=m.path[m.path.length-1],p=B[f];const mesh=M[f];M[f]=null;m.taken.forEach(k=>{if(M[k]){const dm=M[k];anim.push({fade:dm,t:0});M[k]=null}});B=apply(B,m);
 if(B[t].k&&!p.k){S.remove(mesh);M[t]=disc(p.c,true);M[t].position.copy(wp(f));anim.push({m:M[t],pts:m.path.map(wp),t:0});flash('Crowned!')}else{M[t]=mesh;anim.push({m:mesh,pts:m.path.map(wp),t:0})}
 beep(m.taken.length?320:540,.08,m.taken.length?'square':'triangle',.07);if(m.taken.length>1)flash(m.taken.length+'× jump!')}
function count(c){return B.filter(p=>p&&p.c===c).length}
function after(){turn=turn==='r'?'b':'r';hudT();if(!moves(B,turn).length){const win=turn==='b';st='over';flash(win?'You win!':'You lose',2200);const sc=win?100+count('r')*10:(12-count('b'))*5;MIV.over(sc);setTimeout(()=>{show(win?'You win!':'Black wins','Tap to play again');begin(start)},1300);return false}return true}
function hudT(){hud.textContent=(turn==='r'?'Your move':'Thinking…')+'   ·   You '+count('r')+'  vs  '+count('b')}
const ray=new THREE.Raycaster(),v2=new THREE.Vector2();
function tap(){if(st!=='play'||turn!=='r'||anim.length||!ok())return;v2.set(P.x,P.y);ray.setFromCamera(v2,C);const h=ray.intersectObjects(tiles.concat(M.filter(Boolean)),true);if(!h.length)return;let o=h[0].object;while(o.parent&&o.parent!==S&&!o.userData.hasOwnProperty('x'))o=o.parent;
 const i=o.userData.hasOwnProperty('x')?o.userData.y*8+o.userData.x:M.indexOf(o);if(i<0)return;
 const mv=opts.find(m=>m.path[m.path.length-1]===i);if(sel>=0&&mv){sel=-1;opts=[];clearMarks();ring.visible=false;doMove(mv);if(after())setTimeout(()=>{const a=ai();if(a){doMove(a);after()}},500);return}
 const all=moves(B,'r');const mine=all.filter(m=>m.path[0]===i);if(B[i]&&B[i].c==='r'){if(!mine.length){flash(all[0]&&all[0].taken.length?'You must capture':'No moves for that piece',900);return}sel=i;opts=mine;clearMarks();mine.forEach(m=>{const k=new THREE.Mesh(markG,markM);k.position.copy(wp(m.path[m.path.length-1]));k.position.y=.03;S.add(k);marks.push(k)});ring.visible=true;ring.position.copy(wp(i));ring.position.y=.04;beep(640,.04,'triangle',.05)}}
addEventListener('pointerup',()=>{if(Math.hypot(P.sx-P.ox,P.sy-P.oy)<12)tap()});
function start(){setup();st='play';hudT();MIV.start()}
setup();show('Checkers 3D','You are red. Tap a piece, then a green dot. Captures are compulsory and multi-jumps happen in one move. Reach the far row to crown a king.');begin(start);
loop(dt=>{anim=anim.filter(a=>{a.t=Math.min(1,a.t+dt*(a.fade?3:2.5));if(a.fade){a.fade.scale.setScalar(1-a.t);a.fade.position.y=a.t;if(a.t>=1)S.remove(a.fade);return a.t<1}
  const n=a.pts.length-1,f=a.t*n,k=Math.min(n-1,Math.floor(f)),u=f-k;a.m.position.lerpVectors(a.pts[k],a.pts[k+1],u);a.m.position.y=(n>1||a.pts[0].distanceTo(a.pts[1])>1.5?.9:.3)*Math.sin(u*Math.PI);return a.t<1});
 ring.rotation.z+=dt*2;const asp=C.aspect,d=asp<1.25?11.5/asp:8.6;C.position.set(0,d*.86,d*.58);C.lookAt(0,-.6,.5)});