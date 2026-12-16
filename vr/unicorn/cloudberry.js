import * as T from 'three';
import {paintersPeak} from './painters-peak.js?v=canter14';
import {balloonFair} from './balloon-fair.js?v=canter14';
import {jamJar} from './jam-jar.js?v=canter14';
import {berryBower} from './berry-bower.js?v=canter14';
import {cotton} from './cotton-hills.js?v=canter14';
import {swans} from './swan-lake.js?v=swan13';
import {cherryBark} from './sakura.js?v=garden4';
import {prairie} from './cloudberry-plan.js?v=canter14';
import {uplands} from './uplands.js?v=peacock15';
import {orchard} from './orchard.js?v=peacock15';

export async function prepareMeadow(loader,textures){
 const bark=await cherryBark(textures);
 return (root,ctx)=>cloudberry(root,{...ctx,bark});
}
export function cloudberry(root,options){
 const hills=uplands(root,prairie,{...options,orchard});
 const day=new T.Color(0xffe6cf),dusk=new T.Color(0x596aa2);
 root.fog=new T.FogExp2(day,options.low?.0113:.0091);
 const {low,sky}=options;
 const stops={
   paint:paintersPeak(root,low,sky),fair:balloonFair(root,low),
   village:jamJar(root,low),berries:berryBower(root,low),
   sheep:cotton(root,low),swans:swans(root,low)
 };
 const play=(id,t)=>stops[id]?.play(t);
 return {...prairie,
   tick(t,eye,camera,night){
     root.fog.color.copy(day).lerp(dusk,night);
     hills(t,eye,camera);
     for(const feature of Object.values(stops))feature.tick(t,eye,camera,night);
   },
   touch(ray,t){for(const a of Object.values(stops)){const result=a.touch?.(ray,t);if(result)return result}},
   perform:play
 };
}
