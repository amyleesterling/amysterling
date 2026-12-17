// Cloisonné badges. All three are real curved pieces on a shallow stand,
// sharing the same choices as the play row and controller signs.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,PI,TAU,sin,cos,s,abs,min,max,lerp,ice} from './frost-plan.js?v=rooted57';

const names=['Turquoise spiral','Shooting star','Heart locket'];
const tones=[C(0x19e8f9),C(0xffdc59),C(0xff5388)],shades=[C(0x102870),C(0x943005),C(0x85184f)];
const gold=C(0xffb244),light=C(0xfff5cb),cream=C(0xfffdf6),bronze=C(0x855939),blue=C(0x8fc2fd);
const ring=(r,y=0,z=0)=>t=>V(r*sin(TAU*t),y+r*cos(TAU*t),z);
function badge(i,low){
  const b=new Bed(),dark=shades[i],tint=tones[i],n=low?20:36;
  const line=(p,r,c=gold,k=n)=>b.tube(p,r,c,c,low?5:7,k);
  b.ellipse(V(),V(.273,.273,.089),(u,v)=>dark.clone().lerp(tint,.041+.297*v),n,low?9:14);
  line(ring(.273),.022,bronze);
  line(ring(.266,0,.019),.016,light);
  line(ring(.228,0,.047),.008,tint);
  for(let j=0;j<(low?12:18);j++)b.ellipse(ring(.243,0,.042)(j/(low?12:18)),V(.011,.011,.011),cream,5,3);
  if(i===0){
    const arabesque=t=>V((.002+.191*t)*cos(-2+t*9.883),(.002+.191*t)*sin(-2+t*9.883),.099-.021*t);
    line(arabesque,t=>.016+.019*sin(PI*t),tint,low?24:40);
    line(t=>arabesque(t).add(V(-.008,.013,.018)),.007,cream,low?24:40);
    b.ellipse(V(0,0,.119),V(.037,.037,.021),light,9,5);
  }else{
    const path=t=>{
      const a=t*TAU;
      if(i===2)return V(.186*sin(a)**3,.017+.0112*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),.091);
      const r=cos(5*a)>0?.197:.091;
      return V(r*sin(a),r*cos(a),.091);
    };
    b.sheet(low&&i===2?20:i===2?36:10,4,(u,v)=>{
      const p=path(u);p.x*=v;p.y*=v;p.z+=.051*(1-v*v);
      const q=dark.clone().lerp(tint,.96-.233*v).lerp(light,.251+.13*cos(TAU*u+2.5));
      return [p,q];
    },true);
    line(path,.011,light,i===2?(low?20:36):10);
    b.ellipse(V(-.053,.041,.142),V(.029,.011,.009),cream,7,4);
  }
  return b.geometry();
}
function star(){
  const b=new Bed();
  b.sheet(10,2,(u,v)=>{
    const a=u*TAU,r=sin(PI*v)*(cos(5*a)>0?1:.481)+.004;
    return [V(r*sin(a),r*cos(a),.42*v-.21),cream];
  },true);
  return b.geometry();
}

