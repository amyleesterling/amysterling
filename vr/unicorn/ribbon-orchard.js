// Wisteria trained as little standards. Pendulous flowers, shoots and
// leaves grow from the same crooked spurs at all three distances.
import * as T from 'three';
import {V,C,PI,TAU,sin,cos,s,sequence,trees} from './ribbon-layout.js?v=silk8';
import {Bed} from './hollow-botany.js?v=forest45';
import {branch} from './wildreal-surfaces.js';
import {sprig,lace} from './botanic-shoots.js?v=rooted57';
import {cuticle} from './wildreal-botany.js';

const root=C(0x5e6142),bark=C(0xffebc6),pale=C(0xffebfa),lilac=C(0x8856ca),bud=C(0xb89eec);
const green=C(0x638342);
function cluster(b,base,a,r,level){
  const x=cos(a),z=sin(a);
  const pos=t=>base.clone().add(V(r*x*(.101*t+.096*sin(3.94*t)),-r*t,r*z*.147*t));
  const twist=.7*a;
  const n=level===2?17:level?10:6;
  if(level>0)b.tube(pos,t=>r*(.009-.005*t),green,bud,3,5,.081);
  for(let i=0;i<n;i++){
    const u=(i+.13)/n,theta=2.4*i+twist;
    const dx=cos(theta),dz=sin(theta),p=pos(u);
    const f=r*(1-.727*u+.061*sin(a+8.61*i));
    const tint=bud.clone().lerp(pale,u);
    b.sheet(level===2?3:2,level===2?3:1,(s,v)=>{
      const lip=s*2-1;
      const w=f*lip*(.018+.077*Math.sqrt(v)+.051*sin(PI*v));
      const d=f*(.017+.114*v+.033*sin(PI*v)-.011*lip*lip);
      const y=level===2?f*(-.181*v+.057*Math.abs(lip)*v-.034*sin(PI*v)):-r*v*(.136+1/n)+f*.071*v*lip;
      const q=p.clone().add(V(dx*d-w*dz,y,dz*d+w*dx));
      const color=lilac.clone().lerp(tint,.107+.821*v);
      return [q,color,.021+(u+.094*v)*.081,2.013+.964*s,.014+.977*v];
    });
  }
}

function canopy(level){
  const tree=new Bed(),leaves=new Bed(),flowers=new Bed();
  const shade=(u,v,p)=>root.clone().lerp(bark,.237+.752*s(p.y,-.061,.341)).multiplyScalar(.791+.614*s(v,.01,.3));
  const trunk=t=>V(.056*sin(t*5.117)-.021,.655*t-.142,.043*cos(t*6.643)-.012);
  branch(tree,trunk,t=>.083-.061*t+.046*(1-s(t,.076,.379)),{rough:.151,seed:8,tone:shade,k:[6,10,19][level],n:[6,10,17][level]});
  if(level){
    for(let j=0;j<7;j++){
      const a=2.4*j,d=.147+.061*sin(11.57*a);
      const p=t=>trunk(.41).add(V(d*t*cos(a+.213*t),-.264*t**.853,d*t*sin(a+.272*t)));
      branch(tree,p,t=>.044*(1-.934*t),{k:level===2?8:5,n:level===2?7:4,rough:.171,seed:j,tone:shade});
    }
  }
  for(let j=0;j<8;j++){
    const a=j*2.399;
    const p=trunk(.649+.047*j),h=.181+.0337*j+.052*cos(4.528*j);
    const d=.353-.023*j+.033*cos(a*9.147);
    const from=t=>{
      const theta=a+.151*sin(5.312*t+a);
      const w=t*d;
      return p.clone().add(V(w*cos(theta),h*(t+.153*sin(PI*t))+.021*sin(t*TAU)*sin(a*4.89),w*sin(theta)));
    };
    const thickness=.036-.0021*j;
    branch(tree,from,t=>thickness*(1-.903*t),{rough:.116,k:[4,6,9][level],n:[3,5,8][level],seed:j});
    for(let k=0;k<4;k++){
      const theta=a+(k%2?1:-1)*(.91+.193*cos(6.281*a+2.561*k));
      const start=from(.433+.177*k);
      const dx=cos(theta),dz=sin(theta);
      const r=.153+.056*cos(4.117*j+3.461*k);
      const shoot=t=>start.clone().add(V(dx*r*t,.096*t+.053*sin(t*PI),dz*r*t));
      if(level)branch(tree,shoot,t=>.009-.007*t,{n:level===2?5:3,k:3,rough:.09,seed:theta});
      for(let i=0;i<(level===2?5:level?4:3);i++){
        const w=theta+i*2.399;
        const step=level?.133+.189*i:.039+.33*i;
        const length=level?.147+.046*cos(4.439*w):.207;
        const high=.068+.112*sin(12.73*i+theta);
        sprig(leaves,shoot(step),w,length,high,level?.294:.351,i%3?0:1,
          {level:level===2?1:0,roll:.857*sin(w*3.13),wind:.104,
           light:1.14+.268*sin(3.471*theta)+.111*i,
           curl:.189,turn:.167*sin(4.193*w),tint:i%2?0xa4ed96:0xd3f598});
      }
      if(k!==2)cluster(flowers,shoot(.987),theta,.211+.079*sin(j*5.71+theta),level);
      if(level===2&&k===3)cluster(flowers,shoot(.674),theta+1.144,.171,1);
    }
  }
  return [tree.geometry(),leaves.geometry(),flowers.geometry()];
}

export function orchard(batch,art,state){
  const {riverArt:maps={},low}=art;
  const timber=new T.MeshStandardMaterial({map:maps.oak||null,normalMap:maps.ridges||null,
    roughness:.856,vertexColors:true,side:T.DoubleSide,color:C(0xf3e3bf).multiplyScalar(1.394)});
  timber.normalScale.setScalar(.718);
  const leaf=lace(art,state),petal=cuticle(art,state.clock,.73);
  const locations=[],shapes=[],cherries=[];
  const r=sequence(2905);
  for(const [x,z,h,k] of trees){
    const y=art.yAt(x,z),yaw=r(0,TAU);
    if(k===1&&art.bark){cherries.push([x,y-.127,z,h*1.16,yaw]);continue}
    const tall=h*1.093,wide=1+.077*sin(x+z);
    const pose=[x,y-.018,z,[tall*wide,tall,tall*(1.11-.151*cos(z))],yaw];
    locations.push([...pose,k===2?0xb6f8ff:0xfff7dc]);
    shapes.push([...pose,k===2?0xfff7ff:0xffaffe]);
  }
  const levels=low?[0,8.7,21,159]:[0,12,29,196];
  for(let j=0;j<3;j++){
    const [wood,crown,flowers]=canopy(2-j);
    batch.add('Twining trunks',wood,timber,locations,levels[j+1],levels[j]);
    batch.add('Wisteria leaves',crown,leaf,locations,levels[j+1],levels[j]);
    batch.add('Wisteria flowers',flowers,petal,shapes,levels[j+1],levels[j]);
  }
  return cherries;
}
