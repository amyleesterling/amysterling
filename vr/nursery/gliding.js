import * as T from 'three';
import {V,shadow} from '../cretaceous/field.js';
import {roadZ} from './route.js?v=tidal1';
import {ledges} from './roost.js?v=crest1';

const {PI,sin,cos,atan2,acos}=Math;
const {lerp:mix,clamp,smoothstep:s}=T.MathUtils;
const period=16,bankZ=roadZ(17);

// A short compression before takeoff. Bend the two leg segments around
// the knee while keeping the ankle fixed on its perch in world space.
function hind(chain,drop,lean,flight,grip){
 const {thigh,shin,foot}=chain;
 const a=.15405,b=.2212,y=.369-drop,z=.056-lean;
 const r=clamp(Math.hypot(y,z),b-a+.0001,a+b-.0001);
 const knee=atan2(z,y)+acos(clamp((a*a+r*r-b*b)/(2*a*r),-1,1));
 const hock=atan2(z,y)-acos(clamp((b*b+r*r-a*a)/(2*b*r),-1,1));
 const top=atan2(.004,.154)-knee,bottom=atan2(.052,.215)-hock;
 thigh.rotation.x=mix(top,.99,flight);
 shin.rotation.x=mix(bottom-top,.28,flight);
 foot.rotation.x=mix(-bottom-.18*grip,.19,flight);
}
// Sweep from the shoulder first. Set each shaft's desired angle in
// the bird's frame, then convert it into the parent's local rotation.
function plumage(bones,sign){
 const side=sign>0?'R':'L',get=k=>bones[side+k];
 const thigh=get('Thigh'),shin=get('Shin'),foot=get('Foot'),vane=get('Hind');
 const arm=get('Wing'),elbow=get('Elbow'),tip=get('WingTip');
 const lower={thigh,shin,foot};
 const q=new T.Quaternion(),e=new T.Euler(),previous=new T.Quaternion();
 function set(b,x,y,z){
   q.setFromEuler(e.set(x,y*sign,z*sign,'YZX'));
   b.quaternion.copy(previous.invert()).multiply(q);
   previous.copy(q);
 }
 return (fold,lift,bend,bank,drop,lean,flight,grip)=>{
   const sweep=fold*fold;
   previous.identity();
   set(arm,-.94*fold,1.47*fold,lift-.15*fold+sign*bank);
   set(elbow,-1.23*fold,1.42*sweep,1.13*lift-.17*fold+sign*bank);
   set(tip,-1.29*fold,1.64*sweep,1.15*lift-.14*fold+bend+sign*bank);
   vane.rotation.set(.82*flight+.32*fold,sign*(.46*fold-.15*flight),sign*(.36*flight-.13*fold),'YXZ');
   hind(lower,drop,lean,flight,grip);
 };
}

function pose(model,j){
 const bones={};
 model.traverse(b=>{if(b.isBone)bones[b.name]=b});
 const arms=[plumage(bones,-1),plumage(bones,1)];
 return (time,fold,lift,bend,bank,drop,flight,grip,pitch,look)=>{
   const breath=sin(4.42*time+1.88*j)*.003;
   drop=drop+.024+breath;
   const lean=.36*drop;
   model.position.set(0,-drop*model.scale.y,lean*model.scale.y);
   for(const wing of arms)wing(fold,lift,bend,bank,drop,lean,flight,grip);
   bones.Tail.rotation.set(.158*fold+.136*flight,.048*sin(3.8*time)+bank*.85,0);
   bones.TailTip.rotation.set(.086*sin(2.91*time+j),.116*cos(3.66*time+2*j)+bank,0);
   const tilt=-.64*pitch+.46*drop+.047*sin(4.7*time);
   bones.Neck.rotation.set(tilt*.4-.19*fold,look*.23,0);
   bones.UpperNeck.rotation.set(tilt*.28-.13*fold,look*.26,0);
   bones.Skull.rotation.set(tilt*.32+.39*fold,look*.51,.093*fold*cos(6*time+j));
 };
}

