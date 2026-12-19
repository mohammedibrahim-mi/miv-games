S.background=new THREE.Color(0x1f4a2e);lights(1.1);
const tbl=new THREE.Mesh(new THREE.BoxGeometry(40,.4,22),mat(0x2e6b40));tbl.position.y=-.2;S.add(tbl);
function tex(a,b){const cv=document.createElement('canvas');cv.width=256;cv.height=128;const x=cv.getContext('2d');x.fillStyle='#fbf8ef';x.fillRect(0,0,256,128);x.fillStyle='#141a3a';x.fillRect(126,10,4,108);
 const P={0:[],1:[[.5,.5]],2:[[.25,.25],[.75,.75]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.25,.25],[.75,.25],[.25,.75],[.75,.75]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.25,.2],[.75,.2],[.25,.5],[.75,.5],[.25,.8],[.75,.8]]};
 [[a,0],[b,128]].forEach(([v,ox])=>P[v].forEach(([u,w])=>{x.beginPath();x.arc(ox+14+u*100,14+w*100,10,0,7);x.fill()}));const t=new THREE.CanvasTexture(cv);return t}
function tile(a,b){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(2,.3,1),mat(0xfbf8ef,{roughness:.4}));g.add(body);const top=new THREE.Mesh(new THREE.PlaneGeometry(1.96,.96),new THREE.MeshBasicMaterial({map:tex(a,b)}));top.rotation.x=-Math.PI/2;top.position.y=.16;g.add(top);g.userData={a:a,b:b};S.add(g);return g}
let bone=[],hand=[],ai=[],line=[],EL=-1,ER=-1,lx=0,rx=0,st='menu',turn=0,passes=0,pending=null,busy=false,endMk=[];
function hudT(){hud.textContent=(turn===0?'Your turn':'Rival is thinking…')+'   ·   Boneyard '+bone.length+'   ·   Rival holds '+ai.length}
function fits(t){if(EL<0)return['EL'];const r=[];if(t.a===EL||t.b===EL)r.push('EL');if(t.a===ER||t.b===ER)r.push('ER');return r}
function place(t,side,who){const g=tile(t.a,t.b);const dbl=t.a===t.b;let a=t.a,b=t.b;
 if(EL<0){EL=t.a;ER=t.b;lx=dbl?-.5:-1;rx=dbl?.5:1;g.position.set(0,0,0);if(dbl)g.rotation.y=Math.PI/2}
 else if(side==='EL'){if(b!==EL){[a,b]=[b,a]}const w=dbl?1:2;g.position.set(lx-w/2,0,0);lx-=w;EL=a;if(dbl)g.rotation.y=Math.PI/2;else{g.rotation.y=a===t.a?0:Math.PI}}
 else{if(a!==ER){[a,b]=[b,a]}const w=dbl?1:2;g.position.set(rx+w/2,0,0);rx+=w;ER=b;if(dbl)g.rotation.y=Math.PI/2;else{g.rotation.y=a===t.a?0:Math.PI}}
 line.push(g);beep(who?420:620,.08,'triangle',.07);passes=0}
function layoutHand(){hand.forEach((h,i)=>{h.g.position.set((i-(hand.length-1)/2)*2.3,0,6.5);h.g.rotation.y=0;const f=fits(h.t).length;h.g.children[0].material.color.set(turn===0&&f?0xfff7c8:0xd8d4c8)})}
function deal(){[...line,...hand.map(h=>h.g),...endMk].forEach(g=>S.remove(g));line=[];hand=[];endMk=[];bone=[];for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)bone.push({a:a,b:b});bone.sort(()=>Math.random()-.5);
 for(let i=0;i<7;i++){const t=bone.pop();hand.push({t:t,g:tile(t.a,t.b)})}ai=bone.splice(0,7);EL=ER=-1;lx=rx=0;passes=0;pending=null}
function pips(arr){return arr.reduce((s,t)=>s+t.a+t.b,0)}
function finish(win,blocked){st='over';const myP=pips(hand.map(h=>h.t)),aiP=pips(ai);const won=win===0||(blocked&&myP<aiP);const sc=won?50+aiP:Math.max(0,30-myP);MIV.over(sc);setTimeout(()=>{show(won?'You win!':blocked&&myP===aiP?'Blocked: draw':'Rival wins',(blocked?'Game blocked · ':'')+'your pips '+myP+', rival '+aiP+' · tap to deal again');begin(start)},900)}
function aiTurn(){turn=1;hudT();layoutHand();busy=true;setTimeout(()=>{let opts=ai.filter(t=>fits(t).length);while(!opts.length&&bone.length){ai.push(bone.pop());opts=ai.filter(t=>fits(t).length)}
  if(opts.length){opts.sort((x,y)=>(y.a+y.b)-(x.a+x.b));const t=opts[0];ai.splice(ai.indexOf(t),1);place(t,fits(t)[0],1);if(!ai.length){busy=false;return finish(1)}}else{passes++;say('Rival passes','#fff',800);if(passes>=2){busy=false;return finish(-1,true)}}
  turn=0;busy=false;hudT();layoutHand();fitCam()},700)}
function playMine(i,side){const h=hand[i];place(h.t,side,0);S.remove(h.g);hand.splice(i,1);pending=null;endMk.forEach(m=>S.remove(m));endMk=[];if(!hand.length)return finish(0);fitCam();aiTurn()}
const bar=btnBar([['Draw / Pass',()=>{if(turn!==0||busy||st!=='play')return;if(hand.some(h=>fits(h.t).length)){say('You have a playable tile','#fff',800);return}if(bone.length){const t=bone.pop();hand.push({t:t,g:tile(t.a,t.b)});layoutHand();hudT();beep(500,.05,'triangle',.05)}else{passes++;say('You pass','#fff',700);if(passes>=2)return finish(-1,true);aiTurn()}}]]);
tapUp(()=>{if(st!=='play'||turn!==0||busy)return;if(pending!==null){const h=pick3(endMk);if(h){playMine(pending,h.o.userData.side);return}}const hh=pick3(hand.map(h=>h.g));if(!hh)return;const i=hand.findIndex(h=>h.g===hh.o);const f=fits(hand[i].t);if(!f.length){say('That tile does not match either end','#ff5a5f',800);return}
 if(f.length===1)return playMine(i,f[0]);pending=i;endMk.forEach(m=>S.remove(m));endMk=['EL','ER'].map(sd=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.45,16,12),new THREE.MeshBasicMaterial({color:0xffd23f}));m.position.set(sd==='EL'?lx-.8:rx+.8,.4,0);m.userData.side=sd;S.add(m);return m});say('Tap a yellow end','#ffd23f',800)});
function fitCam(){const w=Math.max(16,rx-lx+6);const cx=(lx+rx)/2;C.userData.t=new THREE.Vector3(cx*.6,w*.75+2,w*.45+5);C.userData.l=new THREE.Vector3(cx*.5,0,2.4)}
function start(){deal();turn=0;st='play';layoutHand();fitCam();hudT();MIV.start()}
deal();layoutHand();fitCam();show('Dominoes Duel','Match a tile from your hand to either open end of the line. Doubles sit crossways. No match? Draw from the boneyard. Empty your hand first to win the rival\'s pips as points.');begin(start);
C.position.set(0,14,13);loop(dt=>{if(C.userData.t){C.position.lerp(C.userData.t,Math.min(1,dt*3));C.lookAt(C.userData.l)}endMk.forEach(m=>m.scale.setScalar(1+Math.sin(performance.now()/150)*.15))});