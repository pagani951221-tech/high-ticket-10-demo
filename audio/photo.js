// 照片版的音響。換場：像音量表，一條一條跳起來，跳滿就是下一張
function SWAP({a,b,W,H,mv,cut,el}){
  const n=W>H?14:8,q=[.62,.34,.78,.5,.9,.42,.7,.28,.84,.55,.38,.74,.48,.66],y=v=>({transform:`translateY(${(v*H).toFixed(1)}px)`});
  cut(b,n,true).forEach((l,i)=>{const k=q[i],s=(i*5%n)/n*.12;
    mv(l,[{...y(1.02),offset:0},{...y(1.02),offset:s,easing:'cubic-bezier(.2,.8,.3,1)'},{...y(1-k*.6),offset:s+.2,easing:'cubic-bezier(.5,0,.6,1)'},{...y(1-k*.26),offset:s+.34,easing:'cubic-bezier(.2,.8,.3,1)'},{...y(.62-k*.55),offset:s+.54,easing:'cubic-bezier(.5,0,.6,1)'},{...y(.72-k*.5),offset:s+.66,easing:'cubic-bezier(.3,.7,.2,1)'},{...y(0),offset:.97},{...y(0),offset:1}]);
    mv(el('cap',l),{opacity:1},{opacity:0},.88,1,'linear')});
  return a}
SWAP.d=1350;

// 聲音：和立體版同一段低音，網頁即時合成
let ac,an,playing=false,tm,step=0,next=0,t0=0;
// 自己編的一小段：大鼓、貝斯、和弦，每拍排進音訊時鐘
function note(f,t,d,v,type,out,cut=2400){const o=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();o.type=type;o.frequency.value=f;l.type='lowpass';l.frequency.setValueAtTime(cut,t);l.frequency.exponentialRampToValueAtTime(cut*.3,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(l).connect(g).connect(out);o.start(t);o.stop(t+d+.05)}
function kick(t){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(44,t+.12);g.gain.setValueAtTime(.85,t);g.gain.exponentialRampToValueAtTime(.001,t+.42);o.connect(g).connect(an);o.start(t);o.stop(t+.45)}
function hat(t){const b=ac.createBuffer(1,2200,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<2200;i++)d[i]=(Math.random()*2-1)*(1-i/2200)**4;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='highpass';f.frequency.value=7000;g.gain.value=.12;s.connect(f).connect(g).connect(an);s.start(t)}
const BA=[55,55,65.41,49],CH=[[220,261.63,329.63,392],[220,261.63,329.63,493.88],[196,261.63,329.63,392],[196,246.94,293.66,392]];
function sched(){while(next<ac.currentTime+.16){const s=step%16,b=(step>>4)%4,t=next;if([0,6,8,14].includes(s))kick(t);if(s%4==2)hat(t);if([0,3,6,10,13].includes(s))note(BA[b]*(s==13?1.5:1),t,.34,.42,'triangle',an,900);if([0,7,10].includes(s))CH[b].forEach((f,i)=>note(f,t+i*.012,.8,.055,'sawtooth',an));step++;next+=60/90/4}}
// 影片 160 格＝這段低音的一小節（90 拍，2.67 秒），播的時候跟著聲音的時鐘走
// 十四格音量表和剖面圖裡的音盆，都跟著真的聲音走
const LED=$('#led'),CN=$('#cone'),BIN=[2,3,4,5,7,9,12,17,24,34,50,75,120,190];LED.innerHTML='<i></i>'.repeat(14);const BAR=[...LED.children],LV=BAR.map(()=>0);let az,fd,td,cx=0;
const beat=()=>{az.getByteFrequencyData(fd);az.getByteTimeDomainData(td);let e=0;for(const v of td)e+=((v-128)/128)**2;e=Math.sqrt(e/td.length);
  BAR.forEach((b,i)=>{const v=playing?clamp((fd[BIN[i]]/255-.28)*1.3):0;LV[i]+=(v-LV[i])*(v>LV[i]?.55:.16);b.style.transform=`scaleY(${LV[i].toFixed(3)})`});
  cx+=((playing?clamp(e*3.4)*26:0)-cx)*.5;CN.setAttribute('transform',`translate(${cx.toFixed(1)} 0)`);
  if(playing||cx>.1||LV.some(v=>v>.004))requestAnimationFrame(beat);else LED.classList.remove('on')};
const PB=$$('[data-play]'),SAID=PB.map(b=>$('span',b).textContent);
const toggle=()=>{playing=!playing;PB.forEach((b,i)=>{b.setAttribute('aria-pressed',playing);$('span',b).textContent=playing?'停':SAID[i]});
  if(!ac){ac=new AudioContext();an=ac.createGain();const c=ac.createDynamicsCompressor();az=ac.createAnalyser();az.fftSize=2048;az.smoothingTimeConstant=.5;fd=new Uint8Array(1024);td=new Uint8Array(1024);an.connect(c).connect(ac.destination);an.connect(az)}
  if(playing){ac.resume();step=0;next=t0=ac.currentTime+.08;tm=setInterval(sched,50);if(!RM){LED.classList.add('on');beat()}}else clearInterval(tm)};
PB.forEach(b=>b.addEventListener('click',toggle));document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)toggle()});

