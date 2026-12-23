// 拉弓：畫面是先算好的影片，每條弦一支（弓走過去再走回來，共 5 秒，可以接著循環）；弓速＝播放速度
{const fr=$('#bow'),keys=$$('.keys [data-s]'),tuneB=$('#tune'),T=5,VM=189; // VM：正常速度播放時，弓每秒走 189 公釐
// 每條弦在 1600×1000 畫面上的位置：y＝a＋b×(x−520)
const LN=[[328,.225],[315,.2],[302,.18],[290,.164]];
const vid=(n,loop)=>{const v=Object.assign(document.createElement('video'),{muted:loop,loop,playsInline:true,preload:'none',_s:`m/${n}.mp4`});v.setAttribute('aria-hidden','true');fr.append(v);return v},img=n=>{const i=new Image();i.alt='';i._s=`m/${n}.webp`;fr.insertBefore(i,fr.children[1]||null);return i};
const H=[0,1,2,3].map(i=>img('h'+i)),V=[0,1,2,3].map(i=>vid('b'+i,true)),B=vid('bach',false);
let s=2,amb=!RM,on=true;const wake=()=>{H.forEach(i=>i.src||(i.src=i._s));V.forEach(load)};
const base=i=>H.forEach((h,j)=>h.classList.toggle('on',j==i));
// 換弦：弓停在同一個位置，換成另一條弦的影片
const use=i=>{const o=V[s],n=V[i];s=i;if(n.classList.contains('on'))return;load(n);const sw=()=>{if(s!=i)return;V.forEach(v=>{v.classList.toggle('on',v==n);if(v!=n)v.pause()});base(i)},t=o.currentTime||1.2;if(n.readyState>1&&Math.abs(n.currentTime-t)<.01)return sw();n.addEventListener('seeked',sw,{once:true});const go=()=>n.currentTime=t;n.readyState?go():n.addEventListener('loadedmetadata',go,{once:true})};
const rate=r=>{const v=V[s];if(r<.07){v.pause();return}v.playbackRate=Math.min(r,6);if(v.paused)play(v)},dir=()=>V[s].currentTime<T/2?1:-1,flip=()=>{V[s].currentTime=clamp(T-V[s].currentTime,.01,T-.02)};
const lit=(i,ms=170)=>{const b=keys[i];b.classList.add('on');clearTimeout(b.t);b.t=setTimeout(()=>b.classList.remove('on'),ms)};

// ── 聲音：真人拉琴的錄音。每條弦有弱、強兩份，跟著弓速混合；換弓就重新起音
let ac,S,LB;const F={},lib=()=>LB??=new Promise((k,j)=>document.head.append(Object.assign(document.createElement('script'),{src:'s/snd.js',onload:k,onerror:j}))),D={},dec=n=>D[n]??=lib().then(()=>new Promise((k,j)=>ac.decodeAudioData(Uint8Array.from(atob(SND[n]),c=>c.charCodeAt()).buffer,k,j)));
function audio(){if(ac){ac.state!='running'&&ac.resume();return}ac=new(window.AudioContext||webkitAudioContext)();for(const i of[2,1,3,0])dec(i+'f'),dec(i+'p');
  const G=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g},L=ac.sampleRate,lim=ac.createDynamicsCompressor(),{PI,sin,cos}=Math;lim.threshold.value=-9;lim.ratio.value=4;lim.connect(G(.66,ac.destination));
  // 琴行大小的房間：前面幾個反射、後面慢慢暗下去的尾音
  const ir=ac.createBuffer(2,L*1.5,L);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let lp=0;for(let i=0;i<d.length;i++){const t=i/L;lp+=((Math.random()*2-1)-lp)*(.5*Math.exp(-t*2.2)+.06);d[i]=lp*Math.exp(-t*4.6)*clamp((t-.018)/.03)}for(const[t,g]of[[.011,.5],[.017,.36],[.023,.42],[.031,.25],[.041,.2]])d[((t+k*.0013)*L)|0]+=g*(k?.9:1)}
  const cv=ac.createConvolver();cv.buffer=ir;cv.connect(G(.20,lim));const bus=G(.95,lim),wet=G(1,cv);let v=null,want=0;
  S={voice(i){this.stop(.07);const me={i,g:G(0,bus)};me.g.connect(wet);v=me;Promise.all([dec(i+'p'),dec(i+'f')]).then(b=>{if(v!=me)return;const t=ac.currentTime+.005;[me.p,me.f]=b.map(x=>{const s=ac.createBufferSource(),g=G(0,me.g);s.buffer=x;s.loop=true;s.loopStart=1.9;s.loopEnd=7.4;s.connect(g);s.start(t,.012);me.s=[...me.s||[],s];return g});this.level(want,.012)}).catch(()=>{})},
   level(x,tc=.045){want=x;if(!v?.f)return;const t=ac.currentTime,q=clamp(x)*PI/2;v.g.gain.setTargetAtTime(x>0?.30+.70*x:0,t,x>0?tc:.06);v.p.gain.setTargetAtTime(cos(q)*1.1,t,tc);v.f.gain.setTargetAtTime(sin(q),t,tc)},
   stop(tc=.06){if(!v)return;const o=v,t=ac.currentTime;v=null;o.g.gain.cancelScheduledValues(t);o.g.gain.setTargetAtTime(0,t,tc);o.s?.forEach(s=>s.stop(t+tc*7))}}}

