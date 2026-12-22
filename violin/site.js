// 琴身：單位約等於公釐，中線 x=0，琴身上緣 y=0，下緣 y=356
const R='C40-2 84 12 84 62C84 92 80 106 77 124C58 134 54 160 56 180C58 208 68 222 90 232C88 244 104 262 104 292C104 338 50 356 0 356',
 L='C-50 356-104 338-104 292C-104 262-88 244-90 232C-68 222-58 208-56 180C-54 160-58 134-77 124C-80 106-84 92-84 62C-84 12-40-2 0 0Z',BODY='M0 0'+R+L;
const F='M29 158C28 146 42 146 42 164C42 182 48 192 49 206C50 222 62 224 62 212';
const NUT=-132,BR=195,TP=226,sx=(i,y)=>lerp(-7.5+5*i,-17+11.3*i,(y-NUT)/(BR-NUT));
const HZ=[196,293.66,440,659.25],W=[2.1,1.7,1.4,1];
function body(x){const p=new Path2D(BODY),f=new Path2D(F);
  x.save();x.shadowColor='rgba(40,18,8,.35)';x.shadowBlur=60;x.shadowOffsetX=10;x.shadowOffsetY=30;x.fillStyle='#8E3A14';x.fill(p);x.restore();
  x.save();x.clip(p);let g=x.createRadialGradient(0,180,10,0,180,215);g.addColorStop(0,'#E79A4C');g.addColorStop(.45,'#CF6F2C');g.addColorStop(.85,'#A2431A');g.addColorStop(1,'#6B260D');x.fillStyle=g;x.fillRect(-120,-10,240,380);
  // 雲杉木紋：靠中線密、外側疏
  for(let i=1;i<46;i++){const d=i*1.5+i*i*.022;x.strokeStyle=`rgba(80,28,8,${.05+.08*(i%3==0)})`;x.lineWidth=.45;for(const s of[-1,1]){x.beginPath();x.moveTo(s*d,-5);x.bezierCurveTo(s*(d+.8),120,s*(d-.8),240,s*d,362);x.stroke()}}
  x.lineWidth=11;x.strokeStyle='rgba(90,30,8,.35)';x.stroke(p);x.restore();
  x.save();x.translate(0,178);x.scale(.945,.965);x.translate(0,-178);x.lineWidth=1.3;x.strokeStyle='#2A0F06';x.stroke(p);x.restore();
  x.lineCap='round';for(const s of[-1,1]){x.save();x.scale(s,1);x.strokeStyle=x.fillStyle='#1B0A05';x.lineWidth=4.4;x.stroke(f);for(const[a,b,r]of[[30.5,159,4],[60.5,211,5]]){x.beginPath();x.arc(a,b,r,0,7);x.fill()}x.restore()}
  // 高光
  x.save();x.clip(p);g=x.createLinearGradient(-90,40,-20,90);g.addColorStop(0,'rgba(255,235,205,0)');g.addColorStop(.5,'rgba(255,235,205,.2)');g.addColorStop(1,'rgba(255,235,205,0)');x.fillStyle=g;x.beginPath();x.ellipse(-52,62,16,46,.35,0,7);x.fill();x.restore();
  const poly=(a,c)=>{x.fillStyle=c;x.beginPath();a.forEach(([m,n],i)=>i?x.lineTo(m,n):x.moveTo(m,n));x.closePath();x.fill()};
  poly([[-12,NUT-6],[12,NUT-6],[17,8],[-17,8]],'#A2491C');
  // 琴頭
  x.fillStyle='#A2491C';x.beginPath();x.moveTo(-12,NUT);x.lineTo(-9,-205);x.quadraticCurveTo(0,-250,9,-205);x.lineTo(12,NUT);x.fill();x.fillStyle='#2A1009';x.fillRect(-5,-196,10,60);
  x.fillStyle='#1A1210';for(const[s,y]of[[1,-150],[-1,-162],[1,-176],[-1,-188]]){x.fillRect(s>0?0:-30,y,30,4);x.beginPath();x.ellipse(s*36,y+2,9,6,0,0,7);x.fill()}
  x.strokeStyle='#6B260D';x.lineWidth=2;for(let r=3;r<14;r+=4){x.beginPath();x.arc(0,-219,r,0,5);x.stroke()}
  x.save();x.shadowColor='rgba(30,10,4,.55)';x.shadowBlur=14;x.shadowOffsetY=6;poly([[-12,NUT],[12,NUT],[21.5,140],[-21.5,140]],'#1C1614');poly([[-11,TP],[11,TP],[23,330],[14,344],[-14,344],[-23,330]],'#1C1614');x.restore();
  g=x.createLinearGradient(-20,0,20,0);g.addColorStop(.2,'rgba(255,255,255,0)');g.addColorStop(.42,'rgba(255,255,255,.17)');g.addColorStop(.6,'rgba(255,255,255,0)');poly([[-12,NUT],[12,NUT],[21.5,140],[-21.5,140]],g);poly([[-11,TP],[11,TP],[23,330],[-23,330]],g);
  x.save();x.shadowColor='rgba(30,10,4,.6)';x.shadowBlur=9;x.shadowOffsetY=5;x.fillStyle='#E8C48C';x.beginPath();x.roundRect(-23,BR-2.6,46,5.4,2);x.fill();x.restore();x.fillStyle='#F2EBDD';x.fillRect(-12.4,NUT-1.5,24.8,3)}
