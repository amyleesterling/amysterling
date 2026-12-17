import * as T from 'three';

// Sagittal angles are measured forward from vertical. Solve the hip-to-hock
// and hock-to-foot triangle, then the shorter thigh and shin triangle within it.
const angle=v=>Math.atan2(v.z,-v.y);
const acos=x=>Math.acos(Math.max(-1,Math.min(1,x)));
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>x*x*(3-2*x);
export function padTurn(turn,index){
 const s=turn*6,start=index+2*Math.floor((s-index)/2);
 const u=clamp(s-start);
 // Left swings last on beat five, right on beat six. Both must finish
 // square to the launch direction before a return leap.
 const land=k=>k===5?6:Math.max(0,Math.min(6,k));
 return {angle:(land(start-1)*(1-ease(u))+land(start+1)*ease(u))/6,lift:Math.sin(u*Math.PI)**2};
}
export function gaitFor(model,stride){
 const pelvis=model.getObjectByName('Pelvis'),rest=pelvis.position.y;
 const limbs=pelvis.children.filter(b=>b.name.endsWith('Thigh')).map((thigh,i)=>{
   const shin=thigh.children[0],knee=shin.children[0].name.endsWith('Hock');
   const lower=knee?shin.children[0]:shin,foot=lower.children[0],toes=foot.children[0];
   const a=shin.position.clone(),b=foot.position;
   if(knee)a.add(lower.position);
   const u=angle(a),v=angle(b);
   return {fore:thigh.name.startsWith("Fore"),thigh,shin,lower,foot,toes,knee,u,v,lenA:a.length(),lenB:b.length(),height:-a.y-b.y,
     femur:shin.position.length(),tibia:lower.position.length(),upperRest:angle(shin.position),
     shinRest:angle(lower.position),reach:a.z+b.z,sign:Math.sign(u-v)||-1,offset:[0,.5,.75,.25][i]};
 });
 const orientation=new T.Quaternion(),rotation=new T.Euler();
 return (phase,w,stance=w,advance=null,action=null,hop=0)=>{
   let drop=w*(.009+.005*Math.cos(phase*4*Math.PI))+(action?.compression??0);
   for(const leg of limbs){
     const f=(phase+leg.offset)%1;
     const swing=f<.5?Math.sin(f*2*Math.PI)**2:0;
     const travel=f<.5?f*2-Math.sin(f*4*Math.PI)/(2*Math.PI)-.5:1.5-2*f;
     leg.z=leg.reach*(limbs.length===4?1:1-stance)+stance*stride*travel*.5;
     leg.rise=w*swing*leg.height*(limbs.length===4?.106:.155);
     leg.pitch=w*swing*(limbs.length===4?.067:.135);
     leg.curl=leg.pitch*.82;
     leg.dx=leg.twist=0;
     if(advance!==null){
       const first=leg.reach===Math.min(limbs[0].reach,limbs[1].reach);
       const u=clamp(phase*2-(first?0:1));
       const lift=Math.sin(Math.PI*u)**2;
       leg.z=leg.reach+advance*(ease(u)-phase);
       leg.rise=lift*leg.height*.19;
       leg.pitch=.15*lift;
     }
     if(action&&!action.adult){
       const left=leg.offset===0;
       const {flight=0,turn=0,direction=0}=action;
       // Alternate planted feet through six small steps. Keep the support
       // foot stationary in world space as the pelvis turns over it.
       const pad=padTurn(turn,left?0:1);
       const delta=direction*(turn-pad.angle);
       const side=leg.thigh.position.x,front=leg.reach;
       const lift=pad.lift;
       leg.dx=side*(Math.cos(delta)-1)-front*Math.sin(delta);
       leg.z=side*Math.sin(delta)+front*Math.cos(delta);
       leg.twist=-delta;
       const tuck=Math.sin(Math.PI*flight)**2;
       leg.z+=tuck*(left ? .038:-.069);
       leg.rise=lift*.043+tuck*(left ? .092:.069)+(action.support?.[left?0:1]??0);
       leg.pitch=lift*.11+tuck*(left ? .19:.37);
       leg.curl=lift*.17+tuck*.31;
       if(action.roll){
         // Rotate about the toe joint while the ankle lifts. Counter-rotate
         // the digit so the toe pad stays flat until the body leaves it.
         const {y,z}=leg.toes.position,c=Math.cos(action.roll),s=Math.sin(action.roll);
         leg.rise+=y*(1-c)+z*s;
         leg.z+=z*(1-c)-y*s;
         leg.pitch+=action.roll;
         leg.curl-=action.roll;
       }
       if(action.bias){
         if(action.forward)leg.z-=action.bias;
         else{
           leg.z-=action.bias*Math.sin(action.yaw);
           leg.dx-=action.bias*Math.cos(action.yaw);
         }
       }
     }
     if(action?.brace && leg.offset===.5){
       leg.z+=(.115-leg.z)*action.brace;
       leg.rise+=.048*Math.sin(Math.PI*action.brace)**2;
     }
     if(action?.swim){
       const kick=phase*Math.PI*2+leg.offset*2*Math.PI;
       leg.z+=action.swim*(-.156+.096*Math.cos(kick)-leg.z);
       leg.rise+=action.swim*(.127+.057*Math.sin(kick));
       leg.pitch+=action.swim*(.82-.24*Math.cos(kick));
       leg.curl+=.22*action.swim;
     }
     if(hop>0){
       const lift=hop*leg.height;
       leg.rise+=lift*.6;
       leg.pitch+=hop*.62;
       leg.curl+=hop*.87;
     }
     // A jumping leg can extend beyond its bent bind pose.
     const max=action?.flight!==undefined ? leg.femur+leg.tibia+leg.lenB-.001 : leg.lenA+leg.lenB;
     drop=Math.max(drop,leg.height-leg.rise-Math.sqrt(Math.max(0,max*max-leg.z**2-leg.dx**2)));
   }
   pelvis.position.y=rest-drop;
   for(const l of limbs){
     const dy=l.height-drop-l.rise,vertical=Math.hypot(dy,l.dx);
     const aim=Math.atan2(l.z,vertical),d=Math.hypot(vertical,l.z),b=l.lenB;
     // Share compression between knee and hock. Only the diagonal changes
     // length. The three physical segments stay at their bind lengths.
     const shorter=Math.max(0,Math.hypot(l.height,l.reach)-d);
     let a=l.knee?Math.max(Math.abs(l.femur-l.tibia)+.002,Math.abs(d-b),l.lenA-.42*shorter):l.lenA;
     if(action?.flight!==undefined){
       const extra=Math.max(0,d-b-l.lenA+.008);
       a=Math.max(a,Math.min(l.femur+l.tibia-.0005,l.lenA+extra*.95)-.42*shorter);
     }
     if(action?.rest){
       const folded=Math.hypot(vertical-.032,l.z-Math.sqrt(b*b-.032**2));
       a+=(Math.max(folded,Math.abs(l.femur-l.tibia)+.006)-a)*action.rest;
     }
     const hip=aim+l.sign*acos((a*a+d*d-b*b)/(2*a*d));
     const lower=l.v-aim+l.sign*acos((b*b+d*d-a*a)/(2*b*d));
     let upper=l.u-hip,shin=upper;
     if(l.knee){
       const m=l.femur,n=l.tibia;
       upper=l.upperRest-hip-acos((m*m+a*a-n*n)/(2*m*a));
       shin=l.shinRest-hip+acos((n*n+a*a-m*m)/(2*n*a));
       l.shin.rotation.x=shin-upper;
     }
     const roll=Math.atan2(l.dx,dy);
     l.thigh.rotation.set(upper,0,roll,'ZXY');
     l.lower.rotation.x=lower-shin;
     // Cancel the full parent orientation before pitching the free foot.
     orientation.setFromEuler(rotation.set(lower,0,roll,'ZXY')).invert();
     l.foot.rotation.set(l.pitch,l.twist,0,'YXZ');
     l.foot.quaternion.premultiply(orientation);
     if(l.toes)l.toes.rotation.x=l.curl;
     l.toes?.flexDigits?.(0,0,action?.swim??0);
   }
 };
}
