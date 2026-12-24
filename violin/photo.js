// 照片版的提琴。換場：一把弓斜斜拉過去，拉過的地方就是下一張
function SWAP({box,a:A,b,W,H,copy,mv,el}){
  const th=18,k=Math.tan(th*Math.PI/180),w=W+k*H,a=w+70,l=el('leaf',box,`left:0;top:0;width:${w}px;height:${H}px;transform-origin:0 0`),c=copy(b,l),B=Math.hypot(H,k*H)*1.42,E='cubic-bezier(.55,.05,.25,1)';
  c.style.transformOrigin='0 0';
  // 外框斜著移、裡面反著移回來，照片看起來就是停在原地
  mv(l,{transform:`translateX(${-a}px) skewX(${-th}deg)`},{transform:`translateX(0px) skewX(${-th}deg)`},0,1,E);
  mv(c,{transform:`skewX(${th}deg) translateX(${a}px)`},{transform:`skewX(${th}deg) translateX(0px)`},0,1,E);
  const o=el('bow',box,`height:${B}px`);o.innerHTML='<u></u><i></i>';
  mv(o,{transform:`translateX(${w-a-12}px) rotate(${th}deg) translateY(${-B*.27}px)`},{transform:`translateX(${w+60}px) rotate(${th}deg) translateY(${-B*.02}px)`},0,1,E);
  return A}
SWAP.d=1250;

// 四條弦：按了會抖，也會有聲音（真人錄音，第一次按才下載）
{const ST=$$('.strs button');ST.forEach(b=>b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 23H100"/></svg>'));
  let ac,lib;const D={},dec=n=>D[n]??=(lib??=new Promise((k,j)=>document.head.append(Object.assign(document.createElement('script'),{src:'s/snd.js',onload:k,onerror:j})))).then(()=>ac.decodeAudioData(Uint8Array.from(atob(SND[n]),c=>c.charCodeAt()).buffer));let now=null;
  const sound=i=>{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume();dec(i+'f').then(buf=>{now?.g.gain.setTargetAtTime(0,ac.currentTime,.06);const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime;s.buffer=buf;g.gain.setValueAtTime(.9,t);g.gain.setTargetAtTime(0,t+1.1,.35);s.connect(g).connect(ac.destination);s.start(t);s.stop(t+3);now={g}}).catch(()=>{})};
  const shake=(b,i)=>{if(RM)return;const p=$('path',b),t0=performance.now();b.raf&&cancelAnimationFrame(b.raf);const f=n=>{const t=(n-t0)/1000,a=(15-i*2.4)*Math.exp(-t*2.1)*Math.sin(t*(58+i*16));p.setAttribute('d',`M0 23Q50 ${23+a*2} 100 23`);b.raf=t<2.4?requestAnimationFrame(f):(p.setAttribute('d','M0 23H100'),0)};b.raf=requestAnimationFrame(f)};
  ST.forEach((b,i)=>b.addEventListener('click',()=>{shake(b,i);sound(i)}))}

const SG=[['聲音變悶','弦用久了會失去亮度，也可能是音柱移位。'],['琴橋斜了','調音時弦會慢慢把琴橋往前拉。看到歪，先別硬扳。'],['邊邊裂開一條縫','膠脫開了。不要自己上瓶裝膠，修的人會很難拆。'],['弓毛一直掉','換弓毛是平常的保養，不拉的時候記得把弓放鬆。']];
$('#signs').innerHTML=SG.map(([a,b])=>`<li><button type="button" aria-pressed="false" data-v="${a}"><i></i><b>${a}</b><span>${b}</span></button></li>`).join('');

// 七個尺寸照比例畫，線條圖
const VN='<svg viewBox="-108 -222 216 582"><path class="bd" d="M0 0C46-4 84 22 84 70C84 96 70 108 80 128C62 134 53 150 53 168C53 188 64 204 88 212C96 226 104 246 104 276C104 328 62 356 0 356C-62 356-104 328-104 276C-104 246-96 226-88 212C-64 204-53 188-53 168C-53 150-62 134-80 128C-70 108-84 96-84 70C-84 22-46-4 0 0Z"/><path d="M-11-130H11L20 96H-20ZM-14 230H14L8 320H-8ZM-9-130L-6-196H6L9-130Z" fill="currentColor"/><circle cy="-206" r="13" fill="currentColor"/><path class="ln" stroke-linecap="round" style="stroke-width:11" d="M-24-148H24M-24-174H24"/><path class="ln f" stroke-linecap="round" style="stroke-width:6" d="M36 136C22 148 50 178 58 200C62 214 46 214 45 205M-36 136C-22 148-50 178-58 200C-62 214-46 214-45 205M-26 176H26"/></svg>';
const SZ=[[36,'1/16',.64],[40,'1/10',.7],[44,'1/8',.75],[49,'1/4',.81],[53,'1/2',.88],[57.5,'3/4',.94],[99,'4/4',1]];
$('#row').innerHTML=SZ.map(([,n,k])=>`<figure style="width:${15.5*k}%">${VN}<figcaption>${n}</figcaption></figure>`).join('');
let fr='',write;const size=()=>{const v=+$('#arm').value,i=SZ.findIndex(s=>v<=s[0]);fr=SZ[i][1];$('#cm').textContent=v;$('#fr').textContent=fr;$$('#row figure').forEach((s,j)=>s.classList.toggle('on',j==i));write?.()};
$('#c1').innerHTML=chips('q',['買琴','租琴','調整維修','換弦、換弓毛','估價']);$('#c2').innerHTML=chips('k',['小提琴','中提琴','大提琴']);size();
write=slip(()=>{const s=$$('#signs [aria-pressed=true]').map(b=>b.dataset.v),q=picked('q')[0];return`您好，想問${q}。\n琴種：${picked('k')[0]}`+(picked('k')[0]=='小提琴'&&/買|租/.test(q)?`，手臂量起來 ${$('#arm').value} 公分，大概是 ${fr}`:'')+(s.length?`\n狀況：${s.join('、')}`:'')+'\n請問什麼時候方便帶過去？謝謝！'});
$('#arm').addEventListener('input',size);$('#f').addEventListener('change',write);
$('#signs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!='true');$('[name=q][value=調整維修]').checked=true;write()}});
