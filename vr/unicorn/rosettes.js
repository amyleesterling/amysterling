import * as T from 'three';
import {V,TAU,Garden} from '../cretaceous/field.js';
import {gardenRandom} from './estate-plan.js?v=vista25';

const {sin,cos,pow,abs,PI}=Math;
const zero=V(0,1,0);
const blush=new T.Color(0xfff5e2),maroon=new T.Color(0x982142);
const shades=[0xff8ba8,0xffb3ac,0xff7c9c,0xffb68f,0xffdee2,0xf07991];

// Give each petal and each leaflet its own coordinates. Petals curve in
// different directions, so world-space noise would slide across the veins.
function bladeMap(mesh,cols,rows,count){
  const data=new Float32Array(mesh.geometry.attributes.position.count*2).fill(-1);
  let n=0;
  for(let blade=0;blade<count;blade++)for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    data[n++]=2*i/cols-1;data[n++]=j/rows;
  }
  mesh.geometry.setAttribute('uv',new T.BufferAttribute(data,2));
}

function velvet(material,leaf){
  const mat=material.clone();
  mat.customProgramCacheKey=()=>leaf?'rose-leaf':'rose-velvet';
  mat.onBeforeCompile=shader=>{
    const finish=leaf?`
      float ribs=v*8.-u*1.42-u*u*.45;
      float aa=fwidth(ribs);
      float vein=(1.-smoothstep(.017,.08+aa,abs(fract(ribs+.5)-.5)))*
                 (1.-smoothstep(.09,.42,aa))*(1.-smoothstep(.44,1.,u));
      float midrib=1.-smoothstep(.009,.04+fwidth(u),u);
      outgoingLight*=.94+.137*vein+.23*midrib+.19*smoothstep(.86,1.,u);
      outgoingLight+=vec3(.014,.026,.003)*(vein+midrib)*(.5+.5*v);
    `:`
      float lines=bladeUV.x*(14.+v*2.)+.52*sin(bladeUV.x*12.+v*1.7);
      float fibers=sin(lines*6.28318)*(1.-smoothstep(.13,.56,fwidth(lines)));
      float edge=smoothstep(.69,1.,v);
      float sheen=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
      float tissue=step(0.,v);
      outgoingLight*=1.+tissue*(.055*fibers-.23*(1.-v)*(1.-v)+.08*edge);
      outgoingLight+=tissue*vec3(.11,.06,.052)*(edge+.72*sheen);
    `;
    shader.vertexShader='varying vec2 bladeUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nbladeUV=uv;');
    shader.fragmentShader='varying vec2 bladeUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
      '{float u=abs(bladeUV.x),v=bladeUV.y;'+finish+'}\n#include <opaque_fragment>');
  };
  return mat;
}

