// The berries sprout at their actual rest positions. Resetting a harvest
// puts each of the individually pickable fruits back on its own stem.
import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {sprig,lace} from './botanic-shoots.js?v=rooted57';
import {flower,cuticle} from './wildreal-botany.js';
import {rng,s} from './upland-plan.js?v=swan13';
import {bushes,height} from './cloudberry-plan.js?v=tart41';
const {PI,sin,cos,abs,sqrt}=Math;
const bark=C(0x5d3d1a),shade=C(0x2b5124),stem=C(0x759429),gold=C(0xe08117);
const tip=C(0xfff5df),green=[0x78aa37,0x4d8b31,0x5b9d3d,0x97b24a].map(C);

// Palmate, serrated leaves open like small folded fans at the top of
// each cane. The five main veins diverge from the stalk.
function bract(b,p,a,l,tone,n){
  const dx=sin(a),dz=cos(a);
  b.sheet(n,n>7?5:3,(u,v)=>{
    const f=2*u-1,edge=abs(f);
    const phi=1.431*f;
    const tooth=1+.109*cos(phi*10.713)+.027*cos(phi*24.91);
    const w=l*v*(.811+.179*cos(phi))*tooth;
    const spread=.719*w*sin(phi);
    const d=w*(.037+.879*cos(phi));
    const roll=.136*sin(a*4.361);
    const y=l*(.147*sin(PI*v)+.136*edge*edge*v+.047*sin(5.7*phi)*v+
      v*v*(.263*sin(a*3.754)-.19))+roll*spread;
    const point=p.clone().add(V(d*dx+spread*dz,y,d*dz-spread*dx));
    const color=shade.clone().lerp(tone,.193+.737*v+.063*sin(11*u));
    color.multiplyScalar(.81+.267*v+.141*cos(phi*10.713));
    if(f===0)color.lerp(C(0xdaf292),.161);
    return [point,color,.261*v*v,.5+.461*v*sin(phi),.043+.911*v*cos(phi)];
  });
}

export function thicket(root,low,art){
  const berries=[],b=new Bed(),cover=new Bed(),r=rng(7324);
  const seed=rng(663293),clock=art.state.clock;
  for(const [i,[x,z]] of bushes.entries()){
    const p=V(x,height(x,z),z),h=r(1.02,1.48);
    const top=p.clone().add(V(.026,.174,0));
    b.tube(t=>p.clone().lerp(top,t),.071,bark,shade,7,2);
    for(let j=0;j<21;j++){
      const a=j*2.39996,d=.181+.857*abs(sin(a*1.19));
      const k=V(x+d*sin(a),p.y-.073,z+d*cos(a));
      const rise=.317+.319*sin(a)**2;
      sprig(cover,k,a,.471,rise,.693,j%2,{level:1,turn:.101,roll:.41*cos(a*3),
        wind:.257,light:1.16,tint:0xe3fcb7});
      if(j%3===1){
        const tip=k.clone().add(V(.313*sin(a),rise*.911,.313*cos(a)));
        b.tube(t=>k.clone().lerp(tip,t),.009,shade,stem,3,2);
        bract(b,tip,a,.317,green[j%4],low?6:10);
        flower(b,tip,.109,V(sin(a),.7,cos(a)),{level:0,seed:a,w:.07,pale:true});
      }
    }
    const n=low?15:22;
    for(let j=0;j<n;j++){
      const a=j*2.39996+.41*i,d=.143+.849*sqrt(j/n);
      const end=p.clone().add(V(d*sin(a),h*(1.44-.718*d*d)+r(-.22,.136),d*cos(a)));
      const tilt=.119*sin(a*4.179);
      const curve=t=>top.clone().lerp(end,t).add(V(.067*cos(a)*sin(PI*t),tilt*sin(PI*t),-.149*sin(a)*sin(PI*t)));
      b.tube(curve,t=>.024-.016*t,bark,stem,low?3:5,low?3:5);
      const high=i<5;
      for(let k=0;k<(low?3:5);k++){
        const span=r(.257,.51); // Retain the original berry distribution.
        const angle=a+2.44*k;
        const node=curve(1-.119*k);
        bract(b,node,angle,span*(k===0?.871:1.061),green[(j+k)%4],high&&!low&&k<2?10:6);
      }
      const shoot=curve(.521);
      sprig(cover,shoot,a+.261,.467,.319,.741,(i+j)%2,
        {level:high?1:0,roll:.321*cos(2.11*j),light:1.267,wind:.217,turn:.116});
      if(j%3===0&&i<7){
        const at=end.clone().add(V(0,.113,0));
        berries.push({at,end:at,size:r(.91,1.16),az:a,launch:-99});
      }else if(j%2===1){
        const axis=V(cos(a),.76+seed(0,.79),sin(a));
        flower(b,end,.121,axis,{level:high&&!low&&j%8===1?1:0,from:gold,to:tip,seed:a,w:.017});
      }
    }
  }
  const foliage=cuticle(art,clock,.541);
  if(art.riverArt?.pollen){
    foliage.pollen=art.riverArt.pollen;
    const old=foliage.onBeforeCompile;
    foliage.customProgramCacheKey=()=>'cloudberry-leaves';
    foliage.onBeforeCompile=(shader,renderer)=>{
      old(shader,renderer);
      shader.uniforms.bladeMap={value:foliage.pollen};
      shader.fragmentShader='uniform sampler2D bladeMap;\n'+shader.fragmentShader
        .replace('#include <roughnessmap_fragment>',`
          vec2 rect=(vec2(1.017,.017)+.965*vMapUv)/vec2(3.,2.);
          vec3 tissue=texture2D(bladeMap,rect).rgb;
          float bract=(1.-step(1.5,vMapUv.x))*step(vColor.r,vColor.g);
          diffuseColor.rgb*=mix(1.,.214+1.917*tissue.g,bract);
          #include <roughnessmap_fragment>`);
    };
  }
  b.build(root,'Cloudberry canes',foliage);
  cover.build(root,'Cloudberry lower leaves',lace(art,art.state));
  return berries;
}

