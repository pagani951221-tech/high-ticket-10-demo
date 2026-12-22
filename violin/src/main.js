import * as T from 'three';import{build,shade,U,sx,sz}from'./model.js';import{studio}from'./light.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],{PI,sin,cos,abs,min,max}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,cv=$('#v'),show=$('.show'),keys=$$('.keys [data-s]'),tuneB=$('#tune'),li=$$('.cap li:not(.pic)');
const flat=()=>{document.documentElement.classList.add('flat');const p=document.createElement('li');p.className='pic';p.innerHTML='<img src="inside.webp" width="1600" height="900" alt="小提琴拆開來的樣子：指板、面板、音柱、側板、背板" loading="lazy">';$('.cap').prepend(p)};if(RM)flat();

// ── 聲音：一把弓一次拉一條弦。鋸齒波泛音＋琴身共鳴＋弓毛沙沙聲＋房間殘響，全部即時合成
const HZ=[196,293.66,440,659.26];let ac,S;
function audio(){if(ac){ac.state!='running'&&ac.resume();return}ac=new(window.AudioContext||webkitAudioContext)();const G=v=>{const g=ac.createGain();g.gain.value=v;return g},F=(type,f,q,db)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.gain.value=db||0;return b};
  const n=30,re=new Float32Array(n),im=new Float32Array(n);for(let i=1;i<n;i++)im[i]=(1/i)*(i%2?1:.86)*Math.exp(-i*.035);const w=ac.createPeriodicWave(re,im),gain=G(0),noise=G(0),oscs=[-2.2,2.4].map(d=>{const o=ac.createOscillator();o.setPeriodicWave(w);o.detune.value=d;o.connect(gain);o.start();return o});
  const vib=ac.createOscillator(),vg=G(0);vib.frequency.value=5.6;vib.connect(vg);oscs.forEach(o=>vg.connect(o.detune));vib.start();
  const L=ac.sampleRate,nb=ac.createBuffer(1,L*2,L),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;const ns=ac.createBufferSource();ns.buffer=nb;ns.loop=true;const nf=F('bandpass',3100,.8);ns.connect(nf).connect(noise);ns.start();
  const chain=[F('highpass',170,.7),F('peaking',285,3.2,7),F('peaking',470,5,8),F('peaking',560,6,5),F('peaking',1150,1.4,-6),F('peaking',2500,1.1,6),F('lowpass',6200,.6)];let c=G(.34);gain.connect(c);noise.connect(c);chain.forEach(f=>{c.connect(f);c=f});
  const ir=ac.createBuffer(2,L*1.9,L);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let lp=0;for(let i=0;i<d.length;i++){const t=i/L;lp+=((Math.random()*2-1)-lp)*(.55*Math.exp(-t*1.6)+.05);d[i]=lp*Math.exp(-t*3.6)*(t<.012?.2:1)}}
  const cv=ac.createConvolver();cv.buffer=ir;const dry=G(.62),wet=G(.5),lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=5;c.connect(dry).connect(lim);c.connect(cv).connect(wet).connect(lim);lim.connect(ac.destination);
  S={gain:gain.gain,noise:noise.gain,vg:vg.gain,f:oscs.map(o=>o.frequency),
   pitch(hz,vibe){const t=ac.currentTime;this.f.forEach(f=>f.setTargetAtTime(hz,t,.006));this.vg.cancelScheduledValues(t);this.vg.setTargetAtTime(0,t,.02);vibe&&this.vg.setTargetAtTime(11,t+.16,.16)},
   level(v,tc=.03){const t=ac.currentTime;this.gain.cancelScheduledValues(t);this.gain.setTargetAtTime(v*.5,t,tc);this.noise.cancelScheduledValues(t);this.noise.setTargetAtTime(v*.022,t,tc)}}}

