S.background=new THREE.Color(0x2b1d5c);lights(1.1);
const N=6,COL=[0xff5a5f,0xffd23f,0x3dd68c,0x2f9bff,0xb46cff,0xff9f43],HEX=['#ff5a5f','#ffd23f','#3dd68c','#2f9bff','#b46cff','#ff9f43'];
let G=[],given=[],cells=[],sel=-1,st='menu',lvl=0,mist=0,blocks=[];
const base=new THREE.Mesh(new THREE.BoxGeometry(6.6,.3,6.6),mat(0x1a1240));base.position.y=-.2;S.add(base);
[[2,0],[4,0]].forEach(([k])=>{});
for(let i=1;i<3;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(6.4,.06,.06),mat(0xffffff));l.position.set(0,.01,i*2-3);S.add(l)}const lv=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,6.4),mat(0xffffff));lv.position.set(0,.01,0);S.add(lv);
function wp(i){return new THREE.Vector3((i%N)-2.5,0,Math.floor(i/N)-2.5)}
function gen(){const pat=(r,c)=>(3*(r%2)+Math.floor(r/2)+c)%6;const sh=a=>a.sort(()=>Math.random()-.5);
 const bands=sh([0,1,2]),rows=[];bands.forEach(b=>sh([0,1]).forEach(r=>rows.push(b*2+r)));const stacks=sh([0,1]),cols=[];stacks.forEach(s=>sh([0,1,2]).forEach(c=>cols.push(s*3+c)));const dg=sh([0,1,2,3,4,5]);
 const sol=[];for(let r=0;r<6;r++)for(let c=0;c<6;c++)sol.push(dg[pat(rows[r],cols[c])]);return sol}
function build(){blocks.forEach(b=>S.remove(b));cells.forEach(c=>S.remove(c));blocks=[];cells=[];const sol=gen();const clues=Math.max(12,20-lvl*2);const keep=new Set([...Array(36).keys()].sort(()=>Math.random()-.5).slice(0,clues));G=sol.map((v,i)=>keep.has(i)?v:-1);given=G.map(v=>v>=0);sel=-1;
 for(let i=0;i<36;i++){const p=wp(i);const t=new THREE.Mesh(new THREE.BoxGeometry(.94,.08,.94),mat(0x3a2a7a));t.position.set(p.x,-.02,p.z);t.userData.i=i;S.add(t);cells.push(t);blocks.push(null);draw(i)}hudT()}
function draw(i){if(blocks[i]){S.remove(blocks[i]);blocks[i]=null}if(G[i]<0)return;const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(.84,given[i]?.5:.36,.84),mat(COL[G[i]],{roughness:.35}));b.position.y=given[i]?.27:.2;g.add(b);
 const l=labelMesh(String(G[i]+1),.6,.6,null,given[i]?'#141a3a':'#ffffff');l.rotation.x=-Math.PI/2;l.position.y=(given[i]?.53:.39);g.add(l);const p=wp(i);g.position.set(p.x,0,p.z);g.userData.i=i;S.add(g);blocks[i]=g}
function conflicts(){const bad=new Set();for(let i=0;i<36;i++){if(G[i]<0)continue;const r=Math.floor(i/6),c=i%6;for(let j=0;j<36;j++){if(j===i||G[j]!==G[i])continue;const r2=Math.floor(j/6),c2=j%6;if(r===r2||c===c2||(Math.floor(r/2)===Math.floor(r2/2)&&Math.floor(c/3)===Math.floor(c2/3)))bad.add(i)}}return bad}
function paint(){const bad=conflicts();cells.forEach((t,i)=>t.material.color.set(i===sel?0xffd23f:bad.has(i)?0xff3b30:0x3a2a7a))}
function hudT(){const f=G.filter(v=>v>=0).length;hud.textContent='Filled '+f+'/36   ·   Mistakes '+mist+'/3   ·   Level '+(lvl+1);paint()}
function put(v){if(st!=='play'||sel<0||given[sel])return;if(v<0){G[sel]=-1;draw(sel);hudT();return}G[sel]=v;draw(sel);beep(400+v*80,.06,'triangle',.06);const bad=conflicts();if(bad.has(sel)){mist++;beep(160,.2,'square',.08);say('That number clashes','#ff5a5f',700);if(mist>=3){st='over';MIV.over(lvl*100);setTimeout(()=>{show(lvl+' puzzles solved','Three mistakes · tap to start again');begin(start)},600)}}hudT();
 if(G.every(v=>v>=0)&&!conflicts().size){lvl++;mist=Math.max(0,mist-1);MIV.score(lvl*100);beep(1046,.3,'triangle');st='won';show('Solved!','Tap for a harder grid');begin(()=>{st='play';build()})}}
const bar=btnBar(HEX.map((c,i)=>[String(i+1),()=>put(i),c]).concat([['Erase',()=>put(-1),'#ffffff']]),'left:50%;transform:translateX(-50%);bottom:12px;justify-content:center');[...bar.children].forEach(b=>{b.style.minWidth='50px';b.style.fontSize='20px'});
tapUp(()=>{if(st!=='play')return;const h=pick3(cells.concat(blocks.filter(Boolean)));if(!h)return;sel=h.o.userData.i;beep(700,.03,'triangle',.04);paint()});
addEventListener('keydown',e=>{const n=parseInt(e.key);if(n>=1&&n<=6)put(n-1);if(e.key==='Backspace'||e.key==='Delete'||e.key==='0')put(-1);if(sel>=0){if(e.code==='ArrowLeft')sel=Math.max(0,sel-1);if(e.code==='ArrowRight')sel=Math.min(35,sel+1);if(e.code==='ArrowUp')sel=Math.max(0,sel-6);if(e.code==='ArrowDown')sel=Math.min(35,sel+6);paint()}});
function start(){lvl=0;mist=0;st='play';build();MIV.start()}
build();show('Sudoku Blocks','Fill the 6×6 grid so every row, every column and every 2×3 box has blocks 1 to 6 exactly once. Tap a square, then a colour button (or type 1 to 6). Three clashes ends the run.');begin(start);
loop((dt,t)=>{blocks.forEach((b,i)=>{if(b&&i===sel)b.position.y=Math.abs(Math.sin(t*5))*.1;else if(b)b.position.y=0});const asp=C.aspect,d=asp<1?10.5/asp:8.6;C.position.set(0,d,d*.5);C.lookAt(0,-.4,.6)});