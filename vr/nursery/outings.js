// Each side trip owns its landscape and clock. The visitor retains their
// return stop and their chosen sound, map and field guide settings.
export const outings={
 garden:{name:'Cretaceous Garden',button:'Garden',home:5,area:'garden',
   open:()=>import('./garden.js?v=horizon1')},
 submarine:{name:'Submarine',button:'Submarine',home:18,area:'submarine',
   open:()=>import('./submarine.js?v=horizon1')},
 finale:{name:'Giants’ Meadow',button:'Finale',home:17,area:'meadow',
   open:()=>import('./finale.js?v=sprig1')}
};
export const enabled=Object.fromEntries(Object.keys(outings).map(k=>[k,true]));
export const isOuting=k=>Object.hasOwn(outings,k);

export async function excursion(key,load,chapter,progress){
 const info=outings[key];
 const stage=await (await info.open()).create({load,chapter,progress});
 const {cues,chapters,duration}=stage;
 const start=Math.max(0,chapters.indexOf(chapter));
 let elapsed=cues[start],index=start,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,ended=false,frame;
 let jump=true,idle=0;
 function seek(n){
   index=n<0?0:n>=cues.length?0:n;
   elapsed=cues[index];jump=true;idle=0;
   paused=false;ended=false;
 }
 return {
   key,...info,scene:stage.scene,dispose:stage.dispose,
   get data(){return frame},
   get paused(){return paused},
   get over(){return ended},
   get index(){return index},
   get last(){return index===cues.length-1},
   get chapter(){return chapters[index]},
   get chapterCount(){return cues.length},
   yaw:0,pitch:0,gutter:0,
   next(){seek(index+1)},
   restart(chapter){seek(chapters.indexOf(chapter))},
   pause(){if(!ended)paused=!paused},
   update(dt,opts){
     // Do not skip a beat for texture/shader compilation on the first draw.
     const delta=jump||paused||ended?0:Math.min(.12,dt);
     elapsed=Math.min(duration,elapsed+delta);
     const old=index,wasOver=ended;
     while(index+1<cues.length&&elapsed>=cues[index+1])index++;
     ended=elapsed>=duration;
     if(ended&&!paused&&!opts.reduced)idle+=Math.min(.12,dt);
     frame=stage.tick(elapsed,delta,opts,idle);
     const changed=jump||old!==index||ended!==wasOver;
     jump=false;
     return changed;
   }
 };
}
