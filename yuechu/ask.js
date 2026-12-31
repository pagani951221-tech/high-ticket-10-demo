// 預約丈量
let text='';
function ask(){const n=+$('#ping').value,v=q=>[...document.querySelectorAll(q+':checked')].map(x=>x.value);$('#n').textContent=n;
  document.documentElement.style.setProperty('--ping',((n-6)/74).toFixed(3));
  const m=$('#mat'),c=Math.ceil(Math.sqrt(n*1.5));if(m){m.style.gridTemplateColumns=`repeat(${c},1fr)`;m.style.width=`min(100%,${c*52}px)`;m.innerHTML='<i></i>'.repeat(n)}
  const w=v('[name=w]');text=`您好，想預約丈量。\n空間：${v('[name=t]')}，約 ${n} 坪（${Math.round(n*3.3058)} 平方公尺）\n狀況：${v('[name=h]')}${w.length?`\n想做：${w.join('、')}`:''}\n喜歡的板材：${BN[bd]}\n請問什麼時候方便？謝謝！`;$('#slip').textContent=text}
$('#ping').addEventListener('input',ask);$('#f').addEventListener('change',ask);ask();
$('#copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(text);$('#ok').textContent='已複製，貼到臉書或 IG 訊息就可以傳。'}catch{getSelection().selectAllChildren($('#slip'));$('#ok').textContent='請按住已選取的文字複製。'}});