// ── 按鈕：往比較長的那一邊走一段弓
let nt=0;const quiet=()=>{clearTimeout(nt);nt=0;S?.level(0);S?.stop()};
const note=i=>{amb=false;quiet();use(i);S.voice(i);S.level(.8,.03);lit(i,2050);const t=V[s].currentTime||1.2,room=t<T/2?T/2-t:T-t;if(room<1.25)flip();rate(Math.min(.905,Math.max(room,T/2-room)/2.1));nt=setTimeout(()=>{quiet();rate(0)},2100)};
// 拉一段：巴哈第二號無伴奏組曲的阿勒曼德舞曲。弓位、換弦都是從錄音算出來的，影片跟聲音是同一個檔
let ni=0,raf=0;const NOTE=[[0.11,1],[1.0,2],[1.07,1],[2.08,1],[2.51,1],[2.84,1],[3.22,1],[3.44,2],[3.78,0],[4.36,2],[4.55,2],[4.81,1],[5.22,1],[5.33,2],[6.31,1],[6.74,1],[7.1,0],[7.43,0],[7.75,0],[8.08,0],[8.54,0],[8.91,1],[9.12,1],[9.51,0],[10.07,0],[10.46,0],[10.77,1],[11.16,1],[11.33,1],[11.57,1],[11.74,1],[12.0,1],[12.15,1],[12.41,1],[12.96,1],[13.4,1],[13.67,1],[13.97,2],[14.2,2],[14.42,1],[14.65,1],[14.83,1],[15.06,1],[15.28,1],[15.76,1],[16.1,2],[16.36,2],[16.64,2],[16.87,2],[17.05,2],[17.27,2],[17.48,2],[17.72,1],[18.06,1],[18.57,1],[18.96,1],[19.28,2],[19.61,3],[19.98,3],[20.3,3],[20.65,2],[21.03,2],[21.52,2],[21.83,2],[22.13,2],[22.48,0],[22.56,3],[22.93,3],[23.22,3],[23.57,2],[24.09,2],[24.23,2],[24.42,2],[24.57,2],[24.86,2],[25.2,1],[25.58,1],[25.94,2],[26.24,2],[26.58,1],[26.97,1]];
const stopT=()=>{B.pause();B.classList.remove('on');tuneB.setAttribute('aria-pressed','false');tuneB.textContent='拉一段';base(s)};B.addEventListener('ended',stopT);
const follow=()=>{raf=0;if(B.paused)return;while(ni<NOTE.length&&NOTE[ni][0]<=B.currentTime){const i=NOTE[ni++][1];base(i);lit(i,260)}raf=requestAnimationFrame(follow)};
tuneB.addEventListener('click',()=>{amb=false;if(!B.paused)return stopT();quiet();rate(0);load(B);B.currentTime=0;B.volume=.8;ni=0;tuneB.setAttribute('aria-pressed','true');tuneB.textContent='停';B.play().then(()=>{B.classList.add('on');follow()},stopT)});
keys.forEach((b,i)=>b.addEventListener('click',()=>{audio();if(!B.paused)stopT();note(i)}));

// ── 用手拉：手移動多快，弓就走多快；拉到底自動換弓
let d=null,vel=0,sg=0,mul=1,last=1;const loc=e=>{const r=fr.getBoundingClientRect(),k=1600/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
const tick=()=>{if(!d){return}vel*=.92;const a=clamp(vel*1.5)**.6;S.level(a<.08?0:.2+a*.8,.05);if(a>.05)lit(s);const n=dir();if(n!=last){last=n;if(performance.now()-d.f>120){mul=-mul;S.voice(s)}}rate(vel*1000/VM);requestAnimationFrame(tick)};
fr.addEventListener('pointerdown',e=>{audio();amb=false;quiet();if(!B.paused)stopT();const m=loc(e);let b=-1,q=34;LN.forEach(([y,k],i)=>{const r=Math.abs(m[1]-y-k*(m[0]-520));if(r<q&&m[0]>420&&m[0]<1250){q=r;b=i}});use(b<0?s:b);S.voice(s);S.level(0);d={m,t:e.timeStamp,f:0};vel=0;sg=0;mul=1;last=dir();fr.setPointerCapture(e.pointerId);tick()});
// 22.7：畫面上一公分是幾個像素（1600 寬時）；弓的方向在畫面上是 (.26,−.97)
fr.addEventListener('pointermove',e=>{if(!d)return;const m=loc(e),dx=m[0]-d.m[0],dy=m[1]-d.m[1],mm=Math.hypot(dx,dy)/2.27,g=Math.sign(Math.abs(dx)>=Math.abs(dy)?dx:-dy),dt=Math.max(8,e.timeStamp-d.t);vel=lerp(vel,mm/dt,.45);if(mm>1.2&&g!=sg){if(sg)S.voice(s);sg=g;if(dir()!=g*mul){flip();d.f=performance.now();last=-last}}d.m=m;d.t=e.timeStamp});
for(const n of['pointerup','pointercancel'])fr.addEventListener(n,()=>{if(!d)return;d=null;vel=0;S.stop(.16);rate(0)});

// 還沒碰之前，弓自己慢慢走（沒有聲音）；捲出畫面就全部停
const go=()=>{if(amb&&on)rate(.34)};
seen($('#top'),v=>{on=v;if(v)go();else{quiet();rate(0);if(!B.paused)stopT()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){quiet();rate(0);if(!B.paused)stopT();ac?.suspend()}else go()});
addEventListener('load',()=>{wake();if(amb){const v=V[2];v.addEventListener('loadeddata',()=>{v.currentTime=1.2;use(2);go()},{once:true})}setTimeout(()=>{if(!navigator.connection?.saveData){lib().catch(()=>{});load(B)}},1800)});
window.__b={V,B,get s(){return s}}}
