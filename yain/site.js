let ac,an,playing=false,tm,step=0,next=0,t0=0;
// 自己編的一小段：大鼓、貝斯、和弦，每拍排進音訊時鐘
function note(f,t,d,v,type,out,cut=2400){const o=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();o.type=type;o.frequency.value=f;l.type='lowpass';l.frequency.setValueAtTime(cut,t);l.frequency.exponentialRampToValueAtTime(cut*.3,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(l).connect(g).connect(out);o.start(t);o.stop(t+d+.05)}
function kick(t){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(44,t+.12);g.gain.setValueAtTime(.85,t);g.gain.exponentialRampToValueAtTime(.001,t+.42);o.connect(g).connect(an);o.start(t);o.stop(t+.45)}
function hat(t){const b=ac.createBuffer(1,2200,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<2200;i++)d[i]=(Math.random()*2-1)*(1-i/2200)**4;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='highpass';f.frequency.value=7000;g.gain.value=.12;s.connect(f).connect(g).connect(an);s.start(t)}
const BA=[55,55,65.41,49],CH=[[220,261.63,329.63,392],[220,261.63,329.63,493.88],[196,261.63,329.63,392],[196,246.94,293.66,392]];
function sched(){while(next<ac.currentTime+.16){const s=step%16,b=(step>>4)%4,t=next;if([0,6,8,14].includes(s))kick(t);if(s%4==2)hat(t);if([0,3,6,10,13].includes(s))note(BA[b]*(s==13?1.5:1),t,.34,.42,'triangle',an,900);if([0,7,10].includes(s))CH[b].forEach((f,i)=>note(f,t+i*.012,.8,.055,'sawtooth',an));step++;next+=60/90/4}}
// 影片 160 格＝這段低音的一小節（90 拍，2.67 秒），播的時候跟著聲音的時鐘走
const H=clip('../audio/m/h',{loop:true}),LP=160/60;$('#mv').append(H);load(H);
seen($('#mv'),v=>v&&(!RM||playing)?play(H):H.pause());
const sync=()=>{if(!playing)return;const q=((ac.currentTime-t0-(ac.outputLatency||0))%LP+LP)%LP,d=((q-H.currentTime)%LP+LP*1.5)%LP-LP/2;if(Math.abs(d)>.15)H.currentTime=q;else H.playbackRate=clamp(1+d*1.2,.88,1.12)};
$('#play').addEventListener('click',()=>{playing=!playing;const B=$('#play');B.textContent=playing?'停':'放一段來聽';B.setAttribute('aria-pressed',playing);if(!ac){ac=new AudioContext();an=ac.createGain();const c=ac.createDynamicsCompressor();an.connect(c).connect(ac.destination)}
  if(playing){ac.resume();step=0;next=t0=ac.currentTime+.08;tm=setInterval(()=>{sched();sync()},50);play(H)}else{clearInterval(tm);H.playbackRate=1;if(RM)H.pause()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)$('#play').click()});
const CP=[[40,'大鼓最低的那一下','一個波比客廳還長，角落會轟轟叫，有些位置又幾乎聽不到。'],[110,'貝斯和男聲','比一個人躺下來還長。喇叭離牆多遠，在這裡最聽得出來。'],[440,'樂團調音的 A','大約一張書桌的深度。'],[1000,'人聲的咬字','比 30 公分的尺長一點。頭轉個方向，聽起來就不一樣。']];
$('#cap').innerHTML=CP.map(([,a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');
const geo=(w,d)=>{const s=Math.min(w*.62,(d-1.5)*.95,3.2);return{s,b:.7,y:.7+s*.866,f:343/2/Math.max(w,d)}};
$('#c1').innerHTML=chips('a',['人聲','古典','爵士','搖滾','電影','都聽'],'radio',5);$('#c2').innerHTML=chips('b',['家用音響','家庭劇院','家用 KTV','店裡的音響']);
let write;const calc=()=>{const a=+$('#rw').value,b=+$('#rd').value,g=geo(a,b);$('#vw').textContent=a.toFixed(1);$('#vd').textContent=b.toFixed(1);$('#o1').textContent=g.s.toFixed(1)+' 公尺';$('#o2').textContent=(g.s*.866).toFixed(1)+' 公尺';$('#o3').textContent=Math.round(g.f)+' Hz';write?.()};calc();
write=slip(()=>`雅映您好，想問${picked('b')[0]}。\n空間：約 ${$('#vw').textContent} × ${$('#vd').textContent} 公尺\n平常聽：${picked('a')[0]}\n請問什麼時候方便過去？可以帶自己常聽的音樂試聽嗎？謝謝！`);$('#f').addEventListener('input',calc);
steps($('#cut'),$('#ex'),$$('#parts li'),i=>'../audio/m/'+(i+1));
// 四個頻率：數字跟著換
{const f=[40,110,440,1000];let v=40,to=40,raf=0,last=0;const put=()=>{$('#hz').textContent=Math.round(v);const l=343/v;$('#wl').textContent=l<1?l.toFixed(2):l.toFixed(1)};
  const tick=t=>{const e=1-Math.exp(-Math.min(.05,(t-last)/1000)*9);last=t;v*=(to/v)**e;if(Math.abs(to/v-1)<.004){v=to;put();raf=0;return}put();raf=requestAnimationFrame(tick)};
  steps($('#air'),$('#dots'),$$('#cap li'),i=>'../audio/m/w'+(i+1),{loop:[1,1,1,1],on:i=>{to=f[i];if(RM){v=to;put()}else if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}});put()}
// 擺位平面圖：家具是從正上方算好的圖，照公尺擺
{const I=Object.fromEntries(['sp','ch','ca','rg','pl','fl'].map(n=>[n,new Image()])),FW={sp:1.1,ch:1.7,ca:2.3,rg:2.7,pl:1.7};let W=3.8,D=5.2,pat;const c=$('#plan');
  const draw=(x,w,h,t,dt)=>{x.clearRect(0,0,w,h);if(!pat)return;const e=RM?1:1-Math.exp(-dt*10);W+=(+$('#rw').value-W)*e;D+=(+$('#rd').value-D)*e;
    const g=geo(W,D),k=Math.min((w-(w<700?92:150))/W,(h-(w<700?110:190))/D),X=(w-W*k)/2+10,Y=(h-D*k)/2+10,m=(a,b)=>[X+a*k,Y+b*k],mx=W/2;
    x.fillStyle='#F3F2F0';x.fillRect(X-.13*k,Y-.13*k,W*k+.26*k,D*k+.26*k);x.save();x.beginPath();x.rect(X,Y,W*k,D*k);x.clip();
    // 地板：一張圖是 2 公尺見方
    x.save();x.translate(X,Y);x.scale(2*k/1024,2*k/1024);x.fillStyle=pat;x.fillRect(0,0,W/2*1024,D/2*1024);x.restore();
    let q=x.createLinearGradient(0,Y,0,Y+.5*k);q.addColorStop(0,'rgba(23,21,19,.34)');q.addColorStop(1,'rgba(23,21,19,0)');x.fillStyle=q;x.fillRect(X,Y,W*k,.5*k);q=x.createLinearGradient(X+W*k,0,X+W*k-.4*k,0);q.addColorStop(0,'rgba(23,21,19,.26)');q.addColorStop(1,'rgba(23,21,19,0)');x.fillStyle=q;x.fillRect(X+W*k-.4*k,Y,.4*k,D*k);
    const put=(n,a,b,r=0,z=1)=>{const s=FW[n]*k*z,[u,v]=m(a,b);x.save();x.translate(u,v);x.rotate(r);x.drawImage(I[n],-s/2,-s/2,s,s);x.restore()};
    if(W>2.7)put('rg',mx,Math.min(g.y-.75,D-.9));if(g.s>2.2)put('ca',mx,.27);if(W>4.1&&D>3.6)put('pl',W-.55,D-.6);
    const a=Math.atan2(g.s/2,g.y-g.b)*.55;put('sp',mx-g.s/2,g.b,-a);put('sp',mx+g.s/2,g.b,a);put('ch',mx,g.y+.12);x.restore();
    // 三角形和尺寸
    const L=m(mx-g.s/2,g.b+.22),R=m(mx+g.s/2,g.b+.22),P=m(mx,g.y);x.strokeStyle='#171513';x.lineWidth=2.5;x.lineJoin='round';x.beginPath();x.moveTo(...L);x.lineTo(...R);x.lineTo(...P);x.closePath();x.stroke();
    const fs=w<700?17:21,tag=(s,u,v)=>{x.font=`900 ${fs}px "Noto Sans TC",sans-serif`;x.textAlign='center';x.textBaseline='middle';const r=x.measureText(s).width/2+10;x.fillStyle='#FF5A1F';x.fillRect(u-r,v-fs*.9,r*2,fs*1.8);x.fillStyle='#171513';x.fillText(s,u,v+1)};
    tag(g.s.toFixed(1)+' 公尺',(L[0]+R[0])/2,L[1]);tag(g.s.toFixed(1),(L[0]+P[0])/2,(L[1]+P[1])/2);tag(g.s.toFixed(1),(R[0]+P[0])/2,(R[1]+P[1])/2);
    x.fillStyle='#171513';x.font=`900 ${fs+3}px "Noto Sans TC",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(W.toFixed(1)+' 公尺',X+W*k/2,Y-.13*k-fs*1.1);x.save();x.translate(X-.13*k-fs*1.1,Y+D*k/2);x.rotate(-Math.PI/2);x.fillText(D.toFixed(1)+' 公尺',0,0);x.restore()};
  const S=stage(c,{draw,max:2});$('#f').addEventListener('input',()=>S.redraw());
  near(c,()=>Promise.all(Object.entries(I).map(([n,i])=>{i.src=`../audio/m/p/${n}.webp`;return i.decode()})).then(()=>{pat=c.getContext('2d').createPattern(I.fl,'repeat');c.classList.add('ready');S.redraw()}))}
// 點「做什麼」的其中一行，下面的表單就先選好
$$('[data-pick]').forEach(a=>a.addEventListener('click',()=>{const i=$(`#f [value="${a.dataset.pick}"]`);i.checked=true;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}));
