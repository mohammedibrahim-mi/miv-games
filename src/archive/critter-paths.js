S.background=new THREE.Color(0xcdeeb5);lights(1.15);
const ground=new THREE.Mesh(new THREE.BoxGeometry(30,.4,30),mat(0x4f9a35));ground.position.y=-.3;S.add(ground);
// tile types by open sides [N,E,S,W]
const SHAPES={I:[1,0,1,0],L:[1,1,0,0],T:[1,1,1,0],X:[1,1,1,1]};const DX=[0,1,0,-1],DZ=[-1,0,1,0];
let N=4,grid=[],tiles=[],st='menu',level=1,score=0,moves=0,critters=[],homes=[],running=false,time=0,par=0;const grp=new THREE.Group();S.add(grp);
function opn(c,d){return SHAPES[c.k][(d-c.r+4)%4]}
function tileMesh(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(.96,.25,.96),mat(0x9a6a35));g.add(b);const cen=new THREE.Mesh(new THREE.BoxGeometry(.34,.06,.34),mat(0xf4e2b8));cen.position.y=.15;g.add(cen);
 for(let d=0;d<4;d++)if(SHAPES[c.k][d]){const p=new THREE.Mesh(new THREE.BoxGeometry(d%2?.36:.34,.06,d%2?.34:.36),mat(0xf4e2b8));p.position.set(DX[d]*.31,.15,DZ[d]*.31);g.add(p)}return g}
function wp(x,z){return new THREE.Vector3(x-(N-1)/2,0,z-(N-1)/2)}
function gen(){while(grp.children.length)grp.remove(grp.children[0]);N=Math.min(7,3+Math.floor((level+1)/2));grid=[];const nc=Math.min(3,1+Math.floor((level-1)/2));critters=[];homes=[];
 const COLS=[[0xff9f1c,'🐿'],[0x8d6cff,'🐇'],[0xff5a8a,'🦔']];const used=new Set();const paths=[];
 for(let c=0;c<nc;c++){let tries=0;while(tries++<200){let x=Math.floor(Math.random()*N),z=0;const path=[[x,z]];const seen=new Set([x+','+z]);let ok=false;for(let s=0;s<N*3;s++){const dirs=[1,2,3,2,2].sort(()=>Math.random()-.5);let moved=false;for(const d of dirs){const nx=x+DX[d],nz=z+DZ[d];if(nx<0||nx>=N||nz<0||nz>=N||seen.has(nx+','+nz)||used.has(nx+','+nz))continue;x=nx;z=nz;path.push([x,z]);seen.add(x+','+z);moved=true;break}if(!moved)break;if(z===N-1&&path.length>=N){ok=true;break}}
  if(ok&&!path.some(p=>used.has(p[0]+','+p[1]))&&!homes.some(h=>h[0]===path[0][0]&&h[1]===-1)){path.forEach(p=>used.add(p[0]+','+p[1]));paths.push({p:path,col:COLS[c]});break}}}
 const cells={};paths.forEach(pp=>{const p=pp.p;for(let i=0;i<p.length;i++){const sides=[0,0,0,0];const nb=(a,b)=>{for(let d=0;d<4;d++)if(b[0]-a[0]===DX[d]&&b[1]-a[1]===DZ[d])return d};if(i>0)sides[nb(p[i],p[i-1])]=1;else sides[0]=1;if(i<p.length-1)sides[nb(p[i],p[i+1])]=1;else sides[2]=1;
  let k,r;for(const kk of['I','L'])for(let rr=0;rr<4;rr++){if([0,1,2,3].every(d=>SHAPES[kk][(d-rr+4)%4]===sides[d])){k=kk;r=rr}}cells[p[i][0]+','+p[i][1]]={k:k,r:r}}});
 for(let x=0;x<N;x++)for(let z=0;z<N;z++){let c=cells[x+','+z];if(!c)c={k:['I','L','T','X','L'][Math.floor(Math.random()*5)],r:0};c.sol=c.r;c.r=(c.r+1+Math.floor(Math.random()*3))%4;if(c.k==='X')c.r=0;c.x=x;c.z=z;const m=tileMesh(c);m.position.copy(wp(x,z));m.rotation.y=-c.r*Math.PI/2;m.userData.c=c;grp.add(m);c.m=m;grid.push(c)}
 tiles=grid.map(c=>c.m);
 paths.forEach(pp=>{const s=pp.p[0],e=pp.p[pp.p.length-1];const cr=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),mat(pp.col[0]));b.position.y=.25;b.scale.set(1,.85,1.2);const ear=new THREE.Mesh(new THREE.ConeGeometry(.07,.2,6),mat(pp.col[0]));ear.position.set(.08,.5,-.1);const ear2=ear.clone();ear2.position.x=-.08;cr.add(b,ear,ear2);cr.position.copy(wp(s[0],s[1]-1)).setY(.15);grp.add(cr);
  const den=new THREE.Group();const mound=new THREE.Mesh(new THREE.SphereGeometry(.42,14,8,0,6.3,0,1.6),mat(0x7a5a3a));const hole=new THREE.Mesh(new THREE.CircleGeometry(.16,12),mat(0x1a1008));hole.position.set(0,.18,-.36);hole.rotation.y=Math.PI;const fl=new THREE.Mesh(new THREE.BoxGeometry(.3,.2,.02),mat(pp.col[0]));fl.position.set(.3,.6,0);den.add(mound,hole,fl);den.position.copy(wp(e[0],e[1]+1));grp.add(den);
  critters.push({m:cr,x:s[0],z:s[1]-1,d:2,state:'wait',t:0,home:[e[0],e[1]+1],col:pp.col});homes.push(e)});
 if(grid.every(c=>c.r===c.sol||c.k==='X'))gen();moves=0;par=grid.filter(c=>c.r!==c.sol&&c.k!=='X').length;time=30+N*8;running=false;hudT()}
