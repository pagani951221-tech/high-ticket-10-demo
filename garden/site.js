const rnd=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9E3779B9|0)>>>0)/4294967296;
// 砂庭：畫過的紋路留在畫布上，不用每格重畫，所以手機也順
const cv=$('#sand'),X=cv.getContext('2d');let w,h,d,grain,rocks,job=0;
const G='#DDD9CE';
function mkGrain(){grain=document.createElement('canvas');grain.width=grain.height=256;const g=grain.getContext('2d'),im=g.createImageData(256,256),r=rnd(5);for(let i=0;i<im.data.length;i+=4){const v=r()*46-26;im.data[i]=221+v;im.data[i+1]=217+v;im.data[i+2]=206+v;im.data[i+3]=255}g.putImageData(im,0,0)}
let pat;const TN=7;let gap=9;
// 一段耙痕：先把那一帶的砂鋪平，再壓出七條溝，每條有亮面和暗面
function rake(a,b,off=0){const an=Math.atan2(b.y-a.y,b.x-a.x),nx=-Math.sin(an),ny=Math.cos(an);X.lineCap='butt';
 const ln=(o,c,l)=>{X.strokeStyle=c;X.lineWidth=l;X.beginPath();X.moveTo(a.x+(a.nx??nx)*o,a.y+(a.ny??ny)*o);X.lineTo(b.x+nx*o,b.y+ny*o);X.stroke()};
 ln(0,pat,gap*(TN+.2));X.lineCap='round';for(let i=0;i<TN;i++){const o=(i-(TN-1)/2)*gap;ln(o,'rgba(92,86,70,.34)',gap*.34);ln(o+gap*.3*(nx*.6+ny*.8>0?1:-1),'rgba(255,253,246,.85)',gap*.3)}b.nx=nx;b.ny=ny}
const ring=(R,r0,n)=>{for(let i=0;i<n;i++){const k=r0+i*gap;for(const[o,c,l]of[[0,'rgba(92,86,70,.34)',gap*.34],[gap*.3,'rgba(255,253,246,.85)',gap*.3]]){X.strokeStyle=c;X.lineWidth=l;X.beginPath();X.ellipse(R.x-o*.6,R.y-o*.8,R.a+k,R.b+k,R.t,0,7);X.stroke()}}};
// 石頭只畫一次存成小圖，之後直接貼
function rock(x,R){const s=R.a*3.4;if(!R.img){const c=document.createElement('canvas');c.width=c.height=s*d;const g=c.getContext('2d');g.scale(d,d);g.translate(s/2-R.x,s/2-R.y);drawRock(g,R);R.img=c}x.drawImage(R.img,R.x-s/2,R.y-s/2,s,s)}
function drawRock(x,R){const r=rnd(R.s),n=11,P=Array.from({length:n},(_,i)=>{const a=i/n*6.283,k=.86+r()*.2;return[Math.cos(a)*R.a*k,Math.sin(a)*R.b*k]});x.save();x.translate(R.x,R.y);x.rotate(R.t);
 const path=(k=1,ox=0,oy=0)=>{x.beginPath();P.forEach((p,i)=>{const q=P[(i+1)%n],m=[(p[0]+q[0])/2*k+ox,(p[1]+q[1])/2*k+oy];if(!i){const o=P[n-1];x.moveTo((o[0]+p[0])/2*k+ox,(o[1]+p[1])/2*k+oy)}x.quadraticCurveTo(p[0]*k+ox,p[1]*k+oy,...m)});x.closePath()};
 x.save();x.shadowColor='rgba(40,38,28,.5)';x.shadowBlur=R.a*.3*d;x.shadowOffsetX=R.a*.22*d;x.shadowOffsetY=R.a*.3*d;x.fillStyle='#6E7268';path();x.fill();x.restore();path();x.save();x.clip();
 const g=x.createRadialGradient(-R.a*.4,-R.b*.5,R.a*.1,0,0,R.a*1.25);g.addColorStop(0,'#A9ABA0');g.addColorStop(.5,'#777B71');g.addColorStop(1,'#42463E');x.fillStyle=g;x.fillRect(-R.a*1.3,-R.b*1.3,R.a*2.6,R.b*2.6);
 for(let i=0;i<R.a*5;i++){const a=r()*6.28,q=Math.sqrt(r());x.fillStyle=r()<.5?'rgba(255,255,250,.12)':'rgba(20,24,16,.16)';x.beginPath();x.arc(Math.cos(a)*q*R.a,Math.sin(a)*q*R.b,.6+r()*2.4,0,7);x.fill()}
 x.strokeStyle='rgba(30,33,26,.4)';x.lineWidth=1.4;for(let i=0;i<3;i++){x.beginPath();x.moveTo((r()-.5)*R.a*1.6,-R.b);x.bezierCurveTo((r()-.5)*R.a,-R.b*.3,(r()-.5)*R.a,R.b*.3,(r()-.5)*R.a*1.6,R.b);x.stroke()}
 // 青苔長在背光的那一側
 for(let i=0;i<R.a*R.m;i++){const a=.3+r()*2.4,q=.62+r()*.42;x.fillStyle=['#5C7A34','#6F8E3E','#48632A','#86A24C'][r()*4|0];x.beginPath();x.arc(Math.cos(a)*q*R.a,Math.sin(a)*q*R.b,1.5+r()*R.a*.055,0,7);x.fill()}x.restore();x.restore()}
