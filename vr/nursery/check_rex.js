// In the safari console run await import('./check_rex.js?v=herd1'). Test the same
// skinned models used for the visit, including the otherwise hidden jaw.
import {build} from './families.js?v=herd1';
import {Vector3} from 'three';
import {standalone} from './quality.js?v=zoo1';

const scene=await build(3),{root}=scene;
const amber=root.getObjectByName('Amber');
const jaw=amber.getObjectByName('Jaw');
const floor=amber.getObjectByName('Mouth floor'),roof=amber.getObjectByName('Ridged palate');
const chicks=['Cinnamon','Pepper'].map(name=>root.getObjectByName(name));
const honey=root.getObjectByName('Honey'),cap=root.getObjectByName('Shell_top');
const tips=chicks.map(c=>['HindLToes','HindRToes'].map(k=>c.getObjectByName(k)));
const point=new Vector3();
function update(t,crack=t-.7){
 scene.tick(t,1/30,crack);
 root.updateMatrixWorld(true);
}
function last(mesh){
 const v=mesh.geometry.attributes.position;
 return new Vector3().fromBufferAttribute(v,v.count-1).applyMatrix4(mesh.matrixWorld);
}
try{
 scene.arrive(0);
 const stems=root.getObjectByName('Branches_and_fronds'),geo=stems.geometry;
 if(!stems.material.map||!stems.material.vertexColors||stems.material.transparent||
   geo.groups.length||!geo.index)throw Error('Missing opaque nest lining');
 for(const name of ['position','normal','uv','color']){
   const a=geo.attributes[name];
   if(a?.count!==geo.attributes.position.count||!a.array.every(Number.isFinite))throw Error('Invalid nest '+name);
 }
 const triangles=geo.index.count/3;
 const compact=standalone||matchMedia('(pointer:coarse)').matches;
 if(triangles> (compact?20000:145000)||triangles<10000)throw Error('Unexpected lining density '+triangles);
 console.log('One opaque nest lining',triangles,'triangles');
 update(0);const rest=cap.position.clone();
 if(honey.visible||floor.parent.visible)throw Error('Open before the first call');
 update(4.5);
 const offset=last(floor).distanceTo(last(roof))/root.scale.y;
 if(!(offset>.26&&offset<.41&&honey.visible&&cap.position.x<-.43))throw Error('Missing hatch or call');
 for(const part of [floor,roof,amber.getObjectByName('Tongue')]){
   if(!part.material.map||!part.material.normalMap)throw Error('Missing surface detail');
   if(!part.geometry.attributes.position.array.every(Number.isFinite))throw Error('Invalid mouth surface');
 }
 update(5.7,0);
 if(honey.visible||cap.position.distanceTo(rest)>.000001||jaw.rotation.x||floor.parent.visible)throw Error('Reset failed');
 const lastPrint=tips.map(row=>row.map(b=>b.getWorldPosition(new Vector3())));
 const span=chicks.map(()=>[Infinity,-Infinity]);
 for(let k=231;k<=42*30;k++){
   const t=k/30;update(t);
   if(chicks[0].position.distanceTo(chicks[1].position)<1.36)throw Error('Sibling overlap at '+t);
   for(const [j,feet] of tips.entries()){
     const x=chicks[j].position.x;
     span[j]=[Math.min(span[j][0],x),Math.max(span[j][1],x)];
     let support=false;
     for(const [n,b] of feet.entries()){
       b.getWorldPosition(point);
       const previous=lastPrint[j][n];
       if(previous.distanceTo(point)<.001)support=true;
       previous.copy(point);
     }
     if(k>231&&k<42*30&&!support)throw Error('No planted foot on '+chicks[j].name+' at '+t);
   }
 }
 if(span.some(([a,b])=>b-a<6))throw Error('No chase');
 console.log('Hatch, mouth and chase passed',span);
}finally{scene.dispose()}
