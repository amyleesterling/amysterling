// The waterline falls between the Jeep and the first, already submerged shot.
// Crossfade in Web Audio time so a slow draw or an XR transition cannot stretch it.
const crossing=1.2;
function fade(node,value,now,seconds=crossing){
 const gain=node.gain,from=gain.value;
 gain.cancelScheduledValues(now);
 gain.setValueAtTime(from,now);
 gain.linearRampToValueAtTime(value,now+seconds);
}
export function submerged(ctx,{habitat,vehicle},land,bank){
 const hull=ctx.createGain(),sea=ctx.createGain();
 hull.gain.value=sea.gain.value=0;
 hull.connect(vehicle);sea.connect(habitat);
 // Quiet propeller harmonics and one soft depth reading belong to Vehicles.
 for(const f of [48,95.7,144.3]){
   const motor=ctx.createOscillator(),amp=ctx.createGain();
   motor.frequency.value=f;amp.gain.value=.009*48/f;
   motor.connect(amp).connect(hull);motor.start();
 }
 function sounder(t){
   const tone=ctx.createOscillator(),amp=ctx.createGain();
   tone.frequency.setValueAtTime(778,t);
   tone.frequency.exponentialRampToValueAtTime(773,t+.72);
   amp.gain.setValueAtTime(.00001,t);
   amp.gain.exponentialRampToValueAtTime(.014,t+.024);
   amp.gain.exponentialRampToValueAtTime(.00001,t+1.6);
   tone.connect(amp).connect(hull);
   tone.onended=()=>{tone.disconnect();amp.disconnect()};
   tone.start(t);tone.stop(t+1.62);
 }
 let aboard=false,moving=false,loop=null,release=0,shallow=false;
 return (active,y,paused)=>{
   const t=ctx.currentTime;
   if(active!==aboard){
     aboard=active;shallow=false;
     fade(land,active?0:1,t);
     if(loop)fade(sea,active ? .77 : 0,t);
     if(!active)release=t+crossing;
   }
   const underway=active&&!paused;
   if(underway!==moving){
     moving=underway;
     fade(hull,moving?1:0,t,moving ? .45 : .12);
   }
   if(!active){
     // A quick return during the fade reuses the same uninterrupted source.
     if(loop&&t>=release){loop.stop();loop.disconnect();loop=null}
     return;
   }
   if(!loop){
     const buffer=bank.take('Submerged');
     if(buffer){
       loop=ctx.createBufferSource();
       loop.buffer=buffer;loop.loop=true;
       // Both channels share the exclusive end, including on 44.1 kHz devices.
       loop.loopStart=0;loop.loopEnd=buffer.duration;
       loop.connect(sea);loop.start();
       fade(sea,.77,t);
     }
   }
   // Look for a full descent. A chapter jump or a head tilt in a headset
   // must not trigger a burst of depth readings.
   if(!moving)shallow=false;
   else if(y>-8)shallow=true;
   else if(shallow&&y<-11){shallow=false;sounder(t)}
 };
}
