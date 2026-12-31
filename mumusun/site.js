// 菜單：[名稱, 大杯, 中杯, 說明, 標記]，標記＝冰（只有冰的）、熱（只有熱的）、讚（店長推薦）、無（無咖啡因）；價錢 0＝沒有這個大小
const K=[['單品茶','',[['高地紅茶',30,25,'肯亞'],['黑金麥茶',35,30,'澳洲','無'],['碧螺春綠茶',35,30,'台灣'],['四季春烏龍茶',35,30,'台灣']]],
  ['奶精風味茶','換國產鮮乳加 20 元。',[['冰奶紅',60,45,''],['波霸金麥奶',60,45,'','無'],['混波普洱奶',60,45,''],['燕麥Q混波奶烏',60,45,''],['仙草普洱奶',60,45,'','讚']]],
  ['特調','',[['綠茶優酪',50,35,'碧螺春綠茶、發酵乳、可爾必思','冰'],['梅果冰茶',60,45,'高地紅茶、青梅汁、脆梅'],['弄碎仙草冬瓜露',50,35,'弄碎仙草凍、烏日冬瓜露','無'],['百綠混波椰',60,45,'碧螺春綠茶、百香果、波霸、小波、老椰果','冰讚'],['芭芭優優',85,70,'芭樂汁、發酵乳','冰讚無'],['白蔗檸檬烏龍',75,60,'白甘蔗、檸檬、四季春烏龍茶'],['極檸檬冰茶',45,30,'新鮮檸檬、高地紅茶']]],
  ['每日鮮果茶','',[['奇蹟綠茶',75,60,'奇異果、蒟蒻Q、可爾必思、碧螺春綠茶','冰讚'],['沁檸小芭芭',80,65,'芭樂汁、檸檬、碧螺春綠茶、蒟蒻Q','冰'],['藍莓小寶寶',0,80,'藍莓、蒟蒻Q、高地紅茶','冰'],['光合纖果漾',75,60,'金桔、檸檬、百香果、芭樂、蘋果、蒟蒻Q','冰無'],['富士蘋果冰茶',90,75,'鮮榨蘋果汁、蒟蒻Q、高地紅茶，國定假日才有','冰']]],
  ['季節鮮果茶','',[['史卓貝莉冰茶',90,0,'草莓、蒟蒻Q、高地紅茶，1 到 5 月','冰'],['芒果冰茶',90,0,'台灣芒果、高地紅茶，6 月前後','冰'],['柚之華',80,0,'文旦柚果肉、高地紅茶，中秋前後','冰'],['金橙冰茶',75,0,'柳丁、高地紅茶，12 月前後','冰'],['紅柚冰茶',75,0,'葡萄柚、高地紅茶，11 月前後','冰']]],
  ['冬天才有','',[['薑汁仙草冬瓜露',60,0,'老薑、仙草、冬瓜','無'],['雪融燕麥美祿',0,65,'棉花糖、燕麥'],['奶油玉米濃湯',70,-1,'附奶油餐包','熱無']]]];
const ALL=K.flatMap(k=>k[2]),by=n=>ALL.find(m=>m[0]==n),yuan=m=>m[1]&&m[2]?`大 ${m[1]}／中 ${m[2]} 元`:`大杯 ${m[1]} 元`;
// 首屏四款：影片疊在一起，選哪一款就從上面倒下來蓋過前一款，同時從頭開始做
const F=[['xian',['仙草','普洱奶'],'普洱茶倒進奶裡，底下是切塊的仙草凍。','店長推薦'],['bai',['百綠','混波椰'],'碧螺春綠茶加百香果，還有波霸、小波和椰果。','店長推薦'],['qi',['奇蹟','綠茶'],'新鮮奇異果配碧螺春綠茶，加蒟蒻Q和可爾必思。','店長推薦'],['shi',['史卓貝莉','冰茶'],'草莓、蒟蒻Q和高地紅茶，1 到 5 月才有。','當季']].map(f=>[...f,by(f[1].join(''))]);
const box=$('.films'),V=F.map(m=>{const v=clip('m/'+m[0]);box.append(v);return v}),h=$('#name');let cur=-1,tm=0;
const end=v=>{const f=()=>v.currentTime=1e3;v.readyState?f():v.addEventListener('loadedmetadata',f,{once:true})};
const word=w=>{h.classList.remove('sw');let k=0;h.innerHTML=w.map(a=>`<span class="w">${[...a].map(c=>`<i style="--k:${k++}">${c}</i>`).join('')}</span>`).join('');h.offsetWidth;h.classList.add('sw')};
$('.pick').innerHTML=F.map(f=>`<button aria-pressed="false">${f[1].map(w=>`<span class="c">${w}</span>`).join('')}</button>`).join('');
$('#four').innerHTML=F.map(f=>`<li data-f="${f[0]}"><button aria-label="${f[1].join('')}，看它怎麼做"><span class="tg">${f[3]}</span><span class="n">${f[1].join('')}</span><span class="p">${yuan(f[4])}</span><span class="pic"><img src="m/${f[0]}-p.webp" alt="" loading="lazy" width="736" height="1000"></span></button></li>`).join('');
function go(i){i=(i+4)%4;const v=V[i],m=F[i];if(i!=cur){const o=V[cur];clearTimeout(tm);V.forEach(e=>e.classList.remove('on','was','in'));o?.classList.add('was');v.classList.add('on');if(o&&!RM)v.classList.add('in');tm=setTimeout(()=>{o?.classList.remove('was');o?.pause()},1000);const first=cur<0;cur=i;
    document.body.dataset.f=m[0];if(!first)word(m[1]);$('#desc').innerHTML=m[2].replace(/[^，。]+[，。]/g,'<span class="c">$&</span>');$('#price').textContent=yuan(m[4]);$$('.pick button').forEach((b,k)=>b.setAttribute('aria-pressed',k==i))}
  load(v);if(RM)return end(v);v.currentTime=0;play(v)}
