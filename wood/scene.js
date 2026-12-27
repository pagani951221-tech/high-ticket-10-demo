// 照片版共用：一幕一張滿版照片，往下捲或按按鈕換下一幕。怎麼換，由每一站自己的 SWAP 決定：
// 把要動的片子放進 box，回傳「底下先露出哪一幕」。往回捲就是同一段倒著放。只動 transform、opacity、clip-path，手機才順
const show=$('.show'),wall=$('.wall'),SC=$$('.scene',wall),SAY=$$('.say>*'),TB=$$('[data-go]'),LAST=SC.length-1,EZ='cubic-bezier(.7,0,.2,1)';
let cur=0,want=0,busy=false,hold=null,ht=0;
const el=(c,p,css='')=>{const e=document.createElement('div');e.className=c;e.style.cssText=css;p?.append(e);return e};
function prep(a,b,back){
  const W=wall.clientWidth,H=wall.clientHeight,A=[],D=SWAP.d||1000,box=el('fx');box.setAttribute('aria-hidden','true');
  const copy=(s,p,x=0,y=0)=>{const c=s.cloneNode(true);c.classList.add('on');c.style.cssText+=`;inset:auto;left:${x}px;top:${y}px;width:${W}px;height:${H}px`;p?.append(c);return c};
  // mv(東西, 開始, 結束, 從第幾成開始, 到第幾成結束)；也可以直接給整串 keyframes
  const mv=(e,f,to,t0=0,t1=1,ez=EZ)=>{let K=f;if(!Array.isArray(f)){K=[{...f,offset:0}];if(t0)K.push({...f,offset:t0});K.at(-1).easing=ez;K.push({...to,offset:t1});if(t1<1)K.push({...to,offset:1})}A.push(e.animate(K,{duration:D,fill:'both',direction:back?'reverse':'normal'}));return e};
  // 切成 n 條：x＝直條
  const cut=(s,n,x)=>Array.from({length:n},(_,i)=>{const z=(x?W:H)/n,l=el('leaf',box,x?`left:${i*z}px;top:0;width:${z+1}px;height:100%`:`top:${i*z}px;left:0;height:${z+1}px;width:100%`);copy(s,l,x?-i*z:0,x?0:-i*z);return l});
  return{box,A,under:SWAP({box,a,b,W,H,copy,mv,cut,el})}}
function swing(a,b,back){
  const{box,A,under}=prep(a,b,back);
  under.classList.add('on');wall.append(box);(under==b?a:b).classList.remove('on');
  return Promise.all(A.map(x=>x.finished)).then(()=>{(back?a:b).classList.add('on');box.remove()})}
const ready=s=>{const m=$('img',s);m.loading='eager';return Promise.race([m.decode().catch(()=>{}),new Promise(r=>setTimeout(r,900))])};
const ui=i=>{show.dataset.i=i;SAY.forEach((e,k)=>e.classList.toggle('on',k==i));TB.forEach(e=>e.setAttribute('aria-pressed',e.dataset.go==i))};
async function go(i){want=i;ui(i);if(busy)return;busy=true;
  while(cur!=want){const a=cur,b=want;await ready(SC[b]);cur=b;if(!RM)await swing(SC[Math.min(a,b)],SC[Math.max(a,b)],b<a);SC.forEach((s,k)=>s.classList.toggle('on',k==b))}
  busy=false}
const span=()=>show.offsetHeight-innerHeight*2,at=()=>Math.round(clamp((scrollY-show.offsetTop)/span())*LAST);
addEventListener('scroll',()=>{if(hold!=null){if(Math.abs(scrollY-hold)<3)hold=null;return}const i=at();if(i!=want)go(i)},{passive:true});
['wheel','touchstart'].forEach(e=>addEventListener(e,()=>{hold=null},{passive:true}));
// 按按鈕：直接換到那一幕，捲動位置跟著對齊，中間的不用一張一張經過
TB.forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.go;hold=show.offsetTop+span()*i/LAST;clearTimeout(ht);ht=setTimeout(()=>{hold=null},1800);window.lenis?lenis.scrollTo(hold,{duration:.8}):scrollTo({top:hold,behavior:RM?'instant':'smooth'});go(i)}));
// 這種圖層第一次畫會頓一下：載入後先用幾乎全透明畫一次換場中間的樣子，真的換場時就順了
addEventListener('load',async()=>{for(const s of SC)await ready(s);if(RM||busy||cur)return;const{box,A}=prep(SC[0],SC[1]);box.style.opacity=.004;A.forEach(x=>{x.pause();x.currentTime=(SWAP.d||1000)*.45});wall.append(box);setTimeout(()=>box.remove(),250)});
ui(0);if(at())go(at());
