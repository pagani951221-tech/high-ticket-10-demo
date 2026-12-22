# 把掃描的石頭（Poly Haven rock_moss_set_01，CC0）縮成小檔：python _src/rock.py <材質資料夾> <輸出.bin> <第幾顆…>（檔名 -s.bin＝手機版，點數較少）
# 檔案＝[表頭長度 u32][表頭 JSON][每顆：位置 i16×4、法線 i8×4、uv u16×2、索引 u16]，位置縮到 -1～1
import sys,json,numpy as np
def load(S,k):
    d=S.rstrip('/')+'/rock_moss_set_01/';j=json.load(open(d+'rock_moss_set_01.gltf',encoding='utf8'));B=open(d+j['buffers'][0]['uri'],'rb').read()
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];t={5126:np.float32,5123:np.uint16,5125:np.uint32}[a['componentType']];return np.frombuffer(B,t,a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
    p=j['meshes'][k]['primitives'][0];A=p['attributes'];P=acc(A['POSITION']).astype(np.float64);c=(P.max(0)+P.min(0))/2;P=P-c;s=np.abs(P).max();return P/s,acc(A['NORMAL']),acc(A['TEXCOORD_0']),acc(p['indices']).ravel()
def thin(P,N,U,I,g=26):
    # 同一小格的點併成一個；貼圖接縫兩側分開存，位置共用，才不會裂開
    q=np.floor((P+1)*g).astype(int);_,c=np.unique(q,axis=0,return_inverse=True);c=c.ravel();m=np.bincount(c);C=np.stack([np.bincount(c,P[:,i])/m for i in range(3)],1)
    _,a=np.unique(np.c_[c,np.floor(U*16).astype(int)],axis=0,return_inverse=True);a=a.ravel();n=np.bincount(a);av=lambda X:np.stack([np.bincount(a,X[:,i])/n for i in range(X.shape[1])],1);pc=np.zeros(len(n),int);pc[a]=c
    M=av(N);M/=np.linalg.norm(M,axis=1,keepdims=True)+1e-9;t=I.reshape(-1,3);k=c[t];t=a[t][(k[:,0]!=k[:,1])&(k[:,1]!=k[:,2])&(k[:,0]!=k[:,2])];t=np.unique(t,axis=0);return C[pc],M,av(U),t.ravel()
if __name__=='__main__':
    H=[];D=b''
    for k in map(int,sys.argv[3:]):
        P,N,U,I=load(sys.argv[1],k);n=len(P);U=np.stack([U[:,0]-np.floor(U[:,0].min()),1-(U[:,1]-np.floor(U[:,1].min()))],1)
        if np.abs(P[:,2]).max()>np.abs(P[:,0]).max():P,N=[np.stack([a[:,2],a[:,1],-a[:,0]],1) for a in(P,N)]
        if sys.argv[2].endswith('-s.bin'):P,N,U,I=thin(P,N,U,I);n=len(P)
        H.append({'v':n,'i':len(I),'b':[round(float(x),4) for x in np.abs(P).max(0)]})
        b=np.zeros((n,4),np.int16);b[:,:3]=np.round(P*32767);m=np.zeros((n,4),np.int8);m[:,:3]=np.round(N*127);D+=b.tobytes()+m.tobytes()+np.round(np.clip(U,0,1)*65535).astype(np.uint16).tobytes()+I.astype(np.uint16).tobytes();D+=b'\0'*(-len(D)%4)
    h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(sys.argv[2],'wb').write(np.uint32(len(h)).tobytes()+h+D);print(H,(len(D)+len(h))//1024,'KB')
