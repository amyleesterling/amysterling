// World-space field station. The anchor is independent of the visitor.
// Hold in a fist and release to plant it. No hit on a menu button is
// needed for a direct grab, so the near and far interactions work alike.
import * as T from 'three';
import {beam} from './holo-art.js?v=glass1';
const V=()=>new T.Vector3(),clamp=T.MathUtils.clamp;
const fingers=['index','middle','ring','pinky'];
export function gesture(hand,out){
 const joints=hand.joints,w=joints?.wrist,b=joints?.['middle-finger-phalanx-proximal'];
 if(!w?.visible||!b?.visible)return;
 w.getWorldPosition(out.wrist);b.getWorldPosition(out.center);
 const len=out.wrist.distanceTo(out.center);
 if(len<.03||len>.2)return;
 out.center.lerp(out.wrist,.26);
 let spread=0,curl=0;
 for(const finger of fingers){
   const tip=joints[finger+'-finger-tip'];
   if(!tip?.visible)continue;
   const reach=out.wrist.distanceTo(tip.getWorldPosition(out.tip))/len;
   if(reach>(finger==='pinky'?1.26:1.48))spread++;
   else if(reach<1.12)curl++;
 }
 return spread===4?'open':curl>=3?'fist':spread>=3?'release':'between';
}
export function surveyPost(stand,rig,panel,bar){
 const feet=new T.Group();
 feet.name='Survey stake';feet.visible=false;stand.add(feet);
 const teal=new T.MeshBasicMaterial({color:0x86ffed,toneMapped:false});
 const steel=new T.MeshStandardMaterial({color:0x234046,roughness:.42,metalness:.24});
 const brass=new T.MeshStandardMaterial({color:0xd9a558,roughness:.36,metalness:.5});
 function tube(r,l,y,mat,r2=r){
   const m=new T.Mesh(new T.CylinderGeometry(r,r2,l,16),mat);
   m.position.y=y;feet.add(m);return m;
 }
 const pole=tube(.016,1,.5,steel,.022);
 tube(.043,.12,.064,steel,.063);tube(.045,.014,.119,brass);tube(.026,.024,.139,teal);
 const head=tube(.084,.061,.5,steel,.036),lens=tube(.073,.007,.54,teal);
 const light=beam(.91,.241);feet.add(light);
 const ring=new T.Mesh(new T.RingGeometry(.161,.172,40),new T.MeshBasicMaterial({color:0x80ffee,transparent:true,opacity:.85,depthWrite:false,toneMapped:false,side:T.DoubleSide}));
 ring.rotation.x=-Math.PI/2;ring.position.y=.022;feet.add(ring);
 const hitArea=tube(.105,1,.5,new T.MeshBasicMaterial({visible:false}));
 hitArea.name='Stake handle';
 const origin=V(),pivot=V(),offset=V(),local=V(),world=V(),target=V(),along=V(),delta=V(),spin=new T.Quaternion();
 const handState={center:V(),wrist:V(),tip:V()};
 let owner,mode,scale=1,near=false,ready=false,ground=0,erect=false;
 function set(key,y=0){
   if(mode===key)return;
   mode=key;ready=false;ground=y;clear();
 }
 function clear(pad){
   if(pad){pad.armed=false;pad.sinceOpen=-Infinity;pad.fist=false}
   if(pad&&pad!==owner)return;
   owner=null;
 }
 function pointAt(v){
   stand.rotation.set(0,Math.atan2(v.x-stand.position.x,v.z-stand.position.z),0);
 }
 function plant(){
   // The head of the stake stays below the glass at every height.
   const h=stand.position.y-ground;
   feet.position.y=-h;
   const base=Math.max(.21,h-.258);
   for(const p of [hitArea,pole]){p.position.y=base*.5;p.scale.y=base}
   head.position.y=base;lens.position.y=base+.034;light.position.y=base+.146;
   stand.updateWorldMatrix(true,true);
 }
 function move(v){
   delta.subVectors(v,origin);delta.y=0;
   const d=delta.length();if(d<.001)return;
   stand.position.copy(origin).addScaledVector(delta,clamp(d,.75,5.8)/d);
   stand.position.y=clamp(v.y,ground+.52,Math.max(ground+1.35,origin.y+.4));
   pointAt(origin);plant();
 }
 function place(listener,now,base=rig){
   const desired=base===rig&&!!mode&&!!rig.parent;
   if(!desired){
     if(erect||stand.parent!==base){
       base.add(stand);stand.position.set(0,0,0);stand.scale.setScalar(1);stand.rotation.set(0,0,0);
       feet.visible=erect=ready=false;clear();
     }
     return false;
   }
   listener.getWorldPosition(origin);
   if(!ready||stand.parent!==rig.parent){
     rig.parent.add(stand);stand.scale.setScalar(1);
     listener.getWorldQuaternion(spin);
     along.set(0,0,-1).applyQuaternion(spin);along.y=0;
     if(along.lengthSq()<.01)along.set(0,0,-1).applyQuaternion(rig.quaternion);
     along.normalize().applyAxisAngle(T.Object3D.DEFAULT_UP,.615);
     target.copy(origin).addScaledVector(along,1.67);
     target.y=Math.max(ground+.66,origin.y-.34);
     move(target);ready=erect=feet.visible=true;
   }
   const t=now*.001;
   light.material.uniforms.clock.value=t*1.42;
   ring.scale.setScalar(owner?1.4:1+.055*Math.sin(t*2.4));
   teal.color.setHex(owner?0xffdf82:0x86ffed);
   return true;
 }
 function hit(ray){return erect?ray.intersectObject(hitArea,false)[0]:null}
 function close(p){
   local.copy(p);stand.worldToLocal(local);
   return Math.abs(local.z)<.123&&
    ((Math.abs(local.x)<.58&&Math.abs(local.y)<.157)||
     (Math.abs(local.x)<.116&&p.y>ground&&local.y<=0));
 }
 function grab(pad,point,direct){
   if(!erect||owner)return false;
   owner=pad;pad.pending=false;pad.last=null;pad.fist=direct;
   near=close(point);scale=near?1:clamp(origin.distanceTo(stand.position)/Math.max(.4,origin.distanceTo(point)),1.6,5);
   offset.copy(stand.position);pivot.copy(point);return true;
 }
 function follow(p){
   target.subVectors(p,pivot).multiplyScalar(scale).add(offset);
   move(target);
 }
 function squeeze(pad,aim){
   if(!erect||!pad.c.visible)return false;
   pad.c.getWorldPosition(world);
   if(!close(world)&&!aim(pad.c)?.post)return false;
   return grab(pad,world,false);
 }
 function track(pad,now,aim){
   if(!erect)return false;
   if(owner===pad&&!pad.fist){
     if(!pad.grip||!pad.c.visible){clear(pad);return false}
     follow(pad.c.getWorldPosition(world));return true;
   }
   const pose=gesture(pad.hand,handState);
   if(owner===pad){
     if(!pose||pose==='open'||pose==='release'){
       clear(pad);pad.fired=now;pad.pending=false;return true;
     }
     follow(handState.center);return true;
   }
   if(!pose||owner){pad.armed=false;return false}
   if(pose==='open'){
     pad.armed=close(handState.center)||(pad.c.visible&&!!aim(pad.c)?.post);
     pad.sinceOpen=now;return false;
   }
   if(!pad.armed||now-pad.sinceOpen>900)return false;
   if(pose==='fist'){
     pad.armed=false;return grab(pad,handState.center,true);
   }
   return false;
 }
 function recall(){if(erect&&!owner)ready=false}
 return {set,place,clear,track,squeeze,hit,recall,get active(){return erect},get held(){return owner}};
}
