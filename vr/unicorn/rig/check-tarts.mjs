// Check both the touch plane of the pastry and the baker's actual eyes,
// paws and spine through each action. Run from any directory with Node 22+.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
registerHooks({resolve(n,ctx,next){
 if(n==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(n,ctx);
}});
const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const {Vector3:V3,Group,Raycaster}=await import('three');
const V=(...args)=>new V3(...args);
const {jamJar}=await import('../jam-jar.js');
const {height,bakery}=await import('../cloudberry-plan.js');
for(const low of [true,false]){
 const parent=new Group(),counter=jamJar(parent,low),game=counter.gamePlay;
 const eye=V(-49,height(-49,20)+1.53,20),ray=new Raycaster();
 const baker=parent.getObjectByName('Crumpet');
 const name=key=>parent.getObjectByName(key);
 const topping=i=>name('Topping '+i),dish=i=>name('Lemon and berry preserve '+i);
 const frame=t=>{counter.tick(t,eye);parent.updateMatrixWorld(true);baker.skeleton.update()};
 const pick=(dest,t,from=eye)=>{
   frame(t);ray.set(from,dest.clone().sub(from).normalize());return counter.touch(ray,t);
 };
 let time=9;
 const w=baker.geometry.attributes.skinWeight;
 for(let j=0;j<w.count;j++)assert(Math.abs(w.getX(j)+w.getY(j)-1)<.00001);
 let samples=0;
 function sample(t,duration){
   const p=V();
   for(let j=0;j<18;j++){
     frame(t+j*duration/17);
     for(let k=0;k<w.count;k+=139){
       baker.getVertexPosition(k,p);samples++;
       assert(Number.isFinite(p.lengthSq())&&p.length()<1.89,'bad pose on vertex '+k);
     }
   }
 }
 frame(time);
 const hello=pick(baker.localToWorld(V(0,.96,.185)),time);
 assert(hello?.game&&hello.text.includes('Crumpet'));
 game.focus(true,time);
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   time+=4;assert.equal(game.choices[1],'Heart');
   game.choose(i,time);sample(time,.59);
   frame(time+.61);
   assert(name('Tart shell '+i).visible);
   game.choose(j,time+1);sample(time+1,1.44);
   const tart=dish(i);
   assert(tart.visible&&!topping(0).visible);
   const pt=V(-.148,.207,.063);
   const dest=tart.localToWorld(pt.clone());
   assert.match(pick(dest,time+2.44).text,/berry/);
   frame(time+3.09);
   assert(topping(0).visible&&pt.distanceTo(topping(0).position)<.041);
   const p=topping(0).localToWorld(V(0,.091,0));
   assert.match(pick(p,time+3.09).text,/picked/);
   frame(time+3.48);assert(!topping(0).visible);
   for(let k=0;k<5;k++)game.choose(k%2,time+4+.44*k);
   game.choose(2,time+7);sample(time+7,2.88);
   assert.equal(game.choices[1],'Sprinkles');game.choose(1,time+10);
   frame(time+10.25);assert(name('Candy stars').visible);
   const plate=pick(baker.localToWorld(V(0,.87,.314)),time+11);
   assert.match(plate.text,/takes a bite/);
   sample(time+11,2.6);game.choose(2,time+=14);
 }
 game.focus(false,time);
 console.log((low?'Mobile':'Desktop')+' · served nine recipes, placed and lifted toppings with a ray. '+samples+' skin samples.');
}