export function glider(root,model,actor,j,shade){
 const [rock,limb]=ledges[j],move=pose(model,j);
 const lamp=shadow(root,0,.01,0,.95,.68,.23);
 const point=V(),q=V(),duration=j?1.71:1.87;
 const start=2.46+j*1.38,home=9.84+(1-j)*.88;
 const place=(p,angle,height)=>{
   point.copy(p);point.z+=bankZ;point.y+=height;
   actor.position.copy(root.worldToLocal(point));
   actor.rotation.set(0,angle-root.rotation.y,0,'YXZ');
 };
 const poseAtBank=t=>{
   const open=s(t,2.73,3.45),flare=s(t,2.07,2.56)-s(t,2.56,3.28);
   shade(j,1,false);lamp.visible=false;
   move(t,open,.32*flare+.14*sin(t*9)*(1-open),.27*flare,0,
     .046*(s(t,2.96,3.16)-s(t,3.16,3.58)),1-s(t,1.72,2.91),open,0,.32*sin(t*1.19));
 };
 const head=model.getObjectByName('Skull'),foot=model.getObjectByName('LFoot')||actor;
 // Rock, moving animal and fixed bough are separate sources. Each short
 // braking stroke is synchronized to its own downbeat before touchdown.
 const rockPoint=rock.clone(),branch=limb.clone();
 rockPoint.z+=bankZ;branch.z+=bankZ;
 const events=[],prev=[];
 let returning=false,count=0;
 function at(role,elapsed,anchor,effect,limit){
   const e=events[count++]??={};
   e.role=role;e.elapsed=elapsed;e.anchor=anchor;e.effect=effect;e.limit=limit;
 }
 function tick(t,atBank=false){
   count=0;
   actor.userData.gliding=false;actor.userData.canReply=false;
   if(atBank&&j)return poseAtBank(t);
   const age=(atBank?0:t)%period;
   returning=age>=home-1;
   const dir=returning?1:-1;
   const a=returning?limb:rock,b=returning?rock:limb;
   const elapsed=age-(returning?home:start);
   const u=clamp(elapsed/duration,0,1),land=elapsed-duration;
   const yaw=atan2(b.x-a.x,b.z-a.z);
   const crouch=s(elapsed,-.53,-.16)-s(elapsed,-.16,.06);
   const absorb=s(land,-.046,.103)-s(land,.103,.53);
   const aloft=s(elapsed,.018,.47)-s(land,-.54,-.065);
   const spread=s(elapsed,-.22,.19)-s(land,.025,.66);
   const beat=s(elapsed,-.18,.02)-s(elapsed,.02,.34);
   const flare=s(land,-.52,-.15)-s(land,-.15,.48);
   const glide=s(elapsed,.3,.67)*(1-s(land,-.69,-.33));
   const assist=returning?.28*sin(u*PI*5.8)*aloft:.058*sin(PI*2*u);
   const brake=u=>s(u,-.09,.024)-s(u,.024,.145);
   const strokes=.25*brake(land+.425)+.19*brake(land+.178);
   const lift=-strokes+.79*beat-.34*(s(elapsed,.05,.31)-s(elapsed,.31,.61))+.48*flare+assist;
   const bend=.22*spread-.19*beat+.27*flare-.23*assist;
   const bank=sin(2*PI*u)*aloft*(j?-.19:.16);
   const pitch=-.16*aloft+.221*glide-.27*flare*aloft;
   // A leg-powered leap flows into a shallow glide. Ease off forward
   // velocity on final approach, then absorb the landing in the ankles.
   const f=u+.13*sin(PI*u)*u;
   q.lerpVectors(a,b,f);
   q.z+=dir*(j?.33:-.37)*sin(PI*u);
   q.y+=sin(PI*u)*(.81+.34*cos(PI*u))+.086*flare*aloft;
   // Face the road in two little hops. Turning happens entirely between
   // lift-off and touchdown, never by spinning the feet on the bough.
   const hop=(u)=>u>0&&u<1?4*u*(1-u):0;
   const twist=(land-.82)/.42,second=(land-2.62)/.48;
   const first=s(twist,0,1),last=s(second,0,1);
   const rebound=hop(twist)+hop(second);
   const next=atan2(a.x-b.x,a.z-b.z);
   const rest=-dir*.513;
   const heading=mix(mix(yaw,rest,first),next,last)+dir*.13*cos(PI*u)*aloft;
   const spring=hop((land-.57)/.27)+hop((land-2.35)/.29);
   const look=-.63*sin(heading)*(1-spread)*(1-.94*first*(1-last))+.125*sin(3.33*t+2*j);
   const liftOff=.14*rebound-(j?.02:.016);
   place(q,heading,liftOff);
   actor.rotation.x=pitch;actor.rotation.z=bank;
   move(t,1-spread-.13*rebound,lift+.22*rebound,bend,bank*.26,
     .074*crouch+.087*absorb+.034*spring,aloft,1-spread,pitch,look);
   const flight=s(u,0,.14)-s(u,.86,1);
   shade(j,Math.max(flight,rebound),returning?u<.5:u>.5);
   lamp.visible=flight>.02;
   if(lamp.visible){
     lamp.position.set(actor.position.x,.009,actor.position.z);
     lamp.material.opacity=.154*flight;
   }
   actor.userData.gliding=elapsed>-.24&&land<.41;
   actor.userData.canReply=elapsed<-.67||land>1.59&&(returning||age<home-.82);
   at(returning?'Branch-settle':'Stone-scrape',elapsed+.34,returning?branch:rockPoint);
   at('Push-off',elapsed,foot,'wing');
   at('Feather-flick',elapsed-.12,actor);
   at('Glide-air',elapsed-.248,actor,'glide',duration-.248);
   at('Brake-one',land+.425,actor);
   at('Brake-two',land+.178,actor);
   at(returning?'Stone-scrape':'Bark-grip',land,foot,'perch');
   at(j?'Chirp-small':'Chirp-big',land-(returning?.69:j?1.02:.69),head,'contact');
   if(!returning)at('Branch-settle',land-.107,branch);
 }
 function effect(voices){
   for(let k=0;k<count;k++){
     const {role,elapsed,anchor,effect,limit}=events[k];
     if(prev[k]<0&&elapsed>=0&&elapsed<.34&&elapsed-prev[k]<.5){
       const pos=anchor.isObject3D?anchor.getWorldPosition(V()):anchor;
       const voice={role,pos,offset:elapsed,limit,gain:j?.82:1};
       if(anchor.isObject3D)voice.anchor=anchor;
       if(effect==='contact')voice.pitch=j?1.92:.93;
       else {voice.sound=effect||role;voice.dryOnly=!effect}
       voices.push(voice);
     }
     prev[k]=elapsed;
   }
 }
 return {tick,effect,poseAtBank};
}
