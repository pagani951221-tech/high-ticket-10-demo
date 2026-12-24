// 照片版的傢俱。換場：木板從左右兩邊一片一片推進來，拼成下一張
function SWAP({box,a,b,W,H,copy,mv,el}){
  // 每片寬窄不一樣，跟真的拼板一樣
  const Q=W>H?[1.1,.8,1.25,.95,.7,1.2]:[.9,1.2,.75,1.1,.85,1.2,.8],sum=Q.reduce((x,y)=>x+y),O=[2,0,4,1,5,3,6];let y=0;
  Q.forEach((q,i)=>{const h=q/sum*H,l=el('plk',box,`top:${y}px;height:${h+1}px`);copy(b,l,0,-y);const g=el('gap',l),s=O[i]/Q.length*.42,d=(i%2?1:-1)*(W+30);
    mv(l,{transform:`translateX(${d}px)`},{transform:'translateX(0px)'},s,s+.42,'cubic-bezier(.22,.9,.24,1)');mv(g,{opacity:1},{opacity:0},.84,1,'linear');y+=h});
  return a}
SWAP.d=1350;

// 量桌子：一個人 60 公分，寬 80 以上兩頭各多坐一位
const seats=(l,d)=>{const e=d>=80?1:0,s=Math.floor(l/60);return{s,e,max:s*2+e*2}};
$('#c1').innerHTML=chips('a',['鐵腳','木腳','還沒決定']);$('#c2').innerHTML=chips('b',['餐廳','客廳','書房','辦公室、店面']);
const FL=$('#floor'),TA=$('#table'),mk=c=>{const e=document.createElement('i');e.className=c;FL.append(e);return e},CH=Array.from({length:12},()=>[mk('ch'),mk('pt')]);CH.forEach(([c])=>FL.insertBefore(c,TA));const DL=mk('dim'),DW=mk('dim');
let write;const lay=()=>{const n=+$('#n').value,l=+$('#l').value,d=+$('#d').value,{s,e,max}=seats(l,d),K=Math.min(FL.clientWidth/(l+190),(FL.clientHeight-(innerWidth<701?50:0))/(d+210)),go=(x,y,r)=>`translate(${(x*K).toFixed(1)}px,${(y*K).toFixed(1)}px) rotate(${r}deg)`;
  TA.style.width=l*K+'px';TA.style.height=d*K+'px';
  // 先坐兩邊，再坐兩頭
  const m=Math.min(n,max),side=Math.min(m,s*2),up=Math.ceil(side/2),dn=side-up,P=[];for(let i=0;i<up;i++)P.push([(i+.5-up/2)*l/up,-1,0]);for(let i=0;i<dn;i++)P.push([(i+.5-dn/2)*l/dn,1,0]);if(m>side)P.push([0,0,-1]);if(m>side+1)P.push([0,0,1]);
  CH.forEach(([c,p],i)=>{const q=P[i];for(const z of[c,p])z.style.opacity=q?1:0;if(!q)return;const[x,v,h]=q;c.style.width=c.style.height=46*K+'px';p.style.width=p.style.height=25*K+'px';
    c.style.transform=v?go(x,v*(d/2+18),v>0?0:180):go(h*(l/2+18),0,h>0?-90:90);p.style.transform=v?go(x,v*(d/2-19),0):go(h*(l/2-19),0,0)});
  DL.innerHTML=`<span>${l} 公分</span>`;DL.style.transform=go(0,-(d/2+74),0);DW.innerHTML=`<span>${d} 公分</span>`;DW.style.transform=go(-(l/2+66),0,-90);
  $('#vn').textContent=n+' 位';$('#vl').textContent=l;$('#vd').textContent=d;$('#tell').textContent=max>=n?`坐得下 ${n} 位，最多 ${max} 位。桌面大約 ${Math.round(l*d*4*.00065)} 公斤。`:`這個長度最多坐 ${max} 位，再長一點比較剛好。`;write?.()};
new ResizeObserver(lay).observe(FL);
write=slip(()=>`您好，想問原木桌。\n尺寸：長 ${$('#l').value} × 寬 ${$('#d').value} 公分，平常 ${$('#n').value} 個人坐\n放在：${picked('b')[0]}\n桌腳：${picked('a')[0]}\n請問什麼時候方便過去看木頭？謝謝！`);$('#f').addEventListener('input',lay);
