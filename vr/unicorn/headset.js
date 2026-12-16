import {Object3D} from 'three';

// The two XR cameras carry fresh *local* poses at the start of each
// animation step. Three applies the observer's transform during render,
// after gameplay, so the ArrayCamera's matrixWorld is not a viewer pose.
// Leave all renderer-owned transforms alone. This centre follows the
// observer even if we teleport twice between frames.
export function trackedHead(observer){
  const centre=new Object3D();
  centre.name='Centre of the headset';
  observer.add(centre);
  return stereo=>{
    const [left,right]=stereo.cameras;
    if(left){
      centre.position.copy(left.position);
      centre.quaternion.copy(left.quaternion);
      if(right){
        centre.position.lerp(right.position,.5);
        centre.quaternion.slerp(right.quaternion,.5);
      }
    }else{
      // The session-start event precedes the first tracking frame.
      centre.position.set(0,0,0);centre.quaternion.identity();
    }
    centre.updateWorldMatrix(true,false);
    return centre;
  };
}
