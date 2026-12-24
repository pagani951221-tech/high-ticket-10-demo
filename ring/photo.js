// 照片版的婚戒。換場：從這一張的戒圈裡看到下一張，再穿過去
// 戒指在畫面上的位置：照片是滿版裁切的，要照現在的寬高換算（data-u 橫式、data-m 直式：中心 x、y，內圈半徑）
const spot=s=>{const m=$('img',s),W=m.offsetWidth,H=m.offsetHeight,up=matchMedia('(max-aspect-ratio:1/1)').matches,[u,v,r]=(up?m.dataset.m:m.dataset.u).split(',').map(Number),A=m.naturalWidth/m.naturalHeight||1.5,w=Math.max(W,H*A),h=w/A;return[m.offsetLeft+(W-w)/2+u*w,m.offsetTop+(H-h)/2+v*h,Math.max(26,r*w)]};
function SWAP({box,a,b,W,H,copy,mv,el}){
  const[x,y,r]=spot(a),R=Math.hypot(Math.max(x,W-x),Math.max(y,H-y))+20,S=R/r,z=copy(a,box),h=el('hole',box),c=copy(b,h),o=`${x}px ${y}px`,t=.24,E='cubic-bezier(.62,.02,.3,1)';
  z.style.transformOrigin=c.style.transformOrigin=o;z.style.willChange='transform';
  mv(z,{transform:'scale(1)'},{transform:`scale(${S})`},t,1,E);
  mv(c,{transform:'scale(1.35)'},{transform:'scale(1)'},0,1,'cubic-bezier(.3,0,.2,1)');
  mv(h,[{clipPath:`circle(0px at ${o})`,offset:0,easing:'cubic-bezier(.3,0,.2,1)'},{clipPath:`circle(${r}px at ${o})`,offset:t,easing:E},{clipPath:`circle(${R}px at ${o})`,offset:1}]);
  // 金色的圈：照片裡沒有正面的戒圈時才畫
  const k=r/.87,g=el('rim',box,`left:${x-k}px;top:${y-k}px;width:${2*k}px;height:${2*k}px`);
  mv(g,[{transform:'scale(0)',offset:0,easing:'cubic-bezier(.3,0,.2,1)'},{transform:'scale(1)',offset:t,easing:E},{transform:`scale(${S})`,offset:1}]);
  return b}
SWAP.d=1350;

