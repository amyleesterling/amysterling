import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';

let pending,template;
export function prepareDarner(){
 if(!pending)pending=new GLTFLoader().loadAsync('assets/darner.glb').then(({scene})=>{
   scene.traverse(o=>{
     if(!o.isMesh)return;
     o.userData.darner=true;
     if(o.material.transparent){
       o.material.depthWrite=false;
       o.material.side=T.DoubleSide;
       o.material.forceSinglePass=true;
       o.material.map.anisotropy=4;
     }
   });
   template=scene;
 }).catch(error=>{
   pending=null;console.warn('Dragonfly unavailable',error);
 });
 return pending;
}

// The model is 74 mm long. Only the close encounter gets an enlarged
// specimen. Wing roots remain attached to the thorax through the stroke.
export function dragonfly(parent,magnification=1.82){
 const root=new T.Group();root.name='Dragonfly';root.visible=false;
 parent.add(root);
 let hinges;
 function attach(){
   if(!template)return;
   const body=template.clone(true);
   body.scale.setScalar(magnification);
   root.add(body);
   hinges=['ForeL','ForeR','HindL','HindR'].map(n=>body.getObjectByName(n));
 }
 if(template)attach();else prepareDarner().then(attach);
 function fly(t,x,y,z,yaw,perch=0,bank=0){
   root.visible=x!=null&&!!hinges;
   if(!root.visible)return;
   const air=1-perch;
   root.position.set(x,y+.032*air*Math.sin(t*6.4),z);
   root.rotation.set(.082*air*Math.cos(t*3.68)-.065*perch,yaw,bank*air,'YXZ');
   // The following pair leads the stroke. Near a perch the wings open
   // flat in a shallow V and continue to tremble at their tips.
   const phase=t*126+1.55*Math.sin(t*4.3);
   for(let i=0;i<4;i++){
     const side=i%2?1:-1;
     const a=phase+(i<2?0:1.84);
     const lifted=.29+.62*Math.sin(a);
     hinges[i].rotation.set(air*.29*Math.cos(a),side*(.075*air*Math.cos(a)-.082*perch),
        side*(air*lifted+perch*(.08+.024*Math.sin(t*10+i))),'ZXY');
   }
 }
 fly.root=root;
 return fly;
}
