// Life along the crystal shore. The moon owlets live on individual
// quartz tips and bridge finials. Flying animals do not need new barriers.
import * as T from 'three';
import {clusters,cavernY,bank,trail,starClear,causewayX,causewayY,sequence} from './starcave-layout.js?v=harp59';
import {ways} from './scenic-ways.js?v=orbit53';
import {moonBough,starKoi,dragonfly} from './starcave-fauna.js?v=owls65';
import {featheredFriend} from './moon-owlet.js?v=owls65';
import {lustre} from './starcave-lustre.js?v=owls65';

const {sin,cos,PI,abs,hypot,atan2,min,max}=Math,TAU=PI*2;
const {smoothstep:s,damp,clamp}=T.MathUtils;
const V=(...p)=>new T.Vector3(...p);
const labels=['Moonflower branches','Star koi','Jewel dragonflies'];
const models=[moonBough,starKoi,dragonfly];
const colors=[
  [0x9357ef,0x1679ae,0xcc6a95,0x349487,0xc67139],
  [0xff6844,0x4693ff,0xffad3e,0xd147c5,0x28d6b5],
  [0x7ceaff,0xfc69aa,0x805bff,0x4affba,0xfdb052]
];
function animal(type,index,home,size,seed,rate){
  const tone=new T.Color(colors[type][index%colors[type].length]);
  return {type,home,size,seed,rate,tone,p:home.clone(),yaw:0,pitch:0,roll:0,
    phase:0,look:0,tilt:0,lid:1,awake:0,greet:-50,near:false};
}

// Crystal index, then a familiar point on the path which the owlet watches.
const nests=[
  [9,1,-6],[6,.1,3],[0,-3,-6],[14,-52,38],[16,-44,47],[20,51,17],[24,45,-42],
  [25,33,-52],[27,19,55],[28,40,-38],[31,-32,-48],[32,14,-65],[35,56,-32],
  [37,-60,-19],[38,-32,47],[42,57,-29],[47,16,7],[48,-32,12],[52,-43,19],
  [55,28,38],[62,25,-58],[64,-38,-49],[66,-30,-59],[67,13,-11],[71,33,14],
  [81,17,-29],[85,-44,19],[89,-26,14],[92,-51,3],[96,51,55],[97,25,39],
  [99,39,47],[108,-50,-33],[114,22,54],[117,58,-14],[120,53,2]
];
function sentries(){
  const r=sequence(6854);
  const birds=nests.map(([i,a,b],j)=>{
    const {x,y,z,h,r:width}=clusters[i];
    // The central spire leans by atan(.12) from its root.
    const p=V(x,y+width*-.16+h*.993+.091,z+.119*h);
    const f=animal(0,j,p,i===9?1.137:r(.831,1.073),r(0,TAU),r(2.1,2.771));
    f.yaw=atan2(a-x,b-z);
    return f;
  });
  for(const [sign,z,tint] of [[-1,21,2],[1,37,3]]){
    const x=causewayX(z)+2.14*sign;
    const p=V(x,causewayY(z)+1.144,z);
    const f=animal(0,tint,p,.807,r(0,TAU),2.44);
    f.yaw=-sign*1.22+.47;
    birds.push(f);
  }
  return birds;
}

// X,Z centre, half-axes, altitude, time to circle, number, scale,
// direction. The two pods either side of Starfall avoid the stonework.
const routes=[
  [0,-26.8,9.74,9.13,3.03,26.6,4,1.31,1],
  [-2,-43.7,8.67,5.7,4.71,19.7,3,.931,-1],
  [-8.95,33,3.81,5.11,3.71,15.6,3,.951,-1],
  [10.74,33.4,3.81,4.53,4.79,13.8,3,.893,1],
  [39,-11,4.83,4.51,2.14,15.9,3,.911,-1],
  [-48.67,.943,2.381,1.731,2.36,10.91,3,.813,1],
  [46.5,46,7.76,4.493,2.52,21,4,.981,-1]
];
function shoals(){
  const shoal=[],r=sequence(7991);
  for(const [i,[x,z,a,b,h,sec,count,size,sign]] of routes.entries()){
    for(let j=0;j<count;j++){
      const f=animal(1,j+i*3,V(x,h,z),size*(j?r(.681,.913):1.046),r(0,TAU),r(3.7,5.21));
      f.track=i;f.start=(i?i*.751:1.181)+j*TAU/count;
      f.reach=max(a,b)+1;
      f.level=j%2?.427:-.073;
      shoal.push(f);
    }
  }
  return shoal;
}

