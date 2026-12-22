// 小提琴與琴弓的立體模型。單位＝公釐；x 往高音側、y 往琴頭、z 往面板外。琴橋在 y=0
import * as T from 'three';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
const {PI,sin,cos,abs,min,max,hypot,exp,sqrt}=Math,TAU=PI*2;
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>min(b,max(a,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
const TOP=195; // 琴身上緣的 y
// 右半邊外框（向下為正），照 4/4 琴的常見尺寸：上 168、腰 111、下 209、長 356
const HALF=[[[0,0],[9,0],[17,2.5],[25,3]],[[25,3],[58,5],[84,30],[84,68]],[[84,68],[84,88],[75,101],[74.5,111]],[[74.5,111],[74.3,118],[76,122],[79,126]],[[79,126],[79.6,127.5],[79,129],[77.5,129.6]],
 [[77.5,129.6],[62,133],[55.5,152],[55.5,177]],[[55.5,177],[55.5,204],[70,221],[90,225.5]],[[90,225.5],[92,226],[92.6,227.6],[92,229.4]],[[92,229.4],[89.5,236],[91,243],[96,254]],[[96,254],[101,265],[104.5,277],[104.5,291]],[[104.5,291],[104.5,333],[58,356],[0,356]]];
const bez=([a,b,c,d],t)=>{const u=1-t;return[0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i])};
export function outline(){const raw=[];HALF.forEach((s,j)=>{for(let i=0;i<60;i++)raw.push(bez(s,i/60))});raw.push([0,356]);
  const L=[0];for(let i=1;i<raw.length;i++)L.push(L[i-1]+hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));
  const n=300,o=[];let j=0;for(let i=0;i<=n;i++){const s=L.at(-1)*i/n;while(j<L.length-2&&L[j+1]<s)j++;const t=(s-L[j])/(L[j+1]-L[j]||1);o.push([lerp(raw[j][0],raw[j+1][0],t),lerp(raw[j][1],raw[j+1][1],t),s])}
  o[0][0]=o[n][0]=0;return o}
const O=outline(),N=O.length-1;
function dist(x,y){x=abs(x);let m=1e9;for(let i=0;i<N;i++){const a=O[i],b=O[i+1],dx=b[0]-a[0],dy=b[1]-a[1],t=cl(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)),u=x-a[0]-dx*t,v=y-a[1]-dy*t,q=u*u+v*v;if(q<m)m=q}return sqrt(m)}
const inside=(x,y)=>{x=abs(x);let c=0;for(let i=0;i<N;i++){const a=O[i],b=O[i+1];if((a[1]>y)!=(b[1]>y)&&x<a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))c^=1}return c};
// 弧度：像薄膜撐起來一樣求出平滑的拱面，再壓平中間
const G=4,GW=29,GH=92,phi=new Float32Array(GW*GH);
(()=>{const m=new Uint8Array(GW*GH);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)m[j*GW+i]=inside(i*G+.01,j*G-4)?1:0;
  for(let k=0;k<260;k++)for(let j=1;j<GH-1;j++)for(let i=0;i<GW-1;i++){const q=j*GW+i;if(!m[q])continue;const l=i?phi[q-1]:phi[q+1],v=(l+phi[q+1]+phi[q-GW]+phi[q+GW]+1)/4;phi[q]+=1.8*(v-phi[q])}})();
const ph=(x,y)=>{x=abs(x)/G;y=(y+4)/G;const i=min(GW-2,x|0),j=min(GH-2,max(0,y|0)),u=x-i,v=y-j,q=j*GW+i;return lerp(lerp(phi[q],phi[q+1],u),lerp(phi[q+GW],phi[q+GW+1],u),v)};
const EDGE=[[0,1.7],[.35,3],[1,3.9],[2,4.3],[3.2,4.2],[4.4,3.8],[6.5,3.1],[9,2.8],[13,2.8],[400,2.8]];
const edge=d=>{let i=0;while(d>EDGE[i+1][0])i++;return lerp(EDGE[i][1],EDGE[i+1][1],ss(EDGE[i][0],EDGE[i+1][0],d))};
const H=(x,y,d,A)=>edge(d)+A*(1-exp(-ph(x,y)/42))*1.12*ss(5,36,d);
export const topZ=(x,Y)=>31+H(x,TOP-Y,dist(x,TOP-Y),12.6);

