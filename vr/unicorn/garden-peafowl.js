// The family lives on the lawn east of the bluebell glade. All visitor
// coordinates are in the same local frame as the rest of the estate.
import * as T from 'three';
import {bird,plantLeg} from './peafowl-rig.js?v=peacock15';
import {plumageMaterial,train} from './peafowl-plumage.js?v=peacock15';

const {abs,atan2,cos,sin,hypot,PI,max,min,floor}=Math;
const {smoothstep:s,clamp,damp}=T.MathUtils;
const tau=2*PI;
const bell=(a,b,w)=>Math.exp(-(((a-b)/w)**2));

// Soft contact and belly shadows share one depth-tested draw.
function shadows(root){
  const g=new T.BufferGeometry(),points=[],tint=[],index=[],uv=[];
  const size=32,data=new Uint8Array(size*size*4);
  for(let i=0;i<size*size;i++){
    const r=hypot((i%size+.5)/size-.5,(floor(i/size)+.5)/size-.5);
    data[4*i+3]=255*(1-s(r,.04,.495));
  }
  const map=new T.DataTexture(data,size,size);
  map.magFilter=T.LinearFilter;map.needsUpdate=true;
  for(let j=0;j<13;j++){
    uv.push(0,0,1,0,1,1,0,1);
    const i=j*4;index.push(i,i+2,i+1,i,i+3,i+2);
    for(let k=0;k<4;k++){
      const a=j===12?.32:j%3?.57:.42;
      points.push(0,0,0);tint.push(0,0,0,a);
    }
  }
  g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(tint,4));
  const m=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false});
  const shade=new T.Mesh(g,m);root.add(shade);shade.frustumCulled=false;
  return (index,anchor,x,z,w,len)=>{
    const y=anchor.rotation.y,C=cos(y),S=sin(y),scale=anchor.scale.x;
    const pos=g.attributes.position;
    for(let k=0;k<4;k++){
      const a=(x+(k===0||k===3?-w:w))*scale,b=(z+(k<2?-len:len))*scale;
      pos.setXYZ(4*index+k,anchor.position.x+C*a+S*b,.005,anchor.position.z+C*b-S*a);
    }
    pos.needsUpdate=true;
  };
}

function steps(rig,at,phase,period,R,activity,vertical,shade,index){
  shade(index,at,0,.018,.358,.499);
  for(const [slot,leg]of rig.legs.entries()){
    const p=(phase+slot*.5)%1;
    const u=s(p,.58,1),swing=sin(PI*clamp((p-.58)/.42,0,1))*activity;
    const angle=R>0?(.29-p+u)*tau/period:0;
    const x=.078*leg.d;
    const radius=R/at.scale.x-x;
    const lateral=(1-cos(angle))*radius;
    const z=radius*sin(angle);
    const lift=swing*.071,pitch=swing*(.45-.71*u);
    leg.knee.position.x=x+lateral;
    plantLeg(leg,z,lift,vertical,pitch);
    leg.ankle.rotation.y=angle;
    shade(index+slot+1,at,x+lateral,z+.039,.064-.01*swing,.111-.015*swing);
  }
}

function expression(rig,t,tilt,bow,chirp,turn){
  const cycle=(t+.14*sin(t*1.54))%4.6;
  const blink=max(bell(cycle,1.73,.069),.86*bell(cycle,4.18,.061));
  for(const eye of rig.eyes)eye.scale.y=1-.98*blink;
  rig.neck.rotation.set(tilt*.56+bow*1.75,turn*.39,0);
  rig.throat.rotation.set(tilt*.44+bow*.97,turn*.2,0);
  rig.head.rotation.set(.061*sin(t*2.18)+.029-tilt*.51-bow*.92-chirp*.11,
    .26*sin(1.45*t)+turn*.63,.082*cos(1.45*t));
  rig.crest.rotation.x=.099*sin(6*t)+chirp*.13+.061*cos(3.2*t);
  rig.jaw.rotation.x=chirp*.284;
  rig.back.rotation.x=.037*sin(3.1*t)+.083*bow;
  for(const [k,wing]of rig.wings.entries()){
    wing.rotation.y=(k?1:-1)*(-.03-.035*cos(2.18*t)-.19*chirp);
    wing.rotation.x=.027*sin(2.29*t);
  }
}

