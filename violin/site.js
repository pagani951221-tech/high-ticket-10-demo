// 琴身：單位約等於公釐，中線 x=0，琴身上緣 y=0，下緣 y=356
const SG=[['聲音變悶','弦用久了會失去亮度，也可能是音柱移位。'],['琴橋斜了','調音時弦會慢慢把琴橋往前拉。看到歪，先別硬扳。'],['邊邊裂開一條縫','膠脫開了。不要自己上瓶裝膠，修的人會很難拆。'],['弓毛一直掉','換弓毛是平常的保養，不拉的時候記得把弓放鬆。']];
$('#signs').innerHTML=SG.map(([a,b])=>`<li><button aria-pressed="false" data-v="${a}"><b>${a}</b><span>${b}</span><i></i></button></li>`).join('');

const SZ=[[36,'1/16',.64],[40,'1/10',.7],[44,'1/8',.75],[49,'1/4',.81],[53,'1/2',.88],[57.5,'3/4',.94],[99,'4/4',1]];
$('#row').innerHTML=SZ.map(([,n,k])=>`<figure style="width:${15.5*k}%"><img src="violin.webp" alt=""><figcaption>${n}</figcaption></figure>`).join('');
let fr='';const size=()=>{const v=+$('#arm').value,i=SZ.findIndex(s=>v<=s[0]);fr=SZ[i][1];$('#cm').textContent=v;$('#fr').textContent=fr;$$('#row figure').forEach((s,j)=>s.classList.toggle('on',j==i));write?.()};
$('#c1').innerHTML=chips('q',['買琴','租琴','調整維修','換弦、換弓毛','估價']);$('#c2').innerHTML=chips('k',['小提琴','中提琴','大提琴']);
var write;size();
write=slip(()=>{const s=$$('#signs [aria-pressed=true]').map(b=>b.dataset.v),q=picked('q')[0];return`您好，想問${q}。\n琴種：${picked('k')[0]}`+(picked('k')[0]=='小提琴'&&/買|租/.test(q)?`，手臂量起來 ${$('#arm').value} 公分，大概是 ${fr}`:'')+(s.length?`\n狀況：${s.join('、')}`:'')+'\n請問什麼時候方便帶過去？謝謝！'});
$('#arm').addEventListener('input',size);$('#f').addEventListener('change',write);
$('#signs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!='true');$('[name=q][value=調整維修]').checked=true;write()}});
steps($('#inside'),$('#mv'),$$('.cap li'),i=>'m/'+(i+1));