const geo=(P,I,A={})=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));for(const k in A)g.setAttribute(k,new T.Float32BufferAttribute(A[k][0],A[k][1]));if(I)g.setIndex(I);return g};
// 面板、背板：從外框一圈圈往中線織
function plate(A,sg){const R=[0,.35,1,2,3.2,4.4,6.5,9,13,17,21,26,31,37,44,52,61,71,82,94,108,130],P=[],I=[],E=[],row=R.length;
  for(const s of[1,-1]){const base=P.length/3;for(let i=0;i<=N;i++){const[x,y,l]=O[i],yy=48+264*(l/O[N][2]),len=hypot(x,y-yy);
      R.forEach((r,j)=>{const t=j==row-1?1:min(1,r/len*(1+.0*j)),q=j<9?t:lerp(R[8]/len,1,(j-8)/(row-9)),X=x*(1-q),Y=lerp(y,yy,q),d=j?dist(X,Y):0;P.push(s*X,TOP-Y,sg*H(X,Y,d,A));E.push(d)})}
    for(let i=0;i<N;i++)for(let j=0;j<row-1;j++){const a=base+i*row+j,b=a+row;(s*sg<0)?I.push(a,b,a+1,b,b+1,a+1):I.push(a,a+1,b,b,a+1,b+1)}}
  const g=geo(P,I,{edge:[E,1]});g.computeVertexNormals();const n=g.attributes.normal,p=g.attributes.position;for(let i=0;i<n.count;i++)if(abs(p.getX(i))<.01){const y=n.getY(i),z=n.getZ(i),l=hypot(y,z)||1;n.setXYZ(i,0,y/l,z/l)}return g}
// 一排截面連成一個面
function loft(rows,closed,crease=.6){const P=[],I=[],U=[],m=rows[0].length;rows.forEach((r,i)=>r.forEach((p,j)=>{P.push(...p);U.push(j/(m-1),i/(rows.length-1))}));
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<(closed?m:m-1);j++){const a=i*m+j,b=i*m+(j+1)%m;I.push(a,b,a+m,b,b+m,a+m)}
  if(closed)for(const[k,f]of[[0,1],[rows.length-1,0]]){const c=P.length/3,r=rows[k],o=[0,1,2].map(q=>r.reduce((s,p)=>s+p[q],0)/m);P.push(...o);U.push(0,0);for(let j=0;j<m;j++){const a=k*m+j,b=k*m+(j+1)%m;f?I.push(c,b,a):I.push(c,a,b)}}
  // 面的方向一律朝外：體積算出來是負的就整個翻面
  let v=0;for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3];v+=P[a]*(P[b+1]*P[c+2]-P[b+2]*P[c+1])-P[a+1]*(P[b]*P[c+2]-P[b+2]*P[c])+P[a+2]*(P[b]*P[c+1]-P[b+1]*P[c])}if(v<0)I.reverse();
  const g=geo(P,I,{uv:[U,2]});return toCreasedNormals(g,crease)}
const round=(pts,r,n=3)=>pts.flatMap((p,i)=>{const a=pts.at(i-1),b=pts[(i+1)%pts.length],k=q=>{const l=hypot(q[0]-p[0],q[1]-p[1]);const t=min(.45,r/l);return[lerp(p[0],q[0],t),lerp(p[1],q[1],t)]},A=k(a),B=k(b);return Array.from({length:n+1},(_,j)=>{const t=j/n,u=1-t;return[0,1].map(c=>u*u*A[c]+2*u*t*p[c]+t*t*B[c])})});
const tube=(pts,r,s=8,seg=pts.length*6)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),seg,r,s);

// f 孔：先算成距離圖，放再大邊緣都銳利
export const FB=[14,146,54,98];
export function fholeTex(){const w=108,h=196,D=new Float32Array(w*h),sp=[];
  const S=[[[22,163.5],[23,155],[31,152.5],[35,158.5]],[[35,158.5],[40.5,168],[41,180],[42.5,195]],[[42.5,195],[44,210],[43.5,221],[48.5,229.5]],[[48.5,229.5],[53,236.5],[62,234],[62.5,224]]],K=[[.9,1.5,2.7],[2.7,3.5,3.35],[3.35,3.5,2.7],[2.7,1.5,.9]];
  S.forEach((s,k)=>{for(let i=0;i<14;i++){const t=i/14,p=bez(s,t),u=1-t,r=u*u*K[k][0]+2*u*t*K[k][1]+t*t*K[k][2];sp.push([...p,r])}});sp.push([62.5,224,.9]);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=FB[0]+FB[2]*(i+.5)/w,y=FB[1]+FB[3]*(j+.5)/h;let m=99;for(let k=0;k<sp.length-1;k++){const a=sp[k],b=sp[k+1],dx=b[0]-a[0],dy=b[1]-a[1],t=cl(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy));m=min(m,hypot(x-a[0]-dx*t,y-a[1]-dy*t)-lerp(a[2],b[2],t))}
    m=min(m,hypot(x-24.4,y-165.2)-3.5,hypot(x-59.6,y-222)-4.6);
    const nt=1.1-abs(y-195);m=min(m,max(abs(x-42.5)-4.7,-nt*.8));D[j*w+i]=m}
  // 用 8 位元存，正負 8 公釐
  const B=new Uint8Array(w*h*4);D.forEach((v,i)=>{const q=cl(v/16+.5)*255;B[i*4]=B[i*4+1]=B[i*4+2]=q;B[i*4+3]=255});const t=new T.DataTexture(B,w,h);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
function noiseTex(){const n=256,B=new Uint8Array(n*n*4);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<n*n*4;i++)B[i]=r()*255;const t=new T.DataTexture(B,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}

