// 斷面、剖板、桌子的立體畫面在 scene.js（原始碼 ../_src/wood.js）
const ST4=[['原木','樹皮裡面，一圈是一年。'],['剖成板','剖開以後疊起來，中間墊木條通風，放到乾。沒乾透就做，桌子會翹。'],['拼成桌面','裁直，挑顏色和紋路，排好順序再拼。'],['裝鐵腳','上油，鎖鐵腳。螺絲孔要留一點空隙，木頭漲縮才不會裂。']];
$('#cap').innerHTML=ST4.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');

const seats=(l,d,n)=>{const e=d>=80?1:0,s=Math.floor(l/60);return{s,e,max:s*2+e*2}};
$('#c1').innerHTML=chips('a',['鐵腳','木腳','還沒決定']);$('#c2').innerHTML=chips('b',['餐廳','客廳','書房','辦公室、店面']);
let write;const go=()=>{const n=+$('#n').value,l=+$('#l').value,d=+$('#d').value,{max}=seats(l,d,n),kg=Math.round(l*d*4*.00065);$('#vn').textContent=n+' 位';$('#vl').textContent=l;$('#vd').textContent=d;$('#say').textContent=max>=n?`坐得下 ${n} 位，最多 ${max} 位。桌面大約 ${kg} 公斤。`:`這個長度最多坐 ${max} 位，再長一點比較剛好。`;write?.()};go();
write=slip(()=>`您好，想問原木桌。\n尺寸：長 ${$('#l').value} × 寬 ${$('#d').value} 公分，平常 ${$('#n').value} 個人坐\n放在：${picked('b')[0]}\n桌腳：${picked('a')[0]}\n請問什麼時候方便過去看木頭？謝謝！`);$('#f').addEventListener('input',go);
