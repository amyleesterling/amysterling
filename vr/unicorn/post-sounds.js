// Short sounds on the existing positional bus. Sample each timbre once,
// then shift its pitch slightly for successive taps on the same object.
export function postSounds(ctx,source,air){
 const bank=new Map(),tau=Math.PI*2;
 const {exp,sin,cos}=Math;
 const paper=t=>exp(-1.72*t);
 const noise=air.getChannelData(0);
 function render(kind){
   const rate=ctx.sampleRate,length={sheet:.45,wax:.307,stamp:.39,flight:1.11,voice:.624}[kind];
   const buffer=ctx.createBuffer(1,Math.ceil(rate*length),rate),d=buffer.getChannelData(0);
   let middle=0,bass=0,prev=0,wings=0;
   for(let i=0;i<d.length;i++){
     const t=i/rate,sample=noise[i];
     middle+=(sample-middle)*(1-exp(-tau*4410/rate));
     bass+=(sample-bass)*(1-exp(-tau*482/rate));
     const breath=middle-bass;
     let v=0;
     if(kind==='sheet'){
       const a=sin(Math.PI*t/length);
       v=(breath+.36*(sample-middle))*a*a*(.17+.49*sin(23*t+.56*cos(92*t))**4)*paper(t);
     }else if(kind==='wax'||kind==='stamp'){
       // A low wooden knock and a lighter click as the brass die lifts.
       const pitch=kind==='stamp'?1.31:.914;
       for(const [start,f] of [[0,1],[.143,1.34]]){
         const x=t-start;
         if(x<0)continue;
         const u=x*pitch*f;
         v+=(start?.294:1)*(1-exp(-x*2620))*(
           (.42*sin(tau*201*u)+1.19*bass)*exp(-29*x)+
           (.168*sin(tau*544*u)+.81*breath)*exp(-68*x)+
           .076*sin(tau*1431*u)*exp(-41*x));
       }
     }else if(kind==='flight'){
       // The two pressure pulses in a wingbeat are unequal.
       const a=sin(Math.PI*t/length);
       wings+=tau*(44+9*a+3*sin(t*14))/rate;
       v=(.058*sin(2*wings)+.042*sin(3*wings)+.013*sin(5*wings)+
          .29*(middle*.28+.72*bass)*(.55+.44*cos(wings)+.43*sin(2*wings)))*a*a;
     }else{
       // Two chirrups and a falling answer.
       for(const [start,hz,duration]of [[0,2053,.078],[.108,2637,.091],[.281,1661,.247]]){
         const x=(t-start)/duration;
         if(x<0||x>=1)continue;
         prev+=tau*hz*(.87+.27*sin(Math.PI*x)+.057*sin(x*29)-.18*x)/rate;
         v=(.075*sin(prev)+.016*sin(2*prev)+.019*breath)*sin(Math.PI*x)**1.6;
       }
     }
     d[i]=v*Math.min(1,(d.length-i)/(rate*.012));
   }
   return buffer;
 }
 let step=0;
 return (kind,at)=>{
   if(!bank.has(kind))bank.set(kind,render(kind));
   const p=source(at),s=ctx.createBufferSource();
   p.refDistance=4.78;
   s.buffer=bank.get(kind);s.playbackRate.value=1+.052*sin(++step*3.72);
   s.connect(p);s.start();
   s.onended=()=>{s.disconnect();p.disconnect()};
 };
}
