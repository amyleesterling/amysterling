// Bake the small carvings into one indexed mesh per finish. This keeps the
// number of render calls independent of the number of petals, ribs and jewels.
import * as T from 'three';
import {finishMaterial} from './finishes.js?v=opal5';
import {V,TAU} from '../cretaceous/field.js';

const {sin,cos,PI}=Math;
export const gold=0xf7bb55, champagne=0xffe39a, pearl=0xfff0e4, rose=0xf38bad,
  iris=0x8172ce, teal=0x16b6bb, lake=0x177191, plum=0x722958;
const point=new T.Vector3(),normal=new T.Vector3(),rgb=new T.Color(),up=V(0,1,0);
const basis=new T.Matrix4(),rotation=new T.Quaternion(),angles=new T.Euler(),unit=V(1,1,1);
const segments=new Map();
function shape(name,make){
  if(!segments.has(name))segments.set(name,make());
  return segments.get(name);
}

// Alternating facets at the crown and pavilion keep round and stretched
// jewels legible through a full turn of the carriage.
function cutStone(){
  const vertices=[],indices=[];
  const rings=[[.005,-1,0],[.42,-.68,.5],[.94,-.182,0],[1,.112,.5],[.74,.62,0],[.392,.883,.5],[.018,1,0]];
  const N=10;
  for(const [j,[w,y,rotation]] of rings.entries()){
    for(let i=0;i<N;i++){
      const a=(i+rotation)*TAU/N;
      vertices.push(w*sin(a),y,w*cos(a));
      if(j===0)continue;
      const b=(j-1)*N+i,c=(j-1)*N+(i+1)%N;
      if(j%2)indices.push(b,c,b+N,c,c+N,b+N);
      else indices.push(b,c,c+N,b,c+N,b+N);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}

export class Inlay {
  constructor(low=false){this.low=low;this.piles=new Map()}
  piece(g,finish,tint,pos,rot,scale){
    if(!this.piles.has(finish))this.piles.set(finish,{p:[],n:[],i:[],c:[],uv:[]});
    const {p,n,i,c,uv}=this.piles.get(finish),offset=p.length/3;
    const {position:a,normal:b,uv:tex}=g.attributes;
    if(typeof tint!=='function')rgb.set(tint);
    if(rot?.isQuaternion)rotation.copy(rot);
    else rotation.setFromEuler(angles.set(...(rot||[0,0,0])));
    const size=scale||unit;
    for(let j=0;j<a.count;j++){
      point.fromBufferAttribute(a,j).multiply(size).applyQuaternion(rotation).add(pos);
      normal.fromBufferAttribute(b,j).divide(size).applyQuaternion(rotation).normalize();
      const u=tex?.getX(j)||0,v=tex?.getY(j)||0;
      if(typeof tint==='function')rgb.set(tint(u,v,point));
      p.push(point.x,point.y,point.z);n.push(normal.x,normal.y,normal.z);
      c.push(rgb.r,rgb.g,rgb.b);uv.push(u,v);
      if(!g.index)i.push(offset+j);
    }
    if(g.index)for(const k of g.index.array)i.push(offset+k);
  }
  block(mat,tint,x,y,z,w,h,d,rot){
    this.piece(shape('box',()=>new T.BoxGeometry()),mat,tint,V(x,y,z),rot,V(w,h,d));
  }
  bead(mat,tint,x,y,z,w,h=w,d=w,rot,detail=0){
    const k=detail||(this.low?9:16);
    this.piece(shape('sphere'+k,()=>new T.SphereGeometry(1,k,Math.max(5,k>>1))),mat,tint,V(x,y,z),rot,V(w,h,d));
  }
  gem(tint,x,y,z,w,h,d=w,rot){
    this.piece(shape('brilliant',cutStone),'crystal',tint,V(x,y,z),rot,V(w,h,d));
  }
  ring(mat,tint,x,y,z,r,tube,rot,scale,steps=this.low?24:40){
    const ratio=tube/r,key='ring'+steps+'/'+ratio;
    const g=shape(key,()=>new T.TorusGeometry(1,ratio,this.low?7:10,steps));
    this.piece(g,mat,tint,V(x,y,z),rot,scale?scale.clone().multiplyScalar(r):V(r,r,r));
  }
  rod(mat,tint,a,b,r,end=r,sides=this.low?7:10){
    const dir=b.clone().sub(a),length=dir.length();
    if(length<.00001)return;
    const q=new T.Quaternion().setFromUnitVectors(up,dir.normalize());
    const ratio=end/r;
    const g=shape('stem'+sides+'/'+ratio,()=>new T.CylinderGeometry(ratio,1,1,sides));
    this.piece(g,mat,tint,a.clone().lerp(b,.5),q,V(r,length,r));
  }
  turn(mat,tint,x,y,z,profile,steps=this.low?12:20,scale,rot){
    const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),steps);
    this.piece(g,mat,tint,V(x,y,z),rot,scale);g.dispose();
  }
  strand(mat,tint,r,curve,steps=18,sides=this.low?5:6){
    const line=Array.isArray(curve)?curve:Array.from({length:steps+1},(_,i)=>curve(i/steps));
    const g=new T.TubeGeometry(new T.CatmullRomCurve3(line),steps,r,sides,false);
    this.piece(g,mat,tint,V());g.dispose();
  }
  // A parametric surface with welded normals along closed seams.
  cloth(mat,tint,fn,nx,ny,wrap=false){
    const g=new T.PlaneGeometry(1,1,nx,ny),p=g.attributes.position;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const v=fn(i/nx,1-j/ny);
      p.setXYZ(j*(nx+1)+i,v.x,v.y,v.z);
    }
    g.computeVertexNormals();
    if(wrap){
      const N=g.attributes.normal;
      for(let j=0;j<=ny;j++){
        const a=j*(nx+1),b=a+nx;
        normal.fromBufferAttribute(N,a).add(point.fromBufferAttribute(N,b)).normalize();
        for(const k of [a,b])N.setXYZ(k,normal.x,normal.y,normal.z);
      }
    }
    this.piece(g,mat,tint,V());g.dispose();
  }
  finish(parent,cast=true){
    const group=new T.Group();
    for(const [kind,{p,n,c,i,uv}] of this.piles){
      const geo=new T.BufferGeometry();
      for(const [name,array,size] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]])
        geo.setAttribute(name,new T.Float32BufferAttribute(array,size));
      geo.setIndex(i);geo.computeBoundingSphere();
      const mat=finishMaterial(kind);
      const m=new T.Mesh(geo,mat);
      m.receiveShadow=true;m.castShadow=cast&&kind!=='light';
      group.add(m);
    }
    parent.add(group);this.piles.clear();
    return group;
  }
}

