// Pierced gold work. Each of the five upright shells is a spray of
// cupped petals, carried by a rolled band and a pair of curling tendrils.
import {V,C,PI,TAU,sin,cos,abs,sqrt,max,s,lerp,sides,finish,gold,saffron,aqua,bronze} from './queen-form.js?v=queen60';
const {gilt,stone}=finish;
const glaze=(v,u)=>gold.clone().lerp(saffron,.58*(.5+.5*cos(TAU*u))).lerp(bronze,.213);
const base=a=>747+36*cos(a)**2;
const turn=(a,h,r=1)=>V(239*sin(a)*r,base(a)+h,167*cos(a)*r);
function gem(b,o){
  // Three stepped cuts around an oval brilliant with a tapered north end.
  const edge=(u,r,z)=>{
    const a=u*TAU,t=cos(a),w=37*(1-.395*t-.177*t*t);
    return V(r*w*sin(a),837+r*(47*t+6*t*t),206+z-.087*r*47*t);
  };
  const bands=[[1,-7],[1.017,0],[.729,15],[.577,18],[.001,18]];
  const n=16;
  const colors=[C(0x008baf),C(0x04ded7),C(0x00698f),C(0x71fff3),aqua];
  for(let j=1;j<bands.length;j++)for(let i=0;i<n;i++){
    const vert=(k,l)=>edge((i+k+.5*(j+l))/n,...bands[j+l]);
    const tint=colors[(i*3+j*2)%colors.length].clone().multiplyScalar(.73+.371*sin(i*7+j*13));
    b.sheet(o,stone,1,1,(u,v)=>[vert(u,-v),tint]);
  }
  b.tube(o,gilt,t=>edge(t,1.087,-2),6.07,glaze,7,b.low?24:36);
  b.tube(o,gilt,t=>edge(t,1.081,-11),8.01,glaze,7,b.low?24:36);
}
export function tiara(b){
  const o=b.joint('Pearl tiara',b.body,0,756,0),low=b.low;
  const rings=[[.854,-21],[.932,-26],[.982,-18],[1,-7],[1.014,3],[.976,12],[.937,14],[.911,2],[.853,-22]];
  b.sheet(o,gilt,low?49:72,rings.length-1,(u,v)=>{
    const [r,h]=rings[Math.round(v*(rings.length-1))],a=TAU*u;
    return [turn(a,h,r),gold.clone().lerp(bronze,.237+.42*cos(TAU*v)**2)];
  },true);
  b.tube(o,gilt,t=>turn(TAU*t,5,1.014),6.18,glaze,7,low?49:74);
  // Upper and lower scrolls leave true holes between the panels.
  const angles=[0,.642,1.363,2.248,PI,TAU-2.248,TAU-1.363,TAU-.642];
  const heights=[155,129,87,74,84,74,87,129];
  for(const [i,a] of angles.entries()){
    const next=angles[i+1]??TAU,h=heights[i],end=heights[(i+1)%angles.length];
    const front=i===0||i===1||i===7;
    const sections=low?11:19;
    b.tube(o,gilt,t=>{
      const u=lerp(a,next,t);
      const lift=lerp(h,end,t)*(.811-.462*sin(PI*t)**.69);
      return turn(u,lift,1.049+lift*.00129);
    },v=>5.78+2.03*sin(PI*v),glaze,6,sections);
    b.tube(o,gilt,t=>{
      const lift=9+Math.min(end,h)*.313*(sin(PI*t)**.844);
      return turn(lerp(a,next,t),lift,1.018+.0015*lift);
    },4.91,glaze,6,sections);
    const petals=i===0?5:3,k=(petals-1)*.5;
    // Build the pair of gold lips and recessed enamel between each pair.
    for(let j=-k;j<=k;j++){
      const angle=(j/k)*(i===0?.609:.513);
      const stem=(v,u)=>{
        const f=(2*u-1)*(.019+1.24*sin(PI*v)**.537*(.729+.53*v));
        const len=(h-6)*(1-.17*abs(j/k));
        const d=cos(angle)*v*len-sin(angle)*f*19;
        const lateral=sin(angle)*v*len+cos(angle)*f*(i===0?25:24);
        const yaw=a+lateral/(244-64*sin(a)**2);
        const hollow=sin(PI*u)**.713*sin(PI*v)**.63;
        return turn(yaw,6+d,1.044+d*.001263-.076*hollow);
      };
      b.sheet(o,gilt,low?4:7,low?9:15,(u,v)=>{
        const c=gold.clone().lerp(bronze,.639*sin(u*PI)).lerp(saffron,s(v,.832,1)*.472);
        return [stem(v,u),c];
      });
      for(const u of [0,1])b.tube(o,gilt,t=>stem(t,u),v=>3.04+1.27*sin(v*PI),glaze,low?4:5,low?8:14);
    }
    const r=i===0?23.3:front?21.7:19.4;
    const p=turn(a,h+26,1.046+h*.001273);
    b.tube(o,gilt,t=>turn(a,h-6+25*t,1.047+h*.001273),t=>7+7*t,glaze,7,3);
    b.oval(o,gilt,p.clone().add(V(0,-r*.964,0)),V(r*1.07,r*.411,r*1.024),glaze,13,6);
    b.pearl(o,p,r);
  }
  // The central drop has a raised bezel and a real faceted table.
  gem(b,o);
  return o;
}
