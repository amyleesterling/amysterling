// The yarn on the fence and on the three animated collars uses the
// same pattern. Test fitting, changes of colour, travel and recovery.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
registerHooks({resolve(n,ctx,next){
 if(n==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(n,ctx);
}});
const T=await import('three'),V=(...a)=>new T.Vector3(...a);
const fake=new Proxy({},{get:()=>()=>fake});
const stash=new Map();
globalThis.localStorage={setItem:(k,v)=>stash.set(k,v),getItem:k=>stash.get(k),removeItem:k=>stash.delete(k)};
globalThis.document={createElement:()=>({getContext:()=>fake})};
const {height}=await import('../cloudberry-plan.js');
const {cotton}=await import('../cotton-hills.js');
const eye=V(46,height(46,22)+1.53,22),ray=new T.Raycaster();
const key='cloudberry.cotton-hills.scarf.1';
for(const low of [true,false]){
  let t=52,observed=0;
  function make(){
    const parent=new T.Group();
    const toys=cotton(parent,low);
    const tick=(dt=.05)=>{t+=dt;toys.tick(t,eye);parent.updateMatrixWorld(true)};
    const loom=parent.getObjectByName('Six wool squares');
    const scarves=parent.getObjectsByProperty('name','Knitted scarf');
    assert.equal(scarves.length,3);
    for(const collar of scarves){
      assert.equal(collar.parent.name,'Neck');
      assert.equal(loom.material.map,collar.material.map);
    }
    toys.gamePlay.focus(true);
    tick();
    const press=i=>{assert(toys.gamePlay.choose(i,t)?.game);tick(.14)};
    return {parent,toys,loom,tick,scarves,press};
  }
  stash.set(key,'{');
  for(const design of [0,1,2]){
    const {parent,toys,loom,tick,scarves,press}=make();
    const {gamePlay:ui}=toys;
    assert.equal(ui.choices[0],'Hearts');
    press(design);
    const order=[0,2,1,1,0,2];
    for(const i of order)press(i);
    assert.equal(ui.choices[0],'Wear it');
    const a=loom.localToWorld(V(-3.151,.32,.048));
    ray.set(eye,a.clone().sub(eye).normalize());
    const edit=toys.touch(ray,t);
    assert.match(edit.text,/square 1/);
    order[0]=1;
    press(0);
    assert.deepEqual(JSON.parse(stash.get(key)),{pattern:design,colors:order});
    for(let i=0;i<198;i++){
      tick(1/30);
      for(const scarf of scarves){
        assert(scarf.visible);
        const p=scarf.getWorldPosition(V()),tip=scarf.parent.getObjectByName('Scarf ends');
        assert(tip.visible&&Number.isFinite(tip.rotation.z));
        const dist=p.distanceTo(tip.getWorldPosition(V()));
        assert(dist>.3&&dist<.6);
        observed++;
      }
    }
    const travel=make();
    assert.equal(travel.toys.gamePlay.choices[0],'Take it off');
    assert(travel.scarves.every(x=>x.visible));
    travel.press(1);assert.equal(JSON.parse(stash.get(key)).pattern,(design+1)%3);
    travel.press(2);assert(!stash.has(key));
  }
  stash.set(key,JSON.stringify({pattern:2,colors:[1,1,1,1,2,-1]}));
  assert.equal(make().toys.gamePlay.choices[0],'Hearts');
  console.log((low?'Mobile':'Desktop')+' · tested all patterns, touch editing, saved scarves and '+observed+' collar poses.');
}
