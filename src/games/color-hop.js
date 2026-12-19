// Color Hop — tap to hop upward through spinning obstacles, passing only through the part that matches your colour. Switchers change it.
S.background=new THREE.Color(0x17142f);
S.add(new THREE.HemisphereLight(0xffffff,0x443377,1));const key=new THREE.DirectionalLight(0xffffff,.6);key.position.set(2,6,10);S.add(key);
const CC=[0xff4f9a,0x3dd6ff,0xffd23f,0x9b6bff];
const ball=new THREE.Mesh(new THREE.SphereGeometry(.22,20,14),new THREE.MeshStandardMaterial({color:CC[0],roughness:.25,emissive:CC[0],emissiveIntensity:.25}));S.add(ball);
let st='menu',by=0,vy=0,bc=0,score=0,obs=[],nextY=4,camY=0,stars=0,passed=0,bestY=0;
function ring(y,r,sp,thick){const g=new THREE.Group();const segs=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(r,thick,8,40,Math.PI/2-.04),new THREE.MeshStandardMaterial({color:CC[i],roughness:.35,emissive:CC[i],emissiveIntensity:.18}));m.rotation.z=i*Math.PI/2+.02;g.add(m);segs.push(m)}g.position.y=y;S.add(g);return{k:'ring',g:g,y:y,r:r,sp:sp,th:thick,a:Math.random()*6.28}}
function bar(y,sp){const g=new THREE.Group();for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(1.2,.24,.3),new THREE.MeshStandardMaterial({color:CC[i%4],roughness:.35,emissive:CC[i%4],emissiveIntensity:.18}));m.position.x=(i-4)*1.2+.6;g.add(m)}g.position.y=y;S.add(g);return{k:'bar',g:g,y:y,sp:sp,off:Math.random()*4.8}}
function cross(y,sp){const g=new THREE.Group();for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(1.7,.24,.3),new THREE.MeshStandardMaterial({color:CC[i],roughness:.35,emissive:CC[i],emissiveIntensity:.18}));m.position.x=.85;const p=new THREE.Group();p.rotation.z=i*Math.PI/2;p.add(m);g.add(p)}g.position.set(-.95,y,0);S.add(g);return{k:'cross',g:g,y:y,sp:sp,a:0}}
function switcher(y){const g=new THREE.Group();for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.25,16,10,i*Math.PI/2,Math.PI/2),new THREE.MeshStandardMaterial({color:CC[i]}));g.add(m)}g.position.y=y;S.add(g);return{k:'sw',g:g,y:y}}
function star(y){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.26,0),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.5}));m.position.y=y;S.add(m);return{k:'star',g:m,y:y}}
function gen(){const lv=Math.min(1,passed/30);const r=Math.random();let o;
 if(passed<3||r<.45)o=ring(nextY+1.6,1.6-lv*.15,(Math.random()<.5?1:-1)*(.7+lv*1.6),.18);else if(r<.72)o=bar(nextY+1.4,(Math.random()<.5?1:-1)*(1.6+lv*2));else o=cross(nextY+1.6,(Math.random()<.5?1:-1)*(1.4+lv*1.5));
 obs.push(o);obs.push(star(o.y));obs.push(switcher(nextY+3.6));nextY+=4.2}
function colorAt(o,x,y){if(o.k==='ring'){const dy=y-o.y,dx=x;const d=Math.hypot(dx,dy);if(Math.abs(d-o.r)>o.th+.22)return-1;let a=Math.atan2(dy,dx)-o.a;a=((a%(Math.PI*2))+Math.PI*2)%(Math.PI*2);return Math.floor(a/(Math.PI/2))%4}
 if(o.k==='bar'){if(Math.abs(y-o.y)>.12+.22)return-1;let u=((x-o.x0)%4.8+4.8)%4.8;return Math.floor(u/1.2)%4}
 if(o.k==='cross'){const dx=x-(-.95),dy=y-o.y;const d=Math.hypot(dx,dy);if(d>1.7+.22)return-1;let a=Math.atan2(dy,dx)-o.a;a=((a%(Math.PI*2))+Math.PI*2)%(Math.PI*2);const sector=Math.round(a/(Math.PI/2))%4;const ang=Math.abs(a-sector*Math.PI/2);if(Math.sin(Math.min(ang,Math.PI*2-ang))*d>.12+.22)return-1;return sector}return-1}
