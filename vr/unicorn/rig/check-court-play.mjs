// Node 22.15+. Exercise both modes of input against the live region,
// registered camera positions and moving rigs. No browser or network.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,ctx,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,ctx);
}});
const noop=()=>{},gradient=()=>({addColorStop:noop});
const canvas=new Proxy({createRadialGradient:gradient,createLinearGradient:gradient},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement(tag){assert.equal(tag,'canvas');return {getContext:()=>canvas}}};
const T=await import('three');
const {court}=await import('../court.js');
const {trailRide}=await import('../gallop.js');
const {clear}=await import('../court-plan.js');
const {seats}=await import('../court-company.js');
const {brushes}=await import('../court-atelier.js');
const {stools}=await import('../court-perches.js');
const V=(...a)=>new T.Vector3(...a),v=V();
const line=t=>assert(typeof t==='string'&&t.length>0&&t.length<=80,t);
const checks=[.405,.47,.681,.824,1,1.778];
const find=(o,name)=>{const q=o.getObjectByName(name);assert(q,'Missing '+name);return q};

function sweep(r,scene){
  for(const p of [...brushes,...stools])assert(!r.clear(p.x,p.z));
  for(const [x,z] of seats)assert(!r.clear(x,z));
  let n=0,frames=0,clearance=10;
  const lamps=[0,1,2].map(i=>find(scene,'Riddle '+i).parent);
  for(const route of r.routes)for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[a,b]=route[i];
    for(let j=0;j<=40;j++){
      const u=x+(a-x)*j/40,w=z+(b-z)*j/40;
      assert(r.clear(u,w,.55),'Route blocked at '+[u,w]);n++;
    }
  }
  for(const [x,z,yaw,radius] of [[-1.48,-3.61,.89,5.65],[-2.7,-5.4,-2.36,6.81]]){
    const pivot=new T.Group();pivot.position.set(x,0,z);
    const pony={id:'sprinkles',pivot,yaw,pony:{height:2.411,update:noop}};
    const ride=trailRide(pony,0,r),camera=new T.PerspectiveCamera(),look=V();
    for(let t=0;t<ride.duration;t+=.097){
      ride(t);
      const {x,y,z}=pivot.position;
      assert(r.clear(x,z,.617),'Pony blocked at '+[x,z]);
      look.set(x,y+2.411*.64,z);
      const a=pony.yaw+.08;
      ride.follow(camera,a,.13,radius,look);
      look.add(v.set(.57*Math.sin(a),.02,.57*Math.cos(a)));
      const near=Math.abs(camera.position.x+30.14)<7.44&&Math.abs(camera.position.z-8)<4;
      if(near)r.tick(t,camera.position,null);
      for(let j=1;j<=10;j++){
        v.lerpVectors(look,camera.position,j*.1);
        if(clear(v.x,v.z,.17))assert(r.clear(v.x,v.z,.17),'New obstruction at '+[v.x,v.z]);
        if(near)for(const lamp of lamps){
          const p=lamp.position;
          const d=Math.hypot(v.x-p.x,v.z-p.z);
          const silk=Math.hypot(Math.max(0,d-.738),Math.max(0,Math.abs(v.y-p.y)-.668));
          const tassel=Math.hypot(Math.max(0,d-.191),Math.max(0,Math.abs(v.y-p.y+.816)-.211));
          clearance=Math.min(clearance,silk,tassel);
        }
      }
      frames++;
    }
  }
  assert(clearance>.311,'Lantern clearance '+clearance);
  console.log(clearance.toFixed(3)+'m lantern clearance, '+n+' route samples, '+frames+' mounted poses with two trailing camera distances');
}
function rigCheck(scene,move,game,now){
  const mesh=find(scene,'Pomelo'),head=find(mesh,'Head');
  assert(mesh.isSkinnedMesh);
  const {skinWeight:w,skinIndex:links,position:p}=mesh.geometry.attributes;
  const samples=[],floor=stools.map(p=>mesh.parent.worldToLocal(p.clone()));
  const paws=[find(mesh,'Paw -1'),find(mesh,'Paw 1')];
  const tip=find(mesh,'Ring 10');
  let maxWrist=0,deep=0;
  for(let i=0;i<w.count;i++){
    const bone=mesh.skeleton.bones[links.getX(i)];
    assert(bone&&Math.abs(w.getX(i)+w.getY(i)-1)<.0001);
    if(i%5===0&&bone.name.startsWith('Ring '))samples.push(i);
  }
  for(const [i,duration] of [[0,4.11],[2,4.13],[1,4.11],[0,8.23],[1,4.53],[2,.1]]){
    const t=now(),action=game.choose(i,t);line(action.text);
    const fruit=find(scene,['Blue plum','Peach','Pear'][i]);
    const eating=action.text.includes('treat')||action.text.includes('Pear!')||action.text.includes('plum!');
    for(let j=0;j<duration;j+=1/19){
      move(1/19);
      mesh.updateWorldMatrix(true,true);mesh.skeleton.update();
      if(eating&&j>=1.71&&j<2.86){
        const q=fruit.getWorldPosition(V());
        for(const paw of paws)maxWrist=Math.max(maxWrist,paw.getWorldPosition(v).distanceTo(q));
      }
      for(const k of samples){
        mesh.applyBoneTransform(k,v.fromBufferAttribute(p,k)).applyMatrix4(mesh.matrix);
        for(const q of floor)if(v.y<q.y&&(v.x-q.x)**2+((v.z-q.z)/1.174)**2<.588**2)deep=Math.max(deep,q.y-v.y);
      }
      if(duration===8.23&&j>=2&&j<6){
        const tail=mesh.worldToLocal(tip.getWorldPosition(v));
        assert(tail.z>.321&&Math.abs(tail.x)<.13,'Tail did not curl');
        assert(find(head,'Lid -1').rotation.x>1.02);
      }
    }
  }
  assert(maxWrist>.11&&maxWrist<.223,'Pomelo lost a treat at '+maxWrist);
  assert(deep<.009,'Tail penetrated a table by '+deep);
  console.log(mesh.skeleton.bones.length+' Pomelo joints, '+Math.round(1000*maxWrist)+'mm maximum wrist to fruit centre, '+Math.round(deep*1000)+'mm table penetration');
}
function test(low){
  const scene=new T.Scene(),eye=V(),palace=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());
  const r=court(scene,{props:{sakura:new T.Texture(),palace},grass:new T.Texture(),sky:new T.Texture(),low});
  if(low)sweep(r,scene);
  assert.deepEqual(Object.keys(r.activities).sort(),['dragon','fans','moon','pagoda']);
  let t=1,site,g,peak=0;
  function advance(dt){
    t+=dt;r.tick(t,eye,null,.5);scene.updateMatrixWorld(true);
  }
  function jump(id){
    g?.focus?.(false,t);
    site=r.sites.find(q=>q.id===id);
    g=r.activities[id];
    const [x,z]=site.entry;
    assert(r.clear(x,z,1.33),'No room at '+id);
    eye.set(x,r.floor(x,z)+1.53,z);
    advance(21);
    assert(r.perform(id,t).hz,'Lost original '+id);
    advance(.917);
    if(g)line(g.title);
  }
  function visible(name,p=V()){
    const o=typeof name==='string'?find(scene,name):name;
    const at=o.localToWorld(p.clone());
    for(const aspect of checks){
      const [x,z]=site.aim;
      const c=new T.PerspectiveCamera(aspect<.82?64:45,aspect,.035,400);
      c.zoom=aspect<.68&&site.portraitLens?site.portraitLens:site.lens??(aspect<.82?.77:.79);
      c.position.copy(eye);
      c.rotation.set(-site.pitch,-Math.atan2(x-eye.x,eye.z-z),0,'YXZ');
      c.updateProjectionMatrix();c.updateMatrixWorld(true);
      const ndc=at.clone().project(c);
      const span=Math.max(Math.abs(ndc.x),Math.abs(ndc.y));
      peak=Math.max(peak,span);
      assert(span<.922&&ndc.z<1,o.name+' outside '+site.id+' at '+aspect+' '+ndc.toArray());
    }
    return at;
  }
  function valid(action){
    line(g.prompt);line(action.text);
    assert(g.choices.length&&g.choices.length<=3&&g.choices.every(n=>n&&n.length<=16));
    if(action.hz)assert(action.at.isVector3&&action.notes.length>0);
    return action.text;
  }
  function tap(target,p=V(),arm=0){
    const at=visible(target,p);
    const start=eye.clone().add(V(.229*arm,arm?-.263:0,.03));
    const q=r.touch(new T.Raycaster(start,at.sub(start).normalize()),t);
    assert(q?.text,'Missed '+target);
    if(g){assert(q.game,q.text);return valid(q)}
    return q.text;
  }
  function press(i){return valid(g.choose(i,t))}
  jump('pagoda');
  assert(tap('Head',V(),1).includes('scratch'));
  advance(2.34);
  for(const n of ['Blue plum','Peach','Pear'])visible(n);
  rigCheck(scene,advance,g,()=>t);
  assert(tap('Pear',V(),-1).includes('Pear!'));
  jump('moon');
  assert(tap('Riddle 0',V(),-1).includes('Try'));
  for(const order of [[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2],[0,1,2]]){
    for(const [k,i] of order.entries()){
      advance(1.67);
      const text=tap('Riddle '+i,V(),k%2?1:-1);
      assert(text.includes(k===2?'parade':'found'),text);
    }
    assert.equal(g.choices[1],'Firefly parade');
    advance(1.12);
    assert(find(scene,'Floating wishes').visible&&find(scene,'Glow worm parade').count>50);
    press(1);press(0);
  }
  jump('fans');
  const leaf=find(scene,'Blossom fan 2'),geometry=leaf.geometry;
  const point=(u,v)=>{
    const stride=geometry.parameters.widthSegments+1;
    return V().fromBufferAttribute(geometry.attributes.position,v*stride+Math.floor(u*(stride-1)));
  };
  const old=leaf.material.map.version;
  assert(tap('Brush 1',V(0,.924,0),-1).includes('Moonlight'));
  advance(1.271);
  press(0);advance(.314);
  tap(leaf,point(.311,2),1);advance(.711);
  tap(leaf,point(.71,1),-1);advance(.413);
  press(2);press(1);
  assert(g.choices.includes('Undo mark'));
  assert(leaf.material.map.version>=old+6,'Paint not uploaded');
  press(1);press(2);press(0);advance(2.11);
  assert(find(scene,'Dancing petals').visible);
  press(2);press(2);assert(g.choices.includes('Golden koi'));
  jump('dragon');
  g.focus(true,t);
  const spine=find(scene,'Jade dragon scales').skeleton.bones;
  let spacing=0;
  const wait=d=>{
    for(let j=0;j<d;j+=.071){
      advance(.071);
      for(let k=1;k<spine.length;k++){
        spacing=Math.max(spacing,Math.abs(spine[k].position.distanceTo(spine[k-1].position)-.763));
      }
    }
  };
  const drum=['Peony drum','Sun drum','Wave drum'];
  for(const n of drum)visible(n);
  assert(tap(drum[1],V(),1).includes('Here'));
  wait(1.61);assert(press(0).includes('another'));
  g.focus(false,t);wait(.97);
  assert(!g.choices.includes('Wave'));
  for(const [i,order] of [[1,0,2],[2,0,1,2,1],[0,1,2,0,2,1,0]].entries()){
    press(i);
    assert(press(0).includes('Wait'));
    for(const [j,n] of order.entries()){
      wait(j?3.01:1.77);
      const text=j===1?tap('Sun pearl'):tap(drum[n],V(),j%2?1:-1);
      assert(text.includes(j===order.length-1?'finish':'sent'),text);
    }
    wait(1.171);press(0);wait(2.194);press(1);wait(2.137);press(2);
  }
  assert(spacing<.003,'Stretching dragon spine '+spacing);
  jump('tea');
  for(const n of ['Sun lion','Rain lion'])assert(tap(n,V(0,1.54,.179)).includes('guardian'));
  jump('cranes');
  for(const n of ['Pollen','Biscuit'])assert(tap(n,V(0,.761,.199)).includes('baby'));
  console.log((low?'Mobile':'Desktop')+' · 4 games, 6 riddles, 3 rallies, '+Math.round(spacing*1000*100)/100+'mm dragon spacing error, maximum target projection '+peak.toFixed(3));
}
test(true);test(false);
delete globalThis.document;
