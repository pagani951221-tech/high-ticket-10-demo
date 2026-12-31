// ── 首屏：視力表是糊的，鏡片移到哪裡，哪裡就清楚。鏡框是先算好的 25 個角度（−24°～24°），另有同角度的鏡片形狀
{const box=$('#top'),chart=$('#chart'),c=$('#lens'),n=25,F=[],M=[],SH=[],el=[...chart.querySelectorAll('[data-t]')],off=document.createElement('canvas'),o=off.getContext('2d'),{sin,cos,PI,abs,round,exp}=Math;
  const get=i=>Promise.all(['h','k'].map(k=>{const m=new Image();m.src=`m/${k}/${i}.webp`;return m.decode().then(()=>m)})).then(([f,m])=>{const s=document.createElement('canvas');s.width=140;s.height=70;const g=s.getContext('2d');g.drawImage(f,0,0,140,70);g.globalCompositeOperation='source-in';g.fillStyle='#050A3C';g.fillRect(0,0,140,70);/* 影子糊開一點 */const z=document.createElement('canvas');z.width=156;z.height=86;const q=z.getContext('2d');q.globalAlpha=.075;for(let a=0;a<25;a++)q.drawImage(s,8+(a%5-2)*1.7,8+((a/5|0)-2)*1.7);SH[i]=z;M[i]=m;F[i]=f});
  let px=.5,py=.45,tx=.5,ty=.45,vx=0,ang=0,held=0,T=[];
  // 清楚的字：照網頁上實際的位置和大小再寫一次
  const text=()=>{const b=box.getBoundingClientRect();T=el.map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{t:e.textContent,x:r.left-b.left,y:r.top-b.top,h:r.height,f:`${s.fontWeight} ${s.fontSize} "Ming Kai","Noto Sans TC",sans-serif`,l:s.letterSpacing}})};
  const draw=(x,w,h,t,dt)=>{if(!F[12])return;x.clearRect(0,0,w,h);
    if(!held&&!RM){tx=.5+(w<700?.10:.24)*sin(t*.55);ty=.44+.17*sin(t*.41+1.2)}const e=RM&&!held?1:1-exp(-dt*(held?9:2.6)),ox=px;px+=(tx-px)*e;py+=(ty-py)*e;if(dt)vx+=((px-ox)/dt-vx)*(1-exp(-dt*6));
    ang=clamp((px-.5)*26+vx*15,-24,24);let i=round((ang+24)/2);if(!F[i])i=F.reduce((b,_,j)=>abs(j-i)<abs(b-i)?j:b,12);
    const k=cos(ang*PI/180)/cos((i*2-24)*PI/180),W=(w<700?1.16:.70)*w,H=W/2,X=px*w,Y=py*h,l=X-W*k/2,u=Y-H/2,d=c.width/w;
    x.globalAlpha=.55;x.drawImage(SH[i],l+W*k*(.012-8/140),u+H*(.085-8/70),W*k*156/140,H*86/70);x.globalAlpha=1;
    // 鏡片裡：先鋪底色，寫上清楚的字（近視鏡片看出去會小一點），再剪成鏡片的形狀
    const pw=Math.ceil(W*k*d),ph=Math.ceil(H*d);if(off.width<pw||off.height<ph){off.width=pw+8;off.height=ph+8}o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='source-over';o.fillStyle='#2438D0';o.fillRect(0,0,off.width,off.height);
    o.setTransform(d*.955,0,0,d*.955,(X-l)*d*(1-.955)-l*d*.955-0,(Y-u)*d*(1-.955)-u*d*.955);o.fillStyle='#FFF07A';o.textBaseline='alphabetic';for(const q of T){o.font=q.f;o.letterSpacing=q.l=='normal'?'0px':q.l;const m=o.measureText(q.t),A=m.fontBoundingBoxAscent,D=m.fontBoundingBoxDescent;o.fillText(q.t,q.x,q.y+(q.h-A-D)/2+A)}
    o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='destination-in';o.drawImage(M[i],0,0,pw,ph);o.globalCompositeOperation='destination-out';o.fillRect(pw,0,off.width,off.height);o.fillRect(0,ph,off.width,off.height);
    x.drawImage(off,0,0,pw,ph,l,u,W*k,H);x.drawImage(F[i],l,u,W*k,H)};
  const S=stage(c,{draw,size:text});
  const to=e=>{const r=box.getBoundingClientRect();tx=clamp((e.clientX-r.left)/r.width,.08,.92);ty=clamp((e.clientY-r.top)/r.height,.12,.86);clearTimeout(held);held=setTimeout(()=>held=0,e.pointerType=='mouse'?9e3:3500);S.redraw()};
  box.addEventListener('pointermove',to);box.addEventListener('pointerdown',to);
  document.fonts.load('100px "Ming Kai"','銘人眼鏡').catch(()=>{}).then(()=>Promise.all([get(12),document.fonts.ready])).then(()=>{text();c.classList.add('ready');S.redraw();[11,13,10,14,9,15,8,16,7,17,6,18,5,19,4,20,3,21,2,22,1,23,0,24].reduce((p,i)=>p.then(()=>get(i)).catch(()=>{}),Promise.resolve())})}

