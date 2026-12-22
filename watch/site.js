// 機芯的立體畫面在 scene.js（原始碼 ../_src/watch.js）
const now=()=>$('#now').textContent=new Date().toLocaleTimeString('zh-TW',{hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit'}).replace(/^24/,'00');now();setInterval(now,250);

const PT=[['發條','捲緊以後慢慢鬆開，錶就靠這個力氣走。機械錶放著一兩天會停，多半只是沒上鍊。'],['齒輪','大輪推小輪，一層一層變快。灰塵和乾掉的油會讓它走不順。'],['擒縱','每秒放五格。滴答聲就是兩顆紅寶石輪流擋住齒尖的聲音。這裡放慢給你看。'],['擺輪','來回擺動，決定走得準不準。摔到、靠近磁鐵、油乾了，它最先受影響。'],['錶面','時針、分針、秒針都接在剛才那些齒輪上。這是現在的時間。']];
$('#cap').innerHTML=PT.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');

$('#c1').innerHTML=chips('k',['機械錶','石英錶','掛鐘、座鐘','不確定']);$('#c2').innerHTML=chips('c',['停了不走','走走停停','鏡面起霧','龍頭鬆了','錶帶壞了','想保養'],'checkbox');
const fm=v=>{v=Math.abs(v);return v<60?v+' 秒':Math.floor(v/60)+' 分'+(v%60?' '+v%60+' 秒':'')};let write;const go=()=>{const v=+$('#s').value;$('#sec').textContent=Math.abs(v);$('#fs').textContent=v?(v<0?'秒，每天慢':'秒，每天快'):'秒，很準';$('#wk').textContent=fm(v*7);$('#mo').textContent=fm(v*30);write?.()};go();
write=slip(()=>{const v=+$('#s').value,c=picked('c');return`您好，想問修錶。\n種類：${picked('k')[0]}\n快慢：${v?`每天大概${v<0?'慢':'快'} ${Math.abs(v)} 秒`:'時間準'}${c.length?`\n狀況：${c.join('、')}`:''}\n請問可以帶過去看嗎？大概要放幾天？`});$('#f').addEventListener('input',go);
