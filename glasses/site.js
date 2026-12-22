// 視力表有兩份：底下那份是糊的，鏡片裡那份是清楚的，位置永遠對齊
const H=$('.hero'),S=$('#spec'),ins=$$('.in'),ch=$('#chart').innerHTML.replace(/h1/g,'p').replace('<p>','<p class="h">');
ins.forEach(n=>n.innerHTML=`<div class="chart">${ch.replace('<p class="h">','<div class="h">').replace('</p>','</div>')}</div>`);
let x=0,y=0,mx=0,my=0,free=true,w=0,h=0,rr=0,on=true,raf=0;
$('#fr').innerHTML=`<defs><pattern id="tt" width="90" height="70" patternUnits="userSpaceOnUse"><rect width="90" height="70" fill="#8F4413"/><path d="M6 12Q26-4 40 14T22 34 6 12M56 30Q80 22 84 44T60 58 56 30M10 50Q24 42 30 56T14 68 10 50" fill="#3B1A08"/><path d="M50 4Q66 0 72 14T54 18 50 4M36 42Q46 38 48 50T36 52 36 42" fill="#D08A45"/></pattern></defs><g fill="none" stroke="url(#tt)" stroke-width="17"><circle cx="-120" r="106"/><circle cx="120" r="106"/><path d="M-26-46Q0-66 26-46" stroke-width="15"/></g><path d="M-222-34L-246-42V-14L-226-10ZM222-34L246-42V-14L226-10Z" fill="#3B1A08"/><g fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"><path d="M-196-72A104 104 0 0 1-140-104M44-72A104 104 0 0 1 100-104"/></g>`;
const put=()=>{S.style.transform=`translate3d(${x}px,${y}px,0)`;ins.forEach((n,i)=>n.style.transform=`translate3d(${-x+rr*(i?-.2:2.2)}px,${-y+rr}px,0)`)};
const fit=()=>{w=H.clientWidth;h=H.clientHeight;rr=$('.lens').offsetWidth/2;ins.forEach(n=>{n.style.width=w+'px';n.style.height=h+'px'});if(!mx){mx=x=w/2;my=y=h*.44}put()};new ResizeObserver(fit).observe(H);
const tick=t=>{if(free){mx=w*(.5+(w<900?.12:.24)*Math.sin(t*.0006));my=h*(.45+.2*Math.sin(t*.00094))}x+=(mx-x)*.13;y+=(my-y)*.13;put();raf=on?requestAnimationFrame(tick):0};
if(!RM)new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on&&!raf)raf=requestAnimationFrame(tick)}).observe(H);
const mv=e=>{const r=H.getBoundingClientRect();free=false;mx=e.clientX-r.left;my=e.clientY-r.top-(e.pointerType=='touch'?rr*.9:0);if(RM){x=mx;y=my;put()}};H.addEventListener('pointermove',mv);H.addEventListener('pointerdown',mv);H.addEventListener('pointerleave',()=>setTimeout(()=>free=true,900));

