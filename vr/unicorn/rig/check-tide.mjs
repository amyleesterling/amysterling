// Target actual surfaces with the same rays as the stereo controls.
// Keep the splash path deep enough for a rotating beak and tail.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,ctx,next){
 if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(name,ctx);
}});
const canvas=new Proxy({},{get:()=>()=>canvas});
globalThis.document={createElement:()=>({getContext:()=>canvas})};
const T=await import('three');
const {sandPalace}=await import('../sand-palace.js');
const {dolphinSound,arcAt}=await import('../dolphin-sound.js');
const {coastSites,coastClear,sand}=await import('../coast-plan.js');
const {V,polishes}=await import('../coast-jewels.js');
const {recording}=await import('../dialogue.js');
const {min,max}=Math;
function verify(root){
 let faces=0;
 root.traverse(o=>{
   if(!o.isMesh)return;
   const {geometry:g,skeleton:skin}=o;
   const {position,skinIndex,skinWeight}=g.attributes;
   for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),o.name+' has a nonfinite attribute');
   assert(g.index.array.every(i=>i<position.count));
   faces+=g.index.count/3;
   if(!skin)return;
   for(let j=0;j<skinIndex.count;j++){
     let sum=0;
     for(let k=0;k<4;k++){
       assert(skinIndex.getComponent(j,k)<skin.bones.length);
       sum+=skinWeight.getComponent(j,k);
     }
     assert(Math.abs(sum-1)<1e-6);
   }
 });
 return faces;
}
const visit=id=>{
 const [x,z]=coastSites.find(q=>q.id===id).entry;
 assert(coastClear(x,z));
 return V(x,sand(x,z)+1.53,z);
};
const answered=a=>assert(a?.game&&recording(a.text)&&Number.isFinite(a.at.x),a?.text);
for(const low of [false,true]){
 const scene=new T.Group(),bus=[];
 const sound={porpoise:(p,i,wet)=>bus.push([p.clone(),i,!!wet]),bubbles:(p,n)=>assert(n>0)};
 const palace=sandPalace(scene,{low,sound,sand:new T.Texture(),normal:new T.Texture()},polishes()),{gamePlay:q,root:r}=palace;
 const eye=visit('sails');
 let t=0;
 const wait=dt=>{t+=dt;palace.tick(t,eye);scene.updateMatrixWorld(true);assert(recording(q.prompt))};
 const mesh=name=>r.getObjectByName(name);
 const pick=(p,from=eye)=>{
   const ray=new T.Raycaster(from,p.clone().sub(from).normalize());
   const a=palace.touch(ray,t);answered(a);return a;
 };
 const choose=i=>{answered(q.choose(i,t));wait(1.2)};
 wait(.05);
 assert(palace.blocked(67.5,-3.6,.36));
 assert(!palace.blocked(eye.x,eye.z,.36));
 const faces=verify(r);
 const prints=['Scallop','Starfish','Pearls'].map(s=>s+' · palace decoration');
 for(let i=0;i<27;i++){
   const roof=i%3,flag=Math.floor(i/3)%3,gem=Math.floor(i/9);
   choose(roof);choose(flag);choose(gem);
   assert.equal(mesh(prints[gem]).count,6);
   const p=r.localToWorld(V(1.013,.705,.472));
   pick(p);
   assert(q.readout.editing);
   choose(2);assert.match(q.readout.line,/15°/);
   choose(3);assert.equal(mesh(prints[gem]).count,5);
   choose(1);assert.equal(mesh(prints[gem]).count,6);
   const reverse=r.localToWorld(V(1.013,.705,-.38));
   pick(reverse,r.localToWorld(V(0,1.5,-4.3)));
   assert.equal(mesh(prints[gem]).count,7);
   pick(reverse,r.localToWorld(V(0,1.5,-4.3)));
   assert(q.readout.editing);
   choose(4);
   if(!i){
     answered(q.tray('next'));
     assert.equal(q.readout.tray.stamp,5);
     pick(r.localToWorld(V(1.013,1.681,.162)));wait(.71);
     assert.equal(mesh('Turtle · palace decoration').count,1);
     choose(1);
     assert.equal(mesh('Turtle · palace decoration').count,0);
     answered(q.tray('prev'));
   }
   assert.equal(q.choices[0],'Open gate');
   pick(r.localToWorld(V(0,.859,.579)));wait(.6);
   assert(mesh('Hinged drawbridge').rotation.x<-.42);
   wait(2.18);
   assert(mesh('Hinged drawbridge').rotation.x>=0);
   const crab=mesh('Queen of Silk Sail Bay');
   assert(crab.visible&&crab.position.z>.954);
   pick(crab.localToWorld(V(0,.324,0)));choose(1);choose(2);
   assert.equal(mesh(prints[gem]).count,7);
   choose(2);choose(0);
   assert.equal(mesh(prints[gem]).count,7);
   choose(2);choose(1);
   for(const n of prints)assert(!mesh(n)?.count);
   assert(!crab.visible);
 }
 console.log(low?'Mobile':'Full',faces,'faces across all 27 sand designs. Both sides of the castle, hinged gate and crab passed.');
 const game=dolphinSound(scene,{low,sound}),d=game.gamePlay,at=visit('dolphins'),pod=['Pip','Lilac','Mint'].map(k=>game.root.getObjectByName(k));
 const frame=dt=>{t+=dt;game.tick(t,at);scene.updateMatrixWorld(true);assert(recording(d.prompt))};
 frame(.45);
 const count=verify(game.root);
 const testMotion=(id,move)=>{
   const {duration}=arcAt(id,move,0);
   for(let j=0;j<20;j++){
     const dt=j*.051;
     const y=k=>arcAt(id,move,1.171+duration*(dt+k)).y;
     const gravity=(y(.001)-2*y(0)+y(-.001))/(duration*.001)**2;
     assert(Math.abs(gravity+9.81)<.00001);
   }
 };
 let clearance=10,nearest=10,track,close,steps=0;
 const pt=V(),other=V();
 for(let i=0;i<27;i++){
   const keys=[i%3,(Math.floor(i/3)+i)%3,(Math.floor(i/9)+i)%3];
   bus.length=0;
   for(const [j,key] of keys.entries()){
     testMotion(j,key);answered(d.choose(key,t));frame(.113);
   }
   const check=i===0||i===1||i===2;
   let j=0;
   while(d.choices[0]!=='Encore'){
     frame(check?1/24:.078);
     assert(j++<400);
     if(!check)continue;
     for(const [k,skin] of pod.entries()){
       const {position}=skin.geometry.attributes;
       for(let a=0;a<position.count;a+=17){
         skin.getVertexPosition(a,pt);skin.localToWorld(pt);steps++;
         const gap=pt.y-sand(pt.x,pt.z);
         if(gap<clearance){track=[k,j,pt.toArray()];clearance=gap}
         for(let b=0;b<3;b++)if(b!==k){
           other.set(0,0,.224);pod[b].localToWorld(other);
           if(nearest>pt.distanceTo(other)){nearest=pt.distanceTo(other);close=[k,b,j,keys,pt.toArray()]}
         }
       }
     }
   }
   assert.equal(bus.filter(x=>x[2]).length,6);
   assert.deepEqual(bus.filter(x=>!x[2]).map(x=>x[1]),[0,1,0,1,2]);
   answered(d.choose(2,t));
 }
 console.log(count,'faces across the pod,',steps,'contact checks. Minimum clearance',clearance.toFixed(3),'m, nearest calf centre',nearest.toFixed(3),'m.',track,close);
 assert(clearance>0&&nearest>.337);
 for(const i of [1,2,0])answered(d.choose(i,t));
 frame(1.7);answered(d.choose(1,t));frame(7.12);
 assert.equal(d.choices[1],'Speed up');
 answered(d.choose(1,t));frame(5.43);
 assert.equal(d.choices[0],'Encore');
}
