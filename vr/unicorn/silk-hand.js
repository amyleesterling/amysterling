// WebXR supplies absolute wrist and joint poses in the same reference
// space as the sign. Keep the 25 bones as siblings in that space.
// Rigged meshes from @webxr-input-profiles/assets, see assets/tracking.
import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';
import {withRetry} from './asset-retry.js?v=duet23';
import {necklace,enamel} from './lagoon-gift.js?v=nacre42';
import {carving,pearlFinish} from './lagoon-atelier.js?v=forest45';
import {Bed} from './hollow-botany.js?v=forest45';

const {cos,sin,PI}=Math,{clamp}=T.MathUtils;
const V=()=>new T.Vector3(),tau=2*PI;
const names=['thumb','index-finger','middle-finger','ring-finger','pinky-finger'];
const chain=names.map((name,i)=>['metacarpal','phalanx-proximal',...(i?['phalanx-intermediate']:[]),'phalanx-distal','tip'].map(id=>name+'-'+id));
const index=chain[1][1],middle=chain[2][1],pinky=chain[4][1];

const fragmentShader=`
  varying vec3 viewNormal,toEye,ink;
  uniform float press;
  uniform float side;
  float glitter(vec2 uv){
    vec2 p=fract(uv)-.5;
    vec2 cell=floor(uv);
    float n=fract(sin(dot(cell,vec2(28.6,77.8)))*3494.31);
    p-=.44*(fract(vec2(n*7.31,n*4.31))-.5);
    float a=abs(p.x*p.y),r=length(p);
    float h=mix(.09,.37,step(.76,n));
    return (1.-smoothstep(.0,h,r+29.*a))*smoothstep(.29,.61,n);
  }
  void main(){
    vec3 eye=normalize(toEye),n=normalize(viewNormal);
    float facing=abs(dot(n,eye));
    float fres=pow(1.-min(facing,1.),1.48);
    float wave=dot(vec3(.23,.88,.36),n)+ink.y*1.24;
    float tip=smoothstep(.71,1.,ink.y);
    vec3 silk=.49+.43*cos(wave*2.73+side*1.3+vec3(1.68,.13,4.1));
    vec3 pearl=mix(vec3(.105,.245,.684),vec3(.671,.142,.533),side);
    vec3 tint=silk*.279+pearl*.594;
    tint=mix(tint,vec3(.027,.476,.437)+silk*.219,press);
    float luster=pow(max(0.,reflect(-eye,n).y),12.);
    float ribbon=smoothstep(.34,.72,fres);
    vec3 halo=mix(vec3(.821,.92,.999),vec3(.48,1.,.759),press);
    vec3 color=tint*(.55+.293*n.y)+ribbon*halo+.216*luster;
    color+=tip*(silk*.19+.102)+.054*pow(.5+.5*cos(wave*4.+.283),3.);
    float speck=glitter(ink.zy*vec2(9.,7.));
    float flicker=.593+.33*cos(14.*dot(eye,n)+ink.z*117.+ink.y*61.);
    float glow=speck*flicker*(.38+press*.72);
    color+=glow*vec3(1.,.914,.647);
    color=mix(color,vec3(.191,.08,.405),.63*(1.-smoothstep(.01,.072,facing)));
    float alpha=(.446+.412*fres+.132*tip+.164*press+glow)*ink.x;
    gl_FragColor=vec4(color,alpha*smoothstep(.059,.153,length(toEye)));
    #include <colorspace_fragment>
  }
`;
const vertexShader=`
  #include <skinning_pars_vertex>
  varying vec3 viewNormal,toEye,ink;
  attribute vec3 finish;
  void main(){
    ink=finish;
    #include <beginnormal_vertex>
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <begin_vertex>
    #include <skinning_vertex>
    #include <project_vertex>
    viewNormal=normalMatrix*objectNormal;
    toEye=-mvPosition.xyz;
  }
`;

