// Each side trip owns its landscape and clock. The visitor retains their
// return stop and their chosen sound, map and field guide settings.
export const outings={
 garden:{name:'Cretaceous Garden',button:'Garden',home:5,area:'garden',
   open:()=>import('./garden.js?v=ginkgo1')},
 submarine:{name:'Submarine',button:'Submarine',home:18,area:'submarine',
   open:()=>import('./submarine.js?v=ginkgo1')},
 finale:{name:'Giants’ Meadow',button:'Finale',home:17,area:'meadow',
   open:()=>import('./finale.js?v=canyon1')}
};
export const enabled=Object.fromEntries(Object.keys(outings).map(k=>[k,true]));
export const isOuting=k=>Object.hasOwn(outings,k);

export async function excursion(key,load,chapter,progress){
 const info=outings[key];
 const stage=await (await info.open()).create({load,chapter,progress});
 const {cues,chapters,duration}=stage;
 const start=Math.max(0,chapters.indexOf(chapter));
 let elapsed=cues[start],index=start,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,ended=false,frame;
 let jump=true,idle=0,driver=null,display='';
 function choose(chapter){
   if(stage.vehicle&&(chapter==='drive'||chapter==='flight')){
     // A return from flight always parks in the clearing. Choose Cruise
     // or steer to leave. A flight respects the visitor's motion setting.
     driver=stage.vehicle(chapter,chapter==='flight'&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
     jump=true;ended=paused=false;
   }else seek(chapters.indexOf(chapter));
 }
 function seek(n){
   if(driver){stage.vehicle(null);driver=null}
   index=n<0?0:n>=cues.length?0:n;
   elapsed=cues[index];jump=true;idle=0;
   paused=false;ended=false;
 }
 if(chapter==='drive'||chapter==='flight')choose(chapter);
 return {
   key,...info,scene:stage.scene,dispose:stage.dispose,
   get data(){return frame},
   get paused(){return paused},
   get over(){return ended},
   get index(){return index},
   get last(){return index===cues.length-1},
   get chapter(){return driver?.mode??chapters[index]},
   get vehicle(){return driver},
   get chapterCount(){return cues.length},
   yaw:0,pitch:0,gutter:0,
   next(){if(driver)choose(driver.mode==='drive'?'flight':'drive');else seek(index+1)},
   restart(chapter){choose(chapter)},
   pause(){if(driver)driver.toggle();else if(!ended)paused=!paused},
   update(dt,opts){
     // Do not skip a beat for texture/shader compilation on the first draw.
     const delta=jump||paused||ended?0:Math.min(.12,dt);
     if(driver){
       frame=stage.roam(delta,opts);
       const summary=[frame.id,frame.title,driver.phase,driver.manual,driver.inside,driver.border,driver.focus?.name,driver.arrived].join('/');
       const changed=jump||summary!==display;
       display=summary;jump=false;
       return changed;
     }
     elapsed=Math.min(duration,elapsed+delta);
     const old=index,wasOver=ended;
     while(index+1<cues.length&&elapsed>=cues[index+1])index++;
     ended=elapsed>=duration;
     if(ended&&!paused&&!opts.reduced)idle+=Math.min(.12,dt);
     const priorFamily=frame?.family;
     frame=stage.tick(elapsed,delta,opts,idle);
     const changed=jump||old!==index||ended!==wasOver||priorFamily!==frame.family;
     jump=false;
     return changed;
   }
 };
}
