import * as T from 'three';
import {line} from './basin.js?v=coast2';

// A shallow scooping sip is one interpretation of a deep, toothless jaw
// in a wet habitat (Lee et al., Nature 2014, doi:10.1038/nature13874).
// The youngster pauses in the pool on the first half of its 25 s loop
// and on dry land on the other half. Only scoop at the wet pause.
const {sin,cos,asin,atan2,hypot}=Math;
const step=T.MathUtils.smoothstep;
const beat=(age,kid)=>kid?(age%25-7.14)*1.36:age%12.5-2.48;
const dip=u=>step(u,.14,2.36)-step(u,3.44,5.11);
export const feedingBend=(age,kid)=>(kid?.068:.054)*dip(beat(age,kid));

// Both jaws share the same pair of detail maps. The family owns the
// materials and disposes their textures together when it leaves the scene.
const surfaces=new WeakMap();
function lineBill(actor){
 let maps=surfaces.get(actor.parent);
 if(!maps){
   const loader=new T.TextureLoader();
   maps=Promise.all(['lining','papillae'].map(name=>loader.loadAsync('assets/'+name+'.webp')))
     .catch(()=>null);
   surfaces.set(actor.parent,maps);
 }
 actor.traverse(({material:m})=>{
   if(m?.name!=='Bill lining')return;
   m.roughness=.43;
   // Keep the baked colours until both textures arrive. An empty
   // normal or albedo map turns the open mouth black on slow links.
   maps.then(pair=>{
     if(!pair)return;
     [m.map,m.normalMap]=pair;
     m.map.colorSpace=T.SRGBColorSpace;
     m.normalScale.set(.29,.29);
     m.color.setRGB(1.28,1.58,1.37);
     m.needsUpdate=true;
   });
 });
}

export function scoop(actor,kid){
 const model=actor.children[0],neck=model.getObjectByName('Neck');
 const jaw=model.getObjectByName('Jaw');
 if(!jaw)return ()=>{};
 lineBill(actor);
 const h=model.scale.y*actor.parent.scale.y;
 const q=new T.Quaternion(),inv=actor.getWorldQuaternion(new T.Quaternion()).invert();
 const joints=['Neck','UpperNeck','Skull'].map(name=>{
   const node=model.getObjectByName(name);
   return {node,bind:node.getWorldQuaternion(new T.Quaternion()).premultiply(inv)};
 });
 const pos=new T.Vector3(),desired=new T.Quaternion(),angles=new T.Euler();
 // Neck lengths in units of model height, independent of scene scaling.
 const local=b=>model.worldToLocal(b.getWorldPosition(new T.Vector3()));
 const start=local(neck),end=local(joints[2].node);
 const rise=atan2(end.y-start.y,end.z-start.z),length=end.distanceTo(start);
 const tip=local(jaw).sub(end).add(pos.fromArray(jaw.userData.contact));
 const axis=jaw.userData.yaw;

 // Accumulate a specified skull angle in the actor frame. The existing
 // mixer, head-tracking and chirp gestures blend out during the dip.
 function aim(k,pitch,yaw,roll,weight,turn){
   const {node,bind}=joints[k];
   node.getWorldQuaternion(q).premultiply(inv).invert();
   desired.setFromEuler(angles.set(pitch,yaw,roll,'YXZ')).multiply(bind).multiply(q);
   const {x,y,z,w}=desired;
   const d=hypot(x,y,z);
   if(d<1e-8)return;
   const r=2*atan2(d,Math.abs(w))/d*weight*(w<0?-1:1);
   turn(node.name,r*x,r*y,r*z);
 }

 return (age,turn)=>{
   const u=beat(age,kid);
   if(u<0||u>6.96)return;
   const f=dip(u);
   const weight=step(u,0,1.21)-step(u,5.48,6.96);
   const swallow=step(u,4.31,5.33)-step(u,5.58,6.51);
   const open=step(u,1.09,2.08)-step(u,2.65,3.32);
   const gulp=step(u,4.77,4.99)-step(u,5.07,5.29);
   const shake=(step(u,5.48,5.76)-step(u,5.76,6.66))*sin((u-5.42)*14.3);
   // Rock about the hip and bend the knees before extending the neck.
   // Counter-rotate the legs about that same axis to keep the feet fixed.
   const lean=(kid?.393:.358)*f;
   turn('Pelvis',lean,0,0);
   for(const side of ['L','R']){
     turn('Hind'+side+'Thigh',-lean,0,0);
     turn(side+'Arm',-.91*lean,0,(side==='L'?-1:1)*.08*f);
   }
   turn('Tail',-.62*lean,0,0);

   // Keep the bill pointing forward and down. Solve the neck arcs for
   // the required depth instead of tipping the face past vertical.
   actor.getWorldQuaternion(inv).invert();
   const pitch=.497-.082*open;
   const toWater=(line-neck.getWorldPosition(pos).y)/h;
   const clearance=(.030*open-.0045);
   const sink=toWater+clearance-(tip.y*cos(pitch)-tip.z*sin(pitch));
   const curve=-.084;
   const reach=rise-asin(T.MathUtils.clamp(sink/(length*cos(curve)),-.91,.91));
   const yaw=.08*sin(age*1.7)*(1-f)+.08*(step(u,2.04,3.04)-step(u,3.04,4.2));
   const roll=.016*sin(age*3.32)+.112*shake;
   aim(0,.141+(reach-curve-.141)*f-.209*swallow,.38*yaw,0,weight,turn);
   aim(1,.22+(reach+curve-.22)*f-.339*swallow,.72*yaw,0,weight,turn);
   aim(2,.22+(pitch-.22)*f-.613*swallow+.046*gulp,yaw+.072*shake,roll,weight,turn);
   const gape=(kid?.244:.271)*open+.066*gulp;
   turn('Jaw',gape*cos(axis),0,-gape*sin(axis));
 };
}
