# 真人錄音做成網頁用的檔：python violin/src/sound.py <錄音資料夾>
# 單音：VSCO 2 Community Edition（CC0）；拉一段：巴哈第二號無伴奏組曲阿勒曼德舞曲開頭（Wikimedia Commons，CC0）
import subprocess,sys,os,json,numpy as np
D=sys.argv[1].rstrip('/')+'/';O=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/s/';os.makedirs(O,exist_ok=True);SR=44100
rd=lambda f,af='anull',ss=0,t=99:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(t),'-i',D+f,'-af',af,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def wr(n,x,br):
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',br,O+n+'.mp3'],input=x.astype(np.float32).tobytes(),check=True);print(n,round(len(x)/SR,1),'s',os.path.getsize(O+n+'.mp3')//1024,'KB')
# 四條弦：弱、強各一份。7.5 秒的地方接回 2 秒，接縫先做好交叉淡化，按多久都不會斷
for i,(n,st) in enumerate([('G3',0),('E4',-2),('A4',0),('E5',0)]):
    for v in 'pf':
        x=rd(f'LLVln_ArcoVib_{n}_{v}.wav');r=2**(st/12);x=np.interp(np.arange(0,len(x)-2,r),np.arange(len(x)),x) if st else x
        w=441;e=np.sqrt(np.convolve(x**2,np.ones(w)/w,'same'));a=max(0,int(np.argmax(e>e.max()*.04))-int(.01*SR));x=x[a:];p=int(5.5*SR);e0,e1=int(6.4*SR),int(7.4*SR);N=int(7.8*SR);y=x[:N].copy();k=np.clip((np.arange(N)-e0)/(e1-e0),0,1);y*=np.cos(k*np.pi/2);z=np.zeros(N,np.float32);z[p:]=x[:N-p];y+=z*np.sin(k*np.pi/2)
        y*=10**((-17 if v=='f' else -21)/20)/np.sqrt((y[SR:6*SR]**2).mean());m=np.abs(y).max();y*=min(1,.96/m);y[:200]*=np.linspace(0,1,200);wr(f'{i}{v}',y,'72k')
# 拉一段
T0,T1=.38,27.75;x=rd('bach0.ogg','highpass=f=140,afftdn=nr=8:nf=-52',T0,T1-T0);x*=10**(-17/20)/np.sqrt((x**2).mean());m=np.abs(x).max();x=np.tanh(x*1.0)*1. if m>1 else x;x*=min(1,.96/np.abs(x).max());f=int(.7*SR);x[-f:]*=np.linspace(1,0,f)**1.5;x[:400]*=np.linspace(0,1,400);wr('bach',x,'96k')
notes=[n for n in json.load(open(D+'bach0.json')) if n[0]>=T0-.05 and n[0]<T1-.2]
H=SR//60;e=np.sqrt(np.array([(x[i:i+H*2]**2).mean() for i in range(0,len(x)-H,H)]));e=np.convolve(e,np.ones(3)/3,'same');med=np.median(e)
OP=[55,62,69,76];Q=[];q=1
for j,(t,mi,t2,_) in enumerate(notes):
    ok=[s for s in range(4) if 0<=mi-OP[s]<=7];s=min(ok,key=lambda s:(abs(s-q)*1.2+(mi-OP[s])*.12)) if ok else (0 if mi<55 else 3);q=s;Q.append((max(0,t-T0),s,min(19,mi-OP[s])))
# 弓：音量掉下去再起來＝換弓；速度跟著音量
n=len(e);cut=[0]
for t,_,_ in Q[1:]:
    i=int(t*60);a=e[max(0,i-9):i+5].min();b=min(e[max(0,i-24):max(1,i-9)].max(),e[i:i+18].max())
    if a<b*.62 and i-cut[-1]>8:cut.append(max(0,i-4+int(np.argmin(e[max(0,i-6):i+3]))-2))
cut.append(n);sp=np.clip(e/med,0,2.2)**.6;d=np.zeros(n);pos,dr=130.,1
for a,b in zip(cut,cut[1:]):
    s=np.cumsum(sp[a:b]);L=min(400,max(50,s[-1]*4.6));to=pos+dr*L
    if to>560:to=560
    if to<95:to=95
    d[a:b]=pos+(to-pos)*s/s[-1];pos=to;dr=-1 if pos>330 else 1 if pos<200 else -dr
qs=np.zeros(n)
for j,(t,s,_) in enumerate(Q):qs[int(t*60):]=s
g=np.hanning(9);g/=g.sum();qs=np.convolve(np.pad(qs,4,'edge'),g,'valid')
B=[[round(float(v)) for v in d[::2]],[round(float(v)*10) for v in qs[::2]],[round(float(min(1,v/med/2))*20) for v in e[::2]]]
open(os.path.dirname(os.path.abspath(__file__))+'/bach.js','w').write('// sound.py 從錄音算出來的：每秒 30 格的弓位、哪條弦（×10）、力道（×20），還有每個音 [秒, 弦, 按第幾個半音]\nexport const BOW='+json.dumps(B,separators=(',',':'))+',NOTE='+json.dumps([[round(t,2),s,k] for t,s,k in Q],separators=(',',':'))+';\n');print('notes',len(Q),'strokes',len(cut)-1,'range',d.min(),d.max())
