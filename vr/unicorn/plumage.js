import * as T from 'three';
import {V} from '../cretaceous/field.js';
import {Inlay} from './ornaments.js?v=opal5';

const {PI,sin,cos}=Math;
// Each feather is a curved vane with a separate shaft. Fixed-length upper
// wing and wrist hinge on the back, the tips lag behind each downstroke.
function plumage(primary,prism,low){
  const b=new Inlay(low);
  const base=new T.Color(prism?0x776fbf:0xb96446),mid=new T.Color(prism?0x79b5f6:0xf7b35c);
  const tip=new T.Color(prism?0xf5fcff:0xfff7e3),ink=new T.Color();
  const hinges=[];
  const count=mat=>b.piles.get(mat)?.p.length/3||0;
  function vane(root,length,angle,width,arch,j,row,folded=angle){
    const start=count('silk'),quill=count('enamel');
    const dir=V(cos(angle),0,sin(angle)),across=V(-dir.z,0,dir.x);
    function at(s,u){
      const w=width*(s*2-1)*sin(u*PI)**.57*(1.18-.36*u);
      const v=root.clone().addScaledVector(dir,u*length).addScaledVector(across,w);
      v.z-=.048*u*u;
      const under=row<0;
      v.y+=arch*sin(u*PI)+(under?-1:1)*(.024*sin(PI*s)*sin(PI*u)-.035*u*u-.23*w);
      return v;
    }
    b.cloth('silk',(s,u)=>{
      const fade=(.27+.64*Math.sqrt(u))*(row===0?1:.88);
      ink.copy(base).lerp(mid,fade).lerp(tip,.08+.61*u**2+.075*sin(j*12.6));
      return ink.multiplyScalar(.78+.23*sin(PI*s)+.075*cos(u*100+Math.abs(2*s-1)*7));
    },at,row<0?3:low?4:6,row<0?4:low?6:9);
    if(!low&&row===0)b.strand('enamel',prism?0xd4faff:0xffebaa,.002,u=>{
      const p=at(.5,u*.96);p.y+=.002;return p;
    },7,4);
    hinges.push({root,turn:folded-angle,silk:[start,count('silk')],enamel:[quill,count('enamel')]});
  }
  for(let row=0;row<3;row++){
    const n=primary?12:10;
    for(let i=0;i<n;i++){
      const v=i/(n-1),r=row/3;
      const p=primary?V(-.061+.23*v,.012+row*.027+.009*v,-.14+.21*v):
        V(-.06+.424*v,.017+row*.029+.009*v,.008+.064*v);
      const length=(primary?.46+.205*sin(v*2.62):.38+.095*sin(v*PI))*(1-.79*r);
      const angle=primary?-1.18+v*1.32:-1.91+.88*v;
      const folded=primary?-.45+.37*v:-.96+.41*v;
      vane(p,length,angle,(primary?.085:.056)*(1-.35*r),.045-.01*r,i,row,folded);
    }
  }
  // Short coverts on both surfaces close the seam at the leading edge.
  b.bead('silk',prism?0xcabafd:0xffdf99,primary?.089:.16,.034,primary?.046:.041,primary?.169:.203,.042,.058,[0,-.195,0]);
  for(let row=0;row<2;row++){
    const count=primary?7:9;
    for(let j=0;j<count;j++){
      const u=j/(count-1),x=primary?-.039+.24*u:-.063+.387*u;
      const depth=.025+.045*u;
      vane(V(x,.021+.054*row,depth),.214-.09*row,-1.47+.76*u,.056,.048,j,3,-.91+.51*u);
      vane(V(x,-.011-.024*row,depth),.27-.116*row,-1.77+.85*u,.064,-.037,j,-1,-1.03+.55*u);
    }
  }
  // Fold the fan feather by feather. Each rigid vane rotates about the
  // end of its own shaft, sharing the pose with the opposite wing.
  const names=Array.from(b.piles.keys()),mesh=b.finish(new T.Group(),false);
  const buffers=mesh.children.map(({geometry},i)=>{
    const {position,normal}=geometry.attributes;
    return {kind:names[i],position,normal,p:position.array.slice(),n:normal.array.slice()};
  });
  let previous;
  function fold(k){
    if(previous===k)return;
    previous=k;
    for(const {kind,position,normal,p,n} of buffers){
      for(const joint of hinges){
        const [start,end]=joint[kind],a=k*joint.turn,c=cos(a),s=sin(a),{x,z}=joint.root;
        for(let i=start*3;i<end*3;i+=3){
          const dx=p[i]-x,dz=p[i+2]-z;
          position.array[i]=x+c*dx-s*dz;position.array[i+2]=z+s*dx+c*dz;
          normal.array[i]=c*n[i]-s*n[i+2];normal.array[i+2]=s*n[i]+c*n[i+2];
        }
      }
      position.needsUpdate=normal.needsUpdate=true;
    }
  }
  return {mesh,fold};
}

export function flightFeathers(root,{prism=false,low=false,phase=0}={}){
  const spine=root.getObjectByName('Spine')||root;
  const arm=plumage(false,prism,low),hand=plumage(true,prism,low);
  const wings=[-1,1].map((side,i)=>{
    const shoulder=new T.Group();
    shoulder.position.set(side*(prism?.142:.162)+(prism?-.022:0),.603-(spine===root?0:spine.position.y),prism?.088:.104);
    shoulder.scale.x=side;spine.add(shoulder);
    const elbow=i?arm.mesh.clone():arm.mesh,wrist=i?hand.mesh.clone():hand.mesh;
    shoulder.add(elbow);elbow.add(wrist);wrist.position.set(.355,.014,.02);
    return {elbow,wrist};
  });
  return (time,amount)=>{
    const open=T.MathUtils.smoothstep(amount,0,1);
    arm.fold(1-open);hand.fold(1-open);
    const stroke=time*4.28+phase;
    const glide=T.MathUtils.smoothstep(cos(time*.91+.48*phase),.44,.98);
    const amplitude=open*(.61-.49*glide);
    for(let j=0;j<2;j++){
      const {elbow,wrist}=wings[j];
      const beat=stroke+j*.032;
      const lift=.014*sin(time*2.1+phase)+amplitude*sin(beat);
      elbow.rotation.set(-1.39*(1-open)-.07*open+.05*lift,1.36*(1-open)+.04,.023+.317*open+lift,'YZX');
      wrist.rotation.set(.08-.21*lift,-.054+.17*open+.047*cos(beat)*open,.01+.46*amplitude*sin(beat-.93)-.11*open,'YZX');
    }
  };
}
