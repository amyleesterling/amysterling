import * as T from 'three';

export async function coastMaterials(textures,keys){
 const surfaces={};
 const color=['coral','bricks','palms','grit'];
 await Promise.all((keys||[...color,'grains','cavities','scars','relief']).map(async key=>{
   const t=await textures.loadAsync('assets/seashell/'+key+'.webp');
   t.anisotropy=6;
   if(color.includes(key))t.colorSpace=T.SRGBColorSpace;
   t.wrapS=t.wrapT=T.RepeatWrapping;
   surfaces[key]=t;
 }));
 return surfaces;
}

// Project blocks around the tower's axis. Each segment gets a continuous
// U coordinate across the meridian and a metre scale on the doorsteps.
function courses(geo){
 const {position:p,normal:n,uv}=geo.attributes;
 for(let i=0;i<p.count;i++){
   // The lathe has a duplicated edge. Use its U to keep both sides of
   // the seam in phase. The flat upper landing uses a horizontal cut.
   if(Math.abs(n.getY(i))>.86)uv.setXY(i,p.getX(i)*.47,p.getZ(i)*.55);
   else uv.setXY(i,uv.getX(i)*8,p.getY(i)*.583);
 }
}
export function weather(root,scans){
 root.traverse(o=>{
   if(o.material?.userData.finish!=='stone')return;
   const mat=o.material;
   courses(o.geometry);mat.map=scans.bricks;mat.normalMap=scans.relief;
   mat.normalScale.set(.49,.49);
   const apply=mat.onBeforeCompile;
   mat.customProgramCacheKey=()=>'seaworn brick 1';
   mat.onBeforeCompile=shader=>{
     apply(shader);
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
       vec3 face=texture2D(map,vMapUv).rgb;
       float glaze=.69+.49*dot(face,vec3(.27,.64,.09));
       diffuseColor.rgb*=glaze*(.86+.31*face);
     `);
   };
 });
}

export function coralStone(rock,scans){
 const g=rock.geometry,p=g.attributes.position,uv=[];
 // A soft projection on the upper face. Fold sloping sides down the
 // same grain, including the band under the high water mark.
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),y=p.getY(i);
   uv.push(.72*x+.31*y,.82*z-.71*y);
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const mat=new T.MeshStandardMaterial({map:scans.coral,normalMap:scans.cavities,
   normalScale:new T.Vector2(.717,.717),roughness:.614,side:T.DoubleSide,vertexColors:true});
 mat.customProgramCacheKey=()=>'tidal rock';
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying float shoreY;\n'+shader.vertexShader
     .replace('#include <begin_vertex>','#include <begin_vertex>\n shoreY=position.y;');
   shader.fragmentShader='varying float shoreY;\n'+shader.fragmentShader
     .replace('#include <map_fragment>',`
       vec3 sampleA=texture2D(map,vMapUv).rgb;
       vec3 sampleB=texture2D(map,vMapUv*.367+vec2(.32,.05)).rgb;
       float chalk=dot(.845*sampleA+.155*sampleB,vec3(.3,.6,.1));
       float face=smoothstep(-.079,.219,shoreY+.048*chalk);
       diffuseColor.rgb*=mix(vec3(.187,.169,.144),vec3(.331,.303,.316)+sampleA*.553+chalk*.746,face);
     `)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=.187+face*.54;');
 };
 rock.material=mat;
}
