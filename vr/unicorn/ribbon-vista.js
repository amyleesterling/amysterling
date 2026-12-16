// Keep distant landmarks in the skyline. Cluster similar vertices on a
// small grid, then draw a single coloured mesh per moving attraction. The
// reduced mesh still follows the mill rotors, petals and balloon baskets.
import * as T from 'three';
export function vista(parent,object,x,z,range,weld=.29){
 const positions=[],colors=[],indices=[],moving=[];
 const p=new T.Vector3(),c=new T.Color();
 object.traverse(node=>{
   if(!node.isMesh||!node.geometry.attributes.color)return;
   const {position,color}=node.geometry.attributes;
   const clusters=new Map(),first=positions.length/3;
   const links=new Uint32Array(position.count);
   for(let i=0;i<position.count;i++){
     p.fromBufferAttribute(position,i);
     const id=Math.round(p.x/weld)+2048*Math.round(p.y/weld)+4194304*Math.round(p.z/weld);
     let cell=clusters.get(id);
     if(!cell){
       cell={index:first+clusters.size,n:0,p:new T.Vector3(),tint:new T.Color(0)};
       clusters.set(id,cell);
     }
     cell.p.add(p);cell.tint.add(c.fromBufferAttribute(color,i));cell.n++;
     links[i]=cell.index;
   }
   for(const {n,p,tint} of clusters.values()){
     positions.push(...p.multiplyScalar(1/n).toArray());
     colors.push(...tint.multiplyScalar(1/n).toArray());
   }
   const tri=node.geometry.index.array;
   for(let i=0;i<tri.length;i+=3){
     const a=links[tri[i]],b=links[tri[i+1]],c=links[tri[i+2]];
     if(a!==b&&b!==c&&c!==a)indices.push(a,b,c);
   }
   moving.push({node,first,limit:positions.length/3});
 });
 const shape=new T.BufferGeometry();
 const source=new T.Float32BufferAttribute(positions,3);
 const output=source.clone().setUsage(T.DynamicDrawUsage);
 shape.setAttribute('position',output);shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 shape.setIndex(indices);
 const paint=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.63,flatShading:true});
 const distant=new T.Mesh(shape,paint);
 distant.name=object.name+' in the distance';
 distant.frustumCulled=false;parent.add(distant);
 return eye=>{
   object.visible=(eye.x-x)**2+(eye.z-z)**2<range*range;
   distant.visible=!object.visible;
   if(!distant.visible)return;
   object.updateWorldMatrix(true,true);
   for(const {node,first,limit} of moving){
     for(let i=first;i<limit;i++){
       p.fromBufferAttribute(source,i).applyMatrix4(node.matrixWorld);
       output.setXYZ(i,p.x,p.y,p.z);
     }
   }
   output.needsUpdate=true;
 };
}
