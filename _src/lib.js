// 各站共用：數學、噪聲、放樣、攝影棚光、跟著捲動走的鏡頭
import * as T from 'three';
import {toCreasedNormals,mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {T,mergeGeometries,toCreasedNormals};
export const {PI,sin,cos,abs,min,max,hypot,exp,sqrt,floor}=Math,TAU=PI*2;
export const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>min(b,max(a,v)),ease=t=>t*t*(3-2*t),ss=(a,b,v)=>ease(cl((v-a)/(b-a)));
export const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
export const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,LITE=matchMedia('(max-width:900px)').matches;
export const rng=s=>()=>((s=(s*16807)%2147483647)-1)/2147483646;
// 三維雜訊，給石頭、木頭、布的起伏用
const hash=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967295};
export function noise(x,y,z=0){const i=floor(x),j=floor(y),k=floor(z),u=ease(x-i),v=ease(y-j),w=ease(z-k),h=(a,b,c)=>hash(i+a,j+b,k+c);return lerp(lerp(lerp(h(0,0,0),h(1,0,0),u),lerp(h(0,1,0),h(1,1,0),u),v),lerp(lerp(h(0,0,1),h(1,0,1),u),lerp(h(0,1,1),h(1,1,1),u),v),w)*2-1}
export const fbm=(x,y,z=0,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x,y,z);x=x*2.03+17;y=y*2.03+5;z=z*2.03+9;a*=.5}return s};
let nzT;export function noiseTex(){if(nzT)return nzT;const n=256,B=new Uint8Array(n*n*4),r=rng(7);for(let i=0;i<n*n*4;i++)B[i]=r()*255;const t=new T.DataTexture(B,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return nzT=t}
export const NOISE=`uniform sampler2D nz;
float ns(vec2 p){return texture2D(nz,p/256.).r;}
float ns3(vec3 p){float i=floor(p.z),f=fract(p.z);f=f*f*(3.-2.*f);vec2 a=dFdx(p.xy)/256.,b=dFdy(p.xy)/256.,k=vec2(37.,17.);return mix(textureGrad(nz,(p.xy+i*k)/256.,a,b).r,textureGrad(nz,(p.xy+(i+1.)*k)/256.,a,b).r,f);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.3+ns(p*4.3+31.)*.2;}
float fb3(vec3 p){return ns3(p)*.5+ns3(p*2.1+7.)*.3+ns3(p*4.3+31.)*.2;}
float lineAA(float e,float w,float d){float f=fwidth(d)+1e-4;return smoothstep(-f,f,d-e)*(1.-smoothstep(-f,f,d-e-w));}
`;
// 在標準材質裡插入自己的顏色、起伏。vO＝物件座標，vS＝uv
export function mat(o,{key,uni={},vary='',vert='',vpars='',color='',normal='',light='',pars='',rough=''}){const m=new T.MeshPhysicalMaterial(o);m.onBeforeCompile=s=>{Object.assign(s.uniforms,{nz:{value:noiseTex()}},uni);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vO;varying vec3 vWp;varying vec2 vS;${vary}\n${vpars}`).replace('#include <begin_vertex>',`#include <begin_vertex>\nvO=position;vS=uv;${vert}\nvec4 wpp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpp=instanceMatrix*wpp;\n#endif\nvWp=(modelMatrix*wpp).xyz;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vO;varying vec3 vWp;varying vec2 vS;${vary}\n${NOISE}${pars}`).replace('#include <color_fragment>',`#include <color_fragment>\n{${color}}`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\n{${rough}}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{${normal}}`).replace('#include <aomap_fragment>',`#include <aomap_fragment>\n{${light}}`)};
  m.customProgramCacheKey=()=>key;return m}
// 用高度函式做細微凹凸：h 是 GLSL 運算式
export const BUMP=`vec3 bump(vec3 n,float h,float k){vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);vec3 r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n+g*k);}
`;
export function geo(P,I,A={}){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));for(const k in A)g.setAttribute(k,new T.Float32BufferAttribute(A[k][0],A[k][1]));if(I)g.setIndex(I);if(!A.uv)g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));return g}
// 一排截面連成一個面；體積算出來是負的就翻面，讓面一律朝外
export function loft(rows,{closed=true,caps=closed,crease=.7,flip=null}={}){const P=[],I=[],U=[],m=rows[0].length;rows.forEach((r,i)=>r.forEach((p,j)=>{P.push(...p);U.push(j/(closed?m:m-1),i/(rows.length-1))}));
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<(closed?m:m-1);j++){const a=i*m+j,b=i*m+(j+1)%m;I.push(a,b,a+m,b,b+m,a+m)}
  if(caps)for(const[k,f]of[[0,1],[rows.length-1,0]]){const c=P.length/3,r=rows[k],o=[0,1,2].map(e=>r.reduce((s,p)=>s+p[e],0)/m);P.push(...o);U.push(.5,k?1:0);for(let j=0;j<m;j++){const a=k*m+j,b=k*m+(j+1)%m;f?I.push(c,b,a):I.push(c,a,b)}}
  let v=0;for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3];v+=P[a]*(P[b+1]*P[c+2]-P[b+2]*P[c+1])-P[a+1]*(P[b]*P[c+2]-P[b+2]*P[c])+P[a+2]*(P[b]*P[c+1]-P[b+1]*P[c])}if(flip??v<0)I.reverse();
  const g=geo(P,I,{uv:[U,2]});if(crease)return toCreasedNormals(g,crease);g.computeVertexNormals();return g}
