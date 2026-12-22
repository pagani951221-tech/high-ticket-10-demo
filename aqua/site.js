// 水面：WebGL 畫焦散光和手指碰到的漣漪；解析度減半，手機才順
(()=>{const c=$('#water'),gl=c.getContext('webgl',{antialias:false});if(!gl)return;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform vec2 R;uniform float T;uniform vec3 D[5];
float ca(vec2 u,float t){vec2 p=mod(u*6.2831,6.2831)-250.;vec2 i=p;float c=1.;for(int n=0;n<4;n++){float k=t*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
void main(){vec2 u=gl_FragCoord.xy/R.y;float h=0.;for(int i=0;i<5;i++){float a=T-D[i].z,d=distance(u,D[i].xy);if(D[i].z>0.&&a<3.)h+=sin(d*60.-a*9.)*exp(-d*5.)*exp(-a*1.6)*smoothstep(a*.42+.03,a*.42-.05,d);}
u+=h*.02;float k=ca(u*.62,T*.35+20.);vec3 b=mix(vec3(.66,.86,.84),vec3(.83,.95,.92),gl_FragCoord.y/R.y);gl_FragColor=vec4(b+k*.34+h*.10,1.);}`));
gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return;gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(p,'a'),2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(p,n),uR=U('R'),uT=U('T'),uD=U('D'),d=new Float32Array(15);let k=0,on=true,raf=0,last=0;
window.drop=(X,Y)=>{const t=performance.now()/1000;if(t-last<.16)return;last=t;d.set([X/c.clientHeight,1-Y/c.clientHeight,t],k*3);k=(k+1)%5};
const fit=()=>{c.width=c.clientWidth*.6;c.height=c.clientHeight*.6;gl.viewport(0,0,c.width,c.height);go()};
const go=()=>{gl.uniform2f(uR,c.width,c.height);gl.uniform1f(uT,RM?8:performance.now()/1000);gl.uniform3fv(uD,d);gl.drawArrays(gl.TRIANGLES,0,3)};
const tick=()=>{go();raf=on?requestAnimationFrame(tick):0};new ResizeObserver(fit).observe(c);if(!RM)new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on&&!raf)tick()}).observe(c)})();

// 從上面看的魚：一串脊椎節點跟著頭走，身體自然會擺
const WD=[.5,.82,1,1.02,.96,.86,.72,.56,.4,.26,.16,.1];
class Fish{constructor(w,h,s,hero){this.s=s;this.hero=hero;this.a=Math.random()*6.28;this.v=1;this.p=Array.from({length:12},()=>({x:0,y:0}));this.put(Math.random()*w,Math.random()*h);this.ph=Math.random()*9;this.sp=Array.from({length:4},()=>[Math.random()*8|0,Math.random()-.5,.5+Math.random()*.7])}
 put(x,y){this.p.forEach((q,i)=>{q.x=x-Math.cos(this.a)*i*this.s*.5;q.y=y-Math.sin(this.a)*i*this.s*.5})}
 move(dt,w,h,t,m,all){const o=this.p[0],s=this.s;let tx,ty,sp=s*(this.hero?3.4:2.5);
  if(this.hero&&m){tx=m.x;ty=m.y;const d=Math.hypot(tx-o.x,ty-o.y);sp=s*clamp(d/70,.7,9)}else{const k=this.ph;tx=w*(.5+.62*Math.sin(t*.13+k*2.1));ty=h*(.5+.56*Math.cos(t*.17+k*3.3))}
  let da=Math.atan2(ty-o.y,tx-o.x)-this.a;da=Math.atan2(Math.sin(da),Math.cos(da));
  for(const f of all)if(f!=this){const q=f.p[0],dx=o.x-q.x,dy=o.y-q.y,d=dx*dx+dy*dy,r=(s+f.s)*3;if(d<r*r){let e=Math.atan2(dy,dx)-this.a;e=Math.atan2(Math.sin(e),Math.cos(e));da+=e*.5}}
  this.a+=clamp(da,-2.4,2.4)*dt*(this.hero?2.6:1.2);this.v=lerp(this.v,sp,dt*2);this.ph+=dt*this.v/s*.0;this.w=(this.w||0)+dt*(3+this.v/s*1.9);
  const a=this.a+Math.sin(this.w)*.24;o.x+=Math.cos(a)*this.v*dt;o.y+=Math.sin(a)*this.v*dt;
  for(let i=1;i<12;i++){const p=this.p[i],q=this.p[i-1],L=s*.5,d=Math.atan2(p.y-q.y,p.x-q.x);p.x=q.x+Math.cos(d)*L;p.y=q.y+Math.sin(d)*L}}
 path(x,k=1){const l=[],r=[];for(let i=0;i<12;i++){const p=this.p[i],q=this.p[Math.min(11,i+1)],o=this.p[Math.max(0,i-1)],a=Math.atan2(o.y-q.y,o.x-q.x)+Math.PI/2,w=WD[i]*this.s*k;l.push([p.x+Math.cos(a)*w,p.y+Math.sin(a)*w]);r.unshift([p.x-Math.cos(a)*w,p.y-Math.sin(a)*w])}
  const n=this.p[0],e=[n.x+Math.cos(this.a)*this.s*.95,n.y+Math.sin(this.a)*this.s*.95],A=[e,...l,...r];x.beginPath();for(let i=0;i<A.length;i++){const u=A[i],v=A[(i+1)%A.length],m=[(u[0]+v[0])/2,(u[1]+v[1])/2];i?x.quadraticCurveTo(u[0],u[1],...m):x.moveTo(...[(A.at(-1)[0]+u[0])/2,(A.at(-1)[1]+u[1])/2]),i||x.quadraticCurveTo(u[0],u[1],...m)}x.closePath()}
 fin(x,i,sd,len,sw){const p=this.p[i],q=this.p[i+1],a=Math.atan2(p.y-q.y,p.x-q.x),s=this.s,b=a+sd*(2.2+Math.sin(this.w*.6)*.22);x.beginPath();x.moveTo(p.x+Math.cos(a+sd*1.57)*s*.8,p.y+Math.sin(a+sd*1.57)*s*.8);x.quadraticCurveTo(p.x+Math.cos(b-sd*.5)*s*len,p.y+Math.sin(b-sd*.5)*s*len,p.x+Math.cos(b)*s*len,p.y+Math.sin(b)*s*len);x.quadraticCurveTo(p.x+Math.cos(b+sd*.5)*s*sw,p.y+Math.sin(b+sd*.5)*s*sw,q.x,q.y);x.fill()}
 tail(x){const p=this.p[11],q=this.p[9],s=this.s,a=Math.atan2(p.y-q.y,p.x-q.x)+Math.sin(this.w-1.2)*.35;x.beginPath();x.moveTo(q.x,q.y);for(const d of[.42,.1,-.1,-.42])x.quadraticCurveTo(p.x+Math.cos(a+d*1.6)*s*1.4,p.y+Math.sin(a+d*1.6)*s*1.4,p.x+Math.cos(a+d)*s*(Math.abs(d)>.2?3.6:2.5),p.y+Math.sin(a+d)*s*(Math.abs(d)>.2?3.6:2.5));x.closePath();x.fill()}
 shadow(x){x.save();x.translate(this.s*.9,this.s*1.7);x.fillStyle='rgba(6,62,66,.17)';this.path(x);x.fill();this.tail(x);x.restore()}
 draw(x){const h=this.hero,s=this.s;x.fillStyle=h?'rgba(255,150,80,.72)':'rgba(255,255,255,.62)';this.tail(x);for(const d of[1,-1]){this.fin(x,2,d,2.7,1.8);this.fin(x,6,d,1.7,1.2)}
  this.path(x);const p=this.p[0],q=this.p[8],g=x.createLinearGradient(p.x,p.y,q.x,q.y);if(h){g.addColorStop(0,'#FF7A2C');g.addColorStop(.6,'#EE5315');g.addColorStop(1,'#FFB27C')}else{g.addColorStop(0,'#F4FBFA');g.addColorStop(1,'#C4DEDC')}x.fillStyle=g;x.fill();
  x.save();x.clip();for(const[i,o,r]of this.sp){const b=this.p[i];x.fillStyle=h?'rgba(255,214,176,.55)':'rgba(24,84,88,.5)';x.beginPath();x.ellipse(b.x+o*s,b.y+o*s*.6,r*s,r*s*.7,this.a,0,7);x.fill()}x.restore();
  this.path(x,.3);x.fillStyle=h?'rgba(255,226,190,.55)':'rgba(255,255,255,.75)';x.fill();
  x.fillStyle='#0A2B2C';for(const d of[1,-1]){x.beginPath();x.arc(p.x+Math.cos(this.a+d*1.05)*s*.62,p.y+Math.sin(this.a+d*1.05)*s*.62,s*.12,0,7);x.fill()}}}
let fs=[],m=null,mt=0;const fc=$('#fish');
stage(fc,{max:1.5,size(w,h){if(!fs.length){const k=Math.sqrt(w*h)/1000;fs=Array.from({length:w<700?7:13},()=>new Fish(w,h,(9+Math.random()*8)*(.6+k*.55)));fs.push(new Fish(w,h,24*(.62+k*.5),true));fs.at(-1).put(w*.62,h*.4)}},
 draw(x,w,h,t,dt){x.clearRect(0,0,w,h);if(m&&t*1000-mt>2600)m=null;if(dt)fs.forEach(f=>f.move(dt,w,h,t,m,fs));fs.forEach(f=>f.shadow(x));fs.forEach(f=>f.draw(x))}});
const pt=e=>{const r=fc.getBoundingClientRect();m={x:e.clientX-r.left,y:e.clientY-r.top};mt=performance.now();window.drop?.(m.x,m.y)};fc.addEventListener('pointermove',pt);fc.addEventListener('pointerdown',pt);

// 一缸怎麼搭：同一張圖，進度決定放到哪一步
const ST=[['底砂','前低後高，看起來比較深。'],['石頭','先擺最大的那顆，再找它的朋友。'],['沉木','泡過水再放，不然會浮起來。'],['水草','高的在後面，矮的在前面。'],['水','慢慢倒，倒在盤子上，底砂才不會被沖開。'],['魚','最後才放。先等水穩定，再請牠們搬進來。']];
$('#steps').innerHTML=ST.map(([a,b])=>`<li><h2>${a}</h2><p>${b}</p></li>`).join('');
const rnd=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9E3779B9|0)>>>0)/4294967296;
const r1=rnd(7),PL=Array.from({length:120},(_,i)=>{const b=i<54;return{u:b?(r1()<.55?r1()*.36:.66+r1()*.32):r1(),z:b?r1()*.4:.6+r1()*.4,h:b?.34+r1()*.36:.05+r1()*.08,k:r1(),c:['#2E7D4F','#4C9A4B','#1F6A55','#7CB342','#A9423A'][b?r1()*4.35|0:r1()*3|0],b}}),TF=Array.from({length:26},()=>({u:r1(),v:r1(),s:.6+r1()*.7,k:r1()*9}));
const STN=[[.36,.62,.2,.3],[.2,.78,.1,.13],[.55,.82,.12,.12],[.68,.7,.08,.1]];
function tank(x,X,Y,W,H,p,t){const s=i=>ease(clamp(p-i)),sand=u=>Y+H-(H*(.12+.16*Math.pow(Math.abs(u-.52)*1.7,1.5)))*s(0),D=W*.06;
 x.save();x.fillStyle='rgba(10,50,49,.10)';x.beginPath();x.ellipse(X+W/2,Y+H+10,W*.56,W*.03,0,0,7);x.fill();
 x.fillStyle='rgba(255,255,255,.65)';x.fillRect(X,Y,W,H);
 const wl=Y+H-(H*.93)*s(4);if(p>4){const g=x.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,'rgba(150,218,214,.62)');g.addColorStop(1,'rgba(54,150,154,.62)');x.fillStyle=g;x.beginPath();x.moveTo(X,Y+H);x.lineTo(X,wl);for(let i=0;i<=20;i++)x.lineTo(X+W*i/20,wl+Math.sin(i*.9+t*2.4)*W*.004*(1+3*(1-s(4))));x.lineTo(X+W,Y+H);x.fill()}
 x.beginPath();x.rect(X,Y-H*.1,W,H*1.1);x.clip();
 const plant=q=>{const g=s(3)*clamp(s(3)*2-q.k);if(g<=0)return;const bx=X+q.u*W,by=sand(q.u)+q.z*H*.07,h=q.h*H*g,sw=Math.sin(t*1.1+q.k*9)*h*.09;x.strokeStyle=x.fillStyle=q.c;x.lineWidth=Math.max(1,W*.0026);
  if(q.b){x.beginPath();x.moveTo(bx,by);x.quadraticCurveTo(bx,by-h*.6,bx+sw,by-h);x.stroke();for(let i=1;i<9;i++){const v=i/9,px=bx+sw*v*v,py=by-h*v,l=W*.024*(1-v*.55);for(const d of[1,-1]){x.beginPath();x.ellipse(px+d*l*.6,py-l*.3,l*.7,l*.22,-d*.6,0,7);x.fill()}}}
  else for(let i=-3;i<4;i++){x.beginPath();x.moveTo(bx,by);x.quadraticCurveTo(bx+i*h*.12,by-h*.7,bx+i*h*.3+sw,by-h*(1-Math.abs(i)*.1));x.stroke()}};
 PL.filter((q,i)=>q.b&&(W>500||i%2)).forEach(plant);
 if(p>2){const g=s(2),O=Y-H*1.1*(1-g);x.strokeStyle='#6B4A30';x.lineCap='round';for(const[a,b,c,d,e,f,w]of[[.34,.8,.42,.5,.62,.28,.034],[.44,.52,.4,.32,.3,.2,.02],[.53,.4,.66,.42,.8,.34,.018],[.6,.3,.7,.2,.72,.1,.012],[.35,.24,.24,.26,.16,.38,.011]]){x.lineWidth=W*w;x.beginPath();x.moveTo(X+a*W,O+b*H);x.quadraticCurveTo(X+c*W,O+d*H,X+e*W,O+f*H);x.stroke();x.save();x.strokeStyle='#8F6A48';x.lineWidth=W*w*.3;x.translate(-W*w*.16,-W*w*.16);x.stroke();x.restore()}}
 STN.forEach(([u,v,w,h],i)=>{const g=ease(clamp((p-1)*1.6-i*.18));if(g<=0)return;const cx=X+u*W,a=w*W/2,b=h*H,cy=sand(u)+H*.05-b*.3-(1-g)*H*1.2;const P=[[-1,.6],[-.8,-.1],[-.35,-.75],[.15,-1],[.55,-.55],[.9,.05],[1,.6]].map(([m,n])=>[cx+m*a,cy+n*b*.62]);const poly=(I,c)=>{x.fillStyle=c;x.beginPath();I.forEach((j,k)=>{const q=j<0?[cx+a*.05,cy+b*.02]:P[j];k?x.lineTo(...q):x.moveTo(...q)});x.closePath();x.fill()};poly([0,1,2,3,4,5,6],'#69777A');poly([1,2,3,-1],'#A6B2B2');poly([3,4,5,-1],'#869395');poly([0,1,-1],'#7B898B');poly([5,6,0,-1],'#55636A')});
 if(p>0){const g=x.createLinearGradient(0,Y+H*.7,0,Y+H);g.addColorStop(0,'#D9C49C');g.addColorStop(1,'#B2966A');x.fillStyle=g;x.beginPath();x.moveTo(X,Y+H);for(let i=0;i<=24;i++)x.lineTo(X+W*i/24,sand(i/24)+Math.sin(i*2.1)*H*.004);x.lineTo(X+W,Y+H);x.fill();x.fillStyle='rgba(110,80,40,.35)';const r=rnd(3);for(let i=0;i<170;i++){const u=r(),y=lerp(sand(u)+4,Y+H,r());x.fillRect(X+u*W,y,2,2)}}
 PL.filter(q=>!q.b).forEach(plant);
 if(p>5){const a=s(5);TF.forEach((f,i)=>{const d=i%5?1:-1,u=((f.u+d*t*.028*f.s+9)%1.16)-.08,y=Y+H*(.2+f.v*.44)+Math.sin(t*1.3+f.k)*H*.012,l=W*.017*f.s*(i?1:2);const fx=X+u*W;x.globalAlpha=a;x.fillStyle=i?'#F3F8F6':'#EE5315';x.beginPath();x.ellipse(fx,y,l,l*.38,0,0,7);x.fill();x.beginPath();x.moveTo(fx-d*l*.8,y);x.lineTo(fx-d*l*1.6,y-l*.45);x.lineTo(fx-d*l*1.6,y+l*.45);x.fill();if(i){x.fillStyle='#E0492A';x.fillRect(fx-(d>0?l*.8:0),y,l*.8,l*.22);x.fillStyle='#1E8FA6';x.fillRect(fx-l*.7,y-l*.16,l*1.4,l*.16)}x.globalAlpha=1})}
 if(p>4){x.fillStyle='rgba(255,255,255,.10)';for(let i=0;i<4;i++){const a=X+W*(.1+i*.24)+Math.sin(t*.4+i)*W*.02;x.beginPath();x.moveTo(a,wl);x.lineTo(a+W*.07,wl);x.lineTo(a+W*.2,Y+H);x.lineTo(a+W*.06,Y+H);x.fill()}}
 x.restore();x.strokeStyle='rgba(10,50,49,.55)';x.lineWidth=2;x.strokeRect(X,Y,W,H);x.strokeStyle='rgba(255,255,255,.9)';x.beginPath();x.moveTo(X+W*.02,Y+H*.08);x.lineTo(X+W*.02,Y+H*.5);x.stroke()}
let sm=0;stage($('#tank'),{max:1.5,draw(x,w,h,t){const m=w<900,p=RM?6:prog($('.build'))*6.6;sm=RM?6:sm+(p-sm)*.16;x.clearRect(0,0,w,h);const W=m?w*.88:Math.min(w*.56,h*1.05),H=W*.62;tank(x,m?w*.06:w-W-w*.05,m?h*.17:(h-H)*.52,W,H,sm,t);
 const k=clamp(Math.floor(p),0,5);$$('#steps li').forEach((l,i)=>l.classList.toggle('on',i==k))}});

// 重量：常見長方缸比例，高和寬各抓長度的六成上下
let L=60,cur=60;const lit=l=>Math.round(l*Math.min(60,l*.55)*Math.min(60,l*.6)/1000*.9);
const rm=stage($('#room'),{draw(x,w,h,t){cur=RM?L:cur+(L-cur)*.12;x.clearRect(0,0,w,h);const k=Math.min(w*.9/230,h*.9/150),fy=h*.94,cx=w*.5-20*k;x.fillStyle='#B9DAD4';x.fillRect(0,fy,w,h-fy);
 const W=cur*k,H=Math.min(60,cur*.6)*k,ch=62*k;x.fillStyle='#0A3231';x.fillRect(cx-W/2-4*k,fy-ch,W+8*k,4*k);for(const s of[-1,1])x.fillRect(cx+s*W/2-(s>0?3*k:0),fy-ch,3*k,ch);tank(x,cx-W/2,fy-ch-H,W,H,6,t);
 const X=Math.min(w-48*k,cx+96*k);x.fillStyle='#C2410C';x.beginPath();x.roundRect(X,fy-46*k,42*k,5*k,2*k);x.roundRect(X+37*k,fy-88*k,5*k,46*k,2*k);x.rect(X+2*k,fy-42*k,3*k,42*k);x.rect(X+36*k,fy-42*k,3*k,42*k);x.fill()}});
let write;const len=()=>{L=+$('#len').value;$('#lcm').textContent=L;$('#lit').textContent=$('#kg').textContent=lit(L);rm.redraw();write?.()};
$('#c1').innerHTML=chips('a',['客廳','辦公桌','臥室','店裡','還沒決定']);$('#c2').innerHTML=chips('b',['第一次','養過一陣子','現在就有缸']);$('#c3').innerHTML=chips('c',['十分鐘','半小時','一小時以上']);len();
write=slip(()=>`您好，想問魚缸。\n大小：大約 ${L} 公分，放${picked('a')[0]=='還沒決定'?'哪裡還沒決定':'在'+picked('a')[0]}\n經驗：${picked('b')[0]}，每星期可以花${picked('c')[0]}照顧\n想請你們建議適合的缸和魚，謝謝！`);
$('#len').addEventListener('input',len);$('#f').addEventListener('change',write);
