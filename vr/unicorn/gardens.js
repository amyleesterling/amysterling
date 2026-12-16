import * as T from 'three';
import {V,TAU,add,batch,Garden,halo} from '../cretaceous/field.js';
import {blossomTrees,softGrass} from './boughs.js';
import {Inlay,bloom,repeat} from './ornaments.js';

const {sin,cos,PI,hypot,abs}=Math,{smoothstep:s}=T.MathUtils;
export function dice(seed){
  return (lo=0,hi=1)=>lo+(hi-lo)*((seed=seed*16807%2147483647)-1)/2147483646;
}
export function trees(root,tree,poses){
  const grove=batch(root,tree.geometry,tree.material,poses);
  grove.geometry.computeBoundingSphere();
  const o=new T.Object3D();
  const shade=new T.MeshBasicMaterial({map:halo([[0,.81],[.47,.69],[.88,.16],[1,0]]),color:0x351239,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-4,opacity:.47});
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(),shade,poses.length);
  root.add(shadows);
  poses.forEach(([x,y,z,h],i)=>{
    o.position.set(x,Math.max(.019,y+.03),z);o.rotation.x=-PI/2;o.scale.set(2.48*h,2*h,1);
    o.updateMatrix();shadows.setMatrixAt(i,o.matrix);
  });
  return blossomTrees(root,tree,poses);
}

// A rose plant with whorls of recurved petals, multiplied along the edges
// of the promenade. Small daisies below it use a lighter mesh.
export function roses(root,poses,low){
  const b=new Inlay(true);
  for(let i=0;i<3;i++){
    const x=i===1?.255:i===2?-.194:0,z=i===0?.18:-.087;
    const h=.5+.237*sin(i*4.13);
    b.rod('silk',0x355f3c,V(),V(x,h,z),.023,.009,5);
    for(let j=0;j<5;j++){
      const a=j*2.4+i*4,k=j/6;
      b.cloth('silk',j%2?0x398368:0x28634c,(u,v)=>{
        const w=.084*(2*u-1)*sin(PI*v);
        return V(x*k+.29*v*sin(a)+w*cos(a),k*h+.12*v-.39*abs(w),z*k+.29*v*cos(a)-w*sin(a));
      },2,2);
    }
    bloom(b,x,h,z,.178,[0xf73f77,0xffaaa1,0xff70aa][i],.6*sin(i));
  }
  repeat(root,b.finish(root,false),poses.map(([x,y,z,scale,yaw])=>[x,y,z,yaw,scale]));
}

export function wildflowers(root,patches,low){
  const petals=new Garden(),sprigs=new Garden(),rnd=dice(1535);
  const colors=['#ffa6c8','#fff6e3','#fe709c','#ffd068','#beaaff','#ff60a0'];
  for(const [x,y,z,h] of patches){
    const base=V(x,y,z),top=V(x+h*rnd(-.24,.24),y+h,z+h*rnd(-.24,.24));
    for(let j=0;j<(low?2:4);j++){
      sprigs.blade(base,j*2.4+z,h*rnd(.2,.65),h*rnd(.3,.76),.07,.047,'#285243','#abbf50',3);
    }
    if(rnd()<.25)continue;
    sprigs.stem(base,top,.009,.004,'#215532','#88b862',4);
    const color=colors[Math.floor(rnd(0,6))],r=rnd(.067,.128);
    for(let j=0;j<5;j++)petals.blade(top,j*TAU/5+.37*x,r,h*.087,r*.26,r*.47,'#fc9922',color,low?2:3);
  }
  petals.build(root);sprigs.build(root);
  return softGrass(root,patches,low);
}

export function driftingPetals(root,n,radius,centre){
  const rnd=dice(1703);
  const g=new T.PlaneGeometry(1,1,2,3),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),x=p.getX(i);
    p.setXYZ(i,x*(1-y*y*2.96),y,x*x*.76-.13*sin(4*y));
  }
  g.computeVertexNormals();
  const petals=new T.InstancedMesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,color:0xffcee3,emissive:0x562430}),n);
  root.add(petals);petals.frustumCulled=false;
  const particles=Array.from({length:n},(_,i)=>{
    petals.setColorAt(i,new T.Color([0xffd3e7,0xff78a0,0xffede9,0xffbeab][i%4]));
    return [rnd(-radius,radius),rnd(-radius,radius),rnd(.19,.68),rnd(.034,.097),rnd(0,7)];
  });
  const o=new T.Object3D();
  return t=>{
    particles.forEach(([x,z,v,h,a],i)=>{
      const k=a+t*v;
      o.position.set(x+1.4*sin(k*1.53)+centre.x,6.97-k%7,z+cos(k*1.67)+centre.z);
      o.scale.set(h*.66,h,1.25*h);o.rotation.set(k*3.2,k*.77,2.1*sin(k*.62));o.updateMatrix();
      petals.setMatrixAt(i,o.matrix);
    });
    petals.instanceMatrix.needsUpdate=true;
  };
}

