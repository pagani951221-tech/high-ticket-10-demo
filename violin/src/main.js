import * as T from 'three';import{build,shade,U,sx,sz}from'./model.js';import{studio}from'./light.js';import{BOW,NOTE}from'./bach.js';import{tex}from'../../_src/lib.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],{PI,sin,cos,abs,min,max}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,cv=$('#v'),show=$('.show'),keys=$$('.keys [data-s]'),tuneB=$('#tune'),li=$$('.cap li:not(.pic)');
const flat=()=>{document.documentElement.classList.add('flat');const p=document.createElement('li');p.className='pic';p.innerHTML='<img src="inside.webp" width="1600" height="900" alt="小提琴拆開來的樣子：指板、面板、音柱、側板、背板" loading="lazy">';$('.cap').prepend(p)};if(RM)flat();

// ── 聲音：真人拉琴的錄音（sound.py）。每條弦有弱、強兩份，跟著弓速混合；換弓就重新起音
let ac,S;const F={},raw=n=>F[n]??=fetch('s/'+n+'.mp3').then(r=>r.arrayBuffer()),B={},dec=n=>B[n]??=raw(n).then(b=>new Promise((k,j)=>ac.decodeAudioData(b.slice(0),k,j))).then(b=>B[n]=b),NAMES=[2,1,3,0].flatMap(i=>[i+'f',i+'p']).concat('bach');
function audio(){if(ac){ac.state!='running'&&ac.resume();return}ac=new(window.AudioContext||webkitAudioContext)();NAMES.forEach(dec);
  const G=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g},L=ac.sampleRate,lim=ac.createDynamicsCompressor();lim.threshold.value=-9;lim.ratio.value=4;lim.connect(G(.66,ac.destination));
  // 琴行大小的房間：前面幾個反射、後面慢慢暗下去的尾音
  const ir=ac.createBuffer(2,L*1.5,L);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let lp=0;for(let i=0;i<d.length;i++){const t=i/L;lp+=((Math.random()*2-1)-lp)*(.5*Math.exp(-t*2.2)+.06);d[i]=lp*Math.exp(-t*4.6)*cl((t-.018)/.03)}for(const[t,g]of[[.011,.5],[.017,.36],[.023,.42],[.031,.25],[.041,.2]])d[((t+k*.0013)*L)|0]+=g*(k?.9:1)}
  const cv=ac.createConvolver();cv.buffer=ir;cv.connect(G(.20,lim));const bus=G(.95,lim),wet=G(1,cv);let v=null,want=0,lv=0;
  S={ac,
   // 開始拉第 i 條弦；檔案還沒解好就等它，好了馬上接上
   voice(i){this.stop(.07);const me={i,g:G(0,bus)};me.g.connect(wet);v=me;Promise.all([dec(i+'p'),dec(i+'f')]).then(b=>{if(v!=me)return;const t=ac.currentTime+.005;[me.p,me.f]=b.map(x=>{const s=ac.createBufferSource(),g=G(0,me.g);s.buffer=x;s.loop=true;s.loopStart=1.9;s.loopEnd=7.4;s.connect(g);s.start(t,.012);me.s=[...me.s||[],s];return g});this.level(want,.012)})},
   level(x,tc=.045){want=x;if(!v?.f)return;const t=ac.currentTime,q=cl(x)*PI/2;v.g.gain.setTargetAtTime(x>0?.30+.70*x:0,t,x>0?tc:.06);v.p.gain.setTargetAtTime(cos(q)*1.1,t,tc);v.f.gain.setTargetAtTime(sin(q),t,tc)},
   stop(tc=.06){if(!v)return;const o=v,t=ac.currentTime;v=null;o.g.gain.cancelScheduledValues(t);o.g.gain.setTargetAtTime(0,t,tc);o.s?.forEach(s=>s.stop(t+tc*7))},
   async tune(end){const b=await dec('bach'),s=ac.createBufferSource(),g=G(.9,lim);s.buffer=b;s.connect(g);s.onended=end;const t0=ac.currentTime+.03;s.start(t0);return{at:()=>ac.currentTime-t0-(ac.outputLatency||.02),stop(){s.onended=null;const t=ac.currentTime;g.gain.setTargetAtTime(0,t,.06);s.stop(t+.4)}}}}}

