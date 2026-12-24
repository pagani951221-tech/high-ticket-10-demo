// 照片版的水族。換場：水從下面漲上來，漲過的地方就是下一張
function SWAP({box,b,a,W,H,copy,mv,el}){
  const E='cubic-bezier(.45,.05,.35,1)',Y=v=>({transform:`translateY(${v}px)`});
  // 外框往上升，裡面的照片反方向走一樣多，所以照片不動、只有水面在動
  const w=el('hole',box,`overflow:hidden;inset:0 0 auto;height:${H+150}px`),p=copy(b,w);mv(w,Y(H+60),Y(-130),0,1,E);mv(p,Y(-H-60),Y(130),0,1,E);
  // 泡泡跟在水面下面
  for(let i=0;i<12;i++){const s=10+(i*37%5)*7,x=(i*.618%1)*W,t=.12+(i%6)*.07;mv(el('bub',box,`left:${x}px;top:0;width:${s}px;height:${s}px`),Y(H+40),Y(-H*.1-60),t,Math.min(1,t+.6),'cubic-bezier(.35,0,.6,1)')}
  // 水面貼在外框的上緣：兩層波浪往不同方向滑
  const g=el('hole',box);mv(g,Y(H+60),Y(-130),0,1,E);const f=el('srf',g);
  for(const d of[1,-1]){const i=document.createElement('i');f.append(i);mv(i,{transform:`translateX(${d>0?0:-120}px)`},{transform:`translateX(${d>0?220:-340+120}px)`},0,1,'linear')}
  return a}
SWAP.d=1500;

$('#c1').innerHTML=chips('a',['客廳','辦公桌','臥室','店裡','還沒決定']);$('#c2').innerHTML=chips('b',['第一次','養過一陣子','現在就有缸']);$('#c3').innerHTML=chips('c',['十分鐘','半小時','一小時以上']);
// 長方缸常見比例：深約長的 .55、高約長的 .6，最多 60 公分，裝九成滿
const lit=l=>Math.round(l*Math.min(60,l*.55)*Math.min(60,l*.6)/1000*.9);
let write;const len=()=>{const L=+$('#len').value,kg=lit(L),K=innerWidth<701?6.4:5.6,w=L*K,h=Math.min(60,L*.6)*K,x=600-w/2,sag=Math.min(46,kg*.12),y=452;
  // 桌面越重彎得越多
  const desk=`M90 ${y}Q600 ${y+sag*2} 1110 ${y}V${y+30}Q600 ${y+30+sag*2} 90 ${y+30}Z`,b=y+sag*.94,t=b-h,s=t+h*.1,wave=(o,a)=>{let d=`M${x-40+o} ${s}`;for(let i=0;i<Math.ceil((w+80)/60);i++)d+=`q15 ${-a} 30 0t30 0`;return d+`V${b}H${x-40+o}Z`};
  const plant=(q,n,c)=>Array.from({length:n},(_,i)=>{const X=x+w*q+(i-n/2)*w*.03,Z=h*(.34+.34*((i*7%5)/5));return`<path d="M${X} ${b-10}C${X-12} ${b-Z*.4} ${X+14} ${b-Z*.7} ${X+(i%2?8:-8)} ${b-Z}" stroke="${c}" stroke-width="${4+w*.006}" fill="none" stroke-linecap="round"/>`}).join('');
  $('#tk').innerHTML=`<defs><clipPath id="tc"><rect x="${x}" y="${t}" width="${w}" height="${h}" rx="4"/></clipPath><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FC4BE"/><stop offset="1" stop-color="#1F7F7E"/></linearGradient></defs>
  <path d="M170 ${y+26}L150 560H186L214 ${y+26}ZM1030 ${y+26}L1050 560H1014L986 ${y+26}Z" fill="#7B4A2B"/><path d="${desk}" fill="#A86B42"/>
  <g clip-path="url(#tc)"><g class="wt"><path d="${wave(0,7)}" fill="url(#wg)"/></g>${plant(.2,5,'#2F6B3A')}${plant(.8,4,'#4C8A3E')}<path d="M${x} ${b-h*.07}q${w*.25} ${-h*.05} ${w*.5} 0t${w*.5} 0V${b}H${x}Z" fill="#E7D3A6"/></g>
  <rect x="${x}" y="${t}" width="${w}" height="${h}" rx="4" fill="none" stroke="#0A3231" stroke-width="6"/><path d="M${x+w*.05} ${t+h*.2}V${t+h*.62}" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-opacity=".6"/>
  <text x="600" y="${t-24}">${L} 公分</text>`;
  $('#lcm').textContent=L;$('#lit').textContent=$('#kg').textContent=kg;write?.()};len();
write=slip(()=>`您好，想問魚缸。\n大小：大約 ${$('#len').value} 公分，放${picked('a')[0]=='還沒決定'?'哪裡還沒決定':'在'+picked('a')[0]}\n經驗：${picked('b')[0]}，每星期可以花${picked('c')[0]}照顧\n想請你們建議適合的缸和魚，謝謝！`);
$('#f').addEventListener('input',len);
