import * as THREE from 'three';
import { addFaceAnimation } from './unicorn-face.js';
import { GLTFLoader } from '../cretaceous/assets/GLTFLoader.js';

// Landmarks measured on Coco's supplied sculpt. Canonical forward +X; face +X/-Z.
const SCALE=1.7575890565,YAW=2.37672358,FLOOR=-.932792008;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const point=(x,y,z)=>V(x*SCALE,(y-FLOOR)*SCALE,z*SCALE);
const smooth=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b);
const bodyRest=point(0,-.44,.02);
const hipPoints=[[.285,-.55,.20],[.27,-.55,-.15],[-.255,-.48,.20],[-.26,-.48,-.15]];
const footPoints=[[.52495,.105,.35794],[.46872,.105,-.27019],[-.42076,.105,.34444],[-.446,.105,-.25670]];

export async function loadMeshyUnicorn(url,onProgress){
  const gltf=await new GLTFLoader().loadAsync(url,onProgress);
  const root=new THREE.Group();root.name='Coco’s original rainbow unicorn';
  const skeletonRoot=new THREE.Bone();skeletonRoot.name='Root';root.add(skeletonRoot);
  const bones=[skeletonRoot],meshes=[],faces=[];
  function bone(name,parent,position){const b=new THREE.Bone();b.name=name;b.position.copy(position);parent.add(b);bones.push(b);return b;}
  const body=bone('Body',skeletonRoot,bodyRest);
  const head=bone('Head',body,point(.26,-.22,.035).sub(bodyRest));
  const tail=bone('Tail',body,point(-.43,-.30,.02).sub(bodyRest));
  const headRest=head.position.clone(),tailRest=tail.position.clone();
  const legs=hipPoints.map((p,i)=>{
    const h=point(...p),a=V(...footPoints[i]),bend=i<2?-.08:.08;
    const k=h.clone().lerp(a,.5);k.x+=bend;
    const hip=bone('Hip '+i,skeletonRoot,h),knee=bone('Knee '+i,hip,k.clone().sub(h)),hoof=bone('Hoof '+i,knee,a.clone().sub(k));
    const upper=k.clone().sub(h),lower=a.clone().sub(k);
    return {hip,knee,hoof,h,k,a,upper:upper.clone().normalize(),lower:lower.clone().normalize(),l1:upper.length(),l2:lower.length(),bend:Math.sign(bend),indices:[bones.indexOf(hip),bones.indexOf(knee),bones.indexOf(hoof)]};
  });
  const mouth=new THREE.Object3D();mouth.name='Mouth target';mouth.position.copy(V(1.255,1.57,-.675).sub(point(.26,-.22,.035)));head.add(mouth);
  const buttAnchor=new THREE.Object3D();buttAnchor.name='Rainbow exit beneath tail';buttAnchor.position.copy(point(-.478,-.44,.026).sub(bodyRest));body.add(buttAnchor);
  const skeleton=new THREE.Skeleton(bones);
  gltf.scene.updateMatrixWorld(true);
  const alignment=new THREE.Matrix4().makeRotationY(YAW).premultiply(new THREE.Matrix4().makeScale(SCALE,SCALE,SCALE));
  alignment.setPosition(0,-FLOOR*SCALE,0);
  gltf.scene.traverse(o=>{
    if(!o.isMesh)return;
    const geometry=o.geometry.clone();geometry.applyMatrix4(o.matrixWorld);geometry.applyMatrix4(alignment);
    const pos=geometry.getAttribute('position'),indices=new Uint16Array(pos.count*4),weights=new Float32Array(pos.count*4);
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i)/SCALE,y=pos.getY(i)/SCALE+FLOOR,z=pos.getZ(i)/SCALE;
      // The rump below the tail remains on the body; only the outward curl lifts.
      const wt=smooth(.462,.585,-x)*(1-smooth(.015,.07,y));
      const wh=(1-wt)*smooth(-.375,-.19,y)*THREE.MathUtils.lerp(smooth(-.43,-.23,x),1,smooth(-.12,.025,y));
      let remain=1-wt-wh;
      const candidates=[[2,wh],[3,wt]];
      let nearest=0,distance=Infinity;
      for(let j=0;j<4;j++){const d=Math.hypot(pos.getX(i)-legs[j].a.x,pos.getZ(i)-legs[j].a.z);if(d<distance){distance=d;nearest=j;}}
      const leg=legs[nearest],upperY=hipPoints[nearest][1]+.055;
      const wl=remain*(1-smooth(-.69,upperY,y))*(1-smooth(.25,.42,distance))*(1-smooth(.44,.49,-x));
      remain-=wl;
      const foot=1-smooth(-.85,-.765,y),upper=smooth(-.785,-.62,y),middle=Math.max(0,1-foot-upper);
      // Smooth transitions retain the original short legs and level glitter hooves.
      candidates.push([1,remain],[leg.indices[0],wl*upper],[leg.indices[1],wl*middle],[leg.indices[2],wl*foot]);
      candidates.sort((a,b)=>b[1]-a[1]);const total=candidates.slice(0,4).reduce((a,b)=>a+b[1],0);
      for(let j=0;j<4;j++){indices[i*4+j]=candidates[j][0];weights[i*4+j]=candidates[j][1]/total;}
    }
    geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(indices,4));geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
    geometry.computeBoundingBox();geometry.computeBoundingSphere();
    const source=Array.isArray(o.material)?o.material[0]:o.material;
    const material=source.clone();material.envMapIntensity=.85;material.side=THREE.FrontSide;
    const mesh=new THREE.SkinnedMesh(geometry,material);mesh.name='Coco textured sculpt';mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
    root.add(mesh);root.updateMatrixWorld(true);mesh.bind(skeleton);meshes.push(mesh);faces.push(addFaceAnimation(mesh,head,alignment,point(.26,-.22,.035)));
  });
  if(!meshes.length)throw new Error('Coco’s unicorn file contains no mesh.');
  const direction=V(),perp=V(),kneeTarget=V(),upperDirection=V(),lowerDirection=V(),desiredHip=V(),desiredFoot=V();
  const upperRotation=new THREE.Quaternion(),lowerRotation=new THREE.Quaternion();
  function poseLeg(leg,hip,foot){
    direction.copy(foot).sub(hip);const d=THREE.MathUtils.clamp(direction.length(),.001,leg.l1+leg.l2-.00001);direction.normalize();
    perp.set(leg.bend,0,0).addScaledVector(direction,-leg.bend*direction.x).normalize();
    const along=(leg.l1*leg.l1-leg.l2*leg.l2+d*d)/(2*d),height=Math.sqrt(Math.max(0,leg.l1*leg.l1-along*along));
    kneeTarget.copy(hip).addScaledVector(direction,along).addScaledVector(perp,height);
    upperDirection.copy(kneeTarget).sub(hip).normalize();lowerDirection.copy(foot).sub(kneeTarget).normalize();
    upperRotation.setFromUnitVectors(leg.upper,upperDirection);lowerRotation.setFromUnitVectors(leg.lower,lowerDirection);
    leg.hip.position.copy(hip);leg.hip.quaternion.copy(upperRotation);
    leg.knee.quaternion.copy(upperRotation).invert().multiply(lowerRotation);leg.hoof.quaternion.copy(lowerRotation).invert();
  }
  function update(t,{squat=0,hop=0,trot=0,excitement=0,lookBack=0,eat=0,cycle=0,tuck=0}={}){
    faces.forEach(face=>face.update(t,eat));
    const breath=Math.sin(t*2.2)*.006*(1-squat),bounce=-Math.abs(Math.sin(t*7))*trot*.025;
    const dy=breath+bounce+hop-squat*.12;
    body.position.copy(bodyRest);body.position.y+=dy;body.rotation.set(0,0,0);
    head.position.copy(headRest);head.rotation.set(Math.sin(t*1.3)*.012*(1-squat),lookBack*.32,Math.sin(t*1.7)*.018+excitement*.035-eat*.22);
    tail.position.copy(tailRest);tail.rotation.set(Math.sin(t*2)*.06,Math.sin(t*1.8)*.08,-squat*1.02-excitement*.13);
    for(let i=0;i<4;i++){
      const leg=legs[i],phase=(cycle+[.25,.75,0,.5][i])%1;
      const arc=THREE.MathUtils.clamp((phase-.61)/.39,0,1),lift=Math.sin(arc*Math.PI)*trot*.16;
      const step=phase<.61?.5-phase/.61:smooth(0,1,arc)-.5;
      desiredHip.copy(leg.h);desiredHip.y+=dy;
      desiredFoot.copy(leg.a);desiredFoot.x+=step*trot*.42+(i<2?-.12:.12)*tuck;desiredFoot.y+=hop+lift+.23*tuck;
      poseLeg(leg,desiredHip,desiredFoot);
    }
  }
  // Follow the viewer in the character's local frame, around the sculpt's baked gaze.
  const gazeNeutral=.88,gazeLimit=.65,pitchLimit=.22;
  const gazeTarget=V(),eyeRest=V(.615,2.079,.176),gazeSide=V(Math.sin(gazeNeutral),0,Math.cos(gazeNeutral));
  const gazeYawQ=new THREE.Quaternion(),gazePitchQ=new THREE.Quaternion(),gazeUp=V(0,1,0);
  let gazeYaw=0,gazePitch=0;
  function trackViewer(worldTarget,dt,{walking=false}={}){
    root.updateMatrixWorld(true);
    gazeTarget.copy(worldTarget);root.worldToLocal(gazeTarget);gazeTarget.sub(eyeRest);gazeTarget.y-=body.position.y-bodyRest.y;
    if(walking)gazeTarget.set(8,0,0);
    const angle=Math.atan2(-gazeTarget.z,gazeTarget.x)-gazeNeutral;
    const wrapped=Math.atan2(Math.sin(angle),Math.cos(angle));
    // Hold a comfortable limit, then relax toward neutral when the viewer goes behind.
    const attention=1-smooth(1.75,2.55,Math.abs(wrapped));
    const wantedYaw=THREE.MathUtils.clamp(wrapped,walking?-.9:-gazeLimit,walking?.9:gazeLimit)*attention;
    const wantedPitch=THREE.MathUtils.clamp(Math.atan2(gazeTarget.y,Math.hypot(gazeTarget.x,gazeTarget.z)),-pitchLimit,pitchLimit)*attention;
    const blend=1-Math.exp(-7*Math.max(0,Math.min(dt,.05)));
    gazeYaw=THREE.MathUtils.lerp(gazeYaw,wantedYaw,blend);gazePitch=THREE.MathUtils.lerp(gazePitch,wantedPitch,blend);
    // Replace scripted yaw so gaze and look-back can never add beyond the neck limit.
    head.rotation.y=0;
    gazeYawQ.setFromAxisAngle(gazeUp,gazeYaw);gazePitchQ.setFromAxisAngle(gazeSide,gazePitch);
    head.quaternion.premultiply(gazePitchQ).premultiply(gazeYawQ);
  }
  root.updateMatrixWorld(true);skeleton.update();
  return {root,rig:{body,head,tail,legs,mouth,buttAnchor,eyes:[]},skeleton,meshes,faces,update,trackViewer};
}
