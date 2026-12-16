// Check the surface during a full stride. Short edges alone miss thin
// patches that briefly turn inside out where the thigh meets the barrel.
import assert from 'node:assert/strict';
import {T,loader,raspberry} from './walk-probe.mjs';

const poses=[];
for(let i=0;i<48;i++)poses.push({walk:1,run:1,cycle:i/48,t:i*.317/3});
for(let i=0;i<20;i++){
 const cycle=i/20;
 poses.push({walk:1,run:0,cycle,t:3+i*.163},
   {walk:0,tuck:1,air:1,t:1+i*.233},
   {nuzzle:1,brush:.89,t:i*.349},
   {walk:.56,tuck:.44,air:.12,run:1,cycle,t:i*.129});
}

const vec=()=>new T.Vector3();
const x=vec(),y=vec();
const normal=(a,b,c,out)=>out.crossVectors(x.subVectors(b,a),y.subVectors(c,a));
let inversions=0,smallest=1,largest=1;
for(const id of ['sprinkles','mallow']){
 const pony=await raspberry(loader,id),mesh=pony.meshes[0];
 const {bones,boneInverses}=mesh.skeleton;
 const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
 const indices=mesh.geometry.index.array;
 const points=new Map(),faces=[];
 const rest=i=>vec().fromBufferAttribute(position,i);
 const limb=bones.map(b=>/^(Fore|Hind)[LR]_/.test(b.name));
 const leg=i=>{
   for(let j=0;j<4;j++){
     if(limb[skinIndex.getComponent(i,j)]&&skinWeight.getComponent(i,j)>.02)return true;
   }
   return false;
 };
 for(let i=0;i<indices.length;i+=3){
   const a=indices[i],b=indices[i+1],c=indices[i+2];
   const h=(position.getY(a)+position.getY(b)+position.getY(c))/3;
   if(h<.148||h>.498||!(leg(a)||leg(b)||leg(c)))continue;
   const A=rest(a),B=rest(b),C=rest(c);
   const n=normal(A,B,C,vec()),area=n.length();
   // Exclude degenerate slivers and tiny triangles at sewn UV seams.
   const longest=Math.max(A.distanceToSquared(B),B.distanceToSquared(C),C.distanceToSquared(A));
   if(area<.000004||area<.057*longest)continue;
   const joints=new Map();
   for(const v of [a,b,c]){
     if(!points.has(v))points.set(v,vec());
     for(let k=0;k<4;k++){
       const j=skinIndex.getComponent(v,k),w=skinWeight.getComponent(v,k);
       if(w>0)joints.set(j,(joints.get(j)||0)+w);
     }
   }
   faces.push({a:points.get(a),b:points.get(b),c:points.get(c),n,area,joints});
 }
 assert(faces.length>1800,id+' missing leg surface');
 const mat=new T.Matrix4(),rotation=bones.map(()=>new T.Matrix3());
 const facing=vec(),actual=vec(),delta=vec();
 let lo=1,hi=1,flips=0;
 for(const pose of poses){
   pony.update(pose.t,pose);
   pony.root.updateMatrixWorld(true);
   bones.forEach((bone,k)=>{
     mat.multiplyMatrices(mesh.bindMatrixInverse,bone.matrixWorld)
       .multiply(boneInverses[k]).multiply(mesh.bindMatrix);
     rotation[k].setFromMatrix4(mat);
   });
   for(const [i,p] of points)mesh.getVertexPosition(i,p);
   for(const {a,b,c,n,area,joints} of faces){
     normal(a,b,c,actual);
     // Carry the rest normal with the joints. Compare the geometric
     // normal to it so a turning leg is free to point in any direction.
     facing.setScalar(0);
     for(const [k,w] of joints)facing.addScaledVector(delta.copy(n).applyMatrix3(rotation[k]),w);
     if(actual.dot(facing)<=0)flips++;
     const ratio=actual.length()/area;
     lo=Math.min(lo,ratio);hi=Math.max(hi,ratio);
   }
 }
 console.log(id,faces.length*poses.length,'triangles sampled, area ratio',lo.toFixed(3),hi.toFixed(3),'inversions',flips);
 inversions+=flips;smallest=Math.min(smallest,lo);largest=Math.max(largest,hi);
}
assert.equal(inversions,0,'folded skin during limb flexion');
assert(smallest>.12&&largest<1.65,'excessive change in surface area');
