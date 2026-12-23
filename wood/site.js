const ST4=[['原木','樹皮裡面，一圈是一年。'],['剖成板','剖開以後疊起來，中間墊木條通風，放到乾。沒乾透就做，桌子會翹。'],['拼成桌面','裁直，挑顏色和紋路，排好順序再拼。'],['裝鐵腳','上油，鎖鐵腳。螺絲孔要留一點空隙，木頭漲縮才不會裂。']];
$('#cap').innerHTML=ST4.map(([a,b])=>`<li><h2><button type="button">${a}</button></h2><div><p>${b}</p></div></li>`).join('');

const seats=(l,d,n)=>{const e=d>=80?1:0,s=Math.floor(l/60);return{s,e,max:s*2+e*2}};
$('#c1').innerHTML=chips('a',['鐵腳','木腳','還沒決定']);$('#c2').innerHTML=chips('b',['餐廳','客廳','書房','辦公室、店面']);
let write;const go=()=>{const n=+$('#n').value,l=+$('#l').value,d=+$('#d').value,{max}=seats(l,d,n),kg=Math.round(l*d*4*.00065);$('#vn').textContent=n+' 位';$('#vl').textContent=l;$('#vd').textContent=d;$('#say').textContent=max>=n?`坐得下 ${n} 位，最多 ${max} 位。桌面大約 ${kg} 公斤。`:`這個長度最多坐 ${max} 位，再長一點比較剛好。`;write?.()};go();
write=slip(()=>`您好，想問原木桌。\n尺寸：長 ${$('#l').value} × 寬 ${$('#d').value} 公分，平常 ${$('#n').value} 個人坐\n放在：${picked('b')[0]}\n桌腳：${picked('a')[0]}\n請問什麼時候方便過去看木頭？謝謝！`);$('#f').addEventListener('input',go);
steps($('#make'),$('#saw'),$$('#cap li'),i=>'m/'+(i+1));
// 首屏：烙完店名停在最後一格；年輪的位置是照同一個鏡頭算出來的（m/rings.js）
{const V=clip('m/h'),c=$('#rings'),mob=!!SM,X0=mob?.36:0,XW=mob?.64:1,AR=1.6*XW;$('#mv').append(V);load(V);let cur=28,want=28,auto=RM?0:1,al=0,hold=0,B,no;
  const at=(p,b)=>[b.x+(p[0]-X0)/XW*b.W,b.y+p[1]*b.H];
  const draw=(x,w,h,t,dt)=>{if(dt&&!auto&&al==1&&cur==want)return;x.clearRect(0,0,w,h);if(!window.RINGS)return;B=cover(c,AR,mob?.25:1,.5);
    if(auto==2){want=Math.min(RINGS.length,want+dt*13);if(want>=RINGS.length)auto=3}else if(auto==3&&(hold+=dt)>.8){want+=(28-want)*(1-Math.exp(-dt*5));if(Math.abs(want-28)<.4){want=28;auto=0}}
    cur=auto?want:RM?want:cur+(want-cur)*(1-Math.exp(-dt*16));al+=((auto==1?0:1)-al)*(RM?1:1-Math.exp(-dt*5));if(Math.abs(want-cur)<.02)cur=want;if(al>.995)al=1;const i=clamp(Math.round(cur),1,RINGS.length)-1,O=RINGS[i],I=RINGS[i-1];if(no!=i)$('#yr').textContent=(no=i)+1;if(al<.01)return;
    const path=P=>{P.forEach((p,k)=>{const q=at(p,B);k?x.lineTo(...q):x.moveTo(...q)});x.closePath()};x.globalAlpha=al;
    x.fillStyle='rgba(255,196,120,.5)';x.beginPath();path(O);x.fill();x.fillStyle='rgba(226,98,20,.75)';x.beginPath();path(O);if(I)path(I);x.fill('evenodd');x.strokeStyle='#7A3208';x.lineWidth=2;x.beginPath();path(O);x.stroke();x.globalAlpha=1};
  const S=stage(c,{draw}),go=()=>{if(auto==1){auto=2;want=1}};RM?V.addEventListener('loadedmetadata',()=>V.currentTime=1e3):(play(V),V.addEventListener('ended',go),setTimeout(go,5e3));
  const pick=e=>{if(!window.RINGS||!B)return;const r=c.getBoundingClientRect(),px=((e.clientX-r.left-B.x)/B.W)*XW+X0,py=(e.clientY-r.top-B.y)/B.H,k=B.W/XW/B.H;let cx=0,cy=0;for(const p of RINGS[0]){cx+=p[0];cy+=p[1]}cx/=RINGS[0].length;cy/=RINGS[0].length;
    const a=Math.atan2(py-cy,(px-cx)*k),d=Math.hypot((px-cx)*k,py-cy);let n=0;for(;n<RINGS.length;n++){let b=9,R=0;for(const p of RINGS[n]){const u=(p[0]-cx)*k,v=p[1]-cy,z=Math.abs(Math.atan2(Math.sin(Math.atan2(v,u)-a),Math.cos(Math.atan2(v,u)-a)));if(z<b){b=z;R=Math.hypot(u,v)}}if(R>=d)break}
    if(n<RINGS.length+0){auto=0;want=n+1}S.redraw()};
  c.addEventListener('pointermove',pick);c.addEventListener('pointerdown',pick)}
