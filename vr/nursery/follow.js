import {roadZ} from './route.js';
import * as T from 'three';
import {V,smooth} from '../cretaceous/field.js';
import {bank,floor} from './valley.js?v=plates1';

// The fade covers the long walk from the clearing. In view, mother and
// chick pick their way down two separate paths to the edge of the water.
export function follow(parent,height,stride,young){
 const z0=roadZ(0),end=z0+(young?-5.48:-6.94);
 const x=bank(end)+(young?.074:.275);
 const waypoints=young?
   [[12.2,-7.62],[13.54,-6.22],[14.7,-5.44],[x,end-z0]]:
   [[12.41,-9.42],[13.74,-8.36],[15.07,-7.43],[x,end-z0]];
 const path=new T.CatmullRomCurve3(waypoints.map(([a,b])=>V(a,0,b+z0)));
 const length=path.getLength();
 const ring=new T.Mesh(new T.RingGeometry(.93,1,40),new T.MeshBasicMaterial({
   transparent:true,depthWrite:false,color:0xf1f9eb,side:T.DoubleSide
 }));
 ring.rotation.x=-Math.PI/2;ring.visible=false;parent.add(ring);
 const pos=V(),dir=V();
 return age=>{
   ring.visible=false;
   if(age===null)return null;
   const t=Math.max(0,age-(young?1.05:0));
   const seconds=young?4.06:4.82,ramp=.49;
   const rampUp=t<ramp?t*t/(2*ramp):t-ramp/2;
   const u=t>=seconds?1:t>seconds-ramp?1-(seconds-t)**2/(2*ramp*(seconds-ramp)):rampUp/(seconds-ramp);
   path.getPointAt(u,pos);path.getTangentAt(u,dir);
   const settled=smooth(t,seconds-.28,seconds+.62);
   const yaw=Math.atan2(dir.x,dir.z)*(1-settled)+(young?1.95:.64)*settled;
   const weight=smooth(t,0,ramp)*(1-smooth(t,seconds-ramp,seconds));
   const phase=u*length/(height*stride*parent.scale.x);
   pos.y=floor(pos.x,pos.z);
   if(pos.y<-.045){
     const r=(t*1.15)%1;
     ring.visible=true;ring.position.copy(pos);ring.position.y=-.076;
     parent.worldToLocal(ring.position);
     ring.scale.setScalar((.045+.45*r)*(young?.72:1));
     ring.material.opacity=(.33+weight*.32)*(1-r)**2;
   }
   parent.worldToLocal(pos);
   return {pos,yaw:yaw-parent.rotation.y,phase,weight,settled};
 };
}
