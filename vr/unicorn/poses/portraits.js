import * as T from 'three';

// The portrait camera and the in-world miniature must use the same
// resting angle. The two birds also have matching perches.
export const portrait={
  gingham:-.23,sonnet:-.51,purl:-.075,picocrab:.2,sorbet:.24,capri:-.51,
  spindle:-.22,meringue:.07,nectarine:.02,verbena:-.46,plum:.02,lian:-.535,
  tindra:-.49,aster:-.56,calypso:.27,hugo:-.57,pippa:-.55,vienna:.06,
  ginkgo:-.3,lumi:-.29,fable:.14,sonora:.43,cadence:-.37,sorrel:-.315,minuet:.85,
  atlas:.36,bento:.27,carmine:.13,tango:.08,locket:-.35,miette:.154,moonowlet:-.41
};
export async function prop(key,signal,base='./'){
 if(!('DecompressionStream' in window)||!['minuet','moonowlet'].includes(key))return null;
 const id=key==='minuet'?'bird':'owl';
 const response=await fetch(base+'models/'+id+'-set.gz',{signal});
 if(!response.ok)return null;
 const data=new Uint8Array(await response.arrayBuffer());
 const plate=data[0]===31?await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():data;
 return perch(id,plate,base);
}
async function perch(id,plate,base){
 const root=new T.Group(),mint=id==='bird';
 let trunk;
 if(mint){trunk=await new T.TextureLoader().loadAsync(base+'../assets/forest-trunk.webp');trunk.colorSpace=T.SRGBColorSpace;trunk.wrapS=trunk.wrapT=T.RepeatWrapping;trunk.anisotropy=4}
 const materials=[new T.MeshStandardMaterial({map:trunk,color:0xffe3bb,emissive:0x291508,emissiveMap:trunk,roughness:.81}),new T.MeshStandardMaterial({color:0xd29450,roughness:.73})];
 for(const j of JSON.parse(new TextDecoder().decode(plate))){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(j.position,3));g.setIndex(j.index);
  let mat;
  if(j.color){
   g.setAttribute('color',new T.Float32BufferAttribute(j.color,3));mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.53});
  }else{
   const uv=new Float32Array(g.attributes.position.count*2);
   for(let k=0;k<uv.length/2;k++){uv[2*k]=k%96/96;uv[2*k+1]=j.position[3*k+1]*.93}
   g.setAttribute('uv',new T.BufferAttribute(uv,2));mat=materials;
   let start=0;for(let k=1;k<=j.groups.length;k++)if(j.groups[k]!==j.groups[start]){g.addGroup(3*start,(k-start)*3,j.groups[start]);start=k}
  }
  g.computeVertexNormals();
  const item=new T.Mesh(g,mat);item.castShadow=item.receiveShadow=true;
  item.name=j.name||'Moonflower bough';root.add(item)
 }
 return root
}
