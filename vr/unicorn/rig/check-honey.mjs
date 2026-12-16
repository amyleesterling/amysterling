// Exercise every input target, flower route and brush colour against
// the actual geometry using 3D rays from either side of the sign.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
registerHooks({resolve(n,ctx,next){
 if(n==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(n,ctx);
}});
const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const T=await import('three'),V=(...a)=>new T.Vector3(...a);
const {chimes}=await import('../hollow-chimes.js');
const {pollen}=await import('../sunny-flight.js');
const {lanternStudio}=await import('../lantern-studio.js');
const {hive}=await import('../hollow-hive.js');
const colours=['Rose','Violet','Blue','Mint','Lime','Honey','Coral'];
const history=new Map();
const read=(k)=>history.get(k);
globalThis.localStorage={getItem:read,setItem:(k,v)=>history.set(k,v)};
const routes=[[0,1,2],[2,0,1],[0,2,1],[1,0,2],[1,2,0],[2,1,0]];
for(const low of [true,false]){
 const garden=new T.Group(),obj=name=>garden.getObjectByName(name);
 const state={clock:{value:0},pulses:Array.from({length:7},()=>({value:0})),ages:Array(7).fill(100)};
 const calls=[],sound={instrument:(...a)=>calls.push(a)};
 const options={low,sound};
 const flowers=chimes(garden,options,state);
 const flight=pollen(garden,options,flowers),game=flight.gamePlay;
 const hero=obj('Sunny at the sunflowers');
 const mouth=hero.skeleton.getBoneByName('Voice');
 const bouquet=obj('Wreath of daisies'),marks=['Heart','Star','Drop'];
 let peak=0,gap=0;
 let eye=V(36,4.92,19),t=11;
 const ray=new T.Raycaster(),q=new T.Quaternion(),m=new T.Matrix4();
 const aim=(point,from)=>{
   ray.set(from,point.clone().sub(from).normalize());
   return ray;
 };
 const step=delta=>{
   t+=delta;flowers.tick(t,eye);flight.tick(t,eye);garden.updateMatrixWorld(true);
 };
 function watch(order,sequence){
   q.copy(hero.quaternion);
   for(let j=1;j<=796;j++){
     step(.01);
     const angle=q.angleTo(hero.quaternion);
     peak=Math.max(peak,angle);q.copy(hero.quaternion);
     const age=j*.01;
     const k=Math.floor(age/2.51),a=age-2.51*k;
     if(a>1.011&&a<1.52){
       const flower=flowers.flowers[[3,0,1][order[k]]];
       gap=Math.max(gap,mouth.getWorldPosition(V()).distanceTo(flower.localToWorld(V(0,0,.453))));
     }
   }
   assert.equal(bouquet.count,27);
   assert(game.prompt.includes('Three visits'),sequence+' '+game.prompt);
   assert.equal(game.choices[0],'Dance');
 }
 step(.61);
 for(const [i,order] of routes.entries()){
   const hand=eye.clone().add(V(i%2?.191:-.191,-.2,.016));
   for(const n of order){
     const pin=obj(marks[n]+' seed');
     const event=flight.touch(aim(pin.getWorldPosition(V()),hand),t);
     assert.equal(event?.hz,[330,415.305,493.883][n],marks[n]);
   }
   watch(order,'original');
   assert(game.choose(0,t).text.includes('eight'));
   step(6.94);
   assert(game.choose(1,t).text.includes('remembers'));
   watch(order,'repeat');
   game.choose(2,t);step(.066);
   assert.equal(bouquet.count,0);
 }
 for(const i of [2,4,5]){
   const action=flight.touch(aim(flowers.flowers[i].position,eye),t);
   assert(action?.text.includes('song'));
 }
 // Return from the map or a long pause long after the last flight.
 for(let i=0;i<3;i++){game.choose(i,t);step(24.186)}
 assert.equal(bouquet.count,27);
 assert(gap<.00001,'flower contact '+gap);
 console.log(low?'Stereo':'Desktop','12 flights, peak gap',gap,'m. Largest rotation over 10 ms',peak,'rad');
 assert(peak<.124,'spin on approach '+peak);
 eye=V(28,2.66,-23);
 history.clear();
 let flashes=0;
 const studio=lanternStudio(garden,options,state,()=>flashes++);
 const lightHive=hive(garden,options,state);
 const control=studio.gamePlay,paint=obj('Honey panes'),palette=obj('Honey brushes');
 const stepArt=(delta=.05)=>{
   t+=delta;studio.tick(t,eye);lightHive(eye);garden.updateMatrixWorld(true);
 };
 const at=(mesh,i)=>{
   mesh.getMatrixAt(i,m);return mesh.localToWorld(V().setFromMatrixPosition(m));
 };
 stepArt();
 control.choose(2,t);
 assert(control.choose(2,t).text.includes('Pick a color'));
 for(const side of [-1,1]){
   const hand=eye.clone().add(V(.265*side,-.146,.143));
   for(let i=0;i<19;i++){
     const j=(side===1?i+2:i)%7;
     stepArt(.191);
     const tone=studio.touch(aim(at(palette,j),hand),t);
     assert(tone?.text);
     assert.equal(control.choices[0],'Paint '+colours[j]);
     assert(studio.touch(aim(at(paint,i),hand),t)?.text);
     assert.equal(JSON.parse(read('vale.lantern.v1'))[i],j);
     stepArt(.177);
     assert(state.lanternColors.value[i].getHex()>0,'glass cell '+i);
   }
   assert(control.prompt.includes('nineteen'));
 }
 control.choose(2,t);
 assert(control.choose(1,t).text.includes('step back'));
 assert.equal(JSON.parse(read('vale.lantern.v1'))[18],4);
 control.choose(2,t);
 assert(control.choose(2,t).text.includes('doorway'));
 assert.equal(flashes,1);
 const restored={};
 assert(lanternStudio(new T.Group(),options,restored,()=>{}).gamePlay.prompt.includes('is here'));
 for(let j=0;j<19;j++)assert(state.lanternColors.value[j].equals(restored.lanternColors.value[j]));
 const panel=obj('Lantern studio'),door=panel.position.y;
 for(let j=0;j<=180;j++){
   eye.z=-23-.1*j;stepArt();
   if(Math.abs(eye.z+28.943)<1.15){
     assert(panel.position.y>door+1.611);
     assert(at(palette,3).y-.214>1.31+3.18,'obscures ride');
   }
 }
 assert.equal(panel.position.y,door);
 for(const bad of ['null','[false]','{','[0,1,2]',JSON.stringify(Array(19).fill(7))]){
   history.set('vale.lantern.v1',bad);
   const restored=lanternStudio(new T.Group(),options,{},()=>{});
   assert(restored.gamePlay.prompt.includes('Tap a cell'));
 }
 console.log('38 glass cells, 7 colours on each hand, undo, save, corrupt storage and door clearance passed');
}
