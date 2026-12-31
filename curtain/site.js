const TY=[['紗簾','白天看得到外面的光，看不清楚裡面的人。晚上開燈就相反。',.8],['百葉窗','轉葉片就能把光往上打，地板會有一條一條的影子。',.55],['風琴簾','中間是空心的一格一格，隔著一層空氣，西曬的窗戶常用。',.38],['遮光布簾','白天也能睡。軌道兩側記得包到牆，光才不會從旁邊漏。',.05]];
$('#cap').innerHTML=TY.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');
$('#c1').innerHTML=chips('k',['布簾','紗簾','百葉窗','調光簾','風琴簾','捲簾']);$('#c2').innerHTML=chips('c',['遮光','隔熱','隱私','好清理','好看']);
let write;const calc=()=>{const a=+$('#ww').value,b=+$('#wh').value;$('#vw').textContent=a;$('#vh').textContent=b;$('#cai').textContent=Math.ceil(a*b/918.09);write?.()};calc();
write=slip(()=>`您好，想問${picked('k')[0]}。\n窗戶：約 ${$('#ww').value} × ${$('#wh').value} 公分（${$('#cai').textContent} 才）\n最在意：${picked('c')[0]}\n請問方便約時間到府丈量嗎？謝謝！`);$('#f').addEventListener('input',calc);
steps($('#lit'),$('#roomc'),$$('#cap li'),i=>'m/'+(i+1));
// 首屏：一支影片前 2.5 秒拉開、後 2.5 秒拉上；按住拖的時候直接照手的位置找畫面
{const box=$('#mv'),h=$('#tl'),btn=$('#tg'),V=clip('m/h'),D=clip('m/h-d',{poster:'',className:'d'}),T=2.5,X0=SM?.22:0,XW=SM?.56:1,AR=1.6*XW;box.append(V,D);load(V);let A=V,open=false,goal=null,drag=null,raf=0,want=0;
  const u=()=>{const t=A.currentTime;return clamp((t<=T?t:2*T-t)/T)};
  const edge=()=>{const f=u()*(EDGE[0].length-1),i=Math.floor(f),k=f-i,B=cover(box,AR),W=box.clientWidth,at=q=>B.x+(lerp(EDGE[q][i],EDGE[q][Math.min(i+1,EDGE[q].length-1)],k)-X0)/XW*B.W;h.style.setProperty('--l',Math.max(0,at(0))+'px');h.style.setProperty('--r',Math.max(0,W-at(1))+'px')};
  const label=()=>{btn.textContent=open?'拉上':'拉開'};
  const tick=()=>{edge();if(goal!=null&&V.currentTime>=goal-.02){V.pause();if(goal>=2*T-.03)V.currentTime=0;goal=null}raf=goal!=null||drag?requestAnimationFrame(tick):0};
  const run=()=>{raf||(raf=requestAnimationFrame(tick))};
  const go=o=>{open=o;label();const k=u();if(RM){V.currentTime=o?T-.02:0;setTimeout(edge,120);return}goal=o?T-.02:2*T-.02;const t=o?k*T:2*T-k*T;if(Math.abs(V.currentTime-t)>.03)V.currentTime=t;play(V);run()};
  btn.addEventListener('click',()=>go(!open));for(const x of[V,D])x.addEventListener('seeked',()=>{if(x==D){if(drag&&A!=D){A=D;D.classList.add('on')}}else if(!drag&&A==D){A=V;D.classList.remove('on')}edge();if(drag&&x==cur()&&Math.abs(x.currentTime-want)>.003)x.currentTime=want});const cur=()=>D.readyState>1?D:V;
  box.addEventListener('pointerdown',e=>{drag={x:e.clientX,u:u(),s:e.clientX<innerWidth/2?-1:1,m:0};V.pause();goal=null;if(e.pointerType=='mouse')box.setPointerCapture(e.pointerId);run()});
  box.addEventListener('pointermove',e=>{if(!drag)return;const d=(e.clientX-drag.x)*drag.s;drag.m=Math.max(drag.m,Math.abs(d));want=clamp(drag.u+d/(innerWidth*.42))*(T-.02);const x=cur();if(!x.seeking&&drag.m>5)x.currentTime=want});
  const up=()=>{if(!drag)return;const m=drag.m;drag=null;open=u()>.5;label();if(m<6)go(!open);else if(A==D)V.currentTime=D.currentTime};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',()=>{if(!drag)return;drag=null;open=u()>.5;label();if(A==D)V.currentTime=D.currentTime});
  new ResizeObserver(edge).observe(box);label();const st=()=>setTimeout(()=>go(true),RM?0:600);V.readyState?st():V.addEventListener('loadeddata',st,{once:true});V.addEventListener('ended',()=>load(D));setTimeout(()=>load(D),4000)}
