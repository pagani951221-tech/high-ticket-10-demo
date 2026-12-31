// 剪毛：看得到就播一次；左右拖，剪刀跟著手指走（影片是 Blender 算好的，位置公式和 fur.py 一樣）
const F=$('#film'),V=clip('m/cut'),hint=$('#hint');let S,done=0,drag=null,raf=0,cur=0,tgt=0;V.setAttribute('aria-hidden','true');
const xAt=t=>{const u=(t-.5)/.235,p=u-.8*Math.sin(2*Math.PI*u)/(2*Math.PI),a=(80-160*p/6)*Math.PI/180;return .5+2.3611*8.35*Math.sin(a)/(113-8.35*Math.cos(a))},T0=.5,T1=1.91,XS=Array.from({length:86},(_,i)=>[T0+i/60,xAt(T0+i/60)]);
const tAt=x=>{const a=XS[0][1],b=XS[84][1];if(x>=a)return Math.max(.12,T0-(x-a)*2.4);if(x<=b)return Math.min(3.17,T1+(b-x)*5);let i=XS.findIndex(q=>q[1]<x);const p=XS[i-1],q=XS[i];return p[0]+(q[0]-p[0])*(p[1]-x)/(p[1]-q[1])};
const fx=e=>{const c=cover(F,SM?.96:1.6),r=F.getBoundingClientRect(),x=(e.clientX-r.left-c.x)/c.W;return SM?.2+x*.6:x};
const end=()=>{F.classList.remove('live');hint.classList.add('on')};
if(RM){V.poster='m/end'+SM+'.webp';hint.textContent='左右拖剪刀，可以自己剪'}F.append(V);S=scrub(V,'m/cut-d');
seen(F,on=>{if(!on)return V.pause();load(V);if(RM)return end();if(!done&&!drag)play(V)});V.addEventListener('ended',()=>{done=1;end()});
const step=()=>{cur+=(tgt-cur)*.32;S.to(cur);raf=drag||Math.abs(tgt-cur)>.01?requestAnimationFrame(step):0;if(!raf)rel()};
const rel=()=>{done=1;S.end();if(RM){V.currentTime=3.18}else if(cur>.45)play(V)};
F.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,m:0}});
addEventListener('pointermove',e=>{if(!drag)return;if(!drag.m){if(Math.abs(e.clientX-drag.x)<6)return;drag.m=1;load(V);V.pause();cur=S.t;hint.classList.remove('on')}tgt=tAt(fx(e));if(!raf)raf=requestAnimationFrame(step)});
const again=()=>{hint.classList.remove('on');load(V);V.currentTime=0;play(V)};$('#again')?.addEventListener('click',again);
const up=()=>{if(!drag)return;const m=drag.m;drag=null;if(!m&&!RM)again()};addEventListener('pointerup',up);addEventListener('pointercancel',()=>{drag=null});

// 剪好的尾巴：捲到就搖幾下，點一下再搖
const W=$('#wag'),G=clip('m/wag');let c=0;W.append(G);const wag=()=>{if(RM)return;c=0;load(G);G.currentTime=0;play(G)};G.addEventListener('ended',()=>{if(++c<3)play(G)});seen(W,on=>on?wag():G.pause(),'-25% 0px');W.addEventListener('click',wag);

// 排下次洗澡：從上次洗澡那天往後數，標出店家建議的 7–10 天和 15–20 天；週三公休不能選
const DAY=864e5,day0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()),now=day0(new Date()),last=$('#last'),ds=$('#ds'),W7='日一二三四五六',iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,md=d=>`${d.getMonth()+1}/${d.getDate()}（${W7[d.getDay()]}）`,add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
let pick=null,from=now;
const svc=()=>$$('.svc [aria-pressed=true]').map(b=>b.dataset.v),long=()=>svc().some(v=>v=='皮膚管理'||v=='毛髮養護'),kind=n=>n>=7&&n<=10?'k1':n>=15&&n<=20?'k2':'';
const re=slip(()=>{const v=svc(),n=Math.round((now-from)/DAY);return`您好，想預約${v.length?v.join('、'):'美容'}。\n上次洗澡：${md(from)}${n>0?`，已經 ${n} 天`:''}\n想約：${pick?md(pick):'還沒選日子'}\n品種和體重：`});
// 還沒自己選之前，先幫忙挑第一個沒過、不是週三的建議日
const first=()=>{const[a,b]=long()?[15,20]:[7,10];for(let n=a;n<=b;n++){const d=add(from,n);if(d>=now&&d.getDay()!=3)return d}for(let n=1;n<9;n++){const d=add(now,n);if(d.getDay()!=3)return d}};
const cal=()=>{const s=add(now,-now.getDay());ds.innerHTML=Array.from({length:35},(_,i)=>{const d=add(s,i),n=Math.round((d-from)/DAY),off=d<now||d.getDay()==3;return`<button type="button" data-d="${iso(d)}" class="${d<now?'past':d.getDay()==3?'k3':kind(n)}"${off?' disabled':''} aria-pressed="${!!pick&&+d==+pick}" aria-label="${md(d)}${d.getDay()==3?'，公休':kind(n)=='k1'?'，該清潔':kind(n)=='k2'?'，該做皮膚、毛髮養護':''}">${d.getDate()==1||!i?`<small>${d.getMonth()+1} 月</small>`:''}${d.getDate()}</button>`}).join('');$('#t').textContent=pick?md(pick):'選一天';re()};
const auto=()=>{pick=first();cal()};
from=add(now,-5);last.value=iso(from);last.max=iso(now);last.min=iso(add(now,-120));auto();
last.addEventListener('change',()=>{const[y,m,d]=last.value.split('-').map(Number);if(!y)return;from=new Date(y,m-1,d);auto()});
ds.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.d,[y,m,d]=k.split('-').map(Number);pick=new Date(y,m-1,d);cal();$(`[data-d="${k}"]`).focus({preventScroll:true})});
$$('.svc button').forEach(b=>b.addEventListener('click',()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!='true');auto()}));$('#f').addEventListener('submit',e=>e.preventDefault());