let S,cx,cy,port,bake;const amp=[0,0,0,0],drv=[0,0,0,0];
const toV=(X,Y)=>port?[(X-cx)/S,(Y-cy)/S]:[-(Y-cy)/S,(X-cx)/S];
const cv=$('#v'),st=stage(cv,{max:2,size(w,h){port=w<900;S=port?Math.min(w*.0037,h*.0019):Math.min(w*.0019,h*.0033);cx=port?w*.7:w*.43;cy=port?h*.37:h*.55;
   const d=Math.min(devicePixelRatio||1,2);bake=document.createElement('canvas');bake.width=w*d;bake.height=h*d;const b=bake.getContext('2d');b.scale(d,d);b.translate(cx,cy);if(!port)b.rotate(-Math.PI/2);b.scale(S,S);body(b)},
  draw(x,w,h,t,dt){x.clearRect(0,0,w,h);x.drawImage(bake,0,0,w,h);x.save();x.translate(cx,cy);if(!port)x.rotate(-Math.PI/2);x.scale(S,S);
   for(let i=0;i<4;i++){amp[i]+=(drv[i]-amp[i])*(drv[i]>amp[i]?.35:.045);drv[i]*=.86;const a=amp[i]*5.2,n=i%2+1;
     const curve=k=>{x.beginPath();x.moveTo(sx(i,NUT),NUT);for(let y=NUT+9;y<BR;y+=9){const u=(y-NUT)/(BR-NUT);x.lineTo(sx(i,y)+a*k*(Math.sin(u*Math.PI)+.35*Math.sin(u*Math.PI*(n+1)+t*9)),y)}x.lineTo(sx(i,BR),BR);x.lineTo(-7+4.7*i,TP+4);x.stroke()};
     x.lineWidth=W[i]*.8;if(a>.12)for(let k=-1;k<=1;k+=.25){x.strokeStyle=`rgba(255,243,220,${.16+.14*(1-Math.abs(k))})`;curve(k)}
     x.strokeStyle=['#D9D2C6','#E2DBCF','#EAE4D8','#F6E3AE'][i];x.lineWidth=W[i];curve(Math.sin(t*(38+i*9)))}
   x.restore()}});
// 聲音：鋸齒波加琴身共鳴，拉多快就多大聲
let ac,vo;function audio(){if(ac)return ac.resume();ac=new AudioContext();const out=ac.createGain();out.gain.value=.5;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3600;lp.connect(out).connect(ac.destination);
  vo=HZ.map((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();o.type='sawtooth';o.frequency.value=f;l.frequency.value=5.4;lg.gain.value=f*.005;l.connect(lg).connect(o.frequency);g.gain.value=0;
    for(const[q,k,v]of[[290,3,.5],[460,4,.45],[1100,2,.22],[2600,2,.16]]){const b=ac.createBiquadFilter(),m=ac.createGain();b.type='bandpass';b.frequency.value=q;b.Q.value=k;m.gain.value=v;o.connect(b).connect(m).connect(g)}g.connect(lp);o.start();l.start();return g.gain})}
const hit=(i,v,snd)=>{drv[i]=Math.min(1,Math.max(drv[i],v));if(snd&&ac){const g=vo[i],n=ac.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime(Math.min(.55,v*.6),n,.03);g.setTargetAtTime(0,n+.09,.22)}
  const b=$$('.keys button')[i];b.classList.add('on');clearTimeout(b.t);b.t=setTimeout(()=>b.classList.remove('on'),260);st.redraw()};
let pv=null,down=false;
const mv=e=>{const r=cv.getBoundingClientRect(),p=toV(e.clientX-r.left,e.clientY-r.top);if(pv&&p[1]>NUT-20&&p[1]<TP+20){const v=Math.hypot(p[0]-pv[0],p[1]-pv[1]);let hitAny=false;
    for(let i=0;i<4;i++){const s=sx(i,p[1]);if((pv[0]-s)*(p[0]-s)<=0&&v>.4){hit(i,.35+Math.min(.65,v/26),down);hitAny=true}}
    // 按住沿著弦附近來回拉，也算拉弓
    if(down&&!hitAny&&v>.6&&Math.abs(p[0])<34){let i=clamp(Math.round((p[0]+17)/11.3),0,3);hit(i,.25+Math.min(.6,v/22),true)}}pv=p};
