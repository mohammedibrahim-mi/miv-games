S.background=new THREE.Color(0x173a4a);lights(1.1);
const shelf=new THREE.Mesh(new THREE.BoxGeometry(14,.4,4),mat(0x8a5a3c));shelf.position.y=-.2;S.add(shelf);
let caps=[],amt=[],jugs=[],target=0,par=0,moves=0,sel=-1,st='menu',lvl=0;
const UNIT=.32;
function bfs(c,s){const key=a=>a.join(','),seen=new Map([[key(s),0]]),q=[s];while(q.length){const a=q.shift(),d=seen.get(key(a));for(let i=0;i<3;i++)for(let j=0;j<3;j++){if(i===j||!a[i]||a[j]===c[j])continue;const n=a.slice(),m=Math.min(a[i],c[j]-a[j]);n[i]-=m;n[j]+=m;const k=key(n);if(!seen.has(k)){seen.set(k,d+1);q.push(n)}}}return seen}
function gen(){for(let t=0;t<200;t++){const big=6+Math.floor(Math.random()*Math.min(9,4+lvl*2));const b=3+Math.floor(Math.random()*(big-3)),c=2+Math.floor(Math.random()*(b-2));if(c>=b||b>=big)continue;const cp=[big,b,c],s=[big,0,0];const seen=bfs(cp,s);const best={};seen.forEach((d,k)=>{k.split(',').map(Number).forEach(v=>{if(v>0&&(best[v]===undefined||d<best[v]))best[v]=d})});
 const want=Math.min(7,3+Math.floor(lvl/2));const opts=Object.keys(best).filter(v=>best[v]>=want&&+v!==big);if(opts.length){const v=+opts[Math.floor(Math.random()*opts.length)];return{cp:cp,s:s,t:v,par:best[v]}}}return{cp:[8,5,3],s:[8,0,0],t:4,par:6}}
function jug(cap,x){const g=new THREE.Group();const h=cap*UNIT;const gl=new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,h,24,1,true),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.2,side:THREE.DoubleSide}));gl.position.y=h/2+.05;
 const bs=new THREE.Mesh(new THREE.CylinderGeometry(.74,.74,.1,24),mat(0xdfe6ff));const w=new THREE.Mesh(new THREE.CylinderGeometry(.66,.66,1,24),mat(0x35b0ff,{roughness:.1,emissive:0x0b3a70}));w.position.y=.05;g.add(gl,bs,w);
 for(let k=1;k<cap;k++){const t=new THREE.Mesh(new THREE.BoxGeometry(.25,.02,.02),mat(0xffffff));t.position.set(.6,k*UNIT+.05,.35);g.add(t)}
 const lb=labelMesh(cap+' L',1.4,.5,null,'#ffffff');lb.position.set(0,h+.55,0);g.add(lb);const al=labelMesh('',1.2,.6,null,'#ffd23f');al.position.set(0,-.55,.9);g.add(al);
 const hit=new THREE.Mesh(new THREE.BoxGeometry(1.6,h+1,1.6),new THREE.MeshBasicMaterial({visible:false}));hit.position.y=h/2;g.add(hit);g.position.x=x;S.add(g);return{g:g,w:w,al:al,hit:hit,y:0}}
function build(){jugs.forEach(j=>S.remove(j.g));const L=gen();caps=L.cp;amt=L.s.slice();target=L.t;par=L.par;moves=0;sel=-1;jugs=caps.map((c,i)=>jug(c,(i-1)*2.4));sync();hudT()}
function sync(){jugs.forEach((j,i)=>{j.al.userData.set(amt[i]+' L');j.al.material.opacity=1})}
function hudT(){hud.textContent='Measure exactly '+target+' L   ·   Moves '+moves+'   ·   Best possible '+par+'   ·   Level '+(lvl+1)}
tapUp(()=>{if(st!=='play')return;const h=pick3(jugs.map(j=>j.hit));if(!h)return;const i=jugs.findIndex(j=>j.hit===h.o);if(sel<0){if(!amt[i]){say('That jug is empty','#fff',600);return}sel=i;beep(600,.04,'triangle',.05);return}
 if(i===sel){sel=-1;return}const m=Math.min(amt[sel],caps[i]-amt[i]);if(!m){say('Nothing to pour','#fff',600);sel=-1;return}amt[sel]-=m;amt[i]+=m;moves++;jugs[sel].tilt=1;sel=-1;beep(300,.25,'sine',.1);sync();hudT();
 if(amt.includes(target)){lvl++;const sc=Math.max(10,100-(moves-par)*10);MIV.score(lvl*100);beep(1046,.3,'triangle');st='won';show('Exactly '+target+' L!',moves+' moves (best '+par+') · tap for the next challenge');begin(()=>{st='play';build()})}});
btnBar([['Reset',()=>{if(st==='play'){amt=[caps[0],0,0];moves=0;sync();hudT()}}]]);
function start(){lvl=0;st='play';build();MIV.start()}
build();show('Pour Perfect','No markings, no measuring cups: just three jugs. Tap a jug, then another, to pour until the first is empty or the second is full. Get exactly the target amount into any jug.');begin(start);
loop(dt=>{jugs.forEach((j,i)=>{const h=Math.max(.001,amt[i]*UNIT);j.y+=(h-j.y)*Math.min(1,dt*6);j.w.scale.y=Math.max(.001,j.y);j.w.position.y=.05+j.y/2;j.w.visible=j.y>.01;j.g.position.y+=((i===sel?.5:0)-j.g.position.y)*Math.min(1,dt*10);j.tilt=Math.max(0,(j.tilt||0)-dt*2);j.g.rotation.z=-Math.sin(j.tilt*Math.PI)*.6;
 j.w.material.color.set(amt[i]===target?0x3dff8a:0x35b0ff)});const mx=Math.max(...caps,6)*UNIT;const asp=C.aspect,d=asp<1?9/asp:7.5;C.position.set(0,mx*.6+2,d);C.lookAt(0,mx*.45,0)});