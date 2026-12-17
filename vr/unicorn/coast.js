import * as T from 'three';
import {V,batch} from '../cretaceous/field.js';
import {coastalRandom,sand,coastFloor,coastClear,coastSites,palms,paths} from './coast-plan.js?v=tide55';
import {plantCoast} from './coast-palm.js?v=rooted57';
import {shallows} from './coast-shallows.js?v=rooted57';
import {towers} from './coast-towers.js?v=tide55';
import {sailBay,falls} from './coast-sails.js?v=tide55';
import {shower} from './shower.js?v=pearl7';
import {seashore} from './coast-water.js?v=tide55';

import {weather} from './coast-stone.js?v=ripple52';
import {polishes} from './coast-jewels.js?v=tide55';
import {turtleCove} from './turtle-cove.js?v=tide55';
import {dolphinSound} from './dolphin-sound.js?v=queen60';
import {sandPalace} from './sand-palace.js?v=queen60';
import {pearls} from './pool-pearls.js?v=tide55';

function headlands(parent,cliff){
 const r=coastalRandom(7636),pieces=[];
 const mesh=cliff.scene.getObjectByProperty('isMesh',true);
 for(const k of [-1,1])for(let j=0;j<3;j++){
   pieces.push([k*(113+7*j),-2.91,-39+76*j,[1.62,r(1.5,2.66),1.67],k*Math.PI*.45+j*.17]);
 }
 for(let j=0;j<3;j++)pieces.push([-73+j*74,-2.42,121+j%2*6,[2.11,r(1.93,3.42),2.35],-2.9+.33*j]);
 for(const [x,z,s] of [[-72,-38,.75],[-68,-51,.64],[85,-52,.72],[92,-59,1.16],[-109,-75,1.51],[113,-82,1.92]])pieces.push([x,-1.68,z,[s*.73,s*1.23,s*1.22],r(0,6.2)]);
 mesh.material.color.set(0xffebbd);mesh.material.side=T.DoubleSide;
 batch(parent,mesh.geometry,mesh.material,pieces);
}
export function coast(parent,options){
 const {cliff}=options;
 parent.fog=new T.FogExp2(0xb4eaff,.0069);
 const root=new T.Group();root.name='Rainbow Shore';parent.add(root);
 const waves=seashore(root,options),shells=shallows(root,options.low,options.scans);
 headlands(root,cliff);
 const signals=towers(root,options.low),harbor=sailBay(root,options.low),cascade=falls(root,cliff,options.low);
 const flora=plantCoast(root,options),magic=shower(root,options.low);
 weather(root,options.scans);
 const mat=polishes();
 const scenes={
   sails:sandPalace(root,options,mat),
   pools:pearls(root,options.low,mat,options.fauna.miso,options.scans),
   turtles:turtleCove(root,options.low,mat,options.fauna.kelpie),
   dolphins:dolphinSound(root,options)
 };
 const games=Object.values(scenes);
 const activities=Object.fromEntries(Object.entries(scenes).map(([id,g])=>[id,g.gamePlay]));
 const tick=(t,eye,camera,night)=>{
   for(const game of games)game.tick(t,eye,camera,night);
   waves(t,night);flora(t,eye,camera);shells(t,eye,camera);
   signals(t,night);harbor(t);cascade(t,night);magic(t);
   parent.fog.color.set(0xb4eaff).lerp(dusk,night);
 };
 const dusk=new T.Color(0x39457a);
 function touch(ray,t){
   for(const q of games){
     const action=q.touch(ray,t);
     if(action)return action;
   }
   const crab=shells.touch(ray,t);
   if(crab)return {at:crab,text:'Pepper clicks her claws for you!',hz:711,notes:[1,1.25,1,1.5]};
   return signals.touch(ray,t)||harbor.touch(ray,t);
 }
 function perform(id,t){
   if(scenes[id]?.greet)return scenes[id].greet(t);
   signals.activate(id,t);
   const site=coastSites.find(s=>s.id===id);
   const [x,z]=site.aim;
   if(id==='oasis')magic.play('rainbow',t,46,.08,56,.38);
   if(id==='sails')harbor.activate(t);
   if(id==='pools')shells.activate(t);
   return {at:V(x,1,z),hz:id==='pools'?782:id==='oasis'?523:330,notes:id==='pools'?[1,1.11,1,1.11]:[1,1.25,1.5,2]};
 }
 const clear=(x,z,r=.36)=>coastClear(x,z,r)&&!games.some(g=>g.blocked(x,z,r));
 return {tick,touch,perform,activities,sites:coastSites,height:sand,floor:coastFloor,clear,bounds:[-108,-74,108,132],
   colors:['#164d9c','#27d1db','#ffefbe'],routes:paths,
   trees:palms.map(([x,,z,h])=>[x,z,h*.88,'#308966'])};
}
