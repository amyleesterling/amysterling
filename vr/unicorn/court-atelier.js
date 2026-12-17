// Three ink stones below the orchard's real concertina fan. The same five
// marks can be made on the silk by contact or composed from the action row.
import * as T from 'three';
import {V,C,TAU,sin,cos,clamp,s} from './court-plan.js?v=rooted57';
import {Bed} from './hollow-botany.js?v=honey43';
import {picked} from './little-friends.js?v=honey43';
import {decorate} from './court-silk.js?v=rooted57';

export const brushes=[0,1,2].map(i=>V(6.644-(i-1)*1.614,3.666,55.644));
const lacquer=C(0x8d162b),ink=C(0x250e23),gold=C(0xffad29),gilt=C(0xffe493),
  steel=C(0x0d514c),blue=C(0x3a5b9d),sun=C(0xc5413d),jade=C(0x2abb76),petal=C(0xff9a9d);
const bases=['Peony sky','Moonlight','Celadon'],images=['Peony','White crane','Golden koi'];
const finales=['Petal show','Undo mark','New silk'];
const slots=[[506,153],[282,212],[748,209],[99,136],[922,140]];
const colors=[sun,blue,jade],bristle=[C(0xee1657),C(0xfdf4de),C(0xff7509)];
const prompts=['Pick the color of your silk. Each ink stone holds a different sky.',
  'Choose a picture. Stamp it again anywhere on the silk by touching it.',
  'Open all three fans for a shower of petals, or change the last mark.'];
const ring=(p,r,y)=>t=>V(p.x+r*cos(t*TAU),p.y+y,p.z+r*sin(t*TAU));

function inkstones(parent,low){
  const b=new Bed();
  for(const [i,at] of brushes.entries()){
    const hue=colors[i];
    const row=[[.449,-1.071,ink],[.481,-.811,lacquer],[.389,-.741,gold],[.277,-.698,hue],
      [.266,-.384,steel],[.437,-.249,hue],[.473,-.206,gold],[.513,-.113,lacquer],
      [.469,.031,lacquer],[.443,.043,gilt],[.364,-.017,hue],[.001,.043,hue]];
    const n=row.length-1;
    b.sheet(low?18:28,n,(u,v)=>{
      const [r,y,color]=row[Math.round(n*v)];
      return [ring(at,r,y)(u),color];
    },true);
    for(let j=0;j<12;j++){
      const q=ring(at,.496,-.102)(j/12);
      b.ellipse(q,V(.023,.033,.024),gilt,6,4);
      const a=TAU*j/12;
      b.leaf(ring(at,.267,-.699)(j/12),a,.106,.321,.067,steel,hue,0,5);
    }
    for(const [r,y] of [[.436,.039],[.384,-.25],[.381,-.741]]){
      b.tube(ring(at,r,y),.021,gold,gilt,6,24);
    }
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:.363,metalness:.133});
  b.build(parent,'Three ink stones',mat);
  return brushes.map((at,i)=>{
    const m=new Bed();
    const shaft=[[.004,0,ink],[.13,.11,bristle[i]],[.146,.22,bristle[i]],[.105,.284,gilt],
      [.113,.305,gold],[.113,.416,gilt],[.075,.442,ink],[.065,.813,lacquer],
      [.081,.837,gold],[.077,.896,gilt],[.021,.937,lacquer]];
    m.sheet(low?12:18,shaft.length-1,(u,v)=>{
      const [r,y,color]=shaft[Math.round(v*(shaft.length-1))];
      return [V(r*sin(TAU*u),y,r*cos(TAU*u)),color];
    },true);
    m.ellipse(V(0,.957,0),V(.091,.102,.081),colors[i],13,8);
    for(let j=0;j<7;j++)m.leaf(V(0,.862,0),TAU*j/7,.097,.111,.037,gold,gilt,0,4);
    const brush=m.build(parent,'Brush '+i,mat);
    brush.position.copy(at);return {brush,pick:V(),tip:V(),time:-201};
  });
}

export function studio(parent,{low},artist,perform){
  const group=new T.Group();parent.add(group);
  const rack=inkstones(group,low);
  const {leaf,held}=artist,map=leaf.material.map;
  const marks=[];
  let opened=false,flip=-50,start=0,silk=-1,ink=0;
  const showing=()=>silk<0?0:marks.length<5?1:2;
  function focus(active,t){
    if(active===opened)return;
    opened=active;flip=t;start=held.value;
  }
  function tick(t,eye){
    group.visible=brushes[1].distanceToSquared(eye)<(low?25:38)**2;
    if(!group.visible)return;
    held.value=start+((opened?1:0)-start)*s(t-flip,0,opened?.793:2.213);
    for(const [i,q] of rack.entries()){
      const active=silk>=0&&ink===i&&opened&&marks.length;
      const age=t-q.time,wave=s(age,0,.281)*(1-s(age,.41,.897));
      q.brush.position.y=brushes[i].y+wave*.356+(active?.131:.016)+.031*cos(t*2.317+i);
      q.brush.rotation.set(.107*sin(2.244*t+i),0,.463*(i-1)+.146+.731*wave);
      q.brush.localToWorld(q.pick.set(0,.323,0));
      q.brush.localToWorld(q.tip.set(0,.813,0));
    }
  }
  function event(i,text){
    return {at:artist.at.clone(),notes:[1,1.25,1.5],hz:[392,440,554.37][i],text};
  }
  function paint(){
    decorate(map.image,silk,marks);map.needsUpdate=true;
  }
  function stamp(i,u,v){
    const angle=.242*sin(2.17*marks.length+i*1.743);
    const size=.896+.151*cos(marks.length*1.731);
    marks.push({x:clamp(u,71,953),y:clamp(v,113,269),angle,type:i,size});
    ink=i;
    paint();
    return event(i,marks.length===5?'Five pictures! Your fan is ready to dance.':
      images[i]+' painted. '+(5-marks.length)+' more to add.');
  }
  function choose(i,t){
    if(!rack[i])return;
    focus(true,t);
    rack[i].time=t;
    if(silk<0){
      silk=i;marks.length=0;paint();
      return event(i,bases[i]+' silk. Pick a picture to paint.');
    }
    if(marks.length<5)return stamp(i,...slots[marks.length]);
    if(i===0)return {...perform('fans',t),text:'Let the petals fly!'};
    if(i===1){
      marks.pop();paint();
      return event(i,'One space left to paint.');
    }
    silk=-1;
    return event(i,'Which sky will you paint next?');
  }
  function touch(caster,t){
    if(!group.visible)return;
    let i=picked(caster.ray,rack.map(({pick},j)=>[pick.clone().lerp(brushes[j],.49),.591]));
    if(i<0)i=picked(caster.ray,rack.map(({tip})=>[tip,.311]));
    if(i>=0)return choose(i,t);
    // When the atelier is closed, taps still open the original blossom fan.
    if(!opened||caster.ray.origin.distanceToSquared(artist.at)>19**2)return;
    const hit=caster.intersectObject(leaf,false)[0];
    if(!hit)return;
    if(silk<0)return choose(Math.min(2,Math.floor(hit.uv.x*3)),t);
    if(marks.length===5)return choose(0,t);
    rack[ink].time=t;
    return stamp(ink,hit.uv.x*1024,(1-hit.uv.y)*384);
  }
  return {tick,touch,gamePlay:{title:'Paint a fan',focus,choose,
    get prompt(){return prompts[showing()]},
    get choices(){return [bases,images,finales][showing()]}
  }};
}