// ── 鏡腳上的尺寸：正面＋側面兩張圖，照數字拉寬、拉長。原圖是 49□22-145
{const c=$('#big'),I={},ix=n=>$$(`[name=${n}]`).findIndex(e=>e.checked),img=k=>I[k]??=Object.assign(new Image(),{src:`m/f/${k}.webp`});let cur='',old='',fade=1,go_=false,v=[49,22,145];
  const base=[49,22,145],PF=1400/156,PS=1400/176; // 每公釐幾個像素
  const draw=(x,w,h,t,dt)=>{x.clearRect(0,0,w,h);if(!go_)return;const T=['a','b','c'].map(i=>+$('#'+i).value);v=v.map((q,i)=>RM?T[i]:q+(T[i]-q)*(1-Math.exp(-dt*12)||0));const k=ix('s')*4+ix('m')+'';if(k!=cur){old=cur;cur=k;fade=RM||!old?1:0;img('f'+k).decode?.().then(()=>S.redraw()).catch(()=>{});img('s'+k)}
    fade=Math.min(1,fade+dt*4.5);const port=w<760,mm=port?w*.90/160:Math.min(w*.90/338,h/92),ka=v[0]/49;
    const fx=port?w/2:w*.5-(338/2-72)*mm,fy=port?h*.29:h*.54,sx=port?w/2-80*mm:w*.5+(338/2-168)*mm,sy=port?h*.76:h*.54;
    const one=(key,a)=>{const f=img('f'+key),s=img('s'+key);if(!f.complete||!s.complete||!f.naturalWidth||!s.naturalWidth)return false;x.globalAlpha=a;
      // 正面：左右兩片照鏡片寬放大，中間那段照鼻橋寬拉開
      const H=700/PF*ka*mm,y=fy-H/2,cut=5.6,b=v[1]/2,L=78,e=(b+(L-11)*ka)*mm,q=(b-(11-cut)*ka)*mm,px=X=>700+X*PF;
      x.drawImage(f,px(-L),0,(L-cut)*PF,700,fx-e,y,e-q+.6,H);x.drawImage(f,px(cut),0,(L-cut)*PF,700,fx+q-.6,y,e-q+.6,H);x.drawImage(f,px(-cut),0,2*cut*PF,700,fx-q,y,2*q,H);
      // 側面：直的那一段照鏡腳長度拉長
      const p=X=>X/PS*mm,h0=237,m0=330,m1=950,add=(v[2]-145)*mm,HS=700/PS*mm,ys=sy-HS/2;x.drawImage(s,0,0,h0,700,sx+p(h0)-p(h0)*ka,sy-HS*ka/2,p(h0)*ka+.6,HS*ka);x.drawImage(s,h0,0,m0-h0,700,sx+p(h0),ys,p(m0-h0)+.6,HS);x.drawImage(s,m0,0,m1-m0,700,sx+p(m0),ys,p(m1-m0)+add+.6,HS);x.drawImage(s,m1,0,1400-m1,700,sx+p(m1)+add,ys,p(1400-m1),HS);x.globalAlpha=1;return true};
    if(fade<1&&old)one(old,1-fade);const ok=one(cur,fade<1&&old?fade:1);if(!ok)return;
    // 尺寸線
    const D=(x0,x1,y,n)=>{x.strokeStyle='#1A2CB4';x.lineWidth=2;x.beginPath();x.moveTo(x0,y);x.lineTo(x1,y);for(const q of[x0,x1]){x.moveTo(q,y-7);x.lineTo(q,y+7)}x.stroke();x.fillStyle='#1A2CB4';x.font=`900 ${port?22:28}px "Noto Sans TC",sans-serif`;x.textAlign='center';x.fillText(n,(x0+x1)/2,y-14)},b=v[1]/2*mm,a=v[0]*mm,top=fy-31*ka*mm;
    D(fx-b-a,fx-b,top,Math.round(v[0]));D(fx-b,fx+b,top,Math.round(v[1]));D(sx+30*mm,sx+(30+129)*mm+(v[2]-145)*mm,sy-(port?20:24)*mm,Math.round(v[2]))};
  const S=stage(c,{draw,max:2});$('#f').addEventListener('input',()=>S.redraw());near(c,()=>{go_=true;S.redraw();setTimeout(()=>{for(let i=0;i<16;i++)img('f'+i),img('s'+i)},900)})}
