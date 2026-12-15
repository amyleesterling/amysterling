// Short, spatial sound effects for the tree, lagoon and dome greeting.
// Reuse each buffer. Only the lagoon requires the water sounds.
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
 // Weight on wet gravel, a sheet of displaced water, then short bubbles
 // as the droplets fall back. Smaller feet throw less, finer spray.
 function water(young){
   const duration=young?.35:.81;
   const buffer=young?make(duration,[[0,.18,.041,214,.81,900]]):
     make(duration,[[0,.56,.174,74,.35,315],[.016,.27,.084,138,.73,650]]);
   const out=buffer.getChannelData(0);
   let wash=0,low=0,spray=0;
   const a=1-Math.exp(-2*Math.PI*(young?4700:2450)/sr);
   const b=1-Math.exp(-2*Math.PI*(young?750:260)/sr);
   for(let i=0;i<out.length;i++){
     const t=i/out.length;
     wash+=a*(2*Math.random()-1-wash);
     spray+=a*(wash-spray);low+=b*(spray-low);
     const roll=Math.min(1,t*21)*(1-t)**3*(.67+.33*Math.cos(25*t-2.8));
     out[i]+=(spray-low)*roll*(young?.128:.408);
   }
   for(let i=0;i<(young?48:153);i++){
     const t=.036+.84*Math.random()**2;
     const start=Math.floor(t*out.length);
     const hz=(young?1010:475)*Math.pow(5,Math.random());
     const frames=Math.min(out.length-start,Math.floor(sr*(16/hz+.006)));
     const level=(young?.013:.034)*(1-t)*Math.random();
     for(let j=0;j<frames;j++){
       const u=j/frames;
       const phase=2*Math.PI*hz*j/sr*(1+.143*u);
       out[start+j]+=level*Math.sin(phase)*Math.exp(-5.8*u);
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
 return (kind,pan,rate=1)=>{
   if((kind==='patter'||kind==='wade')&&!sounds[kind])sounds[kind]=water(kind==='patter');
   const source=ctx.createBufferSource();
   source.buffer=sounds[kind];source.playbackRate.value=rate;source.connect(pan);
   source.onended=()=>{source.disconnect();pan.disconnect()};
   source.start();
 };
}
