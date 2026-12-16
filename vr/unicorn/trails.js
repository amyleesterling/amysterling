import * as T from 'three';
import {V} from '../cretaceous/field.js';

// The low hills around the arrival lawn are also walkable.
export function meadowHeight(x,z){
 const d=Math.hypot(x,z+5);
 const shore=d+1.25*Math.sin(x*.63+z*.35)+.62*Math.cos(x*.43-z*.66);
 return -.003+T.MathUtils.smoothstep(d,4.45,10)*(.43+.22*Math.cos(z*.48+x*.27))-
        1.46*T.MathUtils.smoothstep(shore,15.5,19);
}
export function lawn(x,z){
 const y=meadowHeight(x,z);
 return y<-.03?null:y+.003;
}

// Small foraging grounds instead of a shared track. Each point is a safe
// place to pause. Keep sightlines to the arch and its approaches clear.
export const sightings={
 meadow:[
   ['honeybee',[[4.7,-15],[8,-13],[6.7,-17],[3.3,-14]]],
   ['cloudberry',[[-11,1],[-9,-2],[-12,-4],[-9.5,-6]]]],
 shore:[
   ['sakurabloom',[[-18,-2],[-17,-5],[-13.5,-6],[-14,-3]]],
   ['honeybee',[[52,-1],[48,-3],[49,1],[53,3]]]],
 court:[
   ['sprout',[[-4.1,-17.9],[-6,-20.6],[-4.8,-22],[-8,-19.8]]],
   ['honeybee',[[12,-6],[14,-10],[15,-5],[12,-9]]]],
 frost:[
   ['cloudberry',[[4.45,-18.6],[5.2,-21],[8,-20],[6.7,-18.9]]],
   ['sprout',[[-12,-5],[-14,-10],[-15,-4],[-12,-8]]]],
 sky:[
   ['cloudberry',[[-8.5,-18,-.52],[-7,-18.3],[-8,-17.4]]],
   ['sakurabloom',[[9.4,-24],[8,-24.4],[9.4,-23.2]]]]
};
const patches=[
 [[-1.48,-3.61],[-2.7,-5.4],[.4,-3.03],[-2.3,-3.95],[-.44,-4.29]],
 [[1.48,-6.39],[2.65,-4.83],[.18,-7.45],[2.34,-6.38],[-.72,-6.3]]
];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function forager(slot,spots=patches[slot]){
 const [x,z]=spots[0];
 const pos=V(x,0,z);
 let aim=0,rest=1.2+slot*1.9,yaw=slot?-1.13:.89,pace=0,turn=0;
 if(spots!==patches[slot]){yaw=spots[0][2]??(x>0?-1.1:1.1);rest+=2}
 return {pos,get yaw(){return yaw},get resting(){return rest},
   // A social pose can end between patches, facing the other animal.
   // Resume from that stance, without carrying the old turn velocity.
   rebase(heading){yaw=heading;turn=pace=0},
   watch(dt,eye){
     // Turn partway to meet a visitor. Let the neck finish the gesture.
     const delta=wrap(Math.atan2(eye.x-pos.x,eye.z-pos.z)-yaw);
     const remaining=Math.sign(delta)*Math.max(0,Math.abs(delta)-.64);
     turn=T.MathUtils.damp(turn,T.MathUtils.clamp(1.57*remaining,-.68,.68),4,dt);
     if(turn*remaining>0)yaw+=Math.sign(turn)*Math.min(Math.abs(remaining),Math.abs(turn)*dt);
     pace=0;
   },
   step(dt,speed,hurry,neighbor,destination){
     if(rest>0&&!hurry){if(speed>0){rest-=dt;if(rest<=0)rest=-1}turn=pace=0;return 0}
     if(rest!==0&&!destination){
       const choices=spots.map((p,i)=>i).filter(i=>i!==aim&&Math.hypot(spots[i][0]-pos.x,spots[i][1]-pos.z)>.8);
       aim=choices[Math.floor(Math.random()*choices.length)]??(aim+1)%spots.length;
       rest=0;
     }
     const [a,b]=destination||spots[aim];
     const dx=a-pos.x,dz=b-pos.z,d=Math.hypot(dx,dz);
     if(d<.065){rest=2.4+Math.random()*5.6;pace=0;return 0}
     const angle=wrap(Math.atan2(dx,dz)-yaw);
     // Roll the shoulder into a turn and slow down before the new heading.
     // At a walk a half-turn takes about four seconds, even at a low frame rate.
     const limit=hurry?1.45:.92;
     const rate=T.MathUtils.clamp(2.26*angle,-limit,limit);
     turn=speed>0?T.MathUtils.damp(turn,rate,6.2,dt):0;
     if(turn*angle>0)yaw+=Math.sign(angle)*Math.min(Math.abs(angle),Math.abs(turn)*dt);
     if(neighbor){
       const x=neighbor.x-pos.x,z=neighbor.z-pos.z;
       if(Math.hypot(x,z)<1.86&&dx*x+dz*z>0){rest=.3;pace=0;return 0}
     }
     const desired=Math.min(speed,Math.sqrt(3.1*d))*Math.max(0,Math.cos(angle))**4;
     pace=T.MathUtils.damp(pace,desired,6,dt);
     const step=Math.min(d,pace*dt);
     pos.x+=dx/d*step;pos.z+=dz/d*step;
     return pace;
   }
 };
}