// 眼睛：焦點離視網膜多遠，標題就糊多少
const EY=[['近視','焦點落在視網膜前面，遠的看不清楚。用中間薄、邊緣厚的凹透鏡，把焦點往後推。',-.36,-1],['遠視','焦點落在後面，近的特別吃力。用中間厚的凸透鏡，把焦點往前拉。',.34,1],['老花','眼睛裡的水晶體調不動了，看近的光收不攏。配的是平常看手機、看書的那個距離。',.42,1]];
$('#cap').innerHTML=EY.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');
stage($('#ray'),{max:1.75,draw(c,w,h,t){const m=w<900,p=RM?.3:prog($('.eye'))*3,i=Math.min(2,p|0),u=clamp(p-i),E=EY[i],fx=RM?1:ease(clamp((u-.34)/.36)),err=E[2]*(1-fx),R=m?w*.25:Math.min(w*.17,h*.29),X=m?w*.67:w*.73,Y=m?h*.33:h*.42;c.clearRect(0,0,w,h);
 const cor=X-R*1.02,ret=X+R*.97,F=ret+err*R*1.6,gx=X-R*2-(1-fx)*0,gy=lerp(-h*.7,0,fx),nr=i==2;
 // 光線
 c.lineWidth=m?2:3;c.strokeStyle='#C96A21';for(let k=-3;k<=3;k++){const a=k*R*.15,y0=nr?a*.25:a,yl=a*(1),yc=a*(1-fx*(E[3]*.1));c.beginPath();c.moveTo(nr?X-R*3.6:0,Y+y0);c.lineTo(gx,Y+(nr?lerp(y0,a,.7):yl));c.lineTo(cor,Y+yc);const s=(0-yc)/(F-cor);c.lineTo(ret,Y+yc+s*(ret-cor));c.stroke()}
 if(nr){c.fillStyle='#14191A';c.beginPath();c.roundRect(X-R*3.75,Y-R*.42,R*.16,R*.84,R*.05);c.fill()}
 // 眼球
 c.fillStyle='rgba(20,25,26,.05)';c.strokeStyle='#14191A';c.lineWidth=m?4:7;c.beginPath();c.arc(X,Y,R,Math.PI+.5,Math.PI-.5);c.fill();c.stroke();c.beginPath();c.moveTo(X+Math.cos(Math.PI+.5)*R,Y+Math.sin(Math.PI+.5)*R);c.quadraticCurveTo(X-R*1.28,Y,X+Math.cos(Math.PI-.5)*R,Y-Math.sin(Math.PI+.5)*R);c.stroke();
 c.fillStyle='rgba(143,68,19,.22)';c.beginPath();c.ellipse(X-R*.68,Y,R*.13,R*.36,0,0,7);c.fill();c.fillStyle='#8F4413';c.fillRect(X-R*.86,Y-R*.52,R*.07,R*.24);c.fillRect(X-R*.86,Y+R*.28,R*.07,R*.24);
 c.strokeStyle='#C2412D';c.lineWidth=m?6:10;c.beginPath();c.arc(X,Y,R*.95,-.75,.75);c.stroke();
 // 焦點和視網膜上的光斑
 const sp=Math.abs(err)*R*.5+R*.03;c.fillStyle='rgba(201,106,33,.35)';c.beginPath();c.ellipse(ret,Y,R*.05,sp,0,0,7);c.fill();if(F<w){c.fillStyle='#14191A';c.beginPath();c.arc(F,Y,R*.045,0,7);c.fill()}
 // 鏡片
 c.save();c.translate(gx,Y+gy);const L=R*.6;c.fillStyle='rgba(140,190,200,.45)';c.strokeStyle='#14191A';c.lineWidth=m?2:3;c.beginPath();const b=E[3]*R*.15,e=E[3]<0?R*.17:R*.04;c.moveTo(-e,-L);c.quadraticCurveTo(-e-b*1.6,0,-e,L);c.lineTo(e,L);c.quadraticCurveTo(e+b*1.6,0,e,-L);c.closePath();c.fill();c.stroke();c.restore();
 $$('#cap li').forEach((l,j)=>{l.classList.toggle('on',i==j);if(i==j)l.firstChild.style.setProperty('--bl',Math.abs(err)*(m?22:40)+'px')})}});