export function charms(group,{low},front,at){
  const rack=new T.Group();rack.name='Ice dancers’ music box';group.add(rack);
  const seats=new Bed();
  const jewelry=tones.map((tint,i)=>{
    const x=(i-1)*.852;
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.36,side:T.DoubleSide,
      emissive:tint,emissiveIntensity:.023});
    mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`float edge=1.-abs(dot(normal,normalize(vViewPosition)));
        outgoingLight+=diffuseColor.rgb*vec3(.311,.237,.161)+vec3(.197,.181,.147)*edge*edge;
        #include <opaque_fragment>`);
    };
    const m=new T.Mesh(badge(i,low),mat);
    m.name=names[i];
    m.position.set(x,.369,0);m.rotation.x=-.38;rack.add(m);
    seats.ellipse(V(x,.028,.024),V(.391,.073,.252),blue,low?13:21,5);
    seats.ellipse(V(x,.072,.039),V(.312,.046,.19),gold,low?13:21,5);
    seats.tube(u=>V(x,.041+.347*u,-.053),v=>.107-.061*v,bronze,light,8,3);
    seats.tube(u=>V(x+.319*cos(u*TAU),.072,.204*sin(u*TAU)),.014,gold,light,5,19);
    return m;
  });
  seats.build(rack,'Pale gold music box feet',new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.19,side:T.DoubleSide}));
  at(rack.position,0,9.18);rack.rotation.y=front;
  const q=new T.Object3D(),n=low?45:78;
  const mobile=new T.InstancedMesh(star(),new T.MeshBasicMaterial({side:T.DoubleSide}),n+3);
  mobile.name='A sky full of stars';mobile.frustumCulled=false;group.add(mobile);
  mobile.instanceMatrix.setUsage(T.DynamicDrawUsage);mobile.count=0;
  mobile.setColorAt(0,cream);mobile.instanceColor.setUsage(T.DynamicDrawUsage);
  const pulses=[-31,-31,-31],p=V();
  let burst=0,time=-31;
  // Move the drawn heart above the dancers, so a visitor at ice level
  // can read both its lobes even when the blade trails are foreshortened.
  function tick(t,order,step,j,active,u,w){
    let count=0;
    const draw=(pos,size,tilt,color)=>{
      if(size<.001)return;
      q.position.copy(pos);q.rotation.set(.147,front,tilt,'YXZ');q.scale.setScalar(size);q.updateMatrix();
      mobile.setMatrixAt(count,q.matrix);mobile.setColorAt(count++,color);
    };
    for(const [i,m] of jewelry.entries()){
      const pulse=1-s(t-pulses[i],0,.861);
      m.material.emissiveIntensity=.089+.43*pulse+(i===active?.159:0);
      m.position.y=.369+.071*pulse;
      m.rotation.z=.19*pulse*sin((t-pulses[i])*11.4);
      if(i>=order.length||w===0)continue;
      const size=i===j?.091:.057;
      const dot=at(p,(i-1)*.493,8.17);
      dot.y=ice+.703+.043*sin(t*4+i);
      draw(dot,size*w,.217*sin(t*2.1+i),tones[order[i]]);
    }
    if(active===2){
      for(let k=0;k<n;k++){
        const f=k/n;
        if(abs(f-.5)<.5-.51*s(u,.04,.81))continue;
        const a=TAU*f;
        at(p,1.49*sin(a)**3,4.553);
        p.y=ice+2.416+.064*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a));
        draw(p,(.071+.029*cos(k*8.177+3.34*t))*(1-s(u,.839,1)),.317*k+u,tones[2]);
      }
    }
    const jump=active===1&&u>.395&&u<.795;
    const since=jump?(u-.395)*3.14:t-time;
    if(since>=0&&since<1.49){
      const color=tones[jump?1:burst];
      const show=1-s(since,1.009,jump?1.25:1.49);
      for(let k=0;k<n&&count<n+3;k++){
        const side=2*(k%2)-1,f=.5+.5*cos(k*7.241);
        const a=2.399*k,d=(.39+.991*f)*since;
        at(p,side*1.51+cos(a)*d,4.149+.74*sin(a)*d);
        p.y=ice+1.173+(.81+1.64*f)*(1-(since-.613)**2*1.97);
        if(p.y<ice+.11)continue;
        const size=(.042+.039*f)*sin(min(1,since*6.97)*PI*.5)*show;
        if(size>.003)draw(p,size,k*2.341+since*3,color);
      }
    }
    mobile.count=count;mobile.visible=count>0;
    if(count)mobile.instanceMatrix.needsUpdate=mobile.instanceColor.needsUpdate=true;
  }
  return {
    tick,
    point:i=>jewelry[i].getWorldPosition(V()),
    reward(i,t){pulses[i]=t;burst=i;time=t},
    hit(ray){
      rack.updateWorldMatrix(true,true);
      for(const hit of ray.intersectObjects(jewelry,false)){
        if(hit.distance<=12.1)return jewelry.indexOf(hit.object);
      }
      return -1;
    }
  };
}