function hudT(){hud.textContent='Score '+score+' · Height '+Math.floor(bestY)+' m · Stars '+stars}
function clearAll(){obs.forEach(o=>S.remove(o.g));obs=[]}
function reset(){clearAll();by=0;vy=0;bc=0;score=0;stars=0;passed=0;bestY=0;nextY=2;camY=0;for(let i=0;i<6;i++)gen();ball.material.color.set(CC[0]);ball.material.emissive.set(CC[0]);hudT()}
function hop(){if(st!=='play'||!ok())return;vy=6.2;beep(600+Math.random()*80,.04,'triangle',.05)}
function die(){st='over';shake=.35;beep(110,.5,'sawtooth',.1);MIV.fx(ball.position,CC,40,6);ball.visible=false;MIV.over(score);setTimeout(()=>{show('Score '+score,'Climbed '+Math.floor(bestY)+' m and passed '+passed+' obstacles. Tap to hop again.');begin(start)},600)}
function start(){reset();ball.visible=true;st='play';MIV.start();hop()}
addEventListener('pointerdown',e=>{if(!(e.target.closest&&e.target.closest('button')))hop()});addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp')hop()});
reset();show('Color Hop','Tap or Space to hop upward. You can only pass through the part of each obstacle that matches your ball\'s colour, so time your hops. The four-colour orbs change your colour, and white stars are worth bonus points.');begin(start);
C.position.set(0,2,11);
loop((dt,t)=>{
 if(st==='play'){vy-=15*dt;const py=by;by+=vy*dt;if(by<camY-5.5)die();bestY=Math.max(bestY,by);
  obs.forEach(o=>{if(o.k==='ring'){o.a+=o.sp*dt;o.g.rotation.z=o.a}if(o.k==='bar'){o.x0=-4.8+((t*o.sp+o.off)%4.8+4.8)%4.8;o.g.position.x=o.x0+4.8-4.8}if(o.k==='cross'){o.a+=o.sp*dt;o.g.rotation.z=o.a}
   if(o.k==='ring'||o.k==='bar'||o.k==='cross'){const c=colorAt(o,0,by);if(c>=0&&c!==bc){die()}if(!o.done&&by>o.y+(o.k==='ring'?o.r:0)+.3){o.done=true;passed++;score++;MIV.score(score);hudT()}}
   if(o.k==='sw'&&!o.got&&Math.abs(by-o.y)<.4){o.got=true;S.remove(o.g);let n;do{n=Math.floor(Math.random()*4)}while(n===bc);bc=n;ball.material.color.set(CC[bc]);ball.material.emissive.set(CC[bc]);MIV.fx(ball.position,[CC[bc],0xffffff],14,3);beep(900,.08,'sine',.07)}
   if(o.k==='star'&&!o.got&&Math.abs(by-o.y)<.4){o.got=true;S.remove(o.g);stars++;score+=3;MIV.score(score);say('+3','#ffffff',400);beep(1300,.08,'sine',.07);hudT()}});
  if(st==='play'){while(nextY<by+20)gen();obs=obs.filter(o=>{if(o.y<camY-10){S.remove(o.g);return false}return true});camY=Math.max(camY,by-1)}}
 obs.forEach(o=>{if(o.k==='sw')o.g.rotation.y+=dt*2;if(o.k==='star')o.g.rotation.y+=dt*3});
 ball.position.set(0,by,0);ball.scale.set(1,1+Math.min(.25,Math.abs(vy)*.02),1);
 C.position.y+=(camY+2-C.position.y)*Math.min(1,dt*6);C.lookAt(0,C.position.y,0);
});