// 一條金屬線，照捲動的位置量、鋸、彎、焊、敲
{const MK=[['量','拿細紙條繞手指一圈，畫線做記號，攤平量長度。'],['鋸','照長度鋸下一段，兩頭銼平。沒有銼平，焊起來會有縫。'],['彎','放在戒指棒上，用木槌慢慢敲成一圈。'],['焊','放在木炭上加熱，焊藥化開，兩頭就接起來了。'],['敲','套回戒指棒，用鐵鎚一下一下敲出紋路，最後拋光。']];
  const cap=$('#cap'),L=600,X=140,sec=$('#make'),svg=$('svg',sec);cap.innerHTML=MK.map(([a,b])=>`<li><b>${a}</b><p>${b}</p></li>`).join('');const li=$$('li',cap);
  svg.insertAdjacentHTML('afterbegin','<radialGradient id="gl"><stop offset="0" stop-color="#FFF1C4"/><stop offset=".3" stop-color="#FF9A3C" stop-opacity=".9"/><stop offset="1" stop-color="#FF5A1F" stop-opacity="0"/></radialGradient>');
  $('#tick').innerHTML=Array.from({length:55},(_,i)=>`<path d="M${X+i*L/54} 372v${i%10?i%5?14:22:34}"/>`).join('');
  const sh=(p,a,b)=>ease(clamp((p-a)/(b-a)));
  const draw=p=>{const YB=innerWidth<innerHeight?625:560,len=lerp(L*.3,L+170,sh(p,0,.75)),saw=sh(p,1.05,1.75),bend=sh(p,2.05,2.95)*.955+sh(p,3,3.4)*.045,k=bend*2*Math.PI/L,z=lerp(1,innerWidth<innerHeight?3.1:2.35,sh(p,2.1,3)),N=90;
    // 曲率慢慢變大：直線就捲成圈，接縫在最上面
    const pt=s=>k<1e-5?[s,0]:[Math.sin(k*s)/k,-(1-Math.cos(k*s))/k],l=Math.min(len,L),q=(o=0,e=0)=>{let d='';for(let i=0;i<=N;i++){const s=-L/2+l*i/N,[x,y]=pt(s),t=k*s;d+=(i?'L':'M')+(x+Math.sin(t)*o).toFixed(2)+' '+(y-Math.cos(t)*o).toFixed(2)}return d};
    $('#ob').setAttribute('transform',`translate(${lerp(X+L/2,500,sh(p,2,3))} ${lerp(340,YB,sh(p,2.1,3))}) scale(${z})`);
    $('#wire').setAttribute('d',q());$('#shine').setAttribute('d',q(4));
    const off=$('#off');off.setAttribute('d',len>L?`M${L/2} 0H${len-L/2}`:'');off.setAttribute('transform',`translate(${saw*26} ${saw*saw*330}) rotate(${saw*24} ${L/2} 0)`);off.style.opacity=1-sh(p,1.5,1.8);
    const s=$('#saw');s.setAttribute('d',`M${X+L} ${250+Math.sin(p*90)*14}v170`);s.style.opacity=p>.95&&p<1.5?1:0;
    $('#tick').style.opacity=1-sh(p,1.7,2.1);const m=$('#mm');m.textContent=Math.round(Math.min(l,L)/L*54)+' 公釐';m.setAttribute('x',X+l/2);m.setAttribute('y',480);m.style.opacity=1-sh(p,1.7,2.1);
    const G=$('#glow');G.setAttribute('cx',500);G.setAttribute('cy',YB-2*L/(2*Math.PI)*z);G.style.opacity=sh(p,3,3.3)*(1-sh(p,3.75,4.05));
    const d=$('#dent');d.setAttribute('d',q(1));d.setAttribute('stroke-dasharray','0 15.5');d.style.opacity=sh(p,4,4.5)*.6;$('#shine').style.cssText=p>4.05?'stroke-dasharray:0 23;stroke-width:9;stroke-linecap:round':''};
  let raf=0;const tick=()=>{raf=0;const p=prog(sec)*5,i=Math.min(4,Math.floor(p+.02));li.forEach((e,k)=>e.classList.toggle('on',k==i));draw(p)};
  addEventListener('scroll',()=>{const r=sec.getBoundingClientRect();if(!raf&&r.top<innerHeight&&r.bottom>0)raf=requestAnimationFrame(tick)},{passive:true});tick()}

