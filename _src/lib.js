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
export function mat(o,{key,uni={},vary='',vert='',vpars='',color='',normal='',light='',pars='',rough='',ibl=''}){const m=new T.MeshPhysicalMaterial(o);m.forceSinglePass=true;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{nz:{value:noiseTex()}},uni);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vO;varying vec3 vWp;varying vec2 vS;${vary}\n${vpars}`).replace('#include <begin_vertex>',`#include <begin_vertex>\nvO=position;vS=uv;${vert}\nvec4 wpp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpp=instanceMatrix*wpp;\n#endif\nvWp=(modelMatrix*wpp).xyz;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vO;varying vec3 vWp;varying vec2 vS;${vary}\n${NOISE}`).replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>\n${pars}`).replace('#include <color_fragment>',`#include <color_fragment>\n{${color}}`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\n{${rough}}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{${normal}}`).replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>\n{${ibl}}`).replace('#include <aomap_fragment>',`#include <aomap_fragment>\n{${light}}`)};
  m.customProgramCacheKey=()=>key;return m}
// 用高度函式做細微凹凸：h 是 GLSL 運算式
export const BUMP=`vec3 bump(vec3 n,float h,float k){vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);vec3 r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n+g*k);}
`;
// 貼凹凸圖：m＝圖上讀到的方向（-1～1）
export const PN=`vec3 pn(vec3 N,vec2 uv,vec3 m){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 a=cross(q1,N),b=cross(N,q0),t=a*s0.x+b*s1.x,c=a*s0.y+b*s1.y;float d=max(dot(t,t),dot(c,c)),k=d==0.?0.:inversesqrt(d);return normalize(t*(m.x*k)+c*(m.y*k)+N*m.z);}
`;
// 東西貼著地面的那圈暗
export const blob=(p,w,d,at=[0,0,0],a=.46,core=[.45,.12],col='.13,.07,.03')=>{const o=new T.Mesh(new T.PlaneGeometry(w,d),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:a}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float a;void main(){vec2 q=max(vec2(0.),abs(u)-vec2(${core.map(v=>v.toFixed(3))}))/vec2(${core.map(v=>(1-v).toFixed(3))});gl_FragColor=vec4(${col},a*pow(max(0.,1.-length(q)),2.));}`}));o.rotation.x=-PI/2;o.position.set(...at);p.add(o);return o};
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
// 載 m/ 裡的實拍材質；small＝手機改用 -s 小圖。載不到就回傳 null，畫面照樣能跑
const TL=new T.TextureLoader();
export const tex=(u,{s=0,small=0,rep=1}={})=>new Promise(k=>TL.load('m/'+u+(small&&LITE?'-s':'')+'.webp',t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=LITE?4:8;if(rep!=1)t.repeat.set(...[].concat(rep,rep));if(s)t.colorSpace=T.SRGBColorSpace;k(t)},undefined,()=>k(null)));
// 掃描的石頭（rock.py 壓的檔）：每顆縮在 -1～1，userData.b＝三個方向的半徑
export const rocks=async u=>{try{const a=await(await fetch('m/'+u+(LITE?'-s':'')+'.bin')).arrayBuffer(),n=new Uint32Array(a,0,1)[0];let o=4+n;return JSON.parse(new TextDecoder().decode(new Uint8Array(a,4,n))).map(({v,i,b})=>{const g=new T.BufferGeometry(),A=(n,C,k,w)=>{g.setAttribute(n,new T.BufferAttribute(new C(a,o,v*k),k,w));o+=v*k*C.BYTES_PER_ELEMENT};A('position',Int16Array,4,true);A('normal',Int8Array,4,true);A('uv',Uint16Array,2,true);g.setIndex(new T.BufferAttribute(new Uint16Array(a,o,i),1));o+=i*2;o+=-(o-4-n)&3;g.userData.b=b;return g})}catch(e){console.warn('石頭沒有載到',e);return null}};
// 實拍攝影棚燈光（mat.py 用對數壓成 8 位元）還原成高動態亮度
export const HDR=(h,k,r)=>new T.ShaderMaterial({side:T.BackSide,uniforms:{h:{value:h},k:{value:k},r:{value:r}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D h;uniform float k,r;varying vec3 d;void main(){vec3 v=normalize(d);gl_FragColor=vec4((exp2(textureLod(h,vec2(atan(v.z,v.x)/6.2831853+.5+r,asin(clamp(v.y,-1.,1.))/3.14159265+.5),0.).rgb*10.9076)-1.)/32.*k,1.);}'});
export function studio(r,s,{hdr,hk=1,hr=0,size=LITE?256:512,sky='#c9d0d0',k=.42,boxes=[],env=.9,sun=[[-3,6,5],2,'#fff3e2'],fill=[],area=10,map=LITE?1024:2048,exposure=1,radius=3,far=60}){r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=exposure;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;
  const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(40,32,16),hdr?HDR(hdr,hk,hr):new T.MeshBasicMaterial({color:new T.Color(sky).multiplyScalar(k),side:T.BackSide})));
  for(const[w,h,p,i,c='#fff']of boxes){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);e.add(m)}
  const p=new T.PMREMGenerator(r);s.environment=p.fromScene(e,hdr?0:.012,.1,100,{size}).texture;p.dispose();s.environmentIntensity=env;
  const d=new T.DirectionalLight(sun[2],sun[1]);d.position.set(...sun[0]);d.castShadow=true;d.shadow.mapSize.set(map,map);const c=d.shadow.camera;c.left=c.bottom=-area;c.right=c.top=area;c.near=area*.02;c.far=far;d.shadow.radius=radius;d.shadow.normalBias=area*.0022;d.shadow.bias=-.0004;s.add(d,d.target);
  for(const[p,i,c]of fill){const f=new T.DirectionalLight(c,i);f.position.set(...p);s.add(f)}return d}
// 從正上方拍一張「顏色＋高度」圖：疊在一起的零件靠它互相倒影、互相遮光。單位跟場景一樣，看的是 XY 平面
export function relief(R,root,{half=18,z0=-2,z1=6,size=LITE?512:1024,skip=[],step=.16}={}){const rt=new T.WebGLRenderTarget(size,size,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),cam=new T.OrthographicCamera(-half,half,half,-half,0,200),L=[],by=new Map;cam.position.z=z1+100;
  root.traverse(e=>{if(!e.isMesh)return;const m=e.material;if(!by.has(m))by.set(m,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{c:{value:m.color||new T.Color(1,1,1)}},vertexShader:'varying float z;void main(){vec4 p=modelMatrix*vec4(position,1.);z=p.z;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`uniform vec3 c;varying float z;void main(){gl_FragColor=vec4(sqrt(c),clamp((z-(${z0.toFixed(3)}))/${(z1-z0).toFixed(3)},.004,1.));}`}));L.push([e,m,by.get(m),skip.includes(e)])});
  return{hf:{value:rt.texture},shoot(){for(const[e,,h,k]of L){e.material=h;if(k)e.visible=false}const o=R.getRenderTarget();R.setRenderTarget(rt);R.clear();R.render(root,cam);R.setRenderTarget(o);for(const[e,m,,k]of L){e.material=m;if(k)e.visible=true}}}}
export const RELIEF=({half=18,z0=-2,z1=6,size=LITE?512:1024,step=.16,n=LITE?5:9}={})=>`uniform sampler2D hf;
vec4 hS(vec2 p,float l){vec4 c=textureLod(hf,p/${(half*2).toFixed(3)}+.5,l);return vec4(c.rgb*c.rgb,c.a*${(z1-z0).toFixed(3)}+(${z0.toFixed(3)}));}
float hAO(vec3 p,vec3 n){float o=0.;for(int i=0;i<4;i++){float l=2.+float(i)*1.35-${Math.log2(1024/size).toFixed(1)},r=exp2(float(i)*1.35)*${(half*.0085).toFixed(4)};float dh=hS(p.xy+n.xy*r*1.3,l).a-p.z-n.z*r*.12;o+=clamp(dh/r*.55,0.,1.)*(1.-smoothstep(3.2,5.6,dh))*(.25-.035*float(i));}return 1.-o;}
vec4 hT(vec3 p,vec3 r){float s=${step.toFixed(3)};for(int i=0;i<${n};i++){vec3 q=p+r*s;vec4 h=hS(q.xy,float(i)*.35+.4);float d=h.a-q.z;if(d>0.&&d<.5+s*.9)return vec4(h.rgb,1.-smoothstep(${(half*.3).toFixed(2)},${(half*.8).toFixed(2)},s));s*=1.62;}return vec4(0.);}
`;
// 砂粒：一次畫好一小塊可以無縫接續的碎石（法線＋深淺），存在顯示卡裡
export const grain=R=>{const n=LITE?512:1024,rt=new T.WebGLRenderTarget(n,n,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:8}),sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);sc.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;vec3 h3(vec2 p){p=mod(p,44.);vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
  void main(){vec2 p=u*44.,i=floor(p);float a=9.,b=9.;vec2 dc=vec2(0.);vec3 id=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=i+vec2(x,y);vec3 h=h3(c);vec2 d=p-c-.5-(h.xy-.5)*.86;float an=h.z*6.28;vec2 e=mat2(cos(an),sin(an),-sin(an),cos(an))*d*vec2(1.,1.+h.x*.5);float l=mix(length(e),max(abs(e.x)+abs(e.y)*.5,abs(e.y)*1.12),.55)/(.72+.5*h.y);if(l<a){b=a;a=l;dc=d;id=h3(c+17.);}else b=min(b,l);}
  float ed=smoothstep(.0,.20,b-a);vec2 n=(id.xy-.5)*1.5*ed+dc*.95;float v=id.z<.022?.34:id.z<.10?.60+.2*id.x:.80+.20*id.y;v*=mix(.58,1.,ed);gl_FragColor=vec4(clamp(n*.5+.5,0.,1.),v,id.x);}`})));R.setRenderTarget(rt);R.render(sc,cam);R.setRenderTarget(null);return rt.texture};