// Repeated pieces such as towers and wheel pairs share their geometry.
export function repeat(parent,source,poses){
  for(const {geometry,material,castShadow} of source.children){
    const instances=new T.InstancedMesh(geometry,material,poses.length);
    poses.forEach(([x,y,z,yaw=0,scale=1],i)=>{
      basis.makeRotationY(yaw).scale(V(scale,scale,scale)).setPosition(x,y,z);
      instances.setMatrixAt(i,basis);
    });
    instances.castShadow=castShadow;instances.receiveShadow=true;parent.add(instances);
  }
  source.removeFromParent();
}

// Rose cut from overlapping cupped petals. Its axis is +Y.
export function bloom(b,x,y,z,r,color=rose,tilt=0){
  const heart=new T.Color(0x8c1645),tip=new T.Color(color),pink=new T.Color(),white=new T.Color(0xffede9);
  const N=b.low?8:13;
  for(let i=0;i<N;i++){
    const theta=i*2.4,f=i/N;
    b.cloth('silk',(u,v)=>pink.copy(heart).lerp(tip,.14+.86*v).lerp(white,.43*v**4),(u,v)=>{
      const a=theta+(u-.5)*2.44;
      const w=r*(.06+f*.27+(.24+.45*f)*v)*(.28+.72*sin(PI*u)**.6);
      const h=r*((.72-.34*f)*v+.14*sin(PI*u)-.16*f);
      return V(x+w*cos(a),y+h*cos(tilt)-w*sin(a)*sin(tilt),z+h*sin(tilt)+w*sin(a)*cos(tilt));
    },b.low?3:5,3);
  }
}

export function pendant(b,x,y,z,r,shade=teal){
  b.turn('gilt',gold,x,y,z,[[.01,-.48],[.49,-.32],[.36,-.14],[.47,0],[.26,.16],[0,.26]],10,V(r,r,r));
  b.gem(shade,x,y-.83*r,z,r*.42,r*.76);
  for(let k=0;k<4;k++){
    const a=k*TAU/4;
    b.strand('gilt',champagne,.046*r,t=>{
      const d=r*(.38+.24*sin(PI*t)-.36*t**4);
      return V(x+d*sin(a),y-r*(.16+t*1.42),z+d*cos(a));
    },7);
  }
  b.bead('light',pearl,x,y-1.62*r,z,r*.12);
}
