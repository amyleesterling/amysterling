import * as T from 'three';
import {V,TAU,add,batch,Garden,halo,texture} from '../cretaceous/field.js';
import {rootZones} from './rootstock.js?v=rooted57';
import {blossomTrees} from './sakura.js?v=rooted57';
import {softGrass} from './boughs.js?v=garden4';
import {bouquets} from './estate-plants.js?v=rooted57';

const {sin,cos,PI,hypot,abs}=Math,{smoothstep:s}=T.MathUtils;
export function dice(seed){
  return (lo=0,hi=1)=>lo+(hi-lo)*((seed=seed*16807%2147483647)-1)/2147483646;
}
export function trees(root,tree,poses,low,ground){
  const o=new T.Object3D();
  const shade=new T.MeshBasicMaterial({map:halo([[0,.81],[.47,.69],[.88,.16],[1,0]]),color:0x351239,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-4,opacity:.47});
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(),shade,poses.length);
  root.add(shadows);
  poses.forEach(([x,y,z,h],i)=>{
    o.position.set(x,Math.max(.019,y+.03),z);o.rotation.x=-PI/2;o.scale.set(2.48*h,2*h,1);
    o.updateMatrix();shadows.setMatrixAt(i,o.matrix);
  });
  return blossomTrees(root,tree,poses,low,false,ground);
}

export function roses(root,poses,low){
  return bouquets(root,poses.map((p,i)=>[...p,i%7<5?0:3]),low);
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

// Separate mirrored wings hinge at the thorax. Each pair uses the same
// painted veins and gold dust, with a different colour on the scales.
let monarch;
function wing(){
  return monarch??=texture(512,512,c=>{
    c.translate(9,262);
    const r=dice(423);
    function lobe(x,y,w,h,a){
      c.save();c.translate(x,y);c.rotate(a);c.scale(w,h);
      c.fillStyle='#2b1738';c.beginPath();c.ellipse(0,0,1,1,0,0,TAU);c.fill();c.clip();
      c.strokeStyle='#3e2241';c.lineWidth=.03;
      const wash=c.createLinearGradient(-1,0,.8,0);
      wash.addColorStop(0,'#6b436e');wash.addColorStop(.39,'#fffaff');wash.addColorStop(1,'#f1a7cd');
      for(let k=-3;k<4;k++){
        const a=.57*k,x=.84*cos(a),y=.84*sin(a);
        c.beginPath();c.moveTo(-.93,0);
        c.quadraticCurveTo(.416*x,.61*y-.204,x+.141*sin(a),y-.141*cos(a));
        c.quadraticCurveTo(x+.14*cos(a),y+.14*sin(a),x-.13*sin(a),y+.13*cos(a));
        c.quadraticCurveTo(.47*x,.68*y+.183,-.93,0);
        c.fillStyle=wash;c.fill();c.stroke();
      }
      for(let i=0;i<32;i++){
        const a=i*TAU/32,radius=i%2?.019:.047;
        c.fillStyle='#fff9d4';c.beginPath();c.arc(.93*cos(a),.93*sin(a),radius,0,TAU);c.fill();
      }
      c.restore();
    }
    lobe(167,93,182,123,.33);lobe(219,-88,248,133,-.464);
    c.fillStyle='#311530';c.beginPath();c.ellipse(6,17,18,115,0,0,TAU);c.fill();
    for(let k=0;k<843;k++){
      c.fillStyle='#fff9e68c';c.fillRect(r(50,315),r(-106,93),1.9,1.9);
    }
  });
}
export function butterflies(parent,n,origin,spread=1,scale=1){
  const g=new T.PlaneGeometry(.236,.254,5,3);
  g.translate(.118,0,0);g.rotateX(-Math.PI/2);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,.021*sin(PI*p.getX(i)/.236)+.24*p.getZ(i)*p.getX(i));
  g.computeVertexNormals();
  const flock=new T.InstancedMesh(g,new T.MeshLambertMaterial({map:wing(),alphaTest:.39,
    side:T.DoubleSide,emissive:0x2d1305,emissiveIntensity:.39}),2*n);
  parent.add(flock);flock.frustumCulled=false;
  const root=new T.Object3D(),o=new T.Object3D(),mat=new T.Matrix4(),pos=V();
  const colors=[0xffbd38,0x80ccff,0xf88da7,0xffca54,0xbf96ff,0x77ffd3];
  for(let i=0;i<n*2;i++)flock.setColorAt(i,new T.Color(colors[Math.floor(i/2)%colors.length]));
  return t=>{
    for(let i=0;i<n;i++){
      const k=i*5.11+t*(.72+i*.057);
      pos.copy(origin);
      pos.x+=spread*(1.35*sin(k)+.27*cos(k*3.2));
      pos.y+=.44*cos(k*1.95)+.084*sin(9*k)+.161*spread*sin(k+i);
      if(spread===1)pos.y-=.286;
      pos.z+=spread*(.77*cos(k*2.17)+1.02*sin(k*.47));
      root.position.copy(pos);
      root.rotation.set(.2*cos(k*1.95),Math.atan2(cos(k),-sin(k*2.17)),.23*sin(k*1.8));
      root.scale.setScalar(scale*(i?.5:.67));root.updateMatrix();
      for(let j=0;j<2;j++){
        o.rotation.set(0,j?0:PI,.37+.79*sin((19+i*.34)*t+i*.98));
        o.updateMatrix();flock.setMatrixAt(i*2+j,mat.multiplyMatrices(root.matrix,o.matrix));
      }
    }
    flock.instanceMatrix.needsUpdate=true;
  };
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
  const wind=trees(root,tree,treesAt.map(([x,,z,h,r])=>[x,level(x,z)-.089,z,h,r]),low,level);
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
  const inWood=rootZones(treesAt);
  const clear=([x,,z,h])=>!inWood(x,z,h*.81);
  const beds=roses(root,shrubs.filter(clear),low),breeze=wildflowers(root,patches.filter(clear),low);
  const petals=driftingPetals(root,low?94:182,8,V(0,0,-1.5));
  const flutter=butterflies(root,4,V(5.43,1.16,-5.57),1.32);
  return (t,eye,camera)=>{petals(t);flutter(t);wind(t,eye,camera);beds(t,eye,camera);breeze(t)};
}
