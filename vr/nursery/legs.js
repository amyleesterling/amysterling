// Solve each linked leg in its sagittal plane. The ankle stays level in
// stance, and the pelvis yields to the shortest reach. Never scale a bone.
export function gaitFor(model,stride){
 const pelvis=model.getObjectByName('Pelvis'),rest=pelvis.position.y;
 const limbs=pelvis.children.filter(b=>b.name.endsWith('Thigh')).map((thigh,i)=>{
   const shin=thigh.children[0],foot=shin.children[0];
   const a=shin.position,b=foot.position;
   const u=Math.atan2(a.z,-a.y),v=Math.atan2(b.z,-b.y);
   return {thigh,shin,foot,u,v,lenA:a.length(),lenB:b.length(),height:-a.y-b.y,
     reach:a.z+b.z,sign:Math.sign(u-v)||-1,offset:[0,.5,.75,.25][i]};
 });
 const acos=x=>Math.acos(Math.max(-1,Math.min(1,x)));
 return (phase,w,stance=w)=>{
   let drop=w*(.009+.005*Math.cos(phase*4*Math.PI));
   for(const leg of limbs){
     const f=(phase+leg.offset)%1;
     const swing=f<.5?Math.sin(f*2*Math.PI)**2:0;
     const travel=f<.5?f*2-Math.sin(f*4*Math.PI)/(2*Math.PI)-.5:1.5-2*f;
     leg.z=leg.reach*(1-stance)+stance*stride*travel*.5;
     leg.rise=w*swing*leg.height*.155;
     leg.pitch=w*swing*.135;
     const max=leg.lenA+leg.lenB;
     drop=Math.max(drop,leg.height-leg.rise-Math.sqrt(Math.max(0,max*max-leg.z**2)));
   }
   pelvis.position.y=rest-drop;
   for(const l of limbs){
     const dy=l.height-drop-l.rise,d=Math.hypot(dy,l.z);
     const aim=Math.atan2(l.z,dy),a=l.lenA,b=l.lenB;
     const upper=l.u-aim-l.sign*acos((a*a+d*d-b*b)/(2*a*d));
     const lower=l.v-aim+l.sign*acos((b*b+d*d-a*a)/(2*b*d));
     l.thigh.rotation.x=upper;
     l.shin.rotation.x=lower-upper;
     l.foot.rotation.x=l.pitch-lower;
   }
 };
}