// 擺位：兩支喇叭和人連成等邊三角形
const geo=(w,d)=>{const s=Math.min(w*.62,(d-1.5)*.95,3.2);return{s,b:.7,y:.7+s*.866,f:343/2/Math.max(w,d)}};
$('#c1').innerHTML=chips('a',['人聲','古典','爵士','搖滾','電影','都聽'],'radio',5);$('#c2').innerHTML=chips('b',['第一次買','換喇叭','換擴大機','重新擺位','家庭劇院']);
let write;const lay=()=>{const w=+$('#rw').value,d=+$('#rd').value,g=geo(w,d),K=Math.min(500/w,600/d),X=(640-w*K)/2+14,Y=(740-d*K)/2+16,P=(a,b)=>`${(X+a*K).toFixed(1)} ${(Y+b*K).toFixed(1)}`,m=w/2,x0=m-g.s/2,x1=m+g.s/2;
  const grid=[];for(let i=1;i<w;i++)grid.push(`M${P(i,0)}L${P(i,d)}`);for(let i=1;i<d;i++)grid.push(`M${P(0,i)}L${P(w,i)}`);
  const sp=(x,r)=>`<g transform="translate(${P(x,g.b)}) rotate(${r})"><rect x="${-.17*K}" y="${-.32*K}" width="${.34*K}" height="${.36*K}" rx="3" fill="#FF5A1F"/>${[.5,.85,1.2].map((q,i)=>`<path d="M${-q*K*.5} ${q*K*.62}Q0 ${q*K*.98} ${q*K*.5} ${q*K*.62}" fill="none" stroke="#FF5A1F" stroke-width="3" stroke-opacity="${.75-i*.22}"/>`).join('')}</g>`,sw=.95*K,[sx,sy]=P(m,g.y).split(' ').map(Number);
  $('#pl').innerHTML=`<rect x="${X}" y="${Y}" width="${w*K}" height="${d*K}" fill="#2B2724"/><path d="${grid.join('')}" stroke="#ffffff1c" stroke-width="1.5"/><rect x="${X}" y="${Y}" width="${w*K}" height="${d*K}" fill="none" stroke="#F3F2F0" stroke-width="7"/>
  <path d="M${P(x0,g.b)}L${P(x1,g.b)}L${P(m,g.y)}Z" fill="#FF5A1F" fill-opacity=".14" stroke="#FF5A1F" stroke-width="3" stroke-dasharray="9 8"/>${sp(x0,-30)}${sp(x1,30)}
  <g fill="#F3F2F0"><rect x="${sx-sw/2}" y="${sy+.02*K}" width="${sw}" height="${.62*K}" rx="${.12*K}" fill="#8F8B86"/><rect x="${sx-sw/2}" y="${sy+.46*K}" width="${sw}" height="${.24*K}" rx="${.1*K}"/><circle cx="${sx}" cy="${sy+.16*K}" r="${.17*K}"/></g>
  <text x="${X+w*K/2}" y="${Y-20}">寬 ${w.toFixed(1)} 公尺</text><text transform="translate(${X-24} ${Y+d*K/2}) rotate(-90)">深 ${d.toFixed(1)} 公尺</text>`;
  $('#vw').textContent=w.toFixed(1);$('#vd').textContent=d.toFixed(1);$('#o1').textContent=g.s.toFixed(1)+' 公尺';$('#o2').textContent=(g.s*.866).toFixed(1)+' 公尺';$('#o3').textContent=Math.round(g.f)+' Hz';write?.()};lay();
write=slip(()=>`您好，想問音響，${picked('b')[0]}。\n空間：約 ${$('#vw').textContent} × ${$('#vd').textContent} 公尺\n平常聽：${picked('a')[0]}\n請問可以帶自己常聽的音樂過去試聽嗎？謝謝！`);$('#f').addEventListener('input',lay);
