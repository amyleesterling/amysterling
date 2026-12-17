// Queenie's bind pose is authored in thousandths of her height, in a
// plane facing +Z. Bone bases and skin vertices share that coordinate
// system. Conversion to the game's metres happens only at the boundary.
import * as T from 'three';
export const U=.000552,TAU=2*Math.PI;
export const V=(...p)=>new T.Vector3(...p),C=n=>new T.Color(n);
export const {sin,cos,PI,sqrt,abs,pow,max,min,atan2,hypot}=Math;
export const {smoothstep:s,lerp,clamp}=T.MathUtils;
export const sides=[-1,1];
export const ruby=C(0xe31829),rose=C(0xff4541),wine=C(0x92112a),orange=C(0xff7534);
export const peach=C(0xffaf6d),ivory=C(0xffdda5),milk=C(0xfff4df),pink=C(0xff6957);
export const gold=C(0xffac42),saffron=C(0xffd36f),aqua=C(0x17a8b2),bronze=C(0xa84a10);
export const finish={enamel:0,pearl:1,gilt:2,stone:3,iris:4,mouth:5,lip:6};

export class Sculpt {
  bones=[];point=[];color=[];uv=[];coat=[];bind=[];weight=[];index=[];
  seams=[];lids=[];
  constructor(low){
    this.low=low;
    this.body=this.joint('Queenie',null,0,427,0);
  }
  joint(name,parent,x,y,z){
    const b=new T.Bone();
    b.name=name;
    b.base=V(x,y,z);
    b.idInSkin=this.bones.length;
    this.bones.push(b);
    b.position.copy(b.base);
    if(parent){b.position.sub(parent.base);parent.add(b)}
    b.position.multiplyScalar(U);
    return b;
  }
  // A row is a surface cross-section. The last two optional vectors
  // describe a moving eyelid's closed and halfway poses in bind space.
  sheet(joint,style,n,m,fn,wrap=false,flip=false){
    const start=this.coat.length,stride=n+1;
    const upper=joint.parent?.idInSkin??joint.idInSkin;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m,k=this.coat.length;
      const [p,c,chart,blend=1,shut,half]=fn(u,v);
      this.point.push(U*p.x,U*p.y,U*p.z);
      this.color.push(c.r,c.g,c.b);
      this.uv.push(chart?.[0]??u,chart?.[1]??v);
      this.coat.push(style);
      this.bind.push(joint.idInSkin,upper,0,0);
      this.weight.push(blend,1-blend,0,0);
      if(shut)this.lids.push([k,shut.clone().sub(p).multiplyScalar(U),
        half.clone().addScaledVector(p,-.5).addScaledVector(shut,-.5).multiplyScalar(U)]);
      if(!i||!j)continue;
      const a=k-stride-1,b=a+1,d=k-1;
      if(flip)this.index.push(a,d,b,d,k,b);else this.index.push(a,b,d,b,k,d);
    }
    if(wrap)for(let i=0;i<=m;i++)this.seams.push([start+i*stride,start+i*stride+n]);
  }
  oval(joint,style,o,r,tint,n=10,m=6){
    const c=typeof tint==='function'?tint:()=>tint;
    this.sheet(joint,style,n,m,(u,v)=>{
      const a=u*TAU,b=(v-.5)*PI*.9997;
      return [V(r.x*sin(a)*cos(b),r.y*sin(b),r.z*cos(a)*cos(b)).add(o),c(u,v)];
    },true);
  }
  pearl(joint,p,r){
    const n=r>19?this.low?10:18:r>9?this.low?7:10:this.low?5:7;
    this.oval(joint,finish.pearl,p,V(r,r,r),(_,v)=>peach.clone().lerp(milk,.554+.446*v),n,Math.ceil(n*.623));
  }
  // Centreline sweep with parallel-transported tangent frame.
  tube(joint,style,path,width,tint,n=7,m=9,depth=1){
    const rows=[];
    let w=V(0,0,1);
    for(let i=0;i<=m;i++){
      const v=i/m,p=path(v);
      const tangent=path(min(1,v+.0003)).sub(path(max(0,v-.0003))).normalize();
      if(abs(w.dot(tangent))>.96)w=abs(tangent.x)<.91?V(1,0,0):V(0,1,0);
      const u=w.clone().cross(tangent).normalize();
      w=tangent.clone().cross(u).normalize();
      rows.push({p,u,w,r:typeof width==='number'?width:width(v)});
    }
    this.sheet(joint,style,n,m,(u,v)=>{
      const f=rows[Math.round(m*v)];
      const p=f.p.clone().addScaledVector(f.u,f.r*cos(TAU*u)).addScaledVector(f.w,f.r*depth*sin(TAU*u));
      return [p,typeof tint==='function'?tint(v,u):tint];
    },true);
  }
  build(material){
    const g=new T.BufferGeometry(),vec=V(),sum=V();
    const attr=(name,data,size,A=T.Float32BufferAttribute)=>g.setAttribute(name,new A(data,size));
    attr('position',this.point,3);attr('color',this.color,3);attr('uv',this.uv,2);
    attr('finish',this.coat,1);attr('skinWeight',this.weight,4);
    attr('skinIndex',this.bind,4,T.Uint16BufferAttribute);
    g.setIndex(this.index);
    g.computeVertexNormals();
    const n=g.attributes.normal;
    for(let i=0;i<n.count;i++)if(vec.fromBufferAttribute(n,i).lengthSq()<.64){
      vec.fromBufferAttribute(n,i>0?i-1:i+1);
      n.setXYZ(i,vec.x,vec.y,vec.z);
    }
    for(const [a,b] of this.seams){
      sum.fromBufferAttribute(n,a).add(vec.fromBufferAttribute(n,b)).normalize();
      n.setXYZ(a,sum.x,sum.y,sum.z);n.setXYZ(b,sum.x,sum.y,sum.z);
    }
    g.morphTargetsRelative=true;
    g.morphAttributes.position=['Lull','Lid arc'].map((name,j)=>{
      const delta=new Float32Array(this.point.length);
      for(const record of this.lids)record[1+j].toArray(delta,3*record[0]);
      const a=new T.BufferAttribute(delta,3);a.name=name;return a;
    });
    // Re-evaluate the normal field over the moving lids. Stretching
    // a single row of open-eye normals would give a streak at closure.
    const p=g.attributes.position,rest=p.array.slice(),original=n.array.slice();
    const poses=[];
    for(const k of [1,2]){
      for(const [i,shut,curve] of this.lids){
        vec.fromArray(rest,i*3).addScaledVector(shut,k===1?1:.5);
        if(k===2)vec.add(curve);
        p.setXYZ(i,vec.x,vec.y,vec.z);
      }
      g.computeVertexNormals();
      poses.push(n.array.slice());
    }
    n.array.set(original);p.array.set(rest);
    g.morphAttributes.normal=poses.map((posed,k)=>{
      const delta=new Float32Array(original.length);
      for(const [i] of this.lids)for(let j=i*3;j<i*3+3;j++){
        delta[j]=posed[j]-(k===0?original[j]:.5*(original[j]+poses[0][j]));
      }
      return new T.BufferAttribute(delta,3);
    });
    this.body.updateMatrixWorld(true);
    const mesh=new T.SkinnedMesh(g,material);
    mesh.name='Queenie';
    mesh.add(this.body);
    mesh.bind(new T.Skeleton(this.bones));
    mesh.frustumCulled=false;
    return mesh;
  }
}