// 木頭：年輪、虎紋、漆色都在顯示卡上算，不用圖檔，靠多近都清楚
export const U={nz:{value:null},fh:{value:null},open:{value:0},vt:{value:0},vk:{value:0}}; // vt、vk＝面板、背板現在鼓起來多少公釐
const GL=`varying vec3 vO;varying float vE;varying vec2 vS;uniform sampler2D nz,fh;uniform float open;
float ns(vec2 p){return texture2D(nz,p/256.).r;}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.3+ns(p*4.3+31.)*.2;}
float aa(float e,float w,float d){float f=fwidth(d)+.02;return smoothstep(-f,f,d-e)*(1.-smoothstep(-f,f,d-e-w));}
float fhole(vec2 p){vec2 q=vec2(abs(p.x)-${FB[0]}.,${TOP}.-p.y-${FB[1]}.)/vec2(${FB[2]}.,${FB[3]}.);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 8.;return(texture2D(fh,q).r-.5)*16.;}
// 雲杉：兩片對拼，靠中線密、外側疏
float spruce(vec2 p){float x=abs(p.x)+(fb(vec2(p.y*.05,p.x*.02+(p.x>0.?9.:60.)))-.5)*3.;float g=x*.95-x*x*.0024,f=fract(g+ns(vec2(floor(g)*3.7,p.y*.01))*.35),k=1.-smoothstep(.25,.75,fwidth(g));
 return mix(.22,smoothstep(.35,.9,f)*(1.-smoothstep(.93,1.,f)),k)*(.65+.7*ns(vec2(floor(g)*5.3,2.)));}
// 楓木虎紋：看的角度一變，亮暗就跟著移動
float flame(float s,float c,float v){float w=s+(fb(vec2(s*.12,c*.1))-.5)*9.;float a=sin(w*.62+sin(w*.13)*2.2+v*3.),b=sin(w*.27+1.3-v*2.);return .5+.5*(a*.72+b*.28)*(.55+.45*fb(vec2(c*.12,s*.05)));}
`;
const BODY={
 top:`vec2 p=vO.xy;float G=spruce(p);float wear=smoothstep(95.,10.,length((p-vec2(0.,-10.))*vec2(1.,.55)))*.8+.35*(fb(p*.35)-.5);
  vec3 c=mix(vec3(.36,.062,.010),vec3(.74,.245,.036),clamp(wear+.12,0.,1.));c=mix(c,c*vec3(.5,.36,.28),G*.72);c*=.9+.2*fb(vec2(p.x*1.6,p.y*.05));
  c*=mix(.52,1.,smoothstep(2.,26.,vE));c=mix(c,vec3(.035,.012,.006),aa(4.1,.45,vE)+aa(5.35,.45,vE));c=mix(c,vec3(.52,.27,.10),aa(4.55,.8,vE)*.85);c*=1.-.35*aa(0.,.9,vE);
  float f=fhole(p);c*=mix(.45,1.,smoothstep(0.,2.6,f));diffuseColor.rgb=c;diffuseColor.a=clamp(f/max(fwidth(f),.001)+.5,0.,1.);if(diffuseColor.a<.02)discard;`,
 raw:`vec2 p=vO.xy;float G=spruce(p);vec3 c=mix(vec3(.80,.56,.31),vec3(.55,.31,.13),G*.7)*mix(.42,1.,open);float f=fhole(p);diffuseColor.rgb=c;diffuseColor.a=clamp(f/max(fwidth(f),.001)+.5,0.,1.);if(diffuseColor.a<.02)discard;`,
 rawback:`vec2 p=vO.xy;float F=flame(p.y+abs(p.x)*.22,p.x,0.);diffuseColor.rgb=mix(vec3(.82,.60,.36),vec3(.66,.43,.22),F*.7)*mix(.045,1.,open);`,
 back:`vec2 p=vO.xy;vec3 vd=normalize(vViewPosition);float F=flame(p.y+abs(p.x)*.24,p.x,vd.x+vd.y);vec3 c=mix(vec3(.27,.043,.007),vec3(.78,.27,.045),F);c*=.82+.36*fb(vec2(p.x*2.,p.y*.25));
  c*=mix(.5,1.,smoothstep(2.,24.,vE));c=mix(c,vec3(.035,.012,.006),aa(4.1,.45,vE)+aa(5.35,.45,vE));c=mix(c,vec3(.52,.27,.10),aa(4.55,.8,vE)*.85);c*=1.-.35*(1.-smoothstep(.1,.45,abs(p.x)));diffuseColor.rgb=c;`,
 rib:`vec3 vd=normalize(vViewPosition);float F=flame(vS.x*1.1+vO.z*.25,vO.z,vd.x-vd.y);diffuseColor.rgb=mix(vec3(.27,.046,.008),vec3(.70,.23,.04),F)*(gl_FrontFacing?1.:1.6);if(!gl_FrontFacing)diffuseColor.rgb=mix(vec3(.8,.57,.33),vec3(.62,.4,.2),F*.6)*mix(.06,1.,open);`,
 neck:`vec3 vd=normalize(vViewPosition);float F=flame(vO.y*.9+vO.z*.3,vO.x+vO.z,vd.x+vd.y);float w=smoothstep(190.,215.,vO.y)*(1.-smoothstep(305.,328.,vO.y));vec3 c=mix(vec3(.28,.05,.009),vec3(.72,.235,.042),F*.8);c=mix(c,mix(vec3(.62,.30,.10),vec3(.82,.46,.18),F),w*.75);diffuseColor.rgb=c*(.85+.3*fb(vec2(vO.x*2.+vO.z,vO.y*.2)));`,
 ebony:`float g=fb(vec2(vO.x*2.6+vO.z,vO.y*.06));diffuseColor.rgb=mix(vec3(.0065,.0055,.005),vec3(.028,.021,.017),g);`,
 maple:`float g=fb(vec2(vO.x*.35,vO.z*3.+vO.y));float r=smoothstep(.62,.8,ns(vec2(vO.x*1.1,vO.z*4.)));diffuseColor.rgb=mix(vec3(.95,.66,.36),vec3(.74,.45,.20),g*.6+r*.4);`,
 pale:`diffuseColor.rgb=mix(vec3(.80,.57,.33),vec3(.62,.38,.18),fb(vec2(vO.x*2.+vO.z*2.,vO.y*.08)));`,
 pernam:`float g=fb(vec2(vO.x*.05,vO.y*2.+vO.z*3.));diffuseColor.rgb=mix(vec3(.16,.028,.008),vec3(.36,.082,.02),g);`,
 hair:`float g=ns(vec2(vO.x*.02,vO.y*22.));diffuseColor.rgb=mix(vec3(.62,.57,.46),vec3(.93,.90,.82),g);`};
