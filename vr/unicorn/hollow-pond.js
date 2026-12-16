import * as T from 'three';
import {V,C,TAU,PI,sin,cos,abs,s,max,sequence,seats,ground,level,bank} from './hollow-plan.js?v=honey43';
import {Bed,softPetals} from './hollow-botany.js?v=forest45';

const cream=C(0xffeecb),white=C(0xfffcec),gold=C(0xffa424);
const emerald=C(0x287956),mint=C(0x81c661),root=C(0x285332),sun=C(0xb8d86c);
const pinks=[0xff4e8c,0xef78b6,0xf87e97,0xd964c1,0xef7185].map(C);

function water(group,sky,state){
  const mat=new T.ShaderMaterial({
    uniforms:{panorama:{value:sky},clock:state.clock,moon:state.night,bloom:state.pulses[4],
      pads:{value:seats.map(([x,z,r])=>V(x,z,r))}},
    vertexShader:`varying vec3 world;
      void main(){
        vec4 v=modelMatrix*vec4(position,1.);
        world=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;
      }`,
    fragmentShader:`varying vec3 world;
      uniform sampler2D panorama;
      uniform float clock,moon,bloom;
      uniform vec3 pads[5];
      void main(){
        vec2 p=world.xz;
        float shift=.22*sin(p.y*3.1+clock)+.14*cos(p.x*3.+.67*clock);
        vec2 wave=vec2(sin(p.x*6.+p.y*3.15+clock),cos(p.y*4.2+p.x*2.2-.88*clock))*.026;
        wave+=.017*cos(vec2(11.,16.)*p.xy+clock+5.*shift);
        float cover=1.;
        float ripple=0.;
        for(int i=0;i<5;i++){
          vec3 lily=pads[i];
          float r=length(p-lily.xy);
          cover*=.25+.75*smoothstep(.92*lily.z,1.22*lily.z,r);
          ripple+=.14*(1.-smoothstep(lily.z,lily.z+2.,r))*sin(18.*r-clock*4.4);
        }
        vec3 ray=normalize(world-cameraPosition);
        vec3 n=normalize(vec3(wave.x,1.,wave.y+ripple*.17));
        vec3 d=reflect(ray,n);
        vec2 q=vec2(.5+.129*atan(d.x,-d.z),.39+.413*d.y);
        vec3 sky=texture2D(panorama,q).rgb;
        float rim=pow(1.-max(.001,d.y),2.);
        vec3 g=mix(vec3(.029,.318,.269),vec3(.91,.461,.051),.53+shift*.33);
        g*=.93+ripple;
        g+=vec3(.067,.14,.076)*sin(world.x*.341+world.z*.44);
        vec3 col=mix(g,sky,.117+.442*rim)*cover;
        float sparkle=pow(max(0.,dot(d,normalize(vec3(.3,.31,.91)))),253.);
        col+=vec3(1.,.74,.26)*sparkle*.94;
        col+=bloom*max(.0,ripple)*vec3(2.5,1.45,.17);
        col*=mix(vec3(1.),vec3(.35,.43,.71),moon);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(33,24),mat);
  mesh.name='Nectar ripples';mesh.position.set(8,level,39);mesh.rotation.x=-.5*PI;group.add(mesh);
}
function pad(b,x,z,r){
  const point=(u,v)=>{
    const a=TAU*u*.944+.43*z;
    const d=r*v*(.979+.029*cos(17*a));
    return V(x+cos(a)*d,level+.029+.043*v+.055*v**11*sin(7*a),z+sin(a)*d);
  };
  b.sheet(42,7,(u,v)=>[point(u,v),emerald.clone().lerp(mint,v*v).multiplyScalar(.69+.161*cos(u*PI*14))]);
  for(let j=0;j<=14;j++){
    const u=j/14;
    b.tube(t=>point(u,.981*t),t=>.019-.015*t,root,mint,4,4);
  }
}
// Identical seam and vertex order preserves the lily's individual
// petals, veins and edges as the blossom opens.
function lotus(low,open){
  const b=new Bed();
  for(let layer=0;layer<3;layer++){
    const count=layer===0?11:9;
    for(let j=0;j<count;j++){
      const a=TAU*(j+.37*layer)/count;
      const len=1.01-.093*layer+.064*sin(7*a);
      const pitch=open?.132+.29*layer:1.211+.074*layer;
      b.sheet(low?4:7,low?5:9,(u,v)=>{
        const width=(u*2-1)*(.051+.26*(sin(PI*v)**.83))*(1-.072*layer);
        const bend=.24*sin(PI*v)+.12*abs(2*u-1)**2*v;
        const r=.067+len*v*cos(pitch)+.189*sin(PI*v)-.046*bend;
        const y=.119+len*v*sin(pitch)+.18*layer*.16+.32*bend;
        const p=V(r*cos(a)-width*sin(a),y,r*sin(a)+width*cos(a));
        const tint=cream.clone().lerp(white,s(v,.211,.62)).multiplyScalar(.721+.241*sin(PI*u));
        return [p,tint,.22*v];
      });
    }
  }
  return b.geometry();
}

export function pond(parent,{sky,low},state){
  const group=new T.Group();group.name='Nectar lily pond';parent.add(group);
  water(group,sky,state);
  const leaves=new Bed(),bankPlants=new Bed(),rand=sequence(738384);
  const bloom=lotus(low,false),wide=lotus(low,true);
  for(const attr of ['position','normal'])bloom.morphAttributes[attr]=[wide.attributes[attr]];
  const buds=seats.map(([x,z,r],j)=>{
    pad(leaves,x,z,r);
    const mat=softPetals(state.clock);mat.color.copy(pinks[j]);
    const lot=new T.Mesh(bloom,mat);lot.name='Nectar lily '+(j+1);
    lot.position.set(x,level+.072,z);lot.scale.setScalar(.81*r);group.add(lot);
    const core=lot.position.clone().add(V(0,.29,0));
    for(let i=0;i<22;i++){
      const a=TAU*i/22;
      const filament=t=>core.clone().add(V(.241*t*cos(a),.313*t,.241*t*sin(a)));
      leaves.tube(filament,.027,gold,cream,5,3);
      leaves.ellipse(filament(1),V(.054,.081,.054),gold,6,4);
    }
    leaves.ellipse(core,V(.233,.132,.233),gold,10,6);
    return lot;
  });
  for(let i=0;i<128;i++){
    const a=i*2.39996,x=8+cos(a)*rand(10.61,12.62),z=39+sin(a)*rand(7.6,9.34);
    if(bank(x,z)>1.17||z<33)continue;
    const p=V(x,ground(x,z)-.088,z);
    const h=rand(.84,2.14),angle=rand(0,TAU),bend=rand(.09,.261);
    const stalk=t=>p.clone().add(V(cos(angle)*t*t*bend,t*h,sin(angle)*t*t*bend));
    bankPlants.tube(stalk,.029,root,sun,5,3,.88);
    bankPlants.tube(t=>stalk(.714+.221*t),t=>.083*sin(t*PI)**.22,C(0x763323),C(0xd68739),6,6,.88);
    for(let j=0;j<4;j++)bankPlants.leaf(p,angle+j*2.39,.472,h*rand(.27,.83),.091,root,mint,.69);
  }
  leaves.build(group,'Water lily leaves',new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.41}));
  bankPlants.build(group,'Bulrushes',softPetals(state.clock));
  const drops=new Bed();
  drops.ellipse(V(),V(.226,.249,.221),(u,v)=>gold.clone().lerp(cream,v**4),12,8);
  drops.ellipse(V(-.081,.117,-.154),V(.047,.06,.042),white,7,4);
  const pearls=new T.InstancedMesh(drops.geometry(),new T.MeshStandardMaterial({
    vertexColors:true,roughness:.113,metalness:.146,emissive:0x914c03,side:T.DoubleSide
  }),buds.length);
  pearls.name='Honey drops';pearls.frustumCulled=false;group.add(pearls);
  const pose=new T.Matrix4();
  return function tick(t,eye){
    group.visible=(eye.x-8)**2+(eye.z-39)**2<(low?43:64)**2;
    if(!group.visible)return;
    const age=state.ages[4];
    for(let i=0;i<buds.length;i++){
      const lot=buds[i],p=lot.position;
      const phase=age-i*.417,up=s(phase,1.13,2.88)*(1-s(age,13.31,15.43));
      const show=s(phase,.01,1.74)*(1-s(age,14.47,17.63));
      lot.morphTargetInfluences[0]=.173+.773*show+.047*sin(t*.72+i);
      lot.rotation.y=.073*sin(t*.79+i*.84);
      lot.position.y=level+.063+.034*sin(t*1.27+i);
      pose.makeScale(.931,.941,.921);
      pose.setPosition(p.x,p.y+.433+up*(.973+.246*sin(t*2.17+i*.93)),p.z);
      pearls.setMatrixAt(i,pose);
    }
    pearls.instanceMatrix.needsUpdate=true;
  };
}