// ── 畫面
async function start(){const hdr=await tex('light');let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch{RM||flat();const i=new Image();i.src='hero.webp';i.alt='小提琴';i.className='fb';cv.replaceWith(i);i.style.cssText='position:absolute;right:0;top:0;height:100svh;width:100%;object-fit:contain;object-position:100% 60%';return}
  const lite=matchMedia('(max-width:900px)').matches,scene=new T.Scene();studio(R,scene,lite?1024:2048,hdr);
  const M=build(lite),{V,L,bow,blur}=M;scene.add(V,bow);const wall=shade();scene.add(wall);const cam=new T.PerspectiveCamera(26,1,20,8000);
  let W=0,H=0,port=0,dpr=min(devicePixelRatio||1,lite?1.75:2),dirty=3;
  // 鏡頭站位：看哪裡、水平角、仰角、轉多少、多遠、畫面偏移、拆開幾分
  const K={land:[{t:[0,108,30],a:.34,e:-.14,r:1.2,d:1090,x:.15,y:.05},{t:[0,372,6],a:.98,e:.12,r:.22,d:430,x:.17,y:0},{t:[2,8,52],a:-.42,e:-.62,r:-.22,d:560,x:.17,y:0},{t:[0,90,40],a:.72,e:-.42,r:.62,d:1850,x:.16,y:0,o:1},{t:[14,-4,40],a:.98,e:-.4,r:.2,d:900,x:.14,y:.02,o:1.3},{t:[0,95,0],a:PI+.34,e:.1,r:.42,d:1500,x:.17,y:0}],
   port:[{t:[0,92,30],a:.26,e:-.14,r:-.13,d:1640,x:.16,y:-.045},{t:[0,376,6],a:.98,e:.12,r:.16,d:600,x:0,y:-.13},{t:[2,8,52],a:-.42,e:-.6,r:-.2,d:900,x:0,y:-.13},{t:[0,90,40],a:.72,e:-.42,r:.62,d:2900,x:0,y:-.12,o:1},{t:[14,-4,40],a:.98,e:-.4,r:.2,d:2050,x:0,y:-.12,o:1.3},{t:[0,105,0],a:PI+.34,e:.1,r:.3,d:2050,x:0,y:-.13}]};
  const flatten=k=>[...k.t,k.a,k.e,k.r,k.d,k.x,k.y,k.o||0];let cur=null,goal,seg=0,mx=0,my=0,px=0,py=0;
  const plan=()=>{const r=show.getBoundingClientRect(),n=5,f=RM?0:cl(-r.top/max(1,r.height-innerHeight))*(n+.55),i=min(n,f|0),t=i==n?0:ease(cl((f-i-.34)/.62)),k=K[port?'port':'land'],A=flatten(k[i]),B=flatten(k[min(n,i+1)]);goal=A.map((v,j)=>j==6?Math.exp(lerp(Math.log(v),Math.log(B[j]),t)):lerp(v,B[j],t));
    // 每段文字：畫面快到站才出現
    const at=i==0&&t<.62?0:t>.62?i+1:t<.3||i==n?i:-1;if(at!=seg){seg=at;if(!RM)li.forEach((e,j)=>e.classList.toggle('on',j+1==at))}seg=at;return f};
  // 弓的位置：d＝弓根離接觸點多遠；q＝壓在哪條弦
  let d=330,q=2,qg=2,lift=1,liftG=0,away=0,vel=0,dir=-1,auto=null;const amp=[0,0,0,0];const dirV=new T.Vector3(),con=new T.Vector3();
  const place=()=>{const x=lerp(sx(0,24),sx(3,24),q/3),i=min(2,q|0),z=lerp(sz(i,24),sz(i+1,24),q-i)+.55,a=-Math.asin(x/42);dirV.set(cos(a),0,sin(a));con.set(x,24,z);bow.position.copy(con).addScaledVector(dirV,d+away*900);bow.position.z+=lift*26+away*160;bow.rotation.set(0,-a,0);bow.visible=away<.98};
  const p3=new T.Vector3(),toS=(x,y,z)=>{p3.set(x,y,z).project(cam);return[(p3.x+1)*W/2,(1-p3.y)*H/2]};
  const touch=(i,v)=>{amp[i]=max(amp[i],v);const b=keys[i];b.classList.add('on');clearTimeout(b.t);b.t=setTimeout(()=>b.classList.remove('on'),160);dirty=max(dirty,2)};
  // 自動拉：一個音＝往一個方向走一段弓
  const note=(i,sec,len)=>{qg=i;liftG=0;S.voice(i);const f=d;dir=d>400?-1:d<230?1:-dir;let to=f+dir*len;to=cl(to,90,560);auto={f,to,t0:performance.now(),ms:sec*1e3,i};S.level(.8,.03);kick()};
  const hush=()=>{auto=null;S?.level(0);S?.stop()};
  // 拉一段：巴哈第二號無伴奏組曲的阿勒曼德舞曲。弓位、換弦、力道都是從錄音算出來的
  let tune=null,cine=0,ni=0;const stopTune=()=>{tune?.stop?.();tune=null;tuneB.setAttribute('aria-pressed','false');tuneB.textContent='拉一段';liftG=1;blur.forEach(b=>b.material.uniforms.s.value=1)};
  const at=(A,x)=>{const i=min(A.length-1,x|0);return lerp(A[i],A[min(A.length-1,i+1)],x-i)};
  tuneB.addEventListener('click',async()=>{audio();if(tune){stopTune();return}hush();const me=tune={};tuneB.setAttribute('aria-pressed','true');tuneB.textContent='停';ni=0;d=lerp(d,BOW[0][0],1);liftG=0;kick();const p=await S.tune(()=>{if(tune==me)stopTune()});if(tune!=me)return p.stop();Object.assign(me,p);kick()});
  keys.forEach((b,i)=>b.addEventListener('click',()=>{audio();tune&&stopTune();note(i,2.1,360)}));
  // 用手拉
  let down=null;const local=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  const near=(m)=>{let b=-1,bd=1e9;for(let i=0;i<4;i++){const a=toS(sx(i,300),300,sz(i,300)),c=toS(sx(i,-40),-40,70),dx=c[0]-a[0],dy=c[1]-a[1],t=cl(((m[0]-a[0])*dx+(m[1]-a[1])*dy)/(dx*dx+dy*dy)),q=Math.hypot(m[0]-a[0]-dx*t,m[1]-a[1]-dy*t);if(q<bd){bd=q;b=i}}return[b,bd]};
  cv.addEventListener('pointerdown',e=>{if(seg>0)return;audio();tune&&stopTune();auto=null;const m=local(e),[i,q]=near(m);if(q<26)qg=i;down={m,t:e.timeStamp};S.voice(qg);sgn=0;liftG=0;cv.setPointerCapture(e.pointerId);kick()});let sgn=0,flip=1;
  cv.addEventListener('pointermove',e=>{const m=local(e);mx=m[0]/W-.5;my=m[1]/H-.5;if(down){const a=toS(con.x,con.y,con.z),b=toS(con.x+dirV.x*100,con.y,con.z+dirV.z*100),ux=b[0]-a[0],uy=b[1]-a[1],l=Math.hypot(ux,uy),dx=m[0]-down.m[0],dy=m[1]-down.m[1],mm=Math.sign(dx*ux+dy*uy)*Math.hypot(dx,dy)/l*100,dt=max(8,e.timeStamp-down.t);{const n=d+mm*flip;if(n<70||n>590){flip=-flip;S.voice(qg);sgn=0}d=cl(d+mm*flip,60,600)}vel=lerp(vel,abs(mm)/dt,.45);if(abs(mm)>1.2&&Math.sign(mm)!=sgn){if(sgn)S.voice(qg);sgn=Math.sign(mm)}down={m,t:e.timeStamp}}
    else if(e.pointerType=='mouse'&&seg==0&&!auto){const[i,q]=near(m);if(q<5&&i!=cv.last){touch(i,.55)}cv.last=q<7?i:-1}kick()});
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{if(down){down=null;vel=0;S&&S.stop(.16)}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){tune&&stopTune();hush();ac?.suspend()}});

  const fit=()=>{W=cv.clientWidth;H=cv.clientHeight;if(!W)return;port=W/H<.95?1:0;R.setPixelRatio(dpr);R.setSize(W,H,false);cam.aspect=W/H;cur=null;dirty=3;kick()};
  let vib=0,vk=0,raf=0,last=0,on=true,slow=0,ex=-1,shadowT=0;
  function frame(t){raf=0;const dt=min(.05,(t-last)/1000||.016);last=t;if(!on)return;plan();
    const e=RM?1:1-Math.exp(-dt*9);let mv=0;if(!cur)cur=[...goal];else cur=cur.map((v,i)=>{const n=lerp(v,goal[i],e);mv=max(mv,abs(goal[i]-n)/(i<3||i==6?200:1));return abs(goal[i]-n)<1e-5?goal[i]:n});
    px+=(mx-px)*e*.5;py+=(my-py)*e*.5;mv=max(mv,RM?0:abs(mx-px)*.3+abs(my-py)*.3);
    let[tx,ty,tz,a,el,r,D,ox,oy,o]=cur;if(!port&&W/H<1.5)D*=1.5/(W/H);cine+=((tune&&seg==0?1:0)-cine)*(1-Math.exp(-dt*1.1));if(!RM&&cine>.001){const w=t/1e3;a+=cine*(.10*sin(w*.31)-.05);el+=cine*.04*sin(w*.23+1);D*=1-cine*(port?.05:.10)}a+=RM?0:px*.16;el+=RM?0:py*.1;
    const T0=new T.Vector3(tx,ty,tz);cam.position.set(sin(a)*cos(el),sin(el),cos(a)*cos(el)).multiplyScalar(D).add(T0);cam.up.set(sin(r)*cos(a),cos(r),-sin(r)*sin(a));cam.lookAt(T0);cam.setViewOffset(W,H,-ox*W,-oy*H,W,H);cam.updateMatrixWorld();
    if(abs(o-ex)>1e-4){ex=o;L.top.position.z=o*120;for(const k of['neck','fit','str'])L[k].position.z=o*235+max(0,o-1)*2600;L.back.position.z=-o*115;U.open.value=min(1,o*3);wall.material.opacity=.5*max(0,1-o*4);R.shadowMap.needsUpdate=true}
    wall.visible=wall.material.opacity>.01&&cos(a)>.2;
    // 講到面板、音柱時，讓木頭慢動作鼓動，看得出力量怎麼從面板傳到背板
    const vg=RM?0:seg==3?1:seg==4?.8:0;vib+=(vg-vib)*(1-Math.exp(-dt*4));{const w=sin(t/1e3*7.5)*vib;U.vt.value=w*7;U.vk.value=seg==4||vk>.01?w*5*(vk+=((seg==4)-vk)*(1-Math.exp(-dt*4))):0;L.post.position.z=w*2.4*vk}
    // 弓
    const awG=goal[6]!=null&&(seg!=0)?1:0;away+=(awG-away)*(1-Math.exp(-dt*(RM?99:6)));q+=(qg-q)*(1-Math.exp(-dt*22));lift+=(liftG-lift)*(1-Math.exp(-dt*12));
    let act=0;if(tune?.at){const x=max(0,tune.at())*30;d=at(BOW[0],x);qg=at(BOW[1],x)/10;act=at(BOW[2],x)/20;while(ni<NOTE.length&&NOTE[ni][0]*30<=x){const[,s,k]=NOTE[ni++];blur[s].material.uniforms.s.value=2**(-k/12);touch(s,.35)}const s=Math.round(qg);amp[s]=max(amp[s],act*.95)}else if(auto){const u=cl((t-auto.t0)/auto.ms);d=lerp(auto.f,auto.to,.5-.5*cos(PI*u)*.35-.5*(1-2*u)*.65);act=.8;touch(auto.i,.8);if(u>=1){hush();liftG=1}}
    else if(down){vel*=Math.exp(-dt*5);act=cl(vel*1.5)**.6;S.level(act<.08?0:.2+act*.8,.05);act>.03&&touch(qg,act)}
    for(let i=0;i<4;i++){amp[i]*=Math.exp(-dt*3.2);const v=amp[i]>.02;blur[i].visible=v;if(v)blur[i].material.uniforms.a.value=amp[i]*(.8+.2*sin(t*.05+i))}
    const od=place.d,oq=place.q;place();const moved=abs((od??0)-d-away*9)>.02||abs((oq??0)-q)>.001;place.d=d+away*9;place.q=q;if(moved&&away<.95&&(t-shadowT>(lite?48:15))){R.shadowMap.needsUpdate=true;shadowT=t}
    const live=mv>4e-4||moved||auto||down||amp.some(v=>v>.02)||abs(away-awG)>.002||tune||vib>.004||cine>.002||abs(lift-liftG)>.01||dirty>0;if(live){R.render(scene,cam);dirty>0&&dirty--;
      // 慢手機自動降一點解析度，維持順暢
      if(dt>.024){if(++slow>14&&dpr>1){dpr=max(1,dpr*.82);slow=0;R.setPixelRatio(dpr);R.setSize(W,H,false)}}else slow=max(0,slow-.5);kick()}}
  const kick=()=>{if(!raf&&on)raf=requestAnimationFrame(frame)};
  addEventListener('scroll',kick,{passive:true});new ResizeObserver(fit).observe(cv);new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on){last=performance.now();kick()}else{tune&&stopTune();hush()}}).observe(cv);
  if(!RM){away=1;d=420}fit();R.compile(scene,cam);cv.classList.add('ready');cv.dataset.ready=1;
  window.__v={K,wall}
  // 閒下來先把聲音檔抓好，按下去才不會等
  if(!navigator.connection?.saveData)setTimeout(()=>NAMES.forEach(raw),1800)}
setTimeout(start,60);
