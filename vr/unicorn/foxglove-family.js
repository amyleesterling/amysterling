// A vixen and two kits. Play a full visit on a call and let a second
// call during the visit turn their ears without resetting their footsteps.
import * as T from 'three';
import {animal} from './fur-light.js?v=brook46';
const {PI,min,max,sin,cos,abs,floor,sqrt}=Math;
const {smoothstep:s,lerp,clamp}=T.MathUtils;
const V=(...a)=>new T.Vector3(...a);
const heel=V(),upper=V(),lower=V(),reach=V(),arc=V(),bone=new T.Quaternion(),turn=new T.Quaternion(),toward=V();
const pad=V(),a=V(),c=V(),here=V();
const up=V(0,1,0);

// Straight trot, turn on the spot, home, turn to look out. The unit of
// progress is one stride. A diagonal pair lifts at each half-stride.
function path(p,u,d,depth){
  const x=d<0?-1.343:1.116;
  const turn=s(u,6,13)+s(u,19,26);
  const z=.71+(depth-.71)*(min(u,6)-clamp(u-13,0,6))/6;
  return p.set(x,z,d*turn*PI);
}
function limb(b,key,scale,d,depth){
  const elbow=b['Knee'+key],arm=b['Arm'+key],hock=b['Hock'+key];
  const restA=elbow.position.clone(),restB=hock.position.clone();
  const l=restA.length(),r=restB.length();
  const shoulder=arm.position.clone().add(b.Haunch.position);
  if(key[0]==='F')shoulder.add(b.Spine.position).add(b.Breast.position);
  const origin=shoulder.clone().add(restA).add(restB);
  const A=restA.clone().normalize(),B=restB.clone().normalize();
  const guide=V(0,0,key[0]==='F'?-1:1);
  const shift=key==='FR'||key==='BL'?.5:0;
  function plant(p,t){
    path(p,t,d,depth);
    const x=p.x,z=p.y,angle=p.z;
    p.copy(origin).applyAxisAngle(up,angle-here.z);
    p.add(toward.set((x-here.x)/scale,0,(z-here.y)/scale).applyAxisAngle(up,-here.z));
    return angle-here.z;
  }
  return (q,drop)=>{
    const start=q<=6?0:6,last=q<=6?6:26;
    const k=floor(q+shift)-shift,u=max(start,k),v=min(last,k+1);
    const swing=v>u?s((q-u)/(v-u),.209,.791):0;
    const rotation=lerp(plant(a,u),plant(c,v),swing);
    pad.lerpVectors(a,c,swing);
    pad.y+=sin(PI*swing)*.093*(v-u);
    heel.copy(pad).sub(shoulder);heel.y+=drop;
    const distance=clamp(heel.length(),abs(l-r)+.0001,l+r-.00001);
    reach.copy(heel).normalize();
    // Two-link IK in the plane of the walk, including sideways steps
    // while turning. Keep the pads level independently of the hocks.
    arc.copy(guide).addScaledVector(reach,-guide.dot(reach)).normalize();
    const along=(l*l-r*r+distance*distance)/(2*distance);
    upper.copy(reach).multiplyScalar(along).addScaledVector(arc,sqrt(max(0,l*l-along*along)));
    lower.copy(reach).multiplyScalar(distance).sub(upper);
    arm.quaternion.setFromUnitVectors(A,upper.normalize());
    bone.setFromUnitVectors(B,lower.normalize());
    elbow.quaternion.copy(arm.quaternion).invert().multiply(bone);
    hock.quaternion.copy(bone).invert().multiply(turn.setFromAxisAngle(up,rotation));
    // A small advance at the shoulder absorbs the last reach on the outside
    // of a turn. This translates the shoulder, never scales a leg.
    arm.position.copy(shoulder).sub(b.Haunch.position);
    if(key[0]==='F')arm.position.sub(b.Spine.position).sub(b.Breast.position);
    arm.position.y-=drop;
    arm.position.addScaledVector(reach,heel.length()-distance);
  };
}