function wood(kind,o={}){const m=new T.MeshPhysicalMaterial({roughness:.5,clearcoat:.9,clearcoatRoughness:.13,envMapIntensity:1,...o});if(kind=='top'||kind=='raw')m.alphaToCoverage=true;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float vt,vk;attribute float edge;varying vec3 vO;varying float vE;varying vec2 vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vE=edge;vS=uv;'+({top:'transformed.z+=vt*M;',raw:'transformed.z+=vt*M;',back:'transformed.z+=vk*M;',rawback:'transformed.z+=vk*M;'}[kind]||'').replace('M','(smoothstep(5.,58.,edge)-.34)*(1.+.3*cos(position.y*.022))')).replace('#include <uv_vertex>','#include <uv_vertex>');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GL).replace('#include <color_fragment>','{'+BODY[kind]+'}')
     .replace('#include <clearcoat_normal_fragment_begin>',`#include <clearcoat_normal_fragment_begin>
#ifdef USE_CLEARCOAT
{vec2 q=vO.xy*.55+vO.z*.3;float e=.35;vec2 g=vec2(fb(q+vec2(e,0.))-fb(q-vec2(e,0.)),fb(q+vec2(0.,e))-fb(q-vec2(0.,e)));clearcoatNormal=normalize(clearcoatNormal+vec3(g*.045,0.));}
#endif`)};m.customProgramCacheKey=()=>'w-'+kind;return m}

export const sx=(i,Y)=>lerp(-17+11.33*i,-8+5.33*i,cl(Y/325));      // 弦的左右位置
const arc=x=>42-sqrt(42*42-x*x);
export const sz=(i,Y)=>lerp(82-arc(-17+11.33*i),29.8-arc(-8+5.33*i),Y/325);
const fz=Y=>28.4+(325-Y)*.1435;                                      // 指板上緣

