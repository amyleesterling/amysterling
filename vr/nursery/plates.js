// Offline atlas for the habitat map. The same textured GLBs supply both
// the field illustrations and the living animals. In a desktop browser at
// /vr/nursery/ run await (await import('./plates.js')).plates().
import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';
import {wetEyes} from './eyes.js?v=zoo1';
const names=[
 'crest','runner','frill','amber','sorrel','stego','anky','para','dilo',
 'psitta','pachy','brachio','maia','theri','deino','spino','sino','micro'
];

export async function plates(special=false){
 const models=special?['patago','argentino','dread']:names;
 const engine=new T.WebGLRenderer({alpha:true,antialias:true});
 const scene=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.05,85);
 const key=new T.DirectionalLight(0xffebce,2.75);
 key.position.set(5,4,5);
 const rim=new T.DirectionalLight(0xffdc89,4.2);
 rim.position.set(-4,3,-2);
 scene.add(key,rim,new T.HemisphereLight(0xf7fdff,0xf6dbaa,1.98));
 const art=document.createElement('canvas'),ctx=art.getContext('2d');
 const w=624,h=314;
 art.width=w*3;art.height=h*Math.ceil(models.length/3);
 engine.setSize(w*2,h*2);
 const loader=new GLTFLoader();
 ctx.imageSmoothingQuality='high';
 const box=new T.Box3(),point=new T.Vector3(),result=new T.Vector3();
 try{
   for(const [i,k] of models.entries()){
     const animal=(await loader.loadAsync('assets/rigs/'+k+'.glb')).scene;
     wetEyes(animal,k);
     if(special)animal.traverse(o=>{
       if(o.material?.vertexColors)o.material.color.setRGB(1.58,1.83,2.14);
     });
     scene.add(animal);animal.updateMatrixWorld(true);
     const body=animal.getObjectByProperty('isSkinnedMesh',true);
     lens.position.set(16,2.3,i===17?17:i===11?10:8.4);lens.lookAt(0,.5,0);lens.updateMatrixWorld();
     box.makeEmpty();
     for(let j=0;j<body.geometry.attributes.position.count;j++){
       body.getVertexPosition(j,point).applyMatrix4(body.matrixWorld).applyMatrix4(lens.matrixWorldInverse);
       box.expandByPoint(point);
     }
     const half=Math.max(box.max.y-box.min.y,(box.max.x-box.min.x)*h/w)*.526;
     box.getCenter(result);
     lens.left=result.x-half*w/h;lens.right=result.x+half*w/h;
     lens.bottom=result.y-half;lens.top=result.y+half;lens.updateProjectionMatrix();
     engine.render(scene,lens);
     ctx.drawImage(engine.domElement,i%3*w,Math.floor(i/3)*h,w,h);
     scene.remove(animal);
     animal.traverse(m=>{
       m.skeleton?.dispose();m.geometry?.dispose();
       if(!m.material)return;
       for(const t of Object.values(m.material))if(t?.isTexture)t.dispose();
       m.material.dispose();
     });
   }
   const href=art.toDataURL('image/webp',.952);
   const a=document.createElement('a');a.download=special?'titans.webp':'animals.webp';a.href=href;a.click();
 }finally{engine.dispose()}
}
