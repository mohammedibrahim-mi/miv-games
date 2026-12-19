S.background=new THREE.Color(0xfff1dc);lights(1.15);
const wall=new THREE.Mesh(new THREE.PlaneGeometry(40,24),mat(0xf6d7b0));wall.position.z=-1.2;S.add(wall);
const TYPES=[[0xff3b30,'can'],[0x3dff8a,'bottle'],[0x2f7bff,'box'],[0xffd23f,'ball'],[0xb46cff,'cone'],[0xff9f1c,'donut'],[0x35e0ff,'cup'],[0xff4fd8,'gem'],[0x8a5a2a,'bag'],[0xffffff,'egg']];
function geo(k){return{can:new THREE.CylinderGeometry(.32,.32,.8,16),bottle:new THREE.CylinderGeometry(.18,.3,1,12),box:new THREE.BoxGeometry(.65,.75,.5),ball:new THREE.SphereGeometry(.36,16,12),cone:new THREE.ConeGeometry(.35,.85,14),donut:new THREE.TorusGeometry(.26,.12,10,18),cup:new THREE.CylinderGeometry(.34,.24,.6,14),gem:new THREE.OctahedronGeometry(.4),bag:new THREE.BoxGeometry(.6,.85,.35),egg:new THREE.SphereGeometry(.3,14,12)}[k]}
const GEO=TYPES.map(t=>geo(t[1])),MATS=TYPES.map(t=>mat(t[0],{roughness:.35})),DIM=TYPES.map(t=>mat(new THREE.Color(t[0]).multiplyScalar(.45).getHex(),{roughness:.6}));
let shelves=[],meshes=[],sel=null,st='menu',level=1,score=0,time=0,cleared=0,total=0,combo=0;const grp=new THREE.Group();S.add(grp);
function build(){while(grp.children.length)grp.remove(grp.children[0]);meshes=[];shelves.forEach((sh,i)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(3.6,.15,1.4),mat(0x9c6b3f));b.position.set(sh.x,sh.y-.08,0);grp.add(b);const back=new THREE.Mesh(new THREE.BoxGeometry(3.6,1.5,.1),mat(0xc89a6a));back.position.set(sh.x,sh.y+.7,-.65);grp.add(back);
  const hb=new THREE.Mesh(new THREE.BoxGeometry(3.6,1.5,1.4),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hb.position.set(sh.x,sh.y+.7,0);hb.userData={s:i};grp.add(hb);meshes.push(hb);
  if(sh.back.length){sh.back[0].forEach((t,j)=>{if(t===null)return;const m=new THREE.Mesh(GEO[t],DIM[t]);m.position.set(sh.x+(j-1)*1.1,sh.y+.45,-.35);m.scale.setScalar(.85);grp.add(m)})}
  sh.front.forEach((t,j)=>{if(t===null)return;const m=new THREE.Mesh(GEO[t],MATS[t]);const lift=sel&&sel.s===i&&sel.j===j?.5:0;m.position.set(sh.x+(j-1)*1.1,sh.y+.45+lift,.2);m.userData={s:i,j:j};grp.add(m);meshes.push(m)});
  if(sh.back.length>1){const lb=labelMesh('+'+(sh.back.length),.6,.35,'#141a3a','#ffffff');lb.position.set(sh.x+1.55,sh.y+1.3,-.55);grp.add(lb)}})}