function scene(anim){const my=++job;X.setTransform(d,0,0,d,0,0);pat=X.createPattern(grain,'repeat');X.fillStyle=pat;X.fillRect(0,0,w,h);const step=gap*TN,rows=[];for(let y=step/2;y<h+step;y+=step)rows.push(y);
 const wave=(y,o,c,l)=>{X.strokeStyle=c;X.lineWidth=l;X.beginPath();for(let x=-20;x<=w+40;x+=20)X.lineTo(x,y+o+Math.sin(x*.0042+y*.002)*gap*2.2);X.stroke()};
 const row=y=>{X.lineCap='butt';wave(y,0,pat,gap*(TN+.2));for(let i=0;i<TN;i++){const o=(i-(TN-1)/2)*gap;wave(y,o,'rgba(92,86,70,.34)',gap*.34);wave(y,o+gap*.3,'rgba(255,253,246,.85)',gap*.3)}};
 const fin=()=>{rocks.forEach(R=>{X.save();X.beginPath();X.ellipse(R.x,R.y,R.a+gap*8.6,R.b+gap*8.6,R.t,0,7);X.fillStyle=pat;X.fill();X.restore();ring(R,gap,8)});rocks.forEach(R=>rock(X,R))};
 if(!anim){rows.forEach(row);fin();return}rocks.forEach(R=>rock(X,R));let i=0;(function go(){if(my!=job)return;row(rows[i]);rocks.forEach(R=>rock(X,R));if(++i<rows.length)setTimeout(go,55);else fin()})()}
new ResizeObserver(()=>{if(w==cv.clientWidth&&Math.abs(h-cv.clientHeight)<90)return;w=cv.clientWidth;h=cv.clientHeight;d=Math.min(devicePixelRatio||1,1.75);cv.width=w*d;cv.height=h*d;grain||mkGrain();const m=w<900,k=m?w*.0021:Math.min(w,h*1.5)*.00082;gap=m?6.5:Math.max(8,w*.0066);
 rocks=m?[{x:w*.36,y:h*.42,a:80*k,b:58*k,t:-.3,s:3,m:16},{x:w*.68,y:h*.53,a:38*k,b:30*k,t:.4,s:8,m:9},{x:w*.2,y:h*.6,a:24*k,b:20*k,t:0,s:12,m:14}]:[{x:w*.4,y:h*.44,a:150*k,b:104*k,t:-.28,s:3,m:14},{x:w*.6,y:h*.68,a:72*k,b:56*k,t:.4,s:8,m:9},{x:w*.2,y:h*.34,a:44*k,b:36*k,t:.2,s:12,m:14}];scene(!RM)}).observe(cv);
let pp=null;cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect(),q={x:e.clientX-r.left,y:e.clientY-r.top};if(e.pointerType=='mouse'&&!e.buttons){pp=null;return}if(pp&&Math.hypot(q.x-pp.x,q.y-pp.y)<8)return;if(pp){job++;rake(pp,q);rocks.forEach(R=>rock(X,R))}pp=q});
cv.addEventListener('pointerdown',e=>{pp=null;cv.setPointerCapture(e.pointerId)});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>pp=null);
$('#calm').addEventListener('click',()=>scene(!RM));

