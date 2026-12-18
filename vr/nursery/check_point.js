// Import in the tour console to check every sole against the actual rock
// triangles, including the side faces and the last turn toward the viewer.
import {build} from './families.js?v=cove1';
import {sandHeight} from './coastground.js?v=cove1';
import {along,across,perches,tipStone} from './point-trail.js?v=cove1';
import {pointArrival} from './rock-hop.js?v=cove1';
import {V} from '../cretaceous/field.js';
import * as T from 'three';

const family=await build(3),{root}=family;
family.coast(true);
await family.prepareCoast();
family.excursion('rocks',0);
function at(t){family.tick(t,1/24,Infinity);root.updateMatrixWorld(true)}
at(0);
const geom=root.getObjectByName('The stepping stones').geometry;

const pos=geom.attributes.position,tri=geom.index.array,grid=new Map();
const hash=(i,j)=>i*500+j;
const index=x=>Math.floor(x/.24);
for(let k=0;k<tri.length;k+=3){
 let p=V().fromBufferAttribute(pos,tri[k]),q=V().fromBufferAttribute(pos,tri[k+1]),r=V().fromBufferAttribute(pos,tri[k+2]);
 if(Math.max(p.y,q.y,r.y)<-.5)continue;
 let left=index(Math.min(p.x,q.x,r.x)),right=index(Math.max(p.x,q.x,r.x)),low=index(Math.min(p.z,q.z,r.z)),high=index(Math.max(p.z,q.z,r.z));
 q.sub(p);r.sub(p);let d=q.x*r.z-r.x*q.z;if(!d)continue;
 let face={p,q,r,d:1/d};
 for(let i=left;i<=right;i++)for(let j=low;j<=high;j++){
  const n=hash(i,j);if(!grid.has(n))grid.set(n,[]);grid.get(n).push(face);
 }
}
function ground(x,z){
 let y=sandHeight(x,z);
 for(const {p,q,r,d} of grid.get(hash(index(x),index(z)))||[]){
  const u=((x-p.x)*r.z-(z-p.z)*r.x)*d,w=((z-p.z)*q.x-(x-p.x)*q.z)*d;
  if(u>=-.00001&&w>=-.00001&&u+w<=1.00001)y=Math.max(y,p.y+u*q.y+w*r.y);
 }
 return y;
}
const inv=root.matrixWorld.clone().invert(),mat=new T.Matrix4(),p=V();
const actors=['Amber','Cinnamon','Pepper'].map(name=>{
 const obj=root.getObjectByName(name),m=obj.getObjectByProperty('isSkinnedMesh',true),{position:v,skinIndex:a}=m.geometry.attributes;
 const feet=[[],[]];
 for(let i=0;i<v.count;i++)if(v.getY(i)<.038){
   const b=m.skeleton.bones[a.getX(i)];
   if(b.name.startsWith('Hind'))feet[+b.name.includes('R')].push(i);
 }
 return {name,obj,m,feet,low:[1],high:[-1],miss:[],time:-1,flights:[],air:false};
});
const info=[];
for(let frame=0;frame<=(2*pointArrival+5)*24;frame++){
 if(frame===Math.ceil((pointArrival+2)*24))family.stone(tipStone+1);
 const t=frame/24;at(t);let both=0;
 for(let a of actors){
  mat.multiplyMatrices(inv,a.m.matrixWorld);
  const l=a.feet.map(ids=>{
   let low=[Infinity];
   for(let i of ids){
    a.m.getVertexPosition(i,p).applyMatrix4(mat);let y=ground(p.x,p.z);
    let h=(p.y-y)*root.scale.y;
    if(h<low[0])low=[h,t,along(p.x,p.z),across(p.x,p.z),p.y,y];
   }
   return low;
  });
  const low=l[0][0]<l[1][0]?l[0]:l[1];
  if(low[0]<a.low[0])a.low=low;
  if(low[0]>a.high[0])a.high=low;
  if(low[0]<-.012||a.name==='Amber'&&low[0]>.02){
    if(t>a.time+.38)a.miss.push(low);a.time=t;
  }
  if(low[0]>.035&&!a.air)a.flights.push(t);
  a.air=low[0]>.035;
  if(a.name!=='Amber'&&a.air)both++;
 }
 if(both===2)info.push(t);
}

for(const [k,v] of perches.entries())if(Math.abs(ground(v.x,v.z)-v.y)>.003)throw Error('Visitor off stone '+k+' at '+v.y+' over '+ground(v.x,v.z));
if(info.length)throw Error('Both chicks airborne at '+info[0]);
for(const [i,a] of actors.entries()){
 if(!a.feet[0].length||!a.feet[1].length||a.miss.length||a.flights.length!==[0,2*(tipStone+1),2*(tipStone+2)][i])
   throw Error(a.name+' jumped '+a.flights.length+' times. Bad contacts '+JSON.stringify(a.miss.slice(0,3)));
 console.log(a.name+' · '+a.flights.length+' flights · lowest pad '+(a.low[0]*1000).toFixed(2)+' mm');
}
family.dispose();
console.log('PASS · '+perches.length+' visitor perches and '+(4*tipStone+6)+' alternating jumps, out and back');
