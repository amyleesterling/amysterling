import * as T from 'three';
import {smooth,V} from '../cretaceous/field.js';
import {body} from './wildlife.js?v=ginkgo1';

const {sin,cos,sqrt,max,PI}=Math;
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const Q=()=>new T.Quaternion();

// The simulated animal has an elongated fourth finger. As the arm takes
// weight, that finger swings behind it and the membrane gathers in pleats.
// Rig coordinates here are metres, independent of animal size and heading.
export function pterosaur(root,source,size=1,juvenile=false){
 const bird=body(root,source,size,juvenile?'Young Quetzalcoatlus':'Quetzalcoatlus',true);
 const {actor,model,bones,shade}=bird;
 const pleats=[];
 model.traverse(m=>{
   if(!m.isMesh)return;
   if(m.morphTargetInfluences)pleats.push(m);
   if(juvenile)m.material=m.material.clone();
   m.material.color.setRGB(...(juvenile?[1.31,1.19,.99]:[1.12,1.14,1.17]));
   if(m.material.name==='Membrane')m.material.side=T.DoubleSide;
   m.material.roughness=m.material.name==='Cornea'?.17:.81;
 });
 const bind={},joint={},inv=Q(),orientation=Q(),pitch=Q(),goal=Q(),flight=Q(),tmp=Q();
 model.getWorldQuaternion(inv).invert();
 for(const [name,b] of Object.entries(bones)){
   bind[name]=b.getWorldQuaternion(Q()).premultiply(inv);
   joint[name]=model.worldToLocal(b.getWorldPosition(V()));
 }
 const a=V(),b=V(),c=V(),d=V(),knee=V(),start=V(),end=V(),pole=V();
 const segments=['L','R'].map((side,k)=>{
   const links={};
   for(const [name,to] of [['Wing','Elbow'],['Elbow','Wrist'],['Wrist','Finger'],['Leg','Shin'],['Shin','Foot']]){
     const axis=joint[side+to].clone().sub(joint[side+name]);
     links[name]={length:axis.length(),axis:axis.normalize()};
   }
   links.Finger={axis:V((k?1:-1)*5.41,-.079,-.974).sub(joint[side+'Finger']).normalize()};
   return {side,s:k?1:-1,links};
 });
 function orient(name,q){
   const bone=bones[name];
   bone.parent.getWorldQuaternion(inv).invert();
   bone.quaternion.copy(inv).multiply(orientation).multiply(q).multiply(bind[name]);
 }
 function solve(dir,l,r){
   const length=d.subVectors(end,start).length();
   d.normalize();
   const along=(l*l+length*length-r*r)/(2*length);
   const across=sqrt(max(0,l*l-along*along));
   dir.addScaledVector(d,-dir.dot(d)).normalize();
   knee.copy(start).addScaledVector(d,along).addScaledVector(dir,across);
   a.subVectors(knee,start).normalize();b.subVectors(end,knee).normalize();
 }
 function pose(t,{fold=0,legs=0,lift=0,beat=1,flare=0,look=0,bow=0,gape=0,load=0,bank=0,brace=0}={}){
   actor.getWorldQuaternion(orientation);
   bird.reset();
   const phase=3.78*t;
   const rise=sin(phase)*beat;
   const h=1.392-.183*load+.016*sin(t*2)*legs;
   const nose=.048-.29*legs-.22*flare+.15*load+.23*bow+.025*rise;
   model.position.y=(h+lift)*size;
   model.rotation.set(nose,0,bank,'ZXY');
   pitch.copy(model.quaternion);
   const relax=sin(1.3*t);
   bird.tilt('Neck',-.07-.83*legs+.27*flare+.9*bow-.025*rise,look*.43,.03*relax*legs);
   bird.tilt('Skull',.117+1.23*legs-.27*flare+.346*bow+.04*relax,look*.57,-.057*relax);
   bird.tilt('Jaw',.107*gape);
   for(const part of pleats)part.morphTargetInfluences[0]=smooth(fold,.015,.94);
   for(const {side,s,links} of segments){
     start.copy(joint[side+'Leg']).applyQuaternion(pitch);
     end.set(s*.309,.034-h,-.57);
     solve(pole.set(.52*s,0,.91),links.Leg.length,links.Shin.length);
     for(const key of ['Leg','Shin']){
       flight.setFromAxisAngle(X,-.08-.036*rise);
       goal.setFromUnitVectors(links[key].axis,key==='Leg'?a:b);
       orient(side+key,flight.slerp(goal,legs));
     }
     flight.setFromAxisAngle(X,-.132);
     orient(side+'Foot',flight.slerp(goal.setFromAxisAngle(X,-PI+.12),legs));
     start.copy(joint[side+'Wing']).applyQuaternion(pitch);
     end.set(s*.565,.054-h,.537);
     solve(pole.set(.28*s,-.06,-1),links.Wing.length,links.Elbow.length);
     let j=0;
     for(const key of ['Wing','Elbow','Wrist','Finger']){
       const wave=beat*sin(phase-j*.325)*(.35+.051*j);
       const open=.046+.34*flare+.049*j*flare;
       flight.setFromAxisAngle(Z,s*(wave+open)+bank);
       flight.multiply(tmp.setFromAxisAngle(Y,s*(.06+.13*flare-.029*j)));
       flight.multiply(tmp.setFromAxisAngle(X,.2*flare+.044*wave));
       const dir=key==='Wing'?a:key==='Elbow'?b:key==='Wrist'?
         c.set(.121*s,.912+brace*.068,-.87).normalize():c.set(-.05*s,1.12,-1.68).normalize();
       goal.setFromUnitVectors(links[key].axis,dir);
       const factor=key==='Wing'||key==='Elbow'?fold:smooth(fold,.085,.935);
       orient(side+key,flight.slerp(goal,factor));
       j++;
     }
   }
   shade.visible=false;
 }
 return {...bird,pose};
}