// Paint in rest space so glitter and cuff edges follow the skin.
function silk(model,side){
  let mesh;
  model.traverse(o=>{if(o.isSkinnedMesh)mesh=o});
  const bones=mesh.skeleton.bones;
  const bone=id=>bones.find(b=>b.name===id);
  const wrist=bone('wrist').position,knuckle=bone(middle).position;
  const size=wrist.distanceTo(knuckle),v=V();
  const ahead=V().subVectors(knuckle,wrist).normalize();
  const p=mesh.geometry.attributes.position;
  const ink=new T.BufferAttribute(new Float32Array(p.count*3),3);
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).sub(wrist);
    const distance=v.dot(ahead)/size;
    ink.setXYZ(i,T.MathUtils.smoothstep(distance,-.24,-.04),distance*.47,v.z*13.83);
  }
  mesh.geometry.setAttribute('finish',ink);
  const press={value:0};
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,
    side:T.DoubleSide,forceSinglePass:true,toneMapped:false,vertexShader,
    fragmentShader,uniforms:{press,side:{value:side}}});
  // Draw only the nearest surface even when fingertips overlap the palm.
  const mask=mesh.clone(false);
  mask.material=new T.ShaderMaterial({colorWrite:false,side:T.DoubleSide,
    transparent:true,forceSinglePass:true,vertexShader,fragmentShader:'void main(){gl_FragColor=vec4(0.);}'});
  mask.name='Glove depth';mesh.name='Pearl silk';
  mask.frustumCulled=mesh.frustumCulled=false;
  mask.renderOrder=877;mesh.renderOrder=878;
  mesh.material.dispose();mesh.material=material;
  mesh.parent.add(mask);
  const chains=chain.map(ids=>ids.map(id=>{
    const b=bone(id);
    return {b,id,pos:b.position.clone(),rot:b.quaternion.clone()};
  }));
  return {model,wrist:bone('wrist'),size,chains,press};
}

function bracelet(root){
  // One wrap for dewdrops and sun lace. Two finer wraps for the double loop.
  const mount=new T.Group();mount.name='My Pearl Lagoon bracelet';root.add(mount);
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.251,metalness:.178});
  const pearls=new T.InstancedMesh(new T.SphereGeometry(1,12,9),pearlFinish(),36);
  pearls.name='My wrist pearls';pearls.frustumCulled=false;mount.add(pearls);
  const loop=new T.Mesh(new T.TorusGeometry(1,.034,6,45),new T.MeshStandardMaterial({color:0xffbe4f,metalness:.32,roughness:.21}));
  loop.scale.set(.415,.322,.381);mount.add(loop);
  const charms=[];
  // The wrist turns over when pressing a key or plucking a string.
  // Put a clasp on both sides so a charm is always visible.
  for(let i=0;i<3;i++){
    const b=new Bed();carving(b,i);
    const first=b.build(mount,'Pearl clasp '+i,metal);
    first.scale.setScalar(.297);
    for(const d of [-1,1]){
      const charm=d<0?first:first.clone();
      charm.position.set(0,d*.382,0);
      charm.rotation.x=-d*PI/2;
      if(d>0)mount.add(charm);
      charms.push(charm);
    }
  }
  const m=new T.Matrix4(),tint=new T.Color();
  let last;
  function thread(){
    if(last===necklace)return;
    last=necklace;
    if(!necklace)return;
    const {beads,shape,jewel,color}=necklace;
    for(const [id,mesh] of charms.entries())mesh.visible=(id>>1)===jewel;
    const n=beads.length;
    for(let i=0;i<n;i++){
      const lane=shape===1?(i<19?-1:1):0;
      const a=tau*(lane===1?(i-19)/(n-19):lane<0?i/19:i/n);
      const r=lane?.063:.038;
      const tear=shape===0&&i%3===2;
      m.makeScale(r,r,tear?.082:r).setPosition(.416*sin(a),.324*cos(a),lane*.058+(tear?-.023:0));
      pearls.setMatrixAt(i,m);
      pearls.setColorAt(i,tint.setHex(enamel[color][beads[i]]));
    }
    pearls.count=n;pearls.instanceMatrix.needsUpdate=pearls.instanceColor.needsUpdate=true;
  }
  return (wrist,x,y,z,size)=>{
    thread();mount.visible=!!necklace;
    if(!mount.visible)return;
    mount.position.copy(wrist).addScaledVector(z,-.115*size);
    mount.quaternion.setFromRotationMatrix(m.makeBasis(x,y,z));
    mount.scale.set(size,size,size);
  };
}