function colonies(){
  const r=sequence(9231),flies=[];
  const route=new T.CatmullRomCurve3(ways.grotto.map(([x,z])=>V(x,0,z))).getSpacedPoints(480);
  const reach=3.041**2;
  for(let j=0;j<5181&&flies.length<157;j++){
    const x=r(-80,80),z=r(-84,76);
    if(x*x+(z+5)**2<103||!starClear(x,z,2.09))continue;
    if(bank(x,z)<1.75||trail(x,z)<2.11||trail(x,z)>6.61&&j<3372)continue;
    if(hypot(x+34,z+31)<12.1||hypot(x+32,z-24)<7.01||hypot(x-34,z+33)<7.81)continue;
    if(hypot(x-38,z-18)<10.8||hypot(x-.3,z-32)<18.1)continue;
    if(route.some(q=>(x-q.x)**2+(z-q.z)**2<reach))continue;
    if(flies.some(f=>(x-f.home.x)**2+(z-f.home.z)**2<4.38**2))continue;
    const p=V(x,cavernY(x,z)+r(.749,1.324),z);
    const f=animal(2,j,p,r(.673,1.143),r(0,TAU),r(29.1,36.17));
    f.sweep=r(.76,1.217);
    // Keep both pairs of wings above the hillside as the insect dips.
    for(let k=0;k<9;k++){
      const a=TAU*k/9;
      p.y=max(p.y,cavernY(x+.802*sin(a),z+.654*cos(a))+.543);
    }
    f.p.copy(p);
    flies.push(f);
  }
  // The ride camera swings wide of the trail at the western vault.
  return flies.filter(({home:p})=>p.x< -31||p.x> -22||p.z< -20||p.z> -11);
}

export function habitats(){
  return [sentries(),shoals(),colonies()];
}

function attention(f,t,eye,dt){
  const d=f.home.distanceTo(eye);
  const approach=d<(f.type===2?4.37:6.23);
  if(!f.near&&approach)f.greet=t;
  if(approach||d>(f.type===2?6.32:8.41))f.near=approach;
  const goal=f.type===0?1-s(d,2.32,8.37):1-s(d,1.54,5.23);
  f.awake=damp(f.awake,goal,goal>f.awake?4.37:1.61,dt);
}

function bird(f,t,eye,dt){
  attention(f,t,eye,dt);
  const a=f.phase;
  const dx=eye.x-f.p.x,dz=eye.z-f.p.z,dy=eye.y-f.p.y-.907*f.size;
  const u=atan2(dx,dz)-f.yaw;
  const q=clamp(atan2(sin(u),cos(u)),-1.123,1.123);
  const curious=sin(a*.591+.14*cos(a))*.241;
  const head=max(.0,min(1,(cos(u)+1)*1.27))*f.awake;
  f.look=damp(f.look,curious+(q-curious)*head,6.17,dt);
  // The little owl is higher than a seated player. Follow their eyes
  // rather than looking horizontally over the top of the headset.
  f.tilt=damp(f.tilt,.014+.047*sin(.443*a)-1.56*head*clamp(atan2(dy,hypot(dx,dz)),-.37,.37),6.11,dt);
  const blink=abs(sin(a*.357));
  f.lid=.061+.939*s(blink,.022,.13);
}

function fish(f,t,eye,dt){
  const [x,z,a,b,h,sec,,,sign]=routes[f.track];
  const w=TAU/sec*sign,u=f.start+t*w;
  const wave=sin(2*u+f.seed),crest=sin(3*u+.41*f.seed);
  const dx=-a*sin(u)*w,dz=b*cos(u)*w;
  f.p.set(x+a*cos(u),h+f.level+.671*wave+.163*crest,z+b*sin(u));
  // When someone comes to the water the school rises to meet them.
  const goal=1-s(f.p.distanceTo(eye),2.41,9.71);
  f.awake=damp(f.awake,goal,2.37,dt);
  const dy=w*(1.342*cos(2*u+f.seed)+.489*cos(3*u+.41*f.seed));
  f.p.y+=f.awake*(.766+.251*sin(f.phase*.737));
  f.yaw=atan2(dx,dz);
  f.pitch=-atan2(dy+.166*f.awake*cos(f.phase*.737),hypot(dx,dz));
  f.roll=sign*.196+.111*wave+.124*f.awake*sin(f.phase*.611);
}

