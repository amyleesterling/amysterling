// Surface-local ornaments and a small editable history. The bridge and
// the visitor remain independent of the castle's stored coordinate frame.
import * as T from 'three';
import {V} from '../cretaceous/field.js';
import {mould,names,prizeOffset} from './shell-sculpt.js?v=queen60';
import {lustre} from './goldsmith.js?v=harp59';
import {trophies} from './echo-score.js?v=harp59';

export const storageKey='vale.sand-palace.1',capacity=48;
export const sizes=[.071,.092,.119,.15,.184];
const {abs,PI}=Math;
const natural=(n,len)=>Number.isInteger(n)&&n>=0&&n<len;
const point=(a,bound)=>Array.isArray(a)&&a.length===3&&a.every(x=>Number.isFinite(x)&&abs(x)<bound);
const valid=q=>q&&natural(q.id,names.length)&&natural(q.size,sizes.length)&&natural(q.spin,24)&&
  point(q.p,3.38)&&q.p[1]>.29&&point(q.n,1.01)&&abs(Math.hypot(...q.n)-1)<.01;
export function allowed(book=trophies){
  return new Set([...names.slice(0,prizeOffset).keys(),...book.unlocked().map(i=>i+prizeOffset)]);
}
export function loadPalace(storage=()=>localStorage){
  try{
    const state=JSON.parse(storage().getItem(storageKey));
    if(state&&natural(state.stage,5)&&natural(state.type,3)&&natural(state.banner,3)&&natural(state.stamp,names.length)&&
       Array.isArray(state.pieces)&&state.pieces.length<=capacity&&state.pieces.every(valid))return state;
  }catch{/* Some headsets block storage. */}
  return {type:0,banner:0,stage:0,stamp:0,pieces:[]};
}
export function savePalace(state,storage=()=>localStorage){
  try{storage().setItem(storageKey,JSON.stringify(state));return true}
  catch{return false}
}
const up=V(0,1,0),forward=V(0,0,-1);
export function setObject(pose,q){
  const normal=V(...q.n).normalize(),r=sizes[q.size];
  // Project world up into the wall, so a crown stays upright on either
  // side of a tower and on the sloped surfaces of a shell or turret.
  const right=(abs(normal.y)>.97?forward:up).clone().cross(normal).normalize();
  const basis=new T.Matrix4().makeBasis(right,normal.clone().cross(right),normal);
  pose.position.set(...q.p).addScaledVector(normal,-r*.053);
  pose.quaternion.setFromRotationMatrix(basis);
  pose.rotateZ(-q.spin*PI/12);pose.scale.setScalar(r);
  pose.updateMatrix();
  return pose;
}

// Keep an index table beside each instanced mould. Repainting the same
// location selects the existing piece instead of stacking coplanar copies.
export function inlays(root,low,initial=[]){
  let items=initial.slice(),current=-1;
  const undo=[],batches=new Map(),pose=new T.Object3D(),mat=lustre();
  function batch(id){
    if(batches.has(id))return batches.get(id);
    const geo=mould(id,low,true),mesh=new T.InstancedMesh(geo,mat,capacity);
    mesh.count=0;mesh.name=names[id]+' · palace decoration';
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    // Use the sculpt's actual extent about its pin. The bounds include
    // points of stars, ribbon tails and the full depth of cut gemstones.
    const vertex=V(),origin=V(0,0,.053);
    let bound=0;
    for(let i=0;i<geo.attributes.position.count;i++){
      vertex.fromBufferAttribute(geo.attributes.position,i);
      bound=Math.max(bound,vertex.distanceToSquared(origin));
    }
    const entry={mesh,slots:[],extent:Math.sqrt(bound)};
    root.add(mesh);batches.set(id,entry);
    return entry;
  }
  function refresh(){
    for(const {mesh,slots} of batches.values()){
      mesh.count=0;slots.length=0;
    }
    for(const [i,q] of items.entries()){
      const {mesh,slots}=batch(q.id);
      slots.push(i);
      mesh.setMatrixAt(mesh.count,setObject(pose,q).matrix);
      mesh.setColorAt(mesh.count,new T.Color().setScalar(current===i?1.747:1));
      mesh.count++;
    }
    for(const {mesh} of batches.values()){
      mesh.visible=!!mesh.count;
      if(!mesh.count)continue;
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
      mesh.computeBoundingSphere();
    }
    ring.visible=current>=0;
    if(current>=0){
      const q=items[current];
      setObject(ring,q);
      ring.scale.multiplyScalar(1.21);
      ring.translateZ(.034);
    }
  }
  const ring=new T.Mesh(new T.TorusGeometry(1,.044,7,46),
    new T.MeshBasicMaterial({color:0xffff9b,transparent:true,depthWrite:false}));
  ring.name='Selected treasure';root.add(ring);
  function select(index=-1){
    current=index>=0&&index<items.length?index:-1;
    refresh();
  }
  function apply(next,index=-1){
    if(undo.length>=capacity)undo.shift();
    undo.push(items);items=next;
    select(index);return true;
  }
  function put(item,j=current){
    if(!valid(item))return 'spot';
    if(j<0&&items.length===capacity)return 'full';
    const p=V(...item.p);
    const reach=sizes[item.size]*batch(item.id).extent;
    if(p.y-reach<.413)return 'spot';
    const conflict=items.some((other,i)=>i!==j&&
      p.distanceTo(V(...other.p))<reach+sizes[other.size]*batch(other.id).extent+.002);
    if(conflict)return 'near';
    if(j===-1)return apply(items.concat(item));
    const copy=items.slice();
    copy[j]=item;
    return apply(copy,j);
  }
  function hit(ray,wall){
    let result=-1,depth=wall+.011;
    for(const {mesh,slots} of batches.values())if(mesh.count){
      mesh.updateWorldMatrix(true,false);
      const item=ray.intersectObject(mesh,false)[0];
      if(item&&item.distance<depth){depth=item.distance;result=slots[item.instanceId]}
    }
    return result;
  }
  refresh();
  return {
    select,hit,put,
    get selected(){return items[current]},
    get pieces(){return items},
    get canUndo(){return undo.length>0},
    get length(){return items.length},
    resize(delta){
      if(!items[current])return;
      const size=items[current].size+delta;
      if(!natural(size,sizes.length))return 'limit';
      return put({...items[current],size});
    },
    turn(){return put({...items[current],spin:(items[current].spin+1)%24})},
    erase(){return apply(items.filter((q,i)=>i!==current))},
    back(){
      if(!undo.length)return false;
      items=undo.pop();select();return true;
    },
    reset(next=[]){undo.length=0;items=next.slice();select()},
    frame(t){
      if(current>=0)ring.material.opacity=.76+.219*Math.sin(t*4.23);
    }
  };
}
