// Run await import('./check_beach.js?v=herd1') from the safari console. Test the
// lowest skinned vertices, including every turn, against the same sand
// profile as the renderer. Tracking just the bone origins missed a dip
// in the shelf under Amber's outside toe when she turned towards the sea.
import {build} from './families.js?v=cove1';
import {sandHeight} from './coastground.js?v=cove1';
import {Vector3} from 'three';
import {walkSeconds} from './promenade.js?v=cove1';

const scene=await build(3),{root}=scene;
const dad=root.getObjectByName('Cobalt'),mom=root.getObjectByName('Amber');
const point=new Vector3(),local=new Vector3();
function frame(t){
 scene.tick(t,1/30,Infinity);
 root.updateMatrixWorld(true);
 if(root.getObjectByName('Forest nest').visible)throw Error('Nest on the beach');
}

function check(actor,mode,start,end,minimum){
 const mesh=actor.getObjectByProperty('isSkinnedMesh',true);
 const {position,skinIndex}=mesh.geometry.attributes;
 const feet=[[],[]],inverse=root.matrixWorld.clone().invert();
 for(let i=0;i<position.count;i++){
   if(position.getY(i)>.023)continue;
   const bone=mesh.skeleton.bones[skinIndex.getX(i)];
   if(!/^Hind[LR](Toes|Foot|Digit[1-4](Claw)?)$/.test(bone.name))throw Error('Wrong sole weights on '+actor.name);
   feet[+bone.name.startsWith('HindR')].push(i);
 }
 if(feet.some(ids=>ids.length<30))throw Error('Missing foot skin weights');
 const lifts=[0,0],air=[false,false],last=[null,null],center=new Vector3();
 let furthest=-Infinity,nearest=Infinity,maxSlip=0;
 let gape=0,reach=0;
 const jaw=actor.getObjectByName('Jaw');
 const arms=['L','R'].map(s=>['Arm','Elbow','Hand'].map(k=>actor.getObjectByName(s+k)));
 const initial=arms.map(chain=>chain.map(b=>b.position.length()));
 const digits=mesh.skeleton.bones.filter(b=>/^Hind[LR]Digit/.test(b.name));
 if(digits.length!==14)throw Error('Expected two sets of four digits and three claw joints');
 const weighted=new Set(),moving=new Set();
 const weights=mesh.geometry.attributes.skinWeight;
 for(let j=0;j<position.count;j++)for(let k=0;k<4;k++)
   if(weights.getComponent(j,k)>.06)weighted.add(mesh.skeleton.bones[skinIndex.getComponent(j,k)]);
 if(digits.some(b=>!weighted.has(b)))throw Error('Unweighted digit on '+actor.name);
 for(let n=0;n<=Math.round(30*(end-start));n++){
   const t=start+n/30;
   frame(t);
   for(const b of digits)if(Math.abs(b.quaternion.w)<.99999)moving.add(b);
   if(dad.visible!==(actor===dad||mode==='walk'))throw Error('Unexpected cast on '+mode);
   nearest=Math.min(nearest,actor.position.x);furthest=Math.max(furthest,actor.position.x);
   let support=false;
   for(const [side,indices] of feet.entries()){
     center.set(0,0,0);
     let low=Infinity;
     for(const i of indices){
       mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
       center.add(point);
       local.copy(point).applyMatrix4(inverse);
       low=Math.min(low,(local.y-sandHeight(local.x,local.z))*root.scale.y);
     }
     center.divideScalar(indices.length);
     if(low<-.004)throw Error(mode+' toe intersects sand at '+t+' by '+low);
     if(!air[side]&&low>.054)lifts[side]++;
     air[side]=low>.054;
     if(low<.009){
       const drift=last[side]?center.distanceTo(last[side]):0;
       if(drift<.001){
         support=true;maxSlip=Math.max(maxSlip,drift);
       }
     }
     (last[side]??=new Vector3()).copy(center);
     arms[side].forEach((b,i)=>{
       if(Math.abs(b.position.length()-initial[side][i])>1e-6)throw Error('Arm stretch');
     });
   }
   if(!support)throw Error('No planted foot on '+mode+' at '+t);
   const angle=2*Math.acos(Math.min(1,Math.abs(jaw.quaternion.w)));
   if(actor===dad&&t>=34.5&&t<=36.5){
     gape=Math.max(gape,angle);reach=Math.max(reach,Math.abs(arms[0][1].rotation.x));
   }
   if(actor===dad&&t>=38&&angle>.001)throw Error('Open jaws at nuzzle');
 }
 if(lifts.some(n=>n<minimum)||(mode!=='trail'&&furthest-nearest<11))throw Error('Missing steps or approach on '+mode);
 if(actor===dad&&(gape<.57||reach<.3))throw Error('Missing jaw or arm movement in the roar');
 if(moving.size!==digits.length)throw Error(actor.name+' has static digits '+digits.filter(b=>!moving.has(b)).map(b=>b.name));
 console.log(actor.name,mode,'steps',lifts,'maximum support drift (m)',maxSlip);
}
try{
 scene.arrive(0);
 scene.coast(true);
 root.updateMatrixWorld(true);
 check(dad,'visit',0,75,23);
 scene.excursion('trail',0);
 check(mom,'trail',0,18.6,12);
 scene.excursion('walk',0);
 check(mom,'walk',0,walkSeconds,43);
 scene.coast(false);scene.arrive(0);scene.tick(3,.1,3);
 if(!root.getObjectByName('Forest nest').visible)throw Error('No nest on return');
}finally{scene.dispose()}
