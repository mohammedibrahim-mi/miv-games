/* ===== CK: shared cricket kit (stadium, cricketers, ball, stumps, scoreboard, camera) =====
   World convention: striker's stumps at z=0, bowler's stumps at z=-CK.PL, pitch runs along -z.
   A cricketer's local forward is +z; use p.face(angle) or p.lookAt(x,z) to turn them. */
const CK=(function(){
 const MOBQ=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)||(MIV._meta&&MIV._meta.q==='low');
 const PL=20.12,V3=THREE.Vector3,TAU=Math.PI*2;
 const ck={PL:PL,low:MOBQ,list:[],stumpsL:[],balls:[]};
 const lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>v<a?a:v>b?b:v;ck.lerp=lerp;ck.clamp=clamp;
 function sm(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.62,metalness:0},o||{}))}
 function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
 function speckle(x,w,h,n,cols,a){for(let i=0;i<n;i++){x.globalAlpha=Math.random()*(a||.18);x.fillStyle=cols[i%cols.length];const s=1+Math.random()*2.5;x.fillRect(Math.random()*w,Math.random()*h,s,s)}x.globalAlpha=1}
 const noShadow=m=>{m.userData.mivS=1;return m};

 /* ---------------- stadium ---------------- */
 ck.stadium=function(o){o=o||{};const R=o.R||38,cz=o.cz!=null?o.cz:-PL/2,night=!!o.night,g=new THREE.Group();S.add(g);ck.R=R;ck.cz=cz;ck.night=night;
  const sky=o.sky!=null?o.sky:(night?0x0f1a36:0x9fcbea);S.background=new THREE.Color(sky);S.fog=new THREE.Fog(sky,R*2.4,R*5.5);
  S.add(new THREE.HemisphereLight(night?0xc4d4ff:0xeef6ff,night?0x22301c:0x6f7d4c,night?.8:.82));
  const sun=new THREE.DirectionalLight(night?0xeef3ff:0xfff0d6,night?.95:1.15);sun.position.set(-16,32,14);S.add(sun);ck.sun=sun;
  /* outfield: mowing stripes, the square and the 30-yard circle painted into one texture */
  const FR=R+7,TS=MOBQ?768:1536;
  const gt=canvasTex(TS,TS,(x,w,h)=>{const s=w/(FR*2),cx=w/2,cy=h/2;const a=o.grass||'#4f9a3e',b=o.grass2||'#5aa847';
   const nb=Math.round(FR*2/3.4);for(let i=0;i<nb;i++){x.fillStyle=i%2?a:b;x.fillRect(i*w/nb,0,w/nb+1,h)}
   x.fillStyle='rgba(255,255,230,.06)';x.fillRect(cx-7*s,cy-15*s,14*s,30*s);
   speckle(x,w,h,MOBQ?9000:26000,['#2f6b28','#78c25e','#3f8a33'],.22);
   x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=Math.max(2,.12*s);x.setLineDash([.9*s,.9*s]);x.beginPath();x.arc(cx,cy,R*.6*s,0,TAU);x.stroke();x.setLineDash([]);
   const gr=x.createRadialGradient(cx,cy,R*s,cx,cy,FR*s);gr.addColorStop(0,'rgba(20,45,20,.0)');gr.addColorStop(.06,'rgba(20,45,20,.28)');gr.addColorStop(1,'rgba(20,45,20,.45)');x.fillStyle=gr;x.beginPath();x.arc(cx,cy,FR*s,0,TAU);x.fill()});
  const field=new THREE.Mesh(new THREE.CircleGeometry(FR,96),sm(0xffffff,{map:gt,roughness:.95}));field.rotation.x=-Math.PI/2;field.position.set(0,0,cz);g.add(field);
  /* apron outside the field so the stands never float */
  const apron=new THREE.Mesh(new THREE.RingGeometry(FR-.2,R+40,96,1),sm(night?0x2a3140:0x5d6673,{roughness:.9}));apron.rotation.x=-Math.PI/2;apron.position.set(0,-.02,cz);g.add(apron);
  /* pitch with creases, wear and footmarks */
  const PW=3.05,PLEN=PL+2.6;
  const pt=canvasTex(256,MOBQ?1024:2048,(x,w,h)=>{const s=h/PLEN,u=w/PW;x.fillStyle=o.pitch||'#d2b47a';x.fillRect(0,0,w,h);
   const ed=x.createLinearGradient(0,0,w,0);ed.addColorStop(0,'rgba(90,140,60,.55)');ed.addColorStop(.14,'rgba(90,140,60,0)');ed.addColorStop(.86,'rgba(90,140,60,0)');ed.addColorStop(1,'rgba(90,140,60,.55)');x.fillStyle=ed;x.fillRect(0,0,w,h);
   speckle(x,w,h,MOBQ?6000:16000,['#9c7a4a','#efd9a6','#b8935e'],.3);
   const wear=(zc,r,a)=>{const gr=x.createRadialGradient(w/2,zc,0,w/2,zc,r);gr.addColorStop(0,'rgba(120,88,48,'+a+')');gr.addColorStop(1,'rgba(120,88,48,0)');x.fillStyle=gr;x.fillRect(0,zc-r,w,r*2)};
   const zEnd=1.3*s,zEnd2=h-1.3*s;wear(zEnd+.4*s,1.4*s,.45);wear(zEnd2-.4*s,1.4*s,.45);wear(zEnd+5.5*s,2.6*s,.2);wear(zEnd2-5.5*s,2.6*s,.2);
   x.fillStyle='rgba(255,255,255,.93)';const L=(x0,y0,ww,hh)=>x.fillRect(x0,y0,ww,hh);const lw=Math.max(2,.05*s);
   [[zEnd,1],[zEnd2,-1]].forEach(([z,d])=>{L(0,z+d*1.22*s-lw/2,w,lw);L(w/2-1.32*u,z-lw/2,2.64*u,lw);[-1.32,1.32].forEach(q=>{const xx=w/2+q*u-lw/2;L(xx,Math.min(z-d*.6*s,z+d*1.22*s),lw,1.82*s)})})});
  const pitch=new THREE.Mesh(new THREE.PlaneGeometry(PW,PLEN),sm(0xffffff,{map:pt,roughness:.95}));pitch.rotation.x=-Math.PI/2;pitch.position.set(0,.012,-PL/2);g.add(pitch);ck.pitch=pitch;
  /* boundary rope and boards */
  const rope=new THREE.Mesh(new THREE.TorusGeometry(R,.09,8,160),sm(o.rope||0xfafafa,{roughness:.4}));rope.rotation.x=Math.PI/2;rope.position.set(0,.09,cz);g.add(rope);
  const bt=canvasTex(1024,64,(x,w,h)=>{const C=['#ff8a5c','#1d2433','#c6ff5c','#1d2433','#8aa4ff','#1d2433'];for(let i=0;i<12;i++){x.fillStyle=C[i%C.length];x.fillRect(i*w/12,0,w/12,h);x.fillStyle=i%2?'#ffffff':'#0c0d12';x.font='700 34px Geist,system-ui,sans-serif';x.textAlign='center';x.fillText(['MIV','PLAY','MIV','SIX','MIV','FOUR'][i%6],(i+.5)*w/12,h*.68)}});bt.wrapS=THREE.RepeatWrapping;bt.repeat.set(-6,1);
  const boards=new THREE.Mesh(new THREE.CylinderGeometry(R+2.2,R+2.2,.8,128,1,true),new THREE.MeshStandardMaterial({map:bt,side:THREE.BackSide,roughness:.5,emissive:0xffffff,emissiveMap:bt,emissiveIntensity:night?.55:.15}));boards.position.set(0,.4,cz);g.add(noShadow(boards));
  /* tiered stands with an instanced crowd */
  const tiers=o.tiers||3,stM=sm(night?0x2a3245:0x5d6880,{side:THREE.BackSide,roughness:.85});let r0=R+3.4,y0=.6;const crowdSlots=[];
  for(let i=0;i<tiers;i++){const r1=r0+5.2,h=3.4;const t=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,h,96,1,true),i%2?stM:sm(night?0x232a3b:0x505a70,{side:THREE.BackSide,roughness:.85}));t.position.set(0,y0+h/2,cz);g.add(noShadow(t));crowdSlots.push([r0,r1,y0,h]);
   const lip=new THREE.Mesh(new THREE.TorusGeometry(r0,.12,6,128),sm(0xdfe5ee));lip.rotation.x=Math.PI/2;lip.position.set(0,y0,cz);g.add(noShadow(lip));r0=r1+.6;y0+=h+.9}
  const CN=o.crowd!=null?o.crowd:(MOBQ?1200:3200),cg=new THREE.CylinderGeometry(.2,.24,.68,6,1),cm=new THREE.MeshStandardMaterial({roughness:.8});
  const crowd=new THREE.InstancedMesh(cg,cm,CN);noShadow(crowd);crowd.frustumCulled=false;const dm=new THREE.Object3D(),col=new THREE.Color(),seats=[];
  const pal=night?[0xff8a5c,0xc6ff5c,0x8aa4ff,0xffffff,0xffd166,0x5eead4,0xff6b9a,0x9aa6bd]:[0xff8a5c,0x2b6cff,0xf4f4f4,0xffd166,0x3ddc84,0xe84855,0x1d2433,0x8aa4ff,0xc6ff5c];
  for(let i=0;i<CN;i++){let a;do{a=Math.random()*TAU}while(Math.abs(Math.sin(a))>.988);const ti=Math.floor(Math.random()*tiers),[ra,rb,yy,hh]=crowdSlots[ti];const f=.12+Math.random()*.8,r=ra+(rb-ra)*f;
   const p=new V3(Math.cos(a)*r,yy+hh*f+.36,cz+Math.sin(a)*r);seats.push({p:p,ph:Math.random()*TAU,a:a});dm.position.copy(p);dm.rotation.y=-a-Math.PI/2;dm.updateMatrix();crowd.setMatrixAt(i,dm.matrix);crowd.setColorAt(i,col.set(pal[(Math.random()*pal.length)|0]))}
  g.add(crowd);ck.crowd={m:crowd,seats:seats,t:0,lvl:0};
  /* sight screens behind both ends */
  [cz-(R+2.6),cz+(R+2.6)].forEach(z=>{const s=new THREE.Mesh(new THREE.BoxGeometry(11,6,.5),sm(night?0x111111:0xf4f6f8,{roughness:.7}));s.position.set(0,3.2,z);g.add(noShadow(s))});
  /* floodlight towers */
  const tM=sm(0x5b6272,{metalness:.4,roughness:.5}),lampM=new THREE.MeshStandardMaterial({color:0xffffff,emissive:night?0xfff4d6:0x9a9a9a,emissiveIntensity:night?1.4:.4});
  [.62,2.52,3.76,5.66].forEach(a=>{const r=r0+4,x=Math.cos(a)*r,z=cz+Math.sin(a)*r,hh=y0+16;const m=new THREE.Mesh(new THREE.CylinderGeometry(.35,.7,hh,10),tM);m.position.set(x,hh/2,z);g.add(noShadow(m));
   const head=new THREE.Group();head.position.set(x,hh+1.4,z);head.lookAt(0,0,cz);for(let i=0;i<3;i++)for(let j=0;j<4;j++){const l=new THREE.Mesh(new THREE.BoxGeometry(1.1,.9,.3),lampM);l.position.set((j-1.5)*1.2,(i-1)*1,0);head.add(noShadow(l))}g.add(head)});
  /* big screen */
  const sa=o.screenA!=null?o.screenA:-2.2,sr=r0+1.5;const scv=document.createElement('canvas');scv.width=512;scv.height=256;const stx=new THREE.CanvasTexture(scv);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(12,6),new THREE.MeshBasicMaterial({map:stx}));scr.position.set(Math.cos(sa)*sr,y0+5,cz+Math.sin(sa)*sr);scr.lookAt(0,4,cz);g.add(noShadow(scr));
  const frame=new THREE.Mesh(new THREE.BoxGeometry(12.6,6.6,.4),sm(0x1a1d26));frame.position.copy(scr.position);frame.quaternion.copy(scr.quaternion);frame.translateZ(-.25);g.add(noShadow(frame));
  ck.screen=function(l1,l2,l3,accent){const x=scv.getContext('2d');x.fillStyle='#0c0d12';x.fillRect(0,0,512,256);x.fillStyle=accent||'#ff8a5c';x.fillRect(0,0,512,10);x.textAlign='center';x.fillStyle='#ffffff';x.font='800 92px Geist,system-ui,sans-serif';x.fillText(l1||'',256,128);x.font='600 34px Geist Mono,monospace';x.fillStyle='#c9d0dc';x.fillText(l2||'',256,182);x.fillStyle=accent||'#ff8a5c';x.font='700 30px Geist Mono,monospace';x.fillText(l3||'',256,228);stx.needsUpdate=true};ck.screen('MIV','CRICKET','');
  ck.stage=g;return g};

 /* ---------------- stumps ---------------- */
 ck.stumps=function(z,o){o=o||{};const g=new THREE.Group(),m=sm(o.col||0xf1dfb0,{roughness:.45}),parts=[];
  [-.115,0,.115].forEach(x=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.019,.017,.71,12),m);s.position.set(x,.355,0);g.add(s);parts.push({m:s,x:x,y:.355,kind:'s'})});
  [-.057,.057].forEach(x=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.11,8),m);b.rotation.z=Math.PI/2;b.position.set(x,.72,0);g.add(b);parts.push({m:b,x:x,y:.72,kind:'b'})});
  g.position.set(o.x||0,0,z);S.add(g);const st={g:g,parts:parts,down:false,t:0};
  st.knock=function(dir,pow){if(st.down)return;st.down=true;pow=pow||1;parts.forEach((p,i)=>{p.v=new V3((Math.random()-.5)*1.4+(dir?dir.x:0)*.6,p.kind==='b'?2.4+Math.random()*2:0,(dir?dir.z:-1)*(p.kind==='b'?1.6:.0)+(Math.random()-.5));p.v.multiplyScalar(pow);p.av=new V3((Math.random()-.5)*14,(Math.random()-.5)*8,(Math.random()-.5)*14);if(p.kind==='s'){p.tip=(Math.abs(p.x-(dir?dir.x*.1:0))<.08?1:.55)*pow;p.ta=0}})};
  st.reset=function(){st.down=false;parts.forEach(p=>{p.v=null;p.m.position.set(p.x,p.y,0);p.m.rotation.set(0,0,p.kind==='b'?Math.PI/2:0)})};
  st.tick=function(dt){if(!st.down)return;parts.forEach(p=>{if(!p.v)return;if(p.kind==='b'){p.v.y-=9.8*dt;p.m.position.addScaledVector(p.v,dt);p.m.rotation.x+=p.av.x*dt;p.m.rotation.y+=p.av.y*dt;if(p.m.position.y<.012){p.m.position.y=.012;p.v.multiplyScalar(.35);p.v.y=Math.abs(p.v.y)*.3;p.av.multiplyScalar(.5)}}
   else{p.ta=Math.min(p.ta+dt*4*p.tip,p.tip*1.15);p.m.rotation.x=-p.ta*(p.v.z<0?-1:1)*.9;p.m.rotation.z=p.v.x*p.ta*.3;p.m.position.y=p.y*Math.cos(p.ta*.9)}})};
  st.led=function(on){m.emissive.set(on?0xff3b2f:0);m.emissiveIntensity=on?1.2:0};
  ck.stumpsL.push(st);return st};

 /* ---------------- cricketers ---------------- */
 const A=.29,B=.27;/* upper arm and forearm lengths */
 function limb(r1,r2,len,mt){const g=new THREE.Group();const geo=new THREE.CylinderGeometry(r1,r2,len,12);geo.translate(0,-len/2,0);const m=new THREE.Mesh(geo,mt);g.add(m);const j=new THREE.Mesh(new THREE.SphereGeometry(r1*1.02,12,10),mt);g.add(j);return g}
 const BASE={hy:0,lean:.05,tw:0,tl:0,hd:0,hp:0,lLf:0,lRf:0,lLa:.06,lRa:.06,kL:.05,kR:.05,aLf:0,aRf:0,aLa:.12,aRa:.12,eL:.15,eR:.15,rx:0,rz:0,ox:0,oz:0};
 ck.POSES={
  idle:{},
  stance:{lean:.32,hy:-.06,kL:.28,kR:.3,lLf:.18,lRf:.16,lLa:.2,lRa:.06,hd:1.15,hp:-.1,tw:.12,bat:[.04,-.3,.24, 0,0,-.22]},
  ready:{lean:.38,hy:-.08,kL:.32,kR:.36,lLf:.22,lRf:.2,lLa:.2,hd:1.2,hp:-.12,tw:.14,bat:[-.02,-.18,.2, 0,0,-.9]},
  backlift:{lean:.3,hy:-.05,kL:.25,kR:.32,lLf:.15,lRf:.16,lLa:.2,hd:1.2,hp:-.1,tw:-.32,bat:[-.12,.16,.12, 0,.2,-2.45]},
  drive:{lean:.5,hy:-.16,kL:.75,kR:.2,lLf:.65,lRf:-.15,lLa:.62,lRa:.0,ox:.38,hd:1.05,hp:-.32,tw:.2,bat:[.16,-.28,.3, 0,0,.3]},
  driveF:{lean:.3,hy:-.12,kL:.55,kR:.2,lLf:.5,lRf:-.2,lLa:.6,ox:.38,hd:.7,hp:-.05,tw:.75,bat:[.2,.28,.06, 0,-.3,3.1]},
  defend:{lean:.55,hy:-.14,kL:.7,kR:.2,lLf:.6,lRf:-.12,lLa:.58,ox:.34,hd:1.15,hp:-.35,tw:.18,bat:[.2,-.12,.3, 0,0,-.35]},
  backD:{lean:.3,hy:-.04,kL:.2,kR:.25,lLf:.1,lRf:.1,lLa:.2,ox:-.16,hd:1.2,hp:-.2,tw:.1,bat:[.08,-.02,.26, 0,0,-.2]},
  pull:{lean:.15,hy:-.08,kL:.3,kR:.35,lLf:.1,lRf:.12,lLa:.3,ox:-.12,hd:1.2,hp:.05,tw:.2,bat:[.05,.1,.36, -1.57,.25,0]},
  pullF:{lean:.1,hy:-.06,kL:.25,kR:.32,lLa:.35,ox:-.1,hd:.4,hp:0,tw:-.95,bat:[-.18,.25,.15, -1.4,-2.2,0]},
  cut:{lean:.42,hy:-.1,kL:.3,kR:.45,lLf:.12,lRf:.25,lRa:.3,oz:.25,hd:1.0,hp:-.25,tw:-.15,bat:[.0,-.05,.42, -1.3,-.55,0]},
  cutF:{lean:.42,hy:-.1,kL:.3,kR:.45,lRf:.25,lRa:.3,oz:.25,hd:.5,hp:-.2,tw:-.55,bat:[-.12,.05,.3, -1.1,-1.6,0]},
  sweep:{lean:.7,hy:-.42,kL:1.1,kR:1.6,lLf:.9,lRf:-.1,lLa:.6,ox:.3,hd:1.1,hp:-.4,tw:.25,bat:[.08,-.08,.4, -1.4,.4,0]},
  sweepF:{lean:.65,hy:-.42,kL:1.1,kR:1.6,lLf:.9,lRf:-.1,lLa:.6,ox:.3,hd:.6,hp:-.3,tw:-.6,bat:[-.1,.05,.3, -1.3,-1.8,0]},
  loft:{lean:.35,hy:-.12,kL:.55,kR:.2,lLf:.5,lRf:-.2,lLa:.6,ox:.38,hd:.8,hp:.15,tw:.55,bat:[.15,.4,.05, 0,-.4,3.4]},
  leave:{lean:.25,hy:-.06,kL:.3,kR:.25,lLf:.3,lLa:.45,ox:.2,hd:1.1,hp:-.15,tw:-.1,bat:[-.08,.42,.05, 0,.1,-2.9]},
  keep:{lean:.6,hy:-.5,kL:1.7,kR:1.7,lLf:1.1,lRf:1.1,lLa:.45,lRa:.45,hd:0,hp:-.2,hands:[[.08,-.52,.42],[-.08,-.52,.42]]},
  crouch:{lean:.55,hy:-.22,kL:.8,kR:.8,lLf:.6,lRf:.6,lLa:.35,lRa:.35,hp:-.2,hands:[[.14,-.42,.32],[-.14,-.42,.32]]},
  catch:{lean:.2,hy:-.05,kL:.25,kR:.25,lLf:.2,lRf:.2,lLa:.2,lRa:.2,hp:.1,hands:[[.1,.25,.45],[-.1,.25,.45]]},
  bowlLoad:{lean:-.25,hy:.12,lLf:1.1,kL:1.2,lRf:-.15,kR:.3,tw:-.9,tl:-.1,aLf:2.6,aLa:.2,eL:.1,aRf:-.6,aRa:.15,eR:.1,hd:.9,hp:.05},
  bowlRel:{lean:.25,hy:.02,lLf:.35,kL:.15,lRf:-.55,kR:.5,tw:.2,tl:.25,aLf:-.4,aLa:.35,eL:.4,aRf:3.1,aRa:-.05,eR:0,hd:0},
  bowlFol:{lean:.75,hy:-.16,lLf:.6,kL:.45,lRf:-.35,kR:.7,tw:.75,tl:.1,aLf:-.6,aLa:.3,eL:.6,aRf:5.7,aRa:-.25,eR:.3,hd:-.2,hp:-.2},
  throwLoad:{lean:-.1,tw:-1.1,lLf:.4,kL:.3,lRf:-.2,aLf:1.4,aLa:.1,aRf:-1.9,aRa:.5,eR:1.4,hd:1.1},
  throwRel:{lean:.45,tw:.6,lLf:.5,kL:.4,lRf:-.5,kR:.6,aLf:-.4,aLa:.3,aRf:1.4,aRa:.1,eR:.2,hd:.1,hp:-.1},
  celebrate:{lean:-.1,hy:.05,aLf:2.9,aRf:2.9,aLa:.35,aRa:.35,eL:.2,eR:.2,hp:.25},
  appeal:{lean:-.15,hy:.04,aLf:2.6,aRf:2.2,aLa:.5,aRa:.6,eL:.3,eR:.6,hp:.3,lLf:.3,kL:.4},
  dejected:{lean:.35,hp:-.5,aLf:.1,aRf:.1,aLa:.05,aRa:.05,eL:.25,eR:.25},
  hands:{lean:.2,hy:-.04,kL:.3,kR:.3,lLf:.2,lRf:.2,hp:-.1,hands:[[.2,-.32,.22],[-.2,-.32,.22]]},
  out:{aRf:3.05,aRa:-.05,eR:0,hp:.05},
  sigFour:{aRf:1.5,aRa:-.1,eR:0,aLf:.05},sigSix:{aLf:3.0,aRf:3.0,aLa:.25,aRa:.25,eL:0,eR:0},sigWide:{aLa:1.5,aRa:1.5,aLf:0,aRf:0,eL:0,eR:0},sigNo:{aLa:1.45,aLf:.1,eL:0}
 };
 const EU=new THREE.Euler(),QA=new THREE.Quaternion(),M4=new THREE.Matrix4(),vx=new V3(),vy=new V3(),vz=new V3(),tmp=new V3(),tmp2=new V3();
 function aimArm(arm,sh,tgt,side){/* two-bone IK in torso space, elbow kept down and out */
  tmp.copy(tgt).sub(sh);let d=tmp.length();const dm=A+B-.005;d=clamp(d,.12,dm);tmp.normalize();
  vy.copy(tmp).negate();vz.set(side*.5,-.6,-.35).normalize();vx.crossVectors(vz,vy).normalize();if(vx.lengthSq()<.01)vx.set(1,0,0);vz.crossVectors(vx,vy).normalize();
  M4.makeBasis(vx,vy,vz);arm.quaternion.setFromRotationMatrix(M4);
  const off=Math.acos(clamp((A*A+d*d-B*B)/(2*A*d),-1,1)),el=Math.PI-Math.acos(clamp((A*A+B*B-d*d)/(2*A*B),-1,1));
  QA.setFromAxisAngle(vx.set(1,0,0),off);arm.quaternion.multiply(QA);arm.userData.el.rotation.set(-el,0,0)}
 ck.player=function(o){o=o||{};const kit=o.kit!=null?o.kit:0xf3f4f6,trim=o.trim!=null?o.trim:0x1e3a8a,skin=o.skin!=null?o.skin:[0xc98b5e,0x8d5a3b,0xe0ac80,0x6b4428,0xb5784f][(Math.random()*5)|0];
  const shirt=sm(kit,{roughness:.7}),pants=sm(o.pants!=null?o.pants:kit,{roughness:.72}),skinM=sm(skin,{roughness:.55}),trimM=sm(trim,{roughness:.5}),white=sm(0xf7f7f5,{roughness:.55}),shoeM=sm(o.shoe!=null?o.shoe:0xf2f2f2,{roughness:.5});
  const root=new THREE.Group(),body=new THREE.Group(),hips=new THREE.Group();root.add(body);body.add(hips);hips.position.y=.96;
  const pelvis=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),pants);pelvis.scale.set(1.05,.7,.8);hips.add(pelvis);
  const torso=new THREE.Group();hips.add(torso);
  const chestG=new THREE.LatheGeometry([[0,0],[.15,0],[.165,.12],[.19,.3],[.205,.42],[.17,.5],[.07,.54],[0,.55]].map(p=>new THREE.Vector2(p[0],p[1])),20);const chest=new THREE.Mesh(chestG,shirt);chest.scale.set(1.08,1,.74);torso.add(chest);
  const collar=new THREE.Mesh(new THREE.TorusGeometry(.068,.018,8,18),trimM);collar.rotation.x=Math.PI/2;collar.position.y=.54;torso.add(collar);
  const stripe=new THREE.Mesh(new THREE.CylinderGeometry(.208,.2,.05,20,1,true),trimM);stripe.scale.set(1.08,1,.74);stripe.position.y=.4;torso.add(stripe);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.055,.062,.1,10),skinM);neck.position.y=.58;torso.add(neck);
  const head=new THREE.Group();head.position.y=.68;torso.add(head);const skull=new THREE.Mesh(new THREE.SphereGeometry(.112,20,16),skinM);skull.scale.set(.92,1.04,1);head.add(skull);
  const em=new THREE.MeshBasicMaterial({color:0x1a1410});[-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),em);e.position.set(s*.038,.015,.098);head.add(e)});
  const nose=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),skinM);nose.position.set(0,-.01,.11);head.add(nose);
  if(o.helmet){const hm=sm(o.helmetCol!=null?o.helmetCol:0x14213d,{roughness:.35,metalness:.1});const shell=new THREE.Mesh(new THREE.SphereGeometry(.132,20,14,0,TAU,0,Math.PI*.56),hm);shell.position.y=.02;head.add(shell);
   const peak=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.012,20,1,false,-1.1,2.2),hm);peak.position.set(0,.03,.03);head.add(peak);
   const gm=sm(0x9aa3b2,{metalness:.7,roughness:.3});for(let i=0;i<3;i++){const bar=new THREE.Mesh(new THREE.TorusGeometry(.12,.006,6,16,Math.PI*.7),gm);bar.rotation.set(Math.PI/2,0,Math.PI*.15);bar.position.set(0,-.02-i*.035,.0);head.add(bar)}
   const fl=new THREE.Mesh(new THREE.BoxGeometry(.02,.1,.006),gm);fl.position.set(0,-.06,.13);head.add(fl)}
  else if(o.hat){const hm=sm(o.hatCol||0xf4efe2,{roughness:.8});const top=new THREE.Mesh(new THREE.CylinderGeometry(.1,.12,.1,16),hm);top.position.y=.1;head.add(top);const brim=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.012,24),hm);brim.position.y=.06;head.add(brim)}
  else if(o.cap!==false){const cm=sm(o.capCol!=null?o.capCol:trim,{roughness:.6});const cap=new THREE.Mesh(new THREE.SphereGeometry(.118,18,10,0,TAU,0,Math.PI*.48),cm);cap.position.y=.02;head.add(cap);const bill=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.012,16,1,false,-1.2,2.4),cm);bill.scale.z=1.5;bill.position.set(0,.03,.06);head.add(bill)}
  else{const hair=new THREE.Mesh(new THREE.SphereGeometry(.116,18,10,0,TAU,0,Math.PI*.5),sm(0x1d1510,{roughness:.9}));hair.position.y=.015;hair.rotation.x=-.2;head.add(hair)}
  if(o.coat){const coat=new THREE.Mesh(new THREE.LatheGeometry([[0,-.42],[.2,-.42],[.2,-.1],[.19,.2],[.2,.42],[.15,.5],[0,.52]].map(p=>new THREE.Vector2(p[0],p[1])),20),sm(0xf6f6f2,{roughness:.8}));coat.scale.set(1.12,1,.8);torso.add(coat)}
  const arms=[],legs=[];
  [1,-1].forEach(s=>{const sh=new THREE.Group();sh.position.set(s*.205,.47,0);torso.add(sh);const up=limb(.058,.05,A,shirt);sh.add(up);
   const el=new THREE.Group();el.position.y=-A;up.add(el);const fo=limb(.046,.04,B,skinM);el.add(fo);
   const hand=new THREE.Group();hand.position.y=-B;el.add(hand);
   if(o.gloves||o.keeper){const gl=new THREE.Mesh(new THREE.BoxGeometry(o.keeper?.13:.085,o.keeper?.15:.11,o.keeper?.08:.075),o.keeper?sm(o.gloveCol||0xf2f2ee):white);gl.position.y=-.04;hand.add(gl)}
   else{const hm=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),skinM);hm.scale.set(.85,1.1,.7);hm.position.y=-.035;hand.add(hm)}
   sh.userData.el=el;arms.push({sh:sh,up:up,el:el,hand:hand,s:s});
   const hp=new THREE.Group();hp.position.set(s*.095,-.02,0);hips.add(hp);const th=limb(.085,.066,.44,pants);hp.add(th);const kn=new THREE.Group();kn.position.y=-.44;th.add(kn);
   const sn=limb(.063,.048,.44,pants);kn.add(sn);const shoe=new THREE.Mesh(new THREE.BoxGeometry(.1,.075,.25),shoeM);shoe.position.set(0,-.465,.05);sn.add(shoe);
   if(o.pads||o.keeper){const pad=new THREE.Mesh(new THREE.BoxGeometry(.15,.56,.1),white);pad.position.set(0,-.24,.06);sn.add(pad);const kr=new THREE.Mesh(new THREE.BoxGeometry(.15,.16,.1),white);kr.position.set(0,.06,.07);sn.add(kr)}
   legs.push({hp:hp,kn:kn,s:s})});
  let bat=null;if(o.bat){bat=new THREE.Group();const hand=new THREE.Mesh(new THREE.CylinderGeometry(.017,.017,.3,10),sm(o.gripCol||0x111827,{roughness:.9}));hand.position.y=-.01;bat.add(hand);
   const blade=new THREE.Mesh(new THREE.BoxGeometry(.108,.56,.045),sm(0xe8cf99,{roughness:.55}));blade.position.y=-.44;bat.add(blade);const spine=new THREE.Mesh(new THREE.BoxGeometry(.05,.48,.03),sm(0xdcc08a));spine.position.set(0,-.42,-.03);bat.add(spine);
   const st=new THREE.Mesh(new THREE.BoxGeometry(.11,.12,.047),sm(o.batSticker||0xff8a5c));st.position.y=-.3;st.position.z=.001;bat.add(st);torso.add(bat)}
  root.position.set(o.x||0,0,o.z||0);S.add(root);
  const p={g:root,root:root,body:body,hips:hips,torso:torso,head:head,arms:arms,legs:legs,bat:bat,o:o,cur:Object.assign({},BASE),tgt:Object.assign({},BASE),k:10,run:0,ph:Math.random()*6,batCur:[0,-.3,.2,0,0,0],batTgt:null,handsTgt:null,handsCur:null,fk:{},alive:true,dive:0,diveS:1};
  p.pose=function(name,k){const P=typeof name==='string'?ck.POSES[name]||{}:name;p.tgt=Object.assign({},BASE,P);p.k=k||10;p.batTgt=P.bat?P.bat.slice():(p.bat?p.batTgt:null);p.handsTgt=P.hands?P.hands.map(h=>h.slice()):null;p.poseName=typeof name==='string'?name:'custom';return p};
  p.snap=function(){Object.assign(p.cur,p.tgt);if(p.batTgt)p.batCur=p.batTgt.slice();if(p.handsTgt)p.handsCur=p.handsTgt.map(h=>h.slice());return p};
  p.face=function(a){root.rotation.y=a;return p};p.lookAt=function(x,z){root.rotation.y=Math.atan2(x-root.position.x,z-root.position.z);return p};
  p.handsTo=function(local){p.handsTgt=[[local[0]+.09,local[1],local[2]],[local[0]-.09,local[1],local[2]]];p.handsK=true};
  p.worldHand=function(i,out){return arms[i||0].hand.getWorldPosition(out||new V3())};
  p.batTip=function(out){out=out||new V3();if(!bat)return root.getWorldPosition(out);return out.set(0,-.62,0).applyMatrix4(bat.matrixWorld)};
  p.pose(o.pose||(o.bat?'stance':o.keeper?'keep':'idle')).snap();
  p.tick=function(dt){if(o.auto&&dt>0){const q=root.position;if(p._lp){const dx=q.x-p._lp.x,dz=q.z-p._lp.z,v=Math.hypot(dx,dz)/dt/root.scale.x;p.run+=(Math.min(1.3,v/4.5)-p.run)*Math.min(1,dt*8);if(o.autoFace&&v>.4)root.rotation.y=Math.atan2(dx,dz)}else p._lp=new V3();p._lp.copy(q)}const c=p.cur,t=p.tgt,k=Math.min(1,dt*p.k);for(const key in t)c[key]+=(t[key]-c[key])*k;
   if(p.batTgt&&bat){for(let i=0;i<6;i++)p.batCur[i]+=(p.batTgt[i]-p.batCur[i])*k}
   if(p.handsTgt){if(!p.handsCur)p.handsCur=p.handsTgt.map(h=>h.slice());for(let j=0;j<2;j++)for(let i=0;i<3;i++)p.handsCur[j][i]+=(p.handsTgt[j][i]-p.handsCur[j][i])*k}else p.handsCur=null;
   p.ph+=dt*(4+p.run*7);const r=clamp(p.run,0,1.4),sw=Math.sin(p.ph)*r,bob=Math.abs(Math.cos(p.ph))*r;
   body.position.y=c.hy+bob*.05;body.position.x=c.ox;body.position.z=c.oz;hips.rotation.y=c.tw*.35;
   torso.rotation.set(c.lean+r*.18,c.tw*.65,c.tl,'YXZ');head.rotation.set(c.hp,c.hd-c.tw*.65,0,'YXZ');
   legs.forEach((L,i)=>{const s=L.s,f=(s>0?c.lLf:c.lRf)+sw*.75*s,a=(s>0?c.lLa:c.lRa),kb=(s>0?c.kL:c.kR)+Math.max(0,-sw*s)*1.1*r+r*.15;L.hp.rotation.set(-f,0,s*a);L.kn.rotation.x=kb});
   body.rotation.set(c.rx,0,c.rz+p.dive*p.diveS*1.3);if(p.dive)body.position.y+=-p.dive*.55;
   if(bat){const b=p.batCur;bat.position.set(b[0],b[1]+.47,b[2]);bat.rotation.set(b[3],b[4],b[5],'YXZ');bat.updateMatrix()}
   arms.forEach((ar,i)=>{const s=ar.s;
    if(bat){tmp2.set(0,i===0?.07:-.06,0).applyQuaternion(bat.quaternion).add(bat.position);aimArm(ar.sh,ar.sh.position,tmp2,s);return}
    if(p.handsCur){tmp2.fromArray(p.handsCur[i]);tmp2.y+=.47;aimArm(ar.sh,ar.sh.position,tmp2,s);return}
    const f=(s>0?c.aLf:c.aRf)-sw*.65*s,a=(s>0?c.aLa:c.aRa),e=(s>0?c.eL:c.eR)+r*.6;EU.set(-f,0,s*a,'ZXY');ar.sh.quaternion.setFromEuler(EU);ar.el.rotation.set(-e,0,0)})};
  ck.list.push(p);return p};
 ck.umpire=function(x,z){const u=ck.player({kit:0xf4f4ef,pants:0x1b1f2a,trim:0x1b1f2a,hat:true,coat:true,shoe:0x15171c,x:x,z:z,cap:false});u.pose('hands');u.signal=function(n,ms){u.pose(n,8);clearTimeout(u._t);u._t=setTimeout(()=>u.pose('hands',5),ms||1600)};return u};

 /* ---------------- ball, trail and shadow ---------------- */
 const shTex=canvasTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
 ck.ball=function(o){o=o||{};const r=o.r||.072,g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),sm(o.col!=null?o.col:0xc8102e,{roughness:.28,metalness:.05,emissive:o.col!=null?o.col:0xc8102e,emissiveIntensity:.18}));g.add(m);
  const seam=new THREE.Mesh(new THREE.TorusGeometry(r*1.005,r*.07,6,24),sm(0xfff6e0,{roughness:.4}));g.add(seam);S.add(g);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;S.add(noShadow(sh));
  const TN=o.trail===false?0:14,tr=[],hist=[];const tm=new THREE.MeshBasicMaterial({color:o.trailCol||0xffffff,transparent:true,opacity:.35,depthWrite:false});
  for(let i=0;i<TN;i++){const t=new THREE.Mesh(new THREE.SphereGeometry(r*.9,10,8),tm.clone());t.visible=false;S.add(noShadow(t));tr.push(t)}
  const b={g:g,m:m,r:r,v:new V3(),spin:new V3(),live:false,trail:true,sh:sh,pos:g.position,ground:0};
  b.set=function(x,y,z){g.position.set(x,y,z);hist.length=0;return b};
  b.show=function(v){g.visible=v;sh.visible=v;if(!v)tr.forEach(t=>t.visible=false);return b};
  b.tick=function(dt){sh.position.set(g.position.x,b.ground+.015,g.position.z);const hgt=Math.max(0,g.position.y-b.ground);const s=r*4.2*(1+hgt*.25);sh.scale.set(s,s,s);sh.material.opacity=clamp(1-hgt*.08,.25,1);
   if(b.live){m.rotation.x+=dt*b.v.length()*2;seam.rotation.copy(m.rotation)}
   if(TN){if(b.trail&&g.visible&&b.live){hist.unshift(g.position.clone());if(hist.length>TN)hist.pop()}else if(hist.length)hist.pop();
    for(let i=0;i<TN;i++){const t=tr[i];if(i<hist.length&&i>0){t.visible=true;t.position.copy(hist[i]);const f=1-i/TN;t.scale.setScalar(f);t.material.opacity=.3*f}else t.visible=false}}};
  /* integrate: gravity, light drag, bounce off the ground; returns 'bounce' on a landing */
  b.fly=function(dt,o2){o2=o2||{};let ev=null;const n=3;for(let i=0;i<n;i++){const h=dt/n;b.v.y-=(o2.g||9.8)*h;b.v.multiplyScalar(1-(o2.drag||.02)*h);g.position.addScaledVector(b.v,h);
    if(g.position.y<b.ground+r){g.position.y=b.ground+r;if(b.v.y<-1.2){b.v.y=-b.v.y*(o2.e||.42);b.v.x*=(o2.f||.86);b.v.z*=(o2.f||.86);ev=ev||'bounce'}else{b.v.y=0;const fr=Math.max(0,1-(o2.roll||1.1)*h);b.v.x*=fr;b.v.z*=fr}}}return ev};
  ck.balls.push(b);return b};

 /* ---------------- deliveries: swing before the bounce, seam/spin after it ---------------- */
 /* o: {rx,ry,rz release; bx,bz bounce spot; speed m/s; swing lateral accel; turn lateral m/s after bounce; e bounce} */
 ck.delivery=function(o){const g=9.8,r=.07,rx=o.rx!=null?o.rx:.45,ry=o.ry||2.15,rz=o.rz!=null?o.rz:-PL+1.25,vz=o.speed||30,sw=o.swing||0,e=o.e||.55;
  const full=o.bz>-.25;const bz=full?.6:o.bz,tb=(bz-rz)/vz;const vx=((o.bx||0)-rx-.5*sw*tb*tb)/tb,vy=(r-ry+.5*g*tb*tb)/tb;
  const vyIn=vy-g*tb,vz2=vz*(o.slow||.9),vx2=vx+sw*tb*.6+(o.turn||0),vy2=-vyIn*e;
  const d={o:o,tb:full?99:tb,speed:vz,full:full,bx:o.bx||0,bz:o.bz,
   pos(t,out){out=out||new V3();if(t<=tb||full){out.set(rx+vx*t+.5*sw*t*t,ry+vy*t-.5*g*t*t,rz+vz*t);if(full&&out.y<r)out.y=r;return out}
    const u=t-tb;let y=r+vy2*u-.5*g*u*u;if(y<r)y=r;return out.set((o.bx||0)+vx2*u,y,bz+vz2*u)},
   tAt(z){return full||z<=bz?(z-rz)/vz:tb+(z-bz)/vz2}};
  const ta=d.tAt(0),pa=d.pos(ta);d.tArrive=ta;d.at=pa;d.hits=Math.abs(pa.x)<.14&&pa.y<.76;
  /* where the batter would have expected it to go judging only by the flight before the bounce */
  d.readX=full?pa.x:(o.bx||0)+(vx+sw*tb)*(ta-tb);d.dev=pa.x-d.readX;d.height=pa.y;
  d.lengthName=full?'full toss':bz>-2.2?'yorker':bz>-4.5?'full':bz>-7.2?'good length':bz>-9.5?'short of a length':'short';
  d.lineName=pa.x>.55?'wide outside off':pa.x>.2?'outside off':pa.x>-.2?'on the stumps':pa.x>-.55?'on the pads':'down leg';
  return d};

 /* ---------------- fielding: where the hit ball goes and who gets to it ---------------- */
 /* polar spot around the striker: a=0 straight down the ground, 90 square on the off side (+x), 180 the keeper, 270 square leg */
 ck.spot=function(a,d){const r=a*Math.PI/180;let x=Math.sin(r)*d,z=-Math.cos(r)*d;const R=(ck.R||38)-2.5,cz=ck.cz!=null?ck.cz:-PL/2,dz=z-cz,L=Math.hypot(x,dz);if(L>R){x*=R/L;z=cz+dz*R/L}return[x,z]};
 const FIELDS={
  attack:[[160,9],[150,9.5],[125,11],[95,17],[55,21],[20,23],[340,23],[290,19],[210,26]],
  balanced:[[155,9.5],[100,18],[62,22],[22,24],[338,24],[292,21],[255,19],[210,30],[140,30]],
  defensive:[[100,32],[62,40],[22,44],[338,44],[300,40],[262,34],[210,34],[140,34],[180,12]],
  death:[[95,30],[65,40],[20,45],[340,45],[305,40],[265,30],[200,32],[150,32],[45,20]],
  spin:[[165,3],[110,12],[70,20],[25,24],[335,24],[295,18],[250,14],[200,26],[300,40]],
  slips:[[162,9],[154,9.6],[146,10.4],[125,11],[90,16],[30,22],[330,22],[270,17],[205,24]]};
 ck.FIELDS=FIELDS;ck.fieldSpots=n=>(FIELDS[n]||FIELDS.balanced).map(q=>ck.spot(q[0],q[1]));
 /* simulate a struck ball against the fielders; returns the outcome and a sampled path for playback */
 ck.simHit=function(p0,v0,fielders,o){o=o||{};const R=ck.R||38,cz=ck.cz!=null?ck.cz:-PL/2,dt=1/60,p=p0.clone(),v=v0.clone(),path=[p.clone()];let bounced=false,res=null,t=0;
  const react=o.react||.32,spd=o.run||6.6;
  for(let i=0;i<600&&!res;i++){t+=dt;v.y-=9.8*dt;v.multiplyScalar(1-.03*dt);p.addScaledVector(v,dt);
   if(p.y<.07){p.y=.07;if(v.y<-1.5){v.y=-v.y*.38;v.x*=.72;v.z*=.72;bounced=true}else{v.y=0;bounced=true;const f=Math.max(0,1-1.0*dt);v.x*=f;v.z*=f}}
   path.push(p.clone());
   if(Math.hypot(p.x,p.z-cz)>R){res={type:bounced?'four':'six',runs:bounced?4:6,t:t,p:p.clone()};break}
   if(Math.hypot(v.x,v.z)<.6&&p.y<.1){res={type:'stop',t:t,p:p.clone()};}
   for(let k=0;k<fielders.length&&!res;k++){const f=fielders[k];if(f.skip)continue;const d=Math.hypot(p.x-f.x,p.z-f.z),reach=(f.reach||1.1)+(t>react?Math.max(0,t-react)*(f.speed||spd):0);
    if(d<=reach){if(!bounced&&p.y>.15&&p.y<2.6&&t>.25){const margin=reach-d,diff=clamp(1-margin/1.2,0,1);res={type:'catch',fi:k,t:t,p:p.clone(),diff:diff,dive:d>(f.reach||1.1)+Math.max(0,t-react)*(f.speed||spd)*.82}}
     else if(p.y<1.1&&(bounced||p.y<.6)){res={type:'field',fi:k,t:t,p:p.clone()}}}}}
  if(!res)res={type:'stop',t:t,p:p.clone()};
  if(res.type==='stop'){let bi=-1,bd=1e9;fielders.forEach((f,k)=>{if(f.skip)return;const d=Math.hypot(res.p.x-f.x,res.p.z-f.z);if(d<bd){bd=d;bi=k}});res.fi=bi;res.t=Math.max(res.t,react+bd/spd);res.type='field'}
  if(res.type==='field'){const f=fielders[res.fi],thr=Math.hypot(res.p.x,res.p.z+(o.endZ||0))/24+.55;const total=res.t+thr;res.runs=Math.max(0,Math.min(3,Math.floor((total-.7)/(o.runT||3.1))));res.close=((total-.7)/(o.runT||3.1))%1}
  res.path=path;res.dt=dt;return res};

 /* ---------------- bat on ball: shared by batting games and the computer batter ----------------
    err = swing timing error in seconds (+ late), aim degrees (0 straight, + off side), loft bool, win timing window */
 ck.strike=function(del,o){const short=!del.full&&del.bz<-7.2,zc=short?-.35:-.95,tb=del.tAt(zc);
  const natural=del.at.x>.25?55:del.at.x<-.2?-55:0,against=Math.min(1,Math.abs(o.aim-natural)/120),hard=(del.height>1.35?.25:0)+(Math.abs(del.at.x)>.85?.2:0)+Math.min(.3,Math.abs(del.dev)*.35);
  const win=(o.win||.135)*(1-.35*against)*(1-hard),err=o.err,q=Math.max(0,1-Math.abs(err)/win);
  if(Math.abs(err)>win*1.45)return{miss:true,q:0,tb:tb};
  const bp=del.pos(tb,new V3()),p0=new V3(bp.x,Math.max(.25,bp.y),bp.z);let ang,spd,elev,kind;
  if(q<.18){kind=err>0?'outside edge':'top edge';ang=err>0?140+Math.random()*25:o.aim+(Math.random()-.5)*40;spd=err>0?20+Math.random()*6:15+Math.random()*5;elev=err>0?.05+Math.random()*.12:.7+Math.random()*.25}
  else{kind=q>.82?'middled':q>.55?'well timed':'mistimed';ang=o.aim+err*260;spd=(o.loft?22:17)+q*(o.loft?15:16)+(del.speed-28)*.2;elev=o.loft?.42+q*.18:.05+Math.random()*.1+(q<.4?.25:0)}
  if(o.defend){kind='defended';spd=3+Math.random()*4;elev=.05;ang=o.aim+(Math.random()-.5)*50;if(q<.18){kind='edge';ang=150+Math.random()*15;spd=16;elev=.08}}
  const a=ang*Math.PI/180,v=new V3(Math.sin(a)*Math.cos(elev),Math.sin(elev),-Math.cos(a)*Math.cos(elev)).multiplyScalar(spd);return{p0:p0,v:v,q:q,kind:kind,tb:tb,ang:ang}};
 /* computer batter: reads the flight before the bounce, gets better at balls it has seen lately */
 ck.aiBat=function(del,o){o=o||{};const skill=o.skill||.6,seen=o.seen||0,short=!del.full&&del.bz<-7.2;
  const misread=Math.abs(del.dev)*(1.6-skill)*(1-seen*.5),bad=(del.full&&del.height<1.2)||del.bz<-10.5||Math.abs(del.at.x)>.75||del.at.x<-.4;
  const onStumps=Math.abs(del.readX)<.2;let shot='attack';
  if(!bad&&!onStumps&&del.at.x>.3&&Math.random()<.5+skill*.3)shot='leave';else if(!bad&&Math.random()>(.22+(o.aggro||0)*.55)*(del.lengthName==='good length'||del.lengthName==='yorker'?1:1.6))shot='defend';
  if(o.aggro)shot=shot==='leave'&&Math.random()<o.aggro*.6?'attack':shot;
  const sd=(bad?.035:.085)*(1.5-skill)+misread*.09+(del.speed>36?.025:0)+(del.lengthName==='yorker'?.035:0);
  let err=(Math.random()+Math.random()+Math.random()-1.5)*sd*1.4+(Math.random()<.5?1:-1)*misread*.05;
  const aim=short?(del.at.x>.15?75:-70):del.at.x>.25?40+Math.random()*35:del.at.x<-.15?-40-Math.random()*40:(Math.random()-.5)*50;
  const loft=shot==='attack'&&(bad||o.aggro>.5)&&Math.random()<.35+(o.aggro||0)*.4;
  return{shot:shot,err:err,aim:aim,loft:loft,misread:misread}};

 /* ---------------- camera rig ---------------- */
 const cam={p:new V3(0,2.6,6),l:new V3(0,1,-10),tp:new V3(0,2.6,6),tl:new V3(0,1,-10),k:4,on:false,fov:null};
 cam.to=function(p,l,k,fov){cam.tp.set(p[0],p[1],p[2]);cam.tl.set(l[0],l[1],l[2]);cam.k=k||4;if(fov)cam.fov=fov;if(!cam.on){cam.on=true;cam.p.copy(cam.tp);cam.l.copy(cam.tl)}return cam};
 cam.cut=function(p,l,fov){cam.to(p,l,4,fov);cam.p.copy(cam.tp);cam.l.copy(cam.tl);if(fov){cam.cf=fov;C.fov=fov;C.updateProjectionMatrix()}return cam};
 cam.follow=function(v,off,look,k){cam.tp.copy(v).add(tmp.set(off[0],off[1],off[2]));cam.tl.copy(v).add(tmp.set(look[0],look[1],look[2]));cam.k=k||4;cam.on=true};
 ck.cam=cam;

 /* ---------------- crowd, sound ---------------- */
 ck.cheer=function(l,ms){const c=ck.crowd;if(!c)return;c.lvl=Math.max(c.lvl,l||1);c.until=performance.now()+(ms||2200);ck.roar(.06+.06*(l||1),(ms||2200)/1000)};
 ck.roar=function(v,d){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate*Math.min(d||1.5,3),buf=AC.createBuffer(1,n,AC.sampleRate),ch=buf.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.96+(Math.random()*2-1)*.04;ch[i]=l*6*Math.min(1,i/(AC.sampleRate*.25))*Math.min(1,(n-i)/(AC.sampleRate*.6))}
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='bandpass';f.frequency.value=900;f.Q.value=.6;g.gain.value=v||.1;s.buffer=buf;s.connect(f);f.connect(g);g.connect(AC.destination);s.start()}catch(e){}};
 ck.knock=function(q){q=q==null?1:q;beep(1400+q*500,.05,'triangle',.11);beep(320+q*180,.09,'sine',.14);setTimeout(()=>beep(2400,.03,'square',.02),8)};
 ck.thud=function(){beep(140,.12,'sine',.12);beep(90,.08,'triangle',.06)};

 /* ---------------- DOM scoreboard, call banner, commentary ---------------- */
 let css=null,sbEl=null,callEl=null,comEl=null;
 function ensureCss(){if(css)return;css=document.createElement('style');css.textContent=
  '#cksb{position:fixed;z-index:4;left:50%;top:10px;transform:translateX(-50%);display:flex;align-items:stretch;gap:0;background:#0c0d12e8;border:1px solid #ffffff1c;border-radius:8px;font:600 13px Geist,system-ui,sans-serif;color:#e8ebf2;overflow:hidden;pointer-events:none;box-shadow:0 6px 24px #0007;max-width:calc(100vw - 20px)}'+
  '#cksb .t{background:#ff8a5c;color:#0c0d12;padding:7px 10px;font:800 12px Geist,system-ui;letter-spacing:.06em;display:flex;align-items:center}#cksb .s{padding:5px 12px;display:flex;flex-direction:column;justify-content:center;border-right:1px solid #ffffff14;white-space:nowrap}'+
  '#cksb b{font:700 19px Geist Mono,ui-monospace,monospace;color:#fff;line-height:1.05}#cksb small{font:600 10px Geist,system-ui;color:#8d96a8;letter-spacing:.08em;text-transform:uppercase}#cksb .o{display:flex;gap:4px;align-items:center;padding:0 10px}'+
  '#cksb .o i{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font:700 10px Geist Mono,monospace;font-style:normal;background:#ffffff12;color:#c9d0dc}#cksb .o i.f{background:#2b6cff;color:#fff}#cksb .o i.x{background:#a855f7;color:#fff}#cksb .o i.w{background:#ef4444;color:#fff}#cksb .o i.r{background:#ffffff2a;color:#fff}#cksb .o i.e{background:transparent;border:1px dashed #ffffff26}'+
  '#ckcall{position:fixed;z-index:5;left:50%;top:26%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;opacity:0}#ckcall b{display:block;font:900 clamp(44px,11vw,104px)/0.9 Geist,system-ui,sans-serif;letter-spacing:-.03em;color:#fff;text-shadow:0 6px 30px #0009}#ckcall span{display:inline-block;margin-top:10px;padding:5px 12px;border-radius:6px;background:#0c0d12d9;font:600 14px Geist,system-ui;color:#e8ebf2}'+
  '#ckcall.on{animation:ckc 1.7s cubic-bezier(.2,.9,.2,1) forwards}@keyframes ckc{0%{opacity:0;transform:translate(-50%,-30%) scale(.7)}12%{opacity:1;transform:translate(-50%,-50%) scale(1.04)}20%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-56%) scale(1)}}'+
  '#ckcom{position:fixed;z-index:4;left:50%;bottom:16px;transform:translateX(-50%);padding:7px 14px;border-radius:8px;background:#0c0d12d0;border:1px solid #ffffff14;font:500 13px Geist,system-ui,sans-serif;color:#dfe4ee;pointer-events:none;max-width:min(560px,calc(100vw - 24px));text-align:center;transition:opacity .3s}'+
  '@media (max-width:560px){#cksb{top:6px;font-size:11px}#cksb b{font-size:15px}#cksb .s{padding:4px 8px}#cksb .t{padding:6px 7px;font-size:10px}#cksb .o i{width:16px;height:16px;font-size:9px}#cksb .o{padding:0 6px;gap:3px}#ckcom{bottom:auto;top:58px;font-size:12px}}';document.head.appendChild(css)}
 /* sb({team:'IND',runs,wk,balls,of,target,ball:[...this over]}) */
 ck.sb=function(d){ensureCss();if(!sbEl){sbEl=document.createElement('div');sbEl.id='cksb';document.body.appendChild(sbEl);const h=document.getElementById('hud2');if(h)h.style.visibility='hidden'}
  const ov=d.balls!=null?Math.floor(d.balls/6)+'.'+(d.balls%6):'';let h='<div class="t">'+(d.team||'MIV')+'</div><div class="s"><b>'+(d.runs!=null?d.runs:0)+(d.wk!=null?'/'+d.wk:'')+'</b><small>'+(d.label||'Score')+'</small></div>';
  if(d.balls!=null)h+='<div class="s"><b>'+ov+(d.of?'<span style="color:#8d96a8;font-size:.7em"> /'+d.of+'</span>':'')+'</b><small>Overs</small></div>';
  if(d.target!=null){const need=Math.max(0,d.target-(d.runs||0)),left=d.of?d.of*6-(d.balls||0):null;h+='<div class="s"><b>'+need+(left!=null?'<span style="color:#8d96a8;font-size:.7em"> off '+left+'</span>':'')+'</b><small>Need</small></div>'}
  if(d.extra)d.extra.forEach(e=>{h+='<div class="s"><b>'+e[1]+'</b><small>'+e[0]+'</small></div>'});
  if(d.over){h+='<div class="o">';for(let i=0;i<Math.max(6,d.over.length);i++){const v=d.over[i];if(v==null){h+='<i class="e"></i>';continue}const c=v==='W'?'w':v==4?'f':v==6?'x':v==0||v==='•'?'':'r';h+='<i class="'+c+'">'+(v===0?'•':v)+'</i>'}h+='</div>'}
  sbEl.innerHTML=h};
 ck.call=function(big,small,col){ensureCss();if(!callEl){callEl=document.createElement('div');callEl.id='ckcall';document.body.appendChild(callEl)}callEl.innerHTML='<b style="color:'+(col||'#fff')+'">'+big+'</b>'+(small?'<span>'+small+'</span>':'');callEl.classList.remove('on');void callEl.offsetWidth;callEl.classList.add('on')};
 ck.com=function(t,ms){ensureCss();if(!comEl){comEl=document.createElement('div');comEl.id='ckcom';document.body.appendChild(comEl)}comEl.textContent=t;comEl.style.opacity=t?1:0;clearTimeout(comEl._t);if(ms)comEl._t=setTimeout(()=>comEl.style.opacity=0,ms)};
 ck.hideHud=function(){const h=document.getElementById('hud2');if(h)h.style.visibility='hidden'};

 /* ---------------- per-frame tick (runs before every render) ---------------- */
 let lastT=performance.now();const prevPre=MIV._pre;
 MIV._pre=function(){const now=performance.now(),dt=Math.min(.05,(now-lastT)/1000);lastT=now;
  if(!paused&&dt>0){for(const p of ck.list)if(p.alive)p.tick(dt);for(const s of ck.stumpsL)s.tick(dt);for(const b of ck.balls)b.tick(dt);
   const c=ck.crowd;if(c){c.t+=dt;const on=c.until&&now<c.until;if(on||c.lvl>0){if(!on)c.lvl=Math.max(0,c.lvl-dt*1.5);const step=MOBQ?2:1,dm=new THREE.Object3D();for(let i=(c.t*60|0)%step;i<c.seats.length;i+=step){const s=c.seats[i];dm.position.copy(s.p);dm.position.y+=Math.max(0,Math.sin(c.t*11+s.ph))*.22*c.lvl;dm.rotation.y=-s.a-Math.PI/2;dm.scale.y=1+.15*c.lvl*Math.max(0,Math.sin(c.t*9+s.ph));dm.updateMatrix();c.m.setMatrixAt(i,dm.matrix)}c.m.instanceMatrix.needsUpdate=true}}
   if(cam.on){const k=1-Math.exp(-cam.k*dt);cam.p.lerp(cam.tp,k);cam.l.lerp(cam.tl,k);C.position.copy(cam.p).add(SH);C.lookAt(cam.l);if(cam.fov){if(cam.cf==null)cam.cf=C.fov;cam.cf+=(cam.fov-cam.cf)*k;if(Math.abs(C.fov-cam.cf)>.01){C.fov=cam.cf;C.updateProjectionMatrix()}}}}
  if(prevPre)prevPre()};
 return ck})();

