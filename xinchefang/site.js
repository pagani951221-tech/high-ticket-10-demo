// 首屏影片：拋光機走一趟、淋水，播完停在水珠那一格；可以再看一次
const H=clip('m/h',{preload:'auto'}),film=$('#film'),ag=$('#again');film.prepend(H);load(H);
const last=()=>H.currentTime=1e3;H.addEventListener('ended',()=>ag.hidden=false);
if(RM){H.readyState?last():H.addEventListener('loadedmetadata',last,{once:true})}else seen(film,on=>{if(on&&!H.ended)play(H);else H.pause()});
ag.addEventListener('click',()=>{ag.hidden=true;H.currentTime=0;play(H)});
// 招牌捲出去以後，上面換成小招牌
seen($('.sign'),on=>$('.bar').classList.toggle('on',!on));
// 檢查燈：影片自己來回走；滑鼠移過去或手指左右拖，燈就跟著走（影片前半段＝燈從左到右）
const D=clip('m/d',{loop:true}),view=$('#view');view.append(D);H.addEventListener('ended',()=>load(D),{once:true});near(view,()=>load(D),'200px');let hold=false,on=false,k=0;const S=scrub(D,'m/d-d');
const A=SM?.17:0,B=SM?.66:1;
const put=q=>{k=clamp(q);view.setAttribute('aria-valuenow',Math.round(k*100));S.to(k*1.47)},at=e=>{const r=view.getBoundingClientRect();put((A+B*(e.clientX-r.left)/r.width-.26)/.48)};
const free=()=>{hold=false;S.end();if(on&&!RM)play(D)};seen(view,v=>{on=v;if(v&&!hold&&!RM)play(D);else D.pause()});
const take=e=>{hold=true;D.pause();at(e)};
view.addEventListener('pointerdown',e=>{view.setPointerCapture(e.pointerId);take(e)});view.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'||hold)take(e)});
for(const n of['pointerup','pointercancel'])view.addEventListener(n,e=>{if(e.pointerType!='mouse')free()});view.addEventListener('pointerleave',free);
view.addEventListener('keydown',e=>{const s={ArrowRight:.05,ArrowUp:.05,ArrowLeft:-.05,ArrowDown:-.05}[e.key];if(s){e.preventDefault();hold=true;D.pause();put(k+s)}});view.addEventListener('blur',free);
// 約洗車：從明天開始排兩週，週日公休不能選
const W7='日一二三四五六',ds=$('#ds'),D0=new Date(),day=n=>new Date(D0.getFullYear(),D0.getMonth(),D0.getDate()+n),md=d=>`${d.getMonth()+1}/${d.getDate()}（${W7[d.getDay()]}）`;let pick=day(1).getDay()?1:2;
ds.innerHTML=Array.from({length:14},(_,i)=>{const n=i+1,d=day(n),o=!d.getDay();return`<button type="button" data-n="${n}"${o?' disabled':''} aria-label="${md(d)}${o?'，公休':''}"><small>${o?'休':'週'+W7[d.getDay()]}</small>${!i||d.getDate()==1?d.getMonth()+1+'/':''}${d.getDate()}</button>`}).join('');
const f=$('#f'),go=slip(()=>{$$('button',ds).forEach(b=>b.setAttribute('aria-pressed',b.dataset.n==pick));const s=picked('s');return`您好，想約洗車。\n想做：${s.length?s.join('、'):'還沒決定，想先問問'}\n日期：${md(day(pick))}\n車型：${picked('c')[0]}\n${picked('g')[0]=='自己開過去'?'我自己開過去。':'想請店家來牽車，地址：'}\n請問大概多少錢、要多久？`});
ds.addEventListener('click',e=>{const b=e.target.closest('button');if(b){pick=+b.dataset.n;go()}});f.addEventListener('input',go);f.addEventListener('submit',e=>e.preventDefault());
