// Short envelopes are scheduled on simulation cues, so pausing can't skip the hatch.
export function soundscape(){
  let ctx,master,noise,water,breeze,on=false,paused=false,night=0;
  let nextBird=4,lastStep=0,previous=0;
  function bed(filter,frequency,volume,pan){
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner();
    s.buffer=noise;s.loop=true;f.type=filter;f.frequency.value=frequency;g.gain.value=volume;p.pan.value=pan;
    s.connect(f).connect(g).connect(p).connect(master);s.start(0,Math.random()*3);return g.gain
  }
  function init(){
    ctx=new AudioContext();
    master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
    noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    water=bed('bandpass',1450,.074,-.52);breeze=bed('lowpass',470,.14,.36);
    bed('bandpass',4400,.017,.83)
  }
  function note(type,a,b,amp,dur,pan=0,delay=0,attack=.022){
    if(!on||paused)return;
    const t=ctx.currentTime+delay,g=ctx.createGain(),p=ctx.createStereoPanner();
    p.pan.value=pan;g.connect(p).connect(master);
    const isNoise=type==='rustle',s=isNoise?ctx.createBufferSource():ctx.createOscillator();
    let f=s;
    if(isNoise){s.buffer=noise;f=ctx.createBiquadFilter();f.type='bandpass';s.connect(f)}
    else s.type=type;
    f.connect(g);
    f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+attack);
    g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.start(t);s.stop(t+dur+.01)
  }
  function peep(pan,tone=1){
    note('triangle',790*tone,1240*tone,.105,.27,pan);
    note('sine',1150*tone,614*tone,.082,.28,pan,.11);
    note('sine',1450*tone,2130*tone,.039,.18,pan,.33)
  }
  function low(){
    for(const [i,h] of [1,1.46,2.13,3.03].entries()){
      note('triangle',h*80,h*36,.16/(1+i*.64),2.4,-.21,i*.061,.22)
    }
    note('rustle',445,109,.28,2.3,-.2,.05,.21)
  }
  function sync(){
    if(!ctx)return;
    if(on&&!document.hidden&&!paused)ctx.resume().catch(()=>{});
    master.gain.setTargetAtTime(on&&!document.hidden&&!paused?.66:0,ctx.currentTime,.09);
    if(document.hidden)ctx.suspend().catch(()=>{})
  }
  document.addEventListener('visibilitychange',sync);
  return {
    toggle(){
      if(!ctx)init();on=!on;sync();
      if(on)peep(.43,.84);return on
    },
    pause(value){paused=value;sync()},
    cue(name){
      if(name==='display')low();
      if(name==='call'){note('sine',1250,1520,.09,.46,0);note('sine',1520,1030,.08,.33,0,.22)}
      if(name==='flutter')note('rustle',3000,740,.16,.4,.5)
    },
    update(s,dark,gait){
      const t=s.time,at=when=>previous<when&&t>=when;previous=t;
      if(!on||paused)return;
      night=dark;
      water.value=.072+.019*Math.sin(t*1.8);breeze.value=.12+.057*Math.sin(t*.48);
      if(t>nextBird){
        nextBird=t+2.2+Math.random()*5;
        const side=Math.sin(t);
        if(night>.5){
          for(let j=0;j<5;j++)note('sine',3880,4090,.026,.082,side,j*.103)
        }else{
          note('sine',1940,2860,.044,.39,side);note('sine',2390,1560,.031,.42,side,.22)
        }
      }
      if(gait.step!==lastStep){
        lastStep=gait.step;
        const side=Math.tanh(gait.body.x/6),gain=Math.min(1,7/(3-gait.body.z));
        note('sine',gait.pace==='run'?116:92,33,.33*gain,.52,side);
        note('rustle',563,154,.19*gain,.39,side)
      }
      for(const delay of [.32,.67,1.21,1.59,1.78,1.86,2.64]){
        if(at(s.crack+delay)){
          note('rustle',2720,640,delay>1.5?.35:.15,.21,-.12,0,.004);
          note('triangle',600,215,.046,.11,-.15,0,.005)
        }
      }
      if(at(s.crack+2.83))peep(0,1.29);
      if(at(s.call+1.36))peep(-.47);
      if(at(s.call+2.05))peep(.52,1.18)
    }
  }
}
