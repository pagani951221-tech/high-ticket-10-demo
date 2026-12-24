// 照片版的窗簾。換場：現在這張照片就是一塊布，打著褶從中間往兩邊拉開，下一張在窗外
function SWAP({box,a,b,W,H,copy,mv,el}){
  const n=W>H?7:5,w=W/2/n,k=.26; // 每邊幾摺；收起來以後每一摺剩多寬
  for(const R of[0,1])for(let i=0;i<n;i++){
    const x=R?W/2+i*w:i*w,l=el('leaf fold',box,`left:0;top:0;width:${w+1}px;height:100%;transform-origin:0 0`);copy(a,l,-x,0);const s=document.createElement('i');l.append(s);
    const T=(X,S)=>({transform:`translateX(${X.toFixed(1)}px) scaleX(${S})`}),g=R?W-(n-i)*w*k:i*w*k,out=(R?1:-1)*(n*w*k+6);
    mv(l,[{...T(x,1),offset:0,easing:'cubic-bezier(.55,0,.2,1)'},{...T(g,k),offset:.74,easing:'cubic-bezier(.6,0,.9,.6)'},{...T(g+out,k),offset:1}]);
    mv(s,[{opacity:0,offset:0},{opacity:1,offset:.22},{opacity:1,offset:1}])}
  return b}
SWAP.d=1400;

$('#c1').innerHTML=chips('k',['布簾','紗簾','百葉窗','調光簾','風琴簾','捲簾']);$('#c2').innerHTML=chips('c',['遮光','隔熱','隱私','好清理','好看']);
// 窗戶照比例畫；拉開多少：布和紗往兩邊縮，百葉窗轉葉片，其他往上收
const FA=$('#face'),CU=$('#cu');let write;
const lay=()=>{const w=+$('#ww').value,h=+$('#wh').value,o=$('#op').value/100,k=picked('k')[0],P=innerWidth<701||innerWidth<innerHeight,K=Math.min((FA.clientWidth-(P?76:230))/Math.max(w,P?200:260),(FA.clientHeight*(P?1:.86)-(P?170:200))/Math.max(h,220));
  FA.style.setProperty('--W',w*K);FA.style.setProperty('--H',h*K);
  if(CU.dataset.k!=k){CU.dataset.k=k;CU.className='cu k'+k;CU.innerHTML=['布簾','紗簾','調光簾'].includes(k)?'<i></i><i></i>':'<i></i>'}
  CU.style.setProperty('--o',o);CU.style.setProperty('--s',(1-o*(k=='百葉窗'?.86:.8)).toFixed(3));
  $('#vw').textContent=w;$('#vh').textContent=h;$('#dw').textContent=`寬 ${w} 公分`;$('#dh').textContent=`高 ${h}`;$('#cai').textContent=Math.ceil(w*h/918.09);write?.()};
new ResizeObserver(lay).observe(FA);
write=slip(()=>`您好，想問${picked('k')[0]}。\n窗戶：約 ${$('#ww').value} × ${$('#wh').value} 公分（${$('#cai').textContent} 才）\n最在意：${picked('c')[0]}\n請問方便約時間到府丈量嗎？謝謝！`);$('#f').addEventListener('input',lay);
