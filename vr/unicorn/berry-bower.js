import * as T from 'three';
import {V,TAU,group} from '../cretaceous/field.js';
import {basket,height} from './cloudberry-plan.js?v=tart41';
import {s,lerp} from './upland-plan.js?v=swan13';
import {thicket,cloudberries} from './berry-thicket.js?v=rooted57';
import {hamper} from './berry-garland.js?v=pomelo49';
const {sin,cos,PI,hypot,max}=Math;

const rows=[
  ['Left patch','Right patch','Fill basket'],
  ['Wild roses','Buttercups','Violets'],
  ['Coral bow','Teal bow','Honey bow'],
  ['New flowers','New bow','Pick again']
];
const hints=[
  'Tap the golden berries or pick a patch. Can you fill the basket?',
  'Our basket is full! Which flowers shall we wind around the handle?',
  'The flowers are in place. Pick a little bow to tie them on.',
  'Your basket is ready! Change the decorations or pick a fresh batch.'
];
const halfway='There’s room for a few more. Try the other patch!';
const notes=[[1,1.25,1.5],[1,1.333,1.5,2],[1.5,1.25,1.5,2],[1,1.26,1.5,2,2.5,2]];

export function berryBower(parent,low,settings={}){
  const root=group(parent);root.name='Berry Bower';
  const art={...settings,low,state:settings.state||{clock:{value:0}}};
  const fruit=thicket(root,low,art),mesh=cloudberries(root,low,fruit,art);
  const x=basket[0],z=basket[1],target=V(x,height(x,z),z);
  const holder=group(root,x,target.y,z);
  holder.rotation.y=Math.atan2(-41-x,-24-z);
  const basketMesh=hamper(holder,art);
  art.press?.(x,z,1.399,.94);
  const tmp=new T.Object3D(),world=V(),offset=V();
  const axis=V(cos(holder.rotation.y),0,-sin(holder.rotation.y));
  const along=node=>offset.copy(node.at).sub(target).dot(axis);
  const order=[...fruit].sort((a,b)=>along(a)-along(b));
  // Alternate from outside to inside across both sides of the path.
  const mixed=order.map((_,i)=>order[i%2?order.length-1-(i>>1):i>>1]);
  let spots=0,stage=0,last=-99,focused=false,settled=false;
  const cue=()=>!stage&&spots?halfway:hints[stage];
  const location=i=>{
    if(!i)return V(x,target.y+.654,z);
    i--;
    const row=i<8?0:i<12?1:2,j=i-(row===1?8:0),a=j*TAU/[8,4,1][row]+row*.71;
    const p=V([.543,.241,0][row]*sin(a),.646+.167*row,[.353,.211,0][row]*cos(a));
    return p.applyQuaternion(holder.quaternion).add(target);
  };
  function pick(f,t){
    settled=false;f.launch=t;f.end=location(spots++);last=max(t,last);
    if(spots===14)stage=1;
  }
  function gather(t,index,magic=false){
    const count=index===2?14:7;
    let n=0;
    for(let j=0;j<fruit.length&&spots<14&&n<count;j++){
      const f=index===2?mixed[j]:order[index===0?j:order.length-1-j];
      if(f.launch<0)pick(f,t+n++*(magic?.217:.137));
    }
  }
  function clear(t){
    spots=0;last=-99;stage=0;settled=false;basketMesh.reset();
    for(const f of fruit)if(f.launch>=0){f.grown=t;f.launch=-99}
  }
  function update(t){
    if(!focused&&spots&&t-last>10.22)clear(last+10.22);
  }
  function event(hz,at=target.clone().add(V(0,.81,0))){
    return {at,hz,notes:notes[stage],game:true,text:cue()};
  }
  function choose(i,t){
    if(!rows[stage]?.[i])return;
    if(!stage)gather(t,i);
    else if(stage===3){
      if(i===2)clear(t);
      else stage=i+1;
    }else{
      basketMesh.choose(stage,i,t);stage++;
    }
    last=max(last,t);
    return event([392,440,523][i]);
  }
  // The original one-touch collection remains available outside the
  // workshop. An open workshop keeps its basket until the visitor leaves.
  function play(t){
    update(t);gather(t,2,true);
    return {at:target.clone().add(V(0,1.11,0)),hz:392,notes:[1,1.25,1.5,2,1.5,2]};
  }
  const gamePlay={
    title:'Berry basket',
    get prompt(){return cue()},
    get choices(){return rows[stage]},
    focus(active,t){
      if(active)update(t);
      else if(spots)last=max(last,t);
      focused=active;
    },
    choose
  };
  function touch(ray,t){
    if(!root.visible)return;
    update(t);
    if(focused){
      const trim=basketMesh.touch(ray,stage);
      if(trim>=0)return choose(trim,t);
    }
    const hit=ray.intersectObject(mesh,false)[0];
    if(hit?.distance<15&&spots<14){
      const f=fruit[hit.instanceId];
      if(f.launch<0){
        pick(f,t);return event(330+16*spots,f.at);
      }
    }
    if(ray.intersectObject(basketMesh.body,true)[0]?.distance<12){
      if(focused)return stage?event(392):choose(2,t);
      return play(t);
    }
  }
  function tick(t,eye){
    root.visible=hypot(eye.x+49,eye.z+26)<(low?28:43);
    if(!root.visible)return;
    update(t);basketMesh.tick(t,focused?stage:0);
    if(settled&&(focused||!spots||t-last<9.23))return;
    let moving=false;
    for(let i=0;i<fruit.length;i++){
      const f=fruit[i],time=t-f.launch;
      const u=f.launch<0?0:s(time,0,1.29),arc=sin(PI*u);
      world.copy(f.at).lerp(f.end,u);
      world.y+=arc*(1.347+.38*cos(i))+.044*max(0,sin((time-1.29)*12))*(1-s(time,1.29,1.69))*u;
      world.x+=arc*.75*sin(i);world.z+=arc*.67*cos(i);
      const shrink=focused||f.launch<0?1:1-s(t-last,9.24,10.2);
      const grow=f.grown===undefined?1:s(t-f.grown,0,.71);
      if(grow<1||f.launch>=0&&(time<1.69||shrink<1))moving=true;
      tmp.position.copy(world);tmp.rotation.set(arc*.63,f.az+TAU*u,arc*.48);
      tmp.scale.setScalar(max(.001,lerp(f.size,1,u)*shrink*grow));
      tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;
    // Fruit flies outside the original shrub bounding sphere.
    mesh.boundingSphere=null;settled=!moving;
  }
  return {play,gamePlay,touch,tick};
}
