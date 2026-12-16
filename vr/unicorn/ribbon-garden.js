import * as T from 'three';
import {V,C,sin,cos,PI,TAU,max,min,hypot,abs,isles,radius,islandGap,lawn,footpath,pasture,islesFloor,islandAt,trees,sequence} from './ribbon-layout.js?v=silk8';
import {blossomTrees} from './sakura.js?v=petals36';
import {plots,magnolias} from './hollow-botany.js?v=forest45';
import {borders} from './ribbon-borders.js?v=forest45';
import {Fabric} from './ribbon-earth.js?v=charm40';

const petals=[0xffe58c,0xff95bf,0xffeee5,0xc3b3ff,0xffb078];
const leafTones=[0x93c844,0x75b639,0x5dac53,0xd1d249,0x82c96b];

function touch(mat,state,amount){
  mat.onBeforeCompile=shader=>{
    shader.uniforms.clock=state.clock;shader.uniforms.berry=state.pulses[1];shader.uniforms.sakura=state.pulses[2];
    shader.vertexShader='uniform float clock,berry,sakura;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
        vec3 anchor=instanceMatrix[3].xyz;
        float wave=clock*1.72+anchor.x+anchor.z*.61;
        float gust=1.+1.86*(anchor.x<0.?berry:sakura);
        transformed.xz+=vec2(sin(wave),.43*cos(wave*1.74))*gust*${amount}*max(0.,position.y);`);
    shader.fragmentShader=shader.fragmentShader.replace(
      '#include <opaque_fragment>','outgoingLight+=vColor.rgb*.139;\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey=()=>'breeze-'+amount;
  return mat;
}

// Cloud Springs has mint-tinted leaves. The pink sprays at Petal
// Point and the Rose Pavilion use the palace's live cherry branches.
export function meadows(parent,{low,tree,bark},state){
  const rand=sequence(2905),batches=[],turn=new T.Quaternion();
  const orchard=plots(parent),greenery=[],cherries=[];
  const grasses=[],daisies=[],vines=[];
  const fine=C(0xffe4c2),white=C(0xfff6ee),green=C(0x6d6255);
  for(const [x,z,h,kind] of trees){
    const pose=[x,islesFloor(x,z)-.127,z,h*1.16,rand(0,TAU)];
    if(kind===1&&bark)cherries.push(pose);
    else greenery.push([...pose,kind===2?0xcefffa:0xfff3dc]);
  }
  magnolias(orchard,tree,greenery,low?22:36,193,sequence(1613));
  const blooms=borders(parent,orchard,low,state.clock);
  const blossom=bark&&blossomTrees(parent,bark,cherries,low,true);
  function plant(list,p,scale,angle,tone,lean=0){
    turn.setFromEuler(new T.Euler(0,angle,lean,'YXZ'));
    const size=typeof scale==='number'?V(scale,scale,scale):scale;
    list.push({p,m:new T.Matrix4().compose(p,turn,size),color:C(tone),r:size.length()});
  }
  const field=new Fabric(),daisy=new Fabric(),lace=new Fabric();
  for(let i=0;i<(low?9:19);i++){
    const a=2.4*i,r=rand(.04,.71),h=rand(.41,1.21),w=rand(.021,.066);
    field.patch(1,3,(u,v)=>{
      const d=r+.37*v*v,x=w*(u*2-1)*(1-v*v);
      return [V(d*cos(a)-x*sin(a),h*v-.081,d*sin(a)+x*cos(a)),green.clone().lerp(fine,.16+.81*v)];
    });
  }
  const stem=C(0x369c57),seed=C(0xffbc28);
  daisy.patch(5,3,(u,v)=>{
    const r=.028;
    return [V(r*cos(TAU*u)+.09*v*v,.83*v-.072,r*sin(TAU*u)),stem];
  },true);
  for(let i=0;i<6;i++){
    const a=i*TAU/6;
    daisy.patch(3,3,(u,v)=>{
      const d=.07+.32*v,x=.144*(2*u-1)*(.43+.53*sin(PI*v));
      const y=.76+.097*v*v+.061*abs(u-.5)+.058*sin(v*PI);
      return [V(.09+d*cos(a)-x*sin(a),y,d*sin(a)+x*cos(a)),seed.clone().lerp(white,.24+.76*v)];
    });
  }
  daisy.patch(8,3,(u,v)=>{
    const r=.158*cos(v*PI*.5);
    return [V(.09+r*cos(TAU*u),.76+.131*sin(v*PI*.5),r*sin(TAU*u)),seed];
  },true);
  // Creeping vines break the hard rim of the grass cap. Narrow plumes
  // and broader leaves alternate along a stem that follows the cliff.
  lace.patch(1,11,(u,v)=>[V((u-.5)*.043+.063*sin(8*v),-v,.06*sin(v*PI)),stem]);
  for(let i=0;i<(low?6:11);i++){
    const t=(i+.31)/(low?6:11),side=i%2?-1:1;
    lace.patch(2,2,(u,v)=>{
      const a=.117*(2*u-1)*sin(PI*v);
      const p=V(.063*sin(8*t)+v*side*.19+a,-t-v*.16,.08*sin(PI*t)+.163*v-.59*a);
      return [p,green.clone().lerp(white,.39+.52*v)];
    });
  }
  for(const q of isles){
    const area=q.w*q.d;
    for(let i=0;i<area*(low?2.21:3.97);i++){
      const a=i*2.4,r=radius(q,a)*Math.sqrt(rand(.021,.994));
      const x=q.x+r*cos(a),z=q.z+r*sin(a),y=lawn(q,x,z);
      const path=footpath(q,x,z);
      const central=q.i===0&&r<5.54;
      if((q.i===6&&r<6.29)||(q.i===5&&r<5.45))continue;
      if(pasture(q,x,z)<.15||q.i===4&&y<4.57)continue;
      if(!central&&path<1.46)continue;
      if(central&&rand()<.19)continue;
      const size=central?rand(.068,.146):rand(.136,.339);
      const p=V(x,y-.019,z);
      plant(grasses,p,V(.29+size,size,.29+size),a,leafTones[i%5]);
      if(rand()<(central?.349:.43)){
        const pick=(q.i+Math.floor(5*(.49+.48*sin(x*.51+z*.39))))%5;
        plant(daisies,p,size*1.57,a,petals[pick],rand(-.22,.24));
      }
    }
    for(let i=0;i<(low?47:87);i++){
      const a=i*2.399,r=radius(q,a)+.041,x=q.x+r*cos(a),z=q.z+r*sin(a);
      const y=lawn(q,x,z),size=rand(.59,1.37);
      if(footpath(q,x,z)>1.29){
        plant(grasses,V(x,y,z),V(.59,.36,.59),a,leafTones[i%5]);
        plant(vines,V(x,y+.061,z),V(size,rand(.71,q.h*.43),.74*size),PI*.5-a,leafTones[i%5]);
        if(i%2)plant(daisies,V(x,y,z),rand(.23,.49),a,petals[i%5]);
      }
    }
  }
  function draw(name,shape,poses,range,wave){
    const m=touch(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.73}),state,wave);
    const source=shape.finish(new T.Group(),m,name);
    const mesh=new T.InstancedMesh(source.geometry,m,poses.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.name=name;
    parent.add(mesh);batches.push({poses,mesh,range});
  }
  draw('Wind in the grass',field,grasses,low?12:18,'.113');
  draw('Island daisies',daisy,daisies,low?14:24,'.13');
  draw('Hanging gardens',lace,vines,low?49:75,'.061');
  const frustum=new T.Frustum(),box=new T.Sphere(),m=new T.Matrix4();
  return (eye,camera)=>{
    const cull=camera?.isPerspectiveCamera;
    if(cull){
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    }
    orchard.update(eye,camera);
    blooms(cull?frustum:null,eye);
    if(blossom)blossom(state.clock.value,eye,cull?camera:null,null,193);
    for(const {poses,mesh,range} of batches){
      mesh.count=0;
      for(const v of poses){
        if(v.p.distanceToSquared(eye)>range*range||cull&&!frustum.intersectsSphere(box.set(v.p,v.r)))continue;
        mesh.setMatrixAt(mesh.count,v.m);mesh.setColorAt(mesh.count++,v.color);
      }
      mesh.visible=mesh.count>0;
      if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
    }
  };
}
