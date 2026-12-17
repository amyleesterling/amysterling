// Metres and seconds. Use the actual height difference under the feet for
// each leap. Takeoff and touchdown times also drive the two landing sounds.
export const cycles=[5.6,7.65];
export const flights=[{start:.14,air:.54},{start:.62,air:.5}];

const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>x*x*(3-2*x);

export function leap(time,cycle,distance,height,scale,worldScale=1){
 const up=time<cycle*.52;
 const {start,air}=flights[up?0:1];
 return flight(time-cycle*start,air,distance,height,scale,worldScale,up);
}
export function flight(t,air,distance,height,scale,worldScale=1,up=true){
 const g=9.81/worldScale;
 const f=clamp(t/air);
 const dy=up?height:-height;
 const v0=dy/air+g*air/2,impact=g*air-v0;
 const load=.102*scale/worldScale,flex=.108*scale/worldScale;
 // A slow counter-movement, followed by rapid extension. Cubic extension
 // matches the ballistic vertical velocity on both sides of the flight.
 const push=3*load/v0,brake=3*flex/impact;
 const squat=ease(clamp((t+push+.39)/.32));
 const drive=clamp(1+t/push);
 const stop=clamp((t-air)/brake);
 const recover=ease(clamp((t-air-brake)/.28));
 const crouch=squat-drive**3;
 const absorb=1-(1-stop)**3-recover;
 // Accelerate the body over the planted toes. The feet stay on their
 // original contacts until release and reach the next contacts before braking.
 const run=.044;
 const speed=distance/(air+run);
 const toeOff=clamp(1+t/run),touch=clamp((t-air)/run);
 const lead=.5*speed*run;
 const x=lead*toeOff**2+speed*air*f+lead*touch*(2-touch);
 const bias=x-distance*f;
 const roll=ease(toeOff)*(1-ease(clamp(f/.23)))+
            ease(clamp((f-.79)/.21))*(1-ease(touch));
 const y=(up?0:height)+(v0-.5*g*f*air)*f*air;
 return {f,at:up?f:1-f,y,travel:up?x:distance-x,
   bias:(up?bias:-bias)/scale,roll:roll*.37,
   compression:(load*crouch+flex*absorb)/scale,crouch,absorb};
}
