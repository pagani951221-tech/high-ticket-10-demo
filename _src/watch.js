import {T,PI,TAU,sin,cos,abs,min,max,hypot,exp,sqrt,floor,lerp,cl,ease,ss,q,qa,RM,LITE,mat,BUMP,geo,loft,lathe,extrude,mesh,studio,gl,rig,bake,boot,tex,relief,RELIEF} from './lib.js';
// 機芯：單位是公釐，正面朝 +z 的是「背面」（看得到齒輪那一側），錶面在 −z
const V=(...a)=>new T.Vector3(...a),pol=(o,a,r)=>[o[0]+cos(a)*r,o[1]+sin(a)*r];
const secs=()=>{const d=new Date();return(d.getHours()%12)*3600+d.getMinutes()*60+d.getSeconds()+d.getMilliseconds()/1000};
// 每秒 5 下。一下＝解鎖（輪子先被往回推一點）→推叉子→落下→撞停、微微彈一下
const kick1=(f,a,k,w)=>f>a?exp(-(f-a)*k)*sin((f-a)*w):0,wst=f=>-.05*ss(0,.045,f)*(1-ss(.045,.085,f))+.72*ss(.055,.2,f)+.28*ss(.2,.238,f)-.05*kick1(f,.238,34,120),fst=f=>ss(.012,.19,f)+.05*kick1(f,.19,30,105);
// b 被 a 帶動：th 是從 a 看 b 的方向，算出剛好咬合的角度
const meshA=(a,na,nb,th)=>th+PI+PI/nb+(th-a)*na/nb;
const C=[0,0],B=pol(C,2.27,6.075),W3=pol(C,PI/4,4.5),W4=pol(W3,-PI/3,3.74),ES=pol(W4,-PI/4,3.52),AL=-2.183,BA=pol(ES,AL,5.8),PF=pol(ES,AL,2.54);
const RO={half:18.4,z0:-2,z1:6};
const GL=`${RELIEF(RO)}vec3 wd(vec3 d){return normalize((viewMatrix*vec4(d,0.)).xyz);}
// 拉絲：沿著刀痕的垂直方向取好幾個角度的反光平均，刀痕越近看越清楚
vec3 brush(vec3 V,vec3 n,vec3 t,float k,float c,float ro){float fa=1.-smoothstep(.12,.5,fwidth(c)),w=0.;vec3 o=vec3(0.);for(int i=-${LITE?1:2};i<=${LITE?1:2};i++){float f=float(i)*${LITE?'.8':'.5'},g=exp(-f*f*1.5)*mix(1.,.15+1.7*texture2D(nz,vec2(c,float(i)*.137+.41)).r,fa);o+=getIBLRadiance(V,normalize(n+t*f*k),ro)*g;w+=g;}return o/w;}
`;
// 每種金屬共用：旁邊的零件會映在上面，縫隙會暗下去。錶面那一側（z 很低）不算
const IBL=`if(vWp.z>-1.2&&dot(vWp.xy,vWp.xy)<214.){vec3 rw=(vec4(reflect(-geometryViewDir,geometryNormal),0.)*viewMatrix).xyz;vec4 h=hT(vWp,rw);radiance=mix(radiance,h.rgb*.8,h.a*.8);}`,AO=`if(vWp.z>-1.2&&dot(vWp.xy,vWp.xy)<220.){float ao=hAO(vWp,(vec4(normal,0.)*viewMatrix).xyz);reflectedLight.indirectSpecular*=ao;reflectedLight.indirectDiffuse*=ao;reflectedLight.directSpecular*=mix(ao,1.,.35);reflectedLight.directDiffuse*=mix(ao,1.,.35);}`;
const M=hf=>{const mk=(key,o,{ibl='',...e}={})=>mat({metalness:1,...o},{key:'w-'+key,uni:{hf},pars:GL,light:AO,...e,ibl:ibl+IBL});
  // 輪子：一圈一圈的拉絲，反光是兩道會跟著轉的扇形
  const wheel=(key,color,k,roughness)=>mk(key,{color,roughness},{vary:'varying vec2 vC;',vert:'vC=(modelMatrix*vec4(0.,0.,0.,1.)).xy;',ibl:`if(abs(dot(geometryNormal,wd(vec3(0.,0.,1.))))>.9){vec2 q=vWp.xy-vC;radiance=brush(geometryViewDir,geometryNormal,wd(vec3(normalize(q+1e-5),0.)),${k},length(q)*.62,material.roughness);}`});
  const gold=wheel('gold','#e2b266','.62',.2),steel=wheel('steel','#cfd4da','.5',.17);
  const pol0=mk('pol',{color:'#dfe3e7',roughness:.07}),chat=mk('chat',{color:'#e6bd6c',roughness:.09});
  // 燒藍：側面看會偏紫
  const blue=mk('blue',{color:'#1a3384',roughness:.1},{color:'float f=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.05,.34),f*f);'});
  const ruby=mat({color:'#a80a30',roughness:.03,clearcoat:1,emissive:'#4a0014',emissiveIntensity:.4},{key:'w-ruby',uni:{hf},pars:GL,light:AO});
  const FL='vec3 fz=wd(vec3(0.,0.,1.));',edge='if(dot(normalize(vNormal),normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz))<.985)roughnessFactor=.06;';
  // 日內瓦紋：一條一條的弧形刀痕，每一條的傾斜從一邊慢慢轉到另一邊；邊緣是拋亮的倒角
  const bridge=mk('bridge',{color:'#dadee2',roughness:.15},{rough:edge,normal:FL+`if(dot(normal,fz)>.985){vec2 p=mat2(.814,-.581,.581,.814)*vWp.xy;float k=fract(p.x/2.35)-.5;normal=normalize(normal+wd(vec3(.814,-.581,0.))*k*.36);}`,ibl:FL+`if(dot(normalize(vNormal),fz)>.985){vec2 p=mat2(.814,-.581,.581,.814)*vWp.xy;vec2 q=vec2(p.x-(floor(p.x/2.35)+.5)*2.35,mod(p.y,40.)-60.);vec2 d=normalize(q);radiance=brush(geometryViewDir,geometryNormal,wd(vec3(mat2(.814,.581,-.581,.814)*d,0.)),.34,length(q)*.55,material.roughness);}`});
  // 珍珠紋：一顆疊著一顆磨出來的圓點，每顆都有自己的扇形反光
  const plate=mk('plate',{color:'#c9ced4',roughness:.2},{rough:edge,ibl:FL+`if(dot(normalize(vNormal),fz)>.985){vec2 g=vWp.xy/.52;g.x+=mod(floor(g.y),2.)*.5;vec2 id=floor(g),bd=vec2(0.);float bo=-1e9;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=id+vec2(float(i),float(j)),d=g-c-.5;float o=c.y*64.+c.x;if(length(d)<.78&&o>bo){bo=o;bd=d;}}float r=length(bd);radiance=brush(geometryViewDir,normalize(geometryNormal+wd(vec3(normalize(bd+1e-4),0.))*.05*smoothstep(.5,.78,r)),wd(vec3(normalize(bd+1e-4),0.)),.4,r*.27+bo*.013,material.roughness)*(1.-.12*smoothstep(.66,.78,r));}`});
  // 錶殼側面：直紋
  const brushed=mk('case',{color:'#cdd2d7',roughness:.2},{ibl:'radiance=brush(geometryViewDir,geometryNormal,wd(vec3(0.,0.,1.)),.3,vWp.z*.5+vWp.x*.02,material.roughness);'});
  // 發條：w＝捲緊多少。鬆的時候貼著外牆，緊的時候全部擠在中間
  const wound={value:0},spr=mat({color:'#93a0b3',metalness:1,roughness:.16,side:T.DoubleSide},{key:'w-main',uni:{wound},vpars:'uniform float wound;',vert:'{float u=uv.x,e=uv.y,w=wound;float a=(u-1.)*(8.5+w*4.)*6.28318;float lo=mix(1.1,4.54-(1.-u)*1.36,smoothstep(0.,.2,u)),hi=mix(1.1+u*1.36,4.54,smoothstep(.84,1.,u));float r=mix(lo,hi,w)+(e>1.5?.075:0.);vec2 d=vec2(cos(a),sin(a));transformed.xy=d*r;vNormal=normalize(normalMatrix*(e>.5?vec3(0.,0.,1.):vec3(d,0.)));}'});
  return{gold,steel,pol:pol0,blue,chat,ruby,bridge,plate,spr,brushed,wound}};
