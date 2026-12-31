const ROOM={w:1400,h:787}; // 圖的大小
// 一缸怎麼搭
const ST=[['底砂','前低後高，看起來比較深。'],['石頭','先擺最大的那顆，小顆的靠在旁邊。'],['沉木','泡過水再放，不然會浮起來。'],['水草','高的在後面，矮的在前面。'],['水','慢慢倒，倒在盤子上，底砂才不會被沖開。'],['魚','最後才放。水養穩了再放，一次放幾隻就好。']];
$('#steps').innerHTML=ST.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');

// 重量：常見長方缸比例，高和寬各抓長度的六成上下
let L=60;const lit=l=>Math.round(l*Math.min(60,l*.55)*Math.min(60,l*.6)/1000*.9);
// 每 5 公分一張：缸、櫃子和椅子都照同一個比例算好了
const TK=[],get=i=>TK[i]??=(q=>(q.onload=()=>{TK.last=TK.last??i;rm.redraw()},q.src=`../aqua/m/r/${i}.webp`,q))(new Image());let shown=null;
const rm=stage($('#room'),{size:()=>{shown=null},draw(x,w,h){const i=(L-30)/5,q=get(i);if(!q.complete||!q.width||shown==i)return;shown=i;x.clearRect(0,0,w,h);const k=Math.min(w*1.02/ROOM.w,h/ROOM.h),W=q.width*k,H=q.height*k;x.drawImage(q,(w-W)/2,h-H,W,H)}});
near($('#room'),()=>{for(let i=0;i<25;i++)get(i)});
let write;const len=()=>{L=+$('#len').value;$('#lcm').textContent=L;$('#lit').textContent=$('#kg').textContent=lit(L);rm.redraw();write?.()};
$('#c0').innerHTML=chips('q',['孔雀魚','金魚','蝦','水草','魚缸和設備']);$('#c1').innerHTML=chips('a',['客廳','辦公桌','臥室','店裡','還沒決定']);$('#c2').innerHTML=chips('b',['第一次','養過一陣子','現在就有缸']);len();
write=slip(()=>`阿永您好，想問${picked('q')[0]}。\n缸：大約 ${L} 公分，放${picked('a')[0]=='還沒決定'?'哪裡還沒決定':'在'+picked('a')[0]}\n經驗：${picked('b')[0]}\n請問店裡現在有嗎？大概多少錢？謝謝！`);
$('#len').addEventListener('input',len);$('#f').addEventListener('change',write);
// 一步一步搭：每一步一支影片，最後一步的魚一直游
steps($('#build'),$('#tank'),$$('#steps li'),i=>'../aqua/m/'+(i+1),{loop:[0,0,0,0,0,1]});
