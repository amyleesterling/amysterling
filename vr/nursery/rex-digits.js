import * as T from 'three';

// Traced joint centres and nail tips on the two full-size scans in bind space.
// The scans have very different foot rotations, even between left and right.
// Order by X across each sole, then the short, elevated hallux behind the pad.
const soles={
 Cobalt:[
   [[-.279,.175,-.384,.264],[-.232,.189,-.263,.369],[-.181,.179,-.111,.315],[-.185,.131,-.14,.122]],
   [[.167,-.133,.108,.012],[.217,-.128,.279,.032],[.26,-.155,.383,-.089],[.157,-.175,.113,-.182]]
 ],
 Amber:[
   [[-.25,.213,-.348,.346],[-.203,.228,-.213,.425],[-.157,.209,-.08,.373],[-.155,.158,-.111,.172]],
   [[.105,-.149,.108,.008],[.145,-.16,.274,-.021],[.185,-.205,.352,-.173],[.077,-.201,.023,-.209]]
 ]
};
const {sin,cos,hypot,PI,max}=Math;
const fade=T.MathUtils.smoothstep;

// Extend the skeleton at load time so the same measurements apply to both
// the full scan and its decimated headset version. No per-frame vertex edits.
export function articulate(model,name){
 const pair=soles[name];if(!pair)return;
 const mesh=model.getObjectByProperty('isSkinnedMesh',true);
 const old=mesh.skeleton,bones=old.bones.slice(),inverses=old.boneInverses.slice();
 const {position:p,skinIndex:ids,skinWeight:weights}=mesh.geometry.attributes;
 const vert=new T.Vector3(),offset=new T.Vector3(),v=new T.Vector3(),inv=new T.Matrix4();
 function hinge(parent,name,x,y,z){
   const joint=new T.Bone(),id=bones.length;
   joint.name=name;
   inv.copy(inverses[parent]).invert();offset.setFromMatrixPosition(inv);
   joint.position.set(x,y,z).sub(offset);
   bones[parent].add(joint);bones.push(joint);
   inverses.push(new T.Matrix4().makeTranslation(-x,-y,-z));
   return id;
 }
 for(let side=0;side<2;side++){
   const prefix=side?'HindR':'HindL',toe=model.getObjectByName(prefix+'Toes');
   const base=bones.indexOf(toe),sign=side?1:-1;
   const fingers=pair[side].map(([x,z,X,Z],i)=>{
     const rear=i===3,y=rear?.065:.031;
     const dx=X-x,dz=Z-z,length=hypot(dx,dz);
     const label=prefix+'Digit'+(rear?1:3+sign*(i-1));
     const knuckle=hinge(base,label,x,y,z);
     const claw=rear?null:hinge(knuckle,label+'Claw',x+dx*.593,y-.002,z+dz*.593);
     const axis=new T.Vector3(dz/length,0,-dx/length);
     return {x,z,y,length,axis,knuckle,claw,rear};
   });
   for(let i=0;i<p.count;i++){
     if(p.getY(i)>.127||sign*p.getX(i)<0)continue;
     vert.fromBufferAttribute(p,i);
     let nearest=null,best=Infinity,u=0;
     for(const d of fingers){
       v.set(vert.x-d.x,vert.y-d.y,vert.z-d.z);
       const a=(-v.x*d.axis.z+v.z*d.axis.x)/d.length;
       const dist=Math.hypot(v.dot(d.axis),v.y*.72,max(0,-a,a-1)*d.length);
       if(dist<best){best=dist;nearest=d;u=a}
     }
     const {knuckle,claw,rear}=nearest;
     const w=fade(u,-.084,.32)*(1-fade(best,rear?.023:.04,rear?.038:.064));
     if(w<.0001)continue;
     const tip=claw?fade(u,.43,.75):0;
     // Blend at the pad and the nail joint. The fourth slot is unused.
     ids.setXYZW(i,base,knuckle,claw??base,0);
     weights.setXYZW(i,1-w,w*(1-tip),w*tip,0);
   }
   const tuck=new T.Quaternion(),vertical=new T.Vector3(0,1,0);
   toe.flexDigits=(swing=0,stride=0,swim=0)=>{
     for(let i=0;i<4;i++){
       const {knuckle,claw,axis,rear}=fingers[i];
       // The inner toes fold last. Let the claws fan back out just before
       // landing and leave every pad fixed throughout weight bearing.
       const sideward=rear?sign:i-1;
       const outer=sideward*sign;
       const arc=sin(PI*swing)**2*stride;
       const curl=arc*(1+(.34+.2*outer)*cos(PI*swing))*(rear?.26:i===1?.135:.22);
       const fan=arc*sideward*(-.08-.067*cos(PI*swing));
       bones[knuckle].quaternion.setFromAxisAngle(axis,curl+.095*swim)
         .premultiply(tuck.setFromAxisAngle(vertical,fan+.074*sideward*swim));
       if(claw)bones[claw].quaternion.setFromAxisAngle(axis,curl*(.89-.27*outer)-.112*arc*sin(PI*swing));
     }
   };
 }
 ids.needsUpdate=weights.needsUpdate=true;
 mesh.bind(new T.Skeleton(bones,inverses),mesh.bindMatrix);
 old.dispose();
}
