import * as T from 'three';
import {V,TAU} from '../cretaceous/field.js';
import {pastry} from './crown.js?v=castle1';
import {Inlay} from './ornaments.js?v=opal5';

const {sin,cos,PI}=Math;
const finish='enamel';
function leaf(b,p,direction=1){
  b.cloth(finish,(u,v)=>new T.Color(0x306724).lerp(new T.Color(0xbbe845),.66*v+.28*u),
    (u,v)=>p.clone().add(V(direction*.126*v,.052*sin(2*v)-.016*v+.022*Math.abs(u-.5),
      .049*(2*u-1)*sin(PI*v)**.72)),4,7);
  b.strand(finish,0xabcc60,.002,u=>p.clone().add(V(direction*.125*u,.052*sin(2*u)-.016*u,0)),7,4);
}

// Give stone fruits a shallow seam, a dimply blush and a short bent stem.
// The stem points away from the nostrils when the treat reaches the lips.
function orchard(b,kind,tint){
  const pear=kind==='pear',mango=kind==='mango',apple=kind==='apple',plum=kind==='plum';
  const r=pear?.108:mango?.106:plum?.089:.124,h=pear?.15:mango?.152:plum?.106:.121;
  const skin=new T.Color(tint);
  const warm=new T.Color(pear?0xfce15c:mango?0xee4139:plum?0xe27bac:apple?0xfaac39:0xed4064);
  const paint=(u,v)=>{
    const a=TAU*u,blush=Math.max(0,sin(a+.44)*.4+v*.53+.07*cos(a*31+v*47));
    return skin.clone().lerp(warm,blush).multiplyScalar(.75+.38*v);
  };
  b.cloth(finish,paint,(u,v)=>{
    const a=TAU*u,w=PI*v,c=cos(w);
    const cheek=sin(w)**(apple?.83:.94),seam=!apple&&!pear&&!mango?.129*Math.pow(Math.max(0,cos(a)),65):0;
    const width=r*cheek*(1-seam+(pear?.33*c:apple?-.15*c:.034*sin(a*3))+.014*cos(5*a));
    const dimple=(apple?.042:pear?.006:.022)*Math.exp(-((1-v)**2)*90);
    return V(width*sin(a)+(mango?.039*c*c:0),-h*c-dimple+.015*Math.exp(-v*v*80),width*cos(a)*(mango?.77:.98));
  },28,20,true);
  const p=V(mango?.038:0,h-.04,0),end=p.clone().add(V(.027,apple||pear?.112:.082,.007));
  b.strand(finish,0x765531,.007,[p,p.clone().add(V(.003,.043,0)),end],7);
  leaf(b,end,-1);
}
function cherries(b){
  const joint=V(.016,.168,0);
  for(const d of [-1,1]){
    const p=V(.068*d,.014*d-.032,-.023*d);
    b.bead(finish,d<0?0xb11139:0xe73340,p.x,p.y,p.z,.073,.079,.073,[0,0,.15*d],18);
    b.strand(finish,0x66862d,.005,[p,V(.043*d,.101,0),joint],7);
  }
  leaf(b,joint);
}
function berries(b,kind,tint){
  if(kind==='blueberry'){
    for(let k=0;k<3;k++){
      const a=k*TAU/3,x=.065*sin(a),z=.061*cos(a),y=k*.034-.042;
      b.bead(finish,[0x3846ae,0x505dcc,0x6b7edf][k],x,y,z,.067,.068,.065,null,14);
      for(let j=0;j<5;j++){
        const v=TAU*j/5;
        b.bead(finish,0x292968,x+.014*cos(v),y+.065,z+.014*sin(v),.01,.012,.009,null,6);
      }
    }
  }else if(kind==='sea grape'){
    // Sea grapes grow in slender, branching strings.
    for(const side of [-1,1]){
      const shoot=t=>V(side*(.006+.081*t),-.14+.262*t,.035*sin(t*3+side));
      b.strand(finish,0x389968,.008,shoot,9);
      for(let i=0;i<18;i++){
        const t=(i+1)/18,p=shoot(t),a=i*2.4;
        b.bead(finish,[tint,0x4dbb91,0x90ef7d][i%3],p.x+.03*cos(a),p.y,p.z+.03*sin(a),.025);
      }
    }
    return;
  }else{
    const golden=kind==='cloudberry';
    for(let j=0;j<4;j++){
      const n=[5,8,9,6][j],width=[.043,.072,.08,.05][j];
      for(let i=0;i<n;i++){
        const a=(i+j*.51)*TAU/n;
        const color=new T.Color(tint).lerp(new T.Color(golden?0xff7109:0xff5283),.26+.2*sin(a+j));
        b.bead(finish,color,width*cos(a),-.085+j*.057,width*sin(a),.039,.04,.039,null,9);
      }
    }
  }
  leaf(b,V(.006,.075,0));
}

// All of a fruit's skin, leaves and seeds share one draw call.
export function treat(root,{food,color}){
  if(food==='doughnut'){
    const d=pastry(color);root.add(d);return d;
  }
  const b=new Inlay();
  if(food==='cherry')cherries(b);
  else if(food.endsWith('berry')||food==='sea grape')berries(b,food,color);
  else orchard(b,food,color);
  return b.finish(root);
}
