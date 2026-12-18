import {smooth,V} from '../cretaceous/field.js';
import {voiceJaw} from './vocal-jaws.js?v=coast2';

// All entries report their current pose time, not a one-frame trigger.
// Someone turning on sound halfway through a bellow hears the right part.
export const familyDuration={amber:2.32,greet:1.49,croon:1.49,cobalt:4.2,cinnamon:.64,pepper:.56,honey:.6};
export const duration={
 ...familyDuration,cobaltQuiet:1.68,patago:4.46,delta:3.35,dread:4.46,giantCalf:1.63,crestAdult:2.91,crestCalf:1.43,wings:2.45,sky:1.28,
 flock:.79,trill:.62,frill:1.37,rumble:1.11,stego:1.87,pip:.58,squeak:.43,coo:.82
};
export function cue(list,head,clip,t,rate=1,gain=1,key=head){
 const age=t*rate;
 if(!(age>=0&&age<duration[clip]))return 0;
 if(head.isBone&&head.name==='Skull'){
   const f=age/duration[clip];
   voiceJaw(head,(smooth(f,0,.215)-smooth(f,.69,1))*(.86+.096*Math.sin(14*f)));
 }
 const pos=head.isObject3D?head.getWorldPosition(V()):head;
 list.push({clip,age,pos,rate,gain,key,dryOnly:clip==='cobaltQuiet'||clip==='giantCalf'||clip==='crestCalf'||clip==='crestAdult'});
 return age/duration[clip];
}

function opening(list,bone,clip,t,rate,amount=1,gain=1){
 const u=cue(list,bone,clip,t,rate,gain);
 const [reach,hold]=clip==='greet'?[.347,.52]:clip==='amber'?[.31,.56]:[.34,.57];
 return amount*(smooth(u,0,reach)-smooth(u,hold,1));
}

const nest=[
 [.57,1,1],[1.74,2,.97],[3.1,1,1.13],[5.87,2,1.06],[7.01,1,.91],
 [10.05,2,1.17],[12.82,1,1.05],[14,2,.91],[16.36,2,1.02],
 [18.5,1,1.1],[22.18,2,.96],[23.59,1,1.02],[25.44,2,1.05],
 [29.83,1,.93],[32.72,2,.93],[34.16,1,.97],[38.77,2,1.19],[40.12,1,1.05]
];
const beach=[
 [.14,2,1.09],[3.35,1,1],[4.52,2,.89],[6.4,2,1],[8.02,1,1.14],
 [11.34,1,.95],[13.73,2,1],[16.29,1,1.2],[18.1,2,.93],[21.4,2,1.08],
 [23.29,1,1.14],[26.43,1,1],[27.83,2,1.02],[30.43,1,.97],[32,2,.93],
 [38.36,2,1.04],[41.24,1,1.02],[44.2,1,.92],[46.41,2,.89],
 [48.58,1,1.08],[51.64,2,1.12],[55,1,1.04],[57.4,2,.87],[58.67,1,.96]
];
const stroll=[
 [.37,1,1.06],[1.45,2,1.03],[4.3,1,.91],[7.02,2,.93],[9.46,1,1.1],
 [11.03,2,1.12],[14.04,2,.97],[16.85,1,1.05],[18.63,2,1.08]
];

