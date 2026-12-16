// Place points just inside both XR frusta at different eye separations,
// cants, tilts, near planes and observer locations. A plant can be left
// out only if it misses the two views together.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,next){
  if(id==='three')return {url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href,shortCircuit:true};
  return next(id,c);
}});
const T=await import('three');
const {trackedHead}=await import('../headset.js');
const {stereoView}=await import('../stereo-view.js');
const observer=new T.Group(),headset=trackedHead(observer),view=stereoView();
const cameras=[new T.PerspectiveCamera(),new T.PerspectiveCamera()];
const p=new T.Vector3(),position=new T.Vector3(),spin=new T.Quaternion(),angles=new T.Euler();
const eyeWorld=new T.Matrix4(),frustum=new T.Frustum(),projection=new T.Matrix4();
const stereo={cameras},q=new T.Quaternion();
const snapshot=c=>[...c.position,...c.quaternion,...c.projectionMatrix.elements,...c.matrixWorld.elements];
let poses=0,checks=0;
assert.equal(view(headset({cameras:[]}),[]),null);
assert.equal(view(headset(stereo),cameras.slice(1)),null);
for(let i=0;i<3024;i++){
  const cant=(i%7)*.042,ipd=.051+(i%23)*.00156;
  spin.setFromEuler(angles.set(1.53*Math.sin(i*.073),i*.51,.67*Math.cos(i*1.94),'YXZ'));
  observer.position.set(132*Math.sin(i*.035),67*Math.cos(i*.05),-432*i/3024);
  observer.rotation.y=.37*i;
  position.set(.33*Math.sin(i*.49),1.67+.58*Math.cos(i*.08),.62*Math.sin(i*.02));
  for(const [j,eye] of cameras.entries()){
    const side=j*2-1;
    eye.position.set(side*ipd/2,.004*Math.sin(i*side),side*.005).applyQuaternion(spin).add(position);
    eye.quaternion.copy(spin).multiply(q.setFromEuler(angles.set(.026*side,-side*cant,.05*Math.cos(i+j))));
    const near=.015+.012*(i%9);
    const x=near*(.66+.031*(i%15)),y=near*(.81+.033*(i%11));
    const offset=side*x*(.04+(i%4)*.079),up=.122*y*Math.sin(i*.35);
    eye.projectionMatrix.makePerspective(-x+offset,x+offset,y+up,-y+up,near,650);
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    eye.updateMatrix();
  }
  const saved=cameras.map(snapshot);
  const head=headset(stereo),both=view(head,cameras);
  assert(both?.isPerspectiveCamera);poses++;
  assert.deepEqual(cameras.map(snapshot),saved);
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(both.projectionMatrix,both.matrixWorldInverse));
  for(const eye of cameras){
    eyeWorld.multiplyMatrices(observer.matrixWorld,eye.matrix);
    for(const x of [-1,-.7,0,.55,1])for(const y of [-1,-.33,0,.46,1])for(const z of [-1,0,.9,.995,1]){
      p.set(x,y,z).applyMatrix4(eye.projectionMatrixInverse).applyMatrix4(eyeWorld);
      assert(frustum.containsPoint(p),`Missing part of an eye at pose ${i}`);
      checks++;
    }
  }
  // Straight behind the user's neck should never be drawn.
  p.set(0,0,7).applyMatrix4(head.matrixWorld);
  assert(!frustum.intersectsSphere(new T.Sphere(p,.72)));
}
cameras[1].projectionMatrix.identity();
assert.equal(view(headset(stereo),cameras),null);
cameras[1].projectionMatrix.copy(cameras[0].projectionMatrix);
cameras[1].rotateY(Math.PI);
assert.equal(view(headset(stereo),cameras),null);
console.log({poses,checks});
