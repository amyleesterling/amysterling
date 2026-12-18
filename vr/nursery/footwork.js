import * as T from 'three';

// Plan the prints on the ground before solving the joints. Distances here are
// in the encounter's local metres. The skeleton itself is one standing height.
const {sin,cos,hypot,atan2,abs,max,min,PI}=Math;
const clamp=T.MathUtils.clamp;
const acos=x=>Math.acos(clamp(x,-1,1));
const ease=x=>x*x*(3-2*x);
const tau=2*PI;
export const turnAngle=a=>atan2(sin(a),cos(a));

// Sample an authored route once. On a bend the outside feet have farther to
// travel than the hip. Charge for this in the same clock as forward motion.
export function course(path,height,segments=192){
 const points=[];
 let cost=0;
 for(let i=0;i<=segments;i++){
   const p=path(i/segments),prev=points[i-1];
   if(prev){
     const bend=turnAngle(p.yaw-prev.yaw);
     p.yaw=prev.yaw+bend;
     cost+=hypot(p.x-prev.x,p.z-prev.z)+height*.46*abs(bend);
   }
   p.cost=cost;points.push(p);
 }
 function at(u,out){
   let lo=0,hi=segments;
   const d=clamp(u,0,1)*cost;
   while(hi-lo>1){
     const mid=(lo+hi)>>1;
     if(points[mid].cost<d)lo=mid;else hi=mid;
   }
   const a=points[lo],b=points[hi],k=(d-a.cost)/(b.cost-a.cost||1);
   out.x=a.x+(b.x-a.x)*k;out.z=a.z+(b.z-a.z)*k;
   out.yaw=a.yaw+(b.yaw-a.yaw)*k;
   return out;
 }
 return {at,cost};
}

// Traversals start and finish in a standing pose. A quarter beat at each
// end lets a foot lift before the body moves, then settle after it stops.
export function passage(route,step,from=0,span=1,loop=false){
 const count=Math.max(2,Math.round(route.cost*abs(span)/step+(loop?0:.5)));
 const here={};
 function sample(s,out){
   const f=loop?s/count:clamp((s-.25)/(count-.5),0,1);
   let u=from+f*span;
   if(loop||u<0||u>1)u-=Math.floor(u);
   return route.at(u,out);
 }
 const state={sample,count,loop,phase:0,motion:0};
 return (actor,f)=>{
   state.phase=count*f;
   state.motion=loop?1:T.MathUtils.smoothstep(min(state.phase,count-state.phase),0,.62);
   sample(state.phase,here);
   actor.position.set(here.x,.003,here.z);actor.rotation.set(0,here.yaw,0);
   return state;
 };
}

