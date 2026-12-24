// 照片版的眼鏡。換場：畫面先糊掉，一副眼鏡滑過來，鏡片裡是清楚的下一張，再整個靠近
// 糊的那一張跟圖庫要小圖（幾 KB），不用讓手機自己算模糊
const soft=s=>$('img',s).currentSrc.replace(/([?&])(w|h)=(\d+)/g,(m,p,k,v)=>`${p}${k}=${Math.round(v/9)}`).replace(/&q=\d+/,'&q=50&blur=34'),HAZE={};
addEventListener('load',()=>setTimeout(()=>SC.forEach(s=>{const u=soft(s);(HAZE[u]=new Image).src=u}),500));
const FRAME=(()=>{const q=(x,f)=>`<circle cx="${x}" cy="0" r="105" fill="none" stroke="url(#tt)" stroke-width="17"/><circle cx="${x}" cy="0" r="105" fill="none" stroke="#D08A3E" stroke-width="13" stroke-dasharray="16 41 9 58 24 47" stroke-opacity=".55"/><path d="M${x-78} -72A106 106 0 0 1 ${x+40} -98" fill="none" stroke="#fff" stroke-width="4" stroke-opacity=".5" stroke-linecap="round"/>`;
  return`<svg viewBox="-270 -140 540 280"><defs><linearGradient id="tt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3C1C0B"/><stop offset=".55" stop-color="#7A3E16"/><stop offset="1" stop-color="#B06A28"/></linearGradient></defs><path d="M-34 -44Q0 -78 34 -44" fill="none" stroke="#4A2410" stroke-width="17"/><path d="M-228 -52L-262 -62L-262 -36L-234 -30ZM228 -52L262 -62L262 -36L234 -30Z" fill="#3C1C0B"/>${q(-125)}${q(125)}</svg>`})();
