// Tiled hips rise at each corner. The bracket arms support the broad
// overhang of the roof, leaving the promenade open to the garden.
import {V,C,TAU,sin,cos,PI,pow,lerp} from './court-plan.js?v=cloud13c';
export const red=0xbd2f23,wine=0x772229,ink=0x213242,teal=0x237876,blue=0x205273;
export const gold=0xffc257,linen=0xffe6bc,stone=0xe2d0bd,cedar=0x602e21;
export function lantern(b,x,y,z,r,plain=false){
  b.turn('silk',0xe93d1e,x,y,z,[[.47,-.94],[.91,-.67],[1,-.13],[1,.31],[.81,.71],[.43,.91]],10,V(r,r,r));
  for(const k of [-1,1])b.rod('gilt',gold,V(x,y+k*.817*r,z),V(x,y+k*.993*r,z),.529*r,.481*r,8);
  b.rod('silk',red,V(x,y-.971*r,z),V(x,y-1.82*r,z),.047*r,.143*r,5);
  b.bead('light',gold,x,y-1.217*r,z,.17*r,.141*r,.171*r,null,6);
  if(plain)return;
  for(let j=0;j<8;j++){
    const a=TAU*j/8;
    b.strand('gilt',gold,.027*r,t=>{
      const d=(.571+.441*sin(t*PI))*r;
      return V(x+d*cos(a),y+r*(1.733*t-.867),z+d*sin(a));
    },6,4);
  }
}
export function canopy(b,{x,z,y,r,inner,high,n=8,shade=teal,low}){
  const w=PI/n;
  const tile=C(shade),cavity=C(ink);
  const roof=(i,u,t)=>{
    const a=i*2*w,offset=2*u-1;
    const width=lerp(r,inner,t);
    const radial=width*cos(w),side=width*offset*sin(w);
    const lip=pow(offset,4)*r*.091*(1-t)**2;
    const lift=high*t**1.71+lip+.16*pow(1-t,4);
    return V(x+radial*sin(a)+side*cos(a),y+lift,z+radial*cos(a)-side*sin(a));
  };
  const strips=low?9:15;
  for(let j=0;j<n;j++){
    b.cloth('slate',(u,v)=>tile.clone().lerp(cavity,.51*(.5+.5*cos(u*strips*TAU))),
      (u,v)=>roof(j,u,v),strips*2,low?5:9);
    b.cloth('wood',cedar,(u,v)=>roof(j,u,v).add(V(0,-.19,0)),12,5);
    for(const t of [0,1]){
      b.cloth('wood',red,(u,f)=>roof(j,u,t).add(V(0,-.223*f,0)),12,1);
      b.strand('gilt',gold,.067,u=>roof(j,u,t),11,6);
    }
    b.strand('wood',red,.131,u=>roof(j,u,.026).add(V(0,-.29,0)),14,6);
    b.strand('gilt',gold,.049,u=>roof(j,u,.031).add(V(0,-.416,0)),14,6);
    for(let k=0;k<strips;k++){
      const u=(k+.5)/strips;
      b.strand('slate',k%2===0?shade:blue,.077,t=>roof(j,u,t),low?5:9,5);
      const p=roof(j,u,0);
      b.bead('gilt',gold,p.x,p.y,p.z,.069,.069,.069,null,5);
    }
    b.strand('gilt',gold,.131,t=>roof(j,0,t).add(V(0,.091,0)),11,7);
    const a=j*2*w-w,p=roof(j,0,0);
    b.strand('gilt',gold,.119,t=>p.clone().add(V(.43*t*sin(a),.071+.611*t*t,.43*t*cos(a))),7,6);
    b.gem(blue,p.x+.43*sin(a),p.y+.704,p.z+.43*cos(a),.141,.261);
    b.rod('gilt',gold,p,p.clone().add(V(0,-1.171,0)),.037);
    lantern(b,p.x,p.y-1.413,p.z,.313,low);
  }
}
export function column(b,x,z,start,end,r=.321){
  const h=end-start;
  b.turn('stone',stone,x,start,z,[[1.67*r,0],[1.67*r,.171],[1.39*r,.251],[1.23*r,.431],[1.04*r,.483]],9);
  b.rod('wood',red,V(x,start+.43,z),V(x,end,z),r,r*.931,11);
  for(const top of [.47,.617,h-.943,h-.411,h-.239]){
    b.rod('gilt',gold,V(x,start+top,z),V(x,start+top+.079,z),r*1.077,r*1.077,9);
  }
  for(let k=0;k<3;k++){
    const a=.33*k,dy=.247*(k-3);
    b.block('wood',k===1?blue:red,x,end+dy,z,.841+a,.191,1.417+.61*k);
    b.block('wood',k===1?teal:red,x,end+dy+.067,z,1.43+.61*k,.167,.86+a);
  }
}
export function pinnacle(b,x,y,z){
  b.turn('gilt',gold,x,y,z,[[1.07,-.36],[.91,.14],[.441,.38],[.367,1.01],[.213,1.71],[.061,2.981]],16);
  for(let j=0;j<5;j++)b.bead('gilt',gold,x,y+.61+.341*j,z,.71-.093*j,.141,.71-.093*j,null,9);
  b.gem(teal,x,y+2.619,z,.239,.513);
}
