// The little research sub. Low propeller harmonics and water past the
// hull. The soft depth sounder belongs to the vessel, not the animals.
export function submerged(ctx,master,bed,habitat=master){
 const hull=ctx.createGain();
 hull.gain.value=0;hull.connect(master);
 const sea=ctx.createGain();sea.gain.value=0;sea.connect(habitat);
 const sides=[-1,1].map(dir=>{
   const p=ctx.createStereoPanner();
   p.pan.value=dir*.66;p.connect(sea);
   bed(p,121+26*dir,.79,.34,.094+.023*dir);
   bed(p,552+59*dir,2.6,.095,.26+.06*dir);
   return p;
 });
 for(const f of [48,95.7,144.3]){
   const motor=ctx.createOscillator(),amp=ctx.createGain();
   motor.frequency.value=f;amp.gain.value=.032*48/f;
   motor.connect(amp).connect(hull);motor.start();
 }
 function bead(out,t,f,seconds,vol,ratio){
   const tone=ctx.createOscillator(),amp=ctx.createGain();
   tone.frequency.setValueAtTime(f,t);
   tone.frequency.exponentialRampToValueAtTime(f*ratio,t+seconds*.45);
   amp.gain.setValueAtTime(.00001,t);
   amp.gain.exponentialRampToValueAtTime(vol,t+Math.min(seconds*.06,.024));
   amp.gain.exponentialRampToValueAtTime(.00001,t+seconds);
   tone.connect(amp).connect(out);tone.start(t);tone.stop(t+seconds+.02);
 }
 let aboard=false,deep=false,next=0;
 return (active,y)=>{
   const t=ctx.currentTime;
   if(active!==aboard){
     aboard=active;deep=false;next=t+.33;
     hull.gain.setTargetAtTime(active?1:0,t,.18);
     sea.gain.setTargetAtTime(active?1:0,t,.18);
   }
   if(!active)return;
   if(y>-8)deep=false;
   if(!deep&&y<-11){
     deep=true;
     for(let i=0;i<4;i++)bead(hull,t+i*.29,778,1.6,.061/(1+i*i),.994);
   }
   if(t<next)return;
   const side=sides[Math.random()<.5?0:1];
   for(let k=0;k<9;k++){
     const f=250+Math.random()*680+k*21;
     bead(side,t+.052*k+Math.random()*.065,f,.07+.08*Math.random(),.008+.016*Math.random(),1.45);
   }
   next=t+1.9+Math.random()*3.8;
 };
}
