import * as T from 'three';
import {V,smooth} from '../cretaceous/field.js';
import {bank,floor,waterline} from './riverbed.js?v=coast2';
import {course,passage,footwork,turnAngle} from './footwork.js?v=spit1';
import {pace} from './trails.js?v=spit1';
import {roadZ} from './route.js?v=tidal1';

const {sin,cos,atan2,min,max}=Math;
const clamp=T.MathUtils.clamp;

// A detour uses the very same youngster as the clearing. Restore the
// mixer's last pose before it runs again, including on replay and exit.
export function remember(nodes){
 // Preserve yaw beyond a quarter turn. A quaternion round trip may
 // express the same facing as a half-roll plus a reversed Euler yaw.
 const poses=nodes.map(n=>[n,n.position.clone(),n.isBone?n.quaternion.clone():n.rotation.clone(),n.visible]);
 return {
   save(){for(const a of poses){a[1].copy(a[0].position);a[2].copy(a[0].isBone?a[0].quaternion:a[0].rotation);a[3]=a[0].visible}},
   restore(){for(const [n,p,q,v] of poses){n.position.copy(p);(n.isBone?n.quaternion:n.rotation).copy(q);n.visible=v}}
 };
}
function walker(root,actor,end,eye,adult=false){
 const model=actor.children[0],pelvis=model.getObjectByName('Pelvis');
 const height=actor.scale.y*model.scale.y,scale=root.scale.y,H=height*scale;
 const nodes=[actor,...actor.children];
 model.traverse(b=>{if(b.isBone)nodes.push(b)});
 const rest=remember(nodes),previous=remember(nodes);
 const plant=footwork(model);
 const quad=pelvis.children.some(b=>b.name.startsWith('Fore'));
 const step=(quad?.327:.465)*height;
 const length=clamp(H*3.04,1.83,5.75);
 const time=clamp(length/(H*(quad?.68:1.06)),3.35,6.2);
 const d=adult?.34:.75;
 const heading=atan2(eye.x-end.x,eye.z-end.z);
 const run=course(u=>{
   const z=end.z-(1-u)*length;
   const x=bank(z)+(end.x-bank(end.z))-d*(1-u)-.17*sin(u*Math.PI);
   const local=root.worldToLocal(V(x,0,z));
   const front=atan2(bank(z+.08)-bank(z-.08)+.16*(d-.17*Math.PI*cos(u*Math.PI))/length,.16);
   const yaw=front+turnAngle(heading-front)*smooth(u,.56,1)-root.rotation.y;
   return {x:local.x,z:local.z,yaw};
 },height);
 const approach=passage(run,step);
 const stop=run.at(1,{});
 const peek=passage(course(f=>({x:stop.x,z:stop.z,yaw:stop.yaw+f*(adult?-.64:.94)}),height),step);
 const back=passage(course(f=>({x:stop.x,z:stop.z,yaw:stop.yaw+(1-f)*(adult?-.64:.94)}),height),step);
 const ring=new T.Mesh(new T.RingGeometry(.956,1,40),new T.MeshBasicMaterial({
   transparent:true,opacity:0,color:0xe5fdf8,depthWrite:false
 }));
 ring.rotation.x=-Math.PI/2;ring.visible=false;root.add(ring);
 const point=V();
 let applied=false;
 return {
   actor,time,
   restore(){
     if(applied){previous.restore();applied=false}
     ring.visible=false;
   },
   move(age){
     previous.save();applied=true;rest.restore();actor.visible=true;
     // Other water effects are positioned for the home clearing.
     for(const child of actor.children)if(child!==model)child.visible=false;
     const t=max(0,age-(adult?.15:.34));
     const turn=(t-time-2.14)%(adult?14:11);
     const gait=turn<=0?approach(actor,pace(t/time)):
       turn<5.2?peek(actor,pace(turn/1.84)):back(actor,pace((turn-5.2)/1.79));
     root.localToWorld(point.copy(actor.position));
     const y=floor(point.x,point.z);
     actor.position.y=(y+.002)/scale;
     plant(actor,gait,.01*smooth(t,time-.4,time+.6));
     model.swingArms?.(gait);
     if(y<waterline+.045){
       const f=(t*1.1)%1;
       ring.visible=true;
       point.y=waterline+.009;
       ring.position.copy(root.worldToLocal(point));
       ring.scale.setScalar((.056+.44*f)*min(1.2,height+.32));
       ring.material.opacity=(1-f)**2*(.34+.34*gait.motion);
     }
   }
 };
}

export function riverside(scene,i,cast){
 const {root}=scene;
 const lead=cast[1];
 const height=lead.scale.y*lead.children[0].scale.y*root.scale.y;
 const z=roadZ(i)-6.25,x=bank(z)+.035;
 const distance=1.07+1.79*height;
 const eye=V(x+.53*distance,clamp(height*.71,.57,1.46),z+.85*distance);
 const target=V(x,height*.55+waterline,z);
 const walkers=i===17?[]:[walker(root,lead,V(x,0,z),eye)];
 if(i===0)walkers.push(walker(root,cast[0],V(bank(z-1.97)-.5,0,z-1.97),eye,true));
 let start=null;
 return {
   eye,target,lead,
   get active(){return start!=null},
   visit(t){start=t;return {eye,target}},
   leave(){start=null},
   restore(){for(const a of walkers)a.restore()},
   tick(t){
     if(start==null)return;
     for(const a of walkers)a.move(t-start);
     if(i===17){
       // Approach over the bank, flare, then settle. The glider has
       // winged hind limbs rather than the terrestrial walking rig.
       const a=t-start,forward=smooth(a,0,3.1),remaining=1-forward;
       const height=smooth(a,0,3.19);
       const dx=.53,dz=.85,side=.49*sin(forward*2*Math.PI)*remaining;
       const endX=x-.43,endZ=z+.2;
       const ground=floor(endX,endZ);
       lead.position.copy(root.worldToLocal(V(endX-3.97*dx*remaining+dz*side,
         ground+1.46*(1-height),endZ-3.97*dz*remaining-dx*side)));
       lead.rotation.set(.18*remaining-.22*(smooth(a,2.07,2.72)-smooth(a,2.72,3.17)),
         atan2(dx,dz)-root.rotation.y+.43*remaining*cos(forward*2*Math.PI),
         -.23*remaining*sin(forward*2*Math.PI),'YXZ');
     }
   }
 };
}