export const round=(pts,r,n=3)=>pts.flatMap((p,i)=>{const a=pts.at(i-1),b=pts[(i+1)%pts.length],k=e=>{const l=hypot(e[0]-p[0],e[1]-p[1])||1,t=min(.48,r/l);return[lerp(p[0],e[0],t),lerp(p[1],e[1],t)]},A=k(a),B=k(b);return Array.from({length:n+1},(_,j)=>{const t=j/n,u=1-t;return[0,1].map(c=>u*u*A[c]+2*u*t*p[c]+t*t*B[c])})});
export const tube=(pts,r,s=10,seg=pts.length*8,closed=false)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed),seg,r,s,closed);
// 車床件：輪廓封閉時依面積自動翻面，讓面朝外
export const lathe=(pts,n=48)=>{const g=new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),n),A=pts.reduce((s,p,i)=>{const q=pts[(i+1)%pts.length];return s+p[0]*q[1]-q[0]*p[1]},0),e=pts.at(-1),b=pts[0];if(A<0&&(hypot(b[0]-e[0],b[1]-e[1])<1e-6||b[0]+e[0]<.001)){const I=g.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}const N=g.attributes.normal.array;for(let i=0;i<N.length;i++)N[i]*=-1}return g};
export const extrude=(pts,depth,bevel=.4,seg=3,holes=[])=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));holes.forEach(h=>s.holes.push(new T.Path(h.map(p=>new T.Vector2(...p)))));const g=new T.ExtrudeGeometry(s,{depth:max(.001,depth-bevel*2),bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelOffset:-bevel,bevelSegments:seg,curveSegments:20});g.translate(0,0,bevel);return g};
export const mesh=(p,g,m,o={})=>{const e=new T.Mesh(g,m);e.castShadow=o.cast??true;e.receiveShadow=o.recv??true;if(o.at)e.position.set(...o.at);if(o.rot)e.rotation.set(...o.rot);p.add(e);return e};
// 攝影棚：boxes＝[寬,高,[位置],亮度,顏色]；sun＝[[位置],亮度,顏色]
export function studio(r,s,{sky='#c9d0d0',k=.42,boxes=[],env=.9,sun=[[-3,6,5],2,'#fff3e2'],fill=[],area=10,map=LITE?1024:2048,exposure=1,radius=3,far=60}){r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=exposure;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;
  const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(40,32,16),new T.MeshBasicMaterial({color:new T.Color(sky).multiplyScalar(k),side:T.BackSide})));
  for(const[w,h,p,i,c='#fff']of boxes){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);e.add(m)}
  const p=new T.PMREMGenerator(r);s.environment=p.fromScene(e,.012,.1,100).texture;p.dispose();s.environmentIntensity=env;
  const d=new T.DirectionalLight(sun[2],sun[1]);d.position.set(...sun[0]);d.castShadow=true;d.shadow.mapSize.set(map,map);const c=d.shadow.camera;c.left=c.bottom=-area;c.right=c.top=area;c.near=area*.02;c.far=far;d.shadow.radius=radius;d.shadow.normalBias=area*.0022;d.shadow.bias=-.0004;s.add(d,d.target);
  for(const[p,i,c]of fill){const f=new T.DirectionalLight(c,i);f.position.set(...p);s.add(f)}return d}