export function build(lite){U.nz.value=noiseTex();U.fh.value=fholeTex();
  const V=new T.Group(),L={},grp=n=>{const g=new T.Group();V.add(g);return L[n]=g};
  const add=(g,ge,m,s=1)=>{if(!ge.attributes.edge)ge.setAttribute('edge',new T.Float32BufferAttribute(new Float32Array(ge.attributes.position.count),1));if(!ge.attributes.uv)ge.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(ge.attributes.position.count*2),2));const q=new T.Mesh(ge,m);q.castShadow=!!(s&1);q.receiveShadow=true;g.add(q);return q};
  const eb=wood('ebony',{roughness:.42,clearcoat:.35,clearcoatRoughness:.32}),mp=wood('maple',{roughness:.62,clearcoat:.12,clearcoatRoughness:.5}),pale=wood('pale',{roughness:.8,clearcoat:0}),nk=wood('neck');
  const metal=c=>new T.MeshPhysicalMaterial({color:c,metalness:1,roughness:.26}),silver=metal('#d8dadd'),gold=metal('#d9b06a'),ivory=new T.MeshPhysicalMaterial({color:'#efe6d2',roughness:.35,clearcoat:.5});
  // 面板
  const top=grp('top'),tg=plate(12.6,1),tm=wood('top',{roughness:.46});add(top,tg,tm).position.z=31;
  const rawT=wood('raw',{roughness:.85,clearcoat:0,side:T.DoubleSide});for(const z of lite?[-1.4,-2.8]:[-.8,-1.7,-2.7]){const q=add(top,tg,rawT,0);q.position.z=31+z;q.scale.set(.985,.988,1);q.position.y=17*.012}
  // 低音樑：貼在面板內側
  add(top,loft(Array.from({length:30},(_,i)=>{const Y=lerp(150,-118,i/29),x=lerp(-13,-19,i/29),z=topZ(x,Y)-2.6,h=11*sin(PI*lerp(.1,.9,i/29))**.8;return round([[-2.6,0],[2.6,0],[2.2,-h],[-2.2,-h]],1.2,2).map(([a,b])=>[x+a,Y,z+b])}),true),pale);
  // 背板
  const back=grp('back'),bg=plate(12.2,-1);add(back,bg,wood('back',{roughness:.42}));const rb=add(back,bg,wood('rawback',{roughness:.85,clearcoat:0,side:T.DoubleSide}),0);rb.position.z=2.8;rb.scale.set(.985,.988,1);
  // 側板：往內縮，角落自然收尖
  const ribs=grp('ribs'),full=[...O.map(([x,y,s])=>[x,y,s]),...O.slice(1,-1).reverse().map(([x,y,s])=>[-x,y,2*O[N][2]-s])];
  const inset=d=>full.map((p,i)=>{const a=full.at(i-1),b=full[(i+1)%full.length],tx=b[0]-a[0],ty=b[1]-a[1],l=hypot(tx,ty);return[p[0]-ty/l*d,p[1]+tx/l*d,p[2]]}).filter(p=>dist(p[0],p[1])>d-.06);
  const wall=(d,z0,z1,m)=>{const q=inset(d);q.push(q[0]);const P=[],S=[],I=[];q.forEach(([x,y,s],i)=>{for(const z of[z0,z1]){P.push(x,TOP-y,z);S.push(i==q.length-1?2*O[N][2]:s,z)}if(i){const a=i*2-2;I.push(a,a+1,a+2,a+1,a+3,a+2)}});const g=geo(P,I,{uv:[S,2]});g.computeVertexNormals();return add(ribs,g,m)};
  wall(2.8,0,31.4,wood('rib',{side:T.DoubleSide,roughness:.42}));const pd=pale.clone();pd.onBeforeCompile=pale.onBeforeCompile;pd.customProgramCacheKey=pale.customProgramCacheKey;pd.side=T.DoubleSide;
  for(const[a,b]of[[0,8],[23.4,31.4]])wall(5,a,b,pd);
  const block=(pts)=>{const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,TOP-y)));const g=new T.ExtrudeGeometry(s,{depth:30.6,bevelEnabled:false});g.translate(0,0,.4);add(ribs,g,pale)};
  block([[-26,6],[26,6],[22,20],[-22,20]]);block([[-24,351],[24,351],[20,337],[-20,337]]);for(const s of[1,-1]){block([[s*73,113],[s*75.5,125],[s*66,131],[s*63,127]]);block([[s*85,227],[s*89,229],[s*88,241],[s*78,227]])}
  // 音柱
  const post=grp('post'),pg=new T.CylinderGeometry(3.1,3.1,49,24);pg.rotateX(PI/2);pg.translate(17,-6,17.6);add(post,pg,pale);
  // 琴頸、琴頭、指板
  const neck=grp('neck'),rows=[];for(let i=0;i<=44;i++){const Y=lerp(327,193.5,i/44),h=ss(222,196,Y),w=lerp(12,16.6,(327-Y)/133),zt=fz(Y)-6.2,dp=lerp(12.5,14.5,(327-Y)/100)+h*(zt+3-14.5);rows.push(Array.from({length:25},(_,k)=>{const a=PI*k/24,c=cos(a);return[w*Math.sign(c)*abs(c)**lerp(1,.6,h),Y,zt-dp*sin(a)**lerp(.8,.62,h)]}).reverse())}
  add(neck,loft(rows,true,1.1),nk);
  const zf=Y=>{const t=cl((Y-325)/74);return 23.5-6*t-19*t*t*t},zb=Y=>{const t=(Y-325)/72;return lerp(9.5,-16.6,t)-3.2*sin(PI*cl(t))},pw=Y=>lerp(12.4,8.6,cl((Y-325)/72)),box=[];
  for(let i=0;i<=26;i++){const Y=lerp(324,398.5,i/26),w=pw(Y),a=zf(Y),b=zb(Y),c=i<2||i>23?a-.6:min(a-1,b+6),t=w-lerp(4.6,3.6,i/26);box.push(round([[-w,a],[-w,b+1],[-w*.45,b-.2],[0,b+1.2],[w*.45,b-.2],[w,b+1],[w,a],[t,a],[t,c],[-t,c],[-t,a]],1.1,2).map(([x,z])=>[x,Y,z]))}
  add(neck,loft(box,true,.75),nk);
  // 渦卷：越往中心越寬，像真的琴頭一樣往兩側突出
  const C=[407,8],p0=-.38,turns=2.62,n=lite?150:220,sp=p=>27*exp(-.0935*p),vol=[],end=turns*TAU;
  for(let i=0;i<=n;i++){const p=lerp(-.24,end,i/n),r=sp(p),u=max(0,p/end),rin=p+TAU>end?0:sp(p+TAU)-.4,w=8.6+12.2*u**1.55,fd=lerp(1.9,.7,u),a=p+p0,row=[];const q=(x,R)=>row.push([x,C[0]+R*sin(a),C[1]-R*cos(a)]);
    const side=s=>[[s*(w-.9),rin],[s*(w-1.3),lerp(rin,r,.35)],[s*(w-.7),lerp(rin,r,.72)],[s*w,r-1.5],[s*(w-.25),r-.6],[s*(w-1.1),r-.05]];side(-1).forEach(e=>q(...e));for(let k=1;k<16;k++){const x=lerp(-w+1.1,w-1.1,k/16);q(x,r-fd*sin(PI*x/(w-1.1))**2)}side(1).reverse().forEach(e=>q(...e));vol.push(row)}
  vol.push(vol.at(-1).map(([x])=>[x,...C]));
  add(neck,loft(vol,false,.8),nk);
  // 指板：上緣有弧度
  const fb=[];for(let i=0;i<=30;i++){const Y=lerp(325,55,i/30),w=lerp(12,21.5,i/30),z=fz(Y),e=i==0||i==30?.5:0,r=[];for(let k=0;k<=14;k++){const x=lerp(-w,w,k/14);r.push([x*(1-e*.04),Y,z-arc(x)-(k==0||k==14?.7:0)-e])}const b=z-arc(w)-4.6;r.push([w-.3,Y,b],[w*.7,Y,b-.4],[-w*.7,Y,b-.4],[-w+.3,Y,b]);fb.push(r.reverse())}
  add(neck,loft(fb,true,.7),eb);
  const nut=[];for(let i=0;i<=6;i++){const a=PI*i/6;nut.push(Array.from({length:13},(_,k)=>{const x=lerp(-12,12,k/12);return[x,328-3.2*cos(a),fz(325)-arc(x)-4+sin(a)**.5*4.9]}))}add(neck,loft(nut,false,1),eb);
  // 弦軸
  const PEG=[[0,341,-1],[3,352,1],[1,364,-1],[2,376,1]];const peg=(Y,s)=>{const z=(zf(Y)+zb(Y))/2+1,g=new T.LatheGeometry([[0,-15],[3.1,-15],[3.3,-14],[3.9,13],[4.1,17],[5.6,18.2],[6.2,20],[5.6,21.8],[4.2,22.8],[3.4,25],[3.3,28],[0,28.4]].map(a=>new T.Vector2(...a)),28);g.rotateZ(-PI/2*s);g.translate(0,Y,z);add(neck,g,eb);
    const h=new T.SphereGeometry(1,28,20),p=h.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),q=p.getZ(i);p.setXYZ(i,x*9.5,y*(10.6-1.8*x*x),q*(2.6+1.4*max(0,-x)-1*exp(-6*(y*y+x*x))))}h.computeVertexNormals();h.rotateX(.5+Y);if(s<0)h.rotateY(PI);h.translate(s*36,Y,z);add(neck,h,eb);const d=new T.SphereGeometry(1.7,16,12);d.translate(s*46,Y,z);add(neck,d,eb);return z};
  const pz=PEG.map(([,Y,s])=>peg(Y,s));
  // 琴橋
  const br=grp('fit');{const s=new T.Shape(),P=(x,y)=>[x,y];s.moveTo(-20.5,0);s.lineTo(-20.5,2.2);s.bezierCurveTo(-19,4.5,-15,4.6,-14.5,7.5);s.bezierCurveTo(-14,11,-20,12,-20.5,16);s.bezierCurveTo(-21,20,-19.5,24,-20.5,28.6);for(let k=0;k<=20;k++){const x=lerp(-20.5,20.5,k/20);s.lineTo(x,36.2-arc(x)*1.02)}s.bezierCurveTo(19.5,24,21,20,20.5,16);s.bezierCurveTo(20,12,14,11,14.5,7.5);s.bezierCurveTo(15,4.6,19,4.5,20.5,2.2);s.lineTo(20.5,0);s.lineTo(9.5,0);s.bezierCurveTo(9,4,6,7.2,0,7.2);s.bezierCurveTo(-6,7.2,-9,4,-9.5,0);
    const hole=f=>{const h=new T.Path();f(h);s.holes.push(h)};
    hole(h=>{h.moveTo(0,11.2);h.bezierCurveTo(2.6,11.6,3,13.6,2,15);h.bezierCurveTo(5.4,14.4,7.4,17,6.2,19.6);h.bezierCurveTo(5,22,1.6,21.6,0,19.4);h.bezierCurveTo(-1.6,21.6,-5,22,-6.2,19.6);h.bezierCurveTo(-7.4,17,-5.4,14.4,-2,15);h.bezierCurveTo(-3,13.6,-2.6,11.6,0,11.2)});
    for(const m of[1,-1])hole(h=>{h.moveTo(m*17.6,14);h.bezierCurveTo(m*13.8,13,m*10.6,15,m*10.8,18);h.bezierCurveTo(m*11,21,m*14.5,21.4,m*15.4,19.2);h.bezierCurveTo(m*16,17.6,m*14.6,16.8,m*13.8,17.6);h.bezierCurveTo(m*14.4,15.6,m*16.4,15.4,m*17.8,16.4)});
    const g=new T.ExtrudeGeometry(s,{depth:3.6,bevelEnabled:true,bevelSize:.35,bevelThickness:.35,bevelSegments:2,curveSegments:14}),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),d=p.getZ(i)-1.8;const b=topZ(x,0)-.15,hh=cl(y/36);p.setXYZ(i,x,-d*lerp(1.15,.42,hh),lerp(b+y,82.1-36.2+y,ss(0,8,y)))}g.computeVertexNormals();add(br,toCreasedNormals(g,.7),mp)}
  // 繫弦板
  const tz=Y=>lerp(66,49.5,(-55-Y)/104),tp=[];for(let i=0;i<=24;i++){const t=i/24,Y=lerp(-54,-159,t),w=lerp(21.5,11.5,t**.85)*(i==0?.93:i==24?.8:1),z=tz(Y)-(i==0||i==24?1.4:0),r=[];for(let k=0;k<=16;k++){const x=lerp(-1,1,k/16);r.push([x*w,Y,z-6*(1-sqrt(1-x*x*.86))])}r.push([w*.8,Y,z-6.6],[-w*.8,Y,z-6.6]);tp.push(r)}add(br,loft(tp,true,.8),eb);
  const fret=new T.CylinderGeometry(1.1,1.1,36,12);fret.rotateZ(PI/2);fret.translate(0,-66,tz(-66)-.9);add(br,fret,eb);
  const sad=new T.CapsuleGeometry(3.4,30,6,16);sad.rotateZ(PI/2);sad.translate(0,-159,35.4);add(br,sad,eb);
  for(const s of[1,-1])add(br,tube([[s*5,-150,44],[s*5,-160,40.5],[s*4,-166,32],[s*2.4,-168,17]],1,8),eb);
  const pin=new T.LatheGeometry([[0,0],[4,0],[4.4,3],[7,5],[7.6,8],[6,11],[3,12.5],[0,13]].map(a=>new T.Vector2(...a)),28);pin.rotateX(PI);pin.translate(0,-161,15.5);add(br,pin,eb);
  const tn=(x)=>{const a=new T.CylinderGeometry(2.7,2.7,3.4,24);a.rotateX(PI/2);a.translate(x,-68,tz(-68)+4.8);add(br,a,gold);const b=new T.CylinderGeometry(1,1,7,12);b.rotateX(PI/2);b.translate(x,-68,tz(-68)+1);add(br,b,gold);const c=new T.BoxGeometry(3,16,1.6);c.translate(x,-62,tz(-62)+.6);add(br,c,gold)};tn(17*.92);
  // 弦＋振動時的殘影
  const str=grp('str'),SR=[.42,.37,.32,.16],SM=[silver,silver,metal('#cfd2d6'),metal('#e6dcc0')],blur=[];
  for(let i=0;i<4;i++){const x0=sx(i,0),z0=sz(i,0)+SR[i],xt=x0*.9,zt=tz(-57)-arc(x0)*.55+.6,pg=PEG.find(q=>q[0]==i),pi=PEG.indexOf(pg);
    const seg=(a,b)=>{const c=new T.LineCurve3(new T.Vector3(...a),new T.Vector3(...b));add(str,new T.TubeGeometry(c,1,SR[i],8),SM[i])};
    seg([x0,0,z0],[sx(i,327),327,sz(i,325)+SR[i]+.2]);seg([x0,0,z0],[xt,-58,zt]);seg([sx(i,327),327,sz(i,325)+SR[i]+.2],[pg[2]*-1.5+(i-1.5)*1.6,pg[1],pz[pi]+3.6]);
    const co=new T.CylinderGeometry(4.3,4.3,5,20,1);co.rotateZ(PI/2);co.translate((i-1.5)*1.4,pg[1],pz[pi]);add(str,co,SM[i]);
    const wr=new T.CylinderGeometry(SR[i]+.22,SR[i]+.22,22,10);wr.translate(0,-46,0);const w=add(str,wr,new T.MeshStandardMaterial({color:['#8c1d2f','#1d5a4c','#1f3f86','#8c1d2f'][i],roughness:.6}));w.position.set(lerp(x0,xt,46/58),0,lerp(z0,zt,46/58)-.0);
    const P=[],I=[],D=[];for(let k=0;k<=40;k++){const Y=lerp(0,325,k/40);for(const s of[-1,1]){P.push(sx(i,Y),Y,sz(i,Y)+SR[i]+.15);D.push(s)}if(k){const a=k*2-2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{a:{value:0},s:{value:1},c:{value:new T.Color(i==3?'#fff2cf':'#f4f6f8')}},vertexShader:'attribute float q;uniform float a,s;varying float v;void main(){v=q;float y=position.y/325.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(y<s?q*a*2.6*sin(3.14159*y/s):0.,0.,0.),1.);}',fragmentShader:'uniform vec3 c;uniform float a;varying float v;void main(){gl_FragColor=vec4(c,.42*min(1.,a*3.));\n#include <colorspace_fragment>\n}'});
    const g=geo(P,I,{q:[D,1]}),b=new T.Mesh(g,m);b.visible=false;b.frustumCulled=false;str.add(b);blur.push(b)}
  return{V,L,blur,mats:{eb,silver,gold,ivory},bow:bow({eb,silver,ivory},add)}}

