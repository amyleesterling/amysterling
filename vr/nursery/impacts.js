// Short, spatial sound effects for the tree, lagoon and dome greeting.
// Reuse each buffer. Water buffers are made lazily and shared by all the ponds.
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
 // A bill comes through the surface, then a thinning stream falls
 // back into the pool. Plan the secondary plips after the initial pour.
 function pour(){
   const buffer=ctx.createBuffer(1,Math.ceil(sr*2.04),sr);
   const out=buffer.getChannelData(0);
   let high=0,mid=0,low=0;
   for(let j=0;j<out.length;j++){
     const t=j/sr,noise=Math.random()*2-1;
     high+=.46*(noise-high);mid+=.11*(high-mid);low+=.029*(mid-low);
     const roll=(1-Math.exp(-t*38))*Math.exp(-t*3.35);
     const fall=t<.18?0:Math.min(1,(t-.18)*6)*Math.exp(-(t-.29)*1.84);
     out[j]=(.79*(mid-low)+.14*(high-mid))*roll+.22*(high-mid)*fall*(.8+.2*Math.sin(t*36));
   }
   for(let i=0;i<300;i++){
     const t=.091+1.88*Math.random()**2.5;
     const at=Math.floor(t*sr),hz=330*6**Math.random()*(1+.5*t);
     for(let j=0;j<.03*sr;j++){
       const u=j/sr;
       out[at+j]+=.029*Math.sin(Math.PI*2*hz*u*(1+4*u))*Math.exp(-u*152-t*1.26);
     }
   }
   return buffer;
 }
 // Air pushed by a downstroke, then the finer hiss of passing primaries.
 // The gliding bird is nearest the listener partway through the pass.
 function feathers(sweep){
   const buffer=make(sweep?.72:.44,sweep?[]:[
     [0,.26,.112,109,.44,630],[.034,.24,.091,185,.88,1620],
     [.138,.173,.048,212,.92,3790],[.189,.194,.032,328,.93,3110]
   ]);
   const out=buffer.getChannelData(0);
   let high=0,mid=0,low=0;
   for(let j=0;j<out.length;j++){
     const u=j/out.length,t=j/sr;
     const curl=Math.sin(Math.PI*u);
     const crest=sweep?curl**2.7:curl*(1-u)**2*3.1;
     high+=(Math.random()*2-1-high)*(1-Math.exp(-6.28*(3600-1900*u)/sr));
     mid+=(high-mid)*(1-Math.exp(-6.28*(397+426*crest)/sr));
     low+=(mid-low)*(1-Math.exp(-6.28*152/sr));
     const ripple=.78+.16*Math.sin(151*t+3*Math.cos(19*t))+.06*Math.cos(313*t);
     out[j]+=crest*((mid-low)*(sweep?.47:.58)+(high-mid)*ripple*(sweep?.094:.158));
   }
   return buffer;
 }
 function sniff(){
   const buffer=ctx.createBuffer(1,Math.ceil(sr*.56),sr),a=buffer.getChannelData(0);
   let low=0,mid=0,high=0;
   for(let j=0;j<a.length;j++){
     const t=j/a.length,x=Math.random()*2-1;
     const pass=f=>1-Math.exp(-2*Math.PI*f/sr);
     low+=pass(125)*(x-low);mid+=pass(540+260*t)*(x-mid);
     high+=pass(1180+1700*t)*(x-high);
     const envelope=Math.sin(Math.PI*t)**1.42*(1-.45*t)*(.95+.05*Math.sin(51*t));
     a[j]=envelope*(.48*(mid-low)+.14*(high-mid));
   }
   return buffer;
 }
 const sounds={
   // Both feet find the perch, then a last shiver of feathers.
   perch:make(.38,[
     [0,.23,.103,176,.46,840],[.009,.108,.084,709,.78,4210],
     [.037,.14,.073,274,.59,1340],[.051,.086,.065,617,.86,3620],
     [.093,.23,.043,322,.98,2180],[.183,.188,.031,235,.94,2950]
   ]),
   // A dry fan opening in quick succession, from the inner ribs out.
   unfurl:make(.54,[
     [0,.15,.058,126,.89,1010],[.038,.2,.081,157,.9,2070],
     [.082,.23,.092,227,.94,3840],[.142,.22,.068,304,.88,3410],
     [.234,.26,.041,311,.96,1350]
   ]),
   // Two brittle snaps and the lighter pieces falling onto the nest.
   shell:make(.34,[
     [0,.063,.21,928,.84,7400],[.024,.088,.15,537,.75,5100],
     [.077,.11,.091,1184,.86,6800],[.158,.17,.062,481,.93,3050]
   ]),
   // Two foot pads settle into loose soil a fraction of a beat apart.
   step:make(.32,[
     [0,.25,.159,78,.21,330],[.004,.143,.16,118,.81,980],
     [.017,.18,.074,173,.91,1690],[.039,.128,.038,318,.96,2487]
   ]),
   rustle:make(.18,[
     [0,.13,.029,156,.51,920],[.011,.084,.049,244,.97,3080],
     [.037,.073,.019,292,.99,1340]
   ]),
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
   if(kind==='sniff'&&!sounds.sniff)sounds.sniff=sniff();
   if((kind==='wing'||kind==='glide')&&!sounds[kind])sounds[kind]=feathers(kind==='glide');
   if((kind==='patter'||kind==='wade')&&!sounds[kind])sounds[kind]=water(kind==='patter');
   if(kind==='spill'&&!sounds[kind])sounds[kind]=pour();
   const source=ctx.createBufferSource();
   source.buffer=sounds[kind];source.playbackRate.value=rate;source.connect(pan);
   source.onended=()=>{source.disconnect();pan.disconnect()};
   source.start();
 };
}
