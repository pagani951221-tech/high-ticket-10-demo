const EY=[['近視','焦點落在視網膜前面，遠的看不清楚。用中間薄、邊緣厚的凹透鏡，把焦點往後推。'],['遠視','焦點落在後面，近的特別吃力。用中間厚的凸透鏡，把焦點往前拉。'],['老花','眼睛裡的水晶體調不動了，看近的光收不攏。配的是平常看手機、看書的那個距離。']];
$('#cap').innerHTML=EY.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');
$('#c1').innerHTML=chips('s',['圓框','波士頓','方框','貓眼']);$('#c2').innerHTML=chips('m',['玳瑁','黑色','透明','金屬']);$('#c3').innerHTML=chips('n',['近視','老花','多焦點','太陽眼鏡','工作用']);
let write;const go=()=>{$('#k1').textContent=$('#a').value;$('#k2').textContent=$('#b').value;$('#k3').textContent=$('#c').value;write?.()};go();
write=slip(()=>{const T=2*$('#a').value+ +$('#b').value+6;return`您好，想配眼鏡（${picked('n')[0]}）。\n現在的尺寸：${$('#a').value}□${$('#b').value}-${$('#c').value}，總寬大約 ${T} 公釐\n想找：${picked('m')[0]}的${picked('s')[0]}\n請問什麼時候方便過去試戴？需要先預約嗎？`});$('#f').addEventListener('input',go);
steps($('#eye'),$('#ray'),$$('#cap li'),i=>'m/'+(i+1));
