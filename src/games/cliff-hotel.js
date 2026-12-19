S.background=new THREE.Color(0x8fd3ff);lights(1.15);
const COLS=6,FL=7,W=1.6,H=1.2;
const cliff=new THREE.Mesh(new THREE.BoxGeometry(14,14,3),mat(0x8a7158));cliff.position.set(-1,-4.5,-2.2);S.add(cliff);
const top_=new THREE.Mesh(new THREE.BoxGeometry(14,.4,6),mat(0x5fbf5a));top_.position.set(-1,2.7,-1);S.add(top_);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(60,30),new THREE.MeshStandardMaterial({color:0x2f7bff,transparent:true,opacity:.85}));sea.rotation.x=-Math.PI/2;sea.position.y=-8.6;S.add(sea);
const TY={lift:{c:0xffd23f,cost:60,ic:'⇅'},room:{c:0xff9fc8,cost:120,ic:'🛏'},view:{c:0x7fd4ff,cost:200,ic:'🌅'},cafe:{c:0xff9f43,cost:160,ic:'☕'}};
let grid,meshes,cells=[],sel='lift',money,day,dayT,st='menu',guests,rating,hb;
const cellG=new THREE.Group();S.add(cellG);
function pos(i,f){return new THREE.Vector3((i-COLS/2+.5)*W,1.9-f*H-H/2,0)}
function build(){while(cellG.children.length)cellG.remove(cellG.children[0]);cells=[];grid=[];for(let f=0;f<FL;f++){grid.push([]);for(let i=0;i<COLS;i++){grid[f].push(null);const m=new THREE.Mesh(new THREE.BoxGeometry(W*.94,H*.92,1.2),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.18}));m.position.copy(pos(i,f));m.userData={i,f};cellG.add(m);cells.push(m)}}}
function liftOK(f){for(let k=0;k<=f;k++){if(!grid[k].some(t=>t==='lift'))return false}return true}
function happy(i,f){const t=grid[f][i];if(t!=='room'&&t!=='view')return 0;let h=liftOK(f)?2:0;if(t==='view'&&(i===0||i===COLS-1||f>=FL-2))h+=2;else if(t==='view')h+=1;else h+=1;const nb=[[i-1,f],[i+1,f],[i,f-1],[i,f+1]];nb.forEach(([a,b])=>{if(grid[b]&&grid[b][a]==='cafe')h-=1.5});if(grid[f].some(x=>x==='cafe')&&liftOK(f))h+=.5;return h}
function setCell(m){const {i,f}=m.userData;const cur=grid[f][i];if(cur){money+=Math.floor(TY[cur].cost/2);grid[f][i]=null;m.material.color.set(0xffffff);m.material.opacity=.18;if(m.userData.lb){m.remove(m.userData.lb);m.userData.lb=null}beep(300,.08);return}
 if(f>0&&!grid[f-1].some(x=>x)){say('Build the floor above first','#ff9f43',1000);return}const ty=TY[sel];if(money<ty.cost){say('Not enough money','#ff5a5f',900);beep(160,.15,'sawtooth',.05);return}money-=ty.cost;grid[f][i]=sel;m.material.color.set(ty.c);m.material.opacity=1;const lb=labelMesh(ty.ic,1,1,null,'#141a3a','900 100px Nunito');lb.position.z=.62;m.add(lb);m.userData.lb=lb;beep(700,.08,'triangle')}
addEventListener('pointerdown',()=>{if(st!=='play'||!ok())return;const h=pick3(cells);if(h)setCell(h.o)});
function start(){money=600;day=1;dayT=0;rating=0;guests=0;build();st='play';MIV.start();say('Day 1: build a lift first!','#ffd23f',1500)}
hb=btnBar(Object.keys(TY).map(k=>[TY[k].ic+' '+k+' $'+TY[k].cost,()=>{sel=k;[...hb.children].forEach((b,j)=>b.style.outline=Object.keys(TY)[j]===k?'3px solid #fff':'none')},'#'+TY[k].c.toString(16).padStart(6,'0')]),'left:50%;transform:translateX(-50%);bottom:12px');[...hb.children].forEach(b=>b.addEventListener('pointerdown',e=>e.stopPropagation()));hb.children[0].style.outline='3px solid #fff';
show('Cliff Hotel','Build a hotel hanging down a sea cliff. Pick a block type, then tap an empty slot (tap a built block to sell it back for half). Guests need a lift on every floor down to theirs; view suites love the outer edges and the lowest floors; cafés earn a little and make neighbours grumpy but please the whole floor. Each day you collect rent from happy guests. Make as much money as you can in 12 days.');begin(start);
const dots=[];
loop((dt,t)=>{hb.style.display=st==='play'?'flex':'none';if(st==='play'){dayT+=dt;if(dayT>10){dayT=0;let inc=0,hs=0,n=0;for(let f=0;f<FL;f++)for(let i=0;i<COLS;i++){const g=grid[f][i];if(g==='room'||g==='view'){const h=happy(i,f);n++;hs+=h;inc+=Math.max(0,h)*(g==='view'?45:30)}if(g==='cafe')inc+=40}guests=n;rating=n?hs/n:0;money+=Math.round(inc);MIV.score(money);say('Day '+day+' rent: +$'+Math.round(inc),'#3dff8a',1400);beep(880,.15,'triangle');day++;if(day>12){st='over';MIV.over(money);setTimeout(()=>{show('$'+money,guests+' rooms · rating '+rating.toFixed(1)+' · tap to rebuild');begin(start)},1200)}}
  hud.textContent='Day '+day+'/12   ·   $'+money+'   ·   Rooms '+guests+'   ·   Happiness '+rating.toFixed(1)+'   ·   Building: '+sel;
  cells.forEach(m=>{const {i,f}=m.userData;const g=grid[f][i];if(g==='room'||g==='view'){const h=happy(i,f);m.scale.setScalar(1+(h>2?Math.sin(t*4+i)*.02:0));m.material.emissive=m.material.emissive||new THREE.Color();m.material.emissive.set(h<1?0x550000:0x000000)}})}
 sea.position.y=-8.6+Math.sin(t)*.05;C.position.set(1.5,-1.5,10.5);C.lookAt(0,-2,0)});