export function rexChorus(mom,red,dark,little,dad,speak){
 const list=[],heads=[mom,red,dark,little,dad].map(a=>a.gaze[2]);
 const young=['','cinnamon','pepper','honey'];
 let heard=-Infinity;
 function reply(j,time,rate=1){
   const u=cue(list,heads[j],young[j],time,rate);
   if(u){
     // Contact peeps have a short upward flick, followed by a second
     // chin movement at the higher answering note.
     const height=Math.sin(Math.PI*u)*(.67+.33*Math.sin(13*u));
     voiceJaw(heads[j],Math.sqrt(Math.max(0,height)));
     heads[j].rotation.x-=.118*height;
     heads[j].rotation.z+=(j%2?1:-1)*.067*height;
   }
 }
 function tick(t,age,shore,walking,crack,rocks=false,scent=-1,feeding=false){
   list.length=0;
   for(let k=1;k<=3;k++)voiceJaw(heads[k]);
   // Contact calls lift the chin. Leave the little jaws free to grip the
   // bones and avoid opening the mouth twice on top of the chew cycle.
   if(feeding){speak(0);return}
   const since=t-heard,u=age%60,view=walking?age%20.5:shore?u:age%42;
   let jaw=0;
   if(rocks){
     // Amber checks over her shoulder before each stretch. Keep the leap
     // itself quiet. The little voices answer after the landing scuffs.
     jaw=opening(list,heads[0],'croon',age-1.24,1.05,.48,.85);
     jaw+=opening(list,heads[0],'greet',age-14.61,1.09,.61,.79);
     jaw+=opening(list,heads[0],'croon',age-30.12,.96,.5,.79);
     for(const [time,index,rate] of [[4.08,1,1.11],[7.71,2,.98],[10.95,1,.94],[16.86,2,1.05],
       [20.11,1,1.08],[23.66,2,1.11],[27.03,1,.99],[30.01,2,1.04],[32.19,1,1.08]])
       if(age>=time&&age<time+.75)reply(index,age-time,rate);
     if(age>40){
       const hush=(age-40)%19;
       reply(1,hush,1.08);reply(2,hush-2.03,.98);
     }
     speak(jaw);return;
   }
   if(!shore){
     jaw=opening(list,heads[0],'greet',age-3.8,1,.72);
     if(scent>=0)jaw+=opening(list,heads[0],'croon',scent-23.95,1.12,.39,.71);
     else if(age>9)jaw+=opening(list,heads[0],'croon',(age-9)%18-2.09,1,.51,.83);
   }else if(!walking){
     jaw=opening(list,heads[0],'amber',u-.92,1);
     jaw+=opening(list,heads[0],'croon',u-9.3,1.49/1.9,.52,.81);
     if(dad.root.visible){
       cue(list,heads[4],'cobaltQuiet',u-19.6,.87,1.28);
       cue(list,heads[4],'cobalt',u-33.92);
       // Cobalt folds his neck down to Pepper after the show call. Leave
       // the gap after the roar and the next baby's reply unobstructed.
       cue(list,heads[4],'cobaltQuiet',u-39.18,1,.97);
     }
   }
   const trio=!shore&&little.root.visible;
   if(since<(trio?4.86:3.86)){
     reply(1,since-.16,1.08);
     reply(2,since-1.26,.98);
     if(trio)reply(3,since-2.34,1.06);
     if(!jaw&&!walking&&(scent<0||scent>14)&&(!shore||u<15||u>43))
       jaw=opening(list,heads[0],'croon',since-(trio?3.42:2.43),1.09,.47,.75);
   }else{
     const notes=walking?stroll:shore?beach:nest;
     for(const [at,k,rate] of notes){
       if(view>=at&&view<at+.79)reply(k,view-at,rate);
     }
     if(trio){
       // Honey's second push through the shell has its own cheep. Use
       // actual playback lengths for the silence between siblings, even
       // if a visitor reopens Hatch partway through the nest cycle.
       for(const dt of [crack-2.10,crack-4.23,crack>=8.24?(crack-8.24)%14:-1]){
         if(dt<0||dt>=duration.honey/1.06)continue;
         const onset=(view-dt+42)%42;
         const overlaps=nest.some(([at,k,rate])=>{
           const gap=(onset-at+63)%42-21;
           return gap<duration[young[k]]/rate+.5&&gap>-(duration.honey/1.06+.5);
         });
         if(!overlaps)reply(3,dt,1.06);
       }
     }
   }
   speak(Math.min(1,jaw));
 }
 return {voices:list,tick,chirp(t){heard=t},reset(){heard=-Infinity;list.length=0}};
}