function contact(root,kit){
  const shadow=new T.Mesh(new T.CircleGeometry(1,39),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;void main(){gl_FragColor=vec4(.057,.024,.013,.621*(1.-smoothstep(.07,.97,length(p))));}`
  }));
  shadow.scale.set(kit?.541:.831,kit?.781:.457,1);
  shadow.rotation.x=-PI*.5;shadow.position.y=.003;
  root.add(shadow);
}
function markings(m){
  // The younger sister has a dark russet cap, white socks and a larger
  // tail flash. The mask follows the original coat through every pose.
  const before=m.onBeforeCompile;
  m.customProgramCacheKey=()=>'cinnamon';
  m.onBeforeCompile=shader=>{
    before(shader);
    shader.vertexShader='varying vec3 stripe;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstripe=position;');
    shader.fragmentShader='varying vec3 stripe;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float ginger=smoothstep(.059,.33,diffuseColor.r-diffuseColor.b);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.958,.527,.435),ginger);
      float socks=smoothstep(.522,.936,region.z+.037*sin(stripe.z*42.));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.84,.74),socks*.83);
    `);
  };
}
export function fox(group,index,art){
  const kit=index!==0,d=index===1?-1:1;
  const scale=[1.495,.92,.83][index],depth=index===1?2.744:2.531;
  const {mesh,b}=animal(group,art.fauna[kit?'foxkit':'vixen'],kit?'Fox kit '+index:'Vixen',0xffffff,true);
  if(index===2)markings(mesh.material);
  contact(mesh,kit);
  mesh.scale.setScalar(scale);
  const paws=kit?['FR','FL','BR','BL'].map(key=>limb(b,key,scale,d,depth)):[];
  const brush=b.Haunch.children.filter(o=>o.name==='Brush0').map(o=>{
    const chain=[];o.traverse(v=>chain.push(v));return chain;
  })[0];
  const y=b.Haunch.position.y,center=V(),snout=V();
  let heard=-121;
  function animate(t,age){
    const wait=t-heard,focus=s(wait,0,.34)*(1-s(wait,2.41,3.51));
    const p=age-(index===2?.79:.119);
    const u=s(p,0,2.716),v=s(p,12.374,19.823);
    const approach=u*(1-v),q=6*u+20*v;
    const moving=sin(PI*u)+sin(PI*v);
    const alert=max(focus,approach);
    const phase=t*(index===2?1.32:1.04)+index*1.83;
    const inspect=s(p,3.47,4.36)*(1-s(p,4.94,5.84));
    if(kit){
      path(here,q,d,depth);
      mesh.position.set(here.x,.006,here.y);mesh.rotation.y=here.z;
      const drop=.029+moving*(.018+.018*cos(q*4*PI))+.061*inspect;
      b.Haunch.position.y=y-drop;
      for(const step of paws)step(q,drop);
    }else{
      mesh.position.set(-.194,.009,.187);mesh.rotation.y=.322;
    }
    const turn=kit?.845-d*(.112+.116*alert)-.081*moving:-.202+.277*sin(phase*.933)*alert;
    const shake=.084*sin(phase*1.343);
    const dip=kit?-.059*focus+.243*inspect+.044*sin(phase*3)-.029*alert:.067*sin(phase*1.72)+.197*approach;
    b.Neck.rotation.set(.58*dip,.34*turn+.25*shake,.054*cos(phase));
    b.Head.rotation.set(.42*dip+.026*sin(phase*3.7),.66*turn+.75*shake,
      .069*sin(phase*1.94)+.204*focus*d+.066*approach*d,'YXZ');
    b.Muzzle.rotation.x=.012*sin(phase*7.72)*alert;
    for(const side of [-1,1]){
      const twitch=s(cos(phase*2.732+side*1.617),.923,.998);
      b[side<0?'EarR':'EarL'].rotation.set(.059*sin(phase*1.8+side)+twitch*.151-.116*focus,
        side*(.15+.15*alert),-side*(.093*cos(phase*2.7)+.129*twitch-.082*focus));
    }
    for(let i=0;i<brush.length;i++){
      const lag=phase*(kit?3.71:1.43)-i*.478;
      const sway=(kit?.095:.054)+.061*alert;
      const wag=sin(lag)*sway;
      brush[i].rotation.y=wag+(kit?.032*d:-.022);
      if(kit)brush[i].rotation.x=.028+.041*cos(lag)+.026*focus;
      else brush[i].rotation.z=.047*sin(lag);
    }
    b.Head.getWorldPosition(center);b.Nose.getWorldPosition(snout);
  }
  return {animate,center,snout,touch:t=>{heard=t}};
}