export const GR='uniform sampler2D gr;vec4 grn(vec2 w){vec4 a=texture2D(gr,w/1.45),b=texture2D(gr,mat2(.8,.6,-.6,.8)*w/1.9+.37);return mix(a,b,smoothstep(.42,.58,fb(w*.9+3.)));}';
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
    let[tx,ty,tz,a,el,r,D,ox,oy,...p]=cur;if(!S.port&&S.W/S.H<ref)D*=ref/(S.W/S.H);a+=px*par[0];el+=py*par[1];if(S.add){a+=S.add.a||0;el+=S.add.e||0;D*=1+(S.add.d||0);ox+=S.add.x||0;oy+=S.add.y||0}T0.set(tx,ty,tz);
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
// 下面那塊 3D：客人停著沒捲的時候先準備好；一路捲下來就快到了才做，才不會捲到一半停住
export const later=(el,f)=>{let t;const go=()=>{o.disconnect();removeEventListener('scroll',wait);clearTimeout(t);f()},wait=()=>{clearTimeout(t);t=setTimeout(go,1200)},o=new IntersectionObserver(e=>e[0].isIntersecting&&go(),{rootMargin:'900px'});o.observe(el);addEventListener('scroll',wait,{passive:true});wait()};
export const boot=(f,fail)=>setTimeout(async()=>{try{await f()}catch(e){console.warn('3D 沒有啟動',e);document.documentElement.classList.add('no3d');fail?.()}},50);
