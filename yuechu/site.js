// 首屏：平面圖立起來變成房子，播一次停在最後一格，點一下重播
{const box=$('#mv'),V=clip('m/h'),go=()=>{V.currentTime=0;play(V)};box.append(V);load(V);if(RM)V.addEventListener('loadedmetadata',()=>{V.currentTime=1e3},{once:true});else play(V);[box,$('#re')].forEach(e=>e.addEventListener('click',go))}

// 選板材：m/a 是櫃子一片一片裝起來（只播一次）；m/b1–b4 前 1 秒開門、後 1 秒關門，四種板材的時間軸一樣，換板材時對到同一格
const BN=['淺橡木','胡桃木','煙燻木','奶茶色'],BT=['顏色淺、木紋清楚，房間小也不會悶。','偏紅的深棕色，配白牆很穩。','木紋細、顏色深，灰塵和指紋要常擦。','沒有木紋的素色，跟木地板搭著用。'];let bd=0;
{const box=$('#cab'),A=clip('m/a'),VB=BN.map((_,i)=>clip('m/b'+(i+1))),D=$('#door'),SW=$$('#sw button');[A,...VB].forEach(v=>{v.setAttribute('aria-hidden','true');box.append(v)});A.classList.add('on');let open=false,built=RM,z=1,raf=0;
  const T=1,at=()=>open?T:0,stop=v=>{cancelAnimationFrame(raf);const g=()=>{if(v.paused&&v.readyState>1)return;if(open&&v.currentTime>=T-.02){v.pause();return}raf=requestAnimationFrame(g)};raf=requestAnimationFrame(g)};
  const show=v=>{const f=()=>{v.style.zIndex=++z;v.classList.remove('sw');void v.offsetWidth;v.classList.add('on','sw')};v.readyState>1&&!v.seeking?f():v.addEventListener(v.seeking?'seeked':'loadeddata',f,{once:true})};
  const ui=()=>{SW.forEach((b,i)=>b.setAttribute('aria-pressed',i==bd));$('#bd').textContent=BT[bd];D.textContent=open?'關上櫃門':'打開櫃門'};
  const pick=i=>{const o=VB[bd];bd=i;built=true;const v=VB[i];load(v);const go=()=>{if(bd!=i)return;o.pause();v.pause();v.currentTime=at();show(v)};v.readyState?go():v.addEventListener('loadedmetadata',go,{once:true});ui();ask()};
  const flip=()=>{const v=VB[bd];if(!built||!v.classList.contains('on')){built=true;load(v);v.currentTime=0;v.style.zIndex=++z;v.classList.add('on')}open=!open;ui();if(RM){v.currentTime=at();return}
    if(open){v.currentTime=v.currentTime>T?2*T-v.currentTime:v.currentTime%(2*T-.02);play(v);stop(v)}else{cancelAnimationFrame(raf);if(v.currentTime<T-.03)v.currentTime=2*T-v.currentTime;play(v)}};
  SW.forEach((b,i)=>b.addEventListener('click',()=>i!=bd&&pick(i)));D.addEventListener('click',e=>{e.stopPropagation();flip()});box.addEventListener('click',flip);
  near(box,()=>{load(A);if(RM)A.addEventListener('loadedmetadata',()=>{A.currentTime=1e3},{once:true})});
  new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();VB.forEach(load);if(!built)play(A)},{threshold:.5}).observe(box);A.addEventListener('ended',()=>{built=true});ui()}

// 四段小模型：捲到就播一次，停在最後一格；點一下再看一次
document.querySelectorAll('.cs').forEach((b,i)=>{const v=clip('m/x'+(i+1));v.setAttribute('aria-hidden','true');b.append(v);near(b,()=>load(v));let done=RM;if(RM)v.addEventListener('loadedmetadata',()=>{v.currentTime=1e3},{once:true});
  new IntersectionObserver(([e])=>{if(e.isIntersecting&&!done){done=true;load(v);play(v)}else if(!e.isIntersecting&&!v.paused){v.pause();done=false}},{threshold:.6}).observe(b);b.addEventListener('click',()=>{load(v);v.currentTime=0;play(v)})});