// Blender exports a different rest basis for each joint. These frames keep the
// original rolls and lengths intact, including the opposite bend of a foreleg.
export function footwork(model){
 const pelvis=model.getObjectByName('Pelvis'),baseY=pelvis.position.y;
 const rest=model.getWorldQuaternion(new T.Quaternion()).invert();
 const point=b=>model.worldToLocal(b.getWorldPosition(new T.Vector3()));
 const basis=b=>b.getWorldQuaternion(new T.Quaternion()).premultiply(rest);
 const parentInv=basis(pelvis).invert();
 const angle=(p,q)=>atan2(q.z-p.z,p.y-q.y);
 const thighs=pelvis.children.filter(b=>b.name.endsWith('Thigh'));
 const quad=thighs.length===4;
 const rex=pelvis.userData.tyrannosaur;
 const legs=thighs.map(thigh=>{
   const shin=thigh.children[0],short=shin.children[0].name.endsWith('Foot');
   const hock=short?null:shin.children[0],foot=(hock??shin).children[0],toe=foot.children[0];
   const hip=point(thigh),k=point(shin),pad=point(foot),r=short?pad:point(hock);
   const fore=thigh.name.startsWith('Fore'),right=thigh.name.includes('R');
   const offset=(right?.25:.75)+(fore?-.25:0);
   const chain=[thigh,shin,hock,foot,toe].map(b=>b?{bone:b,bind:basis(b)}:null);
   const bend=Math.sign(angle(hip,k)-angle(k,r))||(fore?-1:1);
   return {chain,hip,pad,offset,bend,short,
     a:k.distanceTo(hip),b:r.distanceTo(k),c:pad.distanceTo(r),
     rest:pad.distanceTo(hip),
     thigh:angle(hip,k),shin:angle(k,r),hock:angle(r,pad),
     down:hip.y-pad.y};
 });
 const euler=new T.Euler(),rotation=new T.Quaternion(),prev=new T.Quaternion();
 const p={},q={};
 function print(state,phase,leg,out){
   const {pad,hip}=leg;
   state.sample(phase,out);
   if(state.airYaw!=null)out.yaw=state.airYaw;
   const c=cos(out.yaw),s=sin(out.yaw);
   // The running scan has one foot far behind the hip. Use the same
   // compact stance on the first and last print to avoid a lurch at rest.
   const planted=state.loop?1:T.MathUtils.smoothstep(min(phase,state.count-phase),0,.73);
   const rest=state.bindStance?pad.z-hip.z:clamp(pad.z-hip.z,-.085,.085);
   // Centre alternating prints on the common hip axis for a run.
   // Scans taken mid-stride otherwise bias one track forwards.
   const standing=hip.z+rest+planted*(clamp(rest,-.026,.026)-rest);
   const z=state.run?standing*(1-planted):standing;
   out.x+=(c*pad.x+s*z)*height;
   out.z+=(c*z-s*pad.x)*height;
 }
 let height;
 return (actor,state,compression=0)=>{
   height=model.scale.y*actor.scale.y;
   const yaw=actor.rotation.y,c=cos(yaw),s=sin(yaw);
   const {phase,count,loop,motion}=state;
   // The standing leg receives the weight while its partner is airborne.
   // Subtract that shift from each hip target, leaving the prints fixed.
   // Transfer the hips over the supporting leg. Keep a shallower shift
   // in a sprint and solve the leg targets in the original track space.
   const shift=rex?(state.run?.017:.029)*motion*sin(phase*tau):0;
   if(rex)pelvis.position.x=shift;
   let drop=compression+motion*(rex?.012:quad?.016:.017)*(1+(rex?.55:.21)*cos(phase*2*tau));
   if(state.run){
     // A sprinting small theropod loads the bent leg at midstance.
     // The adult rex keeps a longer support phase and a lower excursion.
     const heavy=state.run==='heavy',young=state.run==='chick';
     drop+=state.effort*((heavy?.021:young?.017:.053)-(heavy?.012:.009)*cos(phase*2*tau));
   }
   for(const l of legs){
     const {offset,hip}=l;
     const start=Math.floor(phase-offset)+offset;
     const a=loop?start:start<.5?0:start>count-.5?count:start;
     const b=loop?start+1:start+1<.5?0:start+1>count-.5?count:start+1;
     const half=state.swingHalf??(rex?.207:quad?.204:.214);
     const left=loop?start+.5-half:max(0,start+.5-half);
     const right=loop?start+.5+half:min(count,start+.5+half);
     const swing=a===b?0:clamp((phase-left)/(right-left),0,1);
     const f=ease(swing),lift=sin(PI*swing)**2;
     print(state,a,l,p);
     print(state,b,l,q);
     const x=(p.x+f*(q.x-p.x)-actor.position.x)/height;
     const z=(p.z+f*(q.z-p.z)-actor.position.z)/height;
     l.dx=c*x-s*z-hip.x-shift;
     l.dz=s*x+c*z-hip.z;
     l.twist=turnAngle(p.yaw+f*turnAngle(q.yaw-p.yaw)-yaw);
     const reach=hypot(p.x-q.x,p.z-q.z)/height;
     l.chain[4]?.bone.flexDigits?.(swing,min(1,reach/.38));
     const tuck=state.tuck??0;
     l.lift=lift*min(l.down*(quad?.108:.125),reach*.22+.008)+tuck*l.down*.21;
     if(state.ground)l.lift+=((1-f)*state.ground(p.x,p.z)+f*state.ground(q.x,q.z)-actor.position.y)/height;
     // The leading claw needs clearance on a short pivot as well. Reduce
     // toe-down rotation along with the actual length of the step.
     const rollOff=lift*min(1,(reach*.22+.008)/(l.down*.125));
     l.pitch=rollOff*(.085+.21*cos(PI*swing))+.24*tuck;
     l.curl=-.13*rollOff+.19*tuck;
     if(rex){
       // Heel rises early, toes point down on the recovery, then the whole
       // foot levels with the beach before it has to carry the next load.
       const arc=sin(PI*swing)**1.55,extension=min(1,reach/.37);
       l.lift+=l.down*extension*(.158*arc-.125*lift);
       // Leave room below the flexing digits until the nail tips uncurl.
       if(l.chain[4]?.bone.flexDigits)l.lift+=extension*arc*.028;
       l.pitch=arc*extension*(.19+.34*cos(PI*swing));
       l.curl=arc*extension*(-.25+.14*sin(PI*swing));
     }
     if(state.run){
       const arc=sin(PI*swing)**1.45,heavy=state.run==='heavy';
       const weight=state.effort*min(1,reach/.41);
       // Lift the hock before the toes follow. The short flight phase
       // belongs only to the light runners. The next pad is flat at contact.
       l.lift+=l.down*weight*(heavy?.051:state.run==='chick'?.074:.116)*arc;
       l.pitch+=weight*arc*(heavy?.062:state.run==='chick'?.03:.22+.156*cos(PI*swing));
       l.curl-=weight*arc*(heavy?.053:.29);
     }
     const radius=l.a+l.b+l.c-(l.short?.007:.0035)*motion;
     const down=Math.sqrt(max(0,radius*radius-l.dx*l.dx-l.dz*l.dz));
     drop=max(drop,l.down-l.lift-down);
   }
   pelvis.position.y=baseY-drop;
   for(const l of legs){
     const {a,b,c,dx,dz,bend}=l;
     const dy=l.down-drop-l.lift,roll=atan2(dx,dy);
     const down=hypot(dy,dx),dist=hypot(down,dz),aim=atan2(dz,down);
     // Let the hock extend on a long stride. Solve the knee in the plane
     // containing the hip and the planted pad, then level the foot in yaw.
     let ankle=0;
     if(!l.short){
       // A nearly vertical metatarsal must pass smoothly through plumb.
       // Solving with an unsigned acos there used to flip the hock abruptly.
       const aligned=atan2(l.pad.z-l.hip.z,l.down);
       const flex=(l.rest-dist)/l.down;
       // The adult scans began in an asymmetric stride. Converge
       // on the same ankle carriage as they walk, even on a tight turn.
       const carried=.423+.76*aim+1.53*(1-dist/l.down);
       const scanned=l.hock+(quad?.23:.64)*(aim-aligned)+(quad?.22:1.14)*flex;
       const desired=rex?T.MathUtils.lerp(scanned,carried,state.bindStance?motion:1):scanned;
       const limit=acos((dist*dist+c*c-(a+b-.0006)**2)/(2*dist*c));
       const delta=desired-aim;
       const soft=.66*limit;
       ankle=aim+(abs(delta)<=soft?delta:Math.sign(delta)*(soft+
         (limit-soft)*Math.tanh((abs(delta)-soft)/max(.00001,limit-soft))));
     }
     const forward=dz-c*sin(ankle),vertical=down-c*cos(ankle);
     const len=hypot(forward,vertical),middle=atan2(forward,vertical);
     const thigh=l.thigh-middle-bend*acos((a*a+len*len-b*b)/(2*a*len));
     const shin=l.shin-middle+bend*acos((b*b+len*len-a*a)/(2*b*len));
     prev.copy(parentInv);
     for(let j=0;j<5;j++){
       if(!l.chain[j])continue;
       const {bone,bind}=l.chain[j];
       if(j<3)euler.set(j===0?thigh:j===1?shin:l.hock-ankle,0,roll,'ZXY');
       else euler.set(l.pitch+(j===4?l.curl:0),l.twist,0,'YXZ');
       rotation.setFromEuler(euler).multiply(bind);
       bone.quaternion.multiplyQuaternions(prev,rotation);
       prev.copy(rotation).invert();
     }
   }
 };
}
