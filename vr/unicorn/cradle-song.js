// Four bars of 3/4. Each world has a tune. The two moons echo it,
// the rings add a low bell and the flower crown plays a harp figure.
const tune=[
  [0,7,12,9,7,-2,0], [7,9,12,16,14,7,12], [12,7,4,9,7,2,0]
];
const starts=[0,1.5,2,3,4.5,5.5,6.5];
export function cradleSong(ctx,source,at,kind,hat){
 const output=source(at),gain=ctx.createGain(),now=ctx.currentTime+.009;
 const root=[293.665,349.228,391.995][kind],beat=.437;
 output.refDistance=5;
 gain.connect(output);gain.gain.value=1;
 const playing=new Set();
 function strike(step,tone,level,tail,silk=false){
   const time=now+step*beat,freq=root*2**(tone/12);
   // The struck bars have a quick, inharmonic overtone. The plucked
   // string has a brighter second harmonic and a softer attack.
   for(const [factor,amount,length] of silk?[[1,1,1],[2.002,.39,.7]]:[[1,1,1],[3.047,.158,.36],[4.277,.051,.17]]){
     const note=ctx.createOscillator(),amp=ctx.createGain();
     note.frequency.value=freq*factor;
     const hold=tail*length;
     amp.gain.setValueAtTime(.00001,time);
     amp.gain.exponentialRampToValueAtTime(level*amount,time+(silk?.032:.012));
     amp.gain.exponentialRampToValueAtTime(.00001,time+hold);
     note.connect(amp).connect(gain);
     note.onended=()=>{
       note.disconnect();amp.disconnect();playing.delete(note);
       if(!playing.size){gain.disconnect();output.disconnect()}
     };
     playing.add(note);note.start(time);note.stop(time+hold+.01);
   }
 }
 for(const [j,n] of tune[kind].entries()){
   const step=starts[j];
   strike(step,n,j===6?.151:.136,1.98);
   if(hat===0&&(j===0||j===3||j===6))strike(step+.73,n+7,.068,1.713,true);
 }
 for(const bar of [0,3,6,9]){
   const bass=bar===3?-17:-12;
   strike(bar,bass,.085,1.27,true);
   if(hat===1)strike(bar+.68,bass+12,.072,1.03);
   if(hat===2&&bar<9){
     strike(bar+.75,bass+7,.059,1.16,true);
     strike(bar+1.25,bass+12,.057,1.39,true);
     strike(bar+1.75,bass+16,.045,1.14,true);
   }
 }
 return {
   get active(){return playing.size!==0},
   stop(){
     const t=ctx.currentTime;
     gain.gain.setTargetAtTime(0,t,.018);
     for(const note of playing)note.stop(t+.098);
   }
 };
}
