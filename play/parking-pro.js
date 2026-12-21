S.background=new THREE.Color(0xbfe3ff);lights(1);
const lot=new THREE.Mesh(new THREE.PlaneGeometry(40,30),mat(0x4a4f5c));lot.rotation.x=-Math.PI/2;S.add(lot);
const grass=new THREE.Mesh(new THREE.PlaneGeometry(120,120),mat(0x7cc35a));grass.rotation.x=-Math.PI/2;grass.position.y=-.02;S.add(grass);
const CC=[0xef476f,0x06d6a0,0x118ab2,0xffffff,0x8d6cff,0xf78c6b,0x26547c,0xb0b7c6];
function carModel(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.8,.6,4),mat(c,{roughness:.4}));b.position.y=.6;const t=new THREE.Mesh(new THREE.BoxGeometry(1.5,.55,2),mat(0x1a2238,{roughness:.2}));t.position.set(0,1.15,-.2);g.add(b,t);
 const wh=[];[[-.85,1.3],[.85,1.3],[-.85,-1.3],[.85,-1.3]].forEach(p=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.3,12),mat(0x111111));w.rotation.z=Math.PI/2;const piv=new THREE.Group();piv.position.set(p[0],.38,p[1]);piv.add(w);g.add(piv);wh.push(piv)});g.userData.wh=wh;S.add(g);return g}
const me=carModel(0xffd23f);const hl=[-.55,.55].map(x=>{const h=new THREE.Mesh(new THREE.BoxGeometry(.35,.18,.05),mat(0xffffff,{emissive:0x999999}));h.position.set(x,.7,2.01);me.add(h)});
let obs=[],decor=[],spot=null,st='menu',lvl=0,x=0,z=0,h=0,v=0,steer=0,hold=0,time=0,bumps=0;
const spotM=new THREE.Mesh(new THREE.PlaneGeometry(2.4,4.8),new THREE.MeshBasicMaterial({color:0x3dff8a,transparent:true,opacity:.35}));spotM.rotation.x=-Math.PI/2;spotM.position.y=.02;S.add(spotM);
const arrow=new THREE.Mesh(new THREE.ConeGeometry(.5,1,4),new THREE.MeshBasicMaterial({color:0x3dff8a}));arrow.rotation.x=Math.PI;S.add(arrow);
function addBox(cx,cz,w,d,mesh){obs.push({x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,m:mesh})}
function build(){obs.forEach(o=>o.m&&S.remove(o.m));decor.forEach(d=>S.remove(d));obs=[];decor=[];
 const n=7,sw=2.8,rowZ=-7,flip=lvl%2===1;const tgt=1+Math.floor(Math.random()*(n-2));const tight=Math.max(0,Math.min(.5,lvl*.06));
 for(let i=0;i<n;i++){const sx=(i-(n-1)/2)*sw;const line=new THREE.Mesh(new THREE.PlaneGeometry(.1,5),mat(0xffffff));line.rotation.x=-Math.PI/2;line.position.set(sx-sw/2,.015,rowZ);S.add(line);decor.push(line);
  if(i===tgt){spot={x:sx,z:rowZ,h:flip?0:Math.PI};continue}
  if(Math.random()<.12&&Math.abs(i-tgt)>1)continue;const c=carModel(CC[Math.floor(Math.random()*CC.length)]);const off=(Math.random()-.5)*.3+(Math.abs(i-tgt)===1?(i<tgt?tight:-tight):0);c.position.set(sx+off,0,rowZ+(Math.random()-.5)*.4);c.rotation.y=Math.random()<.5?0:Math.PI;decor.push(c);addBox(c.position.x,c.position.z,1.9,4.1,null)}
 const back=new THREE.Mesh(new THREE.BoxGeometry(22,.6,.6),mat(0x9aa0ad));back.position.set(0,.3,-10.2);S.add(back);decor.push(back);addBox(0,-10.2,22,.6,null);
 for(let i=0;i<3+lvl;i++){const cx=(Math.random()-.5)*16,cz=-1.5+Math.random()*4;if(Math.abs(cx)<2&&cz>1)continue;const cone=new THREE.Mesh(new THREE.ConeGeometry(.3,.8,10),mat(0xff7a1a));cone.position.set(cx,.4,cz);S.add(cone);decor.push(cone);addBox(cx,cz,.5,.5,null)}
 [[-12,0,.6,30],[12,0,.6,30],[0,8,26,.6]].forEach(b=>{const w=new THREE.Mesh(new THREE.BoxGeometry(b[2],.5,b[3]),mat(0xd0d4dc));w.position.set(b[0],.25,b[1]);S.add(w);decor.push(w);addBox(b[0],b[1],b[2],b[3],null)});
 spotM.position.x=spot.x;spotM.position.z=spot.z;x=(Math.random()-.5)*8;z=5;h=Math.PI;v=0;steer=0;hold=0;time=Math.max(25,50-lvl*2);hudT()}
