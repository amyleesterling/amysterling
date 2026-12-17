// Every track is hosted beside the experience. On a direct link to a
// realm, no music from the journey (or any other realm) is downloaded.
import {scorePlayer} from '../score-player.js?v=music1';

const piece=(name,gain=.61,fadeIn=.64)=>({name,url:'assets/music/'+name+'.mp3',gain,fadeIn});
const wonder=piece('rainbow-wonder',1.054,.104);
const garden=[piece('unicorn-meadow'),piece('gentle-uplift',.58),piece('welcome-to-the-realm',.596)];
const fjord=[piece('glassy-haze',.56),piece('aurora-over-winter',.57)];
const stars=[piece('celestial-stillness',.574),piece('weightless-drift',.577)];
const isles=[stars[1],stars[0]];
const lagoon=[piece('deep-currents',.572),stars[1]];
const tracks={frost:fjord,grotto:stars,sky:isles,lagoon};
const departure=['welcome','entrance','coach','board','seated'];

export function kingdomMusic(ctx,out){
  const stream=scorePlayer(ctx,out,garden,{gap:4.36});
  let phase,launched=false,allowed=true,live=false,featured=false,hush=0;
  function audible(){stream.allow(allowed&&live&&!featured)}
  let session,first;
  // An optional soundcheck can audition WAVs in just this tab. Use fresh
  // song objects and leave the public rotation and flight cue untouched.
  function listenLocal(urls,name){
    session=null;first=name;
    if(urls?.size){
      session=new Map();
      const copies=new Map();
      for(const list of [garden,fjord,stars,isles,lagoon]){
        session.set(list,list.map(song=>{
          const url=urls.get(song.name);
          if(!url)return song;
          if(!copies.has(song))copies.set(song,{...song,url});
          return copies.get(song);
        }));
      }
    }
    if(stream.track!==wonder)stream.stop();
  }
  function enter(publicList){
    if(!allowed||!live||featured)return;
    const list=session?.get(publicList)||publicList;
    if(first){
      const index=list.findIndex(song=>song.name===first);
      if(index>=0){first=null;stream.tune(list,{index});return}
    }
    stream.rotation(list);
    if(!stream.track)stream.play();
  }
  return {
    listenLocal,
    get active(){return stream.playing},
    get track(){return stream.track},
    get onFlight(){return launched&&stream.track===wonder},
    allow(value){allowed=value;audible()},
    resume(){stream.resume()},
    listen(place,speaking,solo){
      if(place!=='journey'){
        phase=null;launched=false;live=true;audible();
        enter(tracks[place]||garden);
      }
      const hushNow=ctx.currentTime<hush;
      // The same reader and live instruments work on the headset.
      stream.mix(solo||hushNow ? .12 : speaking ? .254 : stream.track===wonder&&phase!=='flight' ? .65 : 1);
    },
    hush(sec=1.44){hush=ctx.currentTime+sec},
    solo(playing){featured=playing;audible()},
    journey(key,cart){
      live=!!cart&&key!=='butterfly';
      if(!key){live=false;audible();return}
      if(phase!==key&&departure.includes(key)){
        launched=false;
        stream.stop();stream.rotation(session?.get(garden)||garden);
      }
      phase=key;audible();
      if(!live||!allowed||departure.includes(key))return;
      if(key==='flight'){
        // The carriage begins on the road. Cue the harp precisely when
        // the first hoof leaves the ground. Pausing never resets the cue.
        if(!launched&&cart.air>0){
          launched=true;stream.intro(wonder);
        }
        return;
      }
      enter(garden);
    }
  };
}
