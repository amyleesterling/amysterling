// The estuary is an extra stretch of road, not a numbered family.
// Keep the bay itself in the valley when visitors are looking back.
import * as T from 'three';
import {group,meshes,V,smooth} from '../cretaceous/field.js';
import {water} from './currents.js?v=atlas1';
import {inletZ} from './route.js?v=atlas1';
import {standalone} from './quality.js?v=atlas1';
import {silhouettes} from './wetland.js?v=atlas1';
const {sin,cos,PI}=Math;
export const crossingTime=18.5;

export function cove(scene){
 const bank=group(scene);
 const ocean=water(scene,bank,-1,[]);
 function show(t,x,z){
   bank.visible=x<100&&Math.abs(z-inletZ)<39;
   if(bank.visible)ocean.tick(t);
 }
 return {show,ocean};
}

// The road moves more slowly by the water, without ever stopping.
export function cruise(p){
 return p+.114*sin(2*PI*p);
}

function swim(model,k,root,ocean){
 const {scene,animations}=model;
 const frame=group(root),scale=k?1.96:5.33;
 frame.name=k?'Young swimmer':'Adult swimmer';
 frame.add(scene);scene.scale.setScalar(scale);
 scene.getObjectByProperty('isSkinnedMesh',true).frustumCulled=false;
 const bones={};
 scene.traverse(b=>{if(b.isBone)bones[b.name]=b});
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
 function tick(t,forward){
   // A smaller animal makes faster, shallower strokes, staying on
   // the shore side. The two lanes run parallel to the Jeep.
   const d=forward?-1:1,clock=t*(k?3.95:2.19)+(k?1.1:0);
   const dip=smooth(t,k?5.4:1.8,k?7.1:4.75)-smooth(t,k?8.1:6.2,k?9.52:9.1);
   const aim=sin(clock-.84);
   frame.position.set((k?8.43:13.07)+.54*cos(t*.5+(k?2:0))+.122*aim,
     -scale*((k?.604:.612)+dip*.114)+.063*cos(clock*1.76)-.085,
     inletZ+d*((k?.51:.405)*(t-10)+(k?.34:0)+.117*sin(clock*2)));
   frame.rotation.set(.021*aim,(forward?PI:0)+.068*cos(clock)+d*.064,.044*sin(clock-.93),'YXZ');
   frame.getWorldQuaternion(basis);
   mixer.setTime((t*(k?.52:.286))%animations[0].duration);
   stroke('Tail',-.028,.248*sin(clock-1.63),0);
   stroke('TailTip',.061,.42*sin(clock-2.75),-.044*aim);
   stroke('Neck',.078+.305*dip,-.06*cos(clock),0);
   stroke('UpperNeck',.062+.115*dip,-.086*cos(clock),0);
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
export async function sailing(load,ocean){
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
 if(animals.length){
   const surface=ocean.sheet;
   mirror=silhouettes(root,animals.map(a=>a.frame),surface,surface.material.uniforms);
 }
 let disposed=false;
 return {root,swimmers:animals.length,
   tick(t,forward){
     for(const a of animals)a.tick(t,forward);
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
}
