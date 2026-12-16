import * as T from 'three';
import {standalone} from './quality.js?v=zoo1';

// The river and the lagoon live in the same valley. Share the GPU maps
// instead of uploading fresh panorama and gravel textures at each arrival.
let maps;
export function riverMaps(){
 if(!maps){
   const loader=new T.TextureLoader();
   const pebbles=loader.load('assets/river_small_rocks.webp');
   pebbles.wrapS=pebbles.wrapT=T.RepeatWrapping;
   pebbles.anisotropy=standalone?2:4;
   const panorama=loader.load('../cretaceous/assets/sunrise.png');
   panorama.colorSpace=pebbles.colorSpace=T.SRGBColorSpace;
   maps={pebbles,panorama};
 }
 return maps;
}

// Reflect just the three animals. Borrow their animated skeletons and
// geometry. No second forest, lights or shadow maps. Standalone headsets
// and phones use only the shared sky reflection and surface waves.
export function silhouettes(root,animals,surface,uniforms,foliage=null){
 if(standalone||matchMedia('(pointer:coarse)').matches)return null;
 const scene=new T.Scene(),mirror=new T.PerspectiveCamera();
 const film=new T.WebGLRenderTarget(384,216);
 const color=new T.Color(),direction=new T.Vector3(),level=new T.Vector3();
 // Water hides the submerged part of each reflected mesh. The shallow
 // water pass already transmits the visible part of the real feet.
 const clip={value:0};
 const images=animals.map(a=>{
   const source=a.getObjectByProperty('isSkinnedMesh',true);
   const material=new T.MeshBasicMaterial({map:source.material.map,color:0xe2bd90});
   material.onBeforeCompile=s=>{
     s.uniforms.surfaceLevel=clip;
     s.vertexShader='varying float elevation;\n'+s.vertexShader.replace('#include <project_vertex>',
       '#include <project_vertex>\n elevation=(modelMatrix*vec4(transformed,1.)).y;');
     s.fragmentShader='uniform float surfaceLevel; varying float elevation;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',
       'if(elevation<surfaceLevel)discard;');
   };
   const copy=new T.SkinnedMesh(source.geometry,material);
   copy.frustumCulled=false;
   copy.bind(source.skeleton,source.bindMatrix);
       copy.onBeforeRender=()=>{copy.morphTargetInfluences=source.morphTargetInfluences};
   scene.add(copy);
   return copy;
 });
 if(foliage){
   const stalks=foliage.clone();stalks.matrixAutoUpdate=false;
   foliage.updateWorldMatrix(true,false);
   stalks.matrix.copy(foliage.matrixWorld);
   scene.add(stalks);
 }
 uniforms.image.value=film.texture;
 return {
   draw(renderer,camera,visible){
     uniforms.reflecting.value=false;
     if(!visible||renderer.xr.isPresenting)return;
     camera.getWorldPosition(mirror.position);
     const y=surface.getWorldPosition(level).y;
     clip.value=y;
     if(mirror.position.y<y+.02)return;
     mirror.position.y=2*y-mirror.position.y;
     camera.getWorldDirection(direction);direction.y*=-1;
     mirror.lookAt(direction.add(mirror.position));
     mirror.projectionMatrix.copy(camera.projectionMatrix);
     root.updateMatrixWorld(true);
     const target=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
     const shadows=renderer.shadowMap.autoUpdate;
     renderer.getClearColor(color);
     try{
       renderer.shadowMap.autoUpdate=false;
       renderer.setRenderTarget(film);renderer.setClearColor(0,0);
       renderer.render(scene,mirror);
       uniforms.reflecting.value=true;
     }finally{
       renderer.setRenderTarget(target);renderer.setClearColor(color,alpha);
       renderer.shadowMap.autoUpdate=shadows;
     }
   },
   dispose(){
     film.dispose();
     for(const m of images)m.material.dispose();
   }
 };
}