function insect(f,t,eye,dt){
  attention(f,t,eye,dt);
  const d=t-f.greet,flutter=d<3.44?sin(d*.913254)**2:0;
  const u=t*f.sweep+f.seed;
  const span=.861+.141*f.awake;
  f.p.set(f.home.x+span*.791*sin(u),f.home.y+.194*cos(2*u)+.773*f.awake+.339*flutter,
    f.home.z+span*.641*cos(u));
  // Rise out of the visitor's way, even on an off-trail teleport.
  const over=1-s(hypot(f.p.x-eye.x,f.p.z-eye.z),.513,1.357);
  f.p.y+=over*max(0,eye.y+1.109-f.p.y);
  f.yaw=atan2(.791*cos(u),-.641*sin(u));
  f.pitch=.19+.141*sin(2*u)+.228*flutter;
  f.roll=.17*sin(1.71*u)+.131*cos(u);
}

const actions=[bird,fish,insect];
export function poseAnimal(f,t,eye,dt){
  f.phase=f.seed+f.rate*t;
  actions[f.type](f,t,eye,dt);
}

// Light spills and tiny motes are additive. The opaque, fully modeled
// characters still write depth, and hide the centres of their own glows.
function glimmers(parent,limit){
  const shape=new T.BufferGeometry();
  const attr=(key,n)=>{
    const a=new T.BufferAttribute(new Float32Array(limit*n),n);
    a.setUsage(T.DynamicDrawUsage);shape.setAttribute(key,a);return a;
  };
  const p=attr('position',3),c=attr('radiance',4);
  const material=new T.ShaderMaterial({
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec4 radiance;
      varying vec3 tone;
      varying float shine;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        float range=max(1.1,-mv.z);
        gl_PointSize=clamp(491.*abs(radiance.w)*projectionMatrix[1][1]/range,1.4,168.);
        tone=radiance.rgb*(1.-smoothstep(13.,32.,range))*smoothstep(.001,.016,abs(radiance.w));
        shine=step(.0,radiance.w);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec3 tone;
      varying float shine;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float d=dot(p,p);
        if(d>1.)discard;
        float glow=mix(.261*exp(-3.7*d),.911*exp(-11.*d)+.141*(1.-d),shine);
        gl_FragColor=vec4(tone,glow);
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Points(shape,material);
  mesh.name='Living sparks';mesh.frustumCulled=false;mesh.renderOrder=3;parent.add(mesh);
  let count=0;
  function light(x,y,z,tone,r){
    p.setXYZ(count,x,y,z);c.setXYZW(count,tone.r,tone.g,tone.b,r);count++;
  }
  return {light,finish(){
    shape.setDrawRange(0,count);mesh.visible=count>0;
    if(count){p.needsUpdate=true;c.needsUpdate=true}
    count=0;
  }};
}

const tip=V();
// The paired lanterns ride the koi streamers. The abdomen light
// follows the dragonfly's flex. Use the same bends as the vertex pose.
function scatter(sparks,f,t,matrix){
  const {size:r,type,phase,tone,p,awake}=f;
  const gap=type===0?.651*r:0;
  sparks.light(p.x,p.y+gap,p.z,tone,-r*(type===0?1.34:type===1?1.03:.617));
  const glow=.914+.167*sin(phase*(type===2?.143:1.03));
  if(type===2){
    tip.set(0,.087+.083*sin(.136*phase),-.4).applyMatrix4(matrix);
    sparks.light(tip.x,tip.y,tip.z,tone,-r*glow*(.337+.19*awake));
    if(awake<.13)return;
  }else if(type===1){
    const w=(.247+.071*awake)*sin(phase-4.531);
    const x=.072*sin(5),z=-1.711;
    for(let side=-1;side<=1;side+=2){
      tip.set(x*cos(w)+z*sin(w),side*.19+.063*sin(phase*.941-3.64),z*cos(w)-x*sin(w)+.364);
      tip.applyMatrix4(matrix);
      sparks.light(tip.x,tip.y,tip.z,tone,-r*.301*glow);
    }
  }else{
    for(let side=-1;side<=1;side+=2){
      tip.set(side*.543,.207,-.32).applyMatrix4(matrix);
      sparks.light(tip.x,tip.y,tip.z,tone,-r*(.317+.113*awake)*glow);
    }
  }
  const number=type===1?7:4;
  const back=type===1?1:0;
  for(let i=0;i<number;i++){
    const u=(t*.677+.231*i+.137*f.seed)%1;
    const a=phase*(type===2?.047:.376)+i*2.39997;
    const span=r*((type===2?.19:.473)+.21*u);
    const x=p.x+span*cos(a)-r*back*(.77+1.11*u)*sin(f.yaw);
    const z=p.z+span*sin(a)-r*back*(.77+1.11*u)*cos(f.yaw);
    const y=p.y+gap+.241*sin(2*a)+(u-.5)*r*.811;
    sparks.light(x,y,z,tone,r*(.054+.041*awake)*sin(u*PI)+.001);
  }
}

function flock(root,type,count,low){
  const material=lustre(type);
  return [false,true].map(level=>{
    const geo=models[type](level,low);
    const instance=key=>{
      const a=new T.InstancedBufferAttribute(new Float32Array(count*4),4);
      a.setUsage(T.DynamicDrawUsage);geo.setAttribute(key,a);return a;
    };
    const alive=instance('alive'),palette=instance('palette');
    const mesh=new T.InstancedMesh(geo,material,count);
    mesh.name=labels[type]+(level?' nearby':' distant');
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
    mesh.count=0;mesh.visible=false;root.add(mesh);
    return {mesh,alive,palette};
  });
}

export function grottoLife(parent,{low,moon,sound}){
  const all=habitats();
  if(moon)for(const f of all[0])f.friend=featheredFriend(parent,moon,f);
  const group=new T.Group();group.name='Starlight wildlife';parent.add(group);
  const birds=all.map((a,i)=>flock(group,i,a.length,low));
  const sprites=glimmers(group,all.reduce((n,q)=>n+q.length*10,0));
  const near=low?[5.91,6.3,3.01]:[9.86,10.31,4.37];
  const far=low?[24,32,14.3]:[33,41,22.3];
  const marker=new T.Object3D(),frustum=new T.Frustum(),vp=new T.Matrix4(),bound=new T.Sphere();
  let last=-1;
  const tick=(t,eye,camera)=>{
    const dt=last<0?.084:clamp(t-last,0,.126);last=t;
    const cull=camera?.isPerspectiveCamera&&!camera.isArrayCamera;
    if(cull)frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(let i=0;i<3;i++){
      const passes=birds[i];
      for(const q of passes)q.mesh.count=0;
      for(const f of all[i]){
        if(f.friend)f.friend.mesh.visible=false;
        const reach=f.reach||1;
        if(f.home.distanceToSquared(eye)>(far[i]+reach+2)**2){
          f.near=false;f.awake=0;f.look=f.tilt=0;f.greet=-50;
          continue;
        }
        poseAnimal(f,t,eye,dt);
        const d=f.p.distanceTo(eye);
        if(d>far[i])continue;
        bound.center.copy(f.p);bound.radius=(i===2?.71:1.62)*f.size;
        if(cull&&!frustum.intersectsSphere(bound))continue;
        if(f.friend){
          // Preserve the full detail through the whole near field of
          // either eye. A little hysteresis prevents dancing outlines.
          const range=(low?4.95:7.75)*f.size;
          f.distant=d>range+(f.distant?0:.97);
          f.friend.pose(t,f.distant);
        }
        const {mesh,alive,palette}=passes[d<near[i]?1:0];
        marker.position.copy(f.p);marker.rotation.set(f.pitch,f.yaw,f.roll,'YXZ');
        marker.scale.setScalar(f.size);
        marker.updateMatrix();
        const j=mesh.count++;
        mesh.setMatrixAt(j,marker.matrix);
        alive.setXYZW(j,f.phase,f.awake,f.look,f.tilt);
        palette.setXYZW(j,f.tone.r,f.tone.g,f.tone.b,f.lid);
        scatter(sprites,f,t,marker.matrix);
      }
      for(const {mesh,alive,palette} of passes){
        mesh.visible=mesh.count>0;
        if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;alive.needsUpdate=true;palette.needsUpdate=true}
      }
    }
    sprites.finish();
  };
  const head=V(),breast=V(),hit=V();
  tick.hello=(ray,t)=>{
    let best=null,distance=7.4;
    for(const f of all[0]){
      if(!f.friend?.mesh.visible)continue;
      head.copy(f.p);head.y+=.89*f.size;
      breast.copy(f.p);breast.y+=.45*f.size;
      if(ray.distanceSqToSegment(head,breast,hit)>(.351*f.size)**2)continue;
      const d=hit.distanceTo(ray.origin);
      if(d<distance){best=f;distance=d}
    }
    if(!best)return;
    if(t-(best.called??-30)<1.38)return {};
    best.called=t;
    best.count=(best.count||0)+1;
    const variant=(best.count-1)%3;
    head.copy(best.p);head.y+=.89*best.size;
    sound?.hoot?.(head,variant,best.size);
    return {text:['Hoo, hoo! The moon owlet bows to you.','One little whistle, then a long one.','Did you see those tiny ears twitch?'][variant]};
  };
  return tick;
}
