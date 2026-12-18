import {scoop} from './bill.js?v=coast2';
import {voiceJaw} from './vocal-jaws.js?v=coast2';
import {clawDisplay} from './fan.js?v=spit1';
import {bugle} from './bugle.js?v=coast2';
import {converse} from './reunion.js?v=coast2';
import {drink} from './marsh.js?v=coast2';
import {glance} from './browsing.js?v=stride1';
import {curiosity} from './peek.js?v=spit1';
import {swing} from './timber.js?v=scale1';
import {perch} from './perch.js';
import {collar} from './ruff.js?v=coast2';
import {riverside} from './riverside.js?v=stride1';
import * as T from 'three';
import {dragonfly} from './darner.js';

const {sin,cos,max}=Math;
const ease=x=>T.MathUtils.smoothstep(x,0,1);
const pulse=(t,width=1)=>ease(t/(width*.28))*ease((width-t)/(width*.33));
const periods=[9,8,14,12,8,20,16,24,9.5,24,24,15,13,20,12.5,13.5,7.5,10];
const cues=[
 'Watch the little crest bow and wait for a reply.',
 'Who spots the dragonfly first?',
 'Listen for the calf’s coo and Mom’s low reply.',
 'Listen for the little ones calling Amber.',
 'Watch Pip fold his wings and Sorrel leap over the clearing.',
 'Watch the little swimmers trade splashes.',
 'Watch the tail club. Can the calves copy that swing?',
 'Listen for the long crest call. Which little one answers first?',
 'Watch the neck fan open. We imagined this display. Both head crests are real.',
 'Which little beak peeks around the tree first?',
 'Watch a visitor race in for a playful headbutt.',
 'Watch the calf study you and check back with Mom.',
 'Look for a new face in each nest.',
 'Watch the parent fan out its claws. Can the little one copy that?',
 'Watch the youngster try a dip and shake off the water.',
 'Count the little sails as the big one turns toward you.',
 'Can you count the six little striped tails?',
 'Follow the gliders from the rock to the branch across the road.'
];
export function familyLife(scene,i){
 const {root,tick}=scene;
 const cast=i===3?['Amber','Cinnamon','Pepper','Honey','Cobalt'].map(n=>root.getObjectByName(n)):
   i===4?['sorrel','fern','pip'].map(n=>root.getObjectByName(n)):
   root.children.filter(a=>a.getObjectByName('Skull'));
 const ford=i===3?null:riverside(scene,i,cast);
 if(ford)scene.river=t=>{called=previous=-Infinity;start=t;return ford.visit(t)};
 const insect=[1,8,16].includes(i)?dragonfly(root):null;
 const insectTarget=insect?.root;
 const perchGame=i===8?perch(cast[0],insect):null;
 const flourish=i===8?collar(cast[0]):null;
 if(insect&&i===16)insectTarget.scale.setScalar(.44);
 const axis=new T.Vector3(),q=new T.Quaternion(),basis=new T.Quaternion(),point=new T.Vector3();
 const saved=[],voices=scene.voices??[],replyToVisitor=scene.chirp;
 const calls=i===7?bugle(cast):null;
 let start,called=-Infinity,previous=-Infinity;
 scene.lead=cast[1];scene.hint=cues[i];scene.voices=voices;
 for(const method of ['arrive','settle']){
   const original=scene[method];
   scene[method]=t=>{
     ford?.leave();
     // The close-up begins partway through the same nose-rub clip.
     start=i===2&&method==='settle'&&t!=null?t-2.5:t;
     called=previous=-Infinity;original.call(scene,t);
   };
 }
 scene.chirp=t=>{if(t-called>(i===7||i===3?4:i===11?6.8:1.6)){called=t;replyToVisitor?.(t)}};
 const players=cast.map((actor,j)=>{
   const kid=actor.userData.young??(j>0&&j!==4);
   const display=i===13?clawDisplay(actor,cast[kid?0:1],kid):null;
   const forage=i===14?scoop(actor,kid):null;
   const look=i===11?glance(actor,cast[kid?0:1],kid):null;
   const bones={};
   actor.traverse(b=>{if(b.isBone)bones[b.name]={bone:b,rest:new T.Quaternion(),used:false}});
   function turn(name,x,y,z){
     const part=bones[name];
     if(!part||!(x||y||z))return;
     const {bone,rest}=part;
     if(!part.used){rest.copy(bone.quaternion);saved.push(part);part.used=true}
     // GLB armatures use different local axes. Convert the actor's rotation
     // vector into the parent frame before composing with the clip.
     axis.set(x,y,z);
     const angle=axis.length();
     bone.parent.getWorldQuaternion(q).invert();
     axis.normalize().applyQuaternion(basis).applyQuaternion(q);
     bone.quaternion.premultiply(q.setFromAxisAngle(axis,angle));
   }
   return (t,age,eye)=>{
     if(!actor.visible||(i===3&&j===3&&!actor.parent.parent.visible))return;
     actor.getWorldQuaternion(basis);
     const cycle=age%periods[i],n=j-1;
     // Space replies around the heads that actually turn. The larger
     // crests, the rex family and the reunion have their own scores.
     const exchange=![2,3,7].includes(i);
     const gap=i===11?2.15:i===8?1.26:exchange?.82:.22;
     const delay=kid?.17+gap*(n%4):exchange?Math.max(1.18,.19+gap*Math.min(3,cast.length-1)):1.18;
     const reply=t-called-delay;
     const listen=i===7&&!kid?0:pulse(reply,2.1)*(i===11&&!kid?.16:1);
     const chirping=t-called<(i===11?6.8:3.6);
     const beat=cycle-delay;
     const a=pulse(beat,1.35),b=pulse(beat-2.5,1.6);
     // Look across at a moving playmate, not a fixed point on the stage.
     // sin(bearing) lets a head return smoothly as the target passes behind.
     if(j===0&&i>=5&&i!==7&&i!==10&&i!==11&&i!==13&&i!==17){
       const partner=cast[2]?.userData.young&&i!==12?cast[2]:cast[1];
       cast[1].getWorldPosition(point);
       if(partner!==cast[1])point.lerp(partner.getWorldPosition(axis),.5+.5*sin(age*.88));
       actor.worldToLocal(point);
       const bearing=Math.atan2(point.x,point.z);
       turn('Neck',.075,.25*sin(bearing),0);
       turn('UpperNeck',.035,.14*sin(bearing),0);
     }
     const clock=t*(kid?3.8:1.84)+j*2.39;
     let pitch=0,yaw=0,roll=0,tail=0,lift=0;
     let note=delay+.48;
     const protectedPose=i===2&&age<10||i===3&&j!==3;
     if(!protectedPose){
       switch(i){
         case 0: pitch=.34*a-.14*b;roll=.24*b;tail=.17*a;break;
         case 1: yaw=.33*sin(age*1.65);pitch=-.21*a+.15*b;roll=.15*cos(age*1.65);break;
         case 2: roll=(kid?.18:-.11)*pulse(beat-10,1.42);pitch=.12*pulse(beat-10.75,1.5);break;
         case 3: roll=.14*a;pitch=-.11*b;break;
         case 4:
           roll=(j===2?-1:1)*.26*pulse(beat-4,1.42);
           // Pip lands first. Fern answers from her own side of the
           // clearing. Both are quiet while their feet leave the ground.
           note=j===2?(cycle<3?1.55:5.59):j===1?(cycle<3.82?2.70:4.30):6.31;
           break;
         case 5: pitch=(kid?.18:.29)*b;yaw=.2*sin(.63*age)*a;tail=.16*b;break;
         case 6:{
           swing(age,j,turn);
           const watch=pulse(cycle-4.8,2.13);
           pitch=-.13*watch;
           yaw=kid?-.21*watch:0;
           note+=4.96;break;
         }
         case 7:{
           if(!ford.active||actor!==ford.lead)drink(age,j,kid,turn);
           calls(j,age,turn,voices,previous-t+age,t-called,ford.active);note=Infinity;break;
         }
         case 8:{
           const hold=ford.active?0:perchGame.reach(age,turn,kid);
           roll=(j===2?-.38:.31)*a+.115*hold;
           yaw=.27*sin(age*1.65-.34*j)*(1-hold)+.42*hold;
           pitch=-.22*b+(kid?-.42:.51)*hold;
           // A little echo after each fold. Leave the insect's visit quiet.
           note=kid?(age%16<8?3.85:14.42):Infinity;
           if(kid&&j!==1+(age%16>=8?1:0))note=Infinity;
           if(kid&&Number.isFinite(note))pitch-=.19*pulse(age%16-note+.08,.97);
           break;
         }
         case 9:{
           if(!ford.active)curiosity(cycle,j,turn);
           const peck=cycle-15.28-.15*j;
           pitch=.42*(pulse(peck,.54)+pulse(peck-.57,.43));
           tail=.16*sin(3.97*beat);
           note=[8.3,7.5,9.76,8.51,10.33][j];break;
         }
         case 10:{
           const notice=pulse(cycle-2.57,2.49);
           yaw=kid?.28*notice:-.29*notice;
           pitch=kid?-.24*pulse(cycle-6.32,.84):-.18*notice;
           tail=.16*b+.25*sin((cycle-6.38)*8.1)*pulse(cycle-6.31,1.02);
           roll=.22*pulse(cycle-7.4,1.47)*(j===2?-1:1);
           note=[3.85,6.98,8.22][j];break;
         }
         case 11:{
           const peek=age%30;
           if(kid){
             pitch=.27*pulse(peek-6.91,3.8)-.71*pulse(peek-12.18,5.8);
             yaw=.17*sin(.53*age)+.69*pulse(peek-12.26,4.64);
             roll=.27*pulse(peek-7.35,2.17)-.17*pulse(peek-9.57,1.69);
           }
           note=kid?6.92+2.24*n:1.49;
           if(!kid)pitch-=.18*pulse(cycle-note+.18,4.84);
           break;
         }
         case 12:{
           const nest=Math.floor((j-2)/7),peek=cycle-1.65-nest*2.1-(j%7)*.13;
           pitch=kid?-.38*pulse(peek,1.17):.27*pulse(cycle-1,10);
           yaw=kid?.27*sin(clock*.56):.3*sin(.39*age);
           note=j===0?10:j>=2&&(j-2)%7===0?2.3+nest*2.1:Infinity;break;
         }
         case 13: note=kid?7.42+n*.89:4.02;break;
         case 14: note=kid?(age%25<12.5?11.83:9.66):9.73;break;
         case 16:{
           const dart=pulse((age+4.5-.16*(j%3))%4.5-3.01,1.45);
           pitch=-.28*b+.31*dart;roll=.19*a+.13*dart*(j%2?1:-1);
           tail=.33*sin(5*beat)*a+.15*dart;
           if(!chirping&&j>2)note=Infinity;
           break;
         }
         case 17:{
           // Perch contact triggers the voice. No calls in a glide.
           yaw=.131*sin(age*1.93-j*.68);pitch=.095*b;note=Infinity;
           break;
         }
       }
       roll+=.044*sin(clock)+.047*pulse((age+j*.59)%3,.55);
       pitch+=.041*cos(clock*.74);
     }
     if(ford?.active&&(actor===ford.lead||i===0)){
       const bend=.5+.5*cos(age*2+j);
       pitch=pitch*.32+.065*sin(t*2)+.27*pulse((age+j*.66)%7-4.46,2);
       yaw=.24*sin(t*1.59+j);roll=.2*bend-.045;
       tail=.16*sin(t*1.92+j);
     }
     if(insect&&kid){
       actor.worldToLocal(insectTarget.getWorldPosition(point));
       yaw=.38*point.x/max(.38,Math.hypot(point.x,point.z));
     }
     if(listen){
       point.copy(eye??new T.Vector3());actor.worldToLocal(point);
       yaw+=listen*T.MathUtils.clamp(Math.atan2(point.x,point.z),-.47,.47);
       roll+=(j%2?1:-1)*.32*listen;
       pitch+=listen*(-.17+.085*sin(reply*7));
       tail+=.16*listen*sin(9*reply);
     }
     if(i===10&&!kid&&cycle>5.75&&cycle<7.12){
       const free=1-pulse(cycle-5.75,1.37);
       pitch*=free;yaw*=free;roll*=free;
     }
     if(protectedPose){yaw*=.4;roll*=.48;pitch*=.46;tail=0}
     if(lift)for(const side of ['L','R']){
       turn(side+(i===17?'Wing':'Arm'),-lift,0,(side==='L'?1:-1)*lift*.38);
       turn(side+'Elbow',-lift*.16,0,0);
       turn(side+'Hand',lift*.27,0,0);
     }
     turn('Neck',pitch*.33,yaw*.35,0);
     turn('UpperNeck',pitch*.32,yaw*.33,roll*.29);
     turn('Skull',pitch*.35,yaw*.32,roll*.71);
     if(flourish&&!kid)flourish(age,turn,eye,voices,t-called,ford.active);
     if(forage&&!ford.active)forage(age,turn);
     if(look&&!ford.active)look(age,eye,turn,listen);
     if(display&&!ford.active)display(age,turn,listen);
     turn('Tail',0,tail*.65,0);
     turn('TailTip',0,tail*.55,0);
     if(i===2){
       // The seven-step recording follows the calf leaving the nose rub.
       const dt=t-previous,offset=age-7.68;
       if(kid&&!ford.active&&offset>=0&&offset<dt&&dt<.45){
         const rate=2.55/(10-7.68);
         voices.push({sound:'trot',role:'Baby-trot',anchor:actor,rate,offset:offset*rate,
           dryOnly:true,pos:actor.getWorldPosition(new T.Vector3())});
       }
       return converse(voices,bones.Skull.bone,kid,age,t-called,turn);
     }
     if(i===8&&!kid)return; // The collar itself cues the adult.
     if(i===4&&!kid&&!ford.active){
       const jump=age%16;
       for(const [mark,role,gain] of [[4.468,'Feather-flick',.48],[4.764,'Push-off',.41],[5.519,'Baby-step',.72]]){
         const late=jump-mark;
         if(late<0||t-late<=previous||late>.32)continue;
         const anchor=bones.Pelvis.bone;
         voices.push({anchor,role,gain,offset:late,dryOnly:true,pos:anchor.getWorldPosition(new T.Vector3())});
       }
     }
     const when=i===17?called+.14+j*1.04:chirping?called+delay+.47:t-(i===8?age%16:cycle)+note;
     if(i!==7&&i!==3&&bones.Skull)voiceJaw(bones.Skull.bone,(!chirping||j<4)?pulse(t-when,kid?.47:.86):0);
     if(i!==7&&i!==3&&previous<when&&when<=t&&t-when<.55&&(!chirping||j<4)){
       const anchor=bones.Skull?.bone??actor;
       if(i===4){
         const rate=kid?(j===1?.946:1.084):.693;
         voices.push({anchor,role:kid?'Chirp-small':'Chirp-big',rate,
           offset:(t-when)*rate,pos:anchor.getWorldPosition(new T.Vector3()),dryOnly:true});
         return;
       }
       if(i===17){
         if(actor.userData.canReply)voices.push({anchor,role:kid?'Chirp-small':'Chirp-big',
           pitch:kid?1.83:.93,pos:anchor.getWorldPosition(new T.Vector3())});
         return;
       }
       const pos=anchor.getWorldPosition(new T.Vector3());
       voices.push({anchor,pos,pitch:kid?1.74+.17*(j%3):.91,offset:t-when});
     }
   };
 });
 scene.tick=(t,dt,f,eye)=>{
   voices.length=0;
   for(const p of saved){p.bone.quaternion.copy(p.rest);p.used=false}
   saved.length=0;
   ford?.restore();
   tick.call(scene,t,dt,f,eye,ford?.active);
   ford?.tick(t);
   if(start==null)return;
   const age=max(0,t-start);
   if(insect){
     const young=cast[1],h=young.children[0].scale.y*young.scale.y;
     const a=age*1.65;
     insect(t,young.position.x+h*1.18*sin(a),h*(1.35+.31*cos(2*a)),young.position.z+h*(.7+.55*cos(a)),Math.PI/2+a);
   }
   for(let j=0;j<players.length;j++){
     players[j](t,age,eye);
     if(!j&&perchGame&&!ford.active)perchGame.land(t,age);
   }
   // A visitor's chirp can turn the neck again after the scripted pose.
   if(i===3)for(const voice of voices)if(voice.clip)voice.key.getWorldPosition(voice.pos);
   scene.effect?.(age,voices,ford?.active);
   previous=t;
 };
 return scene;
}
