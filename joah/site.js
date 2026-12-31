const ST=[['量身','胸圍、肩寬、袖長、背長都要量，也要看平常怎麼站。'],['身片','先用白線假縫起來，套上去看哪裡要改。'],['領子、袖子','袖子要順著手臂自然垂下的角度接，每個人不一樣。'],['扣上','改好以後拆掉白線，正式縫起來，再釘扣子。']];$('#cap').innerHTML=ST.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');
$('#c0').innerHTML=chips('g',['訂做','租','團體','配件']);$('#c1').innerHTML=chips('a',['海軍藍','灰法蘭絨','粉筆條紋','格紋','人字紋']);$('#c2').innerHTML=chips('b',['平駁領','劍領','青果領']);$('#c3').innerHTML=chips('c',['1 顆','2 顆','3 顆'],'radio',1);$('#c4').innerHTML=chips('d',['酒紅','深藍','墨綠','不打']);$('#c5').innerHTML=chips('e',['結婚','上班','面試','重要場合']);
const write=slip(()=>{const g=picked('g')[0],e=picked('e')[0],d=picked('d')[0],t=`${picked('a')[0]}、${picked('b')[0]}、${picked('c')[0]}扣`;$('#num').hidden=g!='團體';return{訂做:`喬亞您好，想訂做西裝（${e}穿）。\n想要的樣子：${t}\n請問量身要先約時間嗎？從量身到拿到大概要多久？`,租:`喬亞您好，想租西裝（${e}穿）。\n想要的樣子：${t}\n請問可以先約時間試穿嗎？租一套怎麼算？`,團體:`喬亞您好，想問團體西服，大約 ${$('#ppl').value||'＿'} 個人（${e}穿）。\n想要的樣子：${t}\n請問怎麼量身？大概要多久？`,配件:`喬亞您好，想找搭西裝的${d=='不打'?'配件':d+'領帶'}（${e}穿）。\n我的西裝：${t}\n請問可以帶西裝過去配嗎？`}[g]});$('#f').addEventListener('input',write);
steps($('#sew'),$('#pcs'),$$('#cap li'),i=>'../suit/m/'+(i+1));
// 首屏：粉片畫完版型停住；按住拖可以接著畫，粉線過一陣子會淡掉
{const V=clip('../suit/m/h');$('#mv').append(V);load(V);RM?V.addEventListener('loadedmetadata',()=>V.currentTime=1e3):play(V);
  const c=$('#cloth'),x=c.getContext('2d'),B=document.createElement('canvas'),b=B.getContext('2d');B.width=B.height=40;for(let i=0;i<460;i++){const a=Math.random()*6.3,r=Math.sqrt(Math.random())*17;b.fillStyle=`rgba(244,244,238,${.10+Math.random()*.5})`;b.fillRect(20+Math.cos(a)*r,20+Math.sin(a)*r,1.7,1.7)}
  let d=1,W=0,last=null,tm=0;const fit=()=>{d=Math.min(devicePixelRatio||1,2);W=Math.max(5,innerWidth/250);c.width=c.clientWidth*d;c.height=c.clientHeight*d};fit();new ResizeObserver(fit).observe(c);
  const dot=(u,v)=>{const s=W*d*(.94+Math.random()*.12);x.save();x.translate(u*d,v*d);x.rotate(Math.random()*6.3);x.drawImage(B,-s/2,-s/2,s,s);x.restore()};
  const pos=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  const mv=e=>{if(!last)return;for(const q of e.getCoalescedEvents?.()||[e]){const p=pos(q),n=Math.hypot(p[0]-last[0],p[1]-last[1]),m=Math.max(1,Math.ceil(n/(W*.22)));for(let i=1;i<=m;i++)dot(lerp(last[0],p[0],i/m),lerp(last[1],p[1],i/m));last=p}clearInterval(tm);tm=0};
  const up=()=>{last=null;clearInterval(tm);let k=0;tm=setInterval(()=>{if(++k<60)return;x.save();x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,.06)';x.fillRect(0,0,c.width,c.height);x.restore();if(k>150){clearInterval(tm);x.clearRect(0,0,c.width,c.height)}},100)};
  c.addEventListener('pointerdown',e=>{last=pos(e);dot(...last);if(e.pointerType=='mouse')c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',mv);c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up)}
// 選布料：每一種組合都先算好，選了就換那一張
{const box=$('#big'),ix=n=>$$(`[name=${n}]`).findIndex(e=>e.checked),key=(b,c,a,d)=>`../suit/m/s/${b}${c}${a}${d}.webp`,C={};let cur;
  const get=u=>C[u]??=Object.assign(new Image(),{src:u,alt:'',decoding:'async'});
  const show=()=>{const v=[ix('b'),ix('c'),ix('a'),ix('d')],u=key(...v),i=get(u);cur=u;i.decode().then(()=>{if(cur!=u)return;box.append(i);i.offsetWidth;i.classList.add('on');setTimeout(()=>{if(cur==u)for(const o of[...box.children])if(o!=i){o.classList.remove('on');o.remove()}},430);
    // 旁邊的選項先載好，換的時候不用等
    [3,3,5,4].forEach((n,k)=>{for(let q=0;q<n;q++){const w=[...v];w[k]=q;get(key(...w))}})}).catch(()=>{})};
  near(box,show);$('#f').addEventListener('change',()=>cur&&show())}
// 點「做什麼」的其中一行，下面的表單就先選好
$$('[data-pick]').forEach(a=>a.addEventListener('click',()=>{const i=$(`#f [value="${a.dataset.pick}"]`);i.checked=true;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}));
