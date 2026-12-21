/* ===== NR: neon night-city racing kit (post FX, city, road, car, arcade physics, chase cam, HUD, audio) =====
   Car forward is +z in its own space; heading h turns it (h grows = turning left). */
const NR=(function(){
 const LOWQ=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)||(MIV._meta&&MIV._meta.q==='low');const MOBW=()=>innerWidth<640;
 const V3=THREE.Vector3,TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k;
 const nr={low:LOWQ,speed:0,nitro:0,shakeK:0,clamp:clamp,lerp:lerp};
 const PAL={cyan:0x22e6ff,magenta:0xff2fd6,purple:0x8b5cff,acid:0x9dff3c,amber:0xffb13b,red:0xff2a3d,white:0xf4f7ff};nr.PAL=PAL;
 function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}nr.cv=cv;
 const glowM=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c,toneMapped:false},o||{}));nr.glowM=glowM;
 const noSh=m=>{m.userData.mivS=1;return m};
 const grad=cv(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
 const streak=cv(32,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);const g2=x.createLinearGradient(0,0,w,0);g2.addColorStop(0,'rgba(0,0,0,1)');g2.addColorStop(.5,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=g2;x.fillRect(0,0,w,h)});
 nr.tex={grad:grad,streak:streak};

 /* ---------------- sky, fog, lights ---------------- */
 nr.night=function(o){o=o||{};const c=o.sky!=null?o.sky:0x090518;S.background=new THREE.Color(c);S.fog=new THREE.FogExp2(c,o.fog||.0105);
  S.add(new THREE.HemisphereLight(0x6a5cff,0x120a20,.55));const moon=new THREE.DirectionalLight(0xb9a8ff,.55);moon.position.set(-30,60,20);S.add(moon);nr.moon=moon;
  /* stars */const sg=new THREE.BufferGeometry(),sp=[];for(let i=0;i<500;i++){const a=Math.random()*TAU,e=.15+Math.random()*1.2,r=420;sp.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r)}sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
  const st=new THREE.Points(sg,new THREE.PointsMaterial({color:0xcfc6ff,size:1.4,sizeAttenuation:false,fog:false,toneMapped:false}));S.add(st);nr.stars=st;if(o.env!==false)nr.env();return moon};
 nr.env=function(){try{const t=cv(512,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#05030c');g.addColorStop(.42,'#1a1036');g.addColorStop(.5,'#3a1d5c');g.addColorStop(.56,'#120c22');g.addColorStop(1,'#07060c');x.fillStyle=g;x.fillRect(0,0,w,h);
   const cols=['#22e6ff','#ff2fd6','#8b5cff','#ffb13b','#9dff3c','#ffffff'];for(let i=0;i<70;i++){x.fillStyle=cols[i%cols.length];x.globalAlpha=.25+Math.random()*.6;const bw=4+Math.random()*30,bh=2+Math.random()*30;x.fillRect(Math.random()*w,h*.18+Math.random()*h*.34,bw,bh)}
   x.globalAlpha=.7;x.fillStyle='#ff2fd6';x.fillRect(0,h*.5,w,2);x.fillStyle='#22e6ff';x.fillRect(0,h*.47,w,1.5);x.globalAlpha=1});t.mapping=THREE.EquirectangularReflectionMapping;
  const pm=new THREE.PMREMGenerator(R);const rt=pm.fromEquirectangular(t);S.environment=rt.texture;pm.dispose();nr.envTex=rt.texture}catch(e){}};

 /* ---------------- post: bloom, chromatic aberration, radial blur, speed lines, vignette ---------------- */
 const POST={on:false,w2:[2,2],w4:[2,2]};nr.postFX=POST;
 nr.post=function(o){o=o||{};if(POST.on)return;if(LOWQ&&!o.force){POST.on=false;return}POST.on=true;const gl2=R.capabilities.isWebGL2;
  const mk=(w,h,ms)=>{const t=ms&&gl2&&THREE.WebGLMultisampleRenderTarget?new THREE.WebGLMultisampleRenderTarget(w,h,{format:THREE.RGBAFormat}):new THREE.WebGLRenderTarget(w,h,{format:THREE.RGBAFormat});if(ms&&t.samples!==undefined)t.samples=4;t.texture.minFilter=THREE.LinearFilter;t.texture.generateMipmaps=false;return t};
  let W=0,H=0;const scene=mk(4,4,true),a1=mk(4,4),b1=mk(4,4),a2=mk(4,4),b2=mk(4,4);
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));q.frustumCulled=false;const qs=new THREE.Scene();qs.add(q);
  const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const bright=new THREE.ShaderMaterial({uniforms:{t:{value:null},th:{value:o.threshold||.78}},vertexShader:VS,fragmentShader:'uniform sampler2D t;uniform float th;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;float m=max(c.r,max(c.g,c.b));float k=smoothstep(th,th+.18,m);gl_FragColor=vec4(c*k,1.);}',depthTest:false,depthWrite:false});
  const blur=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:VS,fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=texture2D(t,vUv+d*1.385).rgb*.316;c+=texture2D(t,vUv-d*1.385).rgb*.316;c+=texture2D(t,vUv+d*3.23).rgb*.07;c+=texture2D(t,vUv-d*3.23).rgb*.07;gl_FragColor=vec4(c,1.);}',depthTest:false,depthWrite:false});
  const comp=new THREE.ShaderMaterial({uniforms:{t:{value:null},b1:{value:null},b2:{value:null},bi:{value:o.bloom||1.15},ca:{value:0},rb:{value:0},sl:{value:0},time:{value:0},asp:{value:1}},vertexShader:VS,
   fragmentShader:'uniform sampler2D t,b1,b2;uniform float bi,ca,rb,sl,time,asp;varying vec2 vUv;float h(float n){return fract(sin(n)*43758.5453);}void main(){vec2 c=vUv-.5;float r=length(c*vec2(asp,1.));vec2 dir=c;vec3 col;'+
   'float k=ca*(.4+r*1.6);col.r=texture2D(t,vUv-dir*k*.012).r;col.g=texture2D(t,vUv).g;col.b=texture2D(t,vUv+dir*k*.012).b;'+
   'if(rb>.001){vec3 acc=col;float wsum=1.;for(int i=1;i<7;i++){float f=float(i)/6.;vec2 uv2=vUv-dir*f*rb*.06*r;acc+=texture2D(t,uv2).rgb*(1.-f*.5);wsum+=1.-f*.5;}col=acc/wsum;}'+
   'col+=(texture2D(b1,vUv).rgb*.9+texture2D(b2,vUv).rgb*1.1)*bi;'+
   'if(sl>.01){float a=atan(c.y,c.x);float lane=floor(a*90./6.2832);float s=step(.9,h(lane*1.7+floor(time*24.+h(lane)*9.)))*smoothstep(.22,.62,r)*sl;col+=vec3(.75,.85,1.)*s*.55;}'+
   'col*=1.-smoothstep(.45,.95,r)*.55;gl_FragColor=vec4(col,1.);}',depthTest:false,depthWrite:false});
  POST.comp=comp;POST.mats=[bright,blur,comp];
  function size(){const v=R.getDrawingBufferSize(new THREE.Vector2());if(v.x===W&&v.y===H)return;W=v.x;H=v.y;scene.setSize(W,H);const w2=Math.max(2,W>>1),h2=Math.max(2,H>>1),w4=Math.max(2,W>>2),h4=Math.max(2,H>>2);a1.setSize(w2,h2);b1.setSize(w2,h2);a2.setSize(w4,h4);b2.setSize(w4,h4);POST.w2=[w2,h2];POST.w4=[w4,h4]}
  const pass=(m,tgt)=>{q.material=m;R.setRenderTarget(tgt);R.render(qs,cam)};
  const prevPre=MIV._pre,prevPost=MIV._post;let active=false,t0=performance.now();
  MIV._pre=function(){active=POST.on&&!(MIV.look&&MIV.look.postOff);if(active){size();R.setRenderTarget(scene)}if(prevPre)prevPre()};
  MIV._post=function(){if(prevPost)prevPost();if(!active)return;const ac=R.autoClear;R.autoClear=true;
   bright.uniforms.t.value=scene.texture;pass(bright,a1);blur.uniforms.t.value=a1.texture;blur.uniforms.d.value.set(1/POST.w2[0],0);pass(blur,b1);blur.uniforms.t.value=b1.texture;blur.uniforms.d.value.set(0,1/POST.w2[1]);pass(blur,a1);
   blur.uniforms.t.value=a1.texture;blur.uniforms.d.value.set(2/POST.w4[0],0);pass(blur,a2);blur.uniforms.t.value=a2.texture;blur.uniforms.d.value.set(0,2/POST.w4[1]);pass(blur,b2);
   const u=comp.uniforms;u.t.value=scene.texture;u.b1.value=a1.texture;u.b2.value=b2.texture;const sp=clamp(nr.speed,0,1),ni=clamp(nr.nitro,0,1);u.ca.value=sp*.6+ni*1.4;u.rb.value=Math.max(0,sp-.45)*.7+ni*.9;u.sl.value=Math.max(0,sp-.55)*1.4+ni;u.time.value=(performance.now()-t0)/1000;u.asp.value=W/Math.max(1,H);
   pass(comp,null);R.autoClear=ac}};

 /* ---------------- paths and roads ---------------- */
 nr.path=function(pts,closed,step){const curve=new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p:new V3(p[0],0,p[1])),closed!==false,'centripetal');const L=curve.getLength(),N=Math.max(8,Math.round(L/(step||2)));const S2=[];
  for(let i=0;i<=N;i++){const u=i/N,p=curve.getPointAt(u%1===0&&i===N&&closed!==false?0:u),t=curve.getTangentAt(u%1===0&&i===N&&closed!==false?0:u);t.y=0;t.normalize();S2.push({p:p,t:t,n:new V3(t.z,0,-t.x),s:u*L})}
  const pa={curve:curve,len:L,samples:S2,closed:closed!==false};
  pa.at=s=>{s=pa.closed?((s%L)+L)%L:clamp(s,0,L);const f=s/L*N,i=Math.min(N-1,Math.floor(f)),k=f-i,a=S2[i],b=S2[i+1];return{p:a.p.clone().lerp(b.p,k),t:a.t.clone().lerp(b.t,k).normalize(),n:a.n.clone().lerp(b.n,k).normalize(),s:s}};
  /* nearest sample, searching around a hint index for speed */
  pa.near=(pos,hint)=>{let bi=0,bd=1e18;const n=S2.length;const from=hint==null?0:hint-40,to=hint==null?n:hint+40;for(let j=from;j<to;j++){const i=((j%n)+n)%n,q=S2[i].p,d=(q.x-pos.x)**2+(q.z-pos.z)**2;if(d<bd){bd=d;bi=i}}const sm=S2[bi];const off=(pos.x-sm.p.x)*sm.n.x+(pos.z-sm.p.z)*sm.n.z;return{i:bi,s:sm.s,off:off,d:Math.sqrt(bd),sm:sm}};
  return pa};
 const asphalt=()=>cv(256,256,(x,w,h)=>{x.fillStyle='#1a1724';x.fillRect(0,0,w,h);for(let i=0;i<5000;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.04)':'rgba(0,0,0,.18)';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}});
 const puddle=()=>cv(256,256,(x,w,h)=>{x.fillStyle='#b0b0b0';x.fillRect(0,0,w,h);for(let i=0;i<14;i++){const g=x.createRadialGradient(0,0,0,0,0,1);const px=Math.random()*w,py=Math.random()*h,r=18+Math.random()*50;const gg=x.createRadialGradient(px,py,0,px,py,r);gg.addColorStop(0,'#101010');gg.addColorStop(1,'rgba(16,16,16,0)');x.fillStyle=gg;x.fillRect(0,0,w,h)}});
 /* ribbon along a path between two lateral offsets */
 function ribbon(pa,o1,o2,y,mt,vRep,par){const S2=pa.samples,pos=[],uv=[],idx=[];S2.forEach((sm,i)=>{const a=sm.p.clone().addScaledVector(sm.n,o1),b=sm.p.clone().addScaledVector(sm.n,o2);pos.push(a.x,y,a.z,b.x,y,b.z);const v=sm.s/(vRep||8);uv.push(0,v,1,v);if(i<S2.length-1)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,mt);(par||S).add(m);return m}
 nr.ribbon=ribbon;
 nr.road=function(pa,o){o=o||{};const G=new THREE.Group();S.add(G);const w=o.w||7,ast=asphalt();ast.wrapS=ast.wrapT=THREE.RepeatWrapping;ast.repeat.set(2,1);const pud=puddle();pud.wrapS=pud.wrapT=THREE.RepeatWrapping;
  const road=ribbon(pa,-w,w,.01,new THREE.MeshStandardMaterial({map:ast,roughnessMap:pud,roughness:1,metalness:.35,color:0xffffff}),12,G);road.receiveShadow=true;
  const c1=o.c1!=null?o.c1:PAL.cyan,c2=o.c2!=null?o.c2:PAL.magenta;noSh(ribbon(pa,-w-.35,-w,.03,glowM(c1),8,G));noSh(ribbon(pa,w,w+.35,.03,glowM(c2),8,G));
  /* sidewalks */if(o.walks!==false){ribbon(pa,-w-4.5,-w-.35,.12,new THREE.MeshStandardMaterial({color:0x221d30,roughness:.8}),6,G);ribbon(pa,w+.35,w+4.5,.12,new THREE.MeshStandardMaterial({color:0x221d30,roughness:.8}),6,G)}
  /* lane dashes */if(o.dashes!==false){const dash=new THREE.InstancedMesh(new THREE.PlaneGeometry(.16,2.2),glowM(0xe9e4ff,{transparent:true,opacity:.75}),Math.ceil(pa.len/8)*(o.lanes||1));noSh(dash);let k=0,dm=new THREE.Object3D();const lanes=o.lanes||1;
   for(let s=0;s<pa.len;s+=8)for(let l=0;l<lanes;l++){const a=pa.at(s),off=lanes===1?0:-w+(l+1)*2*w/(lanes+1);dm.position.copy(a.p).addScaledVector(a.n,off);dm.position.y=.025;dm.rotation.set(-Math.PI/2,0,Math.atan2(a.t.x,a.t.z));dm.updateMatrix();dash.setMatrixAt(k++,dm.matrix)}dash.count=k;G.add(dash)}
  G.road=road;return G};

 /* ---------------- neon city ---------------- */
 const WINC=['#22e6ff','#ff2fd6','#8b5cff','#9dff3c','#ffb13b','#ffe9c4'];
 function windowTex(seed){return cv(128,256,(x,w,h)=>{const base=WINC[seed%WINC.length];x.fillStyle=['#0b0916','#0d0b1a','#090b14','#100a16','#0a0c12','#0c0a10'][seed%6];x.fillRect(0,0,w,h);const C2=12,R2=36,cw=w/C2,ch=h/R2;
  for(let r=0;r<R2;r++){const rowOn=Math.random()<.8;for(let c=0;c<C2;c++){if(!rowOn||Math.random()>.36)continue;const q=Math.random();x.fillStyle=q<.55?'#ffe2b0':q<.8?'#bfe6ff':base;x.globalAlpha=.35+Math.random()*.65;x.fillRect(c*cw+1.5,r*ch+1.5,cw-3,ch-2.5)}}
  x.globalAlpha=.5;x.fillStyle=base;for(let r=0;r<R2;r+=6)x.fillRect(0,r*ch,w,1);x.globalAlpha=.95;x.fillRect(0,0,2,h);x.fillRect(w-2,0,2,h);x.globalAlpha=1})}
 function towerMat(seed){const t=windowTex(seed);t.wrapS=t.wrapT=THREE.RepeatWrapping;const m=new THREE.MeshStandardMaterial({color:0x2a2440,map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:1.05,roughness:.5,metalness:.3});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_INSTANCING\n vec2 mivS=vec2(max(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz)),length(instanceMatrix[1].xyz));\n #ifdef USE_UV\n vUv*=mivS/vec2(10.,30.);\n #endif\n#endif')};m.customProgramCacheKey=()=>'tower';return m}
 const SIGNS=['BAR','CYBER','HOTEL','RAMEN','NEON','24H','ARCADE','CLUB','DATA','PARTS','NOODLE','MIV','SUSHI','TAXI','HACK','DRIVE','GRID','ZERO'];
 function signTex(txt,col,vert){return cv(vert?96:256,vert?320:96,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='rgba(10,6,20,.82)';x.fillRect(4,4,w-8,h-8);x.strokeStyle=col;x.lineWidth=5;x.shadowColor=col;x.shadowBlur=16;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#ffffff';x.font='800 '+(vert?54:58)+'px Geist,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
  if(vert){const L=txt.slice(0,5).split('');L.forEach((c,i)=>x.fillText(c,w/2,30+i*(h-50)/Math.max(1,L.length-1||1)*(L.length>1?1:0)+(L.length===1?h/2-30:0)))}else x.fillText(txt,w/2,h/2+3)})}
 nr.cityAlong=function(pa,o){o=o||{};const w=(o.w||7)+5,dens=o.density||1,G=new THREE.Group();S.add(G);const seeds=5,mats=[],lists=[];for(let i=0;i<seeds;i++){mats.push(towerMat(i));lists.push([])}
  const box=new THREE.BoxGeometry(1,1,1,1,2,1);box.translate(0,.5,0);const dm=new THREE.Object3D();const signs=[],lamps=[],strips=[],beacons=[],refl=[];
  const step=(o.step||10)/dens;
  for(let s=0;s<pa.len;s+=step)(o.sides||[-1,1]).forEach(side=>{if(Math.random()<(o.skip||.06))return;const a=pa.at(s+Math.random()*2);const depth=8+Math.random()*10,wid=step*(.7+Math.random()*.5),off=w+depth/2+Math.random()*2,h=(o.hMin||10)+Math.random()*(o.hMax||55)*(Math.random()<.2?1.6:1);
   const p=a.p.clone().addScaledVector(a.n,side*off);/* keep clear of every part of the road */const nn=pa.near(p);if(nn.d<w+depth*.5-1)return;
   const ang=Math.atan2(a.t.x,a.t.z);lists[(Math.random()*seeds)|0].push([p.x,p.z,wid,h,depth,ang]);
   /* tiered top */if(h>30&&Math.random()<.6)lists[(Math.random()*seeds)|0].push([p.x,p.z,wid*.6,h+6+Math.random()*10,depth*.6,ang,h]);
   if(h>34&&Math.random()<.55)beacons.push(new V3(p.x,h+(h>30?16:0)+3,p.z));
   if(Math.random()<.5)strips.push([p.clone().addScaledVector(a.n,-side*depth/2).addScaledVector(a.t,wid/2*(Math.random()<.5?1:-1)),h,[PAL.cyan,PAL.magenta,PAL.purple,PAL.acid,PAL.amber][(Math.random()*5)|0]]);
   if(Math.random()<.55*dens){const col=['#22e6ff','#ff2fd6','#9dff3c','#ffb13b','#8b5cff','#ff3b5c'][(Math.random()*6)|0],vert=Math.random()<.45;signs.push({p:p.clone().addScaledVector(a.n,-side*(depth/2+.6)).setY(vert?6+Math.random()*8:4+Math.random()*10),ang:ang+(side>0?-Math.PI/2:Math.PI/2),txt:SIGNS[(Math.random()*SIGNS.length)|0],col:col,vert:vert,face:a.n.clone().multiplyScalar(-side)})}});
  lists.forEach((L,i)=>{if(!L.length)return;const im=new THREE.InstancedMesh(box,mats[i],L.length);L.forEach((b,k)=>{dm.position.set(b[0],b[6]||0,b[1]);dm.rotation.set(0,b[5],0);dm.scale.set(b[2],b[3]-(b[6]||0),b[4]);dm.updateMatrix();im.setMatrixAt(k,dm.matrix)});im.castShadow=false;im.receiveShadow=false;noSh(im);G.add(im)});
  /* signs: a shared texture per word keeps it cheap */const texC={};signs.forEach(sg=>{const k=sg.txt+sg.col+sg.vert;const t=texC[k]||(texC[k]=signTex(sg.txt,sg.col,sg.vert));const m=new THREE.Mesh(new THREE.PlaneGeometry(sg.vert?1.6:5,sg.vert?5.4:1.9),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,side:THREE.DoubleSide,color:0xffffff}));
   m.position.copy(sg.p);m.lookAt(sg.p.clone().add(sg.face));G.add(noSh(m));refl.push([sg.p,new THREE.Color(sg.col),1.4])});
  /* vertical light strips up the corners */if(strips.length){const sm=new THREE.InstancedMesh(new THREE.BoxGeometry(.22,1,.22,1,2,1),glowM(0xffffff),strips.length);strips.forEach((q,k)=>{dm.position.set(q[0].x,q[1]/2,q[0].z);dm.rotation.set(0,0,0);dm.scale.set(1,q[1],1);dm.updateMatrix();sm.setMatrixAt(k,dm.matrix);sm.setColorAt(k,new THREE.Color(q[2]))});G.add(noSh(sm))}
  /* aviation beacons */if(beacons.length){const bm=glowM(PAL.red);const bi=new THREE.InstancedMesh(new THREE.SphereGeometry(.45,8,6),bm,beacons.length);beacons.forEach((b,k)=>{dm.position.copy(b);dm.scale.setScalar(1);dm.rotation.set(0,0,0);dm.updateMatrix();bi.setMatrixAt(k,dm.matrix)});G.add(noSh(bi));nr._beacon=bm}
  /* street lamps */const lampN=Math.ceil(pa.len/(o.lampStep||18))*2;const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.08,.11,6,6),new THREE.MeshStandardMaterial({color:0x2b2540,metalness:.6,roughness:.4}),lampN),head=new THREE.InstancedMesh(new THREE.BoxGeometry(1.4,.14,.32,1,2,1),glowM(0xffffff),lampN);let li=0;
  for(let s=0;s<pa.len;s+=(o.lampStep||18))(o.lampSides||o.sides||[-1,1]).forEach(side=>{const a=pa.at(s+(side>0?9:0));const p=a.p.clone().addScaledVector(a.n,side*(w-3.2));dm.position.set(p.x,3,p.z);dm.rotation.set(0,0,0);dm.scale.set(1,1,1);dm.updateMatrix();pole.setMatrixAt(li,dm.matrix);
   const hp=a.p.clone().addScaledVector(a.n,side*(w-3.9));dm.position.set(hp.x,6,hp.z);dm.rotation.set(0,Math.atan2(a.t.x,a.t.z),0);dm.updateMatrix();head.setMatrixAt(li,dm.matrix);const col=new THREE.Color(side>0?PAL.magenta:PAL.cyan).lerp(new THREE.Color(0xffffff),.35);head.setColorAt(li,col);li++;refl.push([hp.clone().setY(0),col,1])});
  pole.count=head.count=li;G.add(noSh(pole),noSh(head));
  /* overhead arches */if(o.arches!==false){const AM=[glowM(PAL.magenta),glowM(PAL.cyan),glowM(PAL.purple)];for(let s=30;s<pa.len;s+=(o.archStep||70)){const a=pa.at(s);const ar=new THREE.Mesh(new THREE.TorusGeometry(w-2,.16,6,40,Math.PI),AM[(s/70|0)%3]);ar.position.copy(a.p);ar.rotation.y=Math.atan2(a.t.x,a.t.z);G.add(noSh(ar));const ar2=ar.clone();ar2.scale.setScalar(.94);ar2.material=AM[((s/70|0)+1)%3];G.add(ar2);refl.push([a.p.clone(),new THREE.Color(AM[(s/70|0)%3].color),1.6])}}
  /* wet-road reflections: additive streaks under every light */const rm=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:streak,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:.55}),refl.length);
  refl.forEach((r,k)=>{const nn=pa.near(r[0]);const sm=nn.sm;const p=r[0].clone();if(Math.abs(nn.off)>w+2){p.copy(sm.p).addScaledVector(sm.n,Math.sign(nn.off)*(w-1.5))}dm.position.set(p.x,.035,p.z);dm.rotation.set(-Math.PI/2,0,Math.atan2(sm.t.x,sm.t.z)+Math.PI);dm.scale.set(1.1*r[2],7*r[2],1);dm.updateMatrix();rm.setMatrixAt(k,dm.matrix);rm.setColorAt(k,r[1])});G.add(noSh(rm));
  /* far skyline */if(o.skyline!==false)G.add(nr.skyline(o.cx||0,o.cz||0,o.R||Math.max(260,pa.len/4)));return G};
 nr.skyline=function(cx,cz,Rr){const N=LOWQ?90:180,box=new THREE.BoxGeometry(1,1,1,1,2,1);box.translate(0,.5,0);const m=towerMat(7);const im=new THREE.InstancedMesh(box,m,N),dm=new THREE.Object3D();
  for(let i=0;i<N;i++){const a=Math.random()*TAU,r=Rr+Math.random()*120;dm.position.set(cx+Math.cos(a)*r,0,cz+Math.sin(a)*r);dm.rotation.set(0,Math.random()*3,0);dm.scale.set(14+Math.random()*20,40+Math.random()*120,14+Math.random()*20);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)}S.add(noSh(im));return im};
