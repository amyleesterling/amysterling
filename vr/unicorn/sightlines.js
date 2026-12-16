import * as T from 'three';
import {flowerVisibility} from './rosettes.js?v=glass26';

// A standard instanced draw has one bound for the whole stand. Trim the
// draw to the individual static decorations in view. Retain the source
// matrices so turning around, recentering and leaving VR are reversible.
// Stands use box tests. Rose garlands use a separate sphere test per
// blossom so camera zoom can switch the individual petals back on.
export function sightlines(root){
  const stands=[],frustum=new T.Frustum(),projection=new T.Matrix4();
  root.updateWorldMatrix(true,true);
  root.traverse(m=>{
    if(!m.isInstancedMesh||!m.frustumCulled||m.castShadow||m.instanceColor||m.count<3)return;
    const g=m.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    const items=[];
    for(let i=0;i<m.count;i++){
      const matrix=new T.Matrix4();
      m.getMatrixAt(i,matrix);
      const box=g.boundingBox.clone().applyMatrix4(matrix).applyMatrix4(m.matrixWorld);
      items.push({matrix,box});
    }
    // The matrix set changes in place. Avoid reusing Three's bound for
    // an earlier subset of the stand.
    m.frustumCulled=false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    stands.push({m,items,live:items.slice()});
  });
  const flowers=flowerVisibility(root);
  const last=new T.Matrix4(),worldEye=new T.Vector3();
  let all=true;
  return (camera,head)=>{
    // The headset supplies a conservative view for both eyes. Restore
    // every stand when the pair is incomplete or tracking is unavailable.
    if(camera){
      projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      if(!all&&projection.equals(last))return;
      last.copy(projection);frustum.setFromProjectionMatrix(projection);
      const stereo=camera.userData?.stereoBounds;
      if(stereo&&head)worldEye.copy(head).applyMatrix4(root.matrixWorld);
      else worldEye.setFromMatrixPosition(camera.matrixWorld);
      flowers(frustum,worldEye,stereo?1.75:camera.projectionMatrix.elements[5]);
    }else{
      // Stereo uses one list for both views, without a monocular clip.
      if(head)flowers(null,worldEye.copy(head).applyMatrix4(root.matrixWorld),1.75);
      else if(!all)flowers(null,null,1);
      if(all)return;
    }
    all=!camera;
    for(const {m,items,live} of stands){
      let n=0,changed=false;
      for(const item of items){
        if(!all&&!frustum.intersectsBox(item.box))continue;
        if(live[n]!==item){
          m.setMatrixAt(n,item.matrix);live[n]=item;changed=true;
        }
        n++;
      }
      m.count=n;m.visible=n>0;
      if(changed)m.instanceMatrix.needsUpdate=true;
    }
  };
}
