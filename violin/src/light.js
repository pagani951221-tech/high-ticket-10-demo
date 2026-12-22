import * as T from 'three';
// 攝影棚：大柔光箱在左上、細長燈條在右、黑旗在下，漆面才有明暗反光
export function studio(r,s,size=2048){r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;
  const e=new T.Scene(),box=(w,h,p,i,c='#fff')=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);e.add(m)};
  e.add(new T.Mesh(new T.SphereGeometry(40,32,16),new T.MeshBasicMaterial({color:new T.Color('#c9d0d0').multiplyScalar(.42),side:T.BackSide})));
  box(9,15,[-13,13,14],8.5,'#fff4e6');box(3,26,[17,2,9],9,'#eef5ff');box(18,7,[2,-20,9],4,'#ffe9d0');box(20,14,[0,6,-20],1.1,'#eaf2ff');box(8,22,[24,-4,-6],.8);box(14,10,[10,-12,16],.05);
  const p=new T.PMREMGenerator(r);s.environment=p.fromScene(e,.012,.1,100).texture;p.dispose();s.environmentIntensity=.85;
  const d=new T.DirectionalLight('#fff1de',2.1);d.position.set(-150,330,520);d.target.position.set(0,60,20);d.castShadow=true;d.shadow.mapSize.set(size,size);const c=d.shadow.camera;c.left=-190;c.right=190;c.top=430;c.bottom=-260;c.near=50;c.far=1300;d.shadow.radius=3.5;d.shadow.bias=-.0006;d.shadow.normalBias=.5;s.add(d,d.target);
  const f=new T.DirectionalLight('#ffe8d2',.75);f.position.set(180,-420,380);const b=new T.DirectionalLight('#fff0dd',1.7);b.position.set(-260,260,-420);s.add(f,b);return d}
