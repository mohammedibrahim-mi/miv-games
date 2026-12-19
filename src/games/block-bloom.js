S.background=new THREE.Color(0x1d1446);lights(1.1);
const W=4,H=12;const well=new THREE.Group();S.add(well);
const fl=new THREE.Mesh(new THREE.BoxGeometry(W+.2,.2,W+.2),mat(0x2b1d6c));fl.position.y=-.1;well.add(fl);
for(let i=0;i<=W;i++){[0,1].forEach(o=>{const l=new THREE.Mesh(new THREE.BoxGeometry(o?.03:W,.03,o?W:.03),new THREE.MeshBasicMaterial({color:0x5a4ab0}));l.position.set(o?i-W/2:0,.01,o?0:i-W/2);well.add(l)})}
[[-1,0],[1,0],[0,-1],[0,1]].forEach(([a,b])=>{const w=new THREE.Mesh(new THREE.BoxGeometry(a?.05:W,H,b?.05:W),new THREE.MeshBasicMaterial({color:0x8d6cff,transparent:true,opacity:.08,depthWrite:false}));w.position.set(a*W/2,H/2,b*W/2);well.add(w)});
const BSH=[[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[1,0],[2,0],[2,1]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[2,0]]];
const COLS=[0xff5a5f,0xffd23f,0x3dd68c,0x2f9bff,0xb46cff,0xff9f43,0x35e0ff];
let grid=[],cubes={},cur=null,st='menu',fallT=0,score=0,layers=0,speed=1.1;
const cg=new THREE.BoxGeometry(.94,.94,.94);
function key(x,y,z){return x+','+y+','+z}
function cell(x,z){return new THREE.Vector3(x-W/2+.5,0,z-W/2+.5)}
function spawn(){const k=Math.floor(Math.random()*BSH.length);cur={cells:BSH[k].map(c=>c.slice()),x:0,z:0,y:H-1,col:COLS[k],g:new THREE.Group()};cur.cells.forEach(()=>{const m=new THREE.Mesh(cg,mat(cur.col,{emissive:new THREE.Color(cur.col).multiplyScalar(.25)}));cur.g.add(m)});well.add(cur.g);if(!fits(cur.cells,cur.x,cur.y,cur.z)){over()}draw()}
function fits(cells,x,y,z){return cells.every(([a,b])=>{const X=x+a,Z=z+b;return X>=0&&X<W&&Z>=0&&Z<W&&y>=0&&!grid[key(X,y,Z)]})}
function draw(){if(!cur)return;cur.cells.forEach(([a,b],i)=>{const p=cell(cur.x+a,cur.z+b);cur.g.children[i].position.set(p.x,cur.y+.5,p.z)});ghost()}
const gm=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.18}));m.visible=false;well.add(m);gm.push(m)}
function ghost(){let y=cur.y;while(fits(cur.cells,cur.x,y-1,cur.z))y--;gm.forEach((m,i)=>{const c=cur.cells[i];m.visible=!!c;if(c){const p=cell(cur.x+c[0],cur.z+c[1]);m.position.set(p.x,y+.5,p.z)}})}
function move(dx,dz){if(st!=='play'||!cur)return;if(fits(cur.cells,cur.x+dx,cur.y,cur.z+dz)){cur.x+=dx;cur.z+=dz;draw();beep(500,.02,'triangle',.03)}}
function rot(){if(st!=='play'||!cur)return;const r=cur.cells.map(([a,b])=>[-b,a]);const mx=Math.min(...r.map(c=>c[0])),mz=Math.min(...r.map(c=>c[1]));const n=r.map(([a,b])=>[a-mx,b-mz]);for(const [ox,oz] of [[0,0],[-1,0],[0,-1],[-1,-1],[1,0]])if(fits(n,cur.x+ox,cur.y,cur.z+oz)){cur.cells=n;cur.x+=ox;cur.z+=oz;draw();beep(650,.03,'triangle',.04);return}}
function lock(){cur.cells.forEach(([a,b])=>{const X=cur.x+a,Z=cur.z+b;grid[key(X,cur.y,Z)]=cur.col;const m=new THREE.Mesh(cg,mat(cur.col,{roughness:.4}));const p=cell(X,Z);m.position.set(p.x,cur.y+.5,p.z);well.add(m);cubes[key(X,cur.y,Z)]=m});well.remove(cur.g);cur=null;beep(260,.06,'square',.05);
 let cleared=0;for(let y=0;y<H;y++){let full=true;for(let x=0;x<W&&full;x++)for(let z=0;z<W;z++)if(!grid[key(x,y,z)]){full=false;break}if(full){cleared++;for(let x=0;x<W;x++)for(let z=0;z<W;z++){well.remove(cubes[key(x,y,z)]);delete cubes[key(x,y,z)];delete grid[key(x,y,z)]}
   for(let yy=y+1;yy<H;yy++)for(let x=0;x<W;x++)for(let z=0;z<W;z++){const k=key(x,yy,z);if(grid[k]){const k2=key(x,yy-1,z);grid[k2]=grid[k];cubes[k2]=cubes[k];cubes[k2].position.y-=1;delete grid[k];delete cubes[k]}}y--}}
 if(cleared){layers+=cleared;score+=[0,100,300,600,1000][Math.min(4,cleared)];speed=Math.max(.35,1.1-layers*.05);say(cleared>1?cleared+' layers!':'Layer cleared!','#3dff8a',800);beep(988,.2,'triangle');shake=.08}else score+=4;MIV.score(score);hudT();spawn()}
function drop(){if(st!=='play'||!cur)return;while(fits(cur.cells,cur.x,cur.y-1,cur.z))cur.y--;lock()}
function hudT(){hud.textContent='Score '+score+'   ·   Layers '+layers}
function over(){st='over';cur=null;MIV.over(score);show(score+' points',layers+' layers cleared · tap to play again');begin(start)}
addEventListener('keydown',e=>{const k=e.code;if(k==='ArrowLeft'||k==='KeyA')move(-1,0);if(k==='ArrowRight'||k==='KeyD')move(1,0);if(k==='ArrowUp'||k==='KeyW')move(0,-1);if(k==='ArrowDown'||k==='KeyS')move(0,1);if(k==='KeyQ'||k==='KeyE'||k==='KeyR')rot();if(k==='Space')drop()});
addEventListener('pointerup',()=>{const dx=P.sx-P.ox,dy=P.sy-P.oy;if(Math.hypot(dx,dy)<15)return;if(Math.abs(dx)>Math.abs(dy))move(dx>0?1:-1,0);else move(0,dy>0?1:-1)});
btnBar([['Rotate',rot,'#b46cff'],['Drop',drop,'#3dff8a']],'left:50%;transform:translateX(-50%);bottom:14px;justify-content:center');
function start(){Object.values(cubes).forEach(m=>well.remove(m));cubes={};grid={};score=0;layers=0;speed=1.1;fallT=0;st='play';hudT();spawn();MIV.start()}
show('Block Bloom 3D','Falling blocks in a 4×4 well, seen from above. Arrows/WASD or swipe to slide the piece, Q/E or Rotate to turn it, Space or Drop to slam it down. Fill an entire 4×4 layer to clear it.');begin(start);
loop(dt=>{if(st==='play'&&cur){fallT+=dt;if(fallT>speed){fallT=0;if(fits(cur.cells,cur.x,cur.y-1,cur.z)){cur.y--;draw()}else lock()}}const asp=C.aspect,d=asp<1?16/asp:13;C.position.set(3,d,d*.55);C.lookAt(0,3,0)});