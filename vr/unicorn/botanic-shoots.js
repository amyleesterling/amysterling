// Bent, overlapping sprays of individual photographed leaves. Each sheet
// follows a live branch in world space. No camera-facing geometry.
import {spread} from './rootstock.js?v=rooted57';
import * as T from 'three';
import {cuticle} from './wildreal-botany.js';
const {sin,cos,PI,max,min,floor,ceil,abs}=Math;
const V=(...q)=>new T.Vector3(...q),C=c=>new T.Color(c);

export function lace(art,state){
  const m=cuticle(art,state.clock,.793,true);
  m.map=art.riverArt?.sprigs||null;
  m.alphaTest=.319;
  m.roughness=.763;
  return m;
}

export function sprig(b,base,angle,length,height,width,index,opt={}){
  const {level=1,curl=.16,roll=.17,tint=0xe8efb6,light=1.09,wind=.37,turn=0}=opt;
  const dx=cos(angle),dz=sin(angle),s=sin(roll),c=cos(roll);
  const reach=Math.hypot(length,height);
  const f=cos(9.317*angle),g=sin(6.739*angle);
  const shade=C(tint);
  b.sheet(level===2?4:level?2:1,level===2?6:level?3:2,(u,v)=>{
    const lip=u*2-1;
    const w=.5*width*lip;
    const side=(w*c+v*v*turn*reach);
    const tilt=w*s;
    const d=length*v-tilt*height/reach-.13*width*lip*lip;
    const y=height*v+tilt*length/reach+reach*curl*sin(v*PI)+.087*width*lip*(lip-.67*f+g*v);
    const p=base.clone().add(V(dx*d-dz*side,y,dz*d+dx*side));
    const hue=shade.clone().multiplyScalar(light*(.591+.711*v+.124*f*lip));
    const x=(index%3+.011+.978*u)/3;
    const z=1-(floor(index/3)+.989-.978*v)*.5;
    return [p,hue,wind*(.071+.929*v*v),x,z];
  });
}

// Avoid testing the entire ground cover, or uploading a freshly allocated
// matrix array each frame. Far and near levels share one plant record.
export function flowerBeds(parent,art,state){
  const groups=[],bins=new Map();
  const box=new T.Sphere(),frustum=new T.Frustum(),pv=new T.Matrix4();
  const materials=[cuticle(art,state.clock),cuticle(art,state.clock,1,true),lace(art,state)];
  const size=8;
  let radius=0;
  function bed(name,levels,material=0){
    const models=levels.map(([geometry,distance])=>{
      const q={name,geometry,distance,mat:materials[material],count:0,total:0};
      groups.push(q);radius=max(radius,distance);return q;
    });
    const reach=models[models.length-1].distance;
    const wide=art.inWood?spread(levels):0;
    return (x,y,z,h,angle=0,tint=0xffffff)=>{
      if(art.inWood?.(x,z,h*wide))return;
      const key=floor(x/size)+64*floor(z/size);
      let cell=bins.get(key);if(!cell){cell=[];bins.set(key,cell)}
      let clump=cell.find(q=>q.models===models);
      if(!clump){clump={models,plants:[],bound:(reach+size*.708)**2};cell.push(clump)}
      clump.plants.push({x,y,z,h,tint,s:h*sin(angle),c:h*cos(angle)});
      for(const model of models)model.total++;
    };
  }
  function batch(g,len){
    const m=new T.InstancedMesh(g.geometry,g.mat,len);
    m.name=g.name;m.frustumCulled=false;
    m.setColorAt(0,C(0xffffff));m.count=0;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.instanceColor.setUsage(T.DynamicDrawUsage);
    parent.add(m);g.mesh=m;return m;
  }
  function finish(){
    for(const g of groups)batch(g,min(1+g.total,71+ceil(g.total*(g.distance/61)**2)));
    const m=new T.Matrix4(),tone=new T.Color();
    const mark=(a,n)=>{
      a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true;
    };
    const before=V(1e3,1e3,1e3),last=new T.Matrix4();
    let clipped=false;
    return (eye,camera)=>{
      const screen=camera?.isPerspectiveCamera;
      if(screen){
        camera.updateMatrixWorld();
        pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
        if(clipped&&pv.equals(last)&&before.distanceToSquared(eye)<.0025)return;
        last.copy(pv);clipped=true;
        frustum.setFromProjectionMatrix(pv);
      }else{
        if(!clipped&&before.distanceToSquared(eye)<.0049)return;
        clipped=false;
      }
      before.copy(eye);
      for(const g of groups)g.count=0;
      // The compact bed already supplies its own level distances. Changing
      // them again on lost tracking replaced a visible plant with a
      // different mesh when the two eyes came back online.
      const reach=radius;
      const hiX=floor((eye.x+reach)/size),hiZ=floor((eye.z+reach)/size);
      for(let i=floor((eye.x-reach)/size);i<=hiX;i++)for(let j=floor((eye.z-reach)/size);j<=hiZ;j++){
        const cell=bins.get(i+64*j);if(!cell)continue;
        const binDistance=(eye.x-size*(i+.5))**2+(eye.z-size*(j+.5))**2;
        for(const {models,plants,bound} of cell)if(binDistance<bound)for(const {x,y,z,h,s,c,tint} of plants){
          const d2=(x-eye.x)**2+(z-eye.z)**2+(y-eye.y)**2;
          if(d2>models[models.length-1].distance**2)continue;
          if(screen){
            box.center.set(x,y+.463*h,z);box.radius=1.211*h+.146;
            if(!frustum.intersectsSphere(box))continue;
          }
          let g=models[0];
          for(let k=1;k<models.length&&d2>g.distance**2;k++)g=models[k];
          let mesh=g.mesh;
          if(g.count===mesh.instanceMatrix.count){
            const bigger=batch(g,g.count*2);
            bigger.instanceMatrix.array.set(mesh.instanceMatrix.array);
            bigger.instanceColor.array.set(mesh.instanceColor.array);
            parent.remove(mesh);mesh.dispose();mesh=bigger;
          }
          m.set(c,0,s,x,0,h,0,y,-s,0,c,z,0,0,0,1);
          mesh.setMatrixAt(g.count,m);mesh.setColorAt(g.count++,tone.set(tint));
        }
      }
      for(const {mesh,count} of groups){
        mesh.visible=count>0;mesh.count=count;
        if(count>0){mark(mesh.instanceMatrix,count);mark(mesh.instanceColor,count)}
      }
    };
  }
  return {bed,finish};
}
