// The cove belongs to the valley. Its swimmers belong to one stop.
import * as T from 'three';
import {group,meshes,V,smooth} from '../cretaceous/field.js';
import {remember} from './riverside.js?v=stride1';
import {water,metres} from './currents.js?v=coast2';
import {inletZ} from './route.js?v=tidal1';
import {standalone} from './quality.js?v=zoo1';
import {silhouettes} from './wetland.js?v=zoo3';
import {voiceJaw} from './vocal-jaws.js?v=coast2';
const {sin,cos,PI}=Math;

export function cove(scene){
 const bank=group(scene);
 const ocean=water(scene,bank,-1,[]);
 function show(t,x,z){
   bank.visible=x<100&&Math.abs(z-inletZ)<39;
   if(bank.visible)ocean.tick(t);
 }
 return {show,ocean};
}

function swim(model,k,root,ocean){
 const {scene,animations}=model;
 const frame=group(root),scale=k?1.96:5.33;
 frame.name=k?'Young swimmer':'Adult swimmer';
 frame.add(scene);scene.scale.setScalar(scale);
 scene.getObjectByProperty('isSkinnedMesh',true).frustumCulled=false;
 const bones={};
 scene.traverse(b=>{if(b.isBone)bones[b.name]=b});
 // The mixer omits writes while a keyframe is held. Undo the previous
 // swimming offsets before sampling or the pose doubles at the loop seam.
 const base=remember(Object.values(bones));
 const mixer=new T.AnimationMixer(scene);
 mixer.clipAction(animations[0]).play();
 const q=new T.Quaternion(),basis=q.clone(),axis=V(),dir=V();
 function stroke(name,x,y,z){
   const b=bones[name];
   if(!b)return;
   b.parent.getWorldQuaternion(q).invert();
   axis.set(x,y,z);
   const angle=axis.length();
   axis.normalize().applyQuaternion(basis).applyQuaternion(q);
   b.quaternion.premultiply(q.setFromAxisAngle(axis,angle));
 }
 let wake=-1,crest=-1;
 function tick(t){
   // Swim on separate, closed courses, facing the tangent to each arc.
   // Float, roll and alternate the sculling strokes about that heading.
   const clock=t*(k?3.95:2.19)+(k?1.1:0);
   const beat=t%(k?15.9:21.4);
   const dip=smooth(beat,k?5.4:1.8,k?7.1:4.75)-smooth(beat,k?8.1:6.2,k?9.52:9.1);
   const aim=sin(clock-.84),phase=t*2*PI/(k?31.6:38.8)+(k?.28:-.49);
   const rx=k?1.62:4.15,rz=k?3.64:5.3;
   const yaw=Math.atan2(rx*sin(phase),-rz*cos(phase));
   frame.position.set((k?8.38:17.62)-rx*cos(phase)+.064*aim*cos(yaw),
     -scale*((k?.604:.612)+dip*.114)+(k?.039:.063)*cos(clock*1.76)-.085+(k?.121*(1-dip):0),
     inletZ-rz*sin(phase)-.064*aim*sin(yaw));
   frame.rotation.set(.021*aim,yaw+.068*cos(clock),.044*sin(clock-.93),'YXZ');
   if(t<wake-1)wake=crest=t;
   frame.getWorldQuaternion(basis);
   base.restore();
   const clip=animations[0],first=clip.tracks[0].times[0];
   mixer.setTime(first+t*(k?.52:.286)%(clip.duration-first));
   base.save();
   stroke('Tail',-.028,.248*sin(clock-1.63),0);
   stroke('TailTip',.061,.42*sin(clock-2.75),-.044*aim);
   stroke('Neck',.078+.305*dip,-.06*cos(clock),0);
   // Keep the young animal's nostrils above the wave crests between
   // dives. The lower jaw follows the snout instead of slicing the foam.
   stroke('UpperNeck',.062+.115*dip-(k?.079*(1-dip):0),-.086*cos(clock),0);
   stroke('Skull',-.114-.15*dip+.035*sin(clock),.091*sin(t*1.64),-.07*aim);
   for(const side of ['L','R']){
     const phase=side==='L'?clock:clock+PI;
     stroke('Hind'+side+'Thigh',.82+.38*cos(phase),0,0);
     stroke('Hind'+side+'Shin',.33+.23*sin(phase),0,0);
     stroke('Hind'+side+'Foot',-.65-.16*sin(phase),0,0);
     stroke(side+'Arm',.45+.32*sin(phase),0,(side==='L'?-1:1)*.12);
   }
   if(t>wake){
     dir.set(0,0,k?-.21:-.29).multiplyScalar(scale);
     frame.localToWorld(dir);
     ocean.push(dir.x,dir.z,scale*.11);
     wake=t+(k?.58:.39);
   }
   if(t>crest){
     bones.Neck.getWorldPosition(dir);
     ocean.push(dir.x,dir.z,scale*.082);
     crest=t+(k?.66:.48);
   }
 }
 return {frame,tick,stop:()=>mixer.stopAllAction()};
}
async function sailing(load,ocean){
 const root=new T.Group();
 root.name='Tidal channel';
 const results=await Promise.allSettled(['rigs/spino','rigs/spinokid','coast_land_rocks_02']
   .map(key=>load('assets/'+key)));
 let mirror;
 const animals=[];
 for(const [k,res] of results.entries()){
   if(res.status!=='fulfilled')continue;
   if(k<2){
     animals.push(swim(res.value,k,root,ocean));
     continue;
   }
   for(const m of meshes(res.value.scene)){
     m.material.metalness=0;m.material.roughness=.87;m.material.side=T.DoubleSide;
     // Layer scans of closed rock shelves. A single vertical cliff scan
     // has open ends that the moving Jeep could see right through.
     const places=[
       [7.4,-.33,13.2,.81,.97,.86,.24],[6.9,-.32,-12.8,.86,.91,1.17,-.22],
       [22,-.4,12.28,1.14,2.01,1.7,.74],[28,-.53,-13.2,1.63,2.18,1.35,1.12],
       [32,-1.56,18.35,3.15,5.6,2.83,1.11],[38,-1.36,-17.8,3.42,4.84,2.62,-.96],
       [53,-.82,-13.12,2.39,2.35,2.52,.54],[66,-.64,17.57,2.85,2.31,3.45,-.63]];
     for(const [x,y,z,w,h,l,a] of places){
       if(standalone&&x>=51)continue;
       const rock=new T.Mesh(m.geometry,m.material);
       rock.scale.set(w,h,l);rock.position.set(x,y,inletZ+z);rock.rotation.y=a;
       root.add(rock);
     }
   }
 }
 // Do not substitute a different species if a model transfer failed.
 if(animals.length===2){
   const surface=ocean.sheet;
   mirror=silhouettes(root,animals.map(a=>a.frame),surface,surface.material.uniforms);
 }
 let disposed=false;
 const bay={root,animals,
   tick(t){
     for(const a of animals)a.tick(t);
   },
   reflect(renderer,camera){
     mirror?.draw(renderer,camera,true);
   },
   dispose(){
     if(disposed)return;
     disposed=true;root.removeFromParent();
     mirror?.dispose();
     ocean.sheet.material.uniforms.reflecting.value=false;
     ocean.sheet.material.uniforms.image.value=null;
     for(const a of animals)a.stop();
     const resources=new Set();
     root.traverse(m=>{
       if(m.skeleton)resources.add(m.skeleton);
       if(m.geometry)resources.add(m.geometry);
       if(!m.material)return;
       resources.add(m.material);
       for(const v of Object.values(m.material))if(v?.isTexture)resources.add(v);
     });
     for(const r of resources)r.dispose();
   }
 };
 if(animals.length!==2){
   bay.dispose();
   throw results.slice(0,2).find(x=>x.status==='rejected')?.reason??new Error('Could not load Spinosaurus');
 }
 return bay;
}

