// 戒指畫面是 Blender 先算好的（原始檔 ../_src/blender），這裡只負責播放、拖動和換圖
const MK=[['量','拿細紙條繞手指一圈，畫線做記號，攤平量長度。'],['鋸','照長度鋸下一段，兩頭銼平。沒有銼平，焊起來會有縫。'],['彎','放在戒指棒上，用木槌慢慢敲成一圈。'],['焊','放在木炭上加熱，焊藥化開，兩頭就接起來了。'],['敲','套回戒指棒，用鐵鎚一下一下敲出紋路，最後拋光。']];
// ── 首屏：影片前半是鏡頭繞過去、後半是繞回來；拖動時直接跳到那個角度
{const v=$('#hv'),box=v.parentElement,N=299,F=60;let d=null,want=null,busy=0;v.src=`m/hero${SM}.mp4`;v.preload='auto';if(!RM)play(v);
  const u2t=u=>Math.acos(1-2*clamp(u,.0005,.9995))/Math.PI*N/F,t2u=t=>{let i=t*F;if(i>N)i=2*N+1-i;return(1-Math.cos(Math.PI*clamp(i/N)))/2},seek=()=>{if(want==null||busy)return;busy=1;v.currentTime=want;want=null};
  v.addEventListener('seeked',()=>{busy=0;seek()});
  box.addEventListener('pointerdown',e=>{d=[e.clientX,t2u(v.currentTime)];box.setPointerCapture(e.pointerId);v.pause()});
  box.addEventListener('pointermove',e=>{if(!d)return;want=u2t(d[1]-(e.clientX-d[0])/Math.max(420,box.clientWidth*.8));seek()});
  const up=()=>{if(!d)return;d=null;if(!RM)setTimeout(()=>d||play(v),500)};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
  new IntersectionObserver(([e])=>e.isIntersecting?RM||d||play(v):v.pause()).observe(box)}
// ── 五個步驟
{const cap=$('#cap');cap.innerHTML=MK.map(([a,b])=>`<li><button type="button">${a}</button><p><span>${b}</span></p></li>`).join('');steps($('#make'),$('#mv'),$$('li',cap),i=>'m/'+(i+1))}
// ── 選樣子
$('#c1').innerHTML=chips('m',['925 銀','黃 K 金','玫瑰金','白 K 金']);$('#c2').innerHTML=chips('s',['平面','外圓內平','雙面圓'],'radio',1);$('#c3').innerHTML=chips('f',['亮面','霧面','錘紋','拉絲'],'radio',2);$('#c4').innerHTML=chips('h',['自己來做','請你們做','先上課']);
const ix=n=>$$(`[name=${n}]`).findIndex(e=>e.checked);let EN=null,cur='',key='';
const pic=()=>{const n=`${ix('m')}${ix('s')}${ix('f')}${Math.round(+$('#wd').value)}`,sq=$('#sq');if(n!=cur){cur=n;const i=new Image(900,900);i.alt='';i.src=`m/r/${n}.webp`;i.decode().catch(()=>{}).then(()=>{if(cur!=n)return;sq.insertBefore(i,$('#en'));i.offsetWidth;i.classList.add('on');engrave();setTimeout(()=>$$('img',sq).forEach(o=>{if(o!=i&&cur==n)o.remove()}),400)})}
  sq.style.transform=`scale(${(1+(+$('#ci').value-54)/54*.35).toFixed(3)})`};
// 刻字：把字貼到戒指內圈的弧面上，字溝深色、下緣一道亮邊
const T=document.createElement('canvas');T.width=1600;T.height=206;
function engrave(){const c=$('#en'),x=c.getContext('2d'),t=$('#tx').value.trim();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,900,900);const q=EN?.[`${ix('s')}${Math.round(+$('#wd').value)}`];if(!t||!q)return;const g=T.getContext('2d'),n=q.length-1;
  for(const[col,dy]of[['rgba(255,255,255,.75)',6],['rgba(14,11,9,.90)',0]]){g.clearRect(0,0,1600,206);g.fillStyle=col;g.font='132px "Cactus Classical Serif",serif';g.textAlign='center';g.textBaseline='middle';g.letterSpacing='6px';g.fillText(t,800,108+dy,1540);
    for(let k=0;k<n;k++){const a=q[k],b=q[k+1],w=1600/n,p=900;x.setTransform((b[0]-a[0])*p/w,(b[1]-a[1])*p/w,(a[2]-a[0])*p/206,(a[3]-a[1])*p/206,a[0]*p,a[1]*p);x.drawImage(T,k*w,0,w+1,206,0,0,w+1,206)}}}
let write;const go=()=>{const w=+$('#wd').value,c=+$('#ci').value;$('#vw').textContent=w;$('#vc').textContent=c;$('#sz').textContent=`國際圍 ${c-40}，美圍約 ${(Math.round((c-36.5)/2.55*2)/2)}，內徑 ${(c/Math.PI).toFixed(1)} 公釐`;if(EN){pic();engrave()}write?.()};
write=slip(()=>`您好，想做戒指（${picked('h')[0]}）。\n樣子：${picked('m')[0]}、${picked('s')[0]}、${picked('f')[0]}，寬 ${$('#wd').value} 公釐\n手指一圈：${$('#ci').value} 公釐（國際圍約 ${$('#ci').value-40}）${$('#tx').value?`\n刻字：${$('#tx').value}`:''}\n請問什麼時候方便過去？需要多久可以拿？`);$('#f').addEventListener('input',go);go();
near($('#mk'),()=>{const e=document.createElement('script');e.src='m/r/engrave.js';e.onload=()=>{EN=ENG;go();document.fonts.load('132px "Cactus Classical Serif"').then(engrave)};document.head.append(e)});
