import {Bed} from './hollow-botany.js?v=forest45';
import {sprig} from './botanic-shoots.js?v=rooted57';
import * as T from 'three';
const {sin,cos}=Math,V=(...v)=>new T.Vector3(...v);

// Twelve triangles per overlapping tuft in the near-distance meadow.
export function seedGrass(){
  const b=new Bed();
  for(let i=0;i<3;i++){
    const a=i*2.39999;
    b.sheet(2,1,(u,v)=>{
      const w=1.78*(u-.5),d=.167+.271*v+.251*Math.abs(w);
      const at=V(d*cos(a)-w*sin(a),v*.911-.241+.071*w,d*sin(a)+w*cos(a));
      const tint=new T.Color(i===1?0xe9e688:0xc3e19d).multiplyScalar(1.161+1.481*v);
      return [at,tint,.639*v,(168+129*(u-.5))/512,1-(587-74*v)/768];
    });
  }
  return b.geometry();
}

// Leafy silhouettes follow the outer hills. Plant in tight, uneven
// patches, only beyond the footpath boundary or on a blocked riverbank.
export function scrub(){
  const b=new Bed();
  for(let j=0;j<6;j++){
    const a=j*2.399;
    const tilt=.491+.361*sin(j*5.817);
    sprig(b,V(0,-.25,0),a,1.07-tilt,.51+tilt,.953,j%2,
      {level:0,curl:.091,roll:.573*cos(j*5.13),wind:.17,light:1.19,tint:0xb4d095});
  }
  return b.geometry();
}