export function gl(cv,o={}){return new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance',...o})}
/* 跟著捲動的鏡頭。keys＝{land:[…],port:[…]}，每站 {t:[x,y,z],a:水平角,e:仰角,r:傾斜,d:距離,x,y:畫面偏移,p:[額外參數]}
   update(params,{t,dt,seg,f}) 回傳 true＝還在動，下一格繼續畫；沒在動就停，省電 */
export function rig({cv,sec,R,scene,keys,fov=28,update,li=[],hold=.34,tail=.55,par=[.14,.09],speed=9,ref=1.5,near=.1,far=400,render,rmSeg=0}){
  const cam=new T.PerspectiveCamera(fov,1,near,far),S={cam,W:0,H:0,port:0,seg:-2,mx:0,my:0,on:true,ready:false};let px=0,py=0,cur=null,goal,raf=0,last=0,slow=0,dirty=4,dpr=min(devicePixelRatio||1,LITE?1.75:2);
  const F=k=>[...k.t,k.a||0,k.e||0,k.r||0,k.d,k.x||0,k.y||0,...(k.p||[])],T0=new T.Vector3();
  const plan=()=>{const K=keys[S.port?'port':'land'],n=K.length-1;let f=0,i=0,t=0;if(RM)f=i=rmSeg;else if(n>0){const r=sec.getBoundingClientRect();f=cl(-r.top/max(1,r.height-innerHeight))*(n+tail);i=min(n,f|0);t=i==n?0:ease(cl((f-i-hold)/(.96-hold)))}
    const A=F(K[i]),B=F(K[min(n,i+1)]);goal=A.map((v,j)=>j==6?exp(lerp(Math.log(v),Math.log(B[j]),t)):lerp(v,B[j],t));S.f=f;S.goal=goal;
    const at=t>.6?i+1:t<.3||i==n?i:-1;if(at!=S.seg||!S.ready){S.seg=at;if(!RM)li.forEach(e=>e?.classList.toggle('on',e==li[at]))}};
  const frame=t=>{raf=0;if(!S.on||!S.W)return;const dt=min(.05,(t-last)/1000||.016);last=t;plan();const e=RM?1:1-exp(-dt*speed);let mv=0;
    if(!cur)cur=[...goal];else cur=cur.map((v,i)=>{const n=lerp(v,goal[i],e),d=abs(goal[i]-n);mv=max(mv,d/(i<3||i==6?max(1,abs(goal[6])*.4):1));return d<1e-5?goal[i]:n});
    if(!RM){px+=(S.mx-px)*e*.5;py+=(S.my-py)*e*.5;mv=max(mv,abs(S.mx-px)*.3,abs(S.my-py)*.3)}
    let[tx,ty,tz,a,el,r,D,ox,oy,...p]=cur;if(!S.port&&S.W/S.H<ref)D*=ref/(S.W/S.H);a+=px*par[0];el+=py*par[1];T0.set(tx,ty,tz);
    cam.position.set(sin(a)*cos(el),sin(el),cos(a)*cos(el)).multiplyScalar(D).add(T0);cam.up.set(sin(r)*cos(a)-cos(r)*sin(el)*sin(a),cos(r)*cos(el),-sin(r)*sin(a)-cos(r)*sin(el)*cos(a));cam.lookAt(T0);cam.setViewOffset(S.W,S.H,-ox*S.W,-oy*S.H,S.W,S.H);cam.updateMatrixWorld();
    const go=update?.(p,{t:t/1000,dt,seg:S.seg,f:S.f,S,cam});if(go||mv>4e-4||dirty>0){render?render(cam,t/1000,dt):R.render(scene,cam);dirty>0&&dirty--;
      // 慢手機自動降解析度，維持順暢
      if(dt>.024){if(++slow>14&&dpr>1){dpr=max(1,dpr*.82);slow=0;size()}}else slow=max(0,slow-.5);kick()}};
  const kick=()=>{if(!raf&&S.on)raf=requestAnimationFrame(frame)};
  const size=()=>{R.setPixelRatio(dpr);R.setSize(S.W,S.H,false);S.onsize?.(S.W,S.H,dpr);dirty=4;kick()};
  const fit=()=>{S.W=cv.clientWidth;S.H=cv.clientHeight;if(!S.W)return;S.port=S.W/S.H<.95?1:0;cam.aspect=S.W/S.H;cur=null;size()};
  S.kick=(n=2)=>{dirty=max(dirty,n);kick()};S.jump=()=>{cur=null;S.kick()};S.keys=keys;
  addEventListener('scroll',kick,{passive:true});addEventListener('pointermove',e=>{if(e.pointerType=='mouse'&&S.on){S.mx=e.clientX/innerWidth-.5;S.my=e.clientY/innerHeight-.5;kick()}},{passive:true});
  new ResizeObserver(fit).observe(cv);new IntersectionObserver(([e])=>{S.on=e.isIntersecting;S.vis?.(S.on);if(S.on){last=performance.now();S.kick()}},{rootMargin:'-1px'}).observe(cv);
  S.start=()=>{fit();S.ready=true;try{R.compile(scene,cam)}catch{}cv.classList.add('ready');cv.dataset.ready=1};return S}
// 把跟著同一個零件動、材質又一樣的網格併成一個，少很多次繪製。movers＝會自己動的群組
export function bake(root,movers){root.updateMatrixWorld(true);const mv=new Set([root,...movers]),B=new Map;
  root.traverse(e=>{if(!e.isMesh||e.isInstancedMesh||mv.has(e)||Array.isArray(e.material))return;let o=e.parent;while(!mv.has(o))o=o.parent;const k=o.id+'|'+e.material.id+'|'+e.castShadow+e.receiveShadow;B.has(k)||B.set(k,[o,[]]);B.get(k)[1].push(e)});
  for(const[o,L]of B.values()){if(L.length<2)continue;const inv=o.matrixWorld.clone().invert(),G=L.map(e=>{const g=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();for(const n in g.attributes)if(n!='position'&&n!='normal')g.deleteAttribute(n);return g.applyMatrix4(inv.clone().multiply(e.matrixWorld))}),m=mesh(o,mergeGeometries(G),L[0].material,{cast:L[0].castShadow,recv:L[0].receiveShadow});m.updateMatrixWorld();L.forEach(e=>{e.removeFromParent();e.geometry.dispose()})}}
// 指到的平面座標
const RC=new T.Raycaster(),v2=new T.Vector2();
export const pick=(S,cv,e,plane,out=new T.Vector3())=>{const r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);RC.setFromCamera(v2,S.cam);return RC.ray.intersectPlane(plane,out)};
export const rayHit=(S,cv,e,objs)=>{const r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);RC.setFromCamera(v2,S.cam);return RC.intersectObjects(objs,false)[0]};
export const boot=(f,fail)=>setTimeout(()=>{try{f()}catch(e){console.warn('3D 沒有啟動',e);document.documentElement.classList.add('no3d');fail?.()}},50);
