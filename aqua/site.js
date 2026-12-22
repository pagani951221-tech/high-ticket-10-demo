// 水池和水草缸的立體畫面在 scene.js（原始碼 ../_src/aqua.js）
// 一缸怎麼搭
const ST=[['底砂','前低後高，看起來比較深。'],['石頭','先擺最大的那顆，小顆的靠在旁邊。'],['沉木','泡過水再放，不然會浮起來。'],['水草','高的在後面，矮的在前面。'],['水','慢慢倒，倒在盤子上，底砂才不會被沖開。'],['魚','最後才放。水養穩了再放，一次放幾隻就好。']];
$('#steps').innerHTML=ST.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');

// 重量：常見長方缸比例，高和寬各抓長度的六成上下
let L=60,cur=60;const PK=1,PB=0;const lit=l=>Math.round(l*Math.min(60,l*.55)*Math.min(60,l*.6)/1000*.9);
const pic=new Image();pic.onload=()=>rm.redraw();pic.src='tank.webp';
const rm=stage($('#room'),{draw(x,w,h){cur=RM?L:cur+(L-cur)*.12;x.clearRect(0,0,w,h);const k=Math.min(w*.9/230,h*.9/150),fy=h*.94,cx=w*.5-20*k;x.fillStyle='#B9DAD4';x.fillRect(0,fy,w,h-fy);
 const W=cur*k,ch=62*k,top=fy-ch,X=cx-W/2-3*k,Q=W+6*k;let g=x.createRadialGradient(cx,fy,0,cx,fy,Q*.75);g.addColorStop(0,'rgba(6,48,46,.28)');g.addColorStop(1,'rgba(6,48,46,0)');x.save();x.translate(0,fy);x.scale(1,.12);x.translate(0,-fy);x.fillStyle=g;x.beginPath();x.arc(cx,fy,Q*.75,0,7);x.fill();x.restore();
 // 櫃子
 g=x.createLinearGradient(X,top,X+Q,fy);g.addColorStop(0,'#C99B63');g.addColorStop(.5,'#B98A52');g.addColorStop(1,'#9C6F3D');x.fillStyle=g;x.fillRect(X,top,Q,ch-4*k);x.fillStyle='#7F5830';x.fillRect(X+3*k,fy-4*k,Q-6*k,4*k);const n=Math.max(1,Math.round(Q/k/48));x.strokeStyle='rgba(60,34,12,.6)';x.lineWidth=Math.max(1,.5*k);for(let i=0;i<n;i++){x.strokeRect(X+1.4*k+i*(Q-1.4*k)/n,top+3.4*k,(Q-1.4*k)/n-1.4*k,ch-9*k);x.fillStyle='#0A3231';x.fillRect(X+1.4*k+(i+.5)*(Q-1.4*k)/n-5*k,top+5.6*k,9*k,1.1*k)}x.fillStyle='rgba(255,240,214,.35)';x.fillRect(X,top,Q,1.1*k);
 if(pic.width){const s=W/pic.width*PK;x.drawImage(pic,cx-pic.width*s/2,top-pic.height*s+PB*s,pic.width*s,pic.height*s)}
 const C=Math.min(w-48*k,cx+96*k);x.fillStyle='#C2410C';x.beginPath();x.roundRect(C,fy-46*k,42*k,5*k,2*k);x.roundRect(C+37*k,fy-88*k,5*k,46*k,2*k);x.rect(C+2*k,fy-42*k,3*k,42*k);x.rect(C+36*k,fy-42*k,3*k,42*k);x.fill()}});
let write;const len=()=>{L=+$('#len').value;$('#lcm').textContent=L;$('#lit').textContent=$('#kg').textContent=lit(L);rm.redraw();write?.()};
$('#c1').innerHTML=chips('a',['客廳','辦公桌','臥室','店裡','還沒決定']);$('#c2').innerHTML=chips('b',['第一次','養過一陣子','現在就有缸']);$('#c3').innerHTML=chips('c',['十分鐘','半小時','一小時以上']);len();
write=slip(()=>`您好，想問魚缸。\n大小：大約 ${L} 公分，放${picked('a')[0]=='還沒決定'?'哪裡還沒決定':'在'+picked('a')[0]}\n經驗：${picked('b')[0]}，每星期可以花${picked('c')[0]}照顧\n想請你們建議適合的缸和魚，謝謝！`);
$('#len').addEventListener('input',len);$('#f').addEventListener('change',write);
