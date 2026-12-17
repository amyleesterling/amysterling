import * as T from 'three';
import {V,C,sin,cos,PI,TAU,hypot,min,s,sequence,ground,bank,pathGap,solids,seedHeads,sunflowers,bells,trees,crags,daisies} from './hollow-plan.js?v=honey43';
import {borders} from './hollow-border.js?v=rooted57';
import {Bed,plots} from './hollow-botany.js?v=forest45';
import {gardenHeight,stoneGround} from './botanic-ground.js?v=pomelo49';
import {magnoliaGrove} from './hollow-magnolias.js?v=rooted57';
import {leaf,pollen,stalk,disc} from './hollow-pollen.js?v=pomelo49';

const amber=C(0xffb236),white=C(0xfff9e9);
const hues=[0xfff3d4,0xffc139,0xff739d,0xffb37e,0xd381ef];

function pasture(parent,art){
  const n=art.low?135:179;
  const field=new T.PlaneGeometry(202,202,n,n);
  field.rotateX(-PI/2);field.translate(0,0,-5);
  const p=field.attributes.position,attributes=[];
  const obstacles=[...trees,...crags,...daisies,...seedHeads,...sunflowers,...bells.map(q=>[q.x,q.z,q.h*.617])];
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),z=p.getZ(j),d=hypot(x,z+5),y=ground(x,z);
    p.setY(j,y);
    const lane=pathGap(x,z),noise=.19*sin(x*.73+.41*z)+.22*sin(x*.36-.91*z);
    const track=s(d,5.83,10.71)*(1-s(lane,.45,1.86+noise));
    let shade=1;
    for(const [px,pz,h] of obstacles){
      const dd=(x-px-.113*h)**2+(z-pz+.12*h)**2;
      if(dd>h*h*.68)continue;
      shade=min(shade,.391+.609*s(dd,.0,h*h*.49));
    }
    if(z<-26&&z>-50&&x>16&&x<40)shade*=.49+.51*s(hypot(x-28,z+38),7.1,10.2);
    const soft=.63+.171*sin(.317*x+.221*z)+.19*sin(.153*x-.364*z)+noise*.331;
    attributes.push(shade,track,soft,1-s(bank(x,z),-.391,1.417));
  }
  field.setAttribute('garden',new T.Float32BufferAttribute(attributes,4));
  field.computeVertexNormals();art.yAt=gardenHeight(field,n);
  const earth=new T.Mesh(field,stoneGround(art));
  for(const [x,z,r] of solids)art.press(x,z,1.74*r+.24,.839);
  earth.name='Honey-gold paths';earth.receiveShadow=true;parent.add(earth);
}

function flower(level){
  const b=new Bed();
  const axis=t=>V(.113*t*t,1.128*t-.128,.031*sin(PI*t));
  stalk(b,axis,t=>.031-.017*t,level?9:5,level?11:4);
  for(let j=0;j<(level?7:3);j++){
    const angle=2.3999*j;
    leaf(b,axis(.121+j*.103),angle,.419-.141*j/6,.111+.173*sin(3.81*angle),
      .119-.031*j/6,level,{serrated:.441,wind:.371});
  }
  const point=axis(1),normal=V(0,.867,.497).normalize();
  const right=V(0,normal.z,-normal.y);
  const n=level?19:11;
  for(let j=0;j<n;j++){
    const a=TAU*j/n,co=cos(a),si=sin(a);
    const length=.326+.047*cos(j*4.711);
    const curl=.119*sin(11.31*a);
    b.sheet(level===2?6:level?4:2,level===2?9:level?6:3,(u,v)=>{
      const side=2*u-1;
      const w=(level?.079:.106)*side*(.121+.963*sin(PI*v*.947)**.641);
      const d=.044+length*(v+.034*sin(PI*v)+v**4*(-.037*side*side+.017*cos(4.761*side)));
      const cupping=.041*sin(PI*v*1.17)+(.051+curl)*v**3+.19*w*side+.013*sin(a*7)*v;
      const p=point.clone().addScaledVector(right,d*si+w*co).addScaledVector(normal,cupping);
      p.x+=d*co-w*si;
      const tint=amber.clone().lerp(white,s(v,.071,.391)).multiplyScalar(.849+.197*sin(j*3.377));
      return [p,tint,v*.347,8+u,.129+.864*v];
    });
  }
  disc(b,point,normal,.141,.103,level?1:0);
  return b.geometry();
}

export function field(parent,art,state){
  const {low,rocks}=art,rnd=sequence(72814),batch=plots(parent);
  pasture(parent,art);magnoliaGrove(batch,art,state);
  // Reserve the original magnolia yaw draws to preserve the bee stops.
  for(let i=0;i<trees.length;i++)rnd();
  const pieces=[];rocks.scene.traverse(m=>{if(m.isMesh)pieces.push(m)});
  const rock=pieces[2]||pieces[0],geo=rock.geometry.clone();
  geo.computeBoundingBox();
  const dimensions=geo.boundingBox.getSize(V());geo.center();geo.scale(2/dimensions.x,2/dimensions.y,2/dimensions.z);
  const stones=crags.map(([x,z,r])=>[x,art.yAt(x,z)-.214,z,[r,r*.739,r],rnd(0,TAU),0xffefcd]);
  batch.add('Sun-warmed stones',geo,rock.material,stones,low?37:54);
  const petals=pollen(art,state);
  const heads=daisies.map(([x,z,h,index])=>[x,ground(x,z),z,h,rnd(-1.54,1.54),hues[index]]);
  state.buds=heads.map(([x,y,z,h,a])=>V(x+.113*h*cos(a),y+1.16*h,z-.113*h*sin(a)));
  const near=low?9.11:13.71;
  batch.add('Giant daisies',flower(low?1:2),petals,heads,near);
  batch.add('Wildflower hills',flower(0),petals,heads,low?49:63,near);
  const drifts=borders(parent,art,state);
  return (eye,camera)=>{batch.update(eye,camera);drifts(eye,camera)};
}
