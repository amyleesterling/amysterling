import * as T from 'three';

// A standard instanced draw has one bound for the whole stand. Trim the
// draw to the individual static decorations in view. Retain the source
// matrices so turning around, recentering and leaving VR are reversible.
// The overhead is a handful of box/plane tests per stand, never per flower.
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
  const last=new T.Matrix4();
  let all=true;
  return camera=>{
    // A stereo pair needs one common set of instances. Use the complete
    // stands in the headset, including what only the other eye can see.
    if(camera){
      projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      if(!all&&projection.equals(last))return;
      last.copy(projection);frustum.setFromProjectionMatrix(projection);
    }else if(all)return;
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