// 院子平面圖：一天的影子和「畫你家的院子」共用。單位公尺
const mix=(a,b,t)=>{const f=s=>s[0]=='#'?[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)):s.match(/\d+/g).map(Number),A=f(a),B=f(b);return`rgb(${A.map((v,i)=>v+(B[i]-v)*t|0)})`};
function tree(x,cx,cy,r,s,c){const q=rnd(s);for(let l=0;l<3;l++){x.fillStyle=c[l];for(let i=0;i<16;i++){const a=q()*6.28,k=Math.sqrt(q())*(1-l*.24);x.beginPath();x.arc(cx+Math.cos(a)*r*k*.72-l*r*.1,cy+Math.sin(a)*r*k*.72-l*r*.12,r*(.36-l*.07),0,7);x.fill()}}}
const GR=['#3F5A2B','#5B7A38','#82A04E'],RD=['#8E3B1F','#B5502A','#D67A42'],BM=['#4F7032','#74963F','#A3BC5C'];
function yard(x,ox,oy,k,W,D,it,sun,t=0){const has=n=>it.includes(n),L=sun.len*k,sx=Math.cos(sun.a)*L,sy=Math.sin(sun.a)*L,sh=(cx,cy,r,hh)=>{x.strokeStyle='rgba(28,34,20,.27)';x.lineCap='round';x.lineWidth=r*1.7;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+sx*hh,cy+sy*hh);x.stroke()};
 const P=(u,v)=>[ox+u*W*k,oy+v*D*k],u=k*Math.min(W,D,9)/7;x.save();x.beginPath();x.rect(ox,oy,W*k,D*k);x.fillStyle=mix('#D9D4C5','#E9D9B8',sun.warm);x.fill();x.clip();
 if(has('草皮')){x.fillStyle='#8CA05A';x.beginPath();x.ellipse(...P(.7,.72),W*k*.46,D*k*.42,0,0,7);x.fill()}
 if(has('青苔')){x.fillStyle='#6D8640';for(const[a,b,r]of[[.14,.24,1.5],[.26,.16,1.1],[.08,.46,1],[.86,.2,1.3]]){x.beginPath();x.ellipse(...P(a,b),r*u,r*u*.8,.3,0,7);x.fill()}}
 if(has('砂')){x.strokeStyle='rgba(120,112,90,.4)';x.lineWidth=1.3;for(let i=0;i<9;i++){x.beginPath();x.ellipse(...P(.26,.36),(1+i*.27)*u,(.78+i*.27)*u,-.2,0,7);x.stroke()}}
 if(has('水')){const[a,b]=P(.72,.36);x.fillStyle='#5F6A5C';x.beginPath();x.ellipse(a,b,1.55*u,1.1*u,.2,0,7);x.fill();x.fillStyle='#9CC1BE';x.beginPath();x.ellipse(a,b,1.32*u,.9*u,.2,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=1.5;for(let i=0;i<2;i++){const f=(t*.35+i*.5)%1;x.globalAlpha=1-f;x.beginPath();x.ellipse(a-.3*u,b,f*u,f*u*.65,.2,0,7);x.stroke()}x.globalAlpha=1}
 if(has('步道'))for(let i=0;i<9;i++){const[a,b]=P(.5+.17*Math.sin(i*.75),.97-i*.112);sh(a,b,.2*u,.05);x.fillStyle=i%2?'#8F9287':'#A2A499';x.beginPath();x.ellipse(a,b,.42*u,.3*u,i*.7,0,7);x.fill()}
 const T=[];if(has('楓樹'))T.push([.24,.7,1.5,21,RD,1]);if(has('松樹'))T.push([.86,.66,1.35,33,GR,1]);if(has('竹子'))for(let i=0;i<6;i++)T.push([.1+i*.075,.07,.55,40+i,BM,.9]);
 T.forEach(([a,b,r,,,H])=>sh(...P(a,b),r*u*.72,H));if(has('石頭'))[[.26,.36,.62],[.36,.45,.32]].forEach(([a,b,r])=>sh(...P(a,b),r*u*.6,.2));if(has('燈'))[[.58,.2],[.4,.86],[.93,.9]].forEach(([a,b])=>sh(...P(a,b),.09*u,.25));
 if(has('石頭'))[[.26,.36,.62,3],[.36,.45,.32,8]].forEach(([a,b,r,s])=>{const[m,n]=P(a,b);x.fillStyle='#5A5E54';x.beginPath();x.ellipse(m,n,r*u,r*u*.74,-.3,0,7);x.fill();x.fillStyle='#8C9085';x.beginPath();x.ellipse(m-r*u*.16,n-r*u*.16,r*u*.66,r*u*.44,-.3,0,7);x.fill()});
 T.forEach(([a,b,r,s,c])=>tree(x,...P(a,b),r*u,s,c));
 if(has('燈'))[[.58,.2],[.4,.86],[.93,.9]].forEach(([a,b])=>{const[m,n]=P(a,b);if(sun.dusk>0){const g=x.createRadialGradient(m,n,0,m,n,1.9*u);g.addColorStop(0,`rgba(255,214,120,${.85*sun.dusk})`);g.addColorStop(1,'rgba(255,214,120,0)');x.fillStyle=g;x.fillRect(m-2*u,n-2*u,4*u,4*u)}x.fillStyle='#2A2E25';x.beginPath();x.arc(m,n,.13*u,0,7);x.fill()});
 x.restore();x.strokeStyle='#20251D';x.lineWidth=Math.max(3,k*.09);x.strokeRect(ox,oy,W*k,D*k)}
