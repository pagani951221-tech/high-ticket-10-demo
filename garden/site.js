const HR=[['早上','太陽在東邊，影子最長。怕西曬的植物放這一側。'],['中午','影子縮到最短。椅子放樹冠下面最涼。'],['下午','台中夏天的西曬很強。這一側選耐曬的，或用樹幫房子擋。'],['傍晚','燈先裝在要走的地方，台階和轉角優先，不用整片都亮。']];
$('#hrs').innerHTML=HR.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');
$('#c1').innerHTML=chips('i',['步道','石頭','青苔','水','楓樹','松樹','竹子','草皮','砂','燈'],'checkbox');['步道','石頭','青苔','楓樹','竹子','草皮'].forEach(v=>$(`[name=i][value=${v}]`).checked=true);$('#c2').innerHTML=chips('n',['空地','舊院子要改','露臺或屋頂','新房子還在蓋']);
let write;const calc=()=>{const W=+$('#yw').value,D=+$('#yd').value;$('#vw').textContent=W;$('#vd').textContent=D;$('#pg').textContent=(W*D/3.3058).toFixed(1).replace('.0','');write?.()};calc();
write=slip(()=>`您好，想問庭園造景。\n大小：約 ${$('#yw').value} × ${$('#yd').value} 公尺（${$('#pg').textContent} 坪）\n狀況：${picked('n')[0]}${picked('i').length?`\n想放：${picked('i').join('、')}`:''}\n請問什麼時候方便來看現場？謝謝！`);
$('#f').addEventListener('input',calc);
// 一天：一支影片，捲到哪一段就播到那個時間；往回捲就淡入換過去
{const sec=$('#day'),box=$('#sun'),L=$$('#hrs li'),ST=[.13,.47,.70,1],ck=$('#clock');let V=[clip('m/d'),clip('m/d')],k=-1,goal=0,raf=0;box.append(...V);V[0].classList.add('on');L[0].classList.add('on');
  const at=()=>{const v=V[0],m=Math.round((6.4+12.3*(v.currentTime/(v.duration||5)))*12)*5;ck.innerHTML=(String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')).replace(/\d/g,'<i>$&</i>');const j=m<600?0:m<810?1:m<1020?2:3;L.forEach((e,i)=>e.classList.toggle('on',i==j))}; // 說明跟著時鐘換
  const tick=()=>{at();if(V[0].currentTime>=goal-.02){V[0].pause();raf=0}else raf=requestAnimationFrame(tick)};
  const show=i=>{if(i==k)return;k=i;const v=V[0];load(v);const go=()=>{goal=ST[k]*v.duration-.03;if(V[0]!=v)return show2();if(goal>v.currentTime+.05&&!RM){play(v);raf||(raf=requestAnimationFrame(tick))}else if(goal<v.currentTime-.05||RM)show2()};v.readyState?go():v.addEventListener('loadedmetadata',go,{once:true})};
  const show2=()=>{const[a,b]=V;load(b);const go=()=>{goal=ST[k]*b.duration-.03;b.currentTime=goal;b.addEventListener('seeked',()=>{if(V[0]!=a)return;a.pause();cancelAnimationFrame(raf);raf=0;V=[b,a];b.classList.add('on');a.classList.remove('on');at();const t=ST[k]*b.duration-.03;if(t>b.currentTime+.05&&!RM){goal=t;play(b);raf=requestAnimationFrame(tick)}},{once:true})};b.readyState?go():b.addEventListener('loadedmetadata',go,{once:true})};
  const on=()=>{const r=sec.getBoundingClientRect();if(r.top<innerHeight*2)load(V[0]);if(r.top<innerHeight*.55&&r.bottom>innerHeight*.4)show(Math.min(3,Math.floor(prog(sec)*4)))};addEventListener('scroll',on,{passive:true});on()}