function gen(){const nt=Math.min(10,2+level),rows=nt<=4?2:3,cols=nt<=3?2:nt<=6?3:4;const ns=Math.min(rows*cols,Math.ceil(nt*1.1)+1);const per=level<3?1:level<6?2:3;let items=[];for(let t=0;t<nt;t++)for(let k=0;k<3*per;k++)items.push(t);
 for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}
 shelves=[];for(let i=0;i<ns;i++){const r=Math.floor(i/cols),c=i%cols;shelves.push({x:(c-(cols-1)/2)*4.2,y:(rows-1-r)*2.3-1.6,front:[null,null,null],back:[]})}
 const cap=ns*3;const layers=Math.ceil((items.length+4)/cap);const slots=[];for(let l=0;l<layers;l++)for(let i=0;i<ns;i++)for(let j=0;j<3;j++)slots.push([l,i,j]);
 const emptyFront=[];for(let i=0;i<ns;i++)emptyFront.push([0,i,Math.floor(Math.random()*3)]);
 let k=0;const front=slots.filter(s=>s[0]===0),rest=slots.filter(s=>s[0]>0);const ef=new Set([0,1].map(()=>Math.floor(Math.random()*ns)).map(i=>i*3+Math.floor(Math.random()*3)));
 const lay=shelves.map(()=>[]);for(let l=0;l<layers;l++)shelves.forEach((sh,i)=>lay[i].push([null,null,null]));
 const order=front.filter(s=>!ef.has(s[1]*3+s[2])).concat(rest.sort(()=>Math.random()-.5));for(const s of order){if(k>=items.length)break;lay[s[1]][s[0]][s[2]]=items[k++]}
 shelves.forEach((sh,i)=>{const L=lay[i].filter((a,idx)=>idx===0||a.some(x=>x!==null));sh.front=L[0];sh.back=L.slice(1)});total=nt*per;cleared=0;time=40+total*12;sel=null;build()}
function settle(i){const sh=shelves[i];const f=sh.front;if(f[0]!==null&&f[0]===f[1]&&f[1]===f[2]){combo++;const g=100*combo;score+=g;cleared++;say((combo>1?'Combo ×'+combo+' ':'')+'+'+g,'#3dff8a',800);beep(700+combo*120,.18,'triangle');sh.front=[null,null,null];MIV.score(score)}
 if(sh.front.every(x=>x===null)&&sh.back.length){sh.front=sh.back.shift();setTimeout(()=>{settle(i);build()},250)}}
function full(){return shelves.every(s=>s.front.every(x=>x!==null))}
tapUp(()=>{if(st!=='play')return;const h=pick3(meshes);if(!h){sel=null;build();return}const u=h.o.userData;
 if(sel){if(u.j!==undefined&&u.s===sel.s&&u.j===sel.j){sel=null;build();return}const tgt=shelves[u.s];const e=tgt.front.indexOf(null);if(e>=0&&u.s!==sel.s){const t=shelves[sel.s].front[sel.j];shelves[sel.s].front[sel.j]=null;tgt.front[e]=t;const from=sel.s;sel=null;beep(520,.05,'triangle',.05);combo=0;settle(u.s);settle(from);build();
   if(cleared>=total){const tb=Math.floor(time)*5;score+=tb;MIV.score(score);say('Shelves sorted! Time bonus +'+tb,'#ffd23f',1400);level++;st='wait';setTimeout(()=>{st='play';gen()},1500)}else if(full())end('No space left to move');return}
  if(u.j!==undefined){sel={s:u.s,j:u.j};build()}else{sel=null;build()}return}
 if(u.j!==undefined){sel={s:u.s,j:u.j};beep(800,.03,'sine',.04);build()}});
function end(why){st='over';beep(140,.5,'sawtooth',.1);MIV.over(score);show(score+' points',why+' · reached level '+level+' · tap to play again');begin(start)}
function start(){level=1;score=0;combo=0;st='play';MIV.start();gen()}
show('Shelf Sort','Tidy the supermarket! Tap an item to lift it, then tap another shelf with a free spot to move it there. Three matching items on one shelf vanish. When a shelf front is empty, the dimmed goods behind slide forward. Clear every shelf before the clock runs out, and do not fill every spot or you will be stuck.');begin(start);
C.position.set(0,1,13);C.lookAt(0,.2,0);
loop((dt,t)=>{if(st==='play'){time-=dt;if(time<=0)end('Time is up');hud.textContent='Level '+level+'   ·   Sets '+cleared+'/'+total+'   ·   Score '+score+'   ·   '+Math.max(0,Math.ceil(time))+' s'}
 meshes.forEach(m=>{if(m.userData.j!==undefined)m.rotation.y=sel&&sel.s===m.userData.s&&sel.j===m.userData.j?t*3:0});const w=Math.max(...shelves.map(s=>Math.abs(s.x)),4)+2.5;C.position.z=Math.max(7,w*1.5/Math.min(1.6,innerWidth/innerHeight));});
