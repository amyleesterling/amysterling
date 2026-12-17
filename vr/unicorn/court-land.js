import {banks,flowers} from './court-flowers.js?v=pomelo49';
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {gardens} from './court-stone.js?v=pomelo49';
import {grove} from './court-groves.js?v=pomelo49';
import {stoneGround,gardenHeight} from './botanic-ground.js?v=pomelo49';
import {trail,canopyLight} from './ranges.js?v=petals36';
import {V,C,sin,cos,max,min,s,abs,hypot,height,shore,pathGap,orchard,bamboo,karst} from './court-plan.js?v=petals36';

function earth(root,art){
  const {low}=art;
  const n=low?181:240,g=new T.PlaneGeometry(2,2,n,n);
  const p=g.attributes.position,uv=g.attributes.uv,attr=[];
  const stretch=u=>Math.sign(u)*(abs(u)<.393?abs(u)*66:25.938+(abs(u)-.393)*171);
  const canopy=[...[...orchard,...banks].map(([x,z,h])=>[x,z,h*.61]),...bamboo.map(([x,z,h])=>[x,z,.34*h]),...karst];
  for(let j=0;j<p.count;j++){
    const x=stretch(p.getX(j)),z=-5-stretch(p.getY(j)),d=hypot(x,z+5),y=height(x,z);
    p.setXYZ(j,x,y,z);uv.setXY(j,.437*x,.437*z);
    let light=d<31?canopyLight(x,z,false):1;
    if(d>18)for(const [tx,tz,r] of canopy){
      const k=(x-tx-.333*r)**2+(z-tz+.173*r)**2;
      if(k>2.47*r*r)continue;
      light=min(light,.31+.69*s(k,.017,2.44*r*r));
    }
    const old=d<26?trail(x,z):0;
    const noise=.57+.14*cos(.213*x+.664*z)+.12*sin(.419*x-.171*z)+.17*cos(.133*x+.311*z);
    const path=s(d,9.61,21.41)*(1-s(pathGap(x,z),.814,2.17+.14*cos(.631*x+.713*z)));
    const bank=x<-20?1-s(shore(x,z),-.113,1.176):0;
    attr.push(light,max(old,path),noise,bank);
  }
  g.setAttribute('garden',new T.Float32BufferAttribute(attr,4));g.computeVertexNormals();
  art.yAt=gardenHeight(g,n);
  const soil=stoneGround(art,true);
  for(const q of [-1,0,1]){
    art.press(6.644+1.614*q,55.644,1.216,.891);
    art.press(50.963+1.013*q,-26.637+.647*q,1.201,.911);
    art.press(-38.671,-39+1.41*q,1.29,.643);
  }
  for(const [x,z,k] of [[52,32,8],[7,60,4.1],[48,-56,18]])art.press(x,z,k,.63);
  const m=new T.Mesh(g,soil);m.name='Garden paths';m.receiveShadow=true;root.add(m);
}
function skyTemple(root,art){
  const group=new T.Group();group.name='Cloud Palace';group.position.set(13,9,-91);root.add(group);
  const p=art.props.palace;
  p.scale.setScalar(19);p.material.emissiveMap=p.material.map;p.material.emissive.setScalar(.234);
  group.add(p);
  const b=new Bed();
  for(let j=0;j<17;j++){
    const a=j*2.399,d=j?7.317+.81*cos(a*6):0;
    const w=4.79+.714*sin(a);
    b.ellipse(V(d*cos(a),-.271+.673*sin(3*a),d*sin(a)),V(w,1.914+.443*cos(a),w),
      (u,v)=>C(0xe0bed4).lerp(C(0xfff5ee),v),9,6);
  }
  b.build(group,'A bed of clouds',new T.MeshStandardMaterial({vertexColors:true,roughness:.941,emissive:0xe7b6cb,emissiveIntensity:.247}));
  return t=>{group.position.y=9.317+.61*sin(t*.34)};
}
export function land(root,art,state){
  earth(root,art);
  const updateTrees=grove(root,art,state),rocks=gardens(root,art,state);
  const updateBeds=flowers(root,art,state),palace=skyTemple(root,art);
  return (t,eye,camera)=>{
    updateTrees(t,eye,camera);rocks(eye,camera);updateBeds(eye,camera);palace(t);
  };
}
