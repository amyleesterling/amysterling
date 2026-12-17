// A landing inspired by the Big Bend azhdarchids. Height, timing,
// plumage colours and the family group are an artistic interpretation.
import {V,smooth} from '../cretaceous/field.js';
import {line} from './basin.js?v=coast2';
import {water,metres} from './currents.js?v=coast2';
import {spray} from './spill.js?v=coast2';
import {sedges} from './sedges.js?v=coast2';
import {duplicate,retire} from './wildlife.js?v=coast2';
import {pterosaur} from './soaring.js?v=coast2';

const {sin,cos,max,min}=Math;
const fade=(t,a,b,c,d)=>smooth(t,a,b)-smooth(t,c,d);
const pondDepth=.339;
const chickDepth=.082;
export async function landing(root,load){
 const source=await load('assets/rigs/quetzal');
 const small=pterosaur(root,duplicate(source),.358,true),adult=pterosaur(root,source);
 const family=[adult,small];
 const world=metres(root),reeds=sedges(world,15),pool=water(root,world,15,family.map(b=>b.actor),reeds.plant);
 pool.sheet.name='Lagoon';
 const drops=spray(world,pool),voices=[],p=V();
 const tips=family.map(({actor,model,bones},k)=>{
   const tip=bones.Jaw.worldToLocal(model.localToWorld(V(0,-.105,4.789)));
   return drops.track(actor,tip.toArray(),'Jaw',k?.32:.71);
 });
 let start=-10,previous=-100,reply=-90;
 function impact(bird,key,strength,k){
   for(const s of ['L','R']){
     bird.bones[s+key].getWorldPosition(p);p.y=line;
     pool.push(p.x,p.z,strength*.52);
     drops.splash(p,strength,Math.ceil(strength*19));
   }
   voices.push({sound:k?'patter':'wade',pos:p.clone(),rate:k?1.19:.9});
 }
 function pose(bird,k,t,dt){
   const {size,actor,bones}=bird;
   const a=t-(k?7.43:5.82),pre=max(-a,0);
   const elapsed=max(a,0);
   // Decelerate over the final flare. The forward speed and the
   // vertical speed both reach zero before the first foot bears weight.
   const path=(k?2.56:5.35)*pre*pre/(pre+(k?.79:1.35));
   const flare=fade(a,-1.74,-.19,.15,1.04);
   const legs=smooth(a,-1.84,-.14);
   const fold=smooth(a,.18,k?1.74:2.12);
   const dip=k?fade(a,6.1,7.48,8.3,9.93):fade(a,4.83,6.92,7.96,10.23);
   const feed=elapsed>11?elapsed-11:0;
   const next=(feed+(k?1.12:0))%18;
   const bow=dip+fade(next,5.6,7.85,8.83,10.7);
   const settle=fade(a,-.18,.29,.35,1.13);
   const heading=k?.78:-.963;
   const bend=k?-.17:.26;
   const yaw=heading+bend*smooth(pre,.5,4);
   const flight=pre*(k?.72:1.24)*pre/(pre+.38);
   actor.rotation.y=yaw;
   // Stay on opposite sides of the inlet. The young animal flies a
   // shorter arc, slowing down over its own shallow spit of wet sand.
   actor.position.set((k?-2.18:1.04)-sin(yaw)*path,line-(k?chickDepth:pondDepth),
      (k?2.64:-.54)-cos(yaw)*path);
   const age=t-reply-(k?.28:1.06);
   const chirp=fade(age,-.09,.08,.27,.61);
   const cry=fade(a,2.55,2.74,3,3.6)+fade(next,1.1,1.33,1.56,2.1);
   const voice=min(1,chirp+cry);
   const greet=fade(a,1.88,2.83,4.36,5.61);
   const look=(1-bow)*((k?-.16:.14)*greet+.14*sin(.86*a+k)+.11*cos(.42*a)+(k?-.52:.49)*chirp);
   const lift=flight/size+.064*sin(t*3.7)*(1-legs);
   bird.pose(t*(k?1.62:1),{lift,fold,legs,flare,beat:(1-smooth(a,-1.73,-.59))*.76,
     bank:bend*(1-legs)*.69*sin(pre*.84),load:settle+.6*bow,brace:settle,look,
     bow:(k?.531:.503)*bow,gape:.75*voice+.43*bow});
   actor.updateMatrixWorld(true);
   if(dt>0){
     if(a>=0&&a<dt)impact(bird,'Foot',k?.68:1.46,k);
     if(fold>=.87&&smooth(a-dt,.18,k?1.74:2.12)<.87)impact(bird,'Wrist',k?.43:.81,k);
     if(age>=0&&age<dt||a>=2.67&&a-dt<2.67||next>=1.23&&next-dt<1.23)
       voices.push({pitch:k?1.94:.83,anchor:bones.Skull,pos:bones.Skull.getWorldPosition(V())});
   }
   tips[k](t,dt,voices);
 }
 function reset(t){
   start=t;reply=-90;previous=-100;
 }
 return {
   root,lead:small.actor,voices,reflect:pool.reflect,
   hint:'Watch the long wing fingers fold back as the pair lands.',
   arrive:reset,settle(t){reset(t===undefined?null:t-10.3)},
   chirp(t){reply=t-start},
   river(t){
     reset(t-4.56);
     return {eye:root.localToWorld(V(-.72,.58,7.64)),target:root.localToWorld(V(-2,.93,2.36))};
   },
   tick(t){
     const age=start===null?10.37:t-start;
     const dt=age>=previous&&age-previous<=.55?age-previous:0;
     previous=age;voices.length=0;
     reeds.time.value=age;pool.tick(age);drops.tick(age,dt);
     pose(adult,0,age,dt);pose(small,1,age,dt);
   },
   dispose(){
     pool.dispose();
     world.traverse(m=>{
       if(m.isMesh){m.geometry.dispose();m.material.dispose();m.dispose?.()}
     });
     retire(root,family);
   }
 };
}
