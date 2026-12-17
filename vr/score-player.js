// One streaming element per game. No playlist of decoded stereo PCM in
// headset memory. The optional opening piece is never in the rotation.
// The game controls time, room volume, interruptions and permission to play.
export function scorePlayer(ctx,output,tracks,{gap=2.4,changed=()=>{}}={}){
  let player,volume,current=null,position=-1,running=false,blocked=false;
  let intensity=1,revision=0,wake=null,readyAt=0,remaining=0,pending=false;
  const failed=new Set();
  function level(ratio,time=.32){
    if(volume)volume.gain.setTargetAtTime((current?.gain||0)*ratio,ctx.currentTime,time);
  }
  function init(){
    if(player)return true;
    if(typeof Audio==='undefined'||!ctx.createMediaElementSource)return false;
    try{
      const a=new Audio();
      a.preload='auto';a.playsInline=true;
      volume=ctx.createGain();volume.gain.value=0;
      ctx.createMediaElementSource(a).connect(volume).connect(output);
      player=a;
      a.addEventListener('playing',()=>{
        if(running&&current&&!pending)level(intensity,current.fadeIn??.57);
        else a.pause();
      });
      // Fade the end of the recording gently back into the environment.
      a.addEventListener('timeupdate',()=>{
        if(!a.paused&&a.duration>6&&a.duration-a.currentTime<1.46)level(0,.36);
      });
      a.addEventListener('ended',()=>{if(a.ended&&!pending)advance(false)});
      a.addEventListener('error',()=>{if(a.error&&!pending&&current)advance(true)});
      return true;
    }catch{return false}
  }
  function start(){
    if(!current||pending||blocked||!running||!player.paused)return;
    const ticket=revision;
    player.play()?.catch(error=>{
      if(ticket!==revision||!running||pending||error.name==='AbortError')return;
      if(error.name==='NotAllowedError')blocked=true;
      else advance(true);
    });
  }
  function clearPause(){
    if(wake!==null){clearTimeout(wake);wake=null}
  }
  function select(track,time=0){
    revision++;clearPause();pending=false;blocked=false;remaining=0;
    if(!init())return;
    player.pause();volume.gain.cancelScheduledValues(ctx.currentTime);
    volume.gain.setValueAtTime(0,ctx.currentTime);
    current=track;
    if(!track){player.removeAttribute('src');player.load();changed(null);return}
    player.src=track.url;player.load();
    if(time>0)player.currentTime=time;
    changed(track);start();
  }
  function schedule(){
    readyAt=performance.now()+remaining;
    wake=setTimeout(()=>{
      wake=null;
      if(!pending||!running)return;
      for(let i=0;i<tracks.length;i++){
        position=(position+1)%tracks.length;
        const next=tracks[position];
        if(!failed.has(next.url)){select(next);return}
      }
      select(null);
    },remaining);
  }
  function advance(error,delay){
    if(!current||pending)return;
    // Skip a failed file for the rest of the visit. Never retry an entire
    // missing collection in a loop or interfere with the animal sounds.
    if(error)failed.add(current.url);
    revision++;pending=true;level(0,.027);
    remaining=delay??(error?160:gap*1000);
    if(running)schedule();
  }
  return {
    get track(){return current},
    get playing(){return !!player&&!player.paused&&!pending},
    // A cutscene may provide an explicit clock. Realign only on a chapter
    // change or a substantial stall, never on ordinary frame jitter.
    follow(time){
      if(!Number.isFinite(time)||!current||!running||pending||!player||player.seeking)return;
      if(player.readyState<1||Math.abs(player.currentTime-time)<.46)return;
      if(time>=0&&time<player.duration-.05)player.currentTime=time;
    },
    // A temporary excursion can borrow the same media element. If we
    // leave in the quiet gap, come back at the beginning of the next song.
    get bookmark(){
      if(!current)return null;
      return pending?{index:position+1,time:0}:{index:position,time:player.currentTime};
    },
    tune(list,at){
      tracks=list;
      for(let i=0;i<list.length;i++){
        position=((at?.index??0)+i)%list.length;
        const track=list[position];
        if(track&&!failed.has(track.url)){select(track,i?0:at?.time);return}
      }
      position=-1;select(null);
    },
    play(){
      if(!current&&tracks.length){
        position=tracks.findIndex(track=>!failed.has(track.url));
        if(position!==-1)select(tracks[position]);
      }
      start();
    },
    rotation(list){
      if(list===tracks)return;
      tracks=list;position=-1;
      // Keep one player. Fade the old scene first, so even rapid map
      // changes cannot leave multiple pieces on top of each other.
      if(!current||pending)return;
      if(current===list[0]){position=0;return}
      if(player.paused){select(null);return}
      advance(false,780);
      level(0,.156);
    },
    intro(track){
      if(track===current||failed.has(track.url))return;
      position=-1;select(track);
    },
    stop(){
      if(current){position=-1;select(null)}
    },
    resume(){
      if(blocked){blocked=false;start()}
    },
    allow(on){
      on=!!on;
      if(on===running)return;
      running=on;
      if(!on){
        revision++;
        if(wake!==null){clearPause();remaining=Math.max(0,readyAt-performance.now())}
        player?.pause();level(0,.04);
      }else if(pending)schedule();
      else {blocked=false;start()}
    },
    mix(value){
      if(Math.abs(intensity-value)<.005)return;
      const falling=value<intensity;
      intensity=value;
      if(running&&current&&!pending&&(!player.duration||player.duration-player.currentTime>1.5))
        level(value,falling?.083:.49);
    }
  };
}