// 齒輪：擺線齒形，中間挖空留輻條
const teeth=(n,m,add=1,ded=1.2)=>{const o=[],r=n*m/2,a=TAU/n;for(let i=0;i<n;i++)for(const[u,k]of[[-.36,r-m*ded],[-.25,r-m*.45],[-.215,r+m*.1],[-.13,r+m*add*.72],[0,r+m*add],[.13,r+m*add*.72],[.215,r+m*.1],[.25,r-m*.45],[.36,r-m*ded]])o.push([cos((i+u)*a)*k,sin((i+u)*a)*k]);return o};
const spokes=(n,R,h,w)=>Array.from({length:n},(_,i)=>{const o=[],b=i*TAU/n,e=TAU/n,g=w/2;const A=Math.asin(g/R),H=Math.asin(min(.95,g/h));for(let j=0;j<=14;j++){const t=lerp(b+A,b+e-A,j/14);o.push([cos(t)*R,sin(t)*R])}for(let j=0;j<=8;j++){const t=lerp(b+e-H,b+H,j/8);o.push([cos(t)*h,sin(t)*h])}return o.reverse()});
const flat=(pts,d,holes=[],bv=.02)=>extrude(pts,d,bv,1,holes);
const circle=(r,n=48,o=[0,0])=>Array.from({length:n},(_,i)=>[o[0]+cos(i*TAU/n)*r,o[1]+sin(i*TAU/n)*r]);
// 夾板：沿一條弧線長出來，兩端是圓的
function arm(p,rs){const[a,b,c]=p,n=26,L=[],R=[],at=t=>[0,1].map(i=>(1-t)*(1-t)*a[i]+2*t*(1-t)*b[i]+t*t*c[i]),w=t=>{const s=t*(rs.length-1),i=min(rs.length-2,s|0);return lerp(rs[i],rs[i+1],ease(s-i))};
  for(let i=0;i<=n;i++){const t=i/n,o=at(t),d=at(min(1,t+.01)),e=at(max(0,t-.01)),l=hypot(d[0]-e[0],d[1]-e[1]),nx=-(d[1]-e[1])/l,ny=(d[0]-e[0])/l,k=w(t);L.push([o[0]+nx*k,o[1]+ny*k]);R.push([o[0]-nx*k,o[1]-ny*k])}
  const cap=(o,f,t,r)=>{const A=Math.atan2(f[1]-o[1],f[0]-o[0]);return Array.from({length:11},(_,i)=>[o[0]+cos(A-(i+1)*PI/12)*r,o[1]+sin(A-(i+1)*PI/12)*r])};return[...R,...cap(at(1),R[n],0,w(1)).map((_,i)=>{const o=at(1),A=Math.atan2(R[n][1]-o[1],R[n][0]-o[0]);return[o[0]+cos(A+(i+1)*PI/12)*w(1),o[1]+sin(A+(i+1)*PI/12)*w(1)]}),...L.reverse(),...Array.from({length:11},(_,i)=>{const o=at(0),A=Math.atan2(L[n][1]-o[1],L[n][0]-o[0]);return[o[0]+cos(A+(i+1)*PI/12)*w(0),o[1]+sin(A+(i+1)*PI/12)*w(0)]})]}
