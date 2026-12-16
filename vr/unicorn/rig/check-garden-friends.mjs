// Run with Node 22.15+ from any working directory, without network or npm.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';

registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,context);
}});
const noop=()=>{};
const ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(obj,key)=>obj[key]??noop});
globalThis.document={createElement(tag){assert.equal(tag,'canvas');return {getContext:()=>ctx}}};
const T=await import('three');
const {gardenFriends}=await import('../garden-friends.js');
const {strolls,strollAt}=await import('../garden-walk.js');
const {sites}=await import('../estate-plan.js');
const V=(...a)=>new T.Vector3(...a);
for(const low of [true,false]){
  for(const id of [1,4]){
    const parent=new T.Group(),root=new T.Group(),site=sites[id];
    parent.position.set(0,34,-222);parent.add(root);root.position.set(site.x,0,site.z);
    const activity=gardenFriends(id,root,low),ui=activity.gamePlay;
    const eye=V(site.entry[0]-site.x,1.55,site.entry[1]-site.z),camera=new T.PerspectiveCamera(64,1,.035,369);
    const localToWorld=p=>p.clone().add(parent.position).add(root.position);
    let t=2;
    const find=name=>{const m=root.getObjectByName(name);assert(m,name);return m};
    const tick=(dt=0)=>{
      t+=dt;
      activity.tick(t,eye,-1,camera);
      parent.updateMatrixWorld(true);
      assert(ui.prompt.length<=80&&ui.choices.length===3&&ui.choices.every(k=>k.length<=16));
    };
    const target=(name,offset=V())=>{
      const m=find(name);return m.localToWorld(offset);
    };
    const press=i=>{
      const outcome=ui.choose(i,t);
      assert(outcome?.text&&outcome.game);
      return outcome.text;
    };
    function tap(name,offset){
      const origin=localToWorld(eye);
      const dir=target(name,offset).sub(origin).normalize();
      const ray=new T.Raycaster(origin,dir,0,25),meshes=[];
      root.traverseVisible(n=>{if(n.isMesh)meshes.push(n)});
      const nearest=ray.intersectObjects(meshes,false)[0];
      const toy=nearest?.object?.userData.playToy;
      assert(toy,name+' obstructed by '+nearest?.object.name);
      const action=toy(t,nearest,ray);assert(action?.game&&action.text);
      return action.text;
    }
    function sightline(name,offset=V()){
      const world=target(name,offset);
      for(const aspect of [.462,1.78]){
        const leg=strolls.findIndex(q=>q.site===id);
        const shot=strollAt(leg,strolls[leg].seconds,aspect);
        for(const guided of [false,true]){
          camera.aspect=aspect;
          if(guided){
            camera.fov=shot.fov;
            camera.position.copy(shot.pos).add(parent.position);
            camera.lookAt(shot.aim.clone().add(parent.position));
          }else{
            camera.fov=64;camera.position.copy(localToWorld(eye));
            camera.rotation.set(id===1?.076:.062,0,0,'YXZ');
          }
          camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
          const p=world.clone().project(camera);
          assert(Math.max(Math.abs(p.x),Math.abs(p.y))<.996&&p.z<1,name+' outside '+aspect+' '+p.toArray());
        }
      }
    }
    tick();
    let tris=0;
    root.traverse(m=>{
      if(!m.geometry)return;
      const g=m.geometry;
      tris+=(g.index?.count||g.attributes.position.count)/3;
      assert(Object.values(g.attributes).every(a=>a.array.every(Number.isFinite)),m.name);
    });
    assert(tris<44000);
    if(id===1){
      sightline('Bramble',V(0,.447,.217));
      assert.match(tap('Bramble',V(0,.443,.221)),/unrolls/);
      tick(1.524);assert.match(press(0),/water/);
      for(let j=0;j<48;j++)tick(.047);
      const tip=target('Button nose'),water=target('A saucer of water',V(0,.11,0));
      assert(Math.abs(tip.y-water.y)<.097);
      assert(tip.distanceTo(water)<.137);
      tick(2.5);press(1);tick(1.412);assert(find('A tickly petal').visible);
      tick(2.5);press(2);tick(2.91);
      const m=find('Bramble'),point=V();
      let h=Infinity;
      for(let i=0;i<m.geometry.attributes.position.count;i+=3){
        point.fromBufferAttribute(m.geometry.attributes.position,i);
        m.applyBoneTransform(i,point);h=Math.min(h,point.y);
      }
      assert(h>-.061,'below ground '+h);
    }else{
      for(const name of ['Monarch','Blue morpho','Birdwing']){
        const caseName=name+' chrysalis';
        sightline(caseName,V(0,-.467,0));
        assert(tap(caseName,V(0,-.461,0)).includes(name));
        tick(1.12);assert(matchWings(name)<.37);
        tick(2.94);assert(matchWings(name)>.961);
        assert.match(press(0),/flight/);
        tick(7.21);assert.match(press(1),/closely/);
        tick(2.011);assert(target(name).distanceTo(localToWorld(eye))<3.27);
        tick(5.117);press(2);tick(1.07);assert(!find(name).visible);
      }
      function matchWings(name){return find(name).getObjectByName('Forewing').scale.x}
    }
    console.log(site.title,low?'mobile':'desktop','✓ play, taps, free and guided sightlines');
    eye.set(0,1,68);tick(1.43);assert(root.children.every(o=>!o.visible));
  }
}