cv.addEventListener('pointerdown',e=>{down=true;audio();cv.setPointerCapture(e.pointerId);pv=null;mv(e)});cv.addEventListener('pointermove',mv);
for(const n of['pointerup','pointercancel','pointerleave'])cv.addEventListener(n,()=>{down=false;pv=null;ac?.resume()});
$$('.keys button').forEach((b,i)=>b.addEventListener('click',()=>{audio();hit(i,1,true)}));
if(!RM)setTimeout(()=>[0,1,2,3].forEach(i=>setTimeout(()=>hit(i,.9),i*170)),900);
document.addEventListener('visibilitychange',()=>document.hidden&&ac?.suspend());

// 拆開來看：上到下五層
const lay=(z,s)=>`<svg viewBox="-110 -6 220 368" style="--z:${z}px">${s}</svg>`,fh=`<g fill="none" stroke="#1B0A05" stroke-width="5" stroke-linecap="round"><path d="${F}"/><path d="${F}" transform="scale(-1 1)"/></g>`;
const flame=Array.from({length:26},(_,i)=>`<path d="M-110 ${i*15-6}Q0 ${i*15+8} 110 ${i*15-6}" stroke="#7A3210" stroke-opacity=".28" stroke-width="5" fill="none"/>`).join('');
$('#stack').innerHTML=`<svg width="0" height="0" style="width:0"><defs><clipPath id="cb"><path d="${BODY}"/></clipPath><radialGradient id="ga" cx=".5" cy=".5" r=".6"><stop stop-color="#E79A4C"/><stop offset="1" stop-color="#A2431A"/></radialGradient></defs></svg>`+
 lay(-150,`<path d="${BODY}" fill="#B9591F"/><g clip-path="url(#cb)">${flame}</g>`)+[-120,-108,-96,-84,-72].map(z=>lay(z,`<path d="${BODY}" fill="none" stroke="#8E3A14" stroke-width="4"/>`)).join('')+
 [-60,-45,-30,-15,0,15,30].map(z=>lay(z,`<circle cx="24" cy="204" r="6" fill="#EBCB95" stroke="#A9783F"/>`)).join('')+
 lay(110,`<path d="${BODY}" fill="url(#ga)"/>${fh}`)+lay(210,`<path d="M-12-6L12-6L21 140H-21ZM-11 226H11L23 330L14 344H-14L-23 330Z" fill="#1C1614"/><rect x="-23" y="192" width="46" height="6" rx="2" fill="#E8C48C"/>`);

const SG=[['聲音變悶','弦用久了會失去亮度，也可能是音柱移位。'],['琴橋斜了','調音時弦會慢慢把琴橋往前拉。看到歪，先別硬扳。'],['邊邊裂開一條縫','膠脫開了。不要自己上瓶裝膠，修的人會很難拆。'],['弓毛一直掉','換弓毛是平常的保養，不拉的時候記得把弓放鬆。']];
$('#signs').innerHTML=SG.map(([a,b])=>`<li><button aria-pressed="false" data-v="${a}"><b>${a}</b><span>${b}</span><i></i></button></li>`).join('');

const SZ=[[36,'1/16',.64],[40,'1/10',.7],[44,'1/8',.75],[49,'1/4',.81],[53,'1/2',.88],[57.5,'3/4',.94],[99,'4/4',1]];
$('#row').innerHTML=SZ.map(([,n,k])=>`<svg viewBox="-104 -240 208 600" style="width:${15.5*k}%"><path d="M-12-6L-9-210Q0-250 9-210L12-6Z" fill="#1E1512"/><path d="${BODY}" fill="#5B1D0A"/><path d="${F}" fill="none" stroke="#C4622A" stroke-width="6"/><path d="${F}" transform="scale(-1 1)" fill="none" stroke="#C4622A" stroke-width="6"/><text y="112" text-anchor="middle" font-size="58" font-weight="900" fill="#fff" font-family="Noto Serif TC,serif">${n}</text></svg>`).join('');
let fr='';const size=()=>{const v=+$('#arm').value,i=SZ.findIndex(s=>v<=s[0]);fr=SZ[i][1];$('#cm').textContent=v;$('#fr').textContent=fr;$$('#row svg').forEach((s,j)=>s.classList.toggle('on',j==i));write?.()};
$('#c1').innerHTML=chips('q',['買琴','租琴','調整維修','換弦、換弓毛','估價']);$('#c2').innerHTML=chips('k',['小提琴','中提琴','大提琴']);
var write;size();
write=slip(()=>{const s=$$('#signs [aria-pressed=true]').map(b=>b.dataset.v),q=picked('q')[0];return`您好，想問${q}。\n琴種：${picked('k')[0]}`+(picked('k')[0]=='小提琴'&&/買|租/.test(q)?`，手臂量起來 ${$('#arm').value} 公分，大概是 ${fr}`:'')+(s.length?`\n狀況：${s.join('、')}`:'')+'\n請問什麼時候方便帶過去？謝謝！'});
$('#arm').addEventListener('input',size);$('#f').addEventListener('change',write);
$('#signs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!='true');$('[name=q][value=調整維修]').checked=true;write()}});