function movement(rd){const hf={value:null},m=M(hf),g=new T.Group(),add=(p,ge,mt,x=0,y=0,z=0)=>mesh(p,ge,mt,{at:[x,y,z]}),grp=(o,z=0,p=g)=>{const e=new T.Group();e.position.set(o[0],o[1],z);p.add(e);return e};
  const jewel=(o,z,r=.42,p=g)=>{const e=grp(o,z,p);add(e,lathe([[r*1.02,-.1],[r*1.62,-.1],[r*1.62,.05],[r*1.5,.09],[r*1.14,.03],[r*1.02,0],[r*1.02,-.1]],40).rotateX(PI/2),m.chat);add(e,lathe([[r*.2,-.1],[r*1.03,-.1],[r*1.03,.015],[r*.9,.05],[r*.5,.03],[r*.24,-.035],[r*.2,-.1]],40).rotateX(PI/2),m.ruby);add(e,new T.CylinderGeometry(r*.17,r*.17,.2,16).rotateX(PI/2),m.pol,0,0,-.03);return e};
  const SC=[];const screw=(x,y,z,r=.62,p=g,a=x*3+y)=>{const e=grp([x,y],z,p);e.rotation.z=a;SC.push({e,a,z,p});const s=r*.13;for(const k of[1,-1]){const o=[];for(let i=0;i<=20;i++){const t=lerp(Math.asin(s/r),PI-Math.asin(s/r),i/20);o.push([cos(t)*r,k*sin(t)*r])}add(e,extrude(k>0?o:o.reverse(),.2,.05,2),m.blue)}add(e,new T.CylinderGeometry(r*.96,r*.96,.08,28).rotateX(PI/2),m.blue,0,0,.03);add(e,lathe([[r*1.02,-.02],[r*1.28,-.02],[r*1.28,.015],[r*1.02,.015],[r*1.02,-.02]],40).rotateX(PI/2),m.pol);return e};
  // 底板、邊框、龍頭
  const R=14.4;add(g,lathe([[0,-1.1],[R,-1.1],[R,-.35],[R-.35,0],[0,0]],128).rotateX(PI/2),m.plate);
  add(g,lathe([[R+.1,-2.3],[R+1.9,-2.3],[R+2.5,-1.6],[R+2.6,1.8],[R+1.9,2.7],[R+.7,2.9],[R+.1,2.3],[R+.1,-2.3]],160).rotateX(PI/2),m.pol);add(g,lathe([[R+2.52,-1.5],[R+2.66,-1.4],[R+2.72,1.7],[R+2.6,1.82],[R+2.52,-1.5]],160).rotateX(PI/2),m.brushed);
  for(const a of[1,-1]){for(const b of[1,-1]){const L=[];for(let i=0;i<=12;i++){const t=i/12,y=lerp(11.4,21.6,t),w=lerp(1.75,1.15,t),h=lerp(2.1,1.15,t)*(i==12?.8:1),z=.2+2.5*t*t,x=10.7-.5*t;L.push(round4([[x-w,z-h],[x+w,z-h],[x+w,z+h],[x-w,z+h]]).map(([u,v])=>[u*b,y*a,v]))}add(g,loft(L,{crease:.5}),m.pol)}add(g,new T.CylinderGeometry(.42,.42,19,20).rotateZ(PI/2),m.pol,0,19.9*a,2.2)}
  // 皮錶帶：邊緣車一圈米白線
  {const ld=mat({color:'#7b4a2b',roughness:.62,clearcoat:.25,clearcoatRoughness:.55},{key:'w-strap',pars:BUMP,color:'float g=fb3(vO*7.);diffuseColor.rgb*=.72+.5*g;diffuseColor.rgb*=mix(1.,.6,smoothstep(.35,.0,fb3(vO*26.)));',normal:'normal=bump(normal,fb3(vO*26.)*.05+fb3(vO*8.)*.07,1.);'}),th=new T.MeshStandardMaterial({color:'#e8dcc4',roughness:.8}),path=t=>[19.9+t*44,2.2+t*t*30+t*2];
    for(const a of[1,-1]){const L=[];for(let i=0;i<=40;i++){const t=i/40,[y,z]=path(t),w=lerp(8.6,7.5,t),h=lerp(1.35,.85,ss(0,.18,t))*(i==0?.35:1);L.push(round4([[-w,-h],[w,-h],[w,h],[-w,h]],.6).map(([u,v])=>[u,(y-v*t*.9*0)*a,z+v]))}add(g,loft(L,{crease:.6}),ld);
      const st=new T.CapsuleGeometry(.1,.62,3,8),N=36,I=new T.InstancedMesh(st,th,N*4),o=new T.Object3D();let k=0;for(let i=0;i<N;i++)for(const b of[1,-1])for(const f of[1,-1]){const t=.03+i/N*.97,[y,z]=path(t),[y2,z2]=path(t+.01),w=lerp(8.6,7.5,t)-.85,h=lerp(1.35,.85,ss(0,.18,t));o.position.set(b*w,y*a,z+f*h);o.rotation.x=a*Math.atan2(z2-z,y2-y);o.updateMatrix();I.setMatrixAt(k++,o.matrix)}I.castShadow=false;g.add(I)}}
  const kn=grp([-R-2.5,0],.2);{const r=[];for(let i=0;i<=4;i++)r.push(Array.from({length:144},(_,j)=>{const t=j/144*TAU,k=(i==0||i==4?1.62:1.8)*(1+.035*sin(j/144*TAU*36));return[-[0,.25,.9,1.55,1.8][i]-.5,cos(t)*k,sin(t)*k]}));mesh(kn,loft(r,{crease:.5}),m.pol);mesh(kn,new T.CylinderGeometry(.7,.7,1.4,24).rotateZ(PI/2),m.pol)}
  // 發條盒
  const bar=grp(B,.18),lid=grp(B,.18);add(bar,flat(teeth(80,.135),.34),m.gold);add(bar,lathe([[4.62,.3],[4.86,.3],[4.86,1.15],[4.62,1.15],[4.62,.3]],96).rotateX(PI/2),m.gold);add(bar,new T.CylinderGeometry(1.05,1.05,1.05,40).rotateX(PI/2),m.steel,0,0,.75);
  let ms;{const n=LITE?520:900,P=[],U=[],I=[];for(let i=0;i<=n;i++){for(const[e,z]of[[0,.42],[0,1.12],[1,1.12],[2,1.12]]){P.push(3,0,z);U.push(i/n,e)}if(i){const a=i*4,b=a-4;I.push(b,a,b+1,b+1,a,a+1,b+2,a+2,b+3,b+3,a+2,a+3)}}const e=geo(P,I,{uv:[U,2]});e.computeVertexNormals();ms=add(bar,e,m.spr);ms.castShadow=false;ms.frustumCulled=false}
  add(lid,lathe([[.9,1.16],[4.86,1.16],[4.86,1.3],[4.5,1.36],[.9,1.36],[.9,1.16]],96).rotateX(PI/2),m.gold);
  // 上鍊的大鋼輪、小鋼輪和蓋住它們的夾板
  const top=new T.Group();g.add(top);{const o=[],e=13.7;for(let i=0;i<=40;i++)o.push([cos(lerp(1.16,3.62,i/40))*e,sin(lerp(1.16,3.62,i/40))*e]);const cut=[[-8.6,-4.4],[-6.2,-3.1],[-4.9,-1.4],[-4.3,.4],[-3.3,2.2],[-1.6,3.7],[.3,4.55],[2.0,6.2],[3.6,9.2]];const cv=new T.CatmullRomCurve3(cut.map(p=>V(...p,0))).getPoints(40).map(p=>[p.x,p.y]);const br=[...o,...cv];add(top,extrude(br,.62,.15,4),m.bridge,0,0,1.78);screw(-1.2,12,2.4,.8,top);screw(-12.1,-3.4,2.4,.8,top);screw(-9.4,8.6,2.4,.8,top)}
  const rat=grp(B,2.44,top),crn=grp([-9.72,1.05],2.44,top);add(rat,flat(teeth(56,.15,.8,1),.36,[],.04),m.steel);add(crn,flat(teeth(34,.15,.8,1),.36,[],.04),m.steel);screw(0,0,.34,1.15,rat,.6);screw(0,0,.34,.9,crn,1.2);
  // 走時輪系
  const wh=(o,n,md,z,mt,sp,hub)=>{const e=grp(o,z),r=n*md/2;add(e,flat(teeth(n,md),.2,sp?spokes(sp,r-md*3.4,r*hub,r*.12):[]),mt);return e},pin=(o,n,md,z,l)=>{const e=grp(o,z);add(e,flat(teeth(n,md,.9,1.1),l,[],.015),m.pol);return e};
  const cp=pin(C,10,.135,.2,.5),cw=wh(C,80,.1125,1.42,m.gold,5,.2),p3=pin(W3,10,.1125,1.05,.72),w3=wh(W3,75,.088,.62,m.gold,5,.2),p4=pin(W4,10,.088,.42,.6),w4=wh(W4,80,.08,1.5,m.gold,5,.2),pe=pin(ES,8,.08,1.35,.5);
  for(const[o,z]of[[C,1.0],[W3,.95],[W4,1.0],[ES,.9]])add(g,new T.CylinderGeometry(.2,.2,2.1,20).rotateX(PI/2),m.pol,o[0],o[1],z);
  // 擒縱輪：15 齒，齒尖往前勾
  const ew=grp(ES,.72);{const o=[];for(let i=0;i<15;i++)for(const[a,r]of[[-.42,1.52],[-.20,1.66],[-.055,2.12],[-.02,2.24],[.10,2.16],[.115,2.04],[.02,1.72],[.16,1.52]])o.push([cos((-i+a)*TAU/15)*r,sin((-i+a)*TAU/15)*r]);o.reverse();add(ew,flat(o,.22,spokes(4,1.24,.36,.24),.025),m.steel)}
  // 擒縱叉：兩顆紅寶石一放一擋
  const fk=grp(PF,.74);{const D=AL,st=[pol(ES,AL+PI/6,2.2),pol(ES,AL-PI/6,2.2)].map(p=>[p[0]-PF[0],p[1]-PF[1]]),end=[BA[0]-PF[0]-cos(D)*.62,BA[1]-PF[1]-sin(D)*.62];for(const s of st)add(fk,flat(arm([s,[s[0]*.35-cos(D)*.12,s[1]*.35-sin(D)*.12],[0,0]],[.17,.2,.3]),.2),m.steel);add(fk,flat(arm([[0,0],[end[0]*.5,end[1]*.5],end],[.3,.14,.17]),.2),m.steel);const nx=-sin(D),ny=cos(D);for(const k of[1,-1])add(fk,flat(arm([end,[end[0]+cos(D)*.12+nx*k*.2,end[1]+sin(D)*.12+ny*k*.2],[end[0]+cos(D)*.36+nx*k*.2,end[1]+sin(D)*.36+ny*k*.2]],[.15,.11,.07]),.2),m.steel);
    st.forEach((s,i)=>{const a=Math.atan2(s[1]+PF[1]-ES[1],s[0]+PF[0]-ES[0]),e=new T.Mesh(new T.BoxGeometry(.95,.26,.24),m.ruby);e.castShadow=true;e.position.set(s[0]+cos(a)*.18,s[1]+sin(a)*.18,.1);e.rotation.z=a+(i?.22:-.22);fk.add(e)});add(fk,new T.CylinderGeometry(.13,.13,1,16).rotateX(PI/2),m.pol,0,0,.2)}
  // 擺輪和游絲
  const bal=grp(BA,1.95),RB=4.15;add(bal,lathe([[RB-.42,0],[RB,0],[RB,.42],[RB-.42,.42],[RB-.42,0]],128).rotateX(PI/2),m.gold);add(bal,flat(arm([[-RB+.3,0],[0,0],[RB-.3,0]],[.3,.22,.5,.22,.3]),.2),m.gold,0,0,.1);for(let i=0;i<16;i++){const a=(i+.5)*TAU/16,e=grp(pol([0,0],a,RB+.13),.21,bal);e.rotation.z=a;add(e,new T.CylinderGeometry(.2,.2,.3,18).rotateZ(PI/2),m.chat);add(e,new T.CylinderGeometry(.09,.09,.32,10).rotateZ(PI/2),m.pol)}add(bal,new T.CylinderGeometry(.62,.62,.12,36).rotateX(PI/2),m.steel,0,0,-.55);add(bal,new T.CylinderGeometry(.16,.16,2.6,18).rotateX(PI/2),m.pol,0,0,.1);add(bal,new T.CylinderGeometry(.1,.1,.4,12).rotateX(PI/2),m.ruby,-cos(AL)*.42,-sin(AL)*.42,-.75);add(bal,new T.CylinderGeometry(.42,.42,.3,28).rotateX(PI/2),m.chat,0,0,.62);
  const phi={value:0},hsm=mat({color:'#2a55c4',metalness:1,roughness:.2,side:T.DoubleSide},{key:'w-hair',uni:{phi},vpars:'uniform float phi;',vert:'{float a=phi*(1.-uv.y);float c=cos(a),s=sin(a);transformed.xy=mat2(c,s,-s,c)*transformed.xy*(1.+phi*.012*sin(uv.y*3.14159));}'}),hs=grp(BA,2.62);{const n=LITE?520:900,rows=[];for(let i=0;i<=n;i++){const u=i/n,t=u*11*TAU,r=lerp(.46,2.55,u);rows.push([[r-.028,-.09],[r+.028,-.09],[r+.028,.09],[r-.028,.09]].map(([a,z])=>[cos(t)*a,sin(t)*a,z]))}add(hs,loft(rows,{crease:.5}),hsm)}
  // 一支一支的夾板，壓著寶石和軸
  const bz={};for(const[k,a,b,c,rs,z,h]of[['c',C,[-3.6,-1.6],[-9.3,-8.3],[.95,.72,.9,1.35],1.86,.5],['3',W3,[5.2,6.9],[7.7,10],[.85,.62,.8,1.25],1.86,.5],['4',W4,[8.6,.3],[12,3.2],[.8,.6,.75,1.15],1.96,.5],['e',ES,[10.2,-2.4],[12.4,-4.1],[.72,.55,.8,1.05],1.96,.5],['b',BA,[1.6,-9],[-3.9,-11.8],[1.0,.85,1.2,1.7],3.0,.62]]){const e=new T.Group();g.add(e);bz[k]=e;add(e,extrude(arm([a,b,c],rs),h,.14,4),m.bridge,0,0,z);const fr=rs.at(-1),f=arm([[lerp(c[0],b[0],.12),lerp(c[1],b[1],.12)],c,c],[fr*.8,fr*.92]);add(e,extrude(f,z,.03,1),m.bridge,0,0,.01);screw(c[0],c[1],z+h-.03,fr*.55,e);jewel(a,z+h+.03,k=='b'?.5:.4,e)}
  {const e=bz.b,z=3.64;add(e,flat(arm([[BA[0]+.2,BA[1]-.2],[BA[0]+1.4,BA[1]+.6],[BA[0]+2.6,BA[1]+1.4]],[.75,.35,.16]),.14),m.pol,0,0,z-.02);jewel(BA,z+.17,.44,e)}
  screw(-6.4,-10.6,.02,.55);screw(-11.2,-6.2,.02,.5);screw(9.8,-8.4,.02,.55);
  // 錶面
  const dl=new T.Group();dl.position.z=-1.12;dl.rotation.y=PI;g.add(dl);const cv=document.createElement('canvas'),S=LITE?1024:1800;cv.width=cv.height=S;const x=cv.getContext('2d');x.fillStyle='#e9e7de';x.fillRect(0,0,S,S);x.translate(S/2,S/2);x.fillStyle='#141a26';const u=S/28.4;for(let i=0;i<60;i++){x.save();x.rotate(i*TAU/60);i%5&&x.fillRect(-u*.045,-13.3*u,u*.09,u*.62);x.restore()}x.font=`500 ${u*3.7}px "Barlow Condensed",sans-serif`;x.textAlign='center';x.textBaseline='alphabetic';for(let i=1;i<=12;i++){const a=i*TAU/12,mt=x.measureText(''+i);x.fillText(i,sin(a)*10.4*u,-cos(a)*10.4*u+(mt.actualBoundingBoxAscent-mt.actualBoundingBoxDescent)/2)}x.font=`700 ${u*1.02}px "Noto Sans TC",sans-serif`;x.fillText('永安鐘錶行',0,-4.6*u);x.font=`500 ${u*.82}px "Noto Sans TC",sans-serif`;x.fillText('台中西屯',0,5.4*u);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
  const dg=new T.CircleGeometry(14.2,128);mesh(dl,dg,new T.MeshPhysicalMaterial({map:tx,roughness:.3,clearcoat:.8,clearcoatRoughness:.08}),{at:[0,0,.1],cast:false});add(dl,lathe([[14.1,0],[15.4,0],[15.4,1.1],[14.9,1.05],[14.15,.3],[14.1,0]],128).rotateX(PI/2),m.pol);
  for(let i=0;i<12;i++){const e=grp([0,0],.1,dl);e.rotation.z=i*TAU/12;add(e,blade([[.17,12.2],[.17,13.42]],.26),m.pol)}
  mesh(dl,lathe([[0,1.75],[8,1.66],[13.6,1.32],[14.7,1.06],[14.7,1.0],[0,1.0]],96).rotateX(PI/2),new T.MeshPhysicalMaterial({color:0,roughness:0,envMapIntensity:.55,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}),{cast:false,recv:false}).renderOrder=5;
  const hand=(l,w,mt,z,tail=.18)=>{const e=grp([0,0],z,dl);add(e,blade([[w*.3,-l*tail],[w*.36,-l*.04],[w*.5,l*.12],[w*.42,l*.74],[.02,l]],.2),mt);add(e,new T.CylinderGeometry(w*.72,w*.72,.22,32).rotateX(PI/2),mt,0,0,.1);return e},red=new T.MeshPhysicalMaterial({color:'#b3123f',roughness:.35,clearcoat:.6}),hh=hand(7.4,1.15,m.blue,.4),mh=hand(12,.92,m.blue,.68),sh=hand(12.9,.22,red,.96,.24);
  bake(g,[top,bar,lid,rat,crn,cp,cw,p3,w3,p4,w4,pe,ew,fk,bal,hs,kn,...Object.values(bz),hh,mh,sh,...SC.filter(s=>s.p!=rat&&s.p!=crn).map(s=>s.e)]);
  const rl=relief(rd,g,{...RO,skip:[ms]});hf.value=rl.hf.value;
  // 組裝順序：先放的在最底下。拆開時照順序往上抬，螺絲一定先鬆開
  const base=e=>({e,x:e.position.x,y:e.position.y,z:e.position.z}),PT=[[bar,lid],[cp,cw],[p3,w3],[p4,w4],[pe,ew],[bz.c],[bz['3']],[bz['4']],[fk],[bz.e],[top],[bal,hs],[bz.b]].map(L=>L.map(base)),n=PT.length,cen=[B,C,W3,W4,ES,[-3,-3],[7,6],[11,1.5],PF,[10,-4],[-7,6],BA,BA],SK=SC.filter(s=>s.p!=rat&&s.p!=crn).map(s=>({...s,k:s.p==top?10:s.p==g?-1:PT.findIndex(L=>L[0].e==s.p)}));
  const st={open:0,off:0,take:0,run:1,wind:0,dial:null};let clk=secs();
  const up=(s,t,amp=2.5)=>{const X=RM?s*5:s*5+.1,n0=floor(X),f=X-n0,b=RM?n0/5:(n0+wst(f))/5,a1=b/3600*TAU,x1=meshA(a1,10,80,2.27),t3=PI/4,t4=-PI/3,t5=-PI/4;cp.rotation.z=cw.rotation.z=a1;bar.rotation.z=x1;const r3=meshA(a1,80,10,t3),r4=meshA(r3,75,10,t4),r5=meshA(r4,80,8,t5);p3.rotation.z=w3.rotation.z=r3;p4.rotation.z=w4.rotation.z=r4;pe.rotation.z=r5;ew.rotation.z=AL+PI/6-(b*5%30)*TAU/30;const sw=sin(RM?.6:s*5*PI)*st.run;fk.rotation.z=(n0%2?1:-1)*.085*lerp(-1,1,RM?1:fst(f));bal.rotation.z=phi.value=sw*amp;
    const ds=st.dial??s;hh.rotation.z=-ds/43200*TAU;mh.rotation.z=-ds/3600*TAU;sh.rotation.z=-(st.dial==null?b:ds)/60*TAU;
    m.wound.value=cl(st.wind);rat.rotation.z=-st.wind*TAU*1.6;crn.rotation.z=meshA(rat.rotation.z,56,34,Math.atan2(1.05-B[1],-9.72-B[0]));kn.rotation.x=st.wind*TAU*2.6;
    // 拆裝：u＝這一件抬起多少。最後 15% 慢慢放進去
    const T1=st.take*(n+4);PT.forEach((L,i)=>{const u=ease(cl((T1-(n-1-i))/4.6)),h=u*(2.5+i*1.75),c=cen[i],w=u*(1-u)*4;for(const q of L){q.e.position.set(q.x+c[0]*u*.16+w*.2,q.y+c[1]*u*.16+w*.5,q.z+h);q.e.rotation.x=w*.05;q.e.visible=true}});
    for(const q of SK){const u=q.k<0?0:cl((T1-(n-1-q.k)+1.1)/2.4),v=ease(u);q.e.position.z=q.z+v*2.6;q.e.rotation.z=q.a+min(1,u*1.6)*TAU*2.2}
    const o=st.open;if(o>0){top.position.x-=o*9;top.position.y+=o*10;top.position.z+=o*9;lid.position.x-=o*2.5;lid.position.y+=o*7;lid.position.z+=o*6.5;top.visible=lid.visible=o<.995}const z=st.off;if(z>0){for(const e of[bal,hs,bz.b]){e.position.x-=z*9;e.position.y-=z*11;e.position.z+=z*8;e.visible=z<.995}bz.e.position.x+=z*10;bz.e.position.y-=z*3;bz.e.position.z+=z*7;bz.e.visible=z<.995}};
  let fr=0;return{g,up,st,shoot(force){if(force||fr++%(LITE?4:2)==0)rl.shoot()}}}
