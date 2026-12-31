// 現在有沒有開：每天 10:00–22:00，用台灣時間算
const OPEN=600,SHUT=1320,tw=()=>{const[h,m]=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()).split(':').map(Number);return h*60+m};
const live=m=>{const d=SHUT-m,h=Math.floor(d/60),n=d%60;return m<OPEN?'現在還沒開，早上 10 點開門。':m>=SHUT?'今天打烊了，明天早上 10 點開門。':`現在營業中，再 ${h?h+' 小時':''}${h&&n?' ':''}${n?n+' 分':''}打烊。`};
const clock=()=>{const m=tw();$$('.live').forEach(e=>e.textContent=live(m));$('#mk').style.left=m/14.4+'%'};clock();setInterval(clock,3e4);

// 眼鏡壞在哪裡：三支影片都從同一個全景開始，前半段靠過去、後半段退回來
const FX=['螺絲掉下來就裝進小袋子，跟眼鏡一起帶來。鏡片鬆了先別戴，免得摔到。','掉下來的那一顆留著，帶來比對大小。兩邊通常會一起換，高度才一樣。','不要自己用手扳，金屬扳幾次就會斷。帶來調一下，戴起來才不會一邊高一邊低。'];
{const box=$('#cam'),V=FX.map((_,i)=>clip('m/x'+(i+1))),B=$$('#bt button'),T=.8;let at=-1,want=-1,busy=false,z=1;V.forEach(v=>box.append(v));V[0].style.zIndex=1;
  const run=(v,a,b)=>new Promise(r=>{if(RM){v.currentTime=b;return r()}if(Math.abs(v.currentTime-a)>.03)v.currentTime=a;play(v);const w=()=>{if(v.currentTime>=b-.02||v.ended||v.error){v.pause();r()}else requestAnimationFrame(w)};w()});
  const ready=v=>new Promise(r=>{load(v);if(v.readyState>1)return r();v.addEventListener('loadeddata',r,{once:true});v.addEventListener('error',r,{once:true})});
  const ui=()=>{B.forEach((b,i)=>b.setAttribute('aria-pressed',i==want));$('#fd').textContent=want<0?'選一個，看要帶什麼來。':FX[want].replace('。','。\n')};
  // 換一個：先退回全景，再靠過去；中途改主意就照最後一次按的
  const go=async i=>{want=i;ui();if(busy)return;busy=true;while(at!=want){if(at>=0){await run(V[at],T,T*2);at=-1;continue}const k=want;await ready(V[k]);if(k!=want)continue;V[k].style.zIndex=++z;await run(V[k],0,T);at=k}busy=false};
  B.forEach((b,i)=>b.addEventListener('click',()=>go(want==i?-1:i)));near(box,()=>V.forEach(load));ui();
  new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();if(want<0)go(0)}},{threshold:.6}).observe(box)}

const EY=[['近視','焦點落在視網膜前面，遠的看不清楚。用中間薄、邊緣厚的凹透鏡，把焦點往後推。'],['遠視','焦點落在後面，近的特別吃力。用中間厚的凸透鏡，把焦點往前拉。'],['老花','眼睛裡的水晶體調不動了，看近的光收不攏。配的是平常看手機、看書的那個距離。']];
$('#cap').innerHTML=EY.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');
$('#c1').innerHTML=chips('s',['圓框','波士頓','方框','貓眼']);$('#c2').innerHTML=chips('m',['玳瑁','黑色','透明','金屬'],'radio',3);$('#c3').innerHTML=chips('n',['近視','老花','多焦點','太陽眼鏡','隱形眼鏡']);
let write;const go=()=>{$('#k1').textContent=$('#a').value;$('#k2').textContent=$('#b').value;$('#k3').textContent=$('#c').value;write?.()};go();
write=slip(()=>{const n=picked('n')[0],T=2*$('#a').value+ +$('#b').value+6;return n=='隱形眼鏡'?'您好，想買隱形眼鏡。\n現在戴的牌子和度數：\n請問有沒有現貨？第一次戴可以教嗎？':`您好，想配眼鏡（${n}）。\n現在的尺寸：${$('#a').value}□${$('#b').value}-${$('#c').value}，總寬大約 ${T} 公釐\n想找：${picked('m')[0]}的${picked('s')[0]}\n請問什麼時候方便過去試戴？`});$('#f').addEventListener('input',go);
steps($('#eye'),$('#ray'),$$('#cap li'),i=>'m/'+(i+1));
