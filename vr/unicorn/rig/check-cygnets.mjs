// A bill should meet a pea at the surface without the correction
// visibly lifting the whole chick out of the lake.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
registerHooks({resolve(n,ctx,next){
 if(n==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(n,ctx);
}});
const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const T=await import('three');
const V=(...args)=>new T.Vector3(...args);
const {height}=await import('../cloudberry-plan.js');
const {swans}=await import('../swan-lake.js');
for(const low of [true,false]){
 const parent=new T.Group(),activity=swans(parent,low),game=activity.gamePlay;
 const family=parent.getObjectByName('Swan family');
 const babies=family.children.flatMap(o=>o.children).filter(a=>a.name==='Cygnet').map(a=>{
   const reflect=a.parent.getObjectByName('Swan reflection');
   assert(a.skeleton===reflect.skeleton);
   return {root:a.parent,head:a.getObjectByName('Head')};
 });
 const eye=V(2,height(2,42)+1.53,42),ray=new T.Raycaster();
 function frame(t){
   activity.tick(t,eye);parent.updateMatrixWorld(true);
 }
 frame(2);game.focus(true,2);
 let offset=0,splash=0,gap=10,closest=10,furthest=0,rate=0,count=0;
 const last=babies.map(({root})=>root.position.clone());
 const sample=t=>{
   frame(t);count++;
   for(const [i,{root}] of babies.entries()){
     offset=Math.max(offset,Math.abs(-.13-root.position.y));
     const d=last[i].distanceTo(root.position);
     rate=Math.max(rate,d*24);last[i].copy(root.position);
     for(let k=0;k<i;k++)gap=Math.min(gap,babies[k].root.position.distanceTo(root.position));
   }
 };
 let t=2;
 for(let f=0;f<48;f++)sample(t+=1/24);
 for(const mode of [0,1,2,3,4]){
   const eaten=new Set();
   for(let j=0;j<5;j++){
     const target=V(2+.5*Math.sin(j*7),-.13,46.528+.49*j);
     ray.set(eye,target.clone().sub(eye).normalize());
     const event=mode===3?activity.touch(ray,t):game.choose(mode===4?j%3:mode,t);
     assert(event?.at?.isVector3&&event.game,event?.text);
     for(let k=0;k<103;k++){
       sample(t+=1/24);
       if(k===60){
         const ends=babies.map(({head})=>head.localToWorld(V(0,-.164*1.66,.455*1.66)));
         const dist=ends.map(tip=>tip.distanceTo(event.at));
         const d=Math.min(...dist),i=dist.indexOf(d);
         eaten.add(i);closest=Math.min(closest,d);furthest=Math.max(furthest,d);
         splash=Math.max(splash,Math.abs(ends[i].y+.13));
       }
     }
   }
   assert.equal(eaten.size,5);
   assert(game.choices.includes('Wing dance'));
   game.choose(1,t);
   for(let f=0;f<24*19;f++)sample(t+=1/24);
   game.choose(2,t);
 }
 const cm=v=>+(v*100).toFixed(3);
 console.log({low,count,offset:cm(offset),splash:cm(splash),gap:cm(gap),closest:cm(closest),furthest:cm(furthest),rate});
 assert(furthest<.037);
 assert(splash<.041);
 assert(offset<.046);
 assert(gap>.51);
 assert(rate<3.88);
 if(!low)continue;
 // All 3^5 button orders and reproducible tosses beside and between the
 // lilies. Test at the earliest instant the next feeding can start.
 let seed=7475;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)+.5)/4294967296;
 function spacing(){
   activity.tick(t,eye);
   for(const [i,{root}] of babies.entries()){
     for(let k=0;k<i;k++)gap=Math.min(gap,babies[k].root.position.distanceTo(root.position));
   }
 }
 for(let order=0;order<500;order++){
   for(let k=0;k<5;k++){
     const n=Math.floor(order/3**k)%3;
     const dest=V((rnd()-.5)*6.21+2,-.13,46.02+2.91*rnd());
     ray.set(eye,dest.clone().sub(eye).normalize());
     const e=order<243?game.choose(n,t):activity.touch(ray,t);
     assert(e?.game&&e.at,'missed toss '+order);
     for(let j=0;j<35;j++){t+=.1221;spacing()}
   }
   for(let j=0;j<18;j++){t+=.423;spacing()}
   game.choose(2,t);t+=15.312;activity.tick(t,eye);
   if(order===242||order===499){
     console.log((order===242?'243 lily patterns':'257 free patterns')+' · closest pair '+cm(gap)+' cm');
     assert(gap>.59);
     gap=10;
   }
 }
}