/* ===== CK.bowlGame: you bowl, the computer bats. Shared by Fast Bowler (pace) and Spin Wizard (spin). ===== */
CK.bowlGame=function(cfg){const spin=cfg.mode==='spin',PL=CK.PL,V=THREE.Vector3;
 CK.stadium({night:!spin&&cfg.night!==false,sky:spin?0xa9d4ef:null,pitch:spin?'#d9bf86':null,screenA:2.3});
 const HOME=0xd62839,TRIM=0xffd23f;
 const bat=[0,1].map(i=>CK.player({bat:true,pads:true,helmet:true,gloves:true,kit:0xeef1f6,trim:0x0f5132,helmetCol:0x0f5132,batSticker:i?0x8aa4ff:0xff8a5c}));
 const me=CK.player({kit:HOME,trim:TRIM,pants:0x1b1f2a,cap:true});const keeper=CK.player({keeper:true,kit:HOME,trim:TRIM,pants:0x1b1f2a,helmet:spin,helmetCol:0x1b1f2a});
 const ump=CK.umpire(-1.7,-PL-1.6);ump.face(0);const fld=[];for(let i=0;i<8;i++){const f=CK.player({kit:HOME,trim:TRIM,pants:0x1b1f2a});f.pose('hands');fld.push(f)}
 const stA=CK.stumps(0),stB=CK.stumps(-PL),ball=CK.ball();ball.show(false);
 /* target ring + pitch-map history */
 const tM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false});const tgt=new THREE.Group();const r1=new THREE.Mesh(new THREE.RingGeometry(.2,.27,32),tM);r1.rotation.x=-Math.PI/2;tgt.add(r1);const r2=new THREE.Mesh(new THREE.CircleGeometry(.06,16),tM);r2.rotation.x=-Math.PI/2;tgt.add(r2);tgt.position.set(.15,.03,-5.5);S.add(tgt);tgt.traverse(o=>o.userData.mivS=1);
 const zones=new THREE.Group();[[-PL+9,-10.4,0xff5a5f,'SHORT'],[-10.4,-7.2,0xffa24c,''],[-7.2,-4.5,0x3dff8a,'GOOD'],[-4.5,-2,0x8aa4ff,'FULL'],[-2,-.3,0xc6ff5c,'YORKER']].forEach(z=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(3.05,z[1]-z[0]),new THREE.MeshBasicMaterial({color:z[2],transparent:true,opacity:.13,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(0,.02,(z[0]+z[1])/2);zones.add(m)});S.add(zones);zones.traverse(o=>o.userData.mivS=1);
 const dots=[];function mapDot(x,z,c){const d=new THREE.Mesh(new THREE.CircleGeometry(.07,12),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,depthWrite:false}));d.rotation.x=-Math.PI/2;d.position.set(x,.025,z);d.userData.mivS=1;S.add(d);dots.push(d);if(dots.length>12)S.remove(dots.shift())}
 /* DOM: delivery picker, rhythm bar, swipe trail */
 const css=document.createElement('style');css.textContent='#ckpick{position:fixed;z-index:4;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 20px)}#ckpick button{min-height:42px;padding:0 13px;border-radius:8px;border:1px solid #ffffff22;background:#0c0d12d9;color:#e8ebf2;font:600 13px Geist,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}#ckpick button.on{background:#ff8a5c;color:#0c0d12;border-color:#ff8a5c}#ckpick button.go{background:#c6ff5c;color:#0c0d12;font-weight:800;min-width:96px}#ckpick button small{display:block;font:500 10px Geist Mono,monospace;opacity:.7}'+
  '#ckrh{position:fixed;z-index:4;left:50%;bottom:76px;transform:translateX(-50%);width:min(420px,80vw);height:16px;border-radius:8px;background:#0c0d12d9;border:1px solid #ffffff22;display:none;overflow:hidden}#ckrh i{position:absolute;top:0;bottom:0;background:#3dff8a55}#ckrh i.p{background:#3dff8a}#ckrh b{position:absolute;top:-2px;bottom:-2px;width:4px;border-radius:2px;background:#fff;box-shadow:0 0 10px #fff}#ckrh span{position:absolute;left:0;right:0;top:-22px;text-align:center;font:600 12px Geist,system-ui;color:#dfe4ee}'+
  '#ckswipe{position:fixed;inset:0;z-index:3;pointer-events:none}';document.head.appendChild(css);
 const pick=document.createElement('div');pick.id='ckpick';document.body.appendChild(pick);const rh=document.createElement('div');rh.id='ckrh';rh.innerHTML='<i style="left:38%;width:24%"></i><i class="p" style="left:46%;width:8%"></i><b></b><span>Tap on the delivery stride</span>';document.body.appendChild(rh);const needle=rh.querySelector('b');
 const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.id='ckswipe';const pl=document.createElementNS('http://www.w3.org/2000/svg','polyline');pl.setAttribute('fill','none');pl.setAttribute('stroke','#c6ff5c');pl.setAttribute('stroke-width','5');pl.setAttribute('stroke-linecap','round');pl.setAttribute('stroke-linejoin','round');pl.setAttribute('opacity','.85');sv.appendChild(pl);document.body.appendChild(sv);
 const TYPES=spin?[]:[['Outswing','away from the bat',{swing:2.3}],['Inswing','into the pads',{swing:-2.3}],['Seam','jags off the pitch',{seam:1}],['Slower','off-cutter',{slow:1}]];
 let st='menu',ph='aim',pt=0,type=0,runs=0,wk=0,balls=0,over=[],target=0,level=1,total=0,del=null,plan=null,rq=0,hist=[],hitRes=null,tap=false,striker=0,runAnim=null,swipe=null,fset=spin?'spin':'slips',charge=0,free=false,score=0,dotsRow=0;
 const OV=cfg.overs||2,TOT=OV*6;
 function buttons(){pick.innerHTML='';if(ph!=='aim'||st!=='play'){pick.style.display='none';return}pick.style.display='flex';
  TYPES.forEach((t,i)=>{const b=document.createElement('button');b.innerHTML=t[0]+'<small>'+(i+1)+'</small>';if(i===type)b.className='on';b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();type=i;buttons();beep(800,.03,'triangle',.04)};pick.appendChild(b)});
  const fb=document.createElement('button');fb.innerHTML=(fset==='defensive'?'Field: deep':'Field: attack')+'<small>F</small>';fb.onpointerdown=e=>e.stopPropagation();fb.onclick=e=>{e.stopPropagation();toggleField()};pick.appendChild(fb);
  if(!spin){const g=document.createElement('button');g.className='go';g.innerHTML='BOWL<small>SPACE</small>';g.onpointerdown=e=>e.stopPropagation();g.onclick=e=>{e.stopPropagation();runup()};pick.appendChild(g)}}
 function toggleField(){fset=fset==='defensive'?(spin?'spin':'slips'):'defensive';setField();buttons()}
 function setField(){const sp=CK.fieldSpots(fset);fld.forEach((f,i)=>f.home=sp[i+1]||sp[i])}
 function hudT(){hud.textContent='Over '+(Math.floor(balls/6)+1)+' · Wickets '+wk+' · Runs '+runs+' · Ball '+Math.min(TOT,balls+1)+'/'+TOT;CK.sb({team:'CPU',runs:runs,wk:wk,balls:balls,of:OV,target:target,over:over.slice(-6),label:'Spell '+level,extra:[['Need wkts',Math.max(0,cfg.wkts-wk)]]});CK.screen(runs+'/'+wk,'DEFEND '+(target-1),'BALL '+Math.min(TOT,balls+1)+' OF '+TOT,'#c6ff5c')}
 function place(){const s=bat[striker],n=bat[1-striker];s.g.position.set(-.32,0,-1.05);s.face(Math.PI/2);s.pose('stance',6);n.g.position.set(-1.3,0,-PL+1.4);n.face(Math.PI);n.pose('idle',6);n.batTgt=[0,-.5,.18,0,0,.15];
  keeper.g.position.set(-.1,0,spin?1.2:8.5);keeper.face(Math.PI);keeper.pose('keep',6);me.g.position.set(.55,0,-PL-(spin?5:13));me.face(0);me.pose('idle');me.run=0;charge=0}
 function aimCam(){CK.cam.to([.9,2.9,-PL-9],[0,.6,-4],4,46)}
 function next(){ph='aim';pt=0;del=null;hitRes=null;runAnim=null;ball.show(false);ball.live=false;stA.reset();stB.reset();stA.led(false);place();zones.visible=true;tgt.visible=!spin;aimCam();hudT();buttons();
  CK.com(spin?'Swipe up from the bottom of the screen: length from how far, turn from the hook at the end':'Pick a delivery, tap the pitch to aim, then BOWL',3000)}
 function runup(){if(ph!=='aim'||st!=='play')return;ph='runup';pt=0;buttons();zones.visible=false;me.run=1;if(!spin){rh.style.display='block'}rq=spin?.8:-1;CK._tapX=0;CK.com('',1)}
 function rhythmTap(){if(ph!=='runup'||spin||rq>=0)return;const x=needleX();CK._tapX=x;rq=Math.max(0,1-Math.abs(x-.5)/.18);rh.style.display='none';beep(rq>.75?1200:rq>.4?800:300,.06,'triangle',.08);CK.com(rq>.75?'Perfect rhythm':rq>.4?'Decent stride':x>.5?'Late: overstepping…':'Rushed it',1400)}
 function needleX(){return Math.min(1,pt/1.25)}
 function release(){const lv=Math.min(level,8);let o;
  if(spin){const s=swipe;o={bx:s.bx,bz:s.bz,speed:20+s.pace*3+lv*.2,swing:s.drift,turn:s.turn,e:.5,slow:.86,rx:.35,ry:2.05}}
  else{const t=TYPES[type][2],acc=Math.max(0,rq),spray=(1-acc)*.55,sp=31+acc*6+lv*.3;o={bx:tgt.position.x+(Math.random()-.5)*spray,bz:tgt.position.z+(Math.random()-.5)*spray*2,speed:t.slow?sp*.76:sp,swing:t.swing?t.swing*(.6+acc*.5):0,turn:t.seam?(Math.random()<.5?-1:1)*(.7+Math.random()*.8):(Math.random()-.5)*.3,e:.56}
   if(rq>=0&&rq<.12&&CK._tapX>.5){free=true}}
  del=CK.delivery(o);del.kind=spin?(o.turn>.45?'leg-break':o.turn<-.45?'googly':'top-spinner'):TYPES[type][0];
  ball.set(o.rx||.45,o.ry||2.15,-PL+1.25).show(true);ball.live=true;ph='ball';pt=0;me.pose('bowlRel',30);setTimeout(()=>me.pose('bowlFol',8),120);me.run=0;
  /* the batter's plan */
  const same=hist.slice(-3).filter(k=>k===del.kind).length/3,need=target-runs,left=TOT-balls;const aggro=Math.min(1,Math.max(0,(need/Math.max(1,left)-1)*.45+(left<6?.25:0)));
  plan=CK.aiBat(del,{skill:Math.min(.9,.5+lv*.05),seen:same,aggro:aggro});hist.push(del.kind);
  if(spin&&plan.shot==='attack'&&aggro>.2&&Math.random()<.25+aggro*.3){charge=1;plan.err+=(Math.random()-.4)*.06}
  bat[striker].pose('backlift',7);keeper.pose('crouch',5);fld.forEach(f=>f.pose('crouch',6));
  CK.com((free?'NO BALL · ':'')+Math.round(o.speed*3.6)+' km/h '+del.kind+' · '+del.lengthName+', '+del.lineName,2200);if(free){runs++;over.push('nb');ump.signal('sigNo',1400)}}
 function shotPose(){const short=!del.full&&del.bz<-7.2;if(plan.shot==='leave')return['leave','leave'];if(plan.shot==='defend')return[short?'backD':'defend','defend'];if(del.lengthName==='good length'&&spin&&Math.random()<.3)return['sweep','sweepF'];if(short)return plan.aim<0?['pull','pullF']:['cut','cutF'];if(plan.loft)return['drive','loft'];return plan.aim<-30?['drive','pullF']:['drive','driveF']}
 function out(how,line){if(free&&how!=='Run out'){CK.com('Free hit: no wicket for that. '+line,2200);over.push(0);ph='result';pt=0;hudT();return}
  wk++;over.push('W');score+=60+(how==='Bowled'?20:0);CK.call('OUT',how,'#ff5a5f');CK.com(line,2600);ump.signal('out',1800);me.pose('celebrate',6);fld.forEach(f=>f.pose('appeal',6));CK.cheer(1.2,2200);beep(660,.1,'triangle',.1);setTimeout(()=>beep(990,.18,'triangle',.1),110);shake=.1;ph='result';pt=0;hudT();MIV.score(score)}
 function runsScored(n,txt){runs+=n;over.push(n);if(n===0){score+=8;dotsRow++;if(dotsRow>=3)CK.com(dotsRow+' dots in a row: pressure building',1600)}else dotsRow=0;
  if(n===6){CK.call('SIX',txt,'#c6ff5c');ump.signal('sigSix',1600);CK.cheer(1.4,2600)}else if(n===4){CK.call('FOUR',txt,'#8aa4ff');ump.signal('sigFour',1600);CK.cheer(.9,2000)}else CK.com(txt,1800);ph='result';pt=0;hudT();MIV.score(score)}
 function endBall(){if(!free)balls++;else free=balls<0;free=false;hudT();
  if(runs>=target||wk>=cfg.wkts||balls>=TOT){const won=runs<target;st='end';ph='done';buttons();
   if(won){const bonus=(target-1-runs)*6+(cfg.wkts-wk<=0?80:0);score+=bonus;MIV.score(score);CK.call('DEFENDED',wk>=cfg.wkts?wk+' wickets':'Held them to '+runs,'#3dff8a');CK.cheer(2,3500);setTimeout(()=>{show('Spell '+level+' won',(wk>=cfg.wkts?'Bowled them out':'Defended '+(target-1))+'. Score '+score+'. The next batter is better and reads repeated deliveries faster: mix it up.');begin(()=>{level++;startSpell()})},2200)}
   else setTimeout(()=>{MIV.over(score);show('They chased it',runs+'/'+wk+' off '+balls+' balls. Score '+score+'. Vary pace, line and movement: the batter gets set against anything repeated.');begin(()=>{level=1;score=0;startSpell()})},1500);return}
  if(balls%6===0&&balls>0){CK.call('OVER',runs+'/'+wk+' · '+(target-runs)+' needed off '+(TOT-balls),'#fff');striker=1-striker}next()}
 function startSpell(){runs=0;wk=0;balls=0;over=[];hist=[];striker=0;target=cfg.target+Math.min(6,level-1)*(spin?-1:-1)+(level>3?2:0);st='play';MIV.start();setField();CK.call('SPELL '+level,'Defend '+(target-1)+' off '+OV+' overs · take '+cfg.wkts,'#ff8a5c');next()}
 place();setField();fld.forEach(f=>f.g.position.set(f.home[0],0,f.home[1]));CK.cam.cut([.9,2.9,-PL-9],[0,.6,-4],46);hudT();buttons();
 show(cfg.title,cfg.intro);begin(()=>{level=1;score=0;startSpell()});
 /* input */
 let downAt=null;const pts=[];
 addEventListener('keydown',e=>{if(st!=='play')return;if(e.code==='Space'){e.preventDefault();if(ph==='aim'&&!spin)runup();else if(ph==='runup')rhythmTap();else if(ph==='result')tap=true}const n=+e.key;if(n>=1&&n<=TYPES.length&&ph==='aim'){type=n-1;buttons()}if(e.code==='KeyF'&&ph==='aim')toggleField();
  if(spin&&ph==='aim'){const keyD={ArrowLeft:1.3,ArrowRight:-1.3,ArrowUp:0}[e.code];if(keyD!=null){swipe={bx:.15,bz:-5.2+Math.random(),turn:keyD,drift:(Math.random()-.5)*.6,pace:.6};runup()}}});
 addEventListener('pointerdown',e=>{if(st!=='play')return;if(ph==='result'&&pt>.5){tap=true;return}if(ph==='runup'){rhythmTap();return}if(ph!=='aim')return;
  if(spin){downAt=[e.clientX,e.clientY,performance.now()];pts.length=0;pts.push([e.clientX,e.clientY]);return}
  const g=groundPt(0);if(g&&g.z>-PL+6&&g.z<0&&Math.abs(g.x)<1.6){tgt.position.x=CK.clamp(g.x,-1.1,1.3);tgt.position.z=CK.clamp(g.z,-11.5,-.4);beep(700,.03,'sine',.04)}});
 addEventListener('pointermove',e=>{if(!downAt)return;pts.push([e.clientX,e.clientY]);pl.setAttribute('points',pts.map(p=>p.join(',')).join(' '))});
 addEventListener('pointerup',e=>{if(!downAt)return;const [sx,sy,t0]=downAt;downAt=null;const W=innerWidth,H=innerHeight,ex=e.clientX,ey=e.clientY,dy=(sy-ey)/H;setTimeout(()=>pl.setAttribute('points',''),400);if(dy<.12){CK.com('Swipe further up the screen to bowl',1500);return}
  const mid=pts[Math.floor(pts.length/2)]||[ (sx+ex)/2,(sy+ey)/2],lineMidX=(sx+ex)/2,curve=(mid[0]-lineMidX)/W,last=pts[Math.max(0,pts.length-4)]||[sx,sy],hook=(ex-last[0])/W,dur=(performance.now()-t0)/1000;
  swipe={bx:CK.clamp(-(sx/W-.5)*2.2+.2,-.7,1.1),bz:CK.clamp(-11+dy*14,-10.8,-1),turn:CK.clamp(-((ex-sx)/W*2+hook*10),-2.4,2.4),drift:CK.clamp(-curve*9,-1.6,1.6),pace:CK.clamp(dy/Math.max(.12,dur),0,1.5)};runup()});
 /* test hook for automated play-throughs */
 CK._bg={s:()=>[st,ph,runs,wk,balls,score,del&&del.kind,plan&&plan.shot,hitRes&&hitRes.type,charge],bot:()=>{if(st!=='play')return;if(ph==='aim'){if(spin){swipe={bx:.2,bz:-5-Math.random()*2,turn:(Math.random()-.5)*4,drift:Math.random()-.5,pace:.7}}else{type=(Math.random()*4)|0;tgt.position.set(Math.random()*.6,.03,-4-Math.random()*4)}runup()}else if(ph==='runup'&&!spin&&rq<0&&pt>.6)rhythmTap();else if(ph==='result')tap=true}};
 const tmp=new V();
 loop((dt)=>{
  fld.forEach(f=>{if(f.chase&&ph==='hit')return;if(!f.home)return;const p=f.g.position,dx=f.home[0]-p.x,dz=f.home[1]-p.z,d=Math.hypot(dx,dz);if(d>.15){const s=Math.min(d,dt*7.5);p.x+=dx/d*s;p.z+=dz/d*s;f.run=Math.min(1,d/2);f.lookAt(f.home[0]+dx,f.home[1]+dz)}else{f.run=0;f.lookAt(0,-3)}});
  if(st!=='play')return;pt+=dt;
  if(ph==='runup'){const T=spin?.85:1.35,from=-PL-(spin?5:13);me.g.position.z=from+Math.min(1,pt/T)*(-PL+.9-from);me.run=pt<T-.25?(spin?.6:1):.3;needle.style.left=(needleX()*100)+'%';
   CK.cam.to([.9+pt*.1,2.6,me.g.position.z-6],[0,.8,-3],3,44);
   if(pt>T-.3&&me.poseName!=='bowlLoad')me.pose('bowlLoad',14);if(pt>=T){if(rq<0){rq=.15;rh.style.display='none';CK.com('Missed the stride',1200)}release()}}
  else if(ph==='ball'){const p=del.pos(pt,tmp);ball.g.position.copy(p);me.g.position.z+=dt*Math.max(0,2.4-pt*3);
   if(!del._b&&pt>=del.tb){del._b=1;CK.thud();mapDot(del.bx,del.bz,del.lengthName==='good length'?0x3dff8a:del.lengthName.indexOf('short')>=0?0xff5a5f:0x8aa4ff)}
   if(charge&&pt>del.tb*.4){const b=bat[striker];b.g.position.z=Math.max(-2.3,b.g.position.z-dt*5);b.run=.8}
   const b=bat[striker],sp=shotPose(),tSwing=del.tAt(!del.full&&del.bz<-7.2?-.35:-.95)+plan.err-.11;
   if(!del._sw&&pt>=tSwing){del._sw=1;b.run=0;b.pose(sp[0],plan.shot==='leave'?7:24);setTimeout(()=>{if(b.poseName===sp[0])b.pose(sp[1],9)},170)}
   if(!del._hit&&plan.shot!=='leave'&&pt>=tSwing+.11){del._hit=1;const r=CK.strike(del,{err:plan.err,aim:plan.aim,loft:plan.loft,defend:plan.shot==='defend',win:spin?.15:.13});
    if(!r.miss){const fl=fld.map(f=>({x:f.g.position.x,z:f.g.position.z,speed:6.6,reach:1.15}));fl.push({x:keeper.g.position.x,z:keeper.g.position.z,speed:4,reach:1.4});
     hitRes=CK.simHit(r.p0,r.v,fl,{runT:3.2});hitRes.kind=r.kind;hitRes.q=r.q;if(hitRes.type==='catch'&&Math.random()<hitRes.diff*.4)hitRes.drop=true;CK.knock(r.q);
     const f=hitRes.fi<8?fld[hitRes.fi]:null;if(f){f.chase=hitRes.p.clone();f.chaseT=hitRes.t}ph='hit';pt=0;ball.trail=true;return}
    del._miss=1;CK.com(plan.shot==='defend'?'Beaten! Got the edge past… no, missed it':'Swing and a miss',1500)}
   if(p.z>-.1&&!del._done){del._done=1;const missed=plan.shot==='leave'||del._miss;
    if(missed&&del.hits){if(charge){out('Bowled','Charged down and missed: '+del.kind+' through the gate.')}else if(plan.shot!=='leave'&&del.height<.6&&Math.random()<.55){ball.live=false;out('LBW','Trapped in front by the '+del.kind+'.');return}else out('Bowled',(plan.shot==='leave'?'Left it and lost the stumps':'Clean bowled')+' with the '+del.kind+'.');stA.knock(new V(del.at.x*.4,0,1),1.2);stA.led(true);return}
    if(missed&&charge){out('Stumped','Down the track, beaten in the flight, and the keeper whips the bails off.');stA.knock(new V(0,0,-1),.7);return}
    if(missed){const wide=Math.abs(del.at.x)>1.05;if(wide){runs++;over.push('wd');balls--;CK.call('WIDE','',"#fff");ump.signal('sigWide',1400);ph='result';pt=0;hudT()}else runsScored(0,(plan.shot==='leave'?'Left alone':'Beaten')+' · '+del.lengthName+' '+del.kind)}}
   if(p.z>3)ball.show(false)}
  else if(ph==='hit'){const r=hitRes;ball.g.position.copy(r.path[Math.min(r.path.length-1,Math.floor(pt/r.dt))]);const f=r.fi!=null&&r.fi<8?fld[r.fi]:null;
   if(f&&f.chase){const p=f.g.position,dx=f.chase.x-p.x,dz=f.chase.z-p.z,d=Math.hypot(dx,dz);if(pt>.3&&d>.2){const s=Math.min(d,dt*Math.max(6.6,d/Math.max(.05,f.chaseT-pt)));p.x+=dx/d*s;p.z+=dz/d*s;f.run=1.2;f.lookAt(f.chase.x,f.chase.z)}else f.run=0;if(r.type==='catch'&&pt>r.t-.25&&f.poseName!=='catch'){f.pose('catch',14);if(r.dive){f.dive=1;f.diveS=1}}}
   if(r.type==='field'&&r.runs>0&&!runAnim&&pt>.35)runAnim={n:r.runs,t:0};
   const bp=ball.g.position;CK.cam.to([bp.x*.4-3,7+Math.max(0,bp.y)*.5,bp.z*.4-14],[bp.x,bp.y*.4,bp.z],2.4,50);
   if(pt>=r.t){const nm=f?'the fielder':'the keeper';if(r.type==='six')runsScored(6,'Launched for six off the '+del.kind);else if(r.type==='four')runsScored(4,r.kind+' '+del.kind+', away for four');
    else if(r.type==='catch'){if(r.drop){if(f){f.dive=0;f.pose('dejected',5)}runsScored(1,'Dropped! A chance goes down.')}else{if(f){setTimeout(()=>f.dive=0,600)}out('Caught',r.kind==='outside edge'||r.kind==='edge'?'Edged and taken: the '+del.kind+' found the edge.':r.kind==='top edge'?'Top edge, held.':'Holes out to '+nm+'.')}}
    else{if(f)f.pose('throwRel',10);runsScored(r.runs,r.runs?r.runs+' run'+(r.runs>1?'s':'')+' · '+r.kind:'Fielded · '+(r.kind==='defended'?'solid defence':'no run'))}}}
  else if(ph==='result'){if(runAnim){runAnim.t+=dt;const k=Math.min(runAnim.n,runAnim.t/1.15),done=Math.floor(k),fr=k>=runAnim.n?0:k-done,A=-1.05,B=-PL+1.4;
    [0,1].forEach(i=>{const b=bat[i];let from=i===striker?A:B;if(done%2)from=from===A?B:A;const to=from===A?B:A;b.g.position.z=from+(to-from)*fr;b.g.position.x=i===striker?-.55:-1.3;b.run=k>=runAnim.n?0:1.2;b.face(to<from?Math.PI:0);if(b.poseName!=='idle')b.pose('idle',6)})}
   const wait=runAnim?Math.max(1.6,runAnim.n*1.15+.4):1.7;if(pt>wait||(tap&&pt>.5)){tap=false;if(runAnim&&runAnim.n%2)striker=1-striker;bat.forEach(b=>b.run=0);fld.forEach(f=>{f.chase=null;f.dive=0;f.pose('hands',5)});endBall()}}
 })};
