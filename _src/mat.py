# 把 Poly Haven（CC0）材質壓成各站要用的小圖：python _src/mat.py <材質資料夾> <站…>
# 燈光圖用對數存進 8 位元 webp，畫面裡再還原成高動態亮度（lib.js 的 studio）
import sys,os,cv2,numpy as np
from PIL import Image
S=sys.argv[1].rstrip('/')+'/';ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
K,MX=32,60
rd=lambda n,g=0:cv2.imread(S+n,0 if g else 1)[...,::-1].astype(np.float32)/255 if not g else cv2.imread(S+n,0).astype(np.float32)/255
rs=lambda a,w,h=None:cv2.resize(a,(w,h or w),interpolation=cv2.INTER_AREA)
def sv(site,name,a,q=82,small=1):
    d=ROOT+site+'/m/';os.makedirs(d,exist_ok=True);im=Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'));im.save(d+name+'.webp',quality=q,method=6)
    if small:im.resize((im.width//2,im.height//2),1).save(d+name+'-s.webp',quality=q,method=6)
    print(site,name,im.size,os.path.getsize(d+name+'.webp')//1024,'KB',small and os.path.getsize(d+name+'-s.webp')//1024)
def hdr(site,src,name='light',w=1024,mul=1,sat=1):
    a=cv2.imread(S+src+'.hdr',-1)[...,::-1];l=lum(a)[...,None];a=l+(a-l)*sat;a=rs(a,w,w//2)*mul/np.median(a.mean(2))*.5;sv(site,name,np.log2(1+np.minimum(a,MX)*K)/np.log2(1+MX*K),90,0)
lum=lambda a:a@np.array([.3,.59,.11],np.float32)
def nrm(n,w,k=1):
    a=rs(rd(n+'_n.jpg'),w)*2-1;a[...,:2]*=k;return a/np.linalg.norm(a,axis=2,keepdims=True)*.5+.5
def tint(a,c,v=1):
    l=lum(a);l=l/l.mean();return np.clip((l**v)[...,None]*np.array(c,np.float32),0,1)
def ring():
    hdr('ring','studio_small_09')
    # 淺色工作檯：橡木的紋理＋舊桌面的刮痕和深淺
    o=rs(rd('oak_veneer_01_d.jpg'),2048).transpose(1,0,2);w=lum(rs(rd('wood_table_worn_d.jpg'),2048));w=w/cv2.GaussianBlur(w,(0,0),160);l=lum(o)[...,None];c=(o*.45+l*np.array([1.10,1.0,.86],np.float32)*.55);c=c/c.mean((0,1))*np.array([.74,.655,.55],np.float32)
    sv('ring','bench',np.clip(1-(1-c)*(1.45-.45*np.clip(w,.4,1.6))[...,None],0,1),80);n1=nrm('oak_veneer_01',2048,1.2).transpose(1,0,2);n1=np.stack([1-n1[...,1],1-n1[...,0],n1[...,2]],2)*2-1;n2=nrm('wood_table_worn',2048,1.5)*2-1;n=np.stack([n1[...,0]+n2[...,0],n1[...,1]+n2[...,1],n1[...,2]],2);sv('ring','bench_n',n/np.linalg.norm(n,axis=2,keepdims=True)*.5+.5,80)
    o=rs(rd('oak_veneer_01_d.jpg'),1024);sv('ring','oak',o,80,0);sv('ring','oak_n',nrm('oak_veneer_01',1024,1.4),82,0)
    b=rs(rd('bark_brown_02_d.jpg'),1024);h=rs(rd('bark_brown_02_h.jpg',1),1024);c=.012+.05*(lum(b)/lum(b).mean())**1.5*.6+np.clip(h-.62,0,1)*.38;sv('ring','coal',np.sqrt(c)[...,None]*np.array([1,.985,.97],np.float32),80,0);sv('ring','coal_n',nrm('bark_brown_02',1024),82)
def garden():
    t='rock_moss_set_01/textures/rock_moss_set_01_';a=rd(t+'diff_1k.jpg');l=lum(a)[...,None];g=np.clip((a[...,1:2]-(a[...,0:1]*.55+a[...,2:3]*.45))*9-.15,0,1);c=l*np.array([1,.985,.94],np.float32)*(1-g)+a*np.array([.85,1.15,.7],np.float32)*g;sv('garden','rock',np.clip(c*1.75,0,1),80);sv('garden','rock_n',rd(t+'nor_gl_1k.jpg'),82)
def aqua():
    t='rock_moss_set_01/textures/rock_moss_set_01_';l=lum(rd(t+'diff_1k.jpg'))[...,None];sv('aqua','rock',np.clip((l**1.15)*np.array([1.55,1.80,1.95],np.float32)*1.25,0,1),80);sv('aqua','rock_n',rd(t+'nor_gl_1k.jpg'),82)
def wood():
    hdr('wood','brown_photostudio_02');a=rs(rd('bark_brown_02_d.jpg'),1024);l=lum(a)[...,None];sv('wood','bark',np.clip((a*.72+l*np.array([1.03,.98,.90],np.float32)*.28)*1.22,0,1),76);sv('wood','bark_n',nrm('bark_brown_02',1024,1.25),78)
    h=rs(rd('bark_brown_02_h.jpg',1),128);sv('wood','bark_h',np.repeat(((h-h.min())/(h.max()-h.min()))[...,None],3,2),88,0)
    o=lum(rs(rd('oak_veneer_01_d.jpg'),1024));o=o/cv2.GaussianBlur(o,(0,0),60);sv('wood','grain',np.repeat(np.clip(.5+(o-1)*1.6,0,1)[...,None],3,2),72)
def curtain():
    f=rs(rd('laminate_floor_02_d.jpg'),1024);sv('curtain','floor',np.clip(f*1.12,0,1),80);sv('curtain','floor_n',nrm('laminate_floor_02',1024,1.6),78)
    d=lum(rs(rd('rough_linen_d.jpg'),512));d=d/cv2.GaussianBlur(d,(0,0),50);sv('curtain','linen',np.repeat(np.clip(.5+(d-1)*2.2,0,1)[...,None],3,2),80);sv('curtain','linen_n',nrm('rough_linen',512,1.5),84)
def suit():
    hdr('suit','photo_studio_loft_hall',sat=.18);a=lum(rs(rd('poly_wool_herringbone_d.jpg'),896));a=a/cv2.GaussianBlur(a,(0,0),50);sv('suit','wool',np.repeat(np.clip(.5+(a-1)*1.3,0,1)[...,None],3,2),56)
    sv('suit','wool_n',nrm('poly_wool_herringbone',896,1.7),56);sv('suit','felt_n',nrm('caban',512,1.7),84,0)
def glasses():hdr('glasses','studio_small_09')
def audio():hdr('audio','studio_small_08')
def watch():hdr('watch','studio_small_08')
def violin():hdr('violin','brown_photostudio_02')
if __name__=='__main__':
    for s in sys.argv[2:]:globals()[s]()
