// The horses that pulled the carriage are the two that fly at the lookout.
// The same skeletons keep their crowns and bows, and leave the collars
// and traces on the dock. Nothing is cloned, loaded twice or reskinned.
import * as T from 'three';
import {texture} from '../cretaceous/field.js';
import {duetLens} from './lookout-lens.js?v=duet23';
import {lookoutFlight,showLength} from './lookout-flight.js?v=duet23';

export {showLength};
const {sin,cos,PI}=Math;
const {smoothstep:s,clamp}=T.MathUtils;
const point=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

// Two woven, twisting bands pick up the colours of the bows. A history
// sampled in seconds (not frames) works at any display refresh rate.
function stars(){
  return texture(64,64,c=>{
    c.translate(32,32);
    const g=c.createRadialGradient(0,0,0,0,0,32);
    g.addColorStop(0,'white');
    g.addColorStop(.14,'#fff8e4ca');g.addColorStop(.39,'#ffebfb34');
    g.addColorStop(1,'#fff0');
    c.fillStyle=g;c.fillRect(-32,-32,64,64);
    c.fillStyle='white';c.beginPath();c.moveTo(0,-31);
    for(let i=0;i<4;i++){c.quadraticCurveTo(3,-3,31,0);c.rotate(PI/2)}
    c.fill();
  });
}
function glitter(parent,map,side,history,step){
  const n=123,g=new T.BufferGeometry();
  const spots=new T.BufferAttribute(new Float32Array(n*3),3);
  const tones=new T.BufferAttribute(new Float32Array(n*4),4);
  g.setAttribute('position',spots);g.setAttribute('color',tones);
  const mat=new T.PointsMaterial({
    size:.37,vertexColors:true,transparent:true,map,toneMapped:false,
    blending:T.AdditiveBlending,depthWrite:false,fog:false
  });
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('gl_PointSize = size;','gl_PointSize = size * clamp(projectionMatrix[1][1]*.62,.86,2.4);');
  };
  const lights=new T.Points(g,mat);
  lights.frustumCulled=false;lights.renderOrder=3;parent.add(lights);
  return age=>{
    for(let j=0;j<n;j++){
      // Birth times are stable in seconds for pause and replay. Each star
      // slips away from the silk on a different current of air.
      const life=2.64+.74*sin(j*7.33),elapsed=age%life;
      const local=(elapsed+j*life/n)%life,u=(age-local)/step;
      const i=Math.floor(u),a=history[i],b=history[i+1];
      if(!a||!b||u<1){tones.setW(j,0);continue}
      const spread=.13+.71*local;
      const r=u-i,p=j*16.82;
      const x=a.p.x+r*(b.p.x-a.p.x)+spread*sin(p);
      const y=a.p.y+r*(b.p.y-a.p.y)+spread*.78*cos(p*1.28)-.18*local*local;
      const z=a.p.z+r*(b.p.z-a.p.z)+spread*cos(p);
      spots.setXYZ(j,x,y,z);
      const k=s(local,0,.15)*(1-s(local,life*.33,life))*(.11+.66*(.5+.5*cos(7*age+p))**6);
      tones.setXYZW(j,1,side<0?.79:.93,side<0?.41:1,k);
    }
    mat.opacity=s(age,3.6,4.6)*(1-s(age,showLength-2.1,showLength));
    spots.needsUpdate=tones.needsUpdate=true;
  };
}
function stream(parent,side,map){
  const n=67,seconds=2.62,step=seconds/n;
  const g=new T.PlaneGeometry(1,1,6,n);
  const pos=g.attributes.position,color=[];
  const shades=side<0?[0xfff9b9,0xffc056,0xfa056b,0xffbad8,0xeb2683,0xffcc6c,0xfffddb]:
    [0xfff7b7,0x31f9fc,0x1977ff,0xcfbcff,0x524aff,0x2eeaf4,0xfffbe5];
  const silk=shades.map(c=>new T.Color(c));
  for(let j=0;j<=n;j++)for(let i=0;i<7;i++)color.push(...silk[i].toArray(),(1-s(j/n,.25,1))*.85);
  g.setAttribute('color',new T.Float32BufferAttribute(color,4));
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,vertexColors:true,depthWrite:false,toneMapped:false});
  mat.forceSinglePass=true;
  const mesh=new T.Mesh(g,mat);
  mesh.frustumCulled=false;mesh.renderOrder=2;parent.add(mesh);
  const history=[];
  for(let i=0;i*step<showLength+step;i++){
    const pose=lookoutFlight(Math.min(i*step,showLength),side);
    if(!pose){history.push(null);continue}
    const {pos,rotation}=pose;
    const p=(side<0?point(.1,1.53,-1.46):point(.24,1.58,-1.48)).applyEuler(rotation).add(pos);
    const twist=.58*sin(i*step*3.72+side);
    history.push({p,v:point(sin(twist),cos(twist),0).applyEuler(rotation)});
  }
  const from=point(),v=point(),shift=point(),scales=[-1,-.91,-.82,0,.82,.91,1];
  const flicker=glitter(parent,map,side,history,step);
  return (age,knot)=>{
    flicker(age);
    let count=0;
    for(let j=0;j<=n;j++){
      const u=age/step-j,i=Math.floor(u);
      const a=history[i],b=history[i+1];
      if(!a||!b)break;
      const f=j/n;
      from.lerpVectors(a.p,b.p,u-i);
      if(!j){knot.getWorldPosition(shift);parent.worldToLocal(shift).sub(from)}
      from.addScaledVector(shift,1-s(f,0,.16));
      from.y+=f*(.58*sin(9*f+age*1.75+side)-.69*f);
      v.lerpVectors(a.v,b.v,u-i);
      const width=.012+.137*s(f,0,.22)*(1-s(f,.58,.99));
      for(let k=0;k<7;k++){
        const d=width*scales[k];
        pos.setXYZ(j*7+k,from.x+d*v.x,from.y+d*v.y,from.z+d*v.z);
      }
      count=j;
    }
    g.setDrawRange(0,count*36);pos.needsUpdate=true;
    mat.opacity=1-s(age,showLength-2.7,showLength);
  };
}

