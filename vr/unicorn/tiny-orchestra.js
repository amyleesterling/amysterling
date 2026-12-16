// Original struck, plucked and skin sounds for the Music Lawn.
// Generate once per key. Let overlapping notes finish naturally.
const scale=[0,2,4,5,7,9,11,12];
const {PI,sin,cos,exp}=Math;
export const frequency=index=>261.625565*2**(scale[index]/12);

function partial(data,rate,hz,strength,tau,phase=0){
 const c=2*cos(2*PI*hz/rate),decay=exp(-1/(rate*tau));
 let newer=sin(phase),older=sin(phase-2*PI*hz/rate);
 const end=Math.min(data.length,Math.ceil(8*tau*rate));
 for(let i=0;i<end;i++){
   data[i]+=newer*strength;
   const next=c*newer-older;
   older=newer;newer=next;strength*=decay;
 }
}

export function voice(kind,index,rate=32000){
 const string=kind==='harp',drum=kind==='drums';
 const data=new Float32Array(Math.ceil(rate*(string?3.73:drum?.918:2.879)));
 const f=frequency(index);
 let seed=131103+index*761;
 const noise=()=>((seed=seed*16807%2147483647)/1073741824)-1;
 if(string){
   // The position of a pluck colours its spectrum. Slightly stretch
   // partials towards the top of the register as in a real wire string.
   for(let i=1;i<=16;i++){
     const volume=sin(PI*.247*i)/i**1.48;
     partial(data,rate,i*f*(1+.000065*i*i),volume,.66/(1+.19*i));
   }
   partial(data,rate,.997*f,.169,.49,.3);
   partial(data,rate,2.008*f,.094,.71);
   partial(data,rate,1.497*f,.044,.598,1.13);
 }else if(kind==='hum'){
   // A sung "oo" with a breath, a short scoop and gentle vibrato.
   // The two formants stay put as the singer changes notes.
   let phase=0;
   const peak=(h,c,w)=>exp(-(((h-c)/w)**2));
   const a=.43*peak(f*2,637,409),b=.271*peak(f*3,1121,411);
   for(let i=0;i<data.length;i++){
     const t=i/rate;
     phase+=2*PI*f/rate*(1-.046*exp(-t*32)+.0051*sin(t*31.2)*Math.min(1,t*6));
     const env=Math.min(1,t/.052)*exp(-3.67*t)*Math.max(0,Math.min(1,(.664-t)*5.11));
     data[i]=env*(.87*sin(phase)+a*sin(2*phase+.42)+b*sin(3*phase)+.072*sin(4*phase)+noise()*.012);
   }
 }else if(drum){
   const skin=f*.382;
   let phase=0,air=0;
   for(let i=0;i<data.length;i++){
     const t=i/rate;phase+=2*PI*skin*(1+.65*exp(-55*t))/rate;
     air=.63*air+.37*noise();
     data[i]=.94*sin(phase)*exp(-12*t)+.38*air*exp(-33*t);
   }
   for(const [ratio,volume,tail] of [[1.59,.38,.083],[2.14,.224,.07],[2.3,.18,.09],[2.65,.105,.058],[3.16,.085,.053]]){
     partial(data,rate,skin*ratio,volume,tail);
   }
 }else{
   const bell=f*2;
   for(const [ratio,volume,tail] of [[1,1,.478],[1.003,.28,.356],[2.009,.28,.287],[3.99,.16,.143],[5.624,.128,.105],[8.697,.083,.071]]){
     partial(data,rate,bell*ratio,volume,tail);
   }
 }
 let peak=.0001;
 for(let i=0;i<data.length;i++){
   const t=i/rate;
   if(kind!=='hum'&&t<.09)data[i]+=(drum?.12:.061)*noise()*exp(-107*t);
   data[i]*=Math.min(1,t*(string?209:631),(data.length-i)/(.05*rate));
   peak=Math.max(peak,Math.abs(data[i]));
 }
 for(let i=0;i<data.length;i++)data[i]/=peak;
 return data;
}

export function orchestra(ctx,out){
 const cache=new Map(),voices=new Set();
 const volume=ctx.createGain();volume.connect(out);
 return {
   note(kind,index,accent=1,transpose=0){
     const key=kind+index;
     if(!cache.has(key)){
       const samples=voice(kind,index);
       const audio=ctx.createBuffer(1,samples.length,32000);
       audio.copyToChannel(samples,0);
       cache.set(key,audio);
     }
     const t=ctx.currentTime;
     if(voices.size>=14){
       const first=voices.values().next().value;
       first.gain.gain.setTargetAtTime(0,t,.013);
       first.tone.stop(t+.08);voices.delete(first);
     }
     const tone=ctx.createBufferSource(),gain=ctx.createGain();
     tone.buffer=cache.get(key);
     tone.playbackRate.value=2**(transpose/12);
     gain.gain.value=accent*(kind==='drums'?.51:kind==='harp'?.35:.224);
     const pan=ctx.createStereoPanner?.()||ctx.createGain();
     if(pan.pan)pan.pan.value=.119*(index-3.5);
     tone.connect(gain).connect(pan).connect(volume);
     const current={tone,gain};
     voices.add(current);
     tone.onended=()=>{tone.disconnect();gain.disconnect();pan.disconnect();voices.delete(current)};
     tone.start();
   },
   stop(){
     const now=ctx.currentTime;
     for(const {gain,tone} of voices){
       gain.gain.setTargetAtTime(0,now,.019);tone.stop(now+.105);
     }
     voices.clear();
   }
 };
}