const round4=(p,r=.45)=>p.flatMap((c,i)=>{const a=p.at(i-1),b=p[(i+1)%4],k=e=>{const l=hypot(e[0]-c[0],e[1]-c[1]),t=r/l;return[lerp(c[0],e[0],t),lerp(c[1],e[1],t)]};const A=k(a),D=k(b);return[A,[(A[0]+D[0]+c[0]*2)/4,(A[1]+D[1]+c[1]*2)/4],D]});
// 中間有稜線的針、時標：左右兩面反光不一樣
function blade(E,h){const P=[],I=[],n=E.length;for(const[x,y]of E)P.push(-x,y,0,0,y,h,x,y,0);for(let i=0;i<n-1;i++){const a=i*3,b=a+3;I.push(a,a+1,b,b,a+1,b+1,a+1,a+2,b+1,b+1,a+2,b+2)}I.push(0,2,1,n*3-3,n*3-2,n*3-1);const e=geo(P,I).toNonIndexed();e.computeVertexNormals();return e}
const ST=hdr=>({hdr,hk:.92,hr:.18,boxes:[[9,5,[-13,15,14],5],[2.4,20,[22,4,6],5,'#eaf2ff'],[16,2.4,[2,-17,20],2.2,'#fff3e0'],[26,10,[0,8,-24],1.6],[5,14,[16,8,-16],3.4]],env:1.12,sun:[[-13,17,24],1.7,'#fff4e4'],fill:[[[10,12,-22],1.2,'#fff']],area:23,far:80,radius:5});
function hero(hdr){const cv=q('#mv'),R=gl(cv),sc=new T.Scene();R.setClearColor(0,0);studio(R,sc,ST(hdr));const mv=movement(R),{st}=mv,btn=q('#take');sc.add(mv.g);
  // 一打開是拆開的，零件一件一件裝回去，裝好才開始走，指針追上現在的時間
  let want=0,clk=secs()-(RM?0:420),wv=0,wt=0;st.take=RM?0:1;st.run=RM?1:0;
  btn?.addEventListener('click',()=>{want=want?0:1;btn.textContent=want?'裝回去':'拆開看';btn.setAttribute('aria-pressed',!!want);if(RM)st.take=want;S.kick()});
  cv.addEventListener('click',()=>{if(want||RM)return;wt+=.34;S.kick()});
  const S=rig({cv,sec:q('.hero'),R,scene:sc,fov:24,ref:1.5,keys:{land:[{t:[0,0,0],a:-.34,e:.24,r:.0,d:80,x:.225,y:.02}],port:[{t:[0,0,0],a:-.24,e:.2,d:112,x:.17,y:-.05}]},par:[.22,.16],near:5,far:260,update(_,{t,dt}){
    if(!RM){const v=dt/(want?1.9:2.9);st.take=cl(st.take+(want?v:-v));const on=st.take<.04;st.run+=((on?1:0)-st.run)*(1-exp(-dt*(on?1.6:7)));const now=secs();if(on){const gap=now-clk;clk=abs(gap)>1.2?clk+gap*(1-exp(-dt*3.2)):now}
      // 上鍊：轉一下、停一下，棘輪會倒退一點點卡住
      wv+=((wt-st.wind)*60-wv*13)*dt;st.wind+=wv*dt;if(wt>1.7&&abs(wv)<.01){wt-=1;st.wind-=1}}
    const tk=ease(st.take);S.add={a:-tk*.62,e:tk*.12,d:tk*.3,x:S.port?-tk*.2:-tk*.12};mv.up(RM?secs():clk,t,2.5);mv.shoot();R.shadowMap.needsUpdate=true;return!RM}});S.start()}