function hudT(){hud.textContent='Level '+level+'   ·   Turns '+moves+'   ·   Score '+score+'   ·   '+Math.ceil(time)+' s   ·   '+(running?'Critters walking…':'Rotate tiles, then press GO')}
const bar=btnBar([['▶ GO',()=>go(),'#3dff8a']],'left:50%;transform:translateX(-50%);bottom:14px');bar.children[0].style.minWidth='120px';bar.children[0].addEventListener('pointerdown',e=>e.stopPropagation());addEventListener('keydown',e=>{if(e.code==='Enter'||e.code==='Space')go()});
tapUp(()=>{if(st!=='play'||running)return;const h=pick3(tiles);if(!h)return;const c=h.o.userData.c;if(c.k==='X')return;c.r=(c.r+1)%4;moves++;beep(500+c.r*60,.04,'triangle',.05);hudT()});
function go(){if(st!=='play'||running)return;running=true;critters.forEach(c=>{c.state='walk';c.t=0;c.x=c.x;c.d=2});hudT()}
function cellAt(x,z){return grid.find(c=>c.x===x&&c.z===z)}
function stepCritter(c){const nx=c.x+DX[c.d],nz=c.z+DZ[c.d];if(nx===c.home[0]&&nz===c.home[1]){c.x=nx;c.z=nz;c.state='home';return}const cell=cellAt(nx,nz);if(!cell||!opn(cell,(c.d+2)%4)){c.state='lost';return}c.x=nx;c.z=nz;
 const outs=[0,1,2,3].filter(d=>d!==(c.d+2)%4&&opn(cell,d));if(!outs.length){c.state='lost';return}c.d=outs.includes(c.d)?c.d:outs[0];c.from=null}
function finishRun(){const lost=critters.filter(c=>c.state==='lost').length;if(lost){say(lost>1?lost+' critters got lost: fix the paths':'A critter got lost: fix the path','#ff5a5f',1300);beep(160,.3,'sawtooth',.07);setTimeout(()=>{resetCrit();running=false;hudT()},1300)}
 else{const g=Math.max(50,200+Math.floor(time)*5-Math.max(0,moves-par)*10);score+=g;MIV.score(score);say('Everyone is home! +'+g,'#3dff8a',1400);beep(1046,.3,'triangle');level++;setTimeout(()=>{if(st==='play')gen()},1500)}}
function resetCrit(){critters.forEach(c=>{c.x=c.sx;c.z=c.sz;c.d=2;c.state='wait';c.m.position.copy(wp(c.x,c.z)).setY(.15)})}
function start(){level=1;score=0;st='play';MIV.start();gen()}
const _gen=gen;gen=function(){_gen();critters.forEach(c=>{c.sx=c.x;c.sz=c.z})};
show('Critter Paths','Little critters wait at the top edge to go home to the den of their colour at the bottom. Tap path tiles to rotate them until every critter has a connected route, then press GO (or Enter). Crossroad tiles cannot turn. Finish quickly and in few turns for more points.');begin(start);
C.position.set(0,9,6.5);C.lookAt(0,0,.4);
loop((dt,t)=>{if(st==='play'){if(!running){time-=dt;if(time<=0){st='over';MIV.over(score);show(score+' points','Out of time on level '+level+' · tap to play again');begin(start)}else if(Math.floor(time*10)%5===0)hudT()}
  else{let busy=false;critters.forEach(c=>{if(c.state!=='walk')return;busy=true;c.t+=dt*2.6;if(c.t>=1){c.t=0;stepCritter(c);if(c.state==='lost'){beep(200,.1,'square',.05)}if(c.state==='home')beep(900,.1,'triangle',.05)}const tgt=c.state==='walk'?wp(c.x+DX[c.d]*c.t,c.z+DZ[c.d]*c.t):wp(c.x,c.z);c.m.position.set(tgt.x,.15+Math.abs(Math.sin(c.t*Math.PI))*.15,tgt.z);c.m.rotation.y=-c.d*Math.PI/2+Math.PI});if(!busy){running=false;finishRun()}}}
 grid.forEach(c=>{const tr=-c.r*Math.PI/2;c.m.rotation.y+=wrapA(tr-c.m.rotation.y)*Math.min(1,dt*14)});critters.forEach(c=>{if(c.state==='home')c.m.scale.setScalar(Math.max(.01,c.m.scale.x-dt*2));else c.m.scale.setScalar(1)});
 C.position.y=N*1.35+1.6;C.position.z=N*.95+1.6;C.lookAt(0,0,.4)});