// ── 畫面
function start(){let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch{RM||flat();const i=new Image();i.src='hero.webp';i.alt='小提琴';i.className='fb';cv.replaceWith(i);i.style.cssText='position:absolute;right:0;top:0;height:100svh;width:100%;object-fit:contain;object-position:100% 60%';return}
  const lite=matchMedia('(max-width:900px)').matches,scene=new T.Scene();studio(R,scene,lite?1024:2048);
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
  const note=(i,hz,sec,len)=>{qg=i;liftG=0;S&&S.pitch(hz,sec>.3);const f=d;dir=d>400?-1:d<230?1:-dir;let to=f+dir*len;to=cl(to,90,560);auto={f,to,t0:performance.now(),ms:sec*1e3,i};S&&S.level(.85,.028);kick()};
  const hush=()=>{auto=null;S&&S.level(0,.07)};
  // 小步舞曲開頭（Petzold，舊時誤記為巴哈所作，公版）：弦、半音、拍
  const MIN=[[2,5,1],[1,5,.5],[1,7,.5],[2,2,.5],[2,3,.5],[2,5,1],[1,5,1],[1,5,1],[2,7,1],[2,3,.5],[2,5,.5],[2,7,.5],[3,2,.5],[3,3,1],[1,5,1],[1,5,1],[2,3,1],[2,5,.5],[2,3,.5],[2,2,.5],[2,0,.5],[2,2,1],[2,3,.5],[2,2,.5],[2,0,.5],[1,5,.5],[2,0,1],[2,2,.5],[2,0,.5],[1,5,.5],[1,4,.5],[1,5,2.6]];
  let tune=0;const stopTune=()=>{clearTimeout(tune);tune=0;tuneB.setAttribute('aria-pressed','false');tuneB.textContent='拉一段'};
  const play=k=>{if(k>=MIN.length){hush();return stopTune()}const[i,s,b]=MIN[k],sec=b*.46;note(i,HZ[i]*2**(s/12),sec,70+sec*170);tune=setTimeout(play,sec*1e3,k+1)};
  tuneB.addEventListener('click',()=>{audio();if(tune){stopTune();hush()}else{tuneB.setAttribute('aria-pressed','true');tuneB.textContent='停';play(0)}});
  keys.forEach((b,i)=>b.addEventListener('click',()=>{audio();stopTune();note(i,HZ[i],1.5,300)}));
  // 用手拉
  let down=null;const local=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  const near=(m)=>{let b=-1,bd=1e9;for(let i=0;i<4;i++){const a=toS(sx(i,300),300,sz(i,300)),c=toS(sx(i,-40),-40,70),dx=c[0]-a[0],dy=c[1]-a[1],t=cl(((m[0]-a[0])*dx+(m[1]-a[1])*dy)/(dx*dx+dy*dy)),q=Math.hypot(m[0]-a[0]-dx*t,m[1]-a[1]-dy*t);if(q<bd){bd=q;b=i}}return[b,bd]};
  cv.addEventListener('pointerdown',e=>{if(seg>0)return;audio();stopTune();auto=null;const m=local(e),[i,q]=near(m);if(q<26)qg=i;down={m,t:e.timeStamp};S.pitch(HZ[qg],true);liftG=0;cv.setPointerCapture(e.pointerId);kick()});
  cv.addEventListener('pointermove',e=>{const m=local(e);mx=m[0]/W-.5;my=m[1]/H-.5;if(down){const a=toS(con.x,con.y,con.z),b=toS(con.x+dirV.x*100,con.y,con.z+dirV.z*100),ux=b[0]-a[0],uy=b[1]-a[1],l=Math.hypot(ux,uy),mm=((m[0]-down.m[0])*ux+(m[1]-down.m[1])*uy)/l/l*100,dt=max(8,e.timeStamp-down.t);d=cl(d+mm,60,600);vel=lerp(vel,abs(mm)/dt,.45);down={m,t:e.timeStamp}}
    else if(e.pointerType=='mouse'&&seg==0&&!auto){const[i,q]=near(m);if(q<5&&i!=cv.last){touch(i,.55)}cv.last=q<7?i:-1}kick()});
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{if(down){down=null;vel=0;S&&S.level(0,.09)}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopTune();hush();ac?.suspend()}});

  const fit=()=>{W=cv.clientWidth;H=cv.clientHeight;if(!W)return;port=W/H<.95?1:0;R.setPixelRatio(dpr);R.setSize(W,H,false);cam.aspect=W/H;cur=null;dirty=3;kick()};
  let raf=0,last=0,on=true,slow=0,ex=-1,shadowT=0;
  function frame(t){raf=0;const dt=min(.05,(t-last)/1000||.016);last=t;if(!on)return;plan();
    const e=RM?1:1-Math.exp(-dt*9);let mv=0;if(!cur)cur=[...goal];else cur=cur.map((v,i)=>{const n=lerp(v,goal[i],e);mv=max(mv,abs(goal[i]-n)/(i<3||i==6?200:1));return abs(goal[i]-n)<1e-5?goal[i]:n});
    px+=(mx-px)*e*.5;py+=(my-py)*e*.5;mv=max(mv,RM?0:abs(mx-px)*.3+abs(my-py)*.3);
    let[tx,ty,tz,a,el,r,D,ox,oy,o]=cur;if(!port&&W/H<1.5)D*=1.5/(W/H);a+=RM?0:px*.16;el+=RM?0:py*.1;
    const T0=new T.Vector3(tx,ty,tz);cam.position.set(sin(a)*cos(el),sin(el),cos(a)*cos(el)).multiplyScalar(D).add(T0);cam.up.set(sin(r)*cos(a),cos(r),-sin(r)*sin(a));cam.lookAt(T0);cam.setViewOffset(W,H,-ox*W,-oy*H,W,H);cam.updateMatrixWorld();
    if(abs(o-ex)>1e-4){ex=o;L.top.position.z=o*120;for(const k of['neck','fit','str'])L[k].position.z=o*235+max(0,o-1)*2600;L.back.position.z=-o*115;U.open.value=min(1,o*3);wall.material.opacity=.5*max(0,1-o*4);R.shadowMap.needsUpdate=true}
    wall.visible=wall.material.opacity>.01&&cos(a)>.2;
    // 弓
    const awG=goal[6]!=null&&(seg!=0)?1:0;away+=(awG-away)*(1-Math.exp(-dt*(RM?99:6)));q+=(qg-q)*(1-Math.exp(-dt*22));lift+=(liftG-lift)*(1-Math.exp(-dt*12));
    let act=0;if(auto){const u=cl((t-auto.t0)/auto.ms);d=lerp(auto.f,auto.to,.5-.5*cos(PI*u)*.35-.5*(1-2*u)*.65);act=.8;touch(auto.i,.8);if(u>=1){auto=null;tune||hush()}}
    else if(down){vel*=Math.exp(-dt*7);act=cl(vel*1.15);S.level(act<.03?0:.18+act*.75,.04);act>.03&&touch(qg,act)}
    for(let i=0;i<4;i++){amp[i]*=Math.exp(-dt*3.2);const v=amp[i]>.02;blur[i].visible=v;if(v)blur[i].material.uniforms.a.value=amp[i]*(.8+.2*sin(t*.05+i))}
    const od=place.d,oq=place.q;place();const moved=abs((od??0)-d-away*9)>.02||abs((oq??0)-q)>.001;place.d=d+away*9;place.q=q;if(moved&&away<.95&&(t-shadowT>(lite?48:15))){R.shadowMap.needsUpdate=true;shadowT=t}
    const live=mv>4e-4||moved||auto||down||amp.some(v=>v>.02)||abs(away-awG)>.002||lift>.01||dirty>0;if(live){R.render(scene,cam);dirty>0&&dirty--;
      // 慢手機自動降一點解析度，維持順暢
      if(dt>.024){if(++slow>14&&dpr>1){dpr=max(1,dpr*.82);slow=0;R.setPixelRatio(dpr);R.setSize(W,H,false)}}else slow=max(0,slow-.5);kick()}}
  const kick=()=>{if(!raf&&on)raf=requestAnimationFrame(frame)};
  addEventListener('scroll',kick,{passive:true});new ResizeObserver(fit).observe(cv);new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on){last=performance.now();kick()}else{stopTune();hush()}}).observe(cv);
  if(!RM){away=1;d=420}fit();R.compile(scene,cam);cv.classList.add('ready');cv.dataset.ready=1;
  window.__v={K,wall}}
setTimeout(start,60);
