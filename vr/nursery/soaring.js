import * as T from 'three';
import {smooth,V} from '../cretaceous/field.js';
import {body} from './wildlife.js?v=coast2';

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
   if(m.morphTargetInfluences)pleats.push({values:m.morphTargetInfluences,...m.morphTargetDictionary});
   if(juvenile)m.material=m.material.clone();
   m.material.color.setRGB(...(juvenile?[1.31,1.19,.99]:[1.12,1.14,1.17]));
   if(m.material.name==='Membrane')m.material.side=T.DoubleSide;
   m.material.roughness=m.material.name==='Cornea'?.147:m.material.name==='Membrane'?.61:.72;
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
   // Counter-balance a change in wing loading at the base and mid-neck.
   // The head stays steady during the stroke. Unwind before the beak dips.
   const curve=(.069+.024*sin(phase-.52)+.04*flare)*(1-legs);
   bird.tilt('Neck',-.07-.83*legs+.27*flare+.9*bow-.025*rise-curve,look*.31,.03*relax*legs);
   bird.tilt('Cervical2',1.93*curve,.12*look*(1-legs));
   bird.tilt('UpperNeck',-.93*curve,.12*look*legs);
   bird.tilt('Skull',.117+1.23*legs-.27*flare+.346*bow+.04*relax,look*.57,-.057*relax);
   bird.tilt('Jaw',.107*gape);
   const lid=(t+(juvenile?.731:.21))%5.436;
   const blink=smooth(lid,.263,.333)-smooth(lid,.356,.47);
   for(const {values,Pleat,Blink} of pleats){
     if(Pleat!==undefined)values[Pleat]=smooth(fold,.015,.94);
     if(Blink!==undefined)values[Blink]=blink;
   }
   for(const {side,s,links} of segments){
     start.copy(joint[side+'Leg']).applyQuaternion(pitch);
     end.set(s*.309,.034-h,-.57);
     solve(pole.set(.52*s,0,.91),links.Leg.length,links.Shin.length);
     for(const key of ['Leg','Shin']){
       const thigh=key==='Leg';
       const reach=smooth(legs,.08,.84);
       flight.setFromAxisAngle(X,(thigh?.11:-.09)-.021*rise);
       flight.multiply(tmp.setFromAxisAngle(Y,s*(thigh?.099:-.017)));
       goal.setFromUnitVectors(links[key].axis,key==='Leg'?a:b);
       // The femur starts the step. The ankle trails, then opens as
       // each heel swings forward before the first contact with water.
       const lead=(thigh?.101:-.105)*sin(PI*reach);
       orient(side+key,flight.slerp(goal,smooth(legs+lead+s*.035*sin(PI*legs),0,1)));
     }
     flight.setFromAxisAngle(X,-.046);
     orient(side+'Foot',flight.slerp(goal.setFromAxisAngle(X,-PI+.12),smooth(legs,.33,.952)));
     start.copy(joint[side+'Wing']).applyQuaternion(pitch);
     end.set(s*.565,.054-h,.537);
     solve(pole.set(.28*s,-.06,-1),links.Wing.length,links.Elbow.length);
     let j=0;
     for(const key of ['Wing','Elbow','Wrist','Finger']){
       const wave=beat*sin(phase-j*.363)*(.373+.049*j);
       const open=.046+.34*flare+.049*j*flare;
       flight.setFromAxisAngle(Z,s*(wave+open)+bank);
       flight.multiply(tmp.setFromAxisAngle(Y,s*(.06+.13*flare-.029*j)));
       flight.multiply(tmp.setFromAxisAngle(X,.28*flare+.073*wave-.068*beat*cos(phase-j*.41)));
       const dir=key==='Wing'?a:key==='Elbow'?b:key==='Wrist'?
         c.set(.045*s,.921+brace*.068,-.96).normalize():c.set(-.173*s,1.13,-1.64).normalize();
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
