import {grottoLife} from './starcave-life.js?v=owls65';
import {moonSculpt} from './moon-owlet.js?v=owls65';
import {cradle,cradleView} from './starcave-cradle.js?v=harp59';
import {gardenMaps} from './botanic-ground.js?v=pomelo49';
import {nursery,openGarden} from './starcave-garden.js?v=harp59';
import {echoes} from './starcave-echo.js?v=harp59';
import {ballet} from './starcave-ballet.js?v=harp59';
import * as T from 'three';
import {starcave,starSites,starFloor,starClear,starChimes} from './starcave.js?v=rose62';
import {cavernY} from './starcave-layout.js?v=harp59';
import {shower} from './shower.js?v=pearl7';
import {V} from '../cretaceous/field.js';

const tunes=[0,2,3,4,3,1,0,3,5,6,4,5];
export async function prepareGrotto(loader,textures){
 const [moon,riverArt,...stone]=await Promise.all([
   moonSculpt(loader).catch(error=>{console.warn('Moon owlets unavailable',error);return null}),
   gardenMaps(textures),
   ...['cliff','marble','slate'].map(name=>textures.loadAsync('assets/lotus/'+name+'.webp'))
 ]);
 for(const m of stone){
   m.anisotropy=4;m.colorSpace=T.SRGBColorSpace;
   m.wrapS=m.wrapT=T.RepeatWrapping;
 }
 [riverArt.cliff,riverArt.marble,riverArt.slate]=stone;
 return (parent,options)=>constellations(parent,{...options,moon,riverArt});
}

export function constellations(parent,options){
 const worlds=cradle(parent,options);
 const falls=ballet(parent,options),silk=nursery(parent,options);
 const {sound}=options,cave=starcave(parent,options),magic=shower(parent,options.low);
 const wildlife=grottoLife(parent,options);
 parent.fog=new T.FogExp2(0x2a3271,.027);
 const light=new T.PointLight(0x96d3ff,0,14,1.41);
 const cool=new T.HemisphereLight(0xc7ddff,0x9183f3,.91);
 parent.add(light,cool);
 // Independent near and far endpoints leave the gaps between the
 // crystals playable as walk targets, even from a side view.
 const keys=starChimes.map(({x,y,z,height})=>[V(x,y,z),V(x,y+height,z)]);
 let music=[],flash=-15;
 const play=(i,t)=>{
   const {x,y,z,color,hz}=starChimes[i];
   light.color.set(color);light.position.set(x,y+1.5,z+1.5);
   cave.chime(i,t);flash=t;
   return {at:V(x,y+1.6,z),hz,notes:[1]};
 };
 const echo=echoes(parent,options,play,()=>{music=[]});
 const note=(i,t)=>echo.note(i,t);
 function touch({ray},t){
   const hit=worlds.touch({ray},t)||echo.touch(ray,t)||falls.touch({ray},t)||silk.touch({ray},t);
   if(hit)return {...hit,game:true};
   let n=-1,closest=28;
   for(const [i,[a,b]] of keys.entries()){
     const pointer=V();
     if(ray.distanceSqToSegment(a,b,pointer)>.96)continue;
     const d=pointer.distanceTo(ray.origin);
     if(d<closest){n=i;closest=d}
   }
   if(n===-1)return wildlife.hello(ray,t);
   music=[];return note(n,t);
 }
 let orrery=0,fast=-34,last=0;
 const effects={
   falls:['mist',-32,.35,34,494],
   bridge:['comet',0,.3,35,294],
   orrery:['orbit',42,4.1,21,392],
   grove:['spores',38,.54,-34,587]
 };
 function perform(id,t){
   if(id==='echo'){
     echo.cancel();music=tunes.map((i,j)=>[t+j*.38,i]);
     return;
   }
   if(id==='orrery')fast=t;
   const [pattern,x,y,z,hz]=effects[id];
   magic.play(pattern,t,x,y,z);
   return {at:V(x,y,z),hz,notes:[1,1.5,2,1.5,1.25]};
 }
 function tick(t,eye,camera){
   while(music.length&&music[0][0]<=t){
     const key=echo.ring(music.shift()[1],t);
     sound.sing(key.at.lerp(eye,.73),key.hz,key.notes,.24);
   }
   echo.tick(t,eye);
   light.intensity=4.5*Math.exp(-Math.max(0,t-flash)*2.8);
   orrery+=Math.max(0,t-last)*2.78*(1-T.MathUtils.smoothstep(t-fast,0,8));last=t;
   cave(t,eye,camera,orrery);wildlife(t,eye,camera);worlds.tick(t,eye);magic(t);falls.tick(t,eye);silk.tick(t,eye);
 }
 const pitches=[.08,-.125,.141,-.096,-.186,-.112];
 const sites=starSites.map((site,i)=>({...site,pitch:pitches[i],
   ...(site.id==='orrery'?cradleView:{}),
   ...(site.id==='grove'?{aim:[32.991,-33.667],pitch:-.142,lens:.893,portraitLens:.601}:{}),
   ...(site.id==='echo'?{lens:.748,portraitLens:.373,span:1.396}:{}),
   ...(site.id==='falls'?{lens:.754,portraitLens:.596}:{})}));
 // A close view off the path, in easy tapping range of the first owlet.
 const owlView=options.moon?{id:'owl',entry:[4.079,-11.08],aim:[5.2,-12.98],pitch:-.134,lens:.94,portraitLens:.703,title:'Tap the moon owlet to say hello.'}:null;
 return {tick,touch,perform,note,sites,owlView,activities:{orrery:worlds.gamePlay,grove:silk.gamePlay,echo:echo.gamePlay,falls:falls.gamePlay},height:cavernY,floor:starFloor,
   atInstrument:(x,z)=>Math.hypot(x+34,z+32)<8.6,
   clear:(x,z,r=.38)=>Math.hypot(Math.max(0,Math.abs(x+34)-.79),z+31)>.39+r&&starClear(x,z,r)&&worlds.clear(x,z,r)&&openGarden(x,z,r),
   bounds:[-97,-101,97,91],colors:['#161036','#2358b9','#c7acfa']};
}