// 轉盤：m/t/ 是繞房子一圈的 120 張圖，一張 3 度，中間的角度由顯示卡從左右兩張推算；w1–w5 是走進五個房間，前 1 秒走進去，後 1 秒倒著走出來
const ROOMS=[["客廳", 112, "客廳靠窗，沙發背後留一條走道，從玄關進來不用繞。"],
  ["餐廳", 8, "餐桌放在廚房和客廳中間，端菜、聊天都順。"],
  ["廚房", 117, "水槽、爐台、冰箱排在一起，轉身就拿得到。"],
  ["臥室", 4, "床頭不靠浴室的牆，晚上用水不會吵。"],
  ["浴室", 113, "洗手台和淋浴分開，早上兩個人可以同時用。"]];
{const N=120,box=$('#box'),cv=$('#tb'),gl=cv.getContext('webgl',{alpha:false,antialias:false}),x=gl?null:cv.getContext('2d'),B=[],T=new Map(),D=new Set(),TB=$$('#tabs button'),mod=i=>(i%N+N)%N;let f=112,v=0,raf=0,last=0,px=null,far=0,to=null,shown=-1,at=null,want=null,busy=false;
  // 圖都是同一台相機繞著房子拍的：把圖投到牆高一半的平面，再從現在的角度看過去，就是兩張之間的畫面
  const VS_='attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}',FS_=`precision highp float;varying vec2 q;uniform vec2 c;uniform vec3 k;uniform sampler2D A,B;
    const float F=3.0556,D=146.,ce=.79864,se=.60182;const vec3 Y=vec3(0.,se,ce),Z=vec3(0.,-ce,se),P=vec3(0.,-ce*D,2.5+se*D);
    vec3 at(sampler2D t,vec3 g,float a){float s=sin(a),o=cos(a);vec3 r=vec3(o*g.x+s*g.y,o*g.y-s*g.x,g.z)-P;vec2 u=F*vec2(r.x,-dot(r,Y)/.75)/-dot(r,Z)*.5+.5,e=smoothstep(0.,.02,min(u,1.-u));return vec3(u,max(e.x*e.y,.001));}
    void main(){vec2 s=q*c;vec3 d=vec3(s.x,0.,0.)+Y*s.y-Z*F,g=P+d*(4.5-P.z)/d.z,a=at(A,g,k.x),b=at(B,g,k.y);float w=k.z*b.z/(k.z*b.z+(1.-k.z)*a.z);gl_FragColor=mix(texture2D(A,a.xy),texture2D(B,b.xy),w);}`;
  let U;const setup=()=>{const g=gl.createProgram();for(const[t,c]of[[gl.VERTEX_SHADER,VS_],[gl.FRAGMENT_SHADER,FS_]]){const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);gl.attachShader(g,o)}gl.linkProgram(g);gl.useProgram(g);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const p=gl.getAttribLocation(g,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);U=n=>gl.getUniformLocation(g,n);gl.uniform1i(U('B'),1)};
  const tex=b=>{if(!gl)return b;const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,b);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);b.close();return t};
  if(gl){setup();cv.addEventListener('webglcontextlost',e=>{e.preventDefault();T.clear()});cv.addEventListener('webglcontextrestored',()=>{setup();shown=-1;paint()})}
  // 只留現在角度附近的 28 張在顯示卡裡；解壓縮在背景做，拖的時候才不會頓
  const far_=j=>{const d=mod(j-f);return Math.min(d,N-d)},open_=async j=>{j=mod(j);if(T.has(j)||D.has(j)||!B[j]||D.size>5)return;D.add(j);try{const b=await createImageBitmap(B[j]);if(gl?.isContextLost())return;T.set(j,tex(b));if(T.size>28){const o=[...T.keys()].reduce((a,b)=>far_(b)>far_(a)?b:a),t=T.get(o);gl?gl.deleteTexture(t):t.close();T.delete(o)}}finally{D.delete(j)}shown=-1;paint()};
  const paint=()=>{const a=Math.floor(f),s=v<0||to?.b<0?-1:1;for(let d=0;d<11;d++){open_(a+d*s);d<5&&open_(a+1-d*s)}
    let l=0,h=1;while(l<N&&!T.has(mod(a-l)))l++;while(h<N&&!T.has(mod(a+h)))h++;if(l==N||shown===f||!cv.width)return;shown=f;const L=T.get(mod(a-l)),R=T.get(mod(a+h)),da=f-a+l,db=a+h-f,m=da/(da+db);
    if(!gl){const k=cover(cv,4/3);x.drawImage(m<.5?L:R,k.x,k.y,k.W,k.H);return}
    const r=cv.width/cv.height*.75;gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U('c'),Math.min(1,r),.75*Math.min(1,1/r));const w=clamp((m-.3)/.4);gl.uniform3f(U('k'),-da*Math.PI/60,db*Math.PI/60,ease(w));gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,R);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,L);gl.drawArrays(gl.TRIANGLES,0,3)};
  new ResizeObserver(()=>{const d=Math.min(devicePixelRatio||1,1.5);cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d;x?.setTransform(d,0,0,d,0,0);shown=-1;paint()}).observe(cv);
  const tick=n=>{const dt=Math.min(.05,(n-last)/1e3);last=n;if(to){const k=clamp((n-to.t)/to.d);f=to.a+to.b*ease(k);if(k==1)stop()}else if(px==null){f+=v*dt;v*=Math.exp(-dt*3);if(Math.abs(v)<9){v=0;const b=Math.round(f)-f;b&&(to={a:f,b,t:n,d:RM?1:260})}}paint();raf=to||v||px!=null?requestAnimationFrame(tick):0},run=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
  // 轉 d 格；轉到一半又被打斷，也要讓等在後面的動作往下走
  const stop=()=>{const r=to?.r;to=null;f=mod(f);r?.()},spin=d=>new Promise(r=>{stop();v=0;if(RM||Math.abs(d)<.5){f=mod(f+d);paint();return r()}to={a:f,b:d,t:performance.now(),d:clamp(380+Math.abs(d)*26,420,1700),r};run()}),short=d=>{d=mod(d);return d>N/2?d-N:d};
  // 房間影片：第一格和轉盤那一張是同一個畫面，有畫面了才蓋上去
  const VS=ROOMS.map((_,i)=>{const V=clip('m/w'+(i+1),{poster:''});V.setAttribute('aria-hidden','true');box.append(V);return V});
  const until=(V,t)=>new Promise(r=>{const w=()=>V.currentTime>=t||V.ended||V.error?(V.pause(),r()):requestAnimationFrame(w);w()}),ready=V=>new Promise(r=>{if(V.readyState>1||V.error)return r();V.addEventListener('loadeddata',r,{once:true});V.addEventListener('error',r,{once:true})});
  const walk=async(i,out)=>{const V=VS[i];load(V);await ready(V);if(V.error)return true;if(out){if(!RM){play(V);await until(V,1.98)}V.classList.remove('on');V.currentTime=0;return}
    if(want!==i)return false;V.currentTime=RM?.98:0;await new Promise(r=>V.seeking?V.addEventListener('seeked',r,{once:true}):r());V.classList.add('on');if(!RM){play(V);await until(V,.98)}return true};
  const ui=()=>{TB.forEach((b,i)=>b.setAttribute('aria-pressed',i===want));box.classList.toggle('in',want!=null||at!=null);const t=want==null?'整間':ROOMS[want][0];if($('#rt').textContent!=t){$('#rt').textContent=t;$('#rd').textContent=want==null?'選一間走進去看。':ROOMS[want][2]}};
  // 要去哪一間：先走出來，再轉過去，再走進去；中途改主意就照最後一次按的
  const go=async i=>{want=i;ui();if(busy)return;busy=true;while(at!=want){if(at!=null){const o=at;await walk(o,true);at=null;continue}const k=want;await spin(short(ROOMS[k][1]-f));if(want!==k)continue;if(await walk(k))at=k}busy=false;ui()};
  TB.forEach((b,i)=>{b.addEventListener('click',()=>go(i));b.addEventListener('pointerenter',()=>nr&&load(VS[i]))});$('#back').addEventListener('click',()=>{go(null);box.focus({preventScroll:true})});
  const step=d=>{if(want!=null||at!=null)return;spin((to?to.a+to.b-f:Math.round(f)-f)+d)};$$('.rot button').forEach(b=>b.addEventListener('click',()=>step(+b.dataset.r)));box.addEventListener('keydown',e=>{const d={ArrowLeft:-5,ArrowRight:5}[e.key];if(d&&e.target==box){e.preventDefault();step(d)}});
  box.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button')||want!=null||at!=null)return;stop();v=0;px=e.clientX;box.classList.add('drag');box.setPointerCapture(e.pointerId);run()});
  box.addEventListener('pointermove',e=>{if(px==null)return;const d=(px-e.clientX)*73/cover(cv,4/3).W,n=performance.now();px=e.clientX;f+=d;v=lerp(v,d/Math.max(.008,(n-far)/1e3),.35);far=n});
  const end=()=>{if(px==null)return;px=null;box.classList.remove('drag');f=mod(f);if(RM||performance.now()-far>90)v=0;v=clamp(v,-150,150)};box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
  // 快捲到才載：先載每 4 格一張，再補齊，最後載房間影片
  let nr=false;const get=i=>fetch(`m/t/${SM?'s':''}${i}.webp`).then(r=>r.ok?r.blob():null).then(b=>{B[i]=b;paint()}).catch(()=>{});
  near(box,async()=>{nr=true;const L=Array.from({length:N},(_,i)=>i),Q=[112,...L.filter(i=>i%4==0&&i!=112),...L.filter(i=>i%4)],w=async()=>{while(Q.length)await get(Q.shift())};await get(Q.shift());await Promise.all(Array.from({length:6},w));for(const V of VS){load(V);await ready(V)}},'1200px');ui()}