const HR=[['早上看東邊','低低的光從側面進來，影子最長。喜歡早晨的植物放這一側。'],['中午看樹下','影子縮到最短。樹冠下面就是最涼、最適合坐的地方。'],['下午看西曬','台中夏天的西曬很強。這一側選耐曬的，或用樹幫房子擋。'],['傍晚看燈','天暗了，院子才換另一種樣子。燈不用多，照在要走的地方。']];
$('#hrs').innerHTML=HR.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');
const sunAt=q=>{const hr=lerp(6,18.6,q),e=Math.sin(clamp((hr-5.6)/13)*Math.PI);return{hr,a:lerp(Math.PI,0,clamp((hr-6)/12)),len:lerp(5.4,.7,e),warm:1-e,dusk:clamp((hr-16.8)/1.6)}};
const ALL=['砂','青苔','石頭','水','步道','楓樹','松樹','竹子','燈'];let sp=0;
stage($('#sun'),{max:1.5,draw(x,w,h,t){const q=RM?.25:prog($('.day'));sp=RM?q:sp+(q-sp)*.14;const s=sunAt(sp),m=w<900;x.fillStyle=mix(mix('#DDE3DA','#F0D9B4',s.warm),'#BCC3CB',s.dusk);x.fillRect(0,0,w,h);const W=m?7:13,D=m?8.4:8.2,k=m?w*.9/W:Math.min(w*.62/W,h*.84/D);yard(x,m?w*.05:w-W*k-w*.045,m?h*.23:h*.5-D*k/2+h*.03,k,W,D,ALL,s,t);if(s.dusk){x.fillStyle=`rgba(30,42,70,${.14*s.dusk})`;x.fillRect(0,0,w,h)}
 const M=Math.round(s.hr*60/5)*5;$('#clock').textContent=`${String(M/60|0).padStart(2,'0')}:${String(M%60).padStart(2,'0')}`;const i=clamp(Math.floor(q*4),0,3);$$('#hrs li').forEach((l,j)=>l.classList.toggle('on',i==j))}});

// 畫你家的院子
$('#c1').innerHTML=chips('i',['步道','石頭','青苔','水','楓樹','松樹','竹子','草皮','砂','燈'],'checkbox');['步道','石頭','楓樹','草皮'].forEach(v=>$(`[name=i][value=${v}]`).checked=true);$('#c2').innerHTML=chips('n',['空地','舊院子要改','露臺或屋頂','新房子還在蓋']);
let cw=9,cd=6;const pl=stage($('#plan'),{draw(x,w,h,t){const W=+$('#yw').value,D=+$('#yd').value;cw=RM?W:cw+(W-cw)*.14;cd=RM?D:cd+(D-cd)*.14;x.clearRect(0,0,w,h);const k=Math.min(w*.8/Math.max(cw,6),h*.72/Math.max(cd,6),90);yard(x,w/2-cw*k/2,h/2-cd*k/2+16,k,cw,cd,picked('i'),{a:2.6,len:1.4,warm:.35,dusk:0},t)}});
let write;const calc=()=>{const W=+$('#yw').value,D=+$('#yd').value;$('#vw').textContent=W;$('#vd').textContent=D;$('#pg').textContent=(W*D/3.3058).toFixed(1).replace('.0','');pl.redraw();write?.()};calc();
write=slip(()=>`您好，想問庭園造景。\n大小：約 ${$('#yw').value} × ${$('#yd').value} 公尺（${$('#pg').textContent} 坪）\n狀況：${picked('n')[0]}${picked('i').length?`\n想放：${picked('i').join('、')}`:''}\n請問什麼時候方便來看現場？謝謝！`);
$('#f').addEventListener('input',calc);
