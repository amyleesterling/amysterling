import * as T from 'three';
import {paintersPeak} from './painters-peak.js?v=tart41';
import {balloonFair} from './balloon-fair.js?v=tart41';
import {jamJar} from './jam-jar.js?v=forest45';
import {berryBower} from './berry-bower.js?v=tart41';
import {cotton} from './cotton-hills.js?v=forest45';
import {swans} from './swan-lake.js?v=forest45';
import {cherryBark} from './sakura.js?v=petals36';
import {prairie} from './cloudberry-plan.js?v=tart41';
import {uplands} from './uplands.js?v=tart41';
import {orchard} from './orchard.js?v=vista25';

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
 const activities=Object.fromEntries(Object.entries(stops).filter(([,a])=>a.gamePlay).map(([k,a])=>[k,a.gamePlay]));
 return {...prairie,activities,
   tick(t,eye,camera,night){
     root.fog.color.copy(day).lerp(dusk,night);
     hills(t,eye,camera);
     for(const feature of Object.values(stops))feature.tick(t,eye,camera,night);
   },
   touch(ray,t){for(const a of Object.values(stops)){const result=a.touch?.(ray,t);if(result)return result}},
   perform:play
 };
}
