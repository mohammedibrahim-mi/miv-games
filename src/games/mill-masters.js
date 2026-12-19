S.background=new THREE.Color(0x3a2a1a);lights(1.1);
const brd=new THREE.Mesh(new THREE.BoxGeometry(9,.4,9),mat(0xd9b07a));brd.position.y=-.2;S.add(brd);
const PT=[];[3,2,1].forEach(r=>{[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]].forEach(([a,b])=>PT.push([a*r*1.3,b*r*1.3]))});
const ADJ=[];for(let i=0;i<24;i++)ADJ.push([]);function link(a,b){ADJ[a].push(b);ADJ[b].push(a)}
for(let r=0;r<3;r++)for(let k=0;k<8;k++)link(r*8+k,r*8+(k+1)%8);[1,3,5,7].forEach(k=>{link(k,8+k);link(8+k,16+k)});
const MILLS=[];for(let r=0;r<3;r++)for(let k=0;k<8;k+=2)MILLS.push([r*8+k,r*8+k+1,r*8+(k+2)%8]);[1,3,5,7].forEach(k=>MILLS.push([k,8+k,16+k]));
const lineM=mat(0x5a3a1a);function seg(a,b){const A=PT[a],B2=PT[b];const L=Math.hypot(B2[0]-A[0],B2[1]-A[1]);const m=new THREE.Mesh(new THREE.BoxGeometry(.08,.02,L),lineM);m.position.set((A[0]+B2[0])/2,.01,(A[1]+B2[1])/2);m.rotation.y=Math.atan2(B2[0]-A[0],B2[1]-A[1]);S.add(m)}
for(let a=0;a<24;a++)ADJ[a].forEach(b=>{if(b>a)seg(a,b)});
const spots=PT.map((p,i)=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.05,16),mat(0x5a3a1a));s.position.set(p[0],.02,p[1]);s.userData.i=i;S.add(s);return s});
let B=[],M=[],st='menu',turn=1,phase='place',hand={1:9,'-1':9},sel=-1,removing=false,busy=false,moves=0;
function piece(p,i){const m=new THREE.Mesh(new THREE.CylinderGeometry(.34,.38,.22,22),mat(p===1?0xfaf3e0:0x7a2a2a,{roughness:.3}));m.position.set(PT[i][0],.12,PT[i][1]);S.add(m);M[i]=m}
function onB(p){return B.filter(v=>v===p).length}
function inMill(b,i){return MILLS.some(m=>m.includes(i)&&m.every(k=>b[k]===b[i]&&b[i]!==0))}
function canFly(p){return phase==='move'&&onB(p)===3}
function moveList(b,p){const r=[];if(hand[p]>0){for(let i=0;i<24;i++)if(!b[i])r.push([-1,i]);return r}const fly=onB(p)===3;for(let i=0;i<24;i++)if(b[i]===p){(fly?[...Array(24).keys()]:ADJ[i]).forEach(j=>{if(!b[j])r.push([i,j])})}return r}
function removable(b,p){const opp=[];for(let i=0;i<24;i++)if(b[i]===-p)opp.push(i);const free=opp.filter(i=>!inMill(b,i));return free.length?free:opp}
const ring=new THREE.Mesh(new THREE.TorusGeometry(.45,.05,8,24),new THREE.MeshBasicMaterial({color:0xffd23f}));ring.rotation.x=Math.PI/2;ring.visible=false;S.add(ring);
function hudT(){hud.textContent=(removing?'Mill! Tap a red piece to remove':turn===1?(hand[1]>0?'Place a piece ('+hand[1]+' left)':canFly(1)?'Fly a piece anywhere':'Move a piece'):'Rival is thinking…')+'   ·   You '+(onB(1)+hand[1])+'  vs  '+(onB(-1)+hand[-1])}
function lost(p){return hand[p]===0&&(onB(p)<3||moveList(B,p).length===0)}
function finish(){const win=lost(-1);st='over';MIV.over(win?100+Math.max(0,60-moves):(9-onB(-1)-hand[-1])*8);setTimeout(()=>{show(win?'You win!':'Rival wins','Tap to play again');begin(start)},900)}
function doMove(m,p){if(m[0]<0){hand[p]--;B[m[1]]=p;piece(p,m[1])}else{B[m[1]]=p;B[m[0]]=0;M[m[1]]=M[m[0]];M[m[0]]=null;M[m[1]].position.set(PT[m[1]][0],.12,PT[m[1]][1])}beep(p===1?600:420,.07,'triangle',.06);if(p===1)moves++;return inMill(B,m[1])}
function remove(i){B[i]=0;S.remove(M[i]);M[i]=null;beep(200,.15,'square',.08);shake=.06}
function aiMove(){const ms=moveList(B,-1);let best=null,bv=-1e9;for(const m of ms){const b=B.slice();if(m[0]>=0)b[m[0]]=0;b[m[1]]=-1;let v=Math.random();if(inMill(b,m[1]))v+=100;const b2=B.slice();if(m[0]>=0)b2[m[0]]=0;b2[m[1]]=1;if(inMill(b2,m[1]))v+=60;v+=ADJ[m[1]].length*2;if(m[0]>=0&&inMill(B,m[0]))v-=8;if(v>bv){bv=v;best=m}}return best}
function aiTurn(){turn=-1;hudT();busy=true;setTimeout(()=>{const m=aiMove();if(!m){finish();return}const mill=doMove(m,-1);if(mill){const r=removable(B,-1);let pick=r.find(i=>MILLS.some(ml=>ml.includes(i)&&ml.filter(k=>B[k]===1).length===2))??r[Math.floor(Math.random()*r.length)];say('Rival made a mill','#ff5a5f',900);remove(pick)}busy=false;turn=1;phaseUpd();if(lost(1)){finish();return}hudT()},550)}
function phaseUpd(){if(hand[1]===0&&hand[-1]===0)phase='move'}
tapUp(()=>{if(st!=='play'||turn!==1||busy)return;const h=pick3(spots.concat(M.filter(Boolean)));if(!h)return;let i=h.o.userData.i;if(i===undefined)i=M.indexOf(h.o);if(i<0)return;
 if(removing){if(removable(B,1).includes(i)){remove(i);removing=false;phaseUpd();if(lost(-1)){finish();return}aiTurn()}else say('Pick a red piece not in a mill','#fff',800);hudT();return}
 if(hand[1]>0){if(B[i])return;const mill=doMove([-1,i],1);phaseUpd();if(mill){removing=true;say('Mill!','#ffd23f',800);hudT();return}if(lost(-1)){finish();return}aiTurn();return}
 if(B[i]===1){sel=i;ring.visible=true;ring.position.set(PT[i][0],.25,PT[i][1]);return}
 if(sel>=0&&!B[i]&&(onB(1)===3||ADJ[sel].includes(i))){ring.visible=false;const mill=doMove([sel,i],1);sel=-1;if(mill){removing=true;say('Mill!','#ffd23f',800);hudT();return}if(lost(-1)){finish();return}aiTurn()}});
function start(){M.forEach(m=>m&&S.remove(m));B=new Array(24).fill(0);M=new Array(24).fill(null);hand={1:9,'-1':9};phase='place';turn=1;removing=false;busy=false;sel=-1;moves=0;ring.visible=false;st='play';hudT();MIV.start()}
B=new Array(24).fill(0);show("Mill Masters","Nine men's morris. Place your 9 white pieces, then slide them along the lines. Three in a row (a mill) lets you remove a red piece. With 3 pieces left you can fly anywhere. Leave the rival with 2 pieces or no moves to win.");begin(start);
loop(dt=>{ring.rotation.z+=dt*2;const asp=C.aspect,d=asp<1.2?11.5/asp:9;C.position.set(0,d*.9,d*.55);C.lookAt(0,-.3,.3)});