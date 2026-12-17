import * as T from 'three';
import {paintersPeak} from './painters-peak.js?v=tart41';
import {balloonFair} from './balloon-fair.js?v=tart41';
import {jamJar} from './jam-jar.js?v=forest45';
import {berryBower} from './berry-bower.js?v=pomelo49';
import {cotton} from './cotton-hills.js?v=forest45';
import {swans} from './swan-lake.js?v=forest45';
import {orchardArt,meadowDells} from './meadow-dells.js?v=pomelo49';
import {prairie} from './cloudberry-plan.js?v=tart41';
export async function prepareMeadow(loader,textures){
 const ground=await orchardArt(textures);
 return (root,ctx)=>cloudberry(root,{...ctx,...ground});
}
export function cloudberry(root,options){
 options={...options};
 const hills=meadowDells(root,prairie,options);
 const day=new T.Color(0xffe6cf),dusk=new T.Color(0x596aa2);
 root.fog=new T.FogExp2(day,options.low?.0113:.0091);
 const {low,sky}=options;
 const stops={
   paint:paintersPeak(root,low,sky),fair:balloonFair(root,low),
   village:jamJar(root,low),berries:berryBower(root,low,options),
   sheep:cotton(root,low),swans:swans(root,low)
 };
 const play=(id,t)=>stops[id]?.play(t);
 const activities=Object.fromEntries(Object.entries(stops).filter(([,a])=>a.gamePlay).map(([k,a])=>[k,a.gamePlay]));
 const sites=prairie.sites.map(site=>site.id==='berries'?{...site,playZoom:[1.34,1.127]}:site);
 return {...prairie,sites,activities,
   tick(t,eye,camera,night){
     root.fog.color.copy(day).lerp(dusk,night);
     hills(t,eye,camera,night);
     for(const feature of Object.values(stops))feature.tick(t,eye,camera,night);
   },
   touch(ray,t){for(const a of Object.values(stops)){const result=a.touch?.(ray,t);if(result)return result}},
   perform:play
 };
}
