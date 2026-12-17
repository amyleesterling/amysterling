// The sound of the guide comes from the visitor's earpiece. Animals retain
// their independent 3D positions. Only play after settling, never in transit.
const extra=['patago','argentino','dread','elasmo','mosa'];
export function recording(id){
 const n=Number.isInteger(id)?id:extra.includes(id)?19+extra.indexOf(id):-1;
 return n>=0&&n<24?'assets/names/'+String(n).padStart(2,'0')+'.mp3?v=g1':null;
}
export function narrator(ctx,output){
 const bank=new Map();
 let current=null,heard=null,voice,revision=0,wait=0,available=false,loading=false;
 function load(key){
   if(!bank.has(key))bank.set(key,fetch(key).then(r=>{
     if(!r.ok)throw Error('Missing name '+r.status);
     return r.arrayBuffer();
   }).then(data=>ctx.decodeAudioData(data)).catch(()=>{bank.delete(key);return null}));
   return bank.get(key);
 }
 function quiet(){
   revision++;loading=false;
   if(!voice)return;
   const {gain,node}=voice;voice=null;
   gain.gain.setTargetAtTime(0,ctx.currentTime,.012);node.stop(ctx.currentTime+.07);
 }
 async function say(id){
   const key=recording(id);
   if(!key||!available)return false;
   quiet();current=key;heard=key;loading=true;
   const ticket=revision;
   const data=await load(key);
   if(ticket!==revision)return false;
   loading=false;
   if(!data||ctx.state!=='running'||!available)return false;
   const node=ctx.createBufferSource(),gain=ctx.createGain();
   gain.gain.value=.96;node.buffer=data;
   voice={node,gain};node.connect(gain).connect(output);
   node.onended=()=>{node.disconnect();gain.disconnect();if(voice?.node===node)voice=null};
   node.start(ctx.currentTime+.045);return true;
 }
 return {
   say,quiet,
   get speaking(){return !!voice||loading},
   enable(value){available=!!value;if(!available)quiet()},
   visit(id,playing){
     const key=recording(id);
     if(!playing||!key){
       if(current){current=null;quiet()}
       if(playing)heard=null;
       return;
     }
     if(current!==key){quiet();current=key;wait=ctx.currentTime+.76}
     if(heard!==key&&available&&ctx.state==='running'&&ctx.currentTime>=wait)say(id);
   }
 };
}
