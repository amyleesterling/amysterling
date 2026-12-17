import {audioFile} from './asset-retry.js?v=duet23';
import {recording} from './dialogue.js?v=rose62';

// Captions work without audio. An opt-in reader shares the main sound
// switch and context, and never requests a recording before a user gesture.
export function narrator(ctx,out){
  const meter=ctx.createAnalyser(),level=ctx.createGain();
  meter.fftSize=256;level.gain.value=1.26;
  meter.connect(level).connect(out);
  const samples=new Uint8Array(meter.fftSize);
  let source,request,current,lastClip,decoded;
  async function say(text){
    const key=recording(text);
    if(current===key)return;
    request?.abort();current=key;
    if(source){source.stop();source.disconnect();source=null}
    if(!key){request=null;return}
    const ticket=new AbortController();request=ticket;
    try{
      if(key!==lastClip){
        const response=await audioFile('assets/voice/'+key+'.mp3?v='+(key==='welcome'?'rose62':key==='shore-sails'?'tide55':key==='court'?'peacock15':key==='sky-mill'?'post51':['lagoon-mantas','pico-stars','lantern-squirrel'].includes(key)?'ripple52':'pearl7'),{signal:ticket.signal});
        if(!response.ok)throw Error('Audio unavailable');
        const next=await ctx.decodeAudioData(await response.arrayBuffer());
        if(ticket.signal.aborted)return;
        decoded=next;lastClip=key;
      }
      const clip=ctx.createBufferSource();
      clip.buffer=decoded;source=clip;clip.connect(meter);
      clip.onended=()=>{clip.disconnect();if(source===clip)source=null};
      clip.start();
    }catch(e){
      if(!ticket.signal.aborted){current=undefined;console.warn('Could not read this caption aloud.',e)}
    }finally{
      if(request===ticket)request=null;
    }
  }
  // Keep the small jaw morph inside its existing range.
  function jaw(){
    if(!source)return 0;
    meter.getByteTimeDomainData(samples);
    let energy=0;
    for(const value of samples)energy+=(value-128)**2;
    return Math.min(1,Math.sqrt(energy/samples.length)*.048);
  }
  return {say,jaw,get busy(){return !!request||!!source},get speaking(){return !!source}};
}