// The stationary overlook and the two drive legs share one uninterrupted
// clock, one reflection and one pair of animals. No ocean animation loops
// back to its first pose when the driver reaches the sign.
export async function seaFamily(root,load,ocean){
 const world=metres(root);
 const own=!ocean;
 if(own)ocean=water(root,world,-1,[]);
 const school=await sailing(load,ocean);
 world.add(school.root);
 const voices=[],temp=V();
 let start=null,previous=-100,call=-100,through=false;
 const cue=t=>{start=t;previous=-100;call=-100;through=false};
 const head=k=>school.animals[k].frame.getObjectByName('Skull');
 return {
   root,voices,lead:school.animals[1].frame,reflect:school.reflect,
   hint:'Follow the smaller sail along the shore.',
   arrive(t){if(!through||start===null)cue(t);through=false},
   settle(t){
     // The first visible frame starts a through visit.
     if(t===undefined){cue(null);through=true}
     else cue(t-5.2);
   },
   chirp(t){call=t-start},
   river(t){
     cue(t-11.6);
     return {eye:V(-2.48,1.21,inletZ),target:V(8.68,.74,inletZ+.39)};
   },
   tick(t){
     if(start===null)start=t;
     const age=t-start;
     voices.length=0;
     if(own)ocean.tick(age);
     school.tick(age);
     for(const k of [0,1]){
       const a=age-call-(k?.39:1.53),b=(age-(k?2.43:10.34)+28)%28;
       const u=Math.min(a<0?Infinity:a,b),skull=head(k);
       const clear=skull.getWorldPosition(temp).y>.32;
       const length=k?.43:1.08;
       voiceJaw(skull,clear&&u<length?Math.sin(Math.PI*(u/length)**.71):0);
       if(clear&&age-previous>0&&age-previous<.55&&u<age-previous)
         voices.push({pitch:k?1.86:.87,anchor:skull,pos:temp.clone(),offset:u});
     }
     previous=age;
   },
   dispose(){
     school.dispose();
     if(own){ocean.sheet.geometry.dispose();ocean.sheet.material.dispose();ocean.dispose()}
   }
 };
}
