import {trunkSkin,plantTrunk,treeDetail} from './rootstock.js?v=rooted57';
import * as T from 'three';
import {Bed,plots} from './hollow-botany.js?v=forest45';
import {branch} from './wildreal-surfaces.js';
import {sprig,lace} from './botanic-shoots.js?v=rooted57';
import {rng,s} from './upland-plan.js?v=swan13';
import {V,C,TAU} from '../cretaceous/field.js';
const {cos,sin,PI}=Math;

const base=C(0x4d6823),peel=C(0xdca830),blush=C(0xe26018),stalk=C(0x6d4529);
const ivory=C(0xefdea4),shade=C(0x969362);
function fruit(b,top,size,a,level){
  const foot=top.clone().add(V(.004*cos(a),-.009,.005*sin(a)));
  b.tube(t=>top.clone().lerp(foot,t),.0017,base,stalk,4,1);
  b.sheet(level>1?9:5,level>1?9:4,(u,v)=>{
    const angle=TAU*u;
    const h=size*v*1.53;
    const r=size*(.389+.236*v+.196*sin(PI*v*2.71+1.491))*sin(PI*v)**.61;
    const tone=base.clone().lerp(peel,s(v,0,.63)).lerp(blush,.236+.279*cos(angle-a));
    tone.multiplyScalar(.691+.731*sin(PI*v)**.47);
    return [foot.clone().add(V(r*sin(angle)+h*.21*cos(a),-h,r*cos(angle)+h*.21*sin(a))),tone];
  },true);
}

const spine=t=>V(.014*cos(7.317*t)-.031*sin(11.741*t),-.077+t*.943,.021*cos(t*7.21));
function tree(level){
  const b=new Bed(),leaves=new Bed(),crop=new Bed();
  const tone=(u,v,p)=>shade.clone().lerp(ivory,s(p.y,-.037,.347)).multiplyScalar(.437+1.311*s(p.y,-.081,.271));
  const limb=(path,width,n,k,rough=.127)=>branch(b,path,width,{tone,rough,
    n:n[level],k:k[level],span:.311,scale:.327});
  if(!level)limb(spine,t=>.015+.071*(1-t)**1.44+.056*s(1-t,.764,.987),[6,9,19],[5,11,26]);
  // The oldest branches sweep out and then up, with fruit hanging
  // from the shorter downward-facing spurs between the leaves.
  for(let i=0;i<11;i++){
    const a=2.399963*i;
    const width=.321-.141*i/10+.034*cos(6.23*i+1.11);
    const root=spine(.334+.041*i);
    const curve=t=>{
      const r=width*(1.371*t-.391*t*t),angle=a+.237*sin(4.21*t+5.161*a);
      return root.clone().add(V(r*sin(angle),.191*t+.046*t*t+.029*sin(PI*t*2+i)*t,r*cos(angle)));
    };
    limb(curve,t=>.029*(1-.881*t),[3,4,8],[3,5,9]);
    for(let j=0;j<3;j++){
      const u=.467+.243*j;
      const alpha=a+(j===0?.83:j===1?-.721:.047);
      const p=curve(u);
      const spur=t=>p.clone().add(V(.083*t*sin(alpha),.043*t+.039*sin(3.391*t+j)*t,.077*t*cos(alpha)));
      if(level)limb(spur,t=>.0091-.0071*t,[3,3,5],[2,2,4],.064);
      const count=level===2?5:level?4:2;
      for(let k=0;k<count;k++){
        const angle=alpha+2.399*k;
        const foot=level?spur(.217+.19*k):p;
        const stretch=(level?.213:.263)*(1.+.197*sin(angle*6.341));
        const height=.041+.141*cos(angle*4.137+i*2.86)+.059*j;
        sprig(leaves,foot,angle,stretch,height,level?.323:.423,k%2,{
          level:level>1?1:0,roll:.691*cos(9.21*angle),curl:.141,wind:.107,turn:.14*sin(angle),
          light:1.147+.217*cos(angle*5.41)+.113*j,tint:k%2?0xc6dfa1:0xfff3b4});
      }
      if(level&&i%3!==1&&j!==(i%3)){
        const size=.031+.007*sin(7.21*i+j);
        fruit(crop,spur(.8),size,a,level);
        if(level===2&&j%2===0)fruit(crop,spur(.21),size*.846,a-.6,level);
      }
    }
  }
  return [b.geometry(),leaves.geometry(),level?crop.geometry():null];
}

export function pears(root,art,stands){
  const {riverArt:maps={},low}=art;
  const wood=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.859,
    map:maps.oak||null,normalMap:maps.ridges||null,color:C(0xfff8e1).multiplyScalar(1.447)});
  wood.normalScale.setScalar(.773);
  const green=lace(art,art.state);
  const fruit=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.429});
  const tint=[0xfffef4,0xe6eac1,0xfff3da];
  const r=rng(537317);
  const places=stands.map(([x,,z,h,a,,tone])=>[x,art.yAt(x,z)-.043,z,[h*r(.831,1.161),h,h*r(.817,1.127)],a,tint[tone]]);
  const grove=plots(root),range=low?[0,9,24,77]:[0,14,33,101];
  for(let j=0;j<3;j++){
    const [limbs,leaves,pears]=tree(2-j);
    const near=range[j],far=range[j+1];
    grove.add('Orchard wood',limbs,wood,places,far,near);
    grove.add('Pear leaves',leaves,green,places,far,near);
    if(pears)grove.add('Ripe pears',pears,fruit,places,far,near);
  }
  const form=trunkSkin(spine,2.23,low,true);
  const trunks=places.map(([x,y,z,size,a])=>{
    const center=V(x,y,z),m=new T.Matrix4().makeRotationY(a).scale(V(...size)).setPosition(center);
    return {center,m};
  });
  return (eye,camera)=>{
    grove.update(eye,camera);
    for(const tree of trunks){
      const d=eye.distanceToSquared(tree.center);
      if(d>0&&d<=range[2]**2){
        tree.mesh??=plantTrunk(root,form,wood,tree.m,art.yAt);
        tree.mesh.visible=true;
        treeDetail(tree.mesh,d<=range[1]**2);
      }else if(tree.mesh)tree.mesh.visible=false;
    }
  };
}
