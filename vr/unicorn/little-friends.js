// Parametric figures for the woodland and sky. Author each sculpt in its
// joint's space, then bind the curved pieces into one draw per animal.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,TAU} from '../cretaceous/field.js';

export const C=hex=>new T.Color(hex);
export function rig(name,material){
  const bones=[],parts=[];
  function joint(label,parent,x=0,y=0,z=0){
    const bone=new T.Bone();
    bone.name=label;bone.position.set(x,y,z);
    bones.push(bone);parent?.add(bone);
    return bone;
  }
  const trunk=joint(name+' body');
  function shape(bone=trunk,blend){
    const bed=new Bed();
    parts.push({bed,bone,blend});return bed;
  }
  function finish(parent){
    trunk.updateMatrixWorld(true);
    const position=[],normal=[],color=[],index=[],uv=[],weight=[],link=[];
    const point=V();
    for(const {bed,bone,blend} of parts){
      const g=bed.geometry(),offset=position.length/3,self=bones.indexOf(bone);
      const rest=bone.matrixWorld,upper=Math.max(0,bones.indexOf(bone.parent));
      const {position:p,color:c,normal:n,uv:tex}=g.attributes;
      for(let j=0;j<p.count;j++){
        point.fromBufferAttribute(p,j);
        const a=blend?T.MathUtils.clamp(blend(point,tex.getX(j),tex.getY(j)),0,1):0;
        point.applyMatrix4(rest);
        position.push(point.x,point.y,point.z);color.push(c.getX(j),c.getY(j),c.getZ(j));
        point.fromBufferAttribute(n,j).transformDirection(rest);
        normal.push(point.x,point.y,point.z);uv.push(tex.getX(j),tex.getY(j));
        link.push(self,upper,0,0);weight.push(1-a,a,0,0);
      }
      for(const i of g.index.array)index.push(offset+i);
      g.dispose();
    }
    const g=new T.BufferGeometry();
    g.setIndex(index);
    for(const [id,arr,n] of [['position',position,3],['normal',normal,3],['uv',uv,2],['color',color,3],
      ['skinIndex',link,4],['skinWeight',weight,4]]){
      const Buffer=id==='skinIndex'?T.Uint16BufferAttribute:T.Float32BufferAttribute;
      g.setAttribute(id,new Buffer(arr,n));
    }
    const mesh=new T.SkinnedMesh(g,material);
    mesh.name=name;mesh.add(trunk);mesh.bind(new T.Skeleton(bones));
    // Their glades cull as a whole. A bind-pose box would clip the ears
    // and tails when the camera follows a leap.
    mesh.frustumCulled=false;parent.add(mesh);
    return mesh;
  }
  return {joint,shape,finish,trunk};
}
export function velvet(){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.71,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 pelt;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      pelt=position*vec3(317.,97.,289.);
    `);
    shader.fragmentShader='varying vec3 pelt;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=fract(floor(pelt)*vec3(.1173,.1731,.1249));
      p+=dot(p,p.yxz+21.11);
      float nap=fract((p.x+p.z)*p.y)-.5;
      diffuseColor.rgb*=1.+.27*nap*(1.-smoothstep(.6,2.6,length(fwidth(pelt))));
    `).replace('#include <opaque_fragment>',`
      vec3 rim=diffuseColor.rgb*pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
      outgoingLight+=.23*rim;
      #include <opaque_fragment>
    `);
  };
  return mat;
}

// Pick the nearest reachable object whose silhouette covers the pointer.
// The three choices stay usable if the player walks around the figures.
export function picked(ray,targets,limit=14){
  let answer=-1,d=limit;
  for(const [i,[point,r]] of targets.entries()){
    const dx=point.x-ray.origin.x,dy=point.y-ray.origin.y,dz=point.z-ray.origin.z;
    const along=dx*ray.direction.x+dy*ray.direction.y+dz*ray.direction.z;
    if(along<0||along>=d||ray.distanceSqToPoint(point)>r*r)continue;
    answer=i;d=along;
  }
  return answer;
}
export function charm(b,id,size,color){
  // The heart, star and leaf are slightly domed on both sides.
  const edge=t=>{
    const a=t*TAU;
    if(id===0)return V(.94*Math.sin(a)**3,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+3)/17,0);
    if(id===1){
      const r=.51+.49*Math.max(0,1-Math.abs(t*10-Math.round(t*5)*2));
      return V(r*Math.sin(a),r*Math.cos(a),0);
    }
    return V(Math.sin(a)*(.52+.22*Math.abs(Math.sin(a)))+.21*Math.cos(a),Math.cos(a),0);
  };
  for(const side of [-1,1])b.sheet(id===1?10:24,3,(u,v)=>{
    const p=edge(u).multiplyScalar(v);
    p.z=side*.31*(1-v*v);p.multiplyScalar(size);
    return [p,color.clone().multiplyScalar(.83+.28*p.y/size+.13*v)];
  },true);
}
