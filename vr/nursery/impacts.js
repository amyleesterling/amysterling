// Short, spatial sound effects for the fallen snag and dome greeting.
// Render each once at startup so the impact frame needs only one source.
export function impacts(ctx){
 const sr=ctx.sampleRate;
 function make(length,parts){
   const buffer=ctx.createBuffer(1,Math.ceil(sr*length),sr);
   const out=buffer.getChannelData(0);
   for(const [start,duration,level,freq,noise,rate] of parts){
     let low=0,old=0;
     const at=Math.round(start*sr),frames=Math.min(out.length-at,Math.floor(sr*duration));
     const b=1-Math.exp(-2*Math.PI*rate/sr);
     for(let i=0;i<frames;i++){
       const u=i/frames,env=Math.min(1,i/(sr*.0025))*Math.exp(-6.3*u);
       const carrier=Math.sin(2*Math.PI*freq*i/sr*(1-.26*u));
       low+=b*(Math.random()*2-1-low);old+=(low-old)*b*.25;
       out[i+at]+=level*env*((1-noise)*carrier+noise*(low-old)*2.8);
     }
   }
   return buffer;
 }
 const sounds={
   // Initial thump, then fibres tearing at slightly different times.
   crack:make(.91,[
     [0,.39,.31,101,.34,870],[.003,.15,.33,348,.72,4200],
     [.043,.34,.19,217,.78,2430],[.113,.27,.16,181,.87,2720],
     [.19,.37,.14,135,.8,1520],[.32,.56,.09,141,.89,670]
   ]),
   fall:make(1.01,[
     [0,.78,.31,63,.26,260],[.03,.41,.24,112,.74,880],
     [.099,.7,.11,132,.89,3700],[.222,.37,.088,178,.69,950],
     [.34,.61,.058,113,.8,2100]
   ]),
   knock:make(.52,[
     [0,.25,.27,164,.41,1760],[.005,.34,.25,92,.17,765],
     [.054,.22,.071,222,.67,1800],[.135,.38,.047,78,.13,380]
   ])
 };
 return (kind,pan)=>{
   const source=ctx.createBufferSource();
   source.buffer=sounds[kind];source.connect(pan);
   source.onended=()=>{source.disconnect();pan.disconnect()};
   source.start();
 };
}
