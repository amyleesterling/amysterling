// Geometric constraints for the gilding and stone that used to separate
// at every pier. Exercise the low-detail and gallery tessellations alike.
import assert from 'node:assert/strict';
import {pier,plinthPlan,aperture,ceiling,ribs,bays,centre} from '../wish-plan.js';
const near=(a,b,e=1e-6)=>assert(Math.abs(a-b)<e,`${a} differs from ${b}`);
for(const low of [true,false]){
  const {at,stops,length,first,run}=plinthPlan(low);
  const D=[-.24,0,.07,.116,.191,.222];
  assert(stops.every((t,i)=>!i||t>stops[i-1]));
  for(const d of D){
    let previous=null;
    for(let i=0;i<=4096;i++){
      const t=i*length/4096;
      const p=at(t,d),q=at(length-t,d),o=at(t);
      near(Math.hypot(p.nx,p.nz),1);
      near(p.x,q.x);near(p.z,-q.z);
      near(Math.hypot(p.x-o.x,p.z-o.z),Math.abs(d));
      if(previous){
        const dx=p.x-previous.x,dz=p.z-previous.z;
        assert(Math.hypot(dx,dz)<.012);
        assert(p.nx*dz-p.nz*dx<0,'return turns inside out');
      }
      previous=p;
    }
    for(const [i,z] of [...ribs].reverse().entries()){
      const t=first+i*run;
      assert(stops.some(s=>Math.abs(s-t)<1e-6),'missing centre station');
      const p=at(t,d);
      near(p.z,z-centre);near(p.x,pier-.344-d);
      if(i<4){
        const middle=at(t+run/2,d);
        near(middle.x,pier-d);near(middle.z,bays[3-i]-centre);
      }
    }
    // The front moulding returns all the way to the doorway end stops.
    near(at(0,d).z,-8.415+d);near(at(length,d).z,8.415-d);
  }
  for(const t of stops.slice(1,-1)){
    const a=at(t-1e-6),b=at(t+1e-6);
    assert(Math.hypot(a.nx-b.nx,a.nz-b.nz)<1e-5,'crease in the sweep');
  }
}
near(aperture(1.626,1.626),3.04);
near(ceiling(0),10.65);
console.log('Eight windows, ten pier centres and four jamb returns checked in two detail modes');
