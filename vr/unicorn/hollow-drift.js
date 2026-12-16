import * as T from 'three';
import {V,C,TAU,PI,sin,cos,sqrt,s,max,seedHeads,ground,sequence} from './hollow-plan.js?v=honey43';
import {Bed,softPetals} from './hollow-botany.js?v=forest45';

const root=C(0x2e7145),tip=C(0xb2cb53),honey=C(0xcf8442),silk=C(0xfffff2),sun=C(0xffde89);
function pappus(low){
  const b=new Bed();
  b.tube(t=>V(.021*t*t,t,0),t=>.013-.0084*t,sun,silk,3,2);
  b.ellipse(V(0,.106,0),V(.023,.092,.023),honey,4,3);
  const rays=low?9:16;
  for(let i=0;i<rays;i++){
    const a=TAU*i/rays;
    b.sheet(1,2,(u,v)=>{
      const r=v*(.171+.046*sin(a*7)),w=(u-.5)*.018*(1-.43*v);
      const y=1+.051*v+.018*sin(PI*v);
      return [V(.021+r*sin(a)+w*cos(a),y,r*cos(a)-w*sin(a)),silk];
    });
  }
  return b.geometry();
}
export function drift(parent,{low},state){
  const group=new T.Group();group.name='Dandelion drift';parent.add(group);
  const b=new Bed(),seeds=[],rand=sequence(634992);
  for(const [x,z,h] of seedHeads){
    const start=V(x,ground(x,z)-.12,z);
    const stalk=t=>start.clone().add(V(.217*sin(t*PI*1.44),h*t,.156*sin(t*PI)));
    const center=stalk(1),size=.252*h+.166;
    b.tube(stalk,t=>.126-.065*t,root,tip,9,11);
    for(let j=0;j<12;j++){
      const a=2.399*j;
      b.leaf(stalk(.031+.017*j),a,1.33+.23*cos(j),.62+.17*sin(a*2),.165,root,tip,.4);
    }
    b.ellipse(center,V(.19,.199,.19),(u,v)=>honey.clone().lerp(sun,v),12,8);
    // Fibonacci directions avoid the two polar knots of a latitude grid.
    const count=Math.floor((low?56:99)*size);
    for(let j=0;j<count;j++){
      const a=2.399963*j,y=(2*j+1)/count-1,d=sqrt(1-y*y);
      const direction=V(cos(a)*d,y,sin(a)*d);
      const base=center.clone().addScaledVector(direction,.167);
      seeds.push({base,direction,length:size*rand(.84,1.091),phase:rand(0,TAU),
        release:rand(.086,4.21),time:rand(5,9.11),gust:V(rand(3.16,17.46),rand(2.33,7.94),rand(-4.54,2.85))});
    }
  }
  b.build(group,'Dandelion stems',softPetals(state.clock));
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.69,emissive:0x52422d});
  const tuft=new T.InstancedMesh(pappus(low),mat,seeds.length);
  tuft.instanceMatrix.setUsage(T.DynamicDrawUsage);tuft.frustumCulled=false;
  tuft.name='Parachute seeds';group.add(tuft);
  const fwd=V(0,1,0),m=new T.Matrix4(),q=new T.Quaternion(),size=V(),at=V(),dir=V();
  let settled=false;
  return function tick(t,eye){
    group.visible=(eye.x-1)**2+(eye.z+57)**2<(low?47:73)**2;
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
