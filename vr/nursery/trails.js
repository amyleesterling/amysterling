import * as T from 'three';

// Local metres. A shared arc-length clock keeps followers behind the leader
// through bends. Pauses leave the feet planted while attention shifts.
const routes={
 // half width, half depth, lap seconds, rest fraction per half lap, spacing (heights)
 anky:[2.52,.82,32,.29,3.44],
 para:[3.83,1.18,35,.19,2.95],
 dilo:[1.62,.65,19,.32,2.9],
 psitta:[1.39,.42,24,.37,2.38],
 brachio:[2.6,1.59,30,.34,0],
 theri:[1.85,.93,25,.47,0],
 deino:[2.35,.83,25,.38,0],
 spino:[3.97,1.06,27,.21,3.65],
 sino:[1.34,.42,15,.21,3.6]
};
export function trail(spec,j){
 const p=routes[spec.key];
 if(!p)return;
 const [w,d,lap,rest,gap]=p,[h,,z]=spec.young;
 const center=z+(spec.key==='sino'?.28:spec.key==='psitta'?.21:spec.key==='anky'?.45:0);
 const side=['dilo','sino','theri','deino'].includes(spec.key)?1:-1;
 const path=new T.CatmullRomCurve3(Array.from({length:16},(_,n)=>{
   const a=2*Math.PI*n/16;
   return new T.Vector3(side*w*Math.sin(a),.003,center+d*Math.cos(a));
 }),true);
 const len=path.getLength(),point=new T.Vector3();
 return (actor,t,stride)=>{
   const beat=t*2/lap,half=Math.floor(beat),u=Math.min(1,(beat-half)/(1-rest));
   // Cosine ramps into each stop, constant speed through the middle.
   const ramp=.2;
   const progress=(u<ramp?u*u/(2*ramp):u>1-ramp?1-ramp-(1-u)**2/(2*ramp):u-ramp/2)/(1-ramp);
   const run=(half+progress)*.5;
   const f=T.MathUtils.euclideanModulo(run+(gap*.32-j*gap)*h/len-.12,1);
   path.getPointAt(f,actor.position);path.getTangentAt(f,point);
   actor.rotation.y=Math.atan2(point.x,point.z);
   return {phase:run*len/stride,motion:Math.min(1,4*Math.sin(Math.PI*u)**2)*(u<1?1:0)};
 };
}
