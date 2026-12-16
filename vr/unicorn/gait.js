// Local axes: Y up, Z forward. Each limb is a fixed-length hierarchy.
// Angles below are measured from down toward the nose, opposite Three's +X.
const {PI,cos,sin,atan2,acos,hypot,abs,sqrt,min,max}=Math;
const limit=(v,a,b)=>max(a,min(v,b));
const smooth=x=>x*x*(3-2*x);
const wrap=a=>atan2(sin(a),cos(a));
const walkOffset=[.75,.25,0,.50],runOffset=[.65,.51,.04,.19];
export const offset=(i,run)=>walkOffset[i]+run*(runOffset[i]-walkOffset[i]);
export const stance=run=>.635-.30*run;
export const stride=run=>.242+.328*run;

export function locomotion(bones,height=1){
 const spine=bones.Spine,baseY=spine.position.y;
 const legs=['ForeL','ForeR','HindL','HindR'].map((key,i)=>{
   const fore=i<2;
   const parts=(fore?['Shoulder','Elbow','Carpus','Fetlock','Hoof']:['Hip','Stifle','Hock','Fetlock','Hoof']).map(n=>bones[key+'_'+n]);
   const links=parts.slice(1).map(({position:p})=>({length:hypot(p.y,p.z),angle:atan2(p.z,-p.y)}));
   const rest=parts.reduce((sum,b)=>sum.add(b.position),spine.position.clone());
   const origin=parts[0].position.clone().add(spine.position);
   return {fore,parts,links,rest,origin,phase:0,x:0,z:0,yaw:0,vx:0,vz:0,spin:0};
 });
 let tracking=false,lastX,lastZ,lastYaw,lastCycle,gait=0,support=0;
 // Resolve a long frame in short steps so a print cannot miss the
 // entire swing, even if a scene load briefly stalls the renderer.
 const sample={position:{},rotation:{}};
 const jointAngles=spine.rotation.clone(),hip=spine.quaternion.clone(),shoe=hip.clone();
 // Nearby and distant models have separate skeletons. Pass the live
 // prints and predicted stride across a swap, never the old bones.
 pose.footing=()=>({
   tracking,lastX,lastZ,lastYaw,lastCycle,gait,support,
   prints:legs.map(({phase,x,z,yaw,vx,vz,spin,tipX,tipZ,tipYaw})=>
     ({phase,x,z,yaw,vx,vz,spin,tipX,tipZ,tipYaw}))
 });
 pose.resume=state=>{
   ({tracking,lastX,lastZ,lastYaw,lastCycle,gait,support}=state);
   for(let i=0;i<4;i++)Object.assign(legs[i],state.prints[i]);
 };
 return pose;
 function pose(state){
   const {track,cycle=0,tuck,swim}=state;
   const delta=cycle-lastCycle;
   if(!state.print&&tracking&&track&&!tuck&&!swim&&delta>.071&&delta<.72){
     const count=Math.ceil(delta/.071),x=lastX,z=lastZ,yaw=lastYaw,start=lastCycle;
     const dx=track.position.x-x,dz=track.position.z-z,da=wrap(track.rotation.y-yaw);
     if(hypot(dx,dz)/height<.42){
       const partial={...state,track:sample,terrain:null};
       for(let k=1;k<count;k++){
         const u=k/count;
         sample.position.x=x+dx*u;sample.position.z=z+dz*u;
         sample.rotation.x=track.rotation.x;sample.rotation.z=track.rotation.z;
         sample.rotation.y=yaw+da*u;partial.cycle=start+delta*u;
         solve(partial,true);
       }
     }
   }
   solve(state);
 }
 function solve({walk=0,cycle=0,tuck=0,run=0,graze=0,bank=0,slope=0,ground=0,track=null,mirror=1,terrain=null,trail=false,footprint,print,contact:scheduled,
                       air=0,swim=0,time=0,compress=0,paw=0,stepHeight=1},partial=false){
   const beat=cycle*2*PI;
   const bob=walk*((1-run)*(.004*cos(2*beat)-.005)+run*(.013*cos(beat-.4)-.006));
   let dip=bob-.007*graze-.018*compress;
   const step=stride(run);
   const x=track?.position.x,z=track?.position.z,yaw=track?.rotation.y;
   const planted=!!track&&tuck===0&&!swim;
   const S=planted?sin(yaw):0,C=planted?cos(yaw):1;
   const fit=trail&&planted;
   const cp=fit?cos(track.rotation.x):1,sp=fit?sin(track.rotation.x):0;
   const cr=fit?cos(track.rotation.z):1,sr=fit?sin(track.rotation.z):0;
   if(fit&&!partial)hip.setFromEuler(track.rotation).invert();
   const dx=tracking&&planted?(x-lastX)/height:0,dz=tracking&&planted?(z-lastZ)/height:0;
   const delta=cycle-lastCycle;
   const keep=planted&&tracking&&hypot(dx,dz)<.19&&delta>=0&&delta<.27;
   const pivot=keep?wrap(yaw-lastYaw):0;
   // A gait change also changes the phase offsets. Limit that change by
   // distance, so a stopping foot can never run backwards across toe-off.
   // Even at speed the feet exchange the load through a tight turn.
   // Keep a fore and a hind print down as the other two swing through.
   const corner=smooth(limit((abs(pivot)*.55-hypot(dx,dz))/(.33*abs(pivot)+1e-6),0,1));
   gait=keep?gait+limit(run*(1-corner)-gait,-delta*1.24,delta*1.24):run;
   support=keep?support+limit(run*(1-.55*corner)-support,-delta*1.24,delta*1.24):run;
   const contact=scheduled??stance(support);
   for(let i=0;i<4;i++){
     const leg=legs[i],{links,fore,rest,origin}=leg;
     const [a,b,c,d]=links;
     const placement=print?.(i,rest);
     const phase=placement?.phase??(cycle+offset(i,gait))%1;
     const u=limit((phase-contact)/(1-contact),0,1),returning=smooth(u);
     const swing=sin(PI*u)**2*walk*stepHeight*(1-.74*(support-gait));
     const fold=swing*(1.24-.55*u);
     // Zero foot velocity in world space through stance. At constant speed
     // the forward arc and its derivative agree across the cycle boundary.
     const lead=.5*contact-phase;
     let forward=(lead+returning)*step*walk,side=0,twist=0,relief=0;
     const lateral=rest.x*cr,alongRest=rest.z*cp+mirror*rest.x*sr*sp;
     if(placement){
       // A rehearsed level route can supply an exact sole target
       // instead of predicting the next print from recent velocity.
       leg.tipX=placement.x;leg.tipZ=placement.z;leg.tipYaw=placement.yaw;
       const X=(placement.x-x)/height,Z=(placement.z-z)/height;
       side=X*C-Z*S-rest.x;
       forward=X*S+Z*C-rest.z;
       twist=wrap(placement.yaw-yaw);
     }else if(planted){
       // Predict the next contact from actual motion, including the longer
       // arc travelled by the outside limbs on a turn. Hold the last print
       // in world space until lift-off. Reset after a leap or teleport.
       if(!keep){
         leg.vx=leg.spin=0;leg.vz=step*walk;
       }else if(delta>1e-6){
         // Filter the predicted stride direction. If motion stops, finish
         // lowering the hoof above its current print instead of snapping
         // the entire swing back to the bind pose.
         const gain=min(.76,6*delta);
         leg.vx+=(mirror*(dx*C-dz*S+rest.z*pivot)/delta-leg.vx)*gain;
         leg.vz+=((dx*S+dz*C-mirror*rest.x*pivot)/delta-leg.vz)*gain;
         leg.spin+=(pivot/delta-leg.spin)*gain;
       }
       if(!keep){
         leg.x=x+height*(mirror*lateral*C+(alongRest+lead*leg.vz)*S);
         leg.z=z+height*((alongRest+lead*leg.vz)*C-mirror*lateral*S);
         leg.yaw=yaw;
       }else if(phase<leg.phase){
         leg.x=leg.tipX;leg.z=leg.tipZ;leg.yaw=leg.tipYaw;
       }
       leg.phase=phase;
       const advance=returning*(1+lead);
       const across=mirror*(returning*lateral+advance*leg.vx),along=returning*alongRest+advance*leg.vz;
       let X=leg.x+returning*(x-leg.x)+height*(across*C+along*S);
       let Z=leg.z+returning*(z-leg.z)+height*(along*C-across*S);
       const toeYaw=leg.yaw+returning*wrap(yaw-leg.yaw)+advance*leg.spin;
       if(keep&&u>0){
         // The first step after a pause may be a turn in the opposite
         // direction. Limit the print change near touchdown to prevent a
         // near-ground hoof snapping to a new prediction in one frame.
         const cap=height*step*delta*(.16+5.35*walk*sin(PI*u));
         const gain=min(1,cap/max(.00001,hypot(X-leg.tipX,Z-leg.tipZ)));
         X=leg.tipX+gain*(X-leg.tipX);Z=leg.tipZ+gain*(Z-leg.tipZ);
       }
       leg.tipX=X;leg.tipZ=Z;leg.tipYaw=toeYaw;
       if(fit&&terrain&&!partial){
         // The print is a world-space point on the sole. Solve for the
         // ankle above it, and rotate the shoe independently of the body.
         // Apply the full inverse frame, including roll and mirrored rigs.
         const y0=terrain(X,Z)??track.position.y,d=.041*height;
         const gx=((terrain(X+d,Z)??y0)-(terrain(X-d,Z)??y0))/(2*d);
         const gz=((terrain(X,Z+d)??y0)-(terrain(X,Z-d)??y0))/(2*d);
         const lift=rest.y/hypot(gx,1,gz);
         const rx=(X-x)/height-gx*lift,rz=(Z-z)/height-gz*lift,ry=(y0-track.position.y)/height+lift;
         const lateral=rx*C-rz*S,downhill=rx*S+rz*C,up=ry*cp+downhill*sp;
         side=limit(mirror*(lateral*cr+up*sr)-rest.x,-.109,.109);
         forward=limit(downhill*cp-ry*sp-rest.z,-.149,.149);
         relief=limit(up*cr-lateral*sr-rest.y,-.065,.065);
         const st=sin(toeYaw),ct=cos(toeYaw);
         const pitch=-atan2(gx*st+gz*ct,1),roll=atan2((gx*ct-gz*st)*cos(pitch),1);
         leg.orientation??=hip.clone();
         const q=leg.orientation.copy(hip).multiply(shoe.setFromEuler(jointAngles.set(pitch,toeYaw,roll,'YXZ')));
         q.y*=mirror;q.z*=mirror;
       }else{
         X=(X-x)/height;Z=(Z-z)/height;
         side=limit(mirror*(X*C-Z*S)-rest.x,-.092,.092);
         forward=limit(X*S+Z*C-rest.z,-.124,.124);
         twist=limit(mirror*wrap(toeYaw-yaw),-.33,.33);
       }
     }
     if(partial)continue;
     if(footprint)footprint(i,phase,contact,leg);
     // A resting animal can paw with one foreleg. During sustained flight
     // let the hind legs trail and the leading pair exchange places.
     const tap=i===0?max(0,paw):i===1?max(0,-paw):0;
     const wave=sin((swim?2.7:3.65)*time+PI*(i%2)+(fore?0:1.9));
     const suspended=max(swim,air),f=fore?1:-1;
     const curl=tuck*(1-.41*air)+suspended*(.13+.1*wave);
     leg.dx=side;
     leg.dz=forward*(1-tuck)-f*(fore?.043:.024)*curl+.039*tap+suspended*((fore?.027:-.062)+.04*wave);
     let floor=ground+bank*(rest.x+side)+slope*(rest.z+leg.dz);
     if(fit)floor=relief;
     else if(planted&&terrain){
       // A visitor already follows the terrain plane. Account only for
       // curvature left over underneath this particular planted sole.
       const pitch=track.rotation.x,roll=track.rotation.z;
       const lateral=mirror*(rest.x+side),along=rest.z+leg.dz;
       const X=lateral*cos(roll),Z=lateral*sin(roll)*sin(pitch)+along*cos(pitch);
       const Y=lateral*sin(roll)*cos(pitch)-along*sin(pitch);
       const groundY=terrain(x+height*(X*C+Z*S),z+height*(Z*C-X*S));
       if(groundY!=null)floor=limit(((groundY-track.position.y)/height-Y)/(cos(pitch)*cos(roll)),-.04,.04);
     }
     leg.dy=floor+(.041+.027*run)*swing+.037*tap+curl*(fore?.071:.052)+suspended*(.014+.012*wave);
     leg.twist=twist;
     // Split toe lift between the hock and the pastern. The curved
     // hind chain trails in flight and straightens on ground contact.
     leg.pitch=fore?(.23+.15*run)*fold+.46*curl+.12*tap+.13*suspended:
       (.12+.063*run)*fold+.29*curl+.12*suspended;
     leg.pastern=d.angle-(fore?.32:.105)*fold-(fore?.416:.204)*curl-.19*tap;
     leg.cannon=c.angle+leg.dz*1.95-f*((fore?.22:.122)*fold+(fore?.331:.166)*curl+.17*tap);
     // Drop the common spine just enough to keep *all* four targets
     // reachable, rather than clipping the span of an extended knee.
     leg.zJoint=rest.z+leg.dz-d.length*sin(leg.pastern)-c.length*sin(leg.cannon)-origin.z;
     leg.below=d.length*cos(leg.pastern)+c.length*cos(leg.cannon);
     const upper=a.length+b.length-.00015;
     const reach=sqrt(max(0,upper*upper-leg.zJoint*leg.zJoint))+leg.below;
     dip=min(dip,sqrt(max(0,reach*reach-side*side))+rest.y+leg.dy-origin.y);
   }
   tracking=planted&&!print;lastX=x;lastZ=z;lastYaw=yaw;lastCycle=cycle;
   if(partial)return;
   spine.position.y=baseY+dip;
   for(const leg of legs){
     const {parts,links,fore,rest,origin,dx,dy,pastern,cannon,zJoint:z}=leg;
     const [a,b,c,d]=links;
     const down=origin.y+dip-rest.y-dy,roll=atan2(dx,down);
     const y=hypot(down,dx)-leg.below;
     const span=limit(hypot(y,z),abs(a.length-b.length)+.00001,a.length+b.length-.00001);
     const angle=atan2(z,y)-(fore?1:-1)*acos(limit((span*span+a.length*a.length-b.length*b.length)/(2*span*a.length),-1,1));
     const lower=atan2(z-a.length*sin(angle),y-a.length*cos(angle));
     const r0=a.angle-angle,r1=b.angle-lower,r2=c.angle-cannon,r3=d.angle-pastern;
     parts[0].rotation.set(r0,0,roll,'ZXY');
     parts[1].rotation.x=r1-r0;
     parts[2].rotation.x=r2-r1;
     parts[3].rotation.x=r3-r2;
     parts[4].rotation.set(-r3,0,-roll,'XYZ');
     if(fit&&leg.orientation)parts[4].quaternion.multiply(leg.orientation);
     else parts[4].rotateY(leg.twist);
     parts[4].rotateX(leg.pitch);
   }
 }
}