/* ---------------- open city grid: streets on lines O+k*B, blocks between them ---------------- */
 nr.cityGrid=function(o){o=o||{};const n=o.n||6,B=o.B||70,w=o.w||8,O=-n*B/2,span=n*B,G=new THREE.Group();S.add(G);const dm=new THREE.Object3D();const refl=[];
  const ast=asphalt();ast.wrapS=ast.wrapT=THREE.RepeatWrapping;ast.repeat.set(span/14,span/14);const pud=puddle();pud.wrapS=pud.wrapT=THREE.RepeatWrapping;pud.repeat.set(span/40,span/40);
  const gnd=new THREE.Mesh(new THREE.PlaneGeometry(span+B*3,span+B*3),new THREE.MeshStandardMaterial({map:ast,roughnessMap:pud,roughness:1,metalness:.3,envMapIntensity:.55}));gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;G.add(gnd);
  const L=B-2*w,NB=(n+2)*(n+2);/* sidewalk slabs (one ring of blocks beyond the outer streets) */const slab=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1,1,2,1),new THREE.MeshStandardMaterial({color:0x221d30,roughness:.75,metalness:.1}),NB);
  const curbN=NB*4,curb=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1,2,1,1),glowM(0xffffff),curbN);let ci=0,si=0;
  const seeds=5,mats=[],lists=[];for(let i=0;i<seeds;i++){mats.push(towerMat(i));lists.push([])}const signs=[],beacons=[],strips=[];
  const isPark=(i,j)=>o.park&&o.park.some(q=>q[0]===i&&q[1]===j);
  for(let i=-1;i<=n;i++)for(let j=-1;j<=n;j++){const cx=O+(i+.5)*B,cz=O+(j+.5)*B,ring=i<0||j<0||i>=n||j>=n;dm.rotation.set(0,0,0);dm.position.set(cx,.12,cz);dm.scale.set(L,.24,L);dm.updateMatrix();slab.setMatrixAt(si++,dm.matrix);
   [[0,1],[0,-1],[1,0],[-1,0]].forEach((q,k)=>{dm.position.set(cx+q[0]*L/2,.2,cz+q[1]*L/2);dm.scale.set(q[0]?.18:L,.1,q[0]?L:.18);dm.updateMatrix();curb.setMatrixAt(ci,dm.matrix);curb.setColorAt(ci++,new THREE.Color((i+j+k)%2?PAL.cyan:PAL.magenta))});
   if(isPark(i,j))continue;
   const lots=2,ls=(L-3)/lots;for(let a=0;a<lots;a++)for(let b=0;b<lots;b++){if(Math.random()<.08)continue;const lx=cx-L/2+1.5+(a+.5)*ls,lz=cz-L/2+1.5+(b+.5)*ls;const ww=ls*(.72+Math.random()*.2),dd=ls*(.72+Math.random()*.2);
    const tall=Math.random()<(ring?.5:.3),h=tall?60+Math.random()*80:14+Math.random()*36;lists[(Math.random()*seeds)|0].push([lx,lz,ww,h,dd,0]);
    if(h>34&&Math.random()<.7)lists[(Math.random()*seeds)|0].push([lx,lz,ww*.62,h+6+Math.random()*16,dd*.62,0,h]);
    if(h>40)beacons.push(new V3(lx,h+(h>34?22:0)+1.5,lz));
    if(Math.random()<.6)strips.push([new V3(lx+(Math.random()<.5?-1:1)*ww/2,0,lz+(Math.random()<.5?-1:1)*dd/2),h,[PAL.cyan,PAL.magenta,PAL.purple,PAL.acid,PAL.amber][(Math.random()*5)|0]]);
    /* signs on faces that look onto a street */const fx=a===0?-1:1,fz=b===0?-1:1;[[fx,0],[0,fz]].forEach(f=>{if(Math.random()>(ring?.3:.62))return;const col=['#22e6ff','#ff2fd6','#9dff3c','#ffb13b','#8b5cff','#ff3b5c'][(Math.random()*6)|0],vert=Math.random()<.45;
     const p=new V3(lx+f[0]*(ww/2+.5),vert?7+Math.random()*9:4.5+Math.random()*9,lz+f[1]*(dd/2+.5));if(!vert){p.x+=f[1]*(Math.random()-.5)*ww*.4;p.z+=f[0]*(Math.random()-.5)*dd*.4}signs.push({p:p,face:new V3(f[0],0,f[1]),txt:SIGNS[(Math.random()*SIGNS.length)|0],col:col,vert:vert})})}}
  G.add(noSh(slab));curb.count=ci;G.add(noSh(curb));
  const box=new THREE.BoxGeometry(1,1,1,1,2,1);box.translate(0,.5,0);
  lists.forEach((Ls,i)=>{if(!Ls.length)return;const im=new THREE.InstancedMesh(box,mats[i],Ls.length);Ls.forEach((b,k)=>{dm.position.set(b[0],(b[6]||0)+.24,b[1]);dm.rotation.set(0,0,0);dm.scale.set(b[2],b[3]-(b[6]||0),b[4]);dm.updateMatrix();im.setMatrixAt(k,dm.matrix)});G.add(noSh(im))});
  const texC={};signs.forEach(sg=>{const k=sg.txt+sg.col+sg.vert;const t=texC[k]||(texC[k]=signTex(sg.txt,sg.col,sg.vert));const m=new THREE.Mesh(new THREE.PlaneGeometry(sg.vert?1.8:6,sg.vert?6:2.2),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,side:THREE.DoubleSide}));m.position.copy(sg.p);m.lookAt(sg.p.clone().add(sg.face));G.add(noSh(m));
   refl.push([sg.p.clone().addScaledVector(sg.face,w*.6),new THREE.Color(sg.col),1.3,sg.face.x?0:1])});
  if(strips.length){const sm=new THREE.InstancedMesh(new THREE.BoxGeometry(.25,1,.25,1,2,1),glowM(0xffffff),strips.length);strips.forEach((q,k)=>{dm.position.set(q[0].x,q[1]/2+.24,q[0].z);dm.rotation.set(0,0,0);dm.scale.set(1,q[1],1);dm.updateMatrix();sm.setMatrixAt(k,dm.matrix);sm.setColorAt(k,new THREE.Color(q[2]))});G.add(noSh(sm))}
  if(beacons.length){const bm=glowM(PAL.red);const bi=new THREE.InstancedMesh(new THREE.SphereGeometry(.55,8,6),bm,beacons.length);beacons.forEach((b,k)=>{dm.position.copy(b);dm.scale.setScalar(1);dm.rotation.set(0,0,0);dm.updateMatrix();bi.setMatrixAt(k,dm.matrix)});G.add(noSh(bi));nr._beacon=bm;
   const ant=new THREE.InstancedMesh(new THREE.CylinderGeometry(.06,.1,1,5),new THREE.MeshStandardMaterial({color:0x3a3550,metalness:.7,roughness:.4}),beacons.length);beacons.forEach((b,k)=>{dm.position.set(b.x,b.y-1.5,b.z);dm.scale.set(1,3,1);dm.updateMatrix();ant.setMatrixAt(k,dm.matrix)});G.add(noSh(ant))}
  /* lamps along every street, both sides */const LS=o.lampStep||24,lampPts=[];for(let k=0;k<=n;k++)for(let s=0;s<span;s+=LS){if((s%B)<w*1.6||(s%B)>B-w*1.6)continue;[-1,1].forEach(side=>{lampPts.push([O+k*B+side*(w-.7),O+s,side,'z']);lampPts.push([O+s,O+k*B+side*(w-.7),side,'x'])})}
  const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.12,6.5,6),new THREE.MeshStandardMaterial({color:0x2b2540,metalness:.6,roughness:.4}),lampPts.length),head=new THREE.InstancedMesh(new THREE.BoxGeometry(1.6,.14,.34,1,2,1),glowM(0xffffff),lampPts.length);
  lampPts.forEach((q,k)=>{const x=q[3]==='z'?q[0]:q[0],z=q[1];dm.rotation.set(0,0,0);dm.scale.set(1,1,1);dm.position.set(x,3.25,z);dm.updateMatrix();pole.setMatrixAt(k,dm.matrix);
   const hx=q[3]==='z'?x-q[2]*.75:x,hz=q[3]==='x'?z-q[2]*.75:z;dm.position.set(hx,6.4,hz);dm.rotation.set(0,q[3]==='z'?0:Math.PI/2,0);dm.updateMatrix();head.setMatrixAt(k,dm.matrix);const col=new THREE.Color(q[2]>0?PAL.magenta:PAL.cyan).lerp(new THREE.Color(0xffffff),.4);head.setColorAt(k,col);refl.push([new V3(hx,0,hz),col,.9,q[3]==='z'?1:0])});
  G.add(noSh(pole),noSh(head));
  /* lane dashes */const dashes=[];for(let k=0;k<=n;k++)for(let s=-B/2;s<span+B/2;s+=7){const m=((s%B)+B)%B;if(m<w+1||m>B-w-1)continue;dashes.push([O+k*B,O+s,0]);dashes.push([O+s,O+k*B,1])}
  const dash=new THREE.InstancedMesh(new THREE.PlaneGeometry(.18,2.4),glowM(0xe9e4ff,{transparent:true,opacity:.7}),dashes.length);dashes.forEach((q,k)=>{dm.position.set(q[0],.02,q[1]);dm.rotation.set(-Math.PI/2,0,q[2]?Math.PI/2:0);dm.scale.set(1,1,1);dm.updateMatrix();dash.setMatrixAt(k,dm.matrix)});G.add(noSh(dash));
  /* arches over a few street segments */const AM=[glowM(PAL.magenta),glowM(PAL.cyan),glowM(PAL.purple)];for(let k=0;k<(o.arches||10);k++){const ax=Math.random()<.5,line=(Math.random()*(n+1))|0,seg=(Math.random()*n)|0,p=ax?new V3(O+seg*B+B/2,0,O+line*B):new V3(O+line*B,0,O+seg*B+B/2);
   [0,1].forEach(e=>{const ar=new THREE.Mesh(new THREE.TorusGeometry(w+1-e*.6,.2,6,40,Math.PI),AM[(k+e)%3]);ar.position.copy(p);ar.position[ax?'x':'z']+=e*1.2;ar.rotation.y=ax?Math.PI/2:0;G.add(noSh(ar))});refl.push([p.clone(),new THREE.Color(AM[k%3].color),1.6,ax?0:1])}
  /* wet reflections */const rm=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:streak,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:.5}),refl.length);
  refl.forEach((r,k)=>{dm.position.set(r[0].x,.03,r[0].z);dm.rotation.set(-Math.PI/2,0,r[3]?0:Math.PI/2);dm.scale.set(1.2*r[2],7*r[2],1);dm.updateMatrix();rm.setMatrixAt(k,dm.matrix);rm.setColorAt(k,r[1])});G.add(noSh(rm));
  G.add(nr.skyline(0,0,span*.5+B*2));
  const city={n:n,B:B,w:w,O:O,span:span,g:G};
  city.node=(i,j)=>new V3(O+i*B,0,O+j*B);
  city.street=(x,z)=>{const ux=x-O,uz=z-O,kx=Math.round(ux/B),kz=Math.round(uz/B);return{dx:ux-kx*B,dz:uz-kz*B,kx:kx,kz:kz}};
  /* push a point (radius r) back onto the streets; returns the push normal or null */
  city.collide=function(p,r){r=r||1;const lim=w-r;let nx=0,nz=0;const lo=O-lim,hi=O+span+lim;if(p.x<lo){p.x=lo;nx=1}if(p.x>hi){p.x=hi;nx=-1}if(p.z<lo){p.z=lo;nz=1}if(p.z>hi){p.z=hi;nz=-1}
   const s=city.street(p.x,p.z);const ax=Math.abs(s.dx),az=Math.abs(s.dz);if(ax>lim&&az>lim){if(ax-lim<az-lim){const sg=Math.sign(s.dx);p.x-=sg*(ax-lim);nx=-sg}else{const sg=Math.sign(s.dz);p.z-=sg*(az-lim);nz=-sg}}return nx||nz?new V3(nx,0,nz):null};
  city.snap=function(p){/* nearest street point and the axis heading along it */const s=city.street(p.x,p.z);if(Math.abs(s.dx)<Math.abs(s.dz))return{p:new V3(O+s.kx*B,0,p.z),h:0};return{p:new V3(p.x,0,O+s.kz*B),h:Math.PI/2}};
  city.mapPaths=[];for(let k=0;k<=n;k++){city.mapPaths.push([[O+k*B,O],[O+k*B,O+span]]);city.mapPaths.push([[O,O+k*B],[O+span,O+k*B]])}
  city.randSpot=function(avoid,minD){for(let t=0;t<60;t++){const ax=Math.random()<.5,line=(Math.random()*(n+1))|0,f=.25+Math.random()*.5,seg=(Math.random()*n)|0;const p=ax?new V3(O+(seg+f)*B,0,O+line*B):new V3(O+line*B,0,O+(seg+f)*B);if(!avoid||p.distanceTo(avoid)>=(minD||0))return p}return new V3(O,0,O)};
  return city};

 /* ---------------- traffic cars that wander a city grid ---------------- */
 let npcGeo=null;const npcMats={};
 nr.npc=function(col){if(!npcGeo){const sh=new THREE.Shape();[[-2.05,.3],[-2.1,.75],[-1.2,.85],[-.6,1.32],[.6,1.34],[1.25,.9],[2.05,.72],[2.1,.3]].forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));sh.lineTo(-2.05,.3);
   const g=new THREE.ExtrudeGeometry(sh,{depth:1.6,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:2});g.translate(0,0,-.8);g.rotateY(-Math.PI/2);const wg=new THREE.CylinderGeometry(.34,.34,.26,14);wg.rotateZ(Math.PI/2);
   npcGeo={body:g,wheel:wg,bar:new THREE.BoxGeometry(1.5,.08,.05,2,1,1),hl:new THREE.BoxGeometry(.4,.07,.05,2,1,1),win:new THREE.BoxGeometry(1.5,.38,2.2,1,1,2)}}
  const k=col.toString(16);const m=npcMats[k]||(npcMats[k]=new THREE.MeshStandardMaterial({color:col,metalness:.7,roughness:.32}));const dark=npcMats.d||(npcMats.d=new THREE.MeshStandardMaterial({color:0x0a0d16,metalness:.9,roughness:.12})),tire=npcMats.t||(npcMats.t=new THREE.MeshStandardMaterial({color:0x111116,roughness:.8}));
  const tl=npcMats.tl||(npcMats.tl=glowM(0xff2238)),hl=npcMats.hl||(npcMats.hl=glowM(0xe8f6ff));
  const g=new THREE.Group();g.add(new THREE.Mesh(npcGeo.body,m));const wn=new THREE.Mesh(npcGeo.win,dark);wn.position.set(0,1.08,.05);g.add(wn);[[.86,1.3],[-.86,1.3],[.86,-1.3],[-.86,-1.3]].forEach(q=>{const w=new THREE.Mesh(npcGeo.wheel,tire);w.position.set(q[0],.34,q[1]);g.add(w)});
  const t=new THREE.Mesh(npcGeo.bar,tl);t.position.set(0,.68,-2.16);g.add(noSh(t));[-.6,.6].forEach(x=>{const h=new THREE.Mesh(npcGeo.hl,hl);h.position.set(x,.62,2.14);g.add(noSh(h))});S.add(g);return g};
 nr.traffic=function(city,N){const cols=[0xd8dbe6,0x1d2a44,0x6b1430,0x23203a,0xc7a43a,0x2c6e8f,0x111111,0x8e8e9a],list=[];
  for(let q=0;q<N;q++){const i=(Math.random()*(city.n+1))|0,j=(Math.random()*(city.n+1))|0;const c={g:nr.npc(cols[q%cols.length]),a:[i,j],b:null,t:0,v:9+Math.random()*7,hit:0};pick(c);c.t=Math.random();list.push(c)}
  function pick(c){const o=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>{const x=c.a[0]+d[0],y=c.a[1]+d[1];if(x<0||y<0||x>city.n||y>city.n)return false;if(c.p&&x===c.p[0]&&y===c.p[1])return false;return true});const d=o[(Math.random()*o.length)|0];c.b=[c.a[0]+d[0],c.a[1]+d[1]];c.t=0}
  const A=new V3(),Bv=new V3();
  list.step=function(dt){list.forEach(c=>{if(c.hit>0){c.hit-=dt}else c.t+=c.v*dt/city.B;if(c.t>=1){c.p=c.a;c.a=c.b;pick(c)}A.copy(city.node(c.a[0],c.a[1]));Bv.copy(city.node(c.b[0],c.b[1]));const dx=Math.sign(Bv.x-A.x),dz=Math.sign(Bv.z-A.z);
   c.g.position.copy(A).lerp(Bv,c.t);c.g.position.x+=-dz*3.6;c.g.position.z+=dx*3.6;/* ease the corners */const h=Math.atan2(dx,dz);let dh=h-c.g.rotation.y;dh=Math.atan2(Math.sin(dh),Math.cos(dh));c.g.rotation.y+=dh*Math.min(1,dt*8)})};
  return list};


 /* ---------------- hero car ---------------- */
 nr.car=function(o){o=o||{};const body=o.color!=null?o.color:0x1b1530,acc=o.accent!=null?o.accent:PAL.cyan,g=new THREE.Group(),rig=new THREE.Group();g.add(rig);
  const paint=new THREE.MeshStandardMaterial({color:body,metalness:.75,roughness:.28}),dark=new THREE.MeshStandardMaterial({color:0x0b0b12,metalness:.5,roughness:.45}),glass=new THREE.MeshStandardMaterial({color:0x0a1022,metalness:.95,roughness:.08});
  /* side profile, extruded across the width */const sh=new THREE.Shape();const P2=[[-2.2,.32],[-2.25,.62],[-2.0,.8],[-1.1,.86],[-.55,1.18],[.45,1.22],[1.25,.92],[2.05,.66],[2.25,.5],[2.2,.3]];sh.moveTo(P2[0][0],P2[0][1]);P2.slice(1).forEach(p=>sh.lineTo(p[0],p[1]));sh.lineTo(-2.2,.32);
  const bg=new THREE.ExtrudeGeometry(sh,{depth:1.7,bevelEnabled:true,bevelThickness:.12,bevelSize:.1,bevelSegments:3,curveSegments:4});bg.translate(0,0,-.85);bg.rotateY(-Math.PI/2);const bm=new THREE.Mesh(bg,paint);rig.add(bm);
  const gs=new THREE.Shape();[[-1.05,.86],[-.52,1.16],[.42,1.2],[1.1,.93],[-1.05,.86]].forEach((p,i)=>i?gs.lineTo(p[0],p[1]):gs.moveTo(p[0],p[1]));const gg=new THREE.ExtrudeGeometry(gs,{depth:1.42,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2});gg.translate(0,.03,-.71);gg.rotateY(-Math.PI/2);rig.add(new THREE.Mesh(gg,glass));
  /* louvers, spoiler, splitter */for(let i=0;i<5;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(1.3,.03,.08,1,1,2),dark);l.position.set(0,.98-i*.055,-1.15-i*.17);l.rotation.x=-.35;rig.add(l)}
  const wing=new THREE.Mesh(new THREE.BoxGeometry(1.9,.05,.42,2,1,1),paint);wing.position.set(0,1.12,-2.05);wing.rotation.x=.08;rig.add(wing);[-.6,.6].forEach(x=>{const st=new THREE.Mesh(new THREE.BoxGeometry(.06,.36,.16,1,2,1),dark);st.position.set(x,.92,-2.0);rig.add(st)});
  const spl=new THREE.Mesh(new THREE.BoxGeometry(1.95,.05,.3,2,1,1),dark);spl.position.set(0,.27,2.25);rig.add(spl);
  /* lights */const tail=new THREE.Mesh(new THREE.BoxGeometry(1.86,.07,.05,2,1,1),glowM(PAL.red));tail.position.set(0,.74,-2.33);rig.add(noSh(tail));
  const headM=glowM(0xdffbff);[-1,1].forEach(s=>{const hl=new THREE.Mesh(new THREE.BoxGeometry(.5,.05,.05,2,1,1),headM);hl.position.set(s*.62,.62,2.3);hl.rotation.y=s*-.12;rig.add(noSh(hl))});
  const sideM=glowM(acc);[-1,1].forEach(s=>{const sl=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,3.1,1,1,2),sideM);sl.position.set(s*1.0,.36,0);rig.add(noSh(sl))});
  const under=new THREE.Mesh(new THREE.PlaneGeometry(3.2,5.6),new THREE.MeshBasicMaterial({map:grad,color:acc,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));under.rotation.x=-Math.PI/2;under.position.y=.03;g.add(noSh(under));
  /* wheels */const wheels=[];const tireG=new THREE.CylinderGeometry(.36,.36,.3,22);tireG.rotateZ(Math.PI/2);const rimG=new THREE.CylinderGeometry(.25,.25,.32,14);rimG.rotateZ(Math.PI/2);const ringG=new THREE.TorusGeometry(.27,.025,6,22);ringG.rotateY(Math.PI/2);
  const tireM=new THREE.MeshStandardMaterial({color:0x0d0d10,roughness:.85}),rimM=new THREE.MeshStandardMaterial({color:0x6f7384,metalness:.9,roughness:.25}),ringM=glowM(acc);
  [[.9,1.38],[-.9,1.38],[.9,-1.38],[-.9,-1.38]].forEach((q,i)=>{const piv=new THREE.Group();piv.position.set(q[0],.36,q[1]);rig.add(piv);const sp=new THREE.Group();piv.add(sp);sp.add(new THREE.Mesh(tireG,tireM));sp.add(new THREE.Mesh(rimG,rimM));const rg=new THREE.Mesh(ringG,ringM);rg.position.x=q[0]>0?.16:-.16;sp.add(noSh(rg));
   for(let k=0;k<5;k++){const spk=new THREE.Mesh(new THREE.BoxGeometry(.33,.04,.05,1,1,2),rimM);spk.rotation.x=k/5*Math.PI;spk.position.x=q[0]>0?.12:-.12;sp.add(spk)}wheels.push({piv:piv,sp:sp,front:i<2,x:q[0]})});
  /* nitro flames */const fl=[];const fm=new THREE.MeshBasicMaterial({map:grad,color:0xff4fe6,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});const core=new THREE.MeshBasicMaterial({color:0xffa6f4,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
  [-.42,.42].forEach(x=>{const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.18,12),new THREE.MeshStandardMaterial({color:0x8a8fa0,metalness:1,roughness:.2}));pipe.rotation.x=Math.PI/2;pipe.position.set(x,.42,-2.34);rig.add(pipe);
   const fg=new THREE.Group();fg.position.set(x,.42,-2.42);const c1=new THREE.Mesh(new THREE.ConeGeometry(.16,1,12,1,true),fm);c1.rotation.x=-Math.PI/2;c1.position.z=-.5;fg.add(c1);const c2=new THREE.Mesh(new THREE.ConeGeometry(.07,.7,10,1,true),core);c2.rotation.x=-Math.PI/2;c2.position.z=-.35;fg.add(c2);rig.add(noSh(fg));fg.traverse(m=>m.userData.mivS=1);fl.push(fg)});
  g.userData.car=1;S.add(g);
  const car={g:g,rig:rig,wheels:wheels,flames:fl,tail:tail,under:under,acc:acc,steer:0,roll:0,pitch:0,spin:0};
  car.update=function(dt,st){/* st: {speed, steer, throttle, brake, nitro, slip, yaw} */const v=st.speed||0;car.spin+=v*dt/.36;car.steer+=((st.steer||0)*.5-car.steer)*Math.min(1,dt*10);
   wheels.forEach(w=>{w.sp.rotation.x=car.spin;if(w.front)w.piv.rotation.y=car.steer});
   const tr=-(st.yaw||0)*v*.012+(st.slip||0)*.08,tp=(st.brake?.035:0)-(st.throttle||0)*.02-(st.nitro?.03:0);car.roll+=(clamp(tr,-.1,.1)-car.roll)*Math.min(1,dt*6);car.pitch+=(tp-car.pitch)*Math.min(1,dt*6);rig.rotation.set(car.pitch,0,car.roll);rig.position.y=Math.sin(performance.now()/90)*.004*Math.min(1,v/20);
   const th=st.throttle||0,ni=st.nitro?1:0;fl.forEach((f,i)=>{const k=ni?2.6+Math.random()*.9:.2+th*.55*(.7+Math.random()*.5);const r=ni?1.5:.55+th*.35;f.scale.set(r,r,k);f.visible=th>.3||ni});fm.color.setHex(ni?0xff4fe6:0x8b5cff);
   tail.material.color.setHex(st.brake?0xff5060:0xd0182b);tail.scale.y=st.brake?1.6:1;under.material.opacity=.65+Math.sin(performance.now()/180)*.15};
  return car};

 /* ---------------- arcade driving model ---------------- */
 nr.drive=function(o){o=Object.assign({acc:16,top:62,rev:-12,grip:7.5,drift:1.25,turn:2.3,drag:.0016,roll:.9,nitroAcc:16,nitroTop:24},o||{});
  const d={x:0,z:0,h:0,vx:0,vz:0,yaw:0,speed:0,vF:0,vL:0,slip:0,nitro:1,boost:false,drifting:false,gear:1,rpm:1000,o:o,hand:false,tcs:false,abs:false,driftT:0};
  d.step=function(dt,inp){const fx=Math.sin(d.h),fz=Math.cos(d.h),lx=Math.cos(d.h),lz=-Math.sin(d.h);let vF=d.vx*fx+d.vz*fz,vL=d.vx*lx+d.vz*lz;
   d.boost=!!inp.nitro&&d.nitro>.02&&vF>2;const top=o.top+(d.boost?o.nitroTop:0)+(inp.topAdd||0);let a=0;
   if(inp.throttle>0){a=inp.throttle*o.acc*(1-Math.max(0,vF)/top*.85)*(vF<0?2:1);if(d.boost)a+=o.nitroAcc}
   if(inp.brake>0){if(vF>.5)a-=inp.brake*o.acc*1.9;else a-=inp.brake*o.acc*.6}
   if(vF<o.rev&&a<0)a=0;vF+=a*dt;vF-=(o.drag*vF*Math.abs(vF)+o.roll*Math.sign(vF)*(inp.throttle?0:.6))*dt;if(Math.abs(vF)<.05&&!inp.throttle&&!inp.brake)vF=0;
   d.hand=!!inp.hand;const sp=Math.hypot(vF,vL);const grip=(d.hand?o.drift:o.grip)*(inp.gripK||1);vL*=Math.exp(-grip*dt);
   const sf=clamp(vF/7,-1,1)*(1/(1+Math.abs(vF)*.012));let yawT=-(inp.steer||0)*o.turn*sf*(d.hand?1.45:1);if(d.drifting)yawT*=1.15;d.yaw+=(yawT-d.yaw)*Math.min(1,dt*(d.hand?6:9));d.h+=d.yaw*dt;
   /* sliding: a hard turn at speed (or the handbrake) pushes the tail out */if((d.hand||Math.abs(inp.steer||0)>.6)&&vF>14)vL+=-d.yaw*vF*dt*(d.hand?.55:.18);
   if(d.boost)d.nitro=Math.max(0,d.nitro-dt*.32);else d.nitro=Math.min(1,d.nitro+dt*(d.drifting?.2:.05));
   const nfx=Math.sin(d.h),nfz=Math.cos(d.h),nlx=Math.cos(d.h),nlz=-Math.sin(d.h);d.vx=nfx*vF+nlx*vL;d.vz=nfz*vF+nlz*vL;d.x+=d.vx*dt;d.z+=d.vz*dt;
   d.vF=vF;d.vL=vL;d.speed=sp;d.slip=Math.atan2(vL,Math.max(1,Math.abs(vF)));const was=d.drifting;d.drifting=Math.abs(d.slip)>.2&&sp>11;if(d.drifting)d.driftT+=dt;else d.driftT=0;
   const kmh=Math.abs(vF)*3.6,GB=[0,40,75,110,150,195,260];let gr=1;while(gr<6&&kmh>GB[gr])gr++;d.gear=vF<-.5?'R':gr;const lo=GB[gr-1],hi=GB[gr];d.rpm=Math.round(1000+clamp((kmh-lo)/(hi-lo),0,1)*6800*(gr===1?1:.85)+(gr>1?900:0)+(inp.throttle&&kmh<5?2500:0));
   d.tcs=inp.throttle&&vF<18&&inp.throttle>.8;d.abs=inp.brake&&vF>12;return{driftStart:!was&&d.drifting,driftEnd:was&&!d.drifting}};
  d.place=(x,z,h)=>{d.x=x;d.z=z;d.h=h;d.vx=d.vz=0;d.yaw=0};return d};

 /* ---------------- chase camera ---------------- */
 const cam={p:new V3(),v:new V3(),l:new V3(),init:false,fov:65,roll:0};nr.cam=cam;
 cam.chase=function(car,dt,o){o=o||{};const d=o.dist||6.2,hgt=o.h||2.1,sp=clamp(nr.speed,0,1),ni=nr.nitro;const g=car.g,h=g.rotation.y;const fx=Math.sin(h),fz=Math.cos(h);
  const tp=new V3(g.position.x-fx*(d+sp*1.2),g.position.y+hgt+sp*.25,g.position.z-fz*(d+sp*1.2));if(!cam.init){cam.p.copy(tp);cam.v.set(0,0,0);cam.l.copy(g.position);cam.pt=tp.clone();cam.init=true}
  const vt=tp.clone().sub(cam.pt).divideScalar(Math.max(dt,1e-3));cam.pt.copy(tp);if(vt.length()>120)vt.set(0,0,0);
  const k=o.k||30,dmp=2*Math.sqrt(k);const ax=(tp.x-cam.p.x)*k-(cam.v.x-vt.x)*dmp,ay=(tp.y-cam.p.y)*k-(cam.v.y-vt.y)*dmp,az=(tp.z-cam.p.z)*k-(cam.v.z-vt.z)*dmp;cam.v.x+=ax*dt;cam.v.y+=ay*dt;cam.v.z+=az*dt;cam.p.addScaledVector(cam.v,dt);
  const lt=new V3(g.position.x+fx*4.5,g.position.y+.9,g.position.z+fz*4.5);cam.l.lerp(lt,Math.min(1,dt*12));C.position.copy(cam.p);
  if(ni>0){C.position.x+=(Math.random()-.5)*.05*ni;C.position.y+=(Math.random()-.5)*.05*ni}C.lookAt(cam.l);
  cam.roll+=((o.yaw||0)*-.05*Math.min(1,sp*1.5)-cam.roll)*Math.min(1,dt*4);C.rotateZ(cam.roll);
  const ft=(o.fov0||65)+sp*17+ni*10;cam.fov+=(ft-cam.fov)*Math.min(1,dt*4);if(Math.abs(C.fov-cam.fov)>.02){C.fov=cam.fov;C.updateProjectionMatrix()}};
 cam.reset=()=>{cam.init=false};
 nr.fov=function(dt,base){const ft=(base||65)+clamp(nr.speed,0,1)*17+nr.nitro*10;cam.fov+=(ft-cam.fov)*Math.min(1,dt*4);if(Math.abs(C.fov-cam.fov)>.02){C.fov=cam.fov;C.updateProjectionMatrix()}};
 nr.gearbox=function(kmh,th){const GB=[0,40,75,110,150,195,260];let g=1;while(g<6&&kmh>GB[g])g++;const lo=GB[g-1],hi=GB[g];return{gear:g,rpm:Math.round(1000+clamp((kmh-lo)/(hi-lo),0,1)*6800*(g===1?1:.85)+(g>1?900:0)+(th&&kmh<5?2500:0))}};
 nr.ghostify=function(car,col){car.g.traverse(m=>{if(m.material){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=Math.min(m.material.opacity,.28);m.material.depthWrite=false;if(m.material.color&&col!=null)m.material.color.setHex(col)}m.userData.mivS=1;m.castShadow=false})};

 /* ---------------- sparks and tyre trails ---------------- */
 const SPN=160,spG=new THREE.BoxGeometry(.04,.04,.4,1,1,2),spM=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});let spI=null,spk=[],spi=0;const dmS=new THREE.Object3D();
 nr.sparks=function(p,v,col,n){if(!spI){spI=new THREE.InstancedMesh(spG,spM,SPN);spI.frustumCulled=false;noSh(spI);S.add(spI);for(let i=0;i<SPN;i++){spk.push({p:new V3(),v:new V3(),l:0});dmS.position.set(0,-99,0);dmS.updateMatrix();spI.setMatrixAt(i,dmS.matrix);spI.setColorAt(i,new THREE.Color(0))}}
  for(let k=0;k<(n||3);k++){const s=spk[spi=(spi+1)%SPN];s.p.copy(p);s.v.set(v.x+(Math.random()-.5)*4,1+Math.random()*2.5,v.z+(Math.random()-.5)*4);s.l=.25+Math.random()*.35;spI.setColorAt(spi,new THREE.Color(col||0xffc46b))}spI.instanceColor.needsUpdate=true};
 const TRN=LOWQ?120:260,trG=new THREE.PlaneGeometry(.26,.7);trG.rotateX(-Math.PI/2);const trM=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});let trI=null,trs=[],tri=0;const tcol=new THREE.Color();
 nr.trail=function(p,h,col){if(!trI){trI=new THREE.InstancedMesh(trG,trM,TRN);trI.frustumCulled=false;noSh(trI);S.add(trI);for(let i=0;i<TRN;i++){trs.push({l:0,c:new THREE.Color()});dmS.position.set(0,-99,0);dmS.updateMatrix();trI.setMatrixAt(i,dmS.matrix);trI.setColorAt(i,tcol.set(0))}}
  const i=tri=(tri+1)%TRN;dmS.position.set(p.x,.04,p.z);dmS.rotation.set(0,h,0);dmS.scale.set(1,1,1);dmS.updateMatrix();trI.setMatrixAt(i,dmS.matrix);trI.instanceMatrix.needsUpdate=true;trs[i].l=2.4;trs[i].c.set(col||PAL.magenta)};
 function stepFx(dt){if(spI){let any=false;for(let i=0;i<SPN;i++){const s=spk[i];if(s.l<=0)continue;any=true;s.l-=dt;s.v.y-=14*dt;s.p.addScaledVector(s.v,dt);if(s.p.y<.03){s.p.y=.03;s.v.y*=-.3}dmS.position.copy(s.p);dmS.lookAt(s.p.x+s.v.x,s.p.y+s.v.y,s.p.z+s.v.z);dmS.scale.setScalar(s.l>0?1:0);if(s.l<=0)dmS.position.y=-99;dmS.updateMatrix();spI.setMatrixAt(i,dmS.matrix)}if(any)spI.instanceMatrix.needsUpdate=true}
  if(trI){let any=false;for(let i=0;i<TRN;i++){const t=trs[i];if(t.l<=0)continue;any=true;t.l-=dt;trI.setColorAt(i,tcol.copy(t.c).multiplyScalar(Math.max(0,t.l/2.4)*.8))}if(any)trI.instanceColor.needsUpdate=true}}

 /* ---------------- audio: engine, nitro, tyres ---------------- */
 const au={on:false};nr.audio=au;
 au.start=function(){if(au.on)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o1=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o1.type='sawtooth';o2.type='square';o2.detune.value=-12;f.type='lowpass';f.frequency.value=600;g.gain.value=0;o1.connect(f);o2.connect(f);f.connect(g);g.connect(AC.destination);o1.start();o2.start();
  const n=AC.sampleRate*2,buf=AC.createBuffer(1,n,AC.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<n;i++)ch[i]=Math.random()*2-1;const mkN=(type,fr,q)=>{const s=AC.createBufferSource();s.buffer=buf;s.loop=true;const fi=AC.createBiquadFilter();fi.type=type;fi.frequency.value=fr;fi.Q.value=q;const gg=AC.createGain();gg.gain.value=0;s.connect(fi);fi.connect(gg);gg.connect(AC.destination);s.start();return{g:gg,f:fi}};
  au.o1=o1;au.o2=o2;au.f=f;au.g=g;au.sc=mkN('bandpass',2100,6);au.ni=mkN('highpass',1800,.7);au.wind=mkN('lowpass',500,.5);au.on=true}catch(e){}};
 au.set=function(rpm,th,slip,ni,spd){if(!au.on)return;const t=AC.currentTime,off=muted||paused;const fr=28+rpm/60*.55;au.o1.frequency.setTargetAtTime(fr,t,.04);au.o2.frequency.setTargetAtTime(fr*2.01,t,.04);au.f.frequency.setTargetAtTime(380+th*1700+rpm*.05,t,.06);
  au.g.gain.setTargetAtTime(off?0:.035+th*.045,t,.06);au.sc.g.gain.setTargetAtTime(off?0:clamp(slip,0,1)*.11,t,.05);au.sc.f.frequency.setTargetAtTime(1700+clamp(slip,0,1)*900,t,.05);au.ni.g.gain.setTargetAtTime(off?0:ni*.07,t,.08);au.wind.g.gain.setTargetAtTime(off?0:clamp(spd,0,1)*.05,t,.2)};
 au.stop=function(){if(au.on)au.set(800,0,0,0,0)};
 nr.chime=function(){beep(880,.09,'triangle',.07);setTimeout(()=>beep(1320,.12,'triangle',.07),80);setTimeout(()=>beep(1760,.18,'sine',.06),170)};

 /* ---------------- HUD: tach, minimap, drift panel, compass, dispatch ---------------- */
 let hudEl=null;const H={};nr.hud=H;
 H.make=function(o){o=o||{};if(hudEl)return H;const css=document.createElement('style');css.textContent=
  '#nrh{position:fixed;inset:0;pointer-events:none;z-index:4;font-family:Geist,system-ui,sans-serif;color:#e8f6ff}#nrh .tach{position:absolute;right:18px;bottom:18px;width:178px;height:178px}#nrh .tach svg{width:100%;height:100%;filter:drop-shadow(0 0 6px #22e6ff66)}'+
  '#nrh .spd{position:absolute;left:0;right:0;top:56px;text-align:center;font:700 40px/1 Geist Mono,monospace;color:#fff;text-shadow:0 0 12px #22e6ffaa}#nrh .unit{position:absolute;left:0;right:0;top:100px;text-align:center;font:600 10px Geist;letter-spacing:.2em;color:#8fdcff}#nrh .gear{position:absolute;left:0;right:0;top:118px;text-align:center;font:700 15px Geist Mono,monospace;color:#ff5af0}'+
  '#nrh .nb{position:absolute;right:30px;bottom:6px;width:118px;height:6px;border-radius:3px;background:#ffffff18;overflow:hidden}#nrh .nb i{display:block;height:100%;width:50%;background:linear-gradient(90deg,#8b5cff,#ff2fd6);box-shadow:0 0 10px #ff2fd6}#nrh .bdg{position:absolute;right:200px;bottom:22px;display:flex;flex-direction:column;gap:6px}#nrh .bdg span{font:700 10px Geist Mono,monospace;padding:3px 6px;border:1px solid #ffffff2a;border-radius:4px;color:#ffffff55}#nrh .bdg span.on{color:#ffb13b;border-color:#ffb13b;box-shadow:0 0 8px #ffb13b88}'+
  '#nrh .map{position:absolute;left:18px;bottom:18px;width:156px;height:156px;border-radius:50%;overflow:hidden;border:1px solid #22e6ff55;box-shadow:0 0 18px #22e6ff33,inset 0 0 30px #000;background:#0a0716cc}#nrh .map canvas{width:100%;height:100%}'+
  '#nrh .drift{position:absolute;left:18px;top:16px;display:flex;gap:12px;align-items:center;padding:10px 14px 10px 10px;background:#0a0716b8;border:1px solid #ff2fd655;border-radius:10px;box-shadow:0 0 16px #ff2fd622}#nrh .ring{width:54px;height:54px}#nrh .drift b{display:block;font:700 22px Geist Mono,monospace;color:#fff}#nrh .drift small{display:block;font:600 10px Geist;letter-spacing:.14em;color:#ff8bef;text-transform:uppercase}#nrh .drift em{font-style:normal;color:#9aa;font:500 11px Geist Mono,monospace}'+
  '#nrh .cmp{position:absolute;left:50%;top:14px;transform:translateX(-50%);width:min(420px,60vw);height:34px;border-radius:8px;background:#0a0716b8;border:1px solid #ffb13b55;overflow:hidden;box-shadow:0 0 14px #ffb13b22}#nrh .cmp .t{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:8px;font:700 12px Geist Mono,monospace;letter-spacing:.12em;color:#ffd38a}#nrh .cmp .mk{position:absolute;top:4px;bottom:4px;width:3px;background:#ffb13b;box-shadow:0 0 8px #ffb13b;border-radius:2px}#nrh .cmp .tk{position:absolute;bottom:0;width:1px;height:6px;background:#ffffff33}'+
  '#nrh .toast{position:absolute;right:18px;top:16px;width:min(330px,44vw);background:#0a0716e0;border:1px solid #22e6ff66;border-left:3px solid #22e6ff;border-radius:8px;padding:10px 12px;transform:translateX(120%);transition:transform .35s cubic-bezier(.2,.9,.2,1);box-shadow:0 0 22px #22e6ff22}#nrh .toast.on{transform:none}#nrh .toast .hd{display:flex;justify-content:space-between;font:700 10px Geist Mono,monospace;letter-spacing:.12em;color:#22e6ff}#nrh .toast .fr{font:700 13px Geist;color:#ff8bef;margin:6px 0 4px}#nrh .toast .tx{font:500 13px/1.4 Geist Mono,monospace;color:#e8f6ff;min-height:36px}'+
  '#nrh .big{position:absolute;left:50%;top:30%;transform:translate(-50%,-50%);font:900 clamp(34px,8vw,84px)/1 Geist,system-ui;letter-spacing:-.02em;color:#fff;text-shadow:0 0 24px #ff2fd6,0 0 6px #fff;opacity:0;text-align:center}#nrh .big small{display:block;font:600 14px Geist Mono,monospace;letter-spacing:.14em;color:#8fdcff;text-shadow:none;margin-top:8px}#nrh .big.on{animation:nrb 1.5s ease-out forwards}@keyframes nrb{0%{opacity:0;transform:translate(-50%,-40%) scale(.8)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.05)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-58%)}}'+
  '@media (max-width:640px),(max-height:480px){#nrh .tach{width:120px;height:120px;right:8px;bottom:auto;top:52px}#nrh .spd{top:36px;font-size:26px}#nrh .unit{top:64px}#nrh .gear{top:78px;font-size:12px}#nrh .nb{right:14px;top:176px;bottom:auto;width:96px}#nrh .bdg{display:none}#nrh .map{width:96px;height:96px;left:8px;top:52px;bottom:auto}#nrh .drift{top:auto;bottom:118px;left:8px;padding:6px 10px 6px 6px}#nrh .ring{width:38px;height:38px}#nrh .drift b{font-size:16px}#nrh .cmp{top:8px;height:28px}#nrh .toast{top:auto;bottom:118px;right:8px;width:56vw}}@media (max-height:480px) and (min-width:641px){#nrh .tach{top:34px;transform:scale(.84);transform-origin:100% 0}#nrh .nb{top:138px}#nrh .toast{width:min(330px,44vw);top:16px;bottom:auto}}';document.head.appendChild(css);
  hudEl=document.createElement('div');hudEl.id='nrh';const TAU2=2*Math.PI*70;
  hudEl.innerHTML='<div class="tach"><svg viewBox="0 0 180 180"><circle cx="90" cy="90" r="70" fill="#0a0716cc" stroke="#ffffff14" stroke-width="2"/><circle class="bg" cx="90" cy="90" r="70" fill="none" stroke="#ffffff1c" stroke-width="9" stroke-dasharray="'+(TAU2*.75)+' '+TAU2+'" transform="rotate(135 90 90)"/><circle class="rl" cx="90" cy="90" r="70" fill="none" stroke="#ff2a3d" stroke-width="9" stroke-dasharray="'+(TAU2*.12)+' '+TAU2+'" stroke-dashoffset="'+(-TAU2*.63)+'" transform="rotate(135 90 90)" opacity=".55"/><circle class="rpm" cx="90" cy="90" r="70" fill="none" stroke="#22e6ff" stroke-width="9" stroke-linecap="round" stroke-dasharray="0 '+TAU2+'" transform="rotate(135 90 90)"/></svg><div class="spd">0</div><div class="unit">KM/H</div><div class="gear">AUTO · 1</div></div>'+
   '<div class="nb"><i></i></div><div class="bdg"><span class="tcs">TCS</span><span class="abs">ABS</span></div>'+(o.map!==false?'<div class="map"><canvas width="240" height="240"></canvas></div>':'')+(o.drift?'<div class="drift"><svg class="ring" viewBox="0 0 60 60"><circle cx="30" cy="30" r="25" fill="none" stroke="#ffffff1c" stroke-width="5"/><circle class="mr" cx="30" cy="30" r="25" fill="none" stroke="#ff2fd6" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 158" transform="rotate(-90 30 30)"/><text class="mx" x="30" y="36" text-anchor="middle" fill="#fff" font-family="Geist Mono,monospace" font-weight="700" font-size="16">x1</text></svg><div><small>Drift</small><b class="dc">0</b><em class="db">combo 0 · best 0</em></div></div>':'')+
   (o.compass?'<div class="cmp"><div class="tks"></div><div class="mk"></div><div class="t">—</div></div>':'')+'<div class="toast"><div class="hd"><span class="ln">INCOMING</span><span>●</span></div><div class="fr"></div><div class="tx"></div></div><div class="big"></div>';
  document.body.appendChild(hudEl);H.el=hudEl;H.rpmC=hudEl.querySelector('.rpm');H.TAU2=TAU2;H.spd=hudEl.querySelector('.spd');H.gear=hudEl.querySelector('.gear');H.nb=hudEl.querySelector('.nb i');H.tcs=hudEl.querySelector('.tcs');H.abs=hudEl.querySelector('.abs');
  H.cv=hudEl.querySelector('.map canvas');H.dc=hudEl.querySelector('.dc');H.db=hudEl.querySelector('.db');H.mr=hudEl.querySelector('.mr');H.mx=hudEl.querySelector('.mx');H.cmp=hudEl.querySelector('.cmp');H.toastEl=hudEl.querySelector('.toast');H.bigEl=hudEl.querySelector('.big');
  if(H.cmp){const tk=H.cmp.querySelector('.tks');for(let i=0;i<24;i++){const t=document.createElement('i');t.className='tk';t.style.left=(i/24*100)+'%';tk.appendChild(t)}}
  const h2=document.getElementById('hud2');if(h2)h2.style.visibility='hidden';return H};
 H.show=function(v){if(hudEl)hudEl.style.display=v?'block':'none'};
 H.set=function(d){if(!hudEl)return;const k=clamp((d.rpm-800)/7800,0,1);H.rpmC.setAttribute('stroke-dasharray',(H.TAU2*.75*k)+' '+H.TAU2);H.rpmC.setAttribute('stroke',k>.84?'#ff2a3d':d.nitro?'#ff2fd6':'#22e6ff');H.spd.textContent=Math.round(d.kmh);H.gear.textContent=(d.gear==='R'?'R':'AUTO · '+d.gear);H.nb.style.width=Math.round(d.charge*100)+'%';H.tcs.className='tcs'+(d.tcs?' on':'');H.abs.className='abs'+(d.abs?' on':'')};
 /* map: pts = [[x,z]...] closed polyline, or a draw(ctx, worldToMap) callback */
 let mapBase=null;H.mapPath=function(paths,scale,w){if(!H.cv)return;mapBase={paths:paths,scale:scale||1.4,w:w}};
 H.map=function(px,pz,h,tgt,extra){if(!H.cv||!mapBase)return;const x=H.cv.getContext('2d'),W=240,sc=mapBase.scale;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,W);x.translate(W/2,W/2);x.rotate(h+Math.PI);x.scale(sc,sc);x.translate(-px,-pz);
  x.strokeStyle='#2c2448';x.lineWidth=mapBase.w||14;x.lineCap='round';x.lineJoin='round';mapBase.paths.forEach(pp=>{x.beginPath();pp.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke()});x.strokeStyle='#22e6ff88';x.lineWidth=2/sc;mapBase.paths.forEach(pp=>{x.beginPath();pp.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke()});
  if(extra)extra(x,sc);x.setTransform(1,0,0,1,0,0);
  if(tgt){const dx=tgt[0]-px,dz=tgt[1]-pz,c=Math.cos(h+Math.PI),s=Math.sin(h+Math.PI);let mx=(dx*c-dz*s)*sc,my=(dx*s+dz*c)*sc;const L=Math.hypot(mx,my),R2=W/2-14;if(L>R2){mx*=R2/L;my*=R2/L}x.fillStyle='#ffb13b';x.shadowColor='#ffb13b';x.shadowBlur=12;x.beginPath();x.arc(W/2+mx,W/2+my,8,0,TAU);x.fill();x.shadowBlur=0}
  x.fillStyle='#ff2fd6';x.shadowColor='#ff2fd6';x.shadowBlur=10;x.beginPath();x.moveTo(W/2,W/2-12);x.lineTo(W/2+8,W/2+9);x.lineTo(W/2,W/2+4);x.lineTo(W/2-8,W/2+9);x.closePath();x.fill();x.shadowBlur=0};
 H.drift=function(m,cur,combo,best){if(!H.dc)return;H.dc.textContent=Math.round(cur);H.db.textContent='combo '+Math.round(combo)+' · best '+Math.round(best);H.mx.textContent='x'+m;H.mr.setAttribute('stroke-dasharray',(158*((cur%1000)/1000))+' 158')};
 H.compass=function(label,dist,bearing){if(!H.cmp)return;H.cmp.querySelector('.t').textContent=label+' • '+Math.round(dist)+' M';const b=((bearing+Math.PI)%(TAU)+TAU)%TAU-Math.PI;H.cmp.querySelector('.mk').style.left=(50+clamp(b/(Math.PI/2),-1,1)*46)+'%'};
 let tw=null;H.toast=function(sender,text,link,ms){if(!H.toastEl)return;const e=H.toastEl;e.querySelector('.ln').textContent='INCOMING • LINK '+(link||(100+Math.random()*90|0)+'.'+(Math.random()*99|0)+'.'+(Math.random()*99|0));e.querySelector('.fr').textContent=sender;const tx=e.querySelector('.tx');tx.textContent='';e.classList.add('on');clearInterval(tw);let i=0;tw=setInterval(()=>{tx.textContent=text.slice(0,++i);if(i%3===0)beep(1900,.01,'square',.012);if(i>=text.length)clearInterval(tw)},28);clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms||5200)};
 H.big=function(t,sub,col){if(!H.bigEl)return;H.bigEl.innerHTML=t+(sub?'<small>'+sub+'</small>':'');H.bigEl.style.textShadow='0 0 24px '+(col||'#ff2fd6')+',0 0 6px #fff';H.bigEl.classList.remove('on');void H.bigEl.offsetWidth;H.bigEl.classList.add('on')};

 /* ---------------- touch driving pad ---------------- */
 nr.pad=function(o){o=o||{};const st={steer:0,gas:0,brake:0,hand:0,nitro:0};const css=document.createElement('style');css.textContent='#nrp{position:fixed;left:0;right:0;bottom:0;height:110px;z-index:5;pointer-events:none;display:none}#nrp button{position:absolute;bottom:14px;pointer-events:auto;border-radius:14px;border:1px solid #ffffff2a;background:#0a0716c8;color:#e8f6ff;font:700 12px Geist Mono,monospace;letter-spacing:.08em;touch-action:none;user-select:none;-webkit-user-select:none}#nrp button.on{background:#22e6ff33;border-color:#22e6ff;box-shadow:0 0 14px #22e6ff66}#nrp .L{left:12px;width:74px;height:74px}#nrp .R{left:94px;width:74px;height:74px}#nrp .G{right:12px;width:86px;height:86px;border-color:#9dff3c88}#nrp .B{right:106px;width:66px;height:66px}#nrp .D{right:106px;bottom:88px;width:66px;height:44px}#nrp .N{right:12px;bottom:108px;width:86px;height:44px;border-color:#ff2fd688;color:#ff8bef}#nrp .X{left:12px;bottom:96px;width:44px;height:36px}@media (hover:none),(max-width:820px){#nrp{display:block}}';document.head.appendChild(css);
  const el=document.createElement('div');el.id='nrp';const defs=[['L','◀',v=>st.steer=v?-1:(st.steer<0?0:st.steer)],['R','▶',v=>st.steer=v?1:(st.steer>0?0:st.steer)]];if(o.gas!==false)defs.push(['G','GAS',v=>st.gas=v]);if(o.brake!==false)defs.push(['B','BRAKE',v=>st.brake=v]);if(o.drift!==false)defs.push(['D','DRIFT',v=>st.hand=v]);if(o.nitro!==false)defs.push(['N','NITRO',v=>st.nitro=v]);if(o.onReset)defs.push(['X','↺',v=>{if(v)o.onReset()}]);
  defs.forEach(d=>{const b=document.createElement('button');b.className=d[0];b.textContent=d[1];const on=e=>{e.preventDefault();e.stopPropagation();b.classList.add('on');d[2](1)},off=e=>{e.preventDefault();e.stopPropagation();b.classList.remove('on');d[2](0)};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off);el.appendChild(b)});document.body.appendChild(el);st.el=el;
  addEventListener('keydown',e=>{if(paused)return;if(e.code==='KeyR'&&o.onReset&&!e.repeat)o.onReset();if(e.code==='KeyM'&&!e.repeat){muted=!muted;if(MIV._mus&&MIV._mus.sync)MIV._mus.sync()}});
  st.read=function(){const k=keys;return{throttle:Math.max(st.gas,k.ArrowUp||k.KeyW?1:0),brake:Math.max(st.brake,k.ArrowDown||k.KeyS?1:0),steer:clamp(st.steer+((k.ArrowRight||k.KeyD)?1:0)-((k.ArrowLeft||k.KeyA)?1:0),-1,1),hand:st.hand||k.Space?1:0,nitro:st.nitro||k.ShiftLeft||k.ShiftRight?1:0}};st.show=v=>el.style.display=v?'':'none';return st};

 /* ---------------- per-frame tick ---------------- */
 let last=performance.now();const prevPre=MIV._pre;MIV._pre=function(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;if(!paused){stepFx(dt);if(nr._beacon)nr._beacon.color.setHex(Math.sin(now/300)>.2?PAL.red:0x330008)}if(prevPre)prevPre()};
 return nr})();
