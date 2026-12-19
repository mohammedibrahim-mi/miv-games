S.background=new THREE.Color(0x173a3a);lights(1.1);
const tbl=new THREE.Mesh(new THREE.BoxGeometry(14,.5,7),mat(0x6b4226));tbl.position.y=-.5;S.add(tbl);
const river=new THREE.Mesh(new THREE.BoxGeometry(12,.2,.5),mat(0x4a90d9,{roughness:.1}));river.position.y=-.15;S.add(river);
const PX=i=>i<6?(-3.75+i*1.5):(3.75-(i-7)*1.5),PZ=i=>i<6?1.3:-1.3;
const pitMeshes=[];for(let i=0;i<14;i++){if(i===6||i===13)continue;const p=new THREE.Mesh(new THREE.CylinderGeometry(.62,.55,.3,24),mat(0x8a5a32));p.position.set(PX(i),-.1,PZ(i));p.userData.i=i;S.add(p);pitMeshes.push(p)}
[6,13].forEach(i=>{const s=new THREE.Mesh(new THREE.BoxGeometry(1.3,.3,3.6),mat(i===6?0x2f5bff:0xff5a5f));s.position.set(i===6?5.9:-5.9,-.12,0);S.add(s)});
const cnt=[];for(let i=0;i<14;i++){const l=labelMesh('4',.9,.6,null,'#ffffff','bold 120px Nunito,system-ui,sans-serif');l.rotation.x=-Math.PI/2;l.position.set(i===6?5.9:i===13?-5.9:PX(i),.25,i===6||i===13?2.2:PZ(i)+(i<6?1:-1));S.add(l);cnt.push(l)}
const SC=[0x35e0ff,0x3dd68c,0xffd23f,0xff9f43,0xb46cff,0xff6fd8];let seeds=[];
let Bd=[],st='menu',turn=0,busy=false;
function stoneAt(i,k){if(i===6||i===13){return new THREE.Vector3((i===6?5.9:-5.9)+((k%3)-1)*.35,.08+Math.floor(k/12)*.18,-1.4+(Math.floor(k/3)%4)*.9)}const a=k*2.4,r=.12+.1*Math.sqrt(k);return new THREE.Vector3(PX(i)+Math.cos(a)*r,.08+Math.floor(k/8)*.14,PZ(i)+Math.sin(a)*r)}
const SEEDG=new THREE.SphereGeometry(.12,10,8),SEEDM=SC.map(c=>mat(c,{roughness:.2}));
function render(){seeds.forEach(s=>S.remove(s));seeds=[];for(let i=0;i<14;i++){for(let k=0;k<Bd[i];k++){const m=new THREE.Mesh(SEEDG,SEEDM[(i*3+k)%6]);m.position.copy(stoneAt(i,k));S.add(m);seeds.push(m)}cnt[i].userData.set(String(Bd[i]))}}
function moves(b,p){const r=[];for(let i=0;i<6;i++){const k=p===0?i:i+7;if(b[k])r.push(k)}return r}
function play(b,k,p){b=b.slice();let n=b[k];b[k]=0;let i=k;while(n){i=(i+1)%14;if(i===(p===0?13:6))continue;b[i]++;n--}let again=i===(p===0?6:13);
 const own=p===0?i<6:i>6&&i<13;if(own&&b[i]===1){const o=12-i;if(b[o]){b[p===0?6:13]+=b[o]+1;b[o]=0;b[i]=0}}
 if(moves(b,0).length===0||moves(b,1).length===0){for(let j=0;j<6;j++){b[6]+=b[j];b[j]=0;b[13]+=b[j+7];b[j+7]=0}again=false}return{b:b,again:again,last:i}}
function done(b){return moves(b,0).length===0&&moves(b,1).length===0}
function ev(b){return b[13]-b[6]}
function mm(b,d,p,a,be){if(d===0||done(b))return ev(b);const ms=moves(b,p);let best=p===1?-1e9:1e9;for(const k of ms){const r=play(b,k,p);const v=mm(r.b,d-1,r.again?p:1-p,a,be);if(p===1){best=Math.max(best,v);a=Math.max(a,v)}else{best=Math.min(best,v);be=Math.min(be,v)}if(a>=be)break}return best}
function ai(){let bk=-1,bv=-1e9;for(const k of moves(Bd,1)){const r=play(Bd,k,1);const v=mm(r.b,6,r.again?1:0,-1e9,1e9)+Math.random()*.5;if(v>bv){bv=v;bk=k}}return bk}
function animSow(k,p,cb){const r=play(Bd,k,p);let n=Bd[k],i=k;const tmp=Bd.slice();tmp[k]=0;Bd=tmp;render();const iv=setInterval(()=>{if(paused)return;if(!n){clearInterval(iv);Bd=r.b;render();cb(r);return}i=(i+1)%14;if(i===(p===0?13:6))return;Bd[i]++;n--;render();beep(500+i*30,.04,'triangle',.05)},140)}
function hudT(){hud.textContent=(turn===0?'Your turn':'River is thinking…')+'   ·   You '+Bd[6]+'  vs  '+Bd[13]}
function after(r,p){if(r.last===(p===0?6:13)&&r.again)say(p===0?'Extra turn!':'Opponent goes again','#ffd23f',800);if(done(Bd)){st='over';const win=Bd[6]>Bd[13];MIV.over(Bd[6]+(win?50:0));setTimeout(()=>{show(win?'You win!':Bd[6]===Bd[13]?'Draw':'River wins',Bd[6]+' to '+Bd[13]+' · tap to play again');begin(start)},800);return}
 turn=r.again?p:1-p;busy=false;hudT();if(turn===1){busy=true;setTimeout(()=>{animSow(ai(),1,rr=>after(rr,1))},500)}}
tapUp(()=>{if(st!=='play'||turn!==0||busy)return;const h=pick3(pitMeshes);if(!h)return;const k=h.o.userData.i;if(k>5||!Bd[k]){say('Pick one of your pits (bottom row)','#fff',800);return}busy=true;animSow(k,0,r=>after(r,0))});
function start(){Bd=[4,4,4,4,4,4,0,4,4,4,4,4,4,0];render();turn=0;busy=false;st='play';hudT();MIV.start()}
Bd=[4,4,4,4,4,4,0,4,4,4,4,4,4,0];render();show('Mancala River','Your pits are the bottom row, your store is the blue one on the right. Tap a pit to sow its seeds anticlockwise, one per pit. End in your store for an extra turn; end in an empty pit of yours to capture the seeds opposite.');begin(start);
loop(()=>{const asp=C.aspect,d=asp<1.3?13/asp:9.5;C.position.set(0,d*.95,d*.6);C.lookAt(0,-.4,.4)});