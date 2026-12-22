// 窗簾、房間、你家的窗：立體畫面都在 scene.js（原始碼 ../_src/curtain.js）
const TY=[['紗簾','白天看得到外面的光，看不清楚裡面的人。晚上開燈就相反。',.8],['百葉窗','轉葉片就能把光往上打，地板會有一條一條的影子。',.55],['風琴簾','中間是空心的一格一格，隔著一層空氣，西曬的窗戶常用。',.38],['遮光布簾','白天也能睡。軌道兩側記得包到牆，光才不會從旁邊漏。',.05]];
$('#cap').innerHTML=TY.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');
$('#c1').innerHTML=chips('k',['布簾','紗簾','百葉窗','調光簾','風琴簾','捲簾']);$('#c2').innerHTML=chips('c',['遮光','隔熱','隱私','好清理','好看']);
let write;const calc=()=>{const a=+$('#ww').value,b=+$('#wh').value;$('#vw').textContent=a;$('#vh').textContent=b;$('#cai').textContent=Math.ceil(a*b/918.09);write?.()};calc();
write=slip(()=>`您好，想問${picked('k')[0]}。\n窗戶：約 ${$('#ww').value} × ${$('#wh').value} 公分（${$('#cai').textContent} 才）\n最在意：${picked('c')[0]}\n請問方便約時間到府丈量嗎？謝謝！`);$('#f').addEventListener('input',calc);