function hudT(){hud.textContent='Level '+(lvl+1)+'   ·   '+Math.ceil(time)+'s   ·   Bumps '+bumps+'/3'}
function pts(){const s=Math.sin(h),c=Math.cos(h),out=[];[[-.9,-2],[.9,-2],[-.9,2],[.9,2],[-.9,0],[.9,0],[0,2],[0,-2]].forEach(p=>out.push([x+p[0]*c+p[1]*s,z-p[0]*s+p[1]*c]));return out}
function hit(){for(const p of pts())for(const o of obs)if(p[0]>o.x0&&p[0]<o.x1&&p[1]>o.z0&&p[1]<o.z1)return o;return null}
const btn={};const pad=document.createElement('div');pad.style.cssText='position:fixed;left:0;right:0;bottom:14px;display:flex;justify-content:space-between;padding:0 14px;z-index:2;pointer-events:none';
[['◀','L'],['▶','R'],['','gap'],['REV','B'],['GO','F']].forEach(([t,k])=>{if(k==='gap'){const s=document.createElement('div');s.style.flex='1';pad.appendChild(s);return}const b=document.createElement('button');b.textContent=t;b.style.cssText='pointer-events:auto;width:64px;height:64px;margin:0 4px;border-radius:50%;border:0;background:'+(k==='F'?'#3dff8a':k==='B'?'#ff5a5f':'#ffffffcc')+';color:#141a3a;font:800 18px Nunito,system-ui,sans-serif;box-shadow:0 4px 0 #0006;touch-action:none';
 b.onpointerdown=e=>{e.stopPropagation();btn[k]=1};b.onpointerup=b.onpointerleave=b.onpointercancel=e=>{e.stopPropagation();btn[k]=0};pad.appendChild(b)});document.body.appendChild(pad);
function start(){lvl=0;bumps=0;st='play';build();MIV.start()}
function fail(why){st='over';beep(110,.5,'sawtooth',.1);MIV.over(lvl);show(lvl+' cars parked',why+' · tap to try again');begin(start)}
build();show('Parking Pro','Arrows/WASD or the on-screen pedals. Steer into the green bay and stop straight inside it. Three bumps or running out of time ends the game.');begin(start);
loop(dt=>{
 if(st==='play'){time-=dt;const f=(keys.ArrowUp||keys.KeyW||btn.F?1:0)-(keys.ArrowDown||keys.KeyS||btn.B?1:0),s=(keys.ArrowLeft||keys.KeyA||btn.L?1:0)-(keys.ArrowRight||keys.KeyD||btn.R?1:0);
  steer+=(s*.6-steer)*Math.min(1,dt*6);v+=f*7*dt;v*=1-dt*(f?0.6:2.2);v=Math.max(-3.5,Math.min(6,v));
  const ox=x,oz=z,oh=h;h+=v/2.6*Math.tan(steer)*dt;x+=Math.sin(h)*v*dt;z+=Math.cos(h)*v*dt;
  if(hit()){x=ox;z=oz;h=oh;if(Math.abs(v)>.6){bumps++;shake=.12;beep(140,.15,'square',.1)}v=-v*.3;if(bumps>=3)fail('Too many bumps')}
  const dx=x-spot.x,dz=z-spot.z;let da=Math.abs(Math.atan2(Math.sin(h-spot.h),Math.cos(h-spot.h)));da=Math.min(da,Math.PI-da);
  const inside=Math.abs(dx)<.45&&Math.abs(dz)<.6&&da<.18;spotM.material.color.set(inside?0xffd23f:0x3dff8a);
  if(inside&&Math.abs(v)<.35){hold+=dt;if(hold>.8&&st==='play'){lvl++;beep(784,.15,'triangle');setTimeout(()=>beep(1046,.2,'triangle'),130);MIV.score(lvl);build()}}else hold=0;
  if(time<=0&&st==='play')fail('Out of time');if(st==='play')hudT()}
 me.position.set(x,0,z);me.rotation.y=h;me.userData.wh.forEach((w,i)=>{if(i<2)w.rotation.y=steer});
 if(spot){arrow.position.set(spot.x,2.2+Math.sin(performance.now()/250)*.25,spot.z)}
 C.position.set(x*.6,13,z+8.5);C.lookAt(x*.6,0,z-2.5)});