// Cool, light-loving leaves and star-shaped flowers along the waterline.
// Only a handful of whorls near the paths are submitted on any frame.
import * as T from 'three';
import {dewGarden} from './starcave-gardens.js?v=rooted57';
import {clusters,cavernY,starClear,sequence,mushroomBeds,pools,trail,causewayX} from './starcave-layout.js?v=pearl7';

const {sin,cos,PI,hypot}=Math,TAU=2*PI;
const V=(...a)=>new T.Vector3(...a),C=x=>new T.Color(x);

function rosette(low){
  const points=[],indices=[],colors=[];
  const n=low?6:9,ring=low?3:5;
  const foot=C(0x19183d),teal=C(0x45cbdf),pearl=C(0xffedf0),indigo=C(0x6264ed);
  function blade(a,h,r,width,stem,flower){
    const first=points.length/3;
    for(let i=0;i<=ring;i++){
      const t=i/ring,bow=sin(PI*t),x=r*t-.119*bow*h;
      const y=h*(t+.31*bow)+stem;
      const fill=flower?indigo.clone().lerp(pearl,.37+.63*t):foot.clone().lerp(teal,t).lerp(pearl,t**6);
      for(let j=-1;j<=1;j++){
        const w=j*width*(bow+.036);
        const u=x+w*w,hue=fill.clone().multiplyScalar(j?.71:1.27);
        points.push(u*cos(a)-w*sin(a),y-.028*bow*j*j,u*sin(a)+w*cos(a));
        colors.push(hue.r,hue.g,hue.b);
      }
      if(i===0)continue;
      const p=first+i*3;
      indices.push(p-3,p,p-2,p-2,p,p+1,p-2,p+1,p-1,p-1,p+1,p+2);
    }
  }
  for(let j=0;j<n;j++){
    const t=j/n;
    blade(j*2.399,.43+.36*t,.48-.33*t,.083,-.085,false);
  }
  for(let j=0;j<5;j++)blade(j*TAU/5,.134,.193,.064,.544,true);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}
export function starflowers(parent,art,clock,quartz){
  const {low}=art,field=dewGarden(parent,art,clock);
  const poses=[],rnd=sequence(5282),rotation=new T.Quaternion();
  const palette=[0x7ed3e7,0xfa93ff,0x84c6ff,0x9ba5ff,0xffd7c5];
  function place(x,z,size){
    const y=art.yAt(x,z);
    if(y<-.35||hypot(x,z+5)<6.32)return;
    if(z>16&&z<50&&Math.abs(x-causewayX(z))<1.6)return;
    if(hypot(x+34,z+31)<2.3)return;
    const p=V(x,y-.019,z),a=rnd(-PI,PI);
    const q=rotation.setFromEuler(new T.Euler(0,a,rnd(-.23,.23)));
    const color=C(palette[Math.floor(rnd(0,5))]);
    poses.push({p,color,m:new T.Matrix4().compose(p,q,V(size,size,size))});
    if(size>.37)quartz.glows.push([p.clone().add(V(0,.59*size,0)),color,.51*size,-1]);
  }
  for(const {x,z,r} of clusters){
    for(let k=0;k<(low?6:12);k++){
      const a=k*2.4,d=r*rnd(.72,1.41);
      place(x+cos(a)*d,z+sin(a)*d,rnd(.33,.88));
    }
  }
  for(const {x,z} of mushroomBeds)for(let i=0;i<(low?6:11);i++){
    const a=i*2.4,d=rnd(.22,1.3);
    place(x+d*cos(a),z+d*sin(a),rnd(.43,1.21));
  }
  for(const [x,z,w,d] of pools)for(let j=0;j<(low?67:123);j++){
    const a=j*2.4,r=rnd(1.07,1.23);
    place(x+w*r*cos(a),z+d*r*sin(a),rnd(.27,.71));
  }
  for(let k=0;k<(low?4120:7220);k++){
    const x=rnd(-61,61),z=rnd(-57,55);
    const d=trail(x,z);
    if(d>3.89||d<1.53||!starClear(x,z,.11))continue;
    place(x,z,rnd(.16,.43));
    if(k%3===0)place(x+rnd(-.19,.17),z+rnd(-.17,.21),rnd(.13,.26));
  }
  for(const side of [-1,1]){
    for(let i=0;i<34;i++){
      const a=rnd(-.85,1.29),d=rnd(6.62,10.13);
      place(side*d*cos(a),-5-d*sin(a),rnd(.19,.68));
    }
    for(let j=0;j<9;j++){
      const x=side*rnd(3.24,7.92),z=rnd(-13.61,-9.71);
      if(hypot(x,z+5)<6.98)continue;
      quartz.bloom(x,cavernY(x,z),z,rnd(.49,1.16),rnd(.22,.4),j%3,5);
    }
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.68});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.clock=clock;
    shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
        float drift=clock*1.81+instanceMatrix[3].x+instanceMatrix[3].z;
        transformed.xz+=vec2(.065*sin(drift),.043*cos(.92*drift))*position.y*position.y;`);
    shader.fragmentShader=shader.fragmentShader.replace(
      '#include <opaque_fragment>','outgoingLight+=vColor.rgb*.57;\n#include <opaque_fragment>');
  };
  const mesh=new T.InstancedMesh(rosette(low),mat,poses.length);
  mesh.name='Starflowers';mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(mesh);
  const matrix=new T.Matrix4(),frustum=new T.Frustum(),test=new T.Sphere();
  return (eye,camera)=>{
    field(eye,camera);
    const cull=camera?.isPerspectiveCamera;
    if(cull)frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    mesh.count=0;
    for(const {p,m,color} of poses){
      if(p.distanceToSquared(eye)>(low?14:21)**2||cull&&!frustum.intersectsSphere(test.set(p,1.18)))continue;
      mesh.setMatrixAt(mesh.count,m);mesh.setColorAt(mesh.count++,color);
    }
    mesh.visible=mesh.count>0;
    if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
  };
}
