import {library as land,soundVersion} from './safari-library.js?v=take1';
import {nearby,marine} from './safari-cues.js?v=canyon1';
const library={...land,...marine};

// One cache per AudioContext. Fetch the first take of each nearby cue before
// the variations. No 3D scene, gesture or draw call has to await a download.
export function safariBank(ctx){
 const ready=new Map(),pending=new Set(),failed=new Map(),last=new Map();
 const queue=[];
 let scene='',loading=0,bytes=0,diving=false;
 const nameOf=(role,n)=>library[role].takes===1?role:role+'-'+n;
 function remember(key,buffer){
   ready.set(key,buffer);bytes+=buffer.length*buffer.numberOfChannels*4;
   // Loops are shared by all destinations. Evict cold one-shots first.
   for(const [name,b] of ready){
     if(bytes<=ctx.sampleRate*4*222)break;
     if(land[name]?.loop||diving&&marine[name]?.loop||name===key)continue;
     ready.delete(name);bytes-=b.length*b.numberOfChannels*4;
   }
 }
 async function decode(key,role,n){
   loading++;
   try{
     const path=marine[role]?'underwater/'+key+'.wav?v=dive1':'safari/'+key+'.wav?v='+soundVersion;
     const url=new URL('./assets/'+path,import.meta.url);
     const response=await fetch(url,{signal:AbortSignal.timeout?.(20000)});
     if(!response.ok)throw Error(response.status);
     const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
     const item=library[role];
     const length=item.durations?.[n-1]??item.seconds;
     if(Math.abs(buffer.duration-length)>.001||buffer.numberOfChannels!==(item.channels??(item.gain?2:1)))
       throw Error('Invalid zoo cue '+key);
     remember(key,buffer);
   }catch{
     // Keep the ride available on a poor connection. Retry on a later pass.
     failed.set(key,Date.now()+30000);
   }finally{pending.delete(key);loading--;pump()}
 }
 function pump(){while(loading<3&&queue.length)decode(...queue.shift())}
 function warm(role,n=1,urgent=false){
   if(!library[role])return;
   const key=nameOf(role,n);
   if(ready.has(key)||failed.get(key)>Date.now())return;
   if(pending.has(key)){
     if(!urgent)return;
     const i=queue.findIndex(job=>job[0]===key);
     if(i<=0)return;
     queue.splice(i,1);
   }
   pending.add(key);failed.delete(key);
   queue[urgent?'unshift':'push']([key,role,n]);pump();
 }
 function focus(index,trip,mode){
   const next=index+':'+trip+':'+mode;
   if(scene===next)return;
   scene=next;diving=trip==='submarine';
   for(const [key] of queue.splice(0))pending.delete(key);
   const roles=nearby(index,trip,mode);
   for(let n=1;n<=3;n++)for(const role of roles)if(n<=library[role].takes)warm(role,n);
 }
 function has(role){
   if(!library[role])return false;
   for(let n=1;n<=library[role].takes;n++)if(ready.has(nameOf(role,n)))return true;
   return false;
 }
 function available(role){
   if(!library[role])return false;
   for(let n=1;n<=library[role].takes;n++)if(!(failed.get(nameOf(role,n))>Date.now()))return true;
   return false;
 }
 function take(role){
   if(!library[role])return;
   const count=library[role].takes,prev=last.get(role)||0;
   // Never advance the rotation while waiting for a late download.
   for(let i=0;i<count;i++){
     const n=1+(prev+i)%count,key=nameOf(role,n),buffer=ready.get(key);
     if(!buffer){warm(role,n,true);continue}
     if(n===prev&&count>1&&i>0&&[1,2,3].some(k=>pending.has(nameOf(role,k))))return;
     last.set(role,n);ready.delete(key);ready.set(key,buffer);
     return buffer;
   }
 }
 return {focus,has,available,take,warm,get loading(){return pending.size>0}};
}