$('.pick').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go($$('.pick button').indexOf(b))});box.addEventListener('click',()=>go(cur));
addEventListener('keydown',e=>{if(scrollY<innerHeight*.6&&!$('#dl').open&&(e.key=='ArrowRight'||e.key=='ArrowLeft'))go(cur+(e.key=='ArrowRight'?1:-1))});
let sx=null;$('.hero').addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});$('.hero').addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>60)go(cur+(d<0?1:-1))});
go(0);V.forEach(v=>v.addEventListener('ended',()=>V.forEach(load),{once:true})); // 播完一支才載其他款，網路慢時不會搶頻寬讓第一支卡住
// 四格：滑過去就在格子裡做一次；點一下回到最上面看
$$('#four button').forEach((b,i)=>{let v;const pic=$('.pic',b);b.addEventListener('pointerenter',e=>{if(e.pointerType!='mouse'||RM)return;if(!v){v=Object.assign(document.createElement('video'),{muted:true,playsInline:true,src:`m/${F[i][0]}-s.mp4`});pic.append(v);v.addEventListener('playing',()=>v.classList.add('on'))}v.currentTime=0;play(v)});
  b.addEventListener('click',()=>{window.lenis?lenis.scrollTo(0):scrollTo({top:0,behavior:RM?'auto':'smooth'});setTimeout(()=>go(i),RM?0:350)})});
// 完整菜單
const TG={讚:'店長推薦',冰:'只有冰的',熱:'只有熱的',無:'無咖啡因'},tags=m=>[...'讚冰熱無'].filter(t=>(m[4]||'').includes(t)).map(t=>`<em class="g${'讚冰熱無'.indexOf(t)}">${TG[t]}</em>`).join('');
$('#cols').innerHTML=K.map(k=>`<section><h3>${k[0]}</h3>${k[1]?`<p class="nt">${k[1]}</p>`:''}<ul>${k[2].map(m=>`<li><button data-n="${m[0]}"><span class="a">${m[0]}${tags(m)}</span><span class="b">${m[2]<0?m[1]:[m[1]&&`<small>大</small>${m[1]}`,m[2]&&`<small>中</small>${m[2]}`].filter(Boolean).join(' ')}</span>${m[3]?`<span class="s">${m[3]}</span>`:''}</button></li>`).join('')}</ul></section>`).join('');
// 選大小、甜度、冰塊 → 放進外帶清單；同樣的一杯就加數量
const dl=$('#dl'),bag=new Map();let it;
const ask=m=>{it=m;$('#dn').textContent=m[0];$('#dd').textContent=m[3]||'';const g=(t,n,l,on=0)=>`<fieldset><legend>${t}</legend>${chips(n,l,'radio',on)}</fieldset>`,soup=m[2]<0,milk=K[1][2].includes(m);
  $('#do').innerHTML=soup?'':g('大小','z',[m[1]&&`大杯 ${m[1]} 元`,m[2]&&`中杯 ${m[2]} 元`].filter(Boolean))+g('甜度','s',['少糖','半糖','微糖','不加糖'],1)+g('冰塊','c',['少冰','微冰','去冰',...((m[4]||'').includes('冰')?[]:['溫'])])+(milk?g('奶','k',['奶精','換鮮乳 +20']):'');cost();dl.showModal()};
const cost=()=>{const z=picked('z')[0];const p=(z?+z.match(/\d+/)[0]:it[1])+(picked('k')[0]?.includes('+')?20:0);$('#dok').textContent=`放進清單 ${p} 元`;return p};
$('#do').addEventListener('change',cost);dl.addEventListener('click',e=>{if(e.target==dl)dl.close('no')});
dl.addEventListener('close',()=>{if(dl.returnValue!='ok')return;const z=picked('z')[0],k=[it[0],z?.slice(0,2),picked('s')[0],picked('c')[0],picked('k')[0]?.includes('+')?'換鮮乳':''].filter(Boolean).join(' '),o=bag.get(k);bag.set(k,{p:cost(),n:(o?.n||0)+1});dl.returnValue='';show()});
$('#cols').addEventListener('click',e=>{const b=e.target.closest('button');if(b)ask(by(b.dataset.n))});$('#add').addEventListener('click',()=>ask(F[cur][4]));
let txt='';const show=()=>{const L=[...bag],n=L.reduce((a,[,o])=>a+o.n,0),s=L.reduce((a,[,o])=>a+o.n*o.p,0);$('#bag').hidden=!n;$('#ok').textContent='';$('#bs').textContent=`${n} 杯，共 ${s} 元`;$('#bl').innerHTML=L.map(([k,o])=>`<li>${k} ×${o.n}</li>`).join('');txt=`您好，想訂飲料：\n${L.map(([k,o])=>`${k} ×${o.n}`).join('\n')}\n共 ${s} 元\n大概幾點去拿：`;document.body.style.setProperty('--b',n?$('#bag').offsetHeight+16+'px':'0px')};
$('#clr').addEventListener('click',()=>{bag.clear();show()});
$('#copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(txt);$('#ok').textContent='已複製，貼到訊息裡就可以傳。'}catch{$('#ok').textContent='沒有複製成功，請直接打電話照清單唸。'}});
