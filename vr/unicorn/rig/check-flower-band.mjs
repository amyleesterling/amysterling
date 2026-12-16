// Node 22.15+. Use actual bone transforms for every outward pointing
// ray. A tracked hand, a pointer or a controller sends the same ray.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
registerHooks({resolve(n,ctx,next){
 if(n==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(n,ctx);
}});
const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const T=await import('three'),V=(...a)=>new T.Vector3(...a);
const {flowerBand}=await import('../bluebell-band.js');
const {chimes}=await import('../hollow-chimes.js');
const {tea}=await import('../hollow-tea.js');
const {voice}=await import('../tiny-orchestra.js');
for(const low of [true,false]){
 const garden=new T.Group(),get=name=>garden.getObjectByName(name);
 const state={clock:{value:0},pulses:Array.from({length:7},()=>({value:0})),ages:Array(7).fill(100)};
 const calls=[],bells=[];
 const sound={instrument:(...a)=>calls.push(a),sing:(...a)=>bells.push(a)};
 const options={sound,low};
 const choir=chimes(garden,options,state);
 const band=flowerBand(garden,options,choir);
 const controls=band.gamePlay;
 const teapot=tea(garden,options,state);
 let eye=V(-33,4.141,-23),t=9;
 const ray=new T.Raycaster();
 const frame=(time)=>{
   choir.tick(time,eye);band.tick(time,eye);teapot.tick(time,eye);
   garden.updateMatrixWorld(true);
 };
 const aim=(point,from=eye)=>{
   ray.set(from,point.clone().sub(from).normalize());
   return ray;
 };
 const step=(d=.1)=>{t+=d;frame(t)};
 const phase=(duration,n=30)=>{for(let i=0;i<n;i++)step(duration/n)};
 const take=(title,part)=>get(title).skeleton.getBoneByName(part).getWorldPosition(V());
 step();
 for(let i=1;i<=7;i++){
   const bell=get('Bluebell '+i),at=bell.localToWorld(V(0,-1,0));
   const {hz}=choir.touch(aim(at),t);
   assert.equal(hz,[330,370,415,494,554,659,740][i-1]);
 }
 for(const hand of [-.217,.217]){
   const from=eye.clone().add(V(hand,-.23,-.17));
   for(const who of ['Dot','Chirp','Sunny']){
     step(.173);
     const hit=band.touch(aim(take(who,'Brow'),from),t);
     assert(hit,who+' missed with '+hand);
   }
   phase(9.34,350);
   assert.deepEqual(controls.choices,['Next tempo','Prev tempo','Quiet now']);
   assert(bells.length>=8);
   assert(/quick/.test(controls.choose(0,t).text));
   step(.172);assert(/slow/.test(band.touch(aim(take('Posy','Head')),t).text));
   assert(/walking/.test(controls.choose(0,t).text));
   controls.choose(2,t);
   const end=calls.length;phase(3,80);
   assert.equal(calls.length,end);
 }
 for(const kind of ['drums','harp','hum']){
   const notes=calls.filter(x=>x[0]===kind);
   assert(notes.length>=26);
   for(const [,i,accent,shift] of notes){
     assert(i>=0&&i<=7&&accent>0&&accent<=1);
     assert.equal(shift,kind==='drums'?0:4);
   }
   for(const i of new Set(notes.map(item=>item[1]))){
     const data=voice(kind,i);
     assert.equal(Math.abs(data[0]),0);
     assert(data.every(x=>Number.isFinite(x)&&Math.abs(x)<=1));
     assert(Math.abs(data.at(-1))<.0001&&data.some(v=>Math.abs(v)>.68));
   }
 }
 controls.choose(0,t);step(.33);
 eye=V(-35,3.26,21);
 step();
 assert.equal(get('Posy’s band').visible,false);
 assert.equal(controls.choices[0],'Drums');
 const party=teapot.gamePlay;
 const guest=get('Madeleine'),cup=get('Rose teacup');
 let recipes=0,peak=0;
 for(const place of [0,1,2])for(const hand of [-1,1])for(const fruit of [0,1,2])for(const scent of [0,1,2])for(const cookie of [0,1,2]){
   const side=.215*hand;
   const from=place===0?eye.clone().add(V(side,-.103,.156)):
     cup.parent.localToWorld(V(side+ (place===1?1.3:-1.4),[0,.109,.651][place],place===1?-3.34:3.4));
   assert(teapot.touch(aim(take('Madeleine','Head'),from),t).text.includes('cherry'));
   for(const [stage,id] of [fruit,scent,cookie].entries()){
     const ingredient=get(party.choices[id]);assert(ingredient.visible);
     const p=ingredient.localToWorld(V(0,stage===2?0:.154,0));
     const result=teapot.touch(aim(p,from),t);
     assert(result?.hz,'missed '+ingredient.name);
     assert.equal(result.text,party.prompt);
     step(.961);
     if(!stage)assert(get('Pouring tea').visible);
     if(stage===2)assert(get(ingredient.name+' wishes').visible);
   }
   step(.12);
   const who=recipes%2?take('Madeleine','Head'):cup.localToWorld(V(0,.29,0));
   const result=teapot.touch(aim(who,from),t);
   assert(result?.text.includes('sip'),recipes+': '+result?.text);
   for(let j=0;j<90;j++){
     step(.0334);
     guest.skeleton.update();
     if(j>=28&&j<=63){
       const rim=cup.localToWorld(V(0,.411,-.29));
       peak=Math.max(peak,rim.distanceTo(take('Madeleine','Sip')));
     }
     if(j===45){
       for(let k=0;k<guest.geometry.attributes.position.count;k+=131){
         const p=guest.getVertexPosition(k,V());
         assert(Number.isFinite(p.length())&&p.length()<1.94,'bad sip pose');
       }
       assert(party.choose(2,t).text.includes('sip'));
     }
     assert(!get('Pouring tea').visible);
   }
   assert(cup.position.distanceTo(V(.523,0,.423))<1e-5);
   const effect=party.choose(1,t);assert(effect?.hz);
   party.choose(2,t);step(1);
   recipes++;
 }
 assert(peak<.00001,'missed the lip by '+peak);
 assert.equal(recipes,27*6);
 console.log(low?'Stereo':'Desktop',calls.length,'notes,',bells.length,'flower notes,',recipes,'recipes, peak sip gap',peak,'m');
}
