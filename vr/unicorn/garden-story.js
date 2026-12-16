// A walk is eleven independent journeys with a real pause for play at
// every landmark. The map, the address bar and XR refer to the same stops.
import {Vector3,MathUtils} from 'three';
import {strolls,strollAt} from './garden-walk.js?v=vista25';
import {sites} from './estate-plan.js?v=vista25';
import {lines} from './dialogue.js?v=lullaby22';
import {storyCue} from './walk-lines.js?v=lullaby22';

const last=strolls.length-1;
const {smoothstep:ease}=MathUtils;
export function gardenStory(start,stationary){
  const index=strolls.findIndex(v=>sites[v.site].id===start);
  let stage=start==='bedtime'?'ready':index>=0?'stop':stationary?'welcome':'walking';
  let i=stage==='ready'?last:Math.max(0,index);
  let time=stage==='stop'?strolls[i].seconds:0,rest=0;
  const onWay=()=>stage==='walking';
  const final=()=>stage==='stop'&&i===last;
  const nursery=()=>stage==='ready'||stage==='sleep';
  const site=()=>nursery()?10:onWay()?-1:stage==='welcome'?0:strolls[i].site;
  function arrive(){
    stage='stop';time=strolls[i].seconds;rest=0;
  }
  let departing=0;
  function advance(instant,watching=0){
    departing=watching;
    if(stage!=='welcome')i++;
    time=rest=0;stage='walking';
    if(instant)arrive();
  }
  function update(dt){
    if(!onWay()){rest+=dt;return false}
    time+=dt;
    if(time<strolls[i].seconds)return false;
    arrive();return true;
  }
  function pose(aspect,still=false,moment){
    if(!nursery()){
      const p=strollAt(i,time,aspect),leg=strolls[i];
      // At the lookout Maribel turns to watch alongside the visitor.
      // If they walk on early, finish the turn during the ordinary
      // departure instead of snapping her back to the greeting mark.
      let watch=0;
      if(moment?.duet){
        const t=moment.age;
        watch=ease(t,.14,4.42)*(1-ease(t,34.6,39.35));
      }else if(onWay()&&leg.from===9){
        watch=departing*(1-ease(time,0,leg.turnTime));
      }
      p.watch=watch;p.heading-=1.54*watch;
      return p;
    }
    // Hold the family together on the downbeat. Move in as the chicks
    // settle, then reveal both parents closing their eyes. All three
    // shots share one continuous pose, light and music clock.
    const age=stage==='sleep'&&!still?rest:0;
    const u=Math.min(1,age/8.8),v=Math.max(0,Math.min(1,(age-8.8)/7.6));
    const pos=new Vector3(103.04+.066*u,.636-.043*u,-170.23-.124*u);
    const aim=new Vector3(103.16,.434-.049*u,-173);
    let angle=38,span=.381;
    if(age>=8.8&&age<16.4){
      pos.set(103.011+.013*v,.176-.006*v,-171.902-.038*v);
      aim.set(103.15,.109,-172.595);
      angle=36;span=.305;
    }else if(age>=16.4){
      const w=Math.min(1,(age-16.4)/9.6);
      pos.set(103.15,.457+.108*w,-170.873+.36*w);
      aim.set(103.166,.356+.039*w,-173);
      angle=39;
    }
    const fov=Math.max(angle,Math.min(101,360/Math.PI*Math.atan(span/aspect)));
    return {pos,aim,fov};
  }
  function page(paused,moment){
    const where=site(),leg=strolls[i];
    const id=sites[where]?.id;
    const step='Maribel’s walk · '+(i+1)+' of '+strolls.length;
    let chapter=step,title=sites[leg.site].title,primary='',extra='',skip='End walk',text='';
    const playing=stage==='sleep'&&rest<26;
    let marker=sites[leg.from].id;
    if(nursery()){
      title='Peacock Glade';chapter='The garden’s lullaby';
      text=stage==='ready'?lines['walk-finish']:rest<5.1?lines['walk-hush']:rest>=26?lines['walk-sleep']:'';
      primary=stage==='ready'?'Play lullaby':playing?'':'Play again';
      extra='To the fountain';skip='Garden map';marker='bedtime';
    }else if(stage==='welcome'){
      chapter='Maribel’s walk';title='Wishing Fountain';
      text=lines['walk-cherries-0'];primary='First stop';extra='Make a wish';
      marker='';
    }else if(onWay()){
      text=storyCue(sites[leg.site].id,time,leg.seconds);
      extra='End walk';primary='Skip to stop';skip='Garden map';
      if(!i)marker='';
    }else if(final()){
      text=lines['walk-finish'];primary='Play lullaby';extra='Make a wish';marker='fountain';
    }else{
      const answered=moment?.site===where&&moment.answered;
      text=lines[(answered?'answer-':'visit-')+id];
      primary=sites[where].action;extra='Walk on';marker=id;
    }
    return {phase:'garden',chapter,title,text,stroll:true,site:where,free:false,primary,
      extra,skip,pause:onWay()||playing,paused,marker};
  }
  return {
    update,pose,page,advance,arrive,
    sleep(){stage='sleep';rest=0},
    get bedtime(){return nursery()},
    get playing(){return stage==='sleep'},
    get moving(){return onWay()},
    get welcome(){return stage==='welcome'},
    get finished(){return final()},
    get site(){return site()},
    get leg(){return onWay()?strolls[i]:null},
    get resting(){return rest},
    get progress(){return nursery()?Math.min(1,rest/26):time/strolls[i].seconds}
  };
}