const SH={圓框:(L,H=L)=>[L,L*.96,`M${-L/2} 0A${L/2} ${L*.48} 0 1 1 ${L/2} 0A${L/2} ${L*.48} 0 1 1 ${-L/2} 0Z`],
 波士頓:L=>{const a=L/2,b=L*.43;return[L,0,`M${-a}${-b*.35}C${-a*.98}${-b*1.05} ${-a*.4}${-b*1.02} 0${-b}C${a*.4}${-b*1.02} ${a*.98}${-b*1.05} ${a}${-b*.35}C${a*1.02} ${b*.5} ${a*.5} ${b} 0 ${b}C${-a*.5} ${b} ${-a*1.02} ${b*.5} ${-a}${-b*.35}Z`]},
 方框:L=>{const a=L/2,b=L*.36,r=L*.12;return[L,0,`M${-a+r}${-b}H${a-r}Q${a}${-b} ${a}${-b+r}L${a*.94} ${b-r}Q${a*.92} ${b} ${a*.92-r} ${b}H${-a*.92+r}Q${-a*.92} ${b} ${-a*.94} ${b-r}L${-a}${-b+r}Q${-a}${-b} ${-a+r}${-b}Z`]},
 貓眼:L=>{const a=L/2,b=L*.36;return[L,0,`M${a*1.06}${-b*1.12}C${a*.4}${-b*.95} ${-a*.5}${-b*.95} ${-a*.94}${-b*.5}C${-a*1.02} ${b*.5} ${-a*.5} ${b} 0 ${b}C${a*.7} ${b} ${a*.96} ${b*.2} ${a*1.06}${-b*1.12}Z`]}};
const CO={玳瑁:['url(#tt)',7.5,''],黑色:['#14191A',7.5,''],透明:['#BFCBC9',7.5,''],金屬:['#A98C55',2.6,'']};
$('#c1').innerHTML=chips('s',Object.keys(SH));$('#c2').innerHTML=chips('m',Object.keys(CO));$('#c3').innerHTML=chips('n',['近視','老花','多焦點','太陽眼鏡','工作用']);
let write;const go=()=>{const A=+$('#a').value,B=+$('#b').value,C=+$('#c').value,k=4.4,L=A*k,g=B*k,c=(L+g)/2,[co,sw]=CO[picked('m')[0]],d=SH[picked('s')[0]](L)[2].replace(/([\d.])-/g,'$1 -'),T=2*A+B+6,s=sw*2;$('#k1').textContent=A;$('#k2').textContent=B;$('#k3').textContent=C;
 const e=L/2+c,tl=(C-100)*.9;const dim=(a,b,y,n)=>`<path d="M${a} ${y-7}V${y+7}M${a} ${y}H${b}M${b} ${y-7}V${y+7}" stroke="#14191A" stroke-width="2"/><text x="${(a+b)/2}" y="${y+30}" text-anchor="middle" font-size="21" font-weight="700" fill="#14191A">${n}</text>`;
 $('#big').setAttribute('viewBox',`${-e-52} -150 ${2*e+104} 300`);
 $('#big').innerHTML=`<path d="M${-e}-38l-30 ${-tl*.25-4}v14l30 10zM${e}-38l30 ${-tl*.25-4}v14l-30 10z" fill="${co}"/>${[-1,1].map(q=>`<g transform="translate(${q*c} -20) scale(${q} 1)"><path d="${d}" fill="#fff" fill-opacity=".75" stroke="${co}" stroke-width="${s}" stroke-linejoin="round"/><path d="M${-L*.26} ${-L*.2}L${-L*.08} ${-L*.3}" stroke="#C9D6D4" stroke-width="5" stroke-linecap="round"/></g>`).join('')}<path d="M${-g/2-2}-42Q0-62 ${g/2+2}-42" fill="none" stroke="${co}" stroke-width="${s*.9}"/>${dim(-c-L/2,-c+L/2,106,A)}${dim(-g/2,g/2,106,B)}`;
 write?.()};go();
write=slip(()=>{const T=2*$('#a').value+ +$('#b').value+6;return`您好，想配眼鏡（${picked('n')[0]}）。\n現在的尺寸：${$('#a').value}□${$('#b').value}-${$('#c').value}，總寬大約 ${T} 公釐\n想找：${picked('m')[0]}的${picked('s')[0]}\n請問什麼時候方便過去試戴？需要先預約嗎？`});$('#f').addEventListener('input',go);