// A circular walk lets each stance foot trace the opposite arc in local
// space. The short pauses let the hen dip to forage and the chicks catch up.
function stroll(t,b,shade,age){
  const {slot,rig,at}=b,chick=slot>1;
  const radius=[0,.776,.967,.598][slot],strides=chick?16:6;
  const q=(t+3.16)/7.17;
  const v=q-floor(q),ease=s(v,0,.758),path=floor(q)+ease;
  const moving=s(v,0,.056)*(1-s(v,.701,.804));
  const a=path*tau/3+.51-[0,0,1.12,2.036][slot],pace=path*strides+.29;
  const bow=chick?.26*bell(v,.888,.053):.98*bell(v,.857,.058)+.66*bell(v,.944,.037);
  const chirp=max(bell(age,chick?.52+.11*(slot-2):1.61,.133),bell(age,6.4+.075*slot,.105));
  const hop=chick?.089*max(bell(age,.52+.11*(slot-2),.151),bell(age,6.4+.075*slot,.147)):0;
  const tilt=.11+.09*moving*sin(pace*2*tau)+.069*sin(t*.94+slot);
  const breath=.005*cos(t*3.1+slot)+.012*moving*cos(2*tau*pace)-.046*bow;
  at.position.set(1.728+radius*sin(a),hop,1.504+radius*cos(a));
  at.rotation.y=a+.5*PI;
  rig.torso.position.y=.418+breath;
  steps(rig,at,pace,strides*3,radius,moving,breath,shade,slot*3);
  expression(rig,t+slot*1.76,tilt,bow,chirp,.32*cos(1.3*t+slot));
}

export function peafowl(parent,low,site=10){
  const root=new T.Group(),targets=[];
  root.name='Peacock Glade';root.position.set(103,-.038,-173);
  const material=plumageMaterial(low),shade=shadows(root);
  const family=['Peacock','Peahen','Peachick 1','Peachick 2'].map((kind,slot)=>{
    const at=new T.Group();at.name=kind+' perch';
    const rig=bird(at,kind,material,low);
    at.scale.setScalar([1.29,1.117,.393,.354][slot]);root.add(at);
    return {at,rig,slot};
  });
  const {rig,at}=family[0],fan=train(at,low);
  at.position.set(-.496,0,-.18);
  for(const {at}of family)at.traverse(part=>{
    if(part.isSkinnedMesh){part.userData.estate=site;targets.push(part)}
  });
  parent.add(root);
  let last=-100,spread=0,orient=0,previous=-1,entry=0;
  root.visible=false;
  function update(t,eye,moment){
    const x=eye.x-root.position.x,z=eye.z-root.position.z,d=hypot(x,z);
    root.visible=d<55;
    if(!root.visible)return;
    if(t>=last&&d>18&&t-last<(d>34?.131:.063))return;
    const dt=clamp(t-last,0,.16);last=t;
    const age=moment?.site===site?moment.age:-1;
    // Visitors may catch a little of the display from the path. A tap
    // summons a sustained fan with two waves of rattling quills.
    const ambient=(t+3.2)%29;
    const rest=s(ambient,12,14.3)*(1-s(ambient,18.9,21.33));
    if(age>=0&&(previous<0||age<previous))entry=spread;
    previous=age;
    const show=(entry+(1-entry)*s(age,.26,2.37))*(1-s(age,8.38,10.71));
    const desired=age>=0&&age<12?show:rest;
    spread=damp(spread,desired,7.7,dt);
    const shimmer=max(bell(age,2.86,.413),bell(age,6.29,.454),.57*bell(ambient,16,.47))*spread;
    const bow=.263*bell(age,.461,.246)+.137*bell(age,8.24,.338);
    const chirp=max(bell(age,1.61,.238),bell(age,6.4,.139));
    const interest=clamp(atan2(x-at.position.x,max(.27,z-at.position.z)),-.73,.73);
    orient=damp(orient,.49*interest,1.98,dt);
    at.rotation.y=orient+.061*sin(1.371*t)*spread;
    const breath=.008*cos(2.73*t)-.032*bow+.003*shimmer*sin(t*38);
    rig.torso.position.y=.418+breath;
    steps(rig,at,0,1,0,0,breath,shade,0);
    expression(rig,t,.07*sin(2.1*t)-.076*spread,bow,chirp,interest-orient);
    rig.back.rotation.x+=spread*1.38;
    fan(t,spread,shimmer,breath);
    shade(12,at,0,-1+.59*spread,.355+spread*1.73,1.236-.82*spread);
    for(let i=1;i<family.length;i++)stroll(t,family[i],shade,age);
  }
  return {root,targets,update};
}
