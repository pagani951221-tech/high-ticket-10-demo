let ac,an,buf,playing=false,tm,step=0,next=0,env=0,push=0,pushTo=0,vel=0,ex=0;const hist=new Float32Array(90);
// 自己編的一小段：大鼓、貝斯、和弦，每拍排進音訊時鐘
function note(f,t,d,v,type,out,cut=2400){const o=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();o.type=type;o.frequency.value=f;l.type='lowpass';l.frequency.setValueAtTime(cut,t);l.frequency.exponentialRampToValueAtTime(cut*.3,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(l).connect(g).connect(out);o.start(t);o.stop(t+d+.05)}
function kick(t){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(44,t+.12);g.gain.setValueAtTime(.85,t);g.gain.exponentialRampToValueAtTime(.001,t+.42);o.connect(g).connect(an);o.start(t);o.stop(t+.45)}
function hat(t){const b=ac.createBuffer(1,2200,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<2200;i++)d[i]=(Math.random()*2-1)*(1-i/2200)**4;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='highpass';f.frequency.value=7000;g.gain.value=.12;s.connect(f).connect(g).connect(an);s.start(t)}
const BA=[55,55,65.41,49],CH=[[220,261.63,329.63,392],[220,261.63,329.63,493.88],[196,261.63,329.63,392],[196,246.94,293.66,392]];
function sched(){while(next<ac.currentTime+.16){const s=step%16,b=(step>>4)%4,t=next;if([0,6,8,14].includes(s))kick(t);if(s%4==2)hat(t);if([0,3,6,10,13].includes(s))note(BA[b]*(s==13?1.5:1),t,.34,.42,'triangle',an,900);if([0,7,10].includes(s))CH[b].forEach((f,i)=>note(f,t+i*.012,.8,.055,'sawtooth',an));step++;next+=60/92/4}}
$('#play').addEventListener('click',()=>{playing=!playing;const B=$('#play');B.textContent=playing?'停':'放一段來聽';B.setAttribute('aria-pressed',playing);if(!ac){ac=new AudioContext();an=ac.createAnalyser();an.fftSize=1024;an.smoothingTimeConstant=0;buf=new Float32Array(1024);const c=ac.createDynamicsCompressor();an.connect(c).connect(ac.destination)}if(playing){ac.resume();step=0;next=ac.currentTime+.06;tm=setInterval(sched,50)}else clearInterval(tm)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)$('#play').click()});
let CX,CY,R,base,disc,cap;const cn=$('#cone');
// 不會動的部分先烤成三張圖，每格只要縮放貼上，慢的手機也順
function bake(r,pad,f){const d=Math.min(devicePixelRatio||1,1.5),c=document.createElement('canvas'),s=(r+pad)*2;c.width=c.height=s*d;const x=c.getContext('2d');x.scale(d,d);x.translate(s/2,s/2);f(x,(q,v)=>{x.fillStyle=v;x.beginPath();x.arc(0,0,q,0,7);x.fill()},(r0,r1,...st)=>{const g=x.createRadialGradient(0,0,r0,0,0,r1);st.forEach(([p,v])=>g.addColorStop(p,v));return g});return{c,s}}
const put=(x,b,k=1,dy=0)=>x.drawImage(b.c,CX-b.s*k/2,CY+dy-b.s*k/2,b.s*k,b.s*k);
stage(cn,{max:1.5,size(w,h){const m=w<900;R=m?w*.56:Math.min(w*.33,h*.58);CX=m?w*.62:w*.715;CY=m?h*.58:h*.52;
 base=bake(R,110,(x,C,G)=>{x.save();x.shadowColor='rgba(20,14,10,.45)';x.shadowBlur=70;x.shadowOffsetY=36;C(R,'#26231F');x.restore();const l=x.createLinearGradient(-R,-R,R,R);l.addColorStop(0,'#6B665F');l.addColorStop(.35,'#24211E');l.addColorStop(.7,'#1A1816');l.addColorStop(1,'#57524B');C(R,l);C(R*.93,'#141210');
  for(let i=0;i<8;i++){const a=i*Math.PI/4+.39,X=Math.cos(a)*R*.965,Y=Math.sin(a)*R*.965;x.fillStyle='#8C867D';x.beginPath();x.arc(X,Y,R*.018,0,7);x.fill();x.fillStyle='#26231F';x.beginPath();x.arc(X,Y,R*.009,0,7);x.fill()}
  C(R*.92,G(R*.74,R*.92,[0,'#0C0B0A'],[.25,'#2B2825'],[.55,'#4B4640'],[.8,'#211E1C'],[1,'#0B0A09']))});
 disc=bake(R*.755,2,(x,C,G)=>{C(R*.755,G(R*.1,R*.755,[0,'#0D0C0B'],[.45,'#1E1B19'],[.86,'#3A3530'],[1,'#26221F']));for(let i=0;i<24;i++){x.strokeStyle=`rgba(255,240,225,${.035+.03*(i%2)})`;x.beginPath();x.arc(0,0,R*lerp(.27,.745,i/24),0,7);x.stroke()}if(x.createConicGradient){const g=x.createConicGradient(-.9,0,0);for(const[p,a]of[[0,0],[.08,.2],[.16,0],[.5,0],[.58,.13],[.66,0],[1,0]])g.addColorStop(p,`rgba(255,236,216,${a})`);C(R*.75,g)}});
 const r=R*.27;cap=bake(r,R*.14,(x,C)=>{x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=R*.08;x.shadowOffsetY=R*.03;C(r,'#FF5A1F');x.restore();const q=x.createRadialGradient(-r*.35,-r*.42,r*.05,0,0,r*1.05);q.addColorStop(0,'#FFB08C');q.addColorStop(.3,'#FF6E36');q.addColorStop(.75,'#EE4A10');q.addColorStop(1,'#A93207');C(r,q)})},
draw(x,w,h){let s=0;if(playing&&an){an.getFloatTimeDomainData(buf);let m=0,r=0;for(let i=0;i<1024;i+=4){m+=buf[i];r+=buf[i]*buf[i]}s=clamp(m/256*2.4,-1,1);env=lerp(env,Math.min(1,Math.sqrt(r/256)*2.6),.4)}else env*=.94;
 // 音盆像彈簧：按下去會回彈
 vel+=((-pushTo+s)-ex)*.34;vel*=.72;ex+=vel;hist.copyWithin(1,0);hist[0]=env+Math.abs(vel)*.8;x.clearRect(0,0,w,h);
 for(let i=0;i<60;i+=2){const v=hist[i];if(v<.03)continue;x.strokeStyle=`rgba(255,90,31,${Math.min(.9,v)*(1-i/60)})`;x.lineWidth=1+v*9;x.beginPath();x.arc(CX,CY,R*1.03+i*Math.max(w,h)*.0135,0,7);x.stroke()}
 put(x,base);put(x,disc,1+ex*.022);put(x,cap,1+ex*.06,ex*R*.01)}});
