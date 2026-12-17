// Tilable scans and original materials for Wildrose Falls. The source
// list, colour spaces and authors are in assets/wildreal/SOURCES.md.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,PI,TAU,s,cos,sin,max,min,abs} from './wildrose-plan.js?v=falls11';

const albedo=['trout','understory','oak','timber','granite','turf','soil','hemp','heartwood'];
const data=['ridges','grain','granite-normal','lay','current','veins'];
export async function riverArt(textures){
  const maps={};
  await Promise.all([...albedo,...data].map(async name=>{
    const t=await textures.loadAsync('assets/wildreal/'+name+'.webp');
    t.wrapT=t.wrapS=T.RepeatWrapping;
    if(albedo.includes(name))t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=4;
    maps[name]=t;
  }));
  return maps;
}

const up=V(0,1,0),east=V(1,0,0);
export const colour=(tone,light=1)=>C(tone).multiplyScalar(light);
export const spline=(nodes,closed=false)=>{
  const q=new T.CatmullRomCurve3(nodes.map(p=>p.isVector3?p:V(...p)),closed);
  q.arcLengthDivisions=nodes.length*13;
  return t=>q.getPointAt(t);
};
export const line=(from,to)=>t=>from.clone().lerp(to,t);
export const loop=(p,y,r)=>t=>p.clone().add(V(r*cos(TAU*t),y,r*sin(TAU*t)));
const white=C(0xffffff);

// Parallel-transported sections follow a branch through tight curves
// without flipping grain direction or twisting the texture at its tips.
export function branch(b,path,radius,opts={}){
  const {n=13,k=9,tone=white,rough=.048,lay=false,seed=1,cap,
    span=1,scale=.84,axis=up,squash=1}=opts;
  const rings=[],rotation=new T.Quaternion();
  let normal,last,d=0;
  const r0=typeof radius==='number'?radius:radius(0);
  const wrap=lay?1:max(1,Math.round(r0*TAU/scale));
  for(let j=0;j<=k;j++){
    const v=j/k,p=path(v),r=typeof radius==='number'?radius:radius(v);
    const t=path(min(1,v+.001)).sub(path(max(0,v-.001))).normalize();
    if(j){
      d+=p.distanceTo(rings[j-1].p);
      normal.applyQuaternion(rotation.setFromUnitVectors(last,t));
    }else normal=(abs(axis.dot(t))>.95?east:axis).clone().cross(t).normalize();
    const binormal=t.clone().cross(normal).normalize();
    normal.copy(binormal).cross(t).normalize();
    rings.push({p,r,d,a:normal.clone(),b:binormal,t});
    last=t;
  }
  const surface=(q,u,v)=>{
    const a=u*TAU;
    let h=1+rough*(.471*sin(a*3+seed+.914*v)+.681*cos(a*5-2.116*v)+.37*sin(a*11+6.131*v));
    if(lay)h+=.047*cos(3*a-TAU*3*q.d/span);
    const o=q.p.clone().addScaledVector(q.a,q.r*h*cos(a)).addScaledVector(q.b,q.r*h*sin(a)*squash);
    const c=typeof tone==='function'?tone(v,u,o):tone;
    return [o,c,0,u*wrap+.13*seed,q.d/span+.171*seed];
  };
  b.sheet(n,k,(u,v)=>surface(rings[Math.round(k*v)],u,v),true,true);
  if(!cap)return;
  for(const end of [0,1]){
    const q=rings[end*k];
    cap.sheet(n,2,(u,v)=>{
      const p=surface(q,u,end)[0].lerp(q.p,1-v);
      return [p,white,0,.5+.484*v*cos(u*TAU),.5+.484*v*sin(u*TAU)];
    },true,end===0);
  }
}

// One draw per surface in a culling group. No canvas repaint or run-time
// texture decoding on the frame loop.
export class Joinery {
  wood=new Bed();bark=new Bed();end=new Bed();rope=new Bed();iron=new Bed();stone=new Bed();
  constructor(art){this.maps=art.riverArt||{};this.low=art.low}
  cable(path,radius,n,k,tone=white){
    branch(this.rope,path,radius,{lay:true,n,k,tone,rough:.013,span:radius*9.13});
  }
  finish(parent,id){
    const maps=this.maps,all=[];
    const apply=(b,suffix,diffuse,detail,bump,color,roughness,metalness=0)=>{
      if(!b.growth.length)return;
      const normalMap=maps[detail]||null;
      const mat=new T.MeshStandardMaterial({map:maps[diffuse]||null,vertexColors:true,normalMap,
        roughness,metalness,color,side:T.DoubleSide});
      if(normalMap)mat.normalScale.setScalar(bump);
      if(diffuse==='heartwood'){mat.bumpMap=mat.map;mat.bumpScale=.003}
      const m=b.build(parent,id+suffix,mat);m.receiveShadow=true;
      all.push(m);
    };
    apply(this.bark,'','oak','ridges',.933,colour(0xfff9ea,1.448),.87);
    apply(this.end,' · cut ends','heartwood',null,0,0xffffff,.707);
    apply(this.wood,' · planks','timber','grain',.837,colour(0xffebd9,1.434),.724);
    apply(this.iron,' · fastenings','timber','grain',.317,colour(0xefdbb4,1.61),.491,.371);
    apply(this.stone,' · granite','granite','granite-normal',.746,0xe9e6e2,.867);
    apply(this.rope,' · hemp','hemp','lay',.919,0xfff9ed,.891);
    return all;
  }
}

// Bevelled square section with physical grain along the entire board.
// y is a normal to the tread. Its handedness follows both bridge axes.
export function beam(b,a,z,width,depth,y,tone=white,style={}){
  const {tile=.834,seed=0,steps=3,bevel=min(width,depth)*.117}=style;
  const d=z.clone().sub(a),l=d.length();
  const x=y.clone().cross(d).normalize();
  y=d.clone().cross(x).normalize();
  const h=width*.5-bevel,k=depth*.5-bevel;
  const xy=[];
  for(let i=0;i<4;i++){
    const dx=i===0||i===3?1:-1,dy=i<2?1:-1;
    for(let j=0;j<3;j++){
      const theta=(i+j*.5)*PI*.5;
      const r=bevel*(.947+.081*cos(theta*2.93+seed));
      xy.push([dx*h+r*cos(theta),dy*k+r*sin(theta)]);
    }
  }
  const toWorld=(px,py,v)=>a.clone().addScaledVector(d,v).addScaledVector(x,px).addScaledVector(y,py);
  const section=(u,v)=>{
    const [px,py]=xy[Math.round(12*u)%12];
    const wear=1+.009*sin(v*11+seed+3*TAU*u);
    const tint=tone.clone().multiplyScalar((.74+.26*s(py,-depth*.5,depth*.431))*(.934+.066*sin(PI*v)));
    return [toWorld(px*wear,py*wear,v),tint,0,u*2*(width+depth)/tile+.341*seed,v*l/tile+.061*seed];
  };
  b.sheet(12,steps,section,true,true);
  for(const v of [0,1]){
    b.sheet(12,1,(u,w)=>{
      const point=section(u,v)[0].lerp(toWorld(0,0,v),1-w);
      return [point,tone,0,.5+.491*w*cos(TAU*u),.5+.491*w*sin(TAU*u)];
    },true,v===0);
  }
}
