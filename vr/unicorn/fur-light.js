// The original sculpt is a resource. Each animal gets its own pose, even
// when two siblings share their geometry, UVs and high-resolution maps.
import * as T from 'three';
import {MeshoptDecoder} from '../egypt/meshopt.js';

export async function menagerie(loader,...names){
  loader.setMeshoptDecoder(MeshoptDecoder);
  const files=await Promise.all(names.map(name=>loader.loadAsync('assets/'+name+'.glb')));
  return Object.fromEntries(names.map((name,i)=>{
    const body=files[i].scene.getObjectByProperty('isSkinnedMesh',true);
    if(!body)throw Error('No skin on '+name);
    return [name,body];
  }));
}
export function animal(parent,source,name,shade=0xffffff,warm=false){
  const skeleton=source.skeleton,root=skeleton.bones[0].clone();
  const joints={};
  root.traverse(b=>{if(b.isBone)joints[b.name]=b});
  const bones=skeleton.bones.map(b=>joints[b.name]);
  const skin=new T.Skeleton(bones,skeleton.boneInverses);
  const coat=source.material.clone();
  coat.color.set(shade);
  coat.side=T.FrontSide;
  if(coat.map)coat.map.anisotropy=4;
  coat.metalness=0;
  if(coat.normalMap)coat.normalScale.multiplyScalar(warm?.56:.711);
  // Keep the baked detail at the silhouette. Quills and guard hairs
  // catch the light more readily than a bill or a bare foot.
  coat.defines={...coat.defines,RED_FOX:warm?1:0};
  coat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec4 _zone; varying vec4 region;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nregion=_zone;');
    shader.fragmentShader='varying vec4 region;\n'+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        float glass=(1.-smoothstep(.013,.062,dot(diffuseColor.rgb,vec3(.24,.63,.13))))*region.w;
        roughnessFactor=mix(max(.45,roughnessFactor),.205,glass);`)
      .replace('#include <opaque_fragment>',`
        float edge=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
        float fuzz=(.64+.36*region.x)*(1.-region.z)*(1.-glass);
        vec3 silk=RED_FOX==1?vec3(.73,.26,.086):vec3(.18,.53,.72);
        outgoingLight+=fuzz*edge*(.031*silk+.16*diffuseColor.rgb);
        outgoingLight=mix(outgoingLight,diffuseColor.rgb*.912,(RED_FOX==1?.254:.135)*fuzz);
        outgoingLight=min(outgoingLight,diffuseColor.rgb*2.54+vec3(.291+glass*.583));
        #include <opaque_fragment>`);
  };
  const mesh=new T.SkinnedMesh(source.geometry,coat);
  mesh.name=name;
  mesh.frustumCulled=false;
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.add(root);mesh.bind(skin,new T.Matrix4());
  parent.add(mesh);
  return {mesh,b:joints};
}

// Near and far share one set of skinned vertices. The optional companion
// contains only triangle indices, in the same order as the source sculpts.
export function distanceSets(fauna,data,order=['brook','skipper','vixen','foxkit']){
  if(!data)return;
  const view=new DataView(data),pending=[];
  let start=0;
  try{
    for(const key of order){
      const g=fauna[key].geometry;
      const size=view.getUint32(start,true),count=view.getUint32(start+4,true),len=view.getUint32(start+8,true);
      if(size!==g.attributes.position.count||!count||count>g.index.count||count%3)return;
      start+=12;
      const out=new Uint8Array(count*4);
      MeshoptDecoder.decodeIndexSequence(out,count,4,new Uint8Array(data,start,len));
      const far=new Uint32Array(out.buffer),near=g.index.array;
      if(!far.every(i=>i<size))return;
      const merged=new Uint32Array(near.length+count);
      merged.set(near);merged.set(far,near.length);
      pending.push({g,merged,near:near.length,count});
      start+=len;
    }
  }catch{return}
  if(start!==data.byteLength)return;
  for(const {g,merged,near,count} of pending){
    g.setIndex(new T.BufferAttribute(merged,1));g.setDrawRange(0,near);
    g.userData.distances={near,count};
  }
}
export function detailRange(geometry,distant){
  const set=geometry.userData.distances;
  if(set)geometry.setDrawRange(distant?set.near:0,distant?set.count:set.near);
}