// 量桌子：桌面和椅子是從正上方算好的圖。t＝畫面寬 330 公分（桌面 320×120），c＝62 公分
{const T=new Image(),C=new Image(),c=$('#plan');let l=180,d=85,ok=0,P=[],K='',age=0;
  const draw=(x,w,h,t,dt)=>{const L=+$('#l').value,D=+$('#d').value,n=+$('#n').value,q=[L,D,n,ok]+'';if(q!=K){K=q;age=0}else if(dt&&(age+=dt)>1.5)return;x.clearRect(0,0,w,h);if(!ok)return;const e=RM?1:1-Math.exp(-dt*11);l+=(L-l)*e;d+=(D-d)*e;
    const k=Math.min(w*.92/(l+150),h*.84/(d+150),w*.92/250),X=w/2-14*k,Y=h/2+8,{s,max}=seats(L,D,n),m=Math.min(n,max),sd=Math.min(m,s*2),up=Math.ceil(sd/2),dn=sd-up,Q=[];
    for(let i=0;i<up;i++)Q.push([(i-(up-1)/2)*Math.min(78,l/up),-(d/2+9),Math.PI]);for(let i=0;i<dn;i++)Q.push([(i-(dn-1)/2)*Math.min(78,l/dn),d/2+9,0]);if(m>sd)Q.push([-(l/2+9),0,Math.PI/2]);if(m>sd+1)Q.push([l/2+9,0,-Math.PI/2]);
    P=Q.map((q,i)=>{const o=P[i]||[q[0]*1.5,q[1]*1.7,q[2],0];const da=Math.atan2(Math.sin(q[2]-o[2]),Math.cos(q[2]-o[2]));return[o[0]+(q[0]-o[0])*e,o[1]+(q[1]-o[1])*e,o[2]+da*e,(o[3]??1)+(1-(o[3]??1))*e]});
    const sh=(b,y,a)=>{x.shadowColor=`rgba(58,36,18,${a})`;x.shadowBlur=b*k*(c.width/w);x.shadowOffsetX=y*.55*k*(c.width/w);x.shadowOffsetY=y*k*(c.width/w)},no=()=>x.shadowColor='transparent';
    for(const q of P){x.save();x.globalAlpha=q[3];x.translate(X+q[0]*k,Y+q[1]*k);x.rotate(q[2]);sh(10,7,.42);x.drawImage(C,-31*k,-31*k,62*k,62*k);x.restore()}no();
    // 桌面：從大板上裁一塊，最後 4 公分用原圖的邊，木紋才會收得自然
    const u=T.naturalWidth/330,x0=(T.naturalWidth-320*u)/2,y0=(T.naturalHeight-120*u)/2,z=4,lx=X-l/2*k,ty=Y-d/2*k;x.save();sh(26,13,.5);x.fillStyle='#5A2F16';x.fillRect(lx+1,ty+1,l*k-2,d*k-2);x.restore();no();
    const dr=(sx,sy,sw,sh_,dx,dy)=>x.drawImage(T,x0+sx*u,y0+sy*u,sw*u,sh_*u,lx+dx*k,ty+dy*k,sw*k+.6,sh_*k+.6);dr(0,0,l-z,d-z,0,0);dr(320-z,0,z,d-z,l-z,0);dr(0,120-z,l-z,z,0,d-z);dr(320-z,120-z,z,z,l-z,d-z);
    // 尺寸
    const f=w<700?26:36,line=(a,b,p,q)=>{x.beginPath();x.moveTo(a,b);x.lineTo(p,q);x.stroke()};x.strokeStyle=x.fillStyle='#2A1C12';x.lineWidth=2;x.font=`400 ${f}px "Wood Hand","Noto Sans TC",sans-serif`;x.textAlign='center';x.textBaseline='middle';
    const yy=ty-52*k-4,xx=lx+l*k+52*k+4;line(lx,yy,lx+l*k,yy);line(lx,yy-7,lx,yy+7);line(lx+l*k,yy-7,lx+l*k,yy+7);x.fillText(Math.round(l),X,yy-f*.75);line(xx,ty,xx,ty+d*k);line(xx-7,ty,xx+7,ty);line(xx-7,ty+d*k,xx+7,ty+d*k);x.save();x.translate(xx+f*.7,Y);x.rotate(Math.PI/2);x.fillText(Math.round(d),0,0);x.restore()};
  const S=stage(c,{draw,max:2});$('#f').addEventListener('input',()=>S.redraw());near(c,()=>{T.src='m/t.webp';C.src='m/c.webp';Promise.all([T.decode(),C.decode(),document.fonts.load('40px "Wood Hand"','0123456789').catch(()=>{})]).then(()=>{ok=1;c.classList.add('ready');S.redraw()})})}