function SWAP({box,a,b,W,H,copy,mv,el}){
  const fog=s=>{const u=soft(s);if(!HAZE[u]?.complete)return null;const c=copy(s,box),m=new Image;m.src=u;m.alt='';m.style.cssText=$('img',s).style.cssText;$('picture',c).replaceWith(m);$('.ink',c)?.remove();return c};
  const f1=fog(a),f2=fog(b);if(f1)mv(f1,{opacity:0},{opacity:1},0,.16,'linear');if(f2)mv(f2,{opacity:0},{opacity:1},.13,.27,'linear');
  // 兩片鏡片：進來、停一下、以右邊那片的中心放大到蓋滿
  const r=Math.min(W*.2,H*.25),d=r*1.19,Y=H*.5,from=W*.5+d*2+r*2.2,S=Math.hypot(W,H)/2/r*1.06,e1='cubic-bezier(.16,.9,.3,1)',e2='cubic-bezier(.6,0,.3,1)',K=[0,.2,.52,.62,1],Q=(g)=>[g(from,0,1),g(from,0,1),g(0,0,1),g(0,0,1),g(-d,H/2-Y,S)].map((k,i)=>({...k,offset:K[i],easing:i==1?e1:i==3?e2:'linear'}));
  // x,y＝整副眼鏡移多少；s＝以右邊鏡片中心放大幾倍
  for(const z of[0,1]){const h=el('hole',box);copy(b,h);mv(h,Q((x,y,s)=>({clipPath:`circle(${(r*s).toFixed(1)}px at ${(W/2+d+x-(z?0:2*d*s)).toFixed(1)}px ${(Y+y).toFixed(1)}px)`})))}
  const u=r/100,g=el('gl',box,`left:${W/2-270*u}px;top:${Y-140*u}px;width:${540*u}px;height:${280*u}px;transform-origin:${(270+119)*u}px 50%`);g.innerHTML=FRAME;
  mv(g,Q((x,y,s)=>({transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(3)})`})));
  return a}
SWAP.d=1750;

// 近視、遠視、老花：光線在眼睛裡聚在哪裡。戴上以後換成有鏡片的那一組
{const R=74,cx=300,eye='<circle cx="300" cy="100" r="74" fill="none" stroke="#ECEFEE" stroke-width="3"/><path d="M234 66Q212 100 234 134" fill="none" stroke="#ECEFEE" stroke-width="3"/><path d="M364 63A74 74 0 0 1 364 137" fill="none" stroke="#E08A4C" stroke-width="8"/>',L=(p,c)=>`<path d="${p}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`,Y='#F2C14E',ray=f=>[-1,-.5,.5,1].map(k=>L(f(k),Y)).join('');
  const T=[['近視','焦點落在視網膜前面，遠的看不清楚。用中間薄、邊緣厚的凹透鏡，把焦點往後推。',0,k=>`M8 ${100+34*k}H238L330 100L372 ${100-15*k}`,k=>`M8 ${100+34*k}H112L238 ${100+44*k}L374 100`,'M98 44H126Q104 100 126 156H98Q120 100 98 44Z'],
    ['遠視','焦點落在後面，近的特別吃力。用中間厚的凸透鏡，把焦點往前拉。',1,k=>`M8 ${100+34*k}H238L371 ${100+9*k}`,k=>`M8 ${100+34*k}H112L238 ${100+25*k}L374 100`,'M112 44Q138 100 112 156Q86 100 112 44Z'],
    ['老花','眼睛裡的水晶體調不動了，看近的光收不攏。配的是平常看手機、看書的那個距離。',1,k=>`M8 100L238 ${100+42*k}L371 ${100+13*k}`,k=>`M8 100L112 ${100+24*k}L238 ${100+27*k}L374 100`,'M112 44Q138 100 112 156Q86 100 112 44Z']];
  $('#ey').innerHTML=T.map(([n,t,near,o,w,l])=>`<li><p class="see" role="img" aria-label="${near?'近':'遠'}的看不清楚，戴上眼鏡以後都清楚">${near?'<span>遠</span><span class="bad">近</span>':'<span class="bad">遠</span><span>近</span>'}</p><svg viewBox="0 18 384 164" aria-hidden="true"><g class="o">${ray(o)}</g><g class="w">${ray(w)}<path d="${l}" fill="#ECEFEE" fill-opacity=".34" stroke="#ECEFEE" stroke-width="2.500"/></g>${eye}</svg><b>${n}</b><p>${t}</p></li>`).join('');
  $('#on').addEventListener('click',e=>{const v=$('#eyes').classList.toggle('on');e.target.textContent=v?'拿下眼鏡':'戴上眼鏡';e.target.setAttribute('aria-pressed',v)})}

// 鏡框照公釐畫
$('#c1').innerHTML=chips('s',['圓框','波士頓','方框','貓眼']);$('#c2').innerHTML=chips('m',['玳瑁','黑色','透明','金屬']);$('#c3').innerHTML=chips('n',['近視','老花','多焦點','太陽眼鏡','工作用']);
const RIM={圓框:(a,h=a*.94)=>[h,`M0 ${-h/2}C${a*.28} ${-h/2} ${a/2} ${-h*.28} ${a/2} 0S${a*.28} ${h/2} 0 ${h/2} ${-a/2} ${h*.28} ${-a/2} 0 ${-a*.28} ${-h/2} 0 ${-h/2}Z`],
  波士頓:(a,h=a*.88)=>[h,`M${-a*.3} ${-h/2}H${a*.32}C${a*.47} ${-h/2} ${a/2} ${-h*.4} ${a/2} ${-h*.2}C${a/2} ${h*.24} ${a*.27} ${h/2} 0 ${h/2}S${-a/2} ${h*.24} ${-a/2} ${-h*.18}C${-a/2} ${-h*.42} ${-a*.45} ${-h/2} ${-a*.3} ${-h/2}Z`],
  方框:(a,h=a*.68)=>[h,`M${-a*.4} ${-h/2}H${a*.42}Q${a/2} ${-h/2} ${a/2} ${-h*.34}L${a*.47} ${h*.3}Q${a*.45} ${h/2} ${a*.32} ${h/2}H${-a*.3}Q${-a*.44} ${h/2} ${-a*.47} ${h*.28}L${-a/2} ${-h*.32}Q${-a/2} ${-h/2} ${-a*.4} ${-h/2}Z`],
  貓眼:(a,h=a*.72)=>[h,`M${-a*.36} ${-h*.36}Q${a*.06} ${-h*.44} ${a*.5} ${-h*.62}Q${a*.6} ${-h*.62} ${a*.56} ${-h*.4}C${a*.52} ${h*.16} ${a*.34} ${h/2} ${a*.02} ${h/2}S${-a/2} ${h*.24} ${-a/2} ${-h*.1}Q${-a/2} ${-h*.32} ${-a*.36} ${-h*.36}Z`]};
const MAT={玳瑁:['#6E3613',3.6,'#D08A3E'],黑色:['#191B1D',3.6,'#4A4F52'],透明:['#C9D6DA',3.6,'#fff'],金屬:['#B08A3C',1.5,'#F0D796']};
let write;const fit=()=>{const A=+$('#a').value,B=+$('#b').value,C=+$('#c').value,[h,p]=RIM[picked('s')[0]](A),[c,w,k]=MAT[picked('m')[0]],sun=picked('n')[0]=='太陽眼鏡',cy=40,x=(A+B)/2,T=2*A+B+6,hy=-h*.27,o=x+A/2+w*.4;
  const lens=m=>`<g transform="translate(${95+m*x} ${cy}) scale(${m} 1)"><path d="${p}" fill="${sun?'#3B2F26':'#fff'}" fill-opacity="${sun?.78:.55}" stroke="${c}" stroke-width="${w}"/><path d="${p}" fill="none" stroke="${k}" stroke-width="${w*.42}" stroke-dasharray="${picked('m')[0]=='玳瑁'?'5 11 3 17 8 13':'22 60'}" stroke-opacity=".7"/><path d="M${A/2+w*.3} ${hy-1.6}l5.500 .4v4.600l-5.500 -.6z" fill="${c}"/></g>`;
  const tx=(190-C)/2,ty=104,e=C*.74;
  $('#fr').innerHTML=`${lens(-1)}${lens(1)}<path d="M${95-B/2-.4} ${cy+hy*.55}Q95 ${cy+hy*.55-6} ${95+B/2+.4} ${cy+hy*.55}" fill="none" stroke="${c}" stroke-width="${Math.max(w,1.8)}"/>
   <path d="M${tx} ${ty}H${tx+e}Q${tx+C*.9} ${ty+.6} ${tx+C} ${ty+11}" fill="none" stroke="${c}" stroke-width="${Math.max(w*1.2,2.2)}" stroke-linecap="round" stroke-linejoin="round"/><path d="M${tx+2} ${ty-1}H${tx+e}" stroke="${k}" stroke-width=".7" stroke-opacity=".7"/>
   <path class="dm" d="M${95-x-A/2} ${cy+h/2+7}h${A}m0 -2v4m${-A} 0v-4M${95-B/2} ${cy+h/2+7}h${B}m0 -2v4m${-B} 0v-4M${tx} ${ty-8}H${tx+C}m0 -2v4M${tx} ${ty-10}v4"/>
   <text class="n" x="${95-x}" y="${cy+h/2+15}">${A}</text><text class="n" x="95" y="${cy+h/2+15}">${B}</text><text class="n" x="${tx+C*.5}" y="${ty-11}">${C}</text>`;
  $('#k1').textContent=A;$('#k2').textContent=B;$('#k3').textContent=C;write?.()};fit();
write=slip(()=>{const T=2*$('#a').value+ +$('#b').value+6;return`您好，想配眼鏡（${picked('n')[0]}）。\n現在的尺寸：${$('#a').value}□${$('#b').value}-${$('#c').value}，總寬大約 ${T} 公釐\n想找：${picked('m')[0]}的${picked('s')[0]}\n請問什麼時候方便過去試戴？需要先預約嗎？`});$('#f').addEventListener('input',fit);
