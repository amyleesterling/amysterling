import {smooth,V} from '../cretaceous/field.js';

// All entries report their current pose time, not a one-frame trigger.
// Someone turning on sound halfway through a bellow hears the right part.
export const familyDuration={amber:2.32,greet:1.73,croon:1.49,cobalt:4.2,cinnamon:.64,pepper:.56,honey:.6};
export const duration={
 ...familyDuration,patago:3.26,delta:2.86,dread:2.53,wings:2.45,sky:1.28,
 flock:.79,trill:.62,frill:1.37,rumble:1.11,stego:1.87,pip:.58,squeak:.43,coo:.82
};
export function cue(list,head,clip,t,rate=1,gain=1,key=head){
 const age=t*rate;
 if(!(age>=0&&age<duration[clip]))return 0;
 const pos=head.isObject3D?head.getWorldPosition(V()):head;
 list.push({clip,age,pos,rate,gain,key});
 return age/duration[clip];
}

function opening(list,bone,clip,t,rate,amount=1,gain=1){
 const u=cue(list,bone,clip,t,rate,gain);
 const [reach,hold]=clip==='greet'?[.347,.52]:clip==='amber'?[.31,.56]:[.34,.57];
 return amount*(smooth(u,0,reach)-smooth(u,hold,1));
}

const nest=[
 [.57,1,1],[1.6,2,.97],[3.1,1,1.13],[5.87,2,1.06],[7.01,1,.91],
 [9.91,2,1.17],[12.82,1,1.05],[13.58,2,.91],[16.36,2,1.02],
 [18.5,1,1.1],[22.18,2,.96],[23.59,1,1.02],[25.44,2,1.05],
 [29.83,1,.93],[32.72,2,.93],[34.16,1,.97],[38.77,2,1.19],[40.12,1,1.05]
];
const beach=[
 [.14,2,1.09],[3.35,1,1],[4.2,2,.89],[6.4,2,1],[8.02,1,1.14],
 [11.34,1,.95],[13.73,2,1],[16.29,1,1.2],[18.1,2,.93],[21.4,2,1.08],
 [23.29,1,1.14],[26.43,1,1],[27.83,2,1.02],[30.43,1,.97],[32,2,.93],
 [37.34,1,1.18],[38.52,2,.93],[40.5,2,.97],[44.2,1,.92],[46.41,2,.89],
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
     heads[j].rotation.x-=.118*height;
     heads[j].rotation.z+=(j%2?1:-1)*.067*height;
   }
 }
 function tick(t,age,shore,walking,crack){
   list.length=0;
   const since=t-heard,u=age%60,view=walking?age%20.5:shore?u:age%42;
   let jaw=0;
   if(!shore){
     jaw=opening(list,heads[0],'greet',age-3.8,1,.72);
     if(age>9)jaw+=opening(list,heads[0],'croon',(age-9)%18-2.09,1,.51,.83);
   }else if(!walking){
     jaw=opening(list,heads[0],'amber',u-.92,1);
     jaw+=opening(list,heads[0],'croon',u-9.3,1.49/1.9,.52,.81);
     if(dad.root.visible)cue(list,heads[4],'cobalt',u-33.92);
   }
   if(since<3.08){
     reply(1,since-.16,1.08);
     reply(2,since-.79,.98);
     if(!shore&&little.root.visible)reply(3,since-1.36,1.11);
     if(!jaw&&!walking&&(!shore||u<15||u>43))
       jaw=opening(list,heads[0],'croon',since-1.67,1.09,.47,.75);
   }else{
     for(const [at,k,rate] of walking?stroll:shore?beach:nest){
       if(view>=at&&view<at+.79)reply(k,view-at,rate);
     }
     if(!shore&&little.root.visible){
       reply(3,crack-2.1,1.1);
       reply(3,crack-4.23);
       if(crack>7)reply(3,(crack-7)%14-1.51,1.06);
     }
   }
   speak(Math.min(1,jaw));
 }
 return {voices:list,tick,chirp(t){heard=t},reset(){heard=-Infinity;list.length=0}};
}
