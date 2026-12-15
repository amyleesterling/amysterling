// Local axes: Y up, Z forward. Each limb is a fixed-length hierarchy.
// Angles below are measured from down toward the nose, opposite Three's +X.
const {PI,cos,sin,atan2,acos,hypot}=Math;
const limit=(v,a,b)=>Math.max(a,Math.min(v,b));
const smooth=x=>x*x*(3-2*x);
const walkOffset=[.75,.25,0,.50],runOffset=[.65,.51,.04,.19];
export const offset=(i,run)=>walkOffset[i]+run*(runOffset[i]-walkOffset[i]);
export const stance=run=>.635-.30*run;
export const stride=run=>.242+.328*run;
export function locomotion(bones){
 const spine=bones.Spine;
 const legs=['ForeL','ForeR','HindL','HindR'].map((key,i)=>{
   const fore=i<2;
   const parts=(fore?['Shoulder','Elbow','Carpus','Fetlock','Hoof']:['Hip','Stifle','Hock','Fetlock','Hoof']).map(n=>bones[key+'_'+n]);
   const links=parts.slice(1).map(({position:p})=>({length:hypot(p.y,p.z),angle:atan2(p.z,-p.y)}));
   const rest=parts.reduce((sum,b)=>sum.add(b.position),spine.position.clone());
   const origin=parts[0].position.clone().add(spine.position);
   return {fore,parts,links,rest,origin,lock:false,x:0,z:0,dx:0,dz:0,last:0};
 });
 return function pose({walk,cycle,tuck,run=0,graze,bank=0,slope=0,ground=0,track=null,mirror=1}){
   const beat=cycle*2*PI;
   const bob=walk*((1-run)*(.004*cos(2*beat)-.005)+run*(.013*cos(beat-.4)-.006));
   const dip=bob-.004*graze;
   spine.position.y=.49+dip;
   for(let i=0;i<4;i++){
     const {parts,links,fore,rest,origin}=legs[i];
     const [a,b,c,d]=links;
     const phase=(cycle+offset(i,run))%1;
     const contact=stance(run),u=limit((phase-contact)/(1-contact),0,1);
     const swing=sin(PI*u)**2*walk,fold=sin(PI*u)**2*(1.35-.84*u)*walk;
     const reach=stride(run)*contact*walk;
     // Constant backwards velocity in stance. Smooth return with matching
     // endpoint velocity, so there is no abrupt stop as the toe rolls off.
     const ahead=phase<=contact?(.5-phase/contact)*reach:
       (smooth(u)-.5)*reach+(smooth(u)-u)*(1-contact)*stride(run)*walk;
     const lift=(.045+.042*run)*swing;
     const f=fore?1:-1;
     let dz=ahead*(1-tuck)-f*.063*tuck;
     let dx=0;
     const foot=legs[i];
     // Store a world-space hoof contact while turning on the home circuit.
     // Release smoothly as the foot travels forward. Ignore teleport deltas.
     if(track&&walk>.92&&tuck===0){
       const p=track.position,angle=track.rotation.y,S=sin(angle),C=cos(angle);
       const h=track.children[0].scale.y;
       if(phase<contact){
         if(!foot.lock||phase<foot.last){
           foot.x=p.x+h*(mirror*rest.x*C+(rest.z+dz)*S);
           foot.z=p.z+h*((rest.z+dz)*C-mirror*rest.x*S);
           foot.lock=true;
         }
         const x=(foot.x-p.x)/h,z=(foot.z-p.z)/h;
         foot.dx=limit(mirror*(x*C-z*S)-rest.x,-.055,.055);
         foot.dz=limit(x*S+z*C-rest.z-dz,-.043,.043);
       }else foot.lock=false;
       foot.last=phase;
       const retain=1-smooth(limit(u*1.7,0,1));
       dx=foot.dx*retain;dz+=foot.dz*retain;
     }else{foot.lock=false;foot.dx=foot.dz=0}
     const floor=ground+bank*rest.x+slope*(rest.z+dz);
     const dy=lift+tuck*(fore?.132:.096)+floor;
     // Fetlock breaks over after toe-off. The heel stays down through stance.
     const pastern=d.angle-(fore?.41:.23)*fold-.53*tuck;
     const cannon=c.angle+dz*1.95-f*(.29*fold+.49*tuck);
     const truck=rest.z+dz-d.length*sin(pastern)-c.length*sin(cannon);
     const jointY=rest.y+dy+d.length*cos(pastern)+c.length*cos(cannon);
     const roll=atan2(dx,origin.y+dip-rest.y-dy);
     const y=hypot(origin.y+dip-rest.y-dy,dx)+rest.y+dy-jointY,z=truck-origin.z;
     const span=limit(hypot(y,z),Math.abs(a.length-b.length)+.00001,a.length+b.length-.00001);
     const angle=atan2(z,y)-f*acos(limit((span*span+a.length*a.length-b.length*b.length)/(2*span*a.length),-1,1));
     const lower=atan2(z-a.length*sin(angle),y-a.length*cos(angle));
     const r0=a.angle-angle,r1=b.angle-lower,r2=c.angle-cannon,r3=d.angle-pastern;
     parts[0].rotation.set(r0,0,roll,'ZXY');
     parts[1].rotation.x=r1-r0;
     parts[2].rotation.x=r2-r1;
     parts[3].rotation.x=r3-r2;
     parts[4].rotation.set(-r3,0,-roll,'XYZ');
     parts[4].rotateX((.34+.31*run)*fold+.76*tuck);
   }
 };
}