// One open garden rose, a smaller cupped bud and the five-petal flower
// from Rose's mane. +Y points out of the blossom, not along the stem.
function flower(type,low,fine){
  const g=new Garden();
  const cols=fine?(low?6:8):(low?4:6),rows=fine?(low?4:6):(low?3:5);
  const n=type===2?5:type===1?8:13;
  for(let i=0;i<n;i++){
    const theta=type===2?i*TAU/5:i*2.4,f=i/n;
    g.grid(cols,rows,(u,v)=>{
      const edge=2*u-1,tip=pow(sin(PI*u),.64);
      const span=type===2?.657:1.337-.59*f;
      const a=theta+edge*span*(.53+.47*sin(PI*.71*v))+.244*v;
      const l=type===2?(1.17*v-.37*v*v+.21*v*tip):
        (.056+.28*f+.276*v+.56*f*v**2)*(.48+.52*tip)*(type===1?.77:1);
      let h=type===2?.82*v-.43*v*v:
        (.86-.39*f)*v+.164*tip-.117*f-.19*pow(v,4)+.076*edge;
      h+=(type===1?.114:0)*v+.084*edge*edge+.058*v**3*cos(theta+PI*u*3);
      const p=V(l*cos(a),h,l*sin(a));
      const c=maroon.clone().lerp(blush,.12+.843*pow(v,.66));
      c.multiplyScalar(.59+.26*tip+.211*f+.19*v);
      return [p,c];
    });
  }
  const core=type===2?.227:.126;
  for(let i=0;i<(type===2?9:5);i++){
    const a=i*2.4,l=core*pow(i/10,.46),h=type===2?.29:.82;
    const base=V(0,.07,0),tip=V(l*cos(a),h+.049*sin(i*3),l*sin(a));
    g.stem(base,tip,.021,.066,0xd87525,0xffde74,fine?7:4);
    if(fine)g.stem(tip,tip.clone().lerp(base,-.074),.066,0,0xffde74,0xffedb3,7);
  }
  const mesh=g.build(new T.Group(),false,new T.MeshStandardMaterial({
    side:T.DoubleSide,roughness:.576,vertexColors:true
  }));
  if(fine)bladeMap(mesh,cols,rows,n);
  return mesh;
}
function leaflet(low,fine){
  const leaf=new Garden();
  const cols=fine&&!low?6:4,rows=fine?(low?7:12):(low?4:8);
  for(let j=0;j<3;j++){
    const a=(j-1)*1.21;
    leaf.grid(cols,rows,(u,v)=>{
      const edge=2*u-1,run=1.32*v,curve=pow(sin(PI*v),.72);
      const w=.364*(1+.09*cos(v*PI*7))*curve*edge;
      const p=V(cos(a)*run-sin(a)*w,.357*v+.185*curve+.194*w*w-.053*abs(edge)*curve,sin(a)*run+cos(a)*w);
      const color=new T.Color(0x174139).lerp(new T.Color(j===1?0x9fb456:0x589864),v*.93);
      color.multiplyScalar(u===.5?1.231:.83+.19*u);
      return [p,color];
    });
  }
  const mesh=leaf.build(new T.Group(),false,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
  if(fine)bladeMap(mesh,cols,rows,3);
  return mesh;
}

// A bud at the far end of the walk keeps its real position and colour
// while a single scalloped cup represents its overlapping petals.
function distant(kind,material){
  const g=new Garden();
  if(kind===3){
    for(let j=0;j<3;j++)g.blade(V(),PI/2-(j-1)*1.21,1.32,.357,.185,.364,
      0x174139,j===1?0x9fb456:0x589864,2);
  }else if(kind===2){
    for(let j=0;j<5;j++)g.blade(V(),PI/2-j*TAU/5,.99,.39,.11,.495,0xa1494d,0xfffaf5,2);
    g.stem(V(),V(0,.36,0),.26,.11,0xc85b28,0xffde74,5);
  }else{
    const shape=kind===0
      ?[[.09,-.07,0x71253c],[.56,.107,0xb6546d],[1.067,.475,0xffebe9],[.41,.719,0xffc4cb],[.028,.84,0xc96278]]
      :[[.08,-.04,0x7c2941],[.51,.18,0xb34a6b],[.79,.56,0xffccd0],[.28,.823,0xffe8dd],[.02,.892,0xc9556e]];
    g.grid(9,4,(u,v)=>{
      const [r,y,pink]=shape[4*v],a=TAU*u+.54*v;
      const k=r*(.93+.139*sin(4*a));
      return [V(k*cos(a),y+.097*cos(5*a+.4),k*sin(a)),new T.Color(pink)];
    });
  }
  return g.build(new T.Group(),false,material).geometry;
}

// Only fixed flower beds opt in. The moving carriage keeps the same
// geometry at all times, including during boarding and the flight.
const sprays=new WeakMap();
export function flowerVisibility(root){
  const beds=[],instance=new T.Matrix4();
  root.traverse(near=>{
    const spray=sprays.get(near);if(!spray)return;
    const {far,list}=spray;
    const bounds=new T.Sphere();
    for(const {geometry} of [near,far]){
      geometry.computeBoundingSphere();
      bounds.union(geometry.boundingSphere);
    }
    const plants=list.map(([matrix,color])=>{
      instance.multiplyMatrices(near.matrixWorld,matrix);
      return {matrix,color,sphere:bounds.clone().applyMatrix4(instance),fine:true};
    });
    const buckets=[near,far].map(mesh=>({mesh,last:[],n:0,changed:false}));
    beds.push({plants,buckets});
  });
  return (frustum,eye,lens,reach=Infinity)=>{
    // Hysteresis keeps a flower in its current group during small head
    // movements. A zoom lens brings the individual petals back.
    const apparent=lens*lens;
    for(const {plants,buckets} of beds){
      for(const b of buckets){b.n=0;b.changed=false}
      for(const flower of plants){
        const {sphere}=flower;
        if(frustum&&!frustum.intersectsSphere(sphere))continue;
        if(eye&&reach!==Infinity&&sphere.center.distanceToSquared(eye)>reach*reach)continue;
        const limit=flower.fine?.017:.021;
        flower.fine=!eye||sphere.center.distanceToSquared(eye)*limit*limit<apparent*sphere.radius*sphere.radius;
        const b=buckets[flower.fine?0:1],i=b.n++;
        if(b.last[i]===flower)continue;
        b.mesh.setMatrixAt(i,flower.matrix);
        b.mesh.setColorAt(i,flower.color);
        b.last[i]=flower;b.changed=true;
      }
      for(const {mesh,n,changed} of buckets){
        mesh.count=n;mesh.visible=n>0;
        if(changed)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
      }
    }
  };
}

export function garlands(root,low=false,seed=9701){
  const groups=[[],[],[],[]],r=gardenRandom(seed);
  const q=new T.Quaternion(),spin=new T.Quaternion();
  const add=(type,p,normal,hue,size)=>{
    normal.normalize();
    const around=r(0,TAU);
    q.setFromUnitVectors(zero,normal).multiply(spin.setFromAxisAngle(zero,around));
    const m=new T.Matrix4().compose(p,q,V(size,size,size));
    groups[type].push([m,new T.Color(hue)]);
  };
  // On shaped branches the leaves and flower heads have independent
  // attachment points. Loose garlands keep their original paired sprigs.
  function petals(p,facing,size,type=0,hue=shades[Math.floor(r(0,shades.length))]){
    add(type,p,facing.clone(),hue,size);
  }
  function leaves(p,normal,size){add(3,p,normal.clone(),0xffffff,size)}
  function blossom(p,facing,size,type=0,hue=shades[Math.floor(r(0,shades.length))]){
    const axis=facing.clone().normalize();
    add(type,p,axis,hue,size);
    if(type===0||r()>.39){
      const leafNormal=axis.clone().add(V(r(-.46,.46),r(-.46,.46),r(-.46,.46)));
      add(3,p.clone().addScaledVector(axis,-.17*size),leafNormal,0xffffff,size*r(1,1.5));
    }
  }
  function strand(n,curve,axis,radius){
    for(let j=0;j<n;j++){
      const u=(j+.5)/n,bearing=axis(u).normalize(),p=curve(u);
      const w=typeof radius==='function'?radius(u):radius;
      const tangent=curve(Math.min(1,u+.009)).sub(curve(Math.max(0,u-.009))).normalize();
      const across=V().crossVectors(tangent,bearing).normalize();
      const a=j*2.4;
      p.addScaledVector(across,.487*w*sin(a)).addScaledVector(bearing,.293*w*cos(a));
      const stem=bearing.clone().addScaledVector(across,.53*sin(a)).addScaledVector(tangent,.33*cos(a));
      blossom(p,stem,w*r(.74,1.12),j%4===1?2:j%3===0?1:0);
    }
  }
  function finish(fixed=false,fine=false){
    const out=[];
    for(const [kind,list] of groups.entries()){
      if(!list.length)continue;
      const shape=kind===3?leaflet(low,fine):flower(kind,low,fine);
      const material=fine?velvet(shape.material,kind===3):shape.material;
      const mesh=new T.InstancedMesh(shape.geometry,material,list.length);
      for(const [i,[m,color]] of list.entries()){
        mesh.setMatrixAt(i,m);mesh.setColorAt(i,color);
      }
      mesh.receiveShadow=true;root.add(mesh);out.push(mesh);
      if(fixed&&list.length>=32){
        const far=new T.InstancedMesh(distant(kind,shape.material),shape.material,list.length);
        far.visible=false;far.count=0;far.receiveShadow=true;
        far.setColorAt(0,list[0][1]);
        for(const m of [mesh,far]){
          m.frustumCulled=false;
          m.instanceMatrix.setUsage(T.DynamicDrawUsage);
          m.instanceColor.setUsage(T.DynamicDrawUsage);
        }
        root.add(far);
        sprays.set(mesh,{far,list});
      }
    }
    return out;
  }
  return {strand,blossom,finish,petals,leaves};
}