// 選樣子：正面、側面、戒臂剖面三個圖，照公釐畫
$('#c1').innerHTML=chips('m',['925 銀','黃 K 金','玫瑰金','白 K 金'],'radio',1);$('#c2').innerHTML=chips('s',['平面','外圓內平','雙面圓'],'radio',1);$('#c3').innerHTML=chips('f',['亮面','霧面','錘紋','拉絲'],'radio',2);$('#c4').innerHTML=chips('h',['自己來做','請你們做','先上課']);
const MT={'925 銀':['#F6F8F9','#C3CAD0','#8E979F'],'黃 K 金':['#FBE3A4','#D9A94F','#9A6E27'],'玫瑰金':['#F8D3C1','#D69A80','#9C5F48'],'白 K 金':['#F3F1EA','#C9C5B9','#928D80']},esc=s=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt()};`);
const plan=()=>{const w=+$('#wd').value,c=+$('#ci').value,[a,b,d]=MT[picked('m')[0]],s=picked('s')[0],f=picked('f')[0],t=$('#tx').value.trim(),K=13.5,r=c/Math.PI/2*K,o=r+1.9*K,X=190,Y=192,x=462,W=w*K,rx=s=='平面'?3:W*.32;
  // 錘紋：一塊一塊深淺不同的小面；拉絲：細線
  const pat=f=='錘紋'?`<radialGradient id="hm" cx=".62" cy=".66"><stop offset="0" stop-color="${a}" stop-opacity=".95"/><stop offset=".55" stop-color="${b}" stop-opacity=".5"/><stop offset=".92" stop-color="${d}" stop-opacity=".75"/><stop offset="1" stop-color="${d}" stop-opacity="0"/></radialGradient><pattern id="fp" width="46" height="44" patternUnits="userSpaceOnUse">${[[8,9,13],[31,5,12],[20,24,14],[42,24,12],[-4,24,12],[7,40,12],[31,42,13],[31,-2,13],[7,-4,12]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.86}" fill="url(#hm)"/>`).join('')}</pattern>`:f=='拉絲'?`<pattern id="fp" width="40" height="5" patternUnits="userSpaceOnUse"><path d="M0 1H40" stroke="${a}" stroke-width="1.2" opacity=".8"/><path d="M0 3.4H40" stroke="${d}" stroke-width="1" opacity=".55"/></pattern>`:'';
  const g=f=='霧面'?[b,b,b,b]:[d,a,b,d],band=q=>`<path d="M${x-W/2+rx} ${Y-o}H${x+W/2-rx}Q${x+W/2} ${Y-o} ${x+W/2} ${Y-o+Math.min(rx,14)}V${Y+o-Math.min(rx,14)}Q${x+W/2} ${Y+o} ${x+W/2-rx} ${Y+o}H${x-W/2+rx}Q${x-W/2} ${Y+o} ${x-W/2} ${Y+o-Math.min(rx,14)}V${Y-o+Math.min(rx,14)}Q${x-W/2} ${Y-o} ${x-W/2+rx} ${Y-o}Z" fill="${q}"/>`;
  const h=58,B=w*10.4+14,cx=634,cy=Y,sec=s=='平面'?`<rect x="${cx-B/2}" y="${cy-h/2}" width="${B}" height="${h}" rx="4" fill="url(#mg)"/>`:s=='外圓內平'?`<path d="M${cx-B/2} ${cy+h/2}Q${cx-B/2} ${cy-h*.62} ${cx} ${cy-h*.62}T${cx+B/2} ${cy+h/2}Z" fill="url(#mg)"/>`:`<ellipse cx="${cx}" cy="${cy}" rx="${B/2}" ry="${h*.62}" fill="url(#mg)"/>`;
  $('#dw').innerHTML=`<defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset=".32" stop-color="${g[1]}"/><stop offset=".62" stop-color="${g[2]}"/><stop offset="1" stop-color="${g[3]}"/></linearGradient><linearGradient id="bg"><stop offset="0" stop-color="${g[0]}"/><stop offset=".38" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[3]}"/></linearGradient>${pat}<path id="arc" d="M${X-r+14} ${Y}A${r-14} ${r-14} 0 0 0 ${X+r-14} ${Y}"/></defs>
  <path class="ln da" d="M${X} ${Y-o-14}V${Y+o+10}M${X-o-14} ${Y}H${cx+B/2+16}"/><circle cx="${X}" cy="${Y}" r="${(r+o)/2}" fill="none" stroke="url(#mg)" stroke-width="${o-r}"/>${pat?`<circle cx="${X}" cy="${Y}" r="${o-3}" fill="none" stroke="url(#fp)" stroke-width="6"/>`:''}
  ${band('url(#bg)')}${pat?band('url(#fp)'):''}${t?`<text class="en" text-anchor="middle"><textPath href="#arc" startOffset="50%">${esc(t)}</textPath></text>`:''}
  <path class="ln" d="M${X-r} ${Y+o+18}V${Y+o+42}M${X+r} ${Y+o+18}V${Y+o+42}M${X-r} ${Y+o+30}H${X+r}M${x-W/2} ${Y+o+18}V${Y+o+42}M${x+W/2} ${Y+o+18}V${Y+o+42}M${x-W/2} ${Y+o+30}H${x+W/2}"/><text x="${X}" y="${Y+o+76}" text-anchor="middle">內徑 ${(c/Math.PI).toFixed(1)}</text><text x="${x}" y="${Y+o+76}" text-anchor="middle">寬 ${w}</text>${sec}<text x="${cx}" y="${Y+o+76}" text-anchor="middle">剖面</text>`};
let write;const go2=()=>{const w=$('#wd').value,c=+$('#ci').value;$('#vw').textContent=w;$('#vc').textContent=c;$('#sz').textContent=`國際圍 ${c-40}，美圍約 ${Math.round((c-36.5)/2.55*2)/2}，內徑 ${(c/Math.PI).toFixed(1)} 公釐`;plan();write?.()};
write=slip(()=>`您好，想做戒指（${picked('h')[0]}）。\n樣子：${picked('m')[0]}、${picked('s')[0]}、${picked('f')[0]}，寬 ${$('#wd').value} 公釐\n手指一圈：${$('#ci').value} 公釐（國際圍約 ${$('#ci').value-40}）${$('#tx').value?`\n刻字：${$('#tx').value}`:''}\n請問什麼時候方便過去？需要多久可以拿？`);$('#f').addEventListener('input',go2);go2();
