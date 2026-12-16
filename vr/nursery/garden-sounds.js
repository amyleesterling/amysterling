// A fall of water, tiny bubbles bursting and frogs calling across the
// pond. An imagined habitat, without borrowing recorded modern species.
const {PI,sin,exp,random,floor}=Math;

const drops=[[2.6,-33.1,1.4],[1.16,-32.7,3.9]];
export function gardenEvents(){
 let previous,time=0;
 const voices=[];
 return (clock,dist)=>{
   voices.length=0;
   // Use distance for footsteps and elapsed time for disturbances in the
   // pond. Ignore skipped chapters. A pause should leave the air alive.
   if(clock>time&&clock-time<.17){
     const crossed=(t,period,offset)=>floor((t+offset)/period)>floor((time+offset)/period);
     if(dist>20){
       for(const [x,z,offset] of drops){
         if(crossed(clock,5.85,offset))voices.push({pond:'drop',x,z});
       }
       if(crossed(clock,15.4,8.61))voices.push({pond:'peeper',x:-2.48,z:-30.14});
       if(crossed(clock,15.4,6.42))voices.push({pond:'peeper',x:6.3,z:-32.61});
     }
     const step=floor(dist/.69);
     if(step>floor(previous/.69)&&dist-previous<.24){
       voices.push({pond:dist>25.88?'board':'leaf',side:step%2?1:-1,z:-dist});
     }
   }
   previous=dist;time=clock;
   return voices;
 };
}

export function soundGarden(ctx,source,position,{pond,x,z,side}){
 const foot=pond==='board'||pond==='leaf';
 const out=foot?source(position.x+side*.21,.09,z,1.16,'equalpower'):source(x,.04,z,3.3);
 const start=ctx.currentTime+.009;
 // A damped resonator for a plank or tiny trapped pocket of air.
 function ping(when,hz,drift,d,level){
   const osc=ctx.createOscillator(),gain=ctx.createGain();
   const a=start+when;
   osc.frequency.setValueAtTime(hz,a);
   osc.frequency.exponentialRampToValueAtTime(hz*drift,a+d);
   gain.gain.setValueAtTime(.00001,a);
   gain.gain.exponentialRampToValueAtTime(level,a+.004);
   gain.gain.exponentialRampToValueAtTime(.00001,a+d);
   osc.connect(gain).connect(out);osc.start(a);osc.stop(a+d+.005);
   return osc;
 }
 if(pond==='drop'){
   const f=582+random()*172;
   ping(0,f,2.37,.082,.062);
   ping(.024,1.49*f,3.26,.061,.027);
   ping(.086,2.12*f,1.42,.075,.016).onended=()=>out.disconnect();
 }else if(foot){
   const board=pond==='board',r=.92+random()*.16;
   if(board){
     ping(0,117*r,.77,.17,.024);ping(.01,264*r,.97,.09,.006);
   }
   // Two impacts, heel then forefoot, each with its own short tail.
   const b=ctx.createBuffer(1,floor(ctx.sampleRate*.28),ctx.sampleRate);
   const a=b.getChannelData(0);
   for(let j=0;j<a.length;j++){
     const u=j/ctx.sampleRate,t=u*r;
     const env=t<.071?exp(-47*t):.48*exp(-26*(t-.071));
     a[j]=(2*random()-1)*env*(board?.102:.061)*(1+.28*sin(171*t));
   }
   const buffer=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
   filter.type='bandpass';filter.frequency.value=board?686*r:2230*r;
   filter.Q.value=.65;buffer.buffer=b;
   buffer.connect(filter).connect(out);buffer.start(start);
   buffer.onended=()=>out.disconnect();
 }else{
   const hz=x>0?395:609,period=x>0?.38:.22;
   for(let n=0;n<3;n++){
     const m=ctx.createOscillator(),vol=ctx.createGain();
     const amp=new Float32Array(97),freq=amp.slice(),at=start+n*period;
     for(let i=0;i<=96;i++){
       const t=i/96;
       amp[i]=.045*sin(t*PI)**.69*(.76+.24*sin(2*PI*t*(3+n)));
       freq[i]=hz*(.89+.21*sin(PI*(t*.77+.2))+.012*sin(t*49)-.043*n);
     }
     m.type='triangle';
     m.frequency.setValueCurveAtTime(freq,at,period*.72);
     vol.gain.setValueCurveAtTime(amp,at,period*.72);
     m.connect(vol).connect(out);m.start(at);m.stop(at+period*.74);
     if(n===2)m.onended=()=>out.disconnect();
   }
 }
}