const good=j=>j?.visible&&Number.isFinite(j.position.lengthSq()+j.quaternion.lengthSq());

export function silkHand(parent,hand){
  const root=new T.Group();parent.add(root);
  root.name='Tracked hand';root.visible=false;
  const fabric=new Map(),last=new Map();
  const x=V(),y=V(),z=V(),gap=V(),delta=new T.Quaternion();
  let expected,current,cuff;
  async function connect(source){
    root.visible=false;expected=source?.hand?source.handedness:null;
    const side=expected;
    if(side!=='left'&&side!=='right')return;
    if(!fabric.has(side)){
      const loader=withRetry(new GLTFLoader());
      fabric.set(side,loader.loadAsync('assets/tracking/'+side+'.glb').then(({scene})=>{
        const pose=silk(scene,side==='left'?0:1);root.add(scene);scene.visible=false;return pose;
      }));
    }
    try{
      const pose=await fabric.get(side);
      if(side!==expected)return;
      if(current)current.model.visible=false;
      current=pose;pose.model.visible=true;last.clear();
    }catch{
      // The hand can continue to grab, point and play if art is offline.
      fabric.delete(side);
    }
  }
  function disconnect(){
    root.visible=false;if(current)current.model.visible=false;
    expected=current=null;last.clear();
  }
  hand.addEventListener('connected',e=>{disconnect();connect(e.data)});
  hand.addEventListener('disconnected',disconnect);
  function update(dt,held=false,hover=false){
    root.visible=false;
    if(!hand.visible||!current)return;
    const joints=hand.joints,w=joints.wrist,a=joints[index],b=joints[middle],c=joints[pinky];
    if(!good(w)||!good(a)||!good(b)||!good(c))return;
    z.subVectors(b.position,w.position);x.subVectors(c.position,a.position);
    const size=z.length(),span=x.length();
    if(size<.036||size>.151||span<.024||span>.117||span/size>1.416||span/size<.308)return;
    y.crossVectors(z,x).normalize();
    if(y.lengthSq()<.96)return;
    z.normalize();x.crossVectors(y,z).normalize();
    const scale=clamp(size/current.size,.53,1.48);
    current.wrist.position.copy(w.position);current.wrist.quaternion.copy(w.quaternion);
    current.wrist.scale.setScalar(scale);
    for(const digit of current.chains){
      let previous;
      for(const item of digit){
        const {b:bone,id,pos,rot}=item,part=joints[id];
        if(good(part)){
          const measure=part.position.distanceTo(previous?.b.position||w.position);
          if(measure>.094*scale||measure<.0003)return;
          bone.position.copy(part.position);bone.quaternion.copy(part.quaternion);
          last.set(id,0);
        }else{
          // A tip can disappear inside a fist. During a brief gap, keep
          // its last visible parent’s direction for that digit.
          const age=(last.get(id)??1)+dt;
          if(!previous||age>.145)return;
          last.set(id,age);
          delta.copy(previous.rot).invert().premultiply(previous.b.quaternion);
          gap.subVectors(pos,previous.pos).applyQuaternion(delta).multiplyScalar(scale);
          bone.position.copy(previous.b.position).add(gap);
          bone.quaternion.multiplyQuaternions(delta,rot);
        }
        bone.scale.setScalar(scale);
        previous=item;
      }
    }
    const {press}=current;
    press.value=T.MathUtils.damp(press.value,held?1:hover?.398:0,14,Math.min(.12,dt));
    if(!cuff&&necklace)cuff=bracelet(root);
    cuff?.(w.position,x,y,z,size);
    root.visible=true;
  }
  return {root,connect,update,hide(){root.visible=false}};
}
