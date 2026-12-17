import {build} from './families.js?v=spit1';
import {V} from '../cretaceous/field.js';
import {lane} from './road.js?v=tidal1';

// The greeting should only continue across the drive while we're exploring.
const family=await build(3),{root}=family,amber=root.getObjectByName('Amber');
const head=amber.getObjectByName('Skull'),jaw=amber.getObjectByName('Jaw');
const look=V(),track=V();
function advance(t){
 family.tick(t,1/24,Infinity);
 root.updateMatrixWorld(true);
 return family.voices;
}
try{
 for(const rate of [12,24,72]){
   family.arrive(0);
   advance(18);
   if(amber.position.x< -2.1)throw Error('Entered active road');
   family.arrive(0);
   family.exploring(true,0);
   let samples=0,steps=0,furthest=0,lastStep=-1;
   const previous=V();
   for(let j=0;j<=46*rate;j++){
     const t=j/rate;
     const cues=advance(t);
     head.getWorldPosition(look);
     amber.getWorldPosition(track);
     if(j&&look.distanceTo(previous)>.86*24/rate)throw Error('Abrupt head movement at '+t);
     previous.copy(look);
     furthest=Math.min(furthest,look.x-lane(look.z));
     if(t>17&&t<20.5&&Math.abs(jaw.quaternion.w)<.99999)throw Error('Mouth should close for the scent');
     for(const v of cues){
       if(v.sound==='step'){
         if(t-lastStep<.12||v.pos.distanceTo(track)>3.5)throw Error('Footfall off path at '+t);
         steps++;lastStep=t;
       }
       if(v.sound==='sniff'){
         if(v.pos.distanceTo(look)>1.6||v.pos.x>lane(v.pos.z)-3||t<17||t>20)
           throw Error('Breath away from the tree at '+t);
         samples++;
       }
     }
     if(j===14*rate)family.exploring(true,t); // Step to another spot without restarting
   }
   // The skull joint is near the back of the head. Even that joint
   // should pass the road centre by at least three world metres.
   if(steps<15||samples!==2||furthest> -3||Math.abs(amber.position.x+1.86)>.01)
     throw Error('Incomplete return '+JSON.stringify({steps,samples,furthest,x:amber.position.x}));
   console.log('Nest walk',rate,'Hz ·',steps,'steps and',samples,'sniffs');
 }
 family.arrive(0);family.exploring(true,0);advance(17);
 family.exploring(false,17.01);advance(17.1);
 if(amber.position.x< -2||family.sound.scent>=0)throw Error('Uncleared road on return to Jeep');
 console.log('PASS · Safe return to Jeep');
}finally{family.dispose()}