function train(hdr){const cv=q('#line'),R=gl(cv),sc=new T.Scene();R.setClearColor(0,0);studio(R,sc,ST(hdr));const mv=movement(R),{st}=mv;sc.add(mv.g);const li=qa('#cap li'),ln=q('#lead line'),dot=q('#lead circle');
  // p＝[發條盒打開多少, 時間放慢多少, 擺輪拿開多少]
  const K=(t,a,e,d,o,p)=>({t,a,e,d,p,...o}),land=[K([-3.6,3.6,1],-.40,.34,46,{},[1,0,0]),K([3,1.0,1],.32,.28,36,{},[0,0,0]),K([6.5,-3.6,.8],-.16,.22,17.5,{},[0,1,1]),K([3.7,-6.6,2],-.30,.42,29,{},[0,1,0]),K([0,0,-1],PI+.2,.12,86,{},[0,0,0])],port=land.map((k,i)=>({...k,d:k.d*(i==4?1.2:1.12)})),tip=[[B[0]-3.4,B[1]+.6,1.3],[...pol(C,4.25,4.25),1.6],[...pol(ES,AL-PI/6,2.75),.95],[BA[0]-3.9,BA[1]+1,2.4]],v=V();let ck=0,s0=secs(),wt=0,dv=0;
  const S=rig({cv,sec:q('.train'),R,scene:sc,fov:24,ref:1.5,keys:{land,port},li,par:[.16,.1],near:3,far:260,update([o,sl,of],{t,dt}){ck+=dt*lerp(1,.1,sl);st.open=ease(o);st.off=ease(of);
    // 發條：手轉三下捲緊，再慢慢放鬆
    if(o>.4){wt=(wt+dt)%11;const w=wt<4.2?(floor(wt/1.4)+ss(.1,1.0,wt%1.4)-.05*ss(1.0,1.2,wt%1.4))/3:lerp(1,.0,ease(cl((wt-4.8)/6)));st.wind+=(w-st.wind)*(1-exp(-dt*9))}
    // 錶面：指針從 10 點 8 分走到現在
    if(S.seg==4&&!RM){dv=min(1,dv+dt/2.1);const e=1-(1-dv)**3;st.dial=dv<1?lerp(36516,secs()<36516?secs()+43200:secs(),e):null}else if(S.f<3.4)dv=0;
    mv.up(sl>.02?s0+ck:secs(),t,lerp(2.5,3.3,sl));mv.shoot();if(sl<.02){s0=secs();ck=0}const i=min(3,max(0,S.seg));v.set(...tip[i]).project(S.cam);const b=li[i].getBoundingClientRect(),r=cv.parentNode.getBoundingClientRect(),X=(v.x+1)/2*S.W+cv.offsetLeft,Y=(1-v.y)/2*S.H;ln.setAttribute('x1',b.right-r.left+18);ln.setAttribute('y1',b.top-r.top+li[i].firstChild.offsetHeight/2);ln.setAttribute('x2',X);ln.setAttribute('y2',Y);dot.setAttribute('cx',X);dot.setAttribute('cy',Y);q('#lead').classList.toggle('on',S.seg>=0&&S.seg<4);R.shadowMap.needsUpdate=true;return!RM}});S.start()}
boot(()=>{return Promise.all([tex('light'),document.fonts.load('500 40px "Barlow Condensed"').catch(()=>{})]).then(([h])=>{hero(h);setTimeout(()=>train(h),900)})});
