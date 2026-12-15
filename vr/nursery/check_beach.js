// On the safari page run await import('./check_beach.js'). Walk the real
// skinned soles over the beach in world space, including Cobalt's pivot.
// Sampling just the two bone origins would miss offset or stretched toes.
import {build} from './families.js?v=shore2';
import {Vector3} from 'three';

const scene=await build(3),{root}=scene;
const dad=root.getObjectByName('Cobalt');
const mesh=dad.getObjectByProperty('isSkinnedMesh',true);
const {position,skinIndex}=mesh.geometry.attributes;
const point=new Vector3(),feet=[[],[]];
function vertex(i){
 return mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
}
function frame(t){
 scene.tick(t,1/30,Infinity);
 root.updateMatrixWorld(true);
 if(root.getObjectByName('Forest nest').visible)throw Error('Nest on the beach');
}
try{
 scene.arrive(0);
 scene.coast(true);
 root.updateMatrixWorld(true);
 for(let i=0;i<position.count;i++){
   if(vertex(i).y>.135)continue;
   const bone=mesh.skeleton.bones[skinIndex.getX(i)];
   feet[+bone.name.startsWith('HindR')].push(i);
 }
 if(feet.some(ids=>ids.length<30))throw Error('Missing foot skin weights');
 const lifts=[0,0],air=[false,false],last=[null,null],center=new Vector3();
 let furthest=-Infinity,nearest=Infinity,maxSlip=0;
 for(let n=0;n<843;n++){
   const t=28.1+n/30;
   frame(t);
   if(!dad.visible)throw Error('Missing father');
   nearest=Math.min(nearest,dad.position.x);furthest=Math.max(furthest,dad.position.x);
   let support=false;
   for(const [side,indices] of feet.entries()){
     center.set(0,0,0);
     let low=Infinity;
     for(const i of indices){
       center.add(vertex(i));low=Math.min(low,point.y);
     }
     center.divideScalar(indices.length);
     if(low<-.004)throw Error('Toe intersects sand at '+t);
     if(!air[side]&&low>.054)lifts[side]++;
     air[side]=low>.054;
     if(low<.004){
       const drift=last[side]?center.distanceTo(last[side]):0;
       if(drift<.001){
         support=true;maxSlip=Math.max(maxSlip,drift);
       }
     }
     (last[side]??=new Vector3()).copy(center);
   }
   if(!support)throw Error('No planted foot at '+t);
 }
 if(lifts.some(n=>n<10)||furthest-nearest<11)throw Error('Missing steps or approach');
 console.log('Cobalt steps',lifts,'maximum support drift (m)',maxSlip);
 for(const mode of ['trail','walk']){
   scene.excursion(mode,0);
   for(let k=0;k<=140;k++){
     frame(k*(mode==='walk'?41:18.6)/140);
     if(dad.visible)throw Error('Unexpected father on '+mode);
   }
 }
 scene.coast(false);scene.arrive(0);scene.tick(3,.1,3);
 if(!root.getObjectByName('Forest nest').visible)throw Error('No nest on return');
}finally{scene.dispose()}
