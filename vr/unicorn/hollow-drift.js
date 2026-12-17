import * as T from 'three';
import {V,C,TAU,PI,sin,cos,sqrt,s,max,seedHeads,ground,sequence} from './hollow-plan.js?v=honey43';
import {pollen,leaf,stalk as culm} from './hollow-pollen.js?v=pomelo49';
import {Bed} from './hollow-botany.js?v=forest45';

const root=C(0x2e7145),tip=C(0xb2cb53),honey=C(0xcf8442),silk=C(0xfffff2),sun=C(0xffde89);
function pappus(){
  const b=new Bed();
  b.tube(t=>V(.021*t*t,t,0),t=>.0103-.0079*t,honey,silk,3,2);
  b.ellipse(V(0,.106,0),V(.023,.092,.023),honey,4,3);
  return b.geometry();
}
function down(low){
  // One softly translucent crown per seed, with 107 fine curving hairs.
  const b=new Bed();
  b.sheet(low?8:10,2,(u,v)=>{
    const a=u*TAU,w=.341*v*(1+.064*sin(5*a));
    const p=V(.021+w*sin(a),1+.081*v+.023*sin(a*3)*v,w*cos(a));
    return [p,sun.clone().lerp(silk,.691+.309*v),0,.5+.491*v*sin(a),.5+.491*v*cos(a)];
  },true);
  return b.geometry();
}
export function drift(parent,art,state){
  const {low}=art;
  const group=new T.Group();group.name='Dandelion drift';parent.add(group);
  const b=new Bed(),seeds=[],rand=sequence(634992);
  for(const [x,z,h] of seedHeads){
    const start=V(x,ground(x,z)-.12,z);
    const stalk=t=>start.clone().add(V(.217*sin(t*PI*1.44),h*t,.156*sin(t*PI)));
    const center=stalk(1),size=.252*h+.166;
    culm(b,stalk,t=>.131-.073*t,low?10:14,17);
    for(let j=0;j<12;j++){
      const a=2.399*j;
      leaf(b,stalk(.019+.013*j),a,1.391+.23*cos(j),.541+.29*sin(a*2),.173,low?1:2,{serrated:1.19,wind:.64});
    }
    b.ellipse(center,V(.19,.199,.19),(u,v)=>honey.clone().lerp(sun,v),12,8);
    // Fibonacci directions avoid the two polar knots of a latitude grid.
    const count=Math.floor((low?47:89)*size);
    for(let j=0;j<count;j++){
      const a=2.399963*j,y=(2*j+1)/count-1,d=sqrt(1-y*y);
      const direction=V(cos(a)*d,y,sin(a)*d);
      const base=center.clone().addScaledVector(direction,.167);
      seeds.push({base,direction,length:size*rand(.84,1.091),phase:rand(0,TAU),
        release:rand(.086,4.21),time:rand(5,9.11),gust:V(rand(3.16,17.46),rand(2.33,7.94),rand(-4.54,2.85))});
    }
  }
  b.build(group,'Dandelion stems',pollen(art,state));
  const stems=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.79,emissive:0x38240e});
  const tuft=new T.InstancedMesh(pappus(),stems,seeds.length);
  tuft.instanceMatrix.setUsage(T.DynamicDrawUsage);tuft.frustumCulled=false;
  tuft.name='Parachute seeds';group.add(tuft);

  // Opaque ochre seed and translucent plume travel on the exact same
  // instance transform. No per-vane sorting or extra matrix uploads.
  const mat=new T.MeshBasicMaterial({map:art.riverArt?.silk||null,transparent:true,
    depthWrite:false,opacity:low?.897:.791,vertexColors:true,side:T.DoubleSide});
  mat.forceSinglePass=true;
  const plume=new T.InstancedMesh(down(low),mat,seeds.length);
  plume.name='Thistledown';plume.instanceMatrix=tuft.instanceMatrix;
  plume.frustumCulled=false;group.add(plume);
  const fwd=V(0,1,0),m=new T.Matrix4(),q=new T.Quaternion(),size=V(),at=V(),dir=V();
  let settled=false;
  return function tick(t,eye){
    group.visible=(eye.x-1)**2+(eye.z+57)**2<(low?36:47)**2;
    if(!group.visible)return;
    const age=state.ages[6];
    if(settled&&age>18)return;
    for(let i=0;i<seeds.length;i++){
      const q0=seeds[i],u=(age-q0.release)/q0.time;
      const shake=sin(t*3.076+q0.phase);
      let k=q0.length;
      dir.copy(q0.direction);at.copy(q0.base);
      if(u>0&&u<1){
        const rise=s(u,0,.5),spin=TAU*u+q0.phase;
        dir.lerp(fwd,rise).normalize();dir.x+=.31*rise*shake;dir.z+=.21*rise*cos(spin);dir.normalize();
        at.addScaledVector(q0.gust,u*u*(2-u)).addScaledVector(q0.direction,rise);
        at.y+=.424*rise*sin(spin*1.61)+.23*shake*rise;
        at.z+=.62*rise*cos(spin);
        k*=1-s(u,.617,1);
      }else if(u>=1){
        k*=s(age-q0.release-q0.time,0,1.74);
      }
      q.setFromUnitVectors(fwd,dir);
      m.compose(at,q,size.setScalar(max(.00027,k)));
      tuft.setMatrixAt(i,m);
    }
    tuft.instanceMatrix.needsUpdate=true;settled=age>18;
  };
}
