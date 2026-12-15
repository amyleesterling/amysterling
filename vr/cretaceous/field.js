import * as T from 'three';

export const V = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const C = c=>new T.Color(c);
export const TAU = 2*Math.PI;
let seed=6442;
export const rand=(a=0,b=1)=>a+(b-a)*((seed=seed*16807%2147483647)-1)/2147483646;
export const smooth=(x,a=0,b=1)=>T.MathUtils.smoothstep(x,a,b);
export const mix=T.MathUtils.lerp;
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
export function add(parent,geometry,material,cast=false,receive=true){
  const m=new T.Mesh(geometry,material);
  m.castShadow=cast;m.receiveShadow=receive;parent.add(m);return m
}
export function meshes(g){
  const a=[];g.traverse(n=>{if(n.isMesh)a.push(n)});return a
}
export function texture(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  paint(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
export function halo(stops){
  return texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    for(const [at,alpha] of stops)g.addColorStop(at,'rgba(255,255,255,'+alpha+')');
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
}
const soft=halo([[0,1],[.4,.74],[.7,.25],[1,0]]);
const plane=new T.PlaneGeometry();
export function shadow(p,x,y,z,w,d,alpha){
  const m=add(p,plane,new T.MeshBasicMaterial({color:0x1d1007,map:soft,opacity:alpha,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),false,false);
  m.rotation.x=-Math.PI/2;m.scale.set(w,d,1);m.position.set(x,y,z);m.renderOrder=1;return m
}

// Accumulate curved, shaded botanical surfaces into one indexed mesh per material.
export class Garden {
  positions=[]; colors=[]; indices=[];
  grid(cols,rows,fn){
    const start=this.positions.length/3;
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const [v,c]=fn(i/cols,j/rows);
      this.positions.push(v.x,v.y,v.z);this.colors.push(c.r,c.g,c.b);
      if(i&&j){
        const k=start+j*(cols+1)+i,l=k-cols-1;
        this.indices.push(l-1,k-1,k,l-1,k,l)
      }
    }
  }
  stem(a,b,r1,r2,base,tip=base,n=5){
    const axis=b.clone().sub(a).normalize();
    const u=V().crossVectors(axis,Math.abs(axis.x)<.8?V(1):V(0,1)).normalize(),v=V().crossVectors(axis,u);
    this.grid(n,1,(s,t)=>{
      const r=mix(r1,r2,t);
      return [a.clone().lerp(b,t).addScaledVector(u,r*Math.cos(TAU*s)).addScaledVector(v,r*Math.sin(TAU*s)),C(base).lerp(C(tip),t)]
    })
  }
  blade(root,az,len,lift,arc,width,base,tip,steps=6,cup=.18){
    const dir=V(Math.sin(az),0,Math.cos(az)),side=V(-dir.z,0,dir.x);
    this.grid(2,steps,(s,t)=>{
      const w=width*Math.pow(Math.sin(Math.PI*t),.7),p=root.clone().addScaledVector(dir,len*t).addScaledVector(side,(s*2-1)*w);
      p.y+=lift*t+Math.sin(t*Math.PI)*arc+Math.abs(2*s-1)*w*cup;
      return [p,C(base).lerp(C(tip),Math.sqrt(t)).multiplyScalar(s===.5?1.12:.9)]
    })
  }
  build(p,cast=false,mat){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    geo.setIndex(this.indices);geo.computeVertexNormals();
    return add(p,geo,mat||new T.MeshStandardMaterial({vertexColors:true,roughness:.76,side:T.DoubleSide}),cast)
  }
}
export function batch(p,geo,mat,poses,cast=false){
  const m=new T.InstancedMesh(geo,mat,poses.length),o=new T.Object3D();
  poses.forEach(([x,y,z,s,yaw,color,lean=0],i)=>{
    o.position.set(x,y,z);o.rotation.set(0,yaw,lean);
    if(Array.isArray(s))o.scale.set(...s);else o.scale.setScalar(s);
    o.updateMatrix();m.setMatrixAt(i,o.matrix);if(color)m.setColorAt(i,C(color))
  });
  m.receiveShadow=true;m.castShadow=cast;p.add(m);return m
}
export const NEST=V(-1.24,0,1.94), FLOWER=V(1.86,1.03,2.68);
