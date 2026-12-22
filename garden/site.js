// 砂庭、院子的一天、自己畫院子：立體畫面都在 scene.js（原始碼 ../_src/garden.js）
const HR=[['早上','太陽在東邊，影子最長。怕西曬的植物放這一側。'],['中午','影子縮到最短。椅子放樹冠下面最涼。'],['下午','台中夏天的西曬很強。這一側選耐曬的，或用樹幫房子擋。'],['傍晚','燈先裝在要走的地方，台階和轉角優先，不用整片都亮。']];
$('#hrs').innerHTML=HR.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');
$('#c1').innerHTML=chips('i',['步道','石頭','青苔','水','楓樹','松樹','竹子','草皮','砂','燈'],'checkbox');['步道','石頭','楓樹','草皮'].forEach(v=>$(`[name=i][value=${v}]`).checked=true);$('#c2').innerHTML=chips('n',['空地','舊院子要改','露臺或屋頂','新房子還在蓋']);
let write;const calc=()=>{const W=+$('#yw').value,D=+$('#yd').value;$('#vw').textContent=W;$('#vd').textContent=D;$('#pg').textContent=(W*D/3.3058).toFixed(1).replace('.0','');write?.()};calc();
write=slip(()=>`您好，想問庭園造景。\n大小：約 ${$('#yw').value} × ${$('#yd').value} 公尺（${$('#pg').textContent} 坪）\n狀況：${picked('n')[0]}${picked('i').length?`\n想放：${picked('i').join('、')}`:''}\n請問什麼時候方便來看現場？謝謝！`);
$('#f').addEventListener('input',calc);
