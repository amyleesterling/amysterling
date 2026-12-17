import {V,smooth,mix} from '../cretaceous/field.js';
import {course,passage,footwork} from './footwork.js?v=spit1';
import {steps} from './steps.js?v=spit1';
import {pace} from './trails.js?v=spit1';
import {floor} from './riverbed.js?v=coast2';

const {sin,cos}=Math;
const pulse=(u,a,b,c,d)=>smooth(u,a,b)-smooth(u,c,d);
const samples=[8.69,10.04];
export const scentEnd=34;

// An excursion from the nest for visitors on foot. The road is otherwise
// kept clear, even while the next family is loading in the background.
export function investigate(mom){
 const h=mom.skin.scale.y,plant=footwork(mom.skin);
 const {root,skin,gaze,tail,tip}=mom;
 const out=steps([[0,-1.86,-1.36,-1.54,.89],[7.84,-9.55,-.59,-1.442]],h,.398);
 // Take one backward pace so the tail has room to clear the trunk.
 const back=passage(course(u=>({x:-9.55+1.63*u,z:-.59-.08*u,yaw:-1.442+.074*u}),h),.38*h);
 const home=steps([
   [14.9,-7.92,-.67,-1.368],
   [19.94,-7.92,-.67,1.81],
   [25.18,-1.86,-1.36,1.64,1.58],
   [32.62,-1.86,-1.36,-1.54]
 ],h,.41);
 const toes=['L','R'].map(k=>skin.getObjectByName('Hind'+k+'Toes'));
 const v=V();
 function ground(x,z){
   const {position:o,scale,rotation}=root.parent,c=cos(rotation.y),s=sin(rotation.y);
   return (floor(o.x+(x*c+z*s)*scale.y,o.z+(z*c-x*s)*scale.y)-o.y)/scale.y;
 }
 let last=-1,beat=-1,route;
 const effects=[];
 return (t,u,sound)=>{
   const at=u<12.17?out(root,u):u<14.9?back(root,pace((u-12.17)/2.73)):home(root,u);
   root.position.y=.003+ground(root.position.x,root.position.z);
   at.ground=ground;
   const sample=pulse(u,5.6,8.35,11.02,12.9);
   const lift=pulse(u,8.69,9.18,9.24,9.71)+.82*pulse(u,10.04,10.61,10.76,11.28);
   const listen=pulse(u,10.65,11.8,12.39,14.49);
   const check=pulse(u,14.18,15.53,15.87,17.83);
   const settle=pulse(u,22.75,25.02,25.73,27.93);
   const yaw=mix(.126*sin(t*.72),.236-.056*lift,sample)+.42*check+.29*listen-.34*settle;
   const pitch=mix(.14+.097*sin(t*.89),.33-.08*lift,sample)-.18*listen+.39*settle;
   mom.pose(t,yaw,pitch,.094*lift-.126*listen+.084*settle,at.phase,at.motion);
   tail.rotation.y-=.17*pulse(u,14.46,16.25,18.39,20.33);
   tip.rotation.y-=.26*pulse(u,15.06,17.01,18.79,21.2);
   mom.forearms(t,at.phase,at.motion,.23*lift+.33*listen);
   plant(root,at);
   root.getWorldPosition(sound.body);gaze[2].getWorldPosition(sound.head);
   const step=Math.floor((at.phase+.045)*2);
   effects.length=0;
   if(u>last&&u-last<.35){
     if(route===at&&step>beat&&at.motion>.23)
       effects.push({sound:'step',pos:toes[step%2].getWorldPosition(V()),mass:6,rate:.83+.05*sin(u)});
     for(const [j,start] of samples.entries())if(u>=start&&last<start){
       v.copy(sound.head).lerp(sound.body,-.21);
       effects.push({sound:'sniff',pos:v.clone(),rate:j?.88:1.06});
     }
   }
   route=at;last=u;beat=step;
   return effects;
 };
}
