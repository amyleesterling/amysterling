import * as T from 'three';
import {V,C,sin,cos,PI,TAU,max,min,hypot,abs,isles,radius,islandGap,lawn,footpath,pasture,islesFloor,islandAt,trees,sequence} from './ribbon-layout.js?v=silk8';
import {Fabric} from './ribbon-earth.js?v=silk8';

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

// Instancing splits the near, individually cut leaves from broad groups
// of distant blossoms. The tree canopies are visible from the flight path.
export function meadows(parent,{low},state){
  const rand=sequence(2905),batches=[],turn=new T.Quaternion();
  const crowns=[],boughs=[],grasses=[],daisies=[],vines=[];
  const wood=new Fabric(),canopy=new Fabric(),leaves=new Fabric();
  const bark=C(0x65402f),sun=C(0xb27845),fine=C(0xffe4c2),white=C(0xfff6ee);
  function plant(list,p,scale,angle,tone,lean=0){
    turn.setFromEuler(new T.Euler(0,angle,lean,'YXZ'));
    const size=typeof scale==='number'?V(scale,scale,scale):scale;
    list.push({p,m:new T.Matrix4().compose(p,turn,size),color:C(tone),r:size.length()});
  }
  function rod(a,b,thick,thin){
    const v=b.clone().sub(a).normalize(),right=V(v.y,-v.x,0).normalize();
    const back=v.clone().cross(right).normalize();
    wood.patch(low?5:8,2,(u,j)=>{
      const w=(thick+(thin-thick)*j)*(.941+.097*cos(u*TAU*4));
      const p=a.clone().lerp(b,j).addScaledVector(right,w*cos(u*TAU)).addScaledVector(back,w*sin(u*TAU));
      return [p,bark.clone().lerp(sun,.31+.128*sin(u*TAU*4)+j*.23)];
    },true);
  }
  const oasis=[[0x75c751,0xacdb58,0x62b560],[0xf594ae,0xffccd8,0xffa5c1],[0x68c291,0x94dd9e,0x3ba990]];
  for(const [x,z,h,kind] of trees){
    const base=V(x,islesFloor(x,z)-.21,z),a=rand(0,TAU);
    const drift=V(cos(a),0,sin(a));
    const knee=base.clone().addScaledVector(drift,.068*h).add(V(0,.29*h,0));
    const fork=knee.clone().addScaledVector(drift,-.053*h).add(V(0,.199*h,0));
    rod(base,knee,h*.102,h*.066);
    rod(knee.clone().add(V(0,-.29,0)),fork,h*.079,h*.057);
    for(let i=0;i<6;i++){
      const rad=TAU*i/6;
      const toe=V(x+.23*h*cos(rad),base.y+.119,z+.23*h*sin(rad));
      rod(base.clone().add(V(.024*h,.18*h,0)),toe,.082*h,.013*h);
    }
    const count=low?6:9;
    for(let i=0;i<count;i++){
      const theta=a+2.4*i,d=i===0?0:rand(.19,.38)*h;
      const tip=V(x+d*cos(theta),base.y+(i?rand(.58,.87):.968)*h,z+d*sin(theta));
      const joint=fork.clone().lerp(tip,.62).add(V(.079*h*cos(theta),-.051*h,.041*h*sin(theta)));
      rod(fork.clone().add(V(0,-.173,0)),joint,h*.044,h*.026);rod(joint,tip,h*.027,h*.009);
      const shade=oasis[kind][i%3],r=rand(.213,.329)*h;
      const k=V(r,r*rand(.64,.96),r*rand(.79,1.14));
      plant(crowns,tip,k,theta,shade,.17*sin(i*2.39));
      plant(boughs,tip,k,theta,kind===1?0xffd5d8:shade,.17*sin(i*2.39));
    }
  }
  const timber=new T.MeshStandardMaterial({vertexColors:true,roughness:.819,side:T.DoubleSide});
  timber.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 stem;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstem=position;');
    shader.fragmentShader='varying vec3 stem;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 grain=stem.xz*31.+.42*sin(stem.xz*11.+stem.y*7.)+.16*sin(stem.y*17.);
      float ridge=sin(grain.x+grain.y);
      outgoingLight*=.71+.16*ridge+.11*cos(grain.x*3.92+grain.y*5.9);
      #include <opaque_fragment>`);
  };
  wood.finish(parent,timber,'Orchard branches');
  const green=C(0x6d6255),frost=C(0xfaf8e4);
  function tuft(u,v){
    const a=TAU*u,t=PI*(v-.5);
    const r=(.861+.075*sin(a*5+v*8)+.054*cos(a*9+v*5)+.061*sin(t*6))*cos(t);
    return V(r*cos(a),.856*sin(t)+r*.071*sin(a*7),r*sin(a));
  }
  canopy.patch(low?10:16,low?6:10,(u,v)=>{
    const c=green.clone().lerp(frost,.21+.72*v).multiplyScalar(.94+.17*cos(u*TAU*5-v*17));
    return [tuft(u,v),c];
  },true);
  for(let i=0;i<(low?46:111);i++){
    const v=rand(.076,.94),u=rand(),p=tuft(u,v),axis=p.clone().normalize();
    const side=V(axis.z,0,-axis.x).normalize(),upright=axis.clone().cross(side);
    const w=rand(.088,.163);
    leaves.patch(2,2,(j,k)=>{
      const a=w*(j*2-1),b=w*(k*2-1);
      const q=p.clone().addScaledVector(side,a*(.34+.65*sin(k*PI))).addScaledVector(upright,b);
      q.addScaledVector(axis,-.041+w*(.59+.62*sin(PI*k))*sin(PI*j));
      const c=green.clone().lerp(frost,.28+.41*v+.22*sin(i));
      return [q,c];
    });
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
  draw('Fruit trees',canopy,crowns,220,'.029');
  draw('Sunlit orchard foliage',leaves,boughs,low?33:48,'.041');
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