export function cloudberries(root,low,items,art){
  const b=new Bed();
  // Translucent amber drupelets, soft ripples in the skin and a minute
  // remnant of the flower on each tip catch the light independently.
  for(const [level,count,h,r,w] of [[0,8,0,.106,.059],[1,6,.074,.084,.061],[2,3,.141,.043,.055]]){
    for(let i=0;i<count;i++){
      const a=i*TAU/count+.53*level;
      const center=V(r*sin(a),h+.006*cos(3.7*i),r*cos(a));
      const amber=C(0xe44d08).lerp(C(0xffd54b),.163+.19*level+.14*sin(i*14));
      b.sheet(low?6:8,4,(u,v)=>{
        const angle=u*TAU,elevation=(v-.5)*PI*.999;
        const radius=w*cos(elevation)*(1.11+.041*sin(4*angle+i));
        const point=center.clone().add(V(radius*sin(angle),.069*sin(elevation),radius*cos(angle)));
        const color=amber.clone().lerp(C(0xffda69),.237*v*v).multiplyScalar(.691+.421*v+.12*cos(angle-a));
        return [point,color];
      },true);
      if(!low){
        const style=center.clone().add(V(w*.761*sin(a),.047,w*.761*cos(a)));
        b.tube(t=>style.clone().add(V(.009*t*sin(a),.019*t,.01*t*cos(a))),t=>.003-.002*t,stem,bark,3,1);
      }
    }
  }
  for(let i=0;i<5;i++){
    const a=i*TAU/5;
    b.sheet(4,4,(u,v)=>{
      const w=(u-.5)*.163*sin(PI*v)**.741;
      return [V(.201*v*sin(a)+w*cos(a),-.069+.067*v*v+.023*abs(u-.5),.201*v*cos(a)-w*sin(a)),
        shade.clone().lerp(stem,v)];
    });
  }
  b.tube(t=>V(0,-.113+.091*t,0),.013,shade,stem,4,2);
  const mat=new T.MeshStandardMaterial({vertexColors:true,map:art.riverArt?.veins||null,roughness:.353,side:T.DoubleSide});
  mat.onBeforeCompile=q=>{
    q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec3 fine=texture2D(map,vMapUv*vec2(1.,2.)).rgb;
        diffuseColor.rgb*=.711+.279*fine.g+.087*fine.r;
      #endif`).replace('#include <opaque_fragment>', `
      float amber=step(.003,diffuseColor.r-diffuseColor.g);
      float rim=1.-abs(dot(normal,normalize(vViewPosition)));
      outgoingLight+=amber*diffuseColor.rgb*(.119+rim*rim*.367);
      #include <opaque_fragment>`);
  };
  const mesh=new T.InstancedMesh(b.geometry(),mat,items.length);
  mesh.name='Ripe cloudberries';mesh.castShadow=mesh.receiveShadow=true;
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  root.add(mesh);
  for(let i=0;i<items.length;i++)mesh.setColorAt(i,C([0xfffef5,0xffdea9,0xfff8e1,0xfff2ce][i%4]));
  return mesh;
}
