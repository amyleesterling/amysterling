import * as T from 'three';

const smooth=T.MathUtils.smoothstep;
const {abs,sin,cos,PI}=Math;

// The original arm bones carry the slow breathing clip. Add a second
// transform below each one for the stride, then a bent elbow and wrist.
// Work once on the shared skin, before the siblings clone the skeleton.
export function rigRingtails(model,young){
 const mesh=model.getObjectByProperty('isSkinnedMesh',true);
 const rig=mesh.skeleton,{bones,boneInverses:inv}=rig;
 const ix=name=>bones.findIndex(b=>b.name===name);
 const pelvis=ix('Pelvis');
 if(bones[pelvis].userData.ringtail)return;
 bones[pelvis].userData.ringtail=young?'chick':'adult';
 const {position:p,skinIndex:j,skinWeight:w}=mesh.geometry.attributes;
 // Coordinates in the normalized rest mesh. The adult has shorter
 // forearms and its fingers curl farther back towards the breast.
 for(const sign of [-1,1]){
   const side=sign<0?'L':'R',arm=ix(side+'Arm'),hand=ix(side+'Hand');
   function joint(parent,name,x,y,z){
     const b=new T.Bone(),bind=new T.Matrix4().makeTranslation(sign*x,y,z);
     b.name=side+name;
     inv[parent].clone().multiply(bind).decompose(b.position,b.quaternion,b.scale);
     b.userData.rest=b.quaternion.toArray();
     bones[parent].add(b);inv.push(bind.invert());
     return bones.push(b)-1;
   }
   const shoulder=joint(arm,'Swing',.111,young?.553:.561,young?.274:.249);
   const elbow=joint(shoulder,'Elbow',.114,young?.468:.491,young?.263:.226);
   const wrist=joint(elbow,'Wrist',.086,young?.399:.449,young?.344:.313);
   const toe=ix('Hind'+side+'Toes'),foot=ix('Hind'+side+'Foot');
   const pad=new T.Vector3().setFromMatrixPosition(inv[foot].clone().invert());
   for(let i=0;i<p.count;i++){
     const x=sign*p.getX(i),y=p.getY(i),z=p.getZ(i);
     if(x<=0||y>.622)continue;
     // The right foreclaws and the toes overlap in plan view. Preserve
     // toe flexion to the very tip, including the far side of the scan.
     if(y<.088&&z>pad.z+.032){
       const lift=smooth(z-pad.z,.032,.096);
       j.setXYZW(i,foot,toe,0,0);w.setXYZW(i,1-lift,lift,0,0);continue;
     }
     if(z<.065)continue;
     // Remove the old forelimb falloff from the knee and chest. Keep
     // all existing neck, tail and leg contributions outside the sleeve.
     for(let k=0;k<4;k++){
       const id=j.getComponent(i,k);
       if(id===arm||id===hand)j.setComponent(i,k,pelvis);
     }
     if(y<.28||z<.16)continue;
     const outer=smooth(x,.036,.102);
     const sidewall=outer*smooth(z,young?.184:.157,young?.256:.217);
     const fingers=smooth(z,young?.204:.182,young?.246:.229)*
       (1-smooth(y,young?.426:.478,young?.489:.523));
     const sleeve=Math.max(sidewall,fingers)*(1-smooth(y,young?.456:.505,young?.588:.599));
     if(!sleeve)continue;
     const bend=1-smooth(y-.24*(z-(young?.269:.228)),young?.42:.453,young?.505:.527);
     const tips=1-smooth(y-.08*(z-(young?.345:.311)),young?.371:.425,young?.423:.474);
     j.setXYZW(i,pelvis,shoulder,elbow,wrist);
     w.setXYZW(i,1-sleeve,sleeve*(1-bend),sleeve*bend*(1-tips),sleeve*bend*tips);
   }
 }
 j.needsUpdate=w.needsUpdate=true;
 rig.init();
}

export function ringtailStride(pelvis){
 const size=pelvis.userData.ringtail;
 if(!size)return;
 const young=size==='chick';
 const wings=['L','R'].map(side=>{
   const bone=name=>pelvis.getObjectByName(side+name);
   const shoulder=bone('Swing');
   return {shoulder,elbow:bone('Elbow'),wrist:bone('Wrist'),
     rest:new T.Quaternion().fromArray(shoulder.userData.rest)};
 });
 const rotation=new T.Euler(0,0,0,'ZXY'),q=new T.Quaternion();
 return ({phase,motion})=>{
   // The right hind foot plants at .25 and travels back through .5.
   // Reach with the opposite arm, letting the lighter wrist trail it.
   const beat=phase*2*PI-.16,weight=motion*(young?1:.68);
   for(let i=0;i<2;i++){
     const {shoulder,elbow,wrist,rest}=wings[i],sign=i?1:-1;
     const drive=sign*cos(beat),follow=sign*cos(beat-.61);
     const spread=.092+.088*abs(drive)+.054*drive;
     q.setFromEuler(rotation.set(weight*(.39*drive-.043),.06*weight*follow,sign*weight*spread));
     shoulder.quaternion.copy(rest).multiply(q);
     elbow.rotation.x=weight*(.127*follow-.111+.036*sin(2*beat));
     wrist.rotation.x=weight*(.138-.21*sign*cos(beat-.98));
   }
 };
}