export function airshow(realm,crew){
  const stage=new T.Group();stage.name='Flight at Cloud Lookout';
  stage.visible=false;realm.add(stage);
  const map=stars();
  const pair=crew.team.map(f=>{
    const original=new Map();
    f.pivot.traverse(o=>{
      if(!o.material)return;
      for(const m of [o.material].flat()){
        if(!original.has(m))original.set(m,[m.opacity,m.transparent,m.alphaTest]);
      }
    });
    const fade=opacity=>{
      for(const [m,[amount,transparent,cutoff]] of original){
        const thin=transparent||opacity<1;
        if(thin!==m.transparent){m.transparent=thin;m.needsUpdate=true}
        m.opacity=opacity*amount;
        // The feather mask is tested after material opacity. Keep the same
        // vane silhouette throughout both fades, even at low opacity.
        if(cutoff>0)m.alphaTest=cutoff*Math.max(.001,opacity);
      }
    };
    return {f,fade,trail:stream(stage,f.side,map)};
  });
  function reset(){
    if(!stage.visible)return;
    stage.visible=false;
    for(const {f,fade}of pair){
      fade(1);f.collar.visible=true;
      crew.coach.add(f.pivot);
      f.pivot.visible=true;
    }
  }
  function update(age){
    if(!(age>=0&&age<showLength)){reset();return}
    if(!stage.visible){
      stage.visible=true;
      for(const {f}of pair){stage.add(f.pivot);f.collar.visible=false}
    }
    for(const {f,trail,fade}of pair){
      const {pivot,pony,side,wings}=f;
      const pose=lookoutFlight(age,side);
      pivot.visible=!!pose;
      if(!pose){trail(age,f.knot);continue}
      const {pos,rotation,spread,tuck,turn,opacity}=pose;
      pivot.position.copy(pos);pivot.rotation.copy(rotation);
      pony.update(age+1+side*.25,{air:1,tuck,turn,cycle:0});
      wings(age,spread,pose);
      fade(opacity);trail(age,f.knot);
    }
  }
  return {reset,update};
}

export function showLens(eye,fov,age,guided,yaw,pitch){
  const u=s(age,0,2.48)*(1-s(age,showLength-2,showLength));
  if(!guided)return fov+(clamp(360/PI*Math.atan(.56/eye.aspect),fov,104)-fov)*u;
  const shot=duetLens(age,eye.aspect);
  const view=shot||{yaw:0,pitch:.153,fov:clamp(360/PI*Math.atan(.56/eye.aspect),48,104)};
  // Manual look offsets remain in the visitor’s hands, even in the cut-ins.
  eye.rotation.x+=(pitch+view.pitch-eye.rotation.x)*u;
  eye.rotation.y+=(yaw+view.yaw-eye.rotation.y)*u;
  return fov+(view.fov-fov)*u;
}