cn.addEventListener('pointerdown',e=>{const r=cn.getBoundingClientRect();if(Math.hypot(e.clientX-r.left-CX,e.clientY-r.top-CY)<R)pushTo=1.7});for(const n of['pointerup','pointercancel','pointerleave'])cn.addEventListener(n,()=>pushTo=0);
if(!RM)[900,1250,1900].forEach(t=>setTimeout(()=>vel-=.9,t));

// 空氣：每個點都是一小團空氣，只在原地前後晃，波才會往前走
const CP=[[40,'比客廳還長','大鼓最低的那一下。波太長，角落會轟轟叫，有些位置又幾乎聽不到。'],[110,'比一個人躺下來還長','男生低聲說話、貝斯。喇叭離牆多遠，在這裡最聽得出來。'],[440,'大約一張書桌的深度','樂團調音的那個 A。'],[1000,'比 30 公分的尺長一點','人聲咬字清不清楚，很看這一段。人轉個頭就會變。']];
$('#cap').innerHTML=CP.map(([,a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');let ph=0,ff=40;
stage($('#dots'),{max:1.25,draw(x,w,h,t,dt){const p=RM?0:prog($('.air')),q=clamp((p*1.12-.03))*3,i=Math.min(2,q|0),e=ease(clamp((q-i-.35)/.65)),f=CP[i][0]*(CP[i+1][0]/CP[i][0])**e;ff=f;const M=w<900?2.4:6,L=343/f/M*w,gp=w<900?15:24,A=Math.min(gp*1.7,L*.13);ph+=dt*lerp(3,7,clamp(Math.log(f/40)/3.2));x.clearRect(0,0,w,h);
 const n=Math.ceil(w/gp)+4,m=Math.ceil(h/gp)+1,A1=new Path2D(),A2=new Path2D();for(let a=-2;a<n;a++){const X=a*gp,u=X/L*6.283-ph,c=-Math.cos(u),z=lerp(1.5,w<900?4.6:6.6,(c+1)/2),q=c>.35?A1:A2,l=X+A*Math.sin(u)-z/2;for(let b=0;b<m;b++)q.rect(l,b*gp+(a%2)*gp*.5-z/2,z,z)}x.fillStyle='#FF5A1F';x.fill(A1);x.fillStyle='#171513';x.fill(A2);
 $('#hz').textContent=f<200?Math.round(f):Math.round(f/10)*10;$('#wl').textContent=(343/f).toFixed(343/f<1?2:1);const k=RM?0:Math.min(3,Math.round(q-.1));$$('#cap li').forEach((l,j)=>l.classList.toggle('on',j==k))}});

let W=3.8,D=5.2;const geo=(w,d)=>{const s=Math.min(w*.62,(d-1.5)*.95,3.2);return{s,b:.7,y:.7+s*.866,f:343/2/Math.max(w,d)}};
const pl=stage($('#plan'),{draw(x,w,h,t){const a=+$('#rw').value,b=+$('#rd').value;W=RM?a:lerp(W,a,.16);D=RM?b:lerp(D,b,.16);const k=Math.min(w*.8/Math.max(W,4),h*.76/Math.max(D,5)),X=w/2-W*k/2,Y=h/2-D*k/2+14,g=geo(W,D),cx=w/2;x.clearRect(0,0,w,h);x.fillStyle='#F3F2F0';x.fillRect(X,Y,W*k,D*k);x.save();x.beginPath();x.rect(X,Y,W*k,D*k);x.clip();const sx=g.s/2*k,sy=Y+g.b*k,py=Y+g.y*k;
 for(const s of[-1,1])for(let i=0;i<9;i++){const r=((t*.5+i*.62)%5.6)*k;x.strokeStyle=`rgba(255,90,31,${.6*(1-r/(5.6*k))})`;x.lineWidth=3;x.beginPath();x.arc(cx+s*sx,sy,r,0,Math.PI);x.stroke()}
 x.strokeStyle='#171513';x.lineWidth=2;x.setLineDash([8,7]);x.beginPath();x.moveTo(cx-sx,sy);x.lineTo(cx+sx,sy);x.lineTo(cx,py);x.closePath();x.stroke();x.setLineDash([]);
 for(const s of[-1,1]){x.save();x.translate(cx+s*sx,sy);x.rotate(s*.42);x.fillStyle='#171513';x.fillRect(-.16*k,-.32*k,.32*k,.36*k);x.fillStyle='#FF5A1F';x.fillRect(-.1*k,.0*k,.2*k,.045*k);x.restore()}
 x.fillStyle='#171513';x.beginPath();x.roundRect(cx-.42*k,py-.2*k,.84*k,.72*k,.12*k);x.fill();x.fillStyle='#8C867D';x.beginPath();x.roundRect(cx-.3*k,py-.14*k,.6*k,.46*k,.08*k);x.fill();x.restore();x.strokeStyle='#171513';x.lineWidth=8;x.strokeRect(X,Y,W*k,D*k)}});
$('#c1').innerHTML=chips('a',['人聲','古典','爵士','搖滾','電影','都聽'],'radio',5);$('#c2').innerHTML=chips('b',['第一次買','換喇叭','換擴大機','重新擺位','家庭劇院']);
let write;const calc=()=>{const a=+$('#rw').value,b=+$('#rd').value,g=geo(a,b);$('#vw').textContent=a.toFixed(1);$('#vd').textContent=b.toFixed(1);$('#o1').textContent=g.s.toFixed(1)+' 公尺';$('#o2').textContent=(g.s*.866).toFixed(1)+' 公尺';$('#o3').textContent=Math.round(g.f)+' Hz';pl.redraw();write?.()};calc();
write=slip(()=>`您好，想問音響，${picked('b')[0]}。\n空間：約 ${$('#vw').textContent} × ${$('#vd').textContent} 公尺\n平常聽：${picked('a')[0]}\n請問可以帶自己常聽的音樂過去試聽嗎？謝謝！`);$('#f').addEventListener('input',calc);
