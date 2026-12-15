// Imagined forest voices. Each note has an onset, a pitch contour and a
// pulse rate. The higher notes answer the lower whistles across the bank.
const phrases=[
 [[0,.42,560,840,720,13],[.43,.18,770,1200,920,8],[.69,.57,930,1010,410,19]],
 [[0,.15,1250,2140,1780,6],[.17,.26,1650,2380,1160,16],[.51,.37,1080,1770,690,28]],
 [[0,.47,300,420,270,22],[.61,.31,410,570,375,29],[.94,.71,335,390,225,17]],
 [[0,.13,2060,2420,1500,9],[.21,.14,1820,2390,1500,7],[.39,.13,1500,2200,1680,12],
  [.54,.12,1770,2140,1340,6],[.67,.1,1720,2060,1550,13],[.78,.21,1790,2020,1150,18]],
 [[0,.31,1010,1280,550,28],[.34,.17,730,1210,790,13],[.78,.54,850,1350,870,12]]
];
const {sin,PI,random}=Math;
export function canopyCalls(ctx,source){
 const timbres=[[0,1,.33,.1,.045],[0,1,.11,.06],[0,.82,.58,.34,.18,.08],[0,1,.07],[0,.95,.28,.15,.03]]
   .map(h=>ctx.createPeriodicWave(new Float32Array(h.length),Float32Array.from(h)));
 function phrase(pos,side,id,delay,level){
   const out=source(pos.x+side*(5+7*random()),pos.y+3+random()*6,pos.z+random()*14-7,6);
   const filter=ctx.createBiquadFilter();
   filter.type='lowpass';filter.frequency.value=4300+random()*1500;
   filter.connect(out);
   const tempo=.86+random()*.34,register=.86+random()*.25;
   const notes=phrases[id];
   for(const [k,[offset,len,hz,peak,end,rate]] of notes.entries()){
     const tone=ctx.createOscillator(),gain=ctx.createGain();
     tone.setPeriodicWave(timbres[id]);
     const start=ctx.currentTime+delay+offset*tempo+.017,d=len*tempo;
     const bend=.26+.26*random(),offsetHz=register*(.965+.068*random());
     const n=86,f=new Float32Array(n),a=new Float32Array(n);
     for(let j=0;j<n;j++){
       const u=j/(n-1);
       const w=u<bend?u/bend:(1-u)/(1-bend);
       const base=u<bend?hz:end;
       const vibrato=2*PI*rate*d*(.76*u+.21*u*u);
       f[j]=offsetHz*(base+(peak-base)*w*(2-w))*(1+.03*sin(vibrato)+.005*random());
       const env=Math.min(1,u*12)*Math.pow(1-u,.58);
       const pulse=(id===2?.32:.17)*sin(vibrato+.5);
       a[j]=env*level*(1+pulse)*(.93+.07*sin(u*9+k));
     }
     gain.gain.setValueCurveAtTime(a,start,d);
     tone.frequency.setValueCurveAtTime(f,start,d);
     tone.connect(gain).connect(filter);tone.start(start);tone.stop(start+d+.007);
     if(k===notes.length-1)tone.onended=()=>out.disconnect();
   }
 }
 let next=0,last=-1,side=-1;
 return pos=>{
   if(ctx.currentTime<next)return;
   const i=last<0?0:(last+1+Math.floor(random()*(phrases.length-1)))%phrases.length;
   last=i;side*=-1;
   const level=[.051,.036,.064,.028,.041][i];
   phrase(pos,side,i,.21,level);
   if(i===0||random()<.58)phrase(pos,-side,(i+1)%5,1.43+random()*.6,level*.56);
   next=ctx.currentTime+4.8+random()*4.5;
 };
}