// Wing spots and veins are modelled in the same rotating plane as each
// half of the butterfly. Their loop crosses the princess's line of sight.
export function butterflies(parent,n,origin,spread=1){
  const b=new Inlay(true);
  function lobe(x,z,w,d,c){
    b.bead('silk',0x572855,x,0,z,w,.012,d);
    b.bead('enamel',c,x,.004,z,w*.88,.014,d*.91);
    for(let j=0;j<5;j++){
      const a=-1.21+j*.56;
      b.bead('enamel',0xfff1d6,x+.85*w*cos(a),.014,z+.78*d*sin(a),.009,.008,.012);
    }
  }
  lobe(.095,.07,.094,.114,0xffb031);lobe(.078,-.043,.069,.067,0xff7946);
  const template=b.finish(new T.Group(),false);
  const flies=Array.from({length:n},(_,i)=>{
    const root=new T.Group();parent.add(root);
    const a=template.clone(),b=template.clone();b.scale.x=-1;root.add(a,b);
    const size=i?.46:.63;root.scale.setScalar(size);
    return {root,a,b};
  });
  return t=>flies.forEach(({root,a,b},i)=>{
    const k=i*5.11+t*(.72+i*.057);
    root.position.copy(origin);
    root.position.x+=spread*(1.35*sin(k)+.27*cos(k*3.2));
    root.position.y+=.44*cos(k*1.95)+.084*sin(9*k);
    if(spread===1)root.position.y-=.286;
    root.position.z+=spread*(.77*cos(k*2.17)+1.02*sin(k*.47));
    root.rotation.set(.2*cos(k*1.95),Math.atan2(cos(k),-sin(k*2.17)),.23*sin(k*1.8));
    a.rotation.z=.37+.79*sin(25*t+i*.98);b.rotation.z=-a.rotation.z;
  });
}

export function orchard(root,{tree,grass},low){
  const treesAt=[[-5.9,0,3,4.35,.81],[-7.18,0,-8.42,4.47,-.21],[14.04,0,.36,3.47,-.62],
    [3.91,0,9.15,3.78,.83],[-8,0,10.3,4.77,.36],[7.21,0,13,5.04,1.27],[-8.64,0,-3.6,4.26,-1.16]];
  const rnd=dice(6513);
  const level=(x,z)=>{
    const d=hypot(x,z*.84)+.37*cos(x*1.27+z*.72);
    return (.14+.15*sin(x)+.11*cos(z*1.41))*s(abs(x),3.8,6.7)-2*s(d,12.48,17.1);
  };
  const soil=new T.PlaneGeometry(38,42,low?55:82,low?52:80);soil.rotateX(-PI/2);
  const p=soil.attributes.position,rgb=[],col=new T.Color(),path=new T.Color(0xffeeb2);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    p.setY(i,level(x,z));
    col.set(0xb3d87c).lerp(path,1-s(abs(x)+.21*sin(2.14*z+x),.3,2.4));
    const patch=.9+.1*sin(1.64*x+sin(5*z))+.098*cos(x+1.44*z);
    let shadow=1;
    for(const [a,,d,h] of treesAt){
      const r=hypot(x-a+1.43,z-d+.86)/h;
      shadow=Math.min(shadow,.44+.56*s(r,.17,1.12));
    }
    col.multiplyScalar(patch*shadow);rgb.push(col.r,col.g,col.b);
  }
  soil.setAttribute('color',new T.Float32BufferAttribute(rgb,3));soil.computeVertexNormals();
  grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(12,13);grass.anisotropy=4;
  add(root,soil,new T.MeshStandardMaterial({map:grass,bumpMap:grass,bumpScale:.033,vertexColors:true}));
  const wind=trees(root,tree,treesAt.map(([x,,z,h,r])=>[x,level(x,z)-.089,z,h,r]));
  const patches=[],shrubs=[];
  for(let i=0;i<(low?435:945);i++){
    const x=rnd(-9,9),z=rnd(-13,13),edge=s(abs(x),2.12,5.15);
    if(abs(x)<1.7||level(x,z)<-.14||x>0&&z>-4.88&&z<3.37&&x<4.52)continue;
    patches.push([x,level(x,z)-.012,z,rnd(.074,.153)+edge*rnd(.13,.43)]);
    if(i%18===2&&abs(x)>4.59)shrubs.push([x,level(x,z),z,rnd(.64,1.38),rnd(0,TAU)]);
  }
  // Beds low enough for a child's eye height, close enough for parallax.
  for(let i=0;i<(low?79:148);i++){
    const a=rnd(0,TAU),x=2.85+2.14*sin(a),z=-3.65+1.88*cos(a);
    if(z>-2.8||x<1.81)continue;
    patches.push([x,level(x,z),z,rnd(.16,.38)]);
  }
  roses(root,shrubs,low);const breeze=wildflowers(root,patches,low);
  const petals=driftingPetals(root,low?94:182,8,V(0,0,-1.5));
  const flutter=butterflies(root,4,V(5.43,1.16,-5.57),1.32);
  return t=>{petals(t);flutter(t);wind(t);breeze(t)};
}
