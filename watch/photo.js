// 照片版的鐘錶。換場：分針從十二點走一圈，走過的地方就是下一張；軸心對準照片裡手錶的中心
const spot=s=>{const m=$('img',s),W=m.offsetWidth,H=m.offsetHeight,up=matchMedia('(max-aspect-ratio:1/1)').matches,[u,v]=(up?m.dataset.m:m.dataset.u).split(',').map(Number),A=m.naturalWidth/m.naturalHeight||1.5,w=Math.max(W,H*A),h=w/A,P=getComputedStyle(m).objectPosition.split(' ').map(x=>parseFloat(x)/100);return[clamp(m.offsetLeft+(W-w)*P[0]+u*w,0,W),clamp(m.offsetTop+(H-h)*P[1]+v*h,0,H)]};
function SWAP({box,a,b,W,H,copy,mv,el}){
  const[x,y]=spot(a).map(Math.round),R=Math.ceil(Math.hypot(Math.max(x,W-x),Math.max(y,H-y))*1.06),I='cubic-bezier(.32,0,.67,0)',O='cubic-bezier(.33,1,.68,1)',K=(p,m,q)=>[{transform:`rotate(${p}deg)`,offset:0,easing:I},{transform:`rotate(${m}deg)`,offset:.5,easing:O},{transform:`rotate(${q}deg)`,offset:1}];
  // 左半、右半各一塊，裡面的半張圖繞著軸心轉出來；只動 transform，手機不用每一格重畫
  const half=(l,w,p,q)=>{const h=el('leaf',box,`left:${l}px;top:0;width:${w}px;height:100%`),r=el('leaf',h,`left:${x-l-2}px;top:${y-R}px;width:${R}px;height:${2*R}px;transform-origin:2px 50%`),c=copy(b,r,2-x,R-y);c.style.transformOrigin=`${x}px ${y}px`;mv(r,K(p,0,q));mv(c,K(-p,0,-q));return h};
  half(x,W-x,-180,0);mv(half(0,x,0,180),[{opacity:0,offset:0},{opacity:0,offset:.5},{opacity:1,offset:.5},{opacity:1,offset:1}]);
  mv(el('hand',box,`left:${x}px;top:${y-R}px;height:${R}px`),K(0,180,360));
  const c=el('cap',box,`left:${x}px;top:${y}px`);mv(c,[{transform:'scale(0)',offset:0},{transform:'scale(1)',offset:.12},{transform:'scale(1)',offset:.88},{transform:'scale(0)',offset:1}]);
  return a}
SWAP.d=1400;

// 現在的時間：首屏數字、軌道上的秒針、下面的錶面
const V={ck:$('#ck'),s:$('#s')},ang=(d,r)=>[Math.sin(d*Math.PI/180)*r,-Math.cos(d*Math.PI/180)*r].map(n=>n.toFixed(1));
V.ck.innerHTML='<circle r="204" fill="#F7F9FB" stroke="#141A26" stroke-width="7"/><path id="gap" fill="#24407A" opacity=".16"/>'+Array.from({length:60},(_,i)=>`<path d="M${ang(i*6,i%5?184:170)}L${ang(i*6,193)}" stroke="#141A26" stroke-width="${i%5?2:7}"/>`).join('')+[12,3,6,9].map(n=>{const[x,y]=ang(n*30,142);return`<text x="${x}" y="${+y+17}" text-anchor="middle" style="font:500 50px var(--nu)" fill="#141A26">${n}</text>`}).join('')+'<path id="hh" d="M-6 24L-4-98H4L6 24Z" fill="#141A26"/><path id="mh" d="M-5 28L-3-160H3L5 28Z" fill="#141A26"/><path id="r0" d="M-1.5 34V-176H1.5V34Z" fill="#C22F3A"/><path id="r1" d="M-4 34L-3-184H3L4 34Z" fill="#24407A"/><circle r="10" fill="#24407A"/>';
const q=id=>$('#'+id,V.ck);let off=0;
const tick=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0'),s=d.getSeconds(),ms=d.getMilliseconds();$('#now').innerHTML=`${p(d.getHours())}:${p(d.getMinutes())}<i>${p(s)}</i>`;$('#sec0').style.transform=`translateX(${s/60*100}%)`;
  q('hh').setAttribute('transform',`rotate(${d.getHours()%12*30+d.getMinutes()/2})`);q('mh').setAttribute('transform',`rotate(${d.getMinutes()*6+s/10})`);q('r0').setAttribute('transform',`rotate(${s*6})`);
  // 藍色秒針：過一天之後，你的錶比標準時間快或慢這麼多
  const v=off,a=s*6,b=a+v*6;q('r1').setAttribute('transform',`rotate(${b})`);const w=Math.min(359.9,Math.abs(v*6)),lo=v<0?b:a;q('gap').setAttribute('d',v?`M0 0L${ang(lo,164)}A164 164 0 ${w>180?1:0} 1 ${ang(lo+w,164)}Z`:'')};
tick();setInterval(tick,250);

$('#c1').innerHTML=chips('k',['機械錶','石英錶','掛鐘、座鐘','不確定']);$('#c2').innerHTML=chips('c',['停了不走','走走停停','鏡面起霧','龍頭鬆了','錶帶壞了','想保養'],'checkbox');
const fm=v=>{v=Math.abs(v);return v<60?v+' 秒':Math.floor(v/60)+' 分'+(v%60?' '+v%60+' 秒':'')};let write;const upd=()=>{const v=off=+V.s.value;$('#sec').textContent=Math.abs(v);$('#fs').textContent=v?(v<0?'每天慢':'每天快'):'很準';$('#wk').textContent=fm(v*7);$('#mo').textContent=fm(v*30);tick();write?.()};upd();
write=slip(()=>{const v=+V.s.value,c=picked('c');return`您好，想問修錶。\n種類：${picked('k')[0]}\n快慢：${v?`每天大概${v<0?'慢':'快'} ${Math.abs(v)} 秒`:'時間準'}${c.length?`\n狀況：${c.join('、')}`:''}\n請問可以帶過去看嗎？大概要放幾天？`});$('#f').addEventListener('input',upd);

// 牆上那些鐘也走現在的時間
const WG=$('.gal'),wt=()=>{const d=new Date(),m=d.getMinutes();WG.style.setProperty('--hr',d.getHours()%12*30+m/2+'deg');WG.style.setProperty('--mn',m*6+'deg');$$('.hd').forEach(e=>e.style.setProperty('--sc',d.getSeconds()*6+'deg'))};wt();setInterval(wt,1000);
