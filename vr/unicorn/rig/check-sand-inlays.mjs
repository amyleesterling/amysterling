// Real stamp surfaces, capacity, local saves, music prizes and editing.
// No model downloads or browser required.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,ctx,next){
 if(id==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(id,ctx);
}});
const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const T=await import('three');
const {inlays,allowed,capacity,storageKey,loadPalace,savePalace}=await import('../sand-inlays.js');
const {mould,names,prizeOffset}=await import('../shell-sculpt.js');
const {jewelPrizes,scorebook,trophyKey}=await import('../echo-score.js');
const {polishes,V}=await import('../coast-jewels.js');
const {sandPalace}=await import('../sand-palace.js');
const map=new Map();
const vault=()=>({getItem:key=>map.get(key),setItem:(k,v)=>map.set(k,v)});
const blocked=()=>{throw Error('Storage unavailable')};
const blank=loadPalace(blocked);
assert.equal(savePalace(blank,blocked),false);
assert.equal(names.length,22);
assert.equal(new Set(names).size,names.length);
const book=scorebook(vault);
assert.equal(allowed(book).size,prizeOffset);
for(const [j,[bank,i]]of jewelPrizes.entries()){
 map.set(trophyKey,JSON.stringify({bank,run:book.run,top:[]}));
 book.load();assert(allowed(book).has(i+prizeOffset));
 assert.equal(allowed(book).size,prizeOffset+j+1);
}
for(const low of [true,false]){
 const root=new T.Group(),tray=inlays(root,low);
 let faces=0;
 for(let id=0;id<names.length;id++){
   const item={id,p:[0,.986,0],n:[0,0,1],size:2,spin:0};
   const label=names[id],g=mould(id,low),a=g.attributes.position;
   assert(g.index.array.every(i=>i<a.count));
   faces+=g.index.count/3;
   for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite),label);
   const radius=g.boundingBox.getSize(V());
   assert(Math.abs(Math.max(radius.x,radius.y)-1.96)<.0001&&radius.z>.21,label);
   const center=id===7||id===13?.3:0;
   const ray=new T.Raycaster(V(0,center,-1),V(0,0,1));
   const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));
   const front=ray.intersectObject(mesh,false);
   const pinned=mould(id,low,true),pin=pinned.attributes.position;
   const tip=pin.getZ(pin.count-1);
   assert(front.length&&front[0].point.z<tip&&tip<front.at(-1).point.z,label+' mounting post');
   assert(pinned.boundingBox.min.z<-.1);
   assert.equal(tray.put(item),true);
   assert.equal(tray.put(item),'near');
   tray.select(0);
   assert.equal(tray.resize(1),true);assert.equal(tray.resize(1),true);
   assert.equal(tray.resize(1),'limit');
   for(let i=0;i<24;i++)assert.equal(tray.turn(),true);
   assert.equal(tray.selected.spin,0);
   assert.equal(tray.put({...tray.selected,p:[-.1,1,1],n:[1,0,0]}),true);
   root.updateMatrixWorld(true);
   assert.equal(tray.hit(new T.Raycaster(V(2.5,1+.184*center,1),V(-1,0,0)),3),0);
   assert(tray.erase());assert.equal(tray.length,0);
   assert(tray.back());assert.equal(tray.length,1);
   tray.reset();assert(!tray.canUndo);
 }
 assert.equal(root.children.length,names.length+1);
 const scene=new T.Group();
 map.delete(storageKey);
 const opts={low,sand:new T.Texture(),normal:new T.Texture(),palaceStorage:vault,echoes:book};
 const game=sandPalace(scene,opts,polishes()),r=game.root,q=game.gamePlay;
 const eye=r.localToWorld(V(0,1.59,5));
 game.tick(.2,eye);q.choose(0,1);q.choose(1,2);q.choose(2,3);game.tick(6,eye);
 scene.updateMatrixWorld(true);
 assert.equal(loadPalace(vault).pieces.length,6);
 // Fill real winding walls from all four sides, including the far side.
 for(let j=0;j<16&&loadPalace(vault).pieces.length<capacity;j++){
   const a=2.4*j,dx=Math.sin(a),dz=Math.cos(a);
   for(let x=-1.35;x<1.4;x+=.342)for(let y=.61;y<2.4;y+=.312){
     const o=r.localToWorld(V(dx*4+x*dz,y,dz*4-x*dx));
     const d=V(-dx,0,-dz).transformDirection(r.matrixWorld);
     game.touch(new T.Raycaster(o,d),6.2);
     if(q.readout?.editing)q.choose(4,6.3);
     if(!q.readout){q.choose(2,6.45);game.tick(6.5,eye)}
   }
 }
 const saved=loadPalace(vault);
 assert.equal(saved.pieces.length,capacity);
 const full=inlays(new T.Group(),low,saved.pieces);
 assert.equal(full.put(saved.pieces[0]),'full');
 assert.equal(full.put({...saved.pieces[0],id:27}),'spot');
 full.select(2);assert(full.turn());assert.equal(full.length,capacity);
 assert(q.choose(0,7));assert.equal(loadPalace(vault).stage,4);
 const reload=sandPalace(new T.Group(),opts,polishes());
 assert.equal(reload.gamePlay.choices[2],'Decorate');
 reload.gamePlay.choose(2,22);assert.deepEqual(loadPalace(vault),saved);
 // Malformed or truncated local data must never prevent a new palace.
 for(const bad of [{stage:6},{type:5},{stamp:22},{banner:3},
   {pieces:saved.pieces.concat(saved.pieces[0])},{pieces:[{...saved.pieces[0],n:[0,0,0]}]}]){
   map.set(storageKey,JSON.stringify({...saved,...bad}));
   assert.deepEqual(loadPalace(vault),blank);
 }
 map.set(storageKey,'{"bad');assert.deepEqual(loadPalace(vault),blank);
 console.log({low,faces,treasures:names.length,placements:saved.pieces.length});
}
