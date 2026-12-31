// 換髮色：新的影片對到同一格，再用一綹一綹的遮罩從髮根往下流開
const HC=['copper','brown','red','ash'],HN=['橘棕','深棕','紅','淡紫灰'],HB=$('.films'),DY=$$('.dye button');let hc=0,hz=1,vis=true;
const HV=HC.map(c=>{const v=clip('m/'+c,{loop:true});HB.append(v);return v});
HV[0].classList.add('on');HV[0].style.zIndex=1;
seen(HB,on=>{vis=on;if(!on)HV.forEach(v=>v.pause());else if(!RM){load(HV[hc]);play(HV[hc])}});
HV[0].addEventListener('seeked',()=>HV.forEach(load),{once:true}); // 播完一圈（跳回開頭）才載別的顏色，不跟第一支搶頻寬
const dye=i=>{if(i==hc)return;const a=HV[hc],b=HV[i];hc=i;pic();re();DY.forEach((e,j)=>e.setAttribute('aria-pressed',j==i));
  const under=()=>HV.forEach(o=>{if(+o.style.zIndex<+b.style.zIndex){o.classList.remove('on','flow');o.pause()}});
  if(RM){b.style.zIndex=++hz;b.classList.add('on');under();return}
  load(b);const go=()=>{if(hc!=i)return;b.style.zIndex=++hz;b.currentTime=a.currentTime;b.classList.remove('flow');void b.offsetWidth;b.classList.add('on','flow');if(vis)play(b);b.onanimationend=()=>{b.classList.remove('flow');under()}};
  b.readyState>1?go():b.addEventListener('loadeddata',go,{once:true})};
const pic=()=>$('#desk').style.backgroundImage=`url(m/${HC[hc]}${SM}.webp)`;near($('#desk'),pic);
DY.forEach((e,i)=>e.addEventListener('click',()=>dye(i)));

// 頭髮長度：40 格去背圖，f 是現在停在哪一格；相鄰兩格混在一起，拉的時候才會順
const LN=['短髮','中長髮','長髮','長到腰'],PR={燙髮套餐:[2500,3000,3500,4000],染髮套餐:[2000,2500,3000,3500]},at=s=>5.9+11.03*s;
const cv=$('#hair'),cx=cv.getContext('2d'),FR=[],drag=$('#drag'),ROW=$$('.row');let len=2,f=RM?at(2):0,to=at(2),raf=0,lt=0,W=0,H=0,grown=RM;
const ok=i=>FR[i]&&FR[i].complete&&FR[i].naturalWidth;
const paint=()=>{let a=Math.floor(f);const t=f-a;while(a>0&&!ok(a))a--;if(!ok(a)||!W)return;cx.clearRect(0,0,W,H);cx.drawImage(FR[a],0,0,W,H);if(t>.02&&ok(a+1)&&a==Math.floor(f)){cx.globalAlpha=t;cx.drawImage(FR[a+1],0,0,W,H);cx.globalAlpha=1}};
new ResizeObserver(()=>{const d=Math.min(devicePixelRatio||1,1.5);W=cv.width=Math.round(cv.clientWidth*d);H=cv.height=Math.round(cv.clientHeight*d);paint()}).observe(cv);
const tick=t=>{const dt=Math.min(.05,(t-lt)/1000);lt=t;f+=(to-f)*(1-Math.exp(-dt*5.5));if(Math.abs(to-f)<.02)f=to;paint();raf=f==to?0:requestAnimationFrame(tick)};
const move=()=>{if(!grown)return;if(RM){f=to;paint()}else if(!raf){lt=performance.now();raf=requestAnimationFrame(tick)}};
near(cv,async()=>{for(const i of[28,...Array(40).keys()]){if(FR[i])continue;const m=new Image();m.src=`m/len/${SM?'s':''}${i}.webp`;FR[i]=m;await m.decode().catch(()=>{});if(RM||grown||i==0)paint()}});
if(!RM)new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();grown=true;move()}},{threshold:.45}).observe($('.len'));

// 選到的項目：長度只有一種，換長度價格就跟著換
const sv=new Set(),ot=new Map(),sp=new Set();const nf=n=>n.toLocaleString('en-US');
const total=()=>{let a=0,b=0;sv.forEach(s=>{a+=PR[s][len];b+=PR[s][len]});ot.forEach(p=>{const q=p.replace(/,/g,'').split('–').map(Number);a+=q[0];b+=q[1]||q[0]});return a?nf(a)+(b>a?'–'+nf(b):''):''};
const items=()=>[...[...sv].map(s=>s+'（'+LN[len]+'）'),...ot.keys()];
const re=slip(()=>{const l=items();return'您好，想預約'+(l.length?'：'+l.join('、')+'，約 '+total()+' 元':'')+'。'+(sv.has('染髮套餐')?'\n想染的顏色：接近'+HN[hc]:'')+(sp.size?'\n想問髮片：'+[...sp].join('、'):'')+'\n想約的時間：'});
// 套餐已經含洗剪，不能再加一次；縮毛矯正是燙捲的加價，沒選燙髮就不能點
const lock=()=>$$('.oth li button').forEach(b=>{const k=b.dataset.o,inc=sv.size>0&&['洗剪','單剪','洗髮'].includes(k),x=inc||k=='縮毛矯正'&&!sv.has('燙髮套餐');b.disabled=x;$('b',b).textContent=inc?'已包含':k=='縮毛矯正'?'+500':b.dataset.p;if(x&&ot.delete(k))b.setAttribute('aria-pressed',false)});
const show=()=>{lock();ROW.forEach((r,i)=>{r.classList.toggle('on',i==len);$$('.pr',r).forEach(b=>b.setAttribute('aria-pressed',i==len&&sv.has(b.dataset.s)))});const l=items(),s=$('#sum');s.textContent=l.length?l.join('、')+'，約 '+total()+' 元':'';if(l.length)s.insertAdjacentHTML('beforeend','<a class="tl" href="#visit">看預約訊息</a>');re()};
const set=(i,snap=true)=>{len=i;if(snap){to=at(i);drag.value=i;move()}drag.setAttribute('aria-valuetext',LN[i]);show()};
drag.addEventListener('input',()=>{to=at(+drag.value);move();const i=Math.round(drag.value);if(i!=len)set(i,false)});
drag.addEventListener('change',()=>set(Math.round(drag.value)));
drag.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[e.key];if(d){e.preventDefault();set(clamp(len+d,0,3))}});
ROW.forEach((r,i)=>{$('.nm',r).addEventListener('click',()=>set(i));$$('.pr',r).forEach(b=>b.addEventListener('click',()=>{const s=b.dataset.s;i==len&&sv.has(s)?sv.delete(s):sv.add(s);set(i)}))});
$$('.oth li button').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.o,on=!ot.has(k);on?ot.set(k,b.dataset.p):ot.delete(k);b.setAttribute('aria-pressed',on);show()}));
$$('.spots button').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.w,on=!sp.has(k);on?sp.add(k):sp.delete(k);b.setAttribute('aria-pressed',on);re()}));
set(2);
