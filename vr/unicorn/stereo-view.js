import {Matrix4,PerspectiveCamera,Quaternion,Vector3} from 'three';

// A temporary camera for visibility tests only. WebXR continues to draw
// through the two original views. Place the apex behind the two pupils
// and enclose each pupil plus its four outward corner rays. This works
// with unequal projection offsets and with displays canted outwards.
export function stereoView(){
  const near=.003,far=100000;
  const combined=new PerspectiveCamera(90,1,near,far),inverse=new Matrix4();
  const turn=new Quaternion(),relative=new Quaternion(),p=new Vector3();
  combined.name='Visible in either eye';
  combined.userData.stereoBounds=true;
  let left,right,bottom,top;
  function include(vector){
    const depth=-vector.z;
    if(!(depth>1e-8))return false;
    const x=vector.x/depth,y=vector.y/depth;
    left=Math.min(left,x);right=Math.max(right,x);
    bottom=Math.min(bottom,y);top=Math.max(top,y);
    return true;
  }
  return (head,views)=>{
    // Incomplete tracking, a panoramic rig or an invalid projection
    // falls back to the complete set of plants and decorations.
    if(!head||views?.length!==2)return null;
    head.matrixWorld.decompose(combined.position,combined.quaternion,combined.scale);
    const {x,y,z}=combined.scale;
    if(Math.max(Math.abs(1-x),Math.abs(1-y),Math.abs(1-z))>.0001)return null;
    const back=Math.max(.12,views[0].position.distanceTo(views[1].position)*2);
    turn.copy(head.quaternion).invert();
    left=right=bottom=top=0;
    for(const eye of views){
      if(eye.projectionMatrix?.elements[11]!==-1)return null;
      p.subVectors(eye.position,head.position).applyQuaternion(turn);
      p.z-=back;
      if(!include(p))return null;
      relative.multiplyQuaternions(turn,eye.quaternion);
      inverse.copy(eye.projectionMatrix).invert();
      for(let i=0;i<4;i++){
        p.set(i&1?1:-1,i&2?1:-1,0).applyMatrix4(inverse).applyQuaternion(relative);
        if(!include(p))return null;
      }
    }
    if(!(right-left>.05&&top-bottom>.05&&Number.isFinite(left+right+top+bottom)))return null;
    // A little extra room along the sides keeps wind-blown branches and
    // blossoms just outside the current field in the same draw.
    const mx=.045*(right-left),my=.045*(top-bottom);
    combined.translateZ(back);
    combined.updateMatrixWorld(true);
    combined.projectionMatrix.makePerspective(near*(left-mx),near*(right+mx),near*(top+my),near*(bottom-my),near,far);
    combined.projectionMatrixInverse.copy(combined.projectionMatrix).invert();
    return combined;
  };
}