// 琴弓：x 由弓根（0）到弓尖（-650），弓毛在 z=0
function bow({eb,silver,ivory},add){const B=new T.Group(),pw=wood('pernam',{roughness:.4,clearcoatRoughness:.1}),st=u=>lerp(17.5,19,u)-9.5*sin(PI*u)**1.1;
  const rows=[];for(let i=0;i<=60;i++){const u=i/60,r=lerp(4.3,2.7,ss(.1,1,u)),x=lerp(34,-648,u),z=st(cl((u-.05)/.95));rows.push(Array.from({length:16},(_,k)=>{const a=TAU*k/16;return[x,r*cos(a),z+r*sin(a)]}))}add(B,loft(rows,true,.9),pw);
  const ex=(pts,w,r,m)=>{const q=round(pts,r,4),g=new T.ExtrudeGeometry(new T.Shape(q.map(p=>new T.Vector2(...p))),{depth:w-1.6,bevelSize:.8,bevelThickness:.8,bevelSegments:3});g.rotateX(PI/2);g.translate(0,w/2-.8,0);return add(B,toCreasedNormals(g,.7),m)};
  ex([[-22,1],[20,.5],[21,13.5],[-20,13.5],[-17,8]],13,3,eb);                      // 弓根
  ex([[-631,16],[-640,8],[-646,.8],[-655,-.2],[-659,.5],[-653,9],[-648,21],[-640,21]],8.4,3,pw);ex([[-641,1],[-660.5,-1.2],[-659.5,.4],[-641,2.2]],8.6,.4,ivory);
  for(const s of[1,-1]){const e=new T.CylinderGeometry(3,3,.5,28);e.translate(0,s*6.6,7);add(B,e,ivory);const o=new T.TorusGeometry(3.4,.4,8,32);o.rotateX(PI/2);o.translate(0,s*6.6,7);add(B,o,silver)}
  const fe=new T.BoxGeometry(9,13.6,4.6);fe.translate(-19.5,0,2);add(B,fe,silver);
  const bt=new T.LatheGeometry([[0,0],[4.5,0],[4.6,1],[4.6,10],[4.2,12],[0,12.6]].map(a=>new T.Vector2(...a)),8);bt.rotateZ(-PI/2);bt.translate(35,0,17.5);add(B,bt,silver);
  for(let i=0;i<26;i++){const u=.115+i*.0042,x=lerp(34,-648,u),t=new T.TorusGeometry(4.35,.62,6,20);t.rotateY(PI/2);t.translate(x,0,st((u-.05)/.95));add(B,t,silver)}
  const lt=new T.CylinderGeometry(5.2,5,24,20);lt.rotateZ(PI/2);lt.translate(-26,0,st(.05));add(B,lt,new T.MeshStandardMaterial({color:'#3a1d10',roughness:.75}));
  const h=[];for(let i=0;i<=30;i++){const x=lerp(-20,-646,i/30);h.push([[x,-4.8,.1],[x,-4.6,-.25],[x,4.6,-.25],[x,4.8,.1],[x,4.6,.4],[x,-4.6,.4]])}add(B,loft(h,true,.5),wood('hair',{roughness:.62,clearcoat:.2,clearcoatRoughness:.4}));
  return B}
// 牆上的柔影
export function shade(){const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');x.filter='blur(16px)';x.fillStyle='#2b1a12';x.translate(128,60);x.scale(.72,.72);x.beginPath();for(const s of[1,-1])O.forEach(([a,b],i)=>{const q=s>0?[a,b]:[-O[N-i][0],O[N-i][1]];i||s<0?x.lineTo(q[0],q[1]+150):x.moveTo(q[0],q[1]+150)});x.fill();x.fillRect(-14,-20,28,190);
  const m=new T.Mesh(new T.PlaneGeometry(256/.72,512/.72),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:.5,depthWrite:false,toneMapped:false}));m.position.set(0,TOP+(60/.72)+150-256/.72,-70);m.renderOrder=-1;return m}
