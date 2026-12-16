// Test the stage using the actual animated skin, including the long tips.
// Run from vr/unicorn with Node 24. No browser or audio driver is required.
import assert from 'node:assert/strict';
import {T,loader} from './walk-probe.mjs';
const {ondine}=await import('../ondine.js');
const {hallPerformance,sightline}=await import('../pearl-ballet.js');
const {reefFloor,hall}=await import('../reef-layout.js');
const {duration}=await import('./pearl-steps.js');
const V=(...p)=>new T.Vector3(...p);
const world=new T.Scene(),pivot=new T.Group();
const pony=await ondine(loader),[body]=pony.meshes;
world.add(pivot);pivot.add(pony.root);
const f={pivot,pony,shade:{visible:true},snack:{}};
const testPoints=[];
const size=body.geometry.attributes.position.count;
const geometry=body.geometry,skin=geometry.attributes.position;
for(let i=0;i<size;i++){
 const y=skin.getY(i),z=skin.getZ(i);
 if(i%61===0||i%8===0&&(y>.905||y<.208||z< -1.102||z>.545))testPoints.push(i);
}
const p=V(),q=V(),zero=V(),matrix=new T.Matrix4();
const fps=Number(process.env.DANCE_HZ||12);
let outside=0,minimum=Infinity,maxRate=0,checks=0,closest=Infinity,peak=0,far=0;
for(const aspect of [16/9,1,.82,.66,.462,.405,.31]){
 const narrow=aspect<.82;
 const camera=new T.PerspectiveCamera(narrow?64:45,aspect,.035,400);
 camera.position.set(12,reefFloor(12,-18)+1.53,-18);
 camera.rotation.x=.14;camera.zoom=narrow?.77:.79;camera.updateProjectionMatrix();camera.updateMatrixWorld();
 matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const shift=sightline(camera);
 for(const reduced of [false,true]){
   let soundTime,school;
   const dance=hallPerformance(world,f,{ballet:t=>school=t},narrow,{ballet:t=>soundTime=t,sing(){}},reduced,shift);
   let top=-99,bottom=99,side=0,endings=0,wall=30,low=32,when=0,prev;
   const angles=new T.Quaternion();
   for(let i=0;i<=fps*(duration+.5);i++){
     const t=i/fps;
     if(t===8){
       dance.pause();dance.offer();
       dance.frame(.25,shift);
       assert.equal(dance.time,prev);
       assert.equal(soundTime,prev);
       dance.pause();dance.offer();
     }
     if(dance.frame(i?1/fps:0,shift))endings++;
     prev=dance.time;
     assert(Math.abs(soundTime-Math.min(duration,t))<.0001);
     if(i)maxRate=Math.max(maxRate,pivot.quaternion.angleTo(angles)*fps);
     angles.copy(pivot.quaternion);
     pivot.updateMatrixWorld(true);
     for(const k of testPoints){
       body.getVertexPosition(k,p).applyMatrix4(body.matrixWorld);
       low=Math.min(low,p.y-.147);
       peak=Math.max(peak,p.y);
       const x=Math.abs(p.x-12);
       outside=Math.max(outside,x);
       if(x>2.88){
         const d=4.47-x;
         for(const z of hall)wall=Math.min(wall,Math.hypot(d,p.z+31-z)-1.03);
       }
       closest=Math.min(closest,camera.position.distanceTo(p));
       q.copy(p).applyMatrix4(matrix);
       if(side<Math.abs(q.x)){side=Math.abs(q.x);when=t}
       top=Math.max(top,q.y);bottom=Math.min(bottom,q.y);
       checks++;
     }
   }
   assert(dance.done&&endings===1);
   dance.stop(group=>group.removeFromParent());
   assert.equal(school,-1);assert.equal(f.shade.visible,true);
   assert.equal(world.children.length,1);
   assert(pivot.position.equals(zero));
   minimum=Math.min(minimum,low,wall);
   far=Math.max(side,far);
   const num=a=>a.toFixed(3);
   console.log(aspect.toFixed(2),reduced?'gentle':'full','floor',num(low),'wall',num(wall),'side',num(side),'at',num(when),'top',num(top),'bottom',num(bottom));
 }
}
console.log({checks,minimum,maxRate,closest,peak,far,outside});
assert(outside<3.32,'tip passed into the column line');
assert(minimum>.08&&peak<5.66,'contact with hall');
assert(closest>2.2&&maxRate<1.7,'abrupt approach or turn');
assert(far<.952,'edge of frame');

let cue;
const player=hallPerformance(world,f,{ballet(){}},true,
  {ballet:t=>cue=t,sing(){}},false,0);
player.frame(.04,0,9);
// Five visible frames per second for three seconds. The general motion
// clock caps each step at 0.12s, but the audio clock advances 0.2s.
for(let i=1;i<=15;i++)player.frame(.12,0,9+i/5);
assert(Math.abs(cue-3.04)<1e-6);
player.frame(0,0,14);
player.frame(.06,0,20);
assert(Math.abs(cue-3.1)<1e-6,'map advanced the dance');
player.pause();player.pause();
player.frame(.08,0,60);
player.resync();player.frame(.08,0,180);
assert(Math.abs(cue-3.26)<1e-6,'clock advanced while away');
player.stop(group=>group.removeFromParent());
console.log('Cue alignment, pause, map and return from background passed.');
