import * as T from 'three';
import {V,C,TAU,PI,sin,cos,abs,s,max,sequence,seats,ground,level,bank} from './hollow-plan.js?v=honey43';
import {Bed} from './hollow-botany.js?v=forest45';
import {pollen,leaf,stalk as culm} from './hollow-pollen.js?v=pomelo49';

const cream=C(0xffeecb),white=C(0xfffcec),gold=C(0xffac27);
const emerald=C(0x226f59),mint=C(0x86c668),root=C(0x1b5939),sun=C(0xb8d86c);
const pinks=[0xff518a,0xef81b6,0xff8199,0xd96fc1,0xfa8a91].map(C);

// The sandy bed, reeds and water share the meadow's exact depth grid.
// Parallax across the shallows never needs a second eye or camera.
function water(group,art,state){
  const {grass,sky,riverArt={},yAt=ground,low}=art;
  const mat=new T.ShaderMaterial({
    uniforms:{panorama:{value:sky},clock:state.clock,moon:state.night,bloom:state.pulses[4],
      current:{value:riverArt.current||grass},shale:{value:riverArt.granite||grass},
      pads:{value:seats.map(([x,z,r])=>V(x,z,r))}},
    vertexShader:`attribute float bed;
      varying vec3 world;
      varying float depth;
      void main(){
        vec4 v=modelMatrix*vec4(position,1.);
        world=v.xyz;depth=bed;gl_Position=projectionMatrix*viewMatrix*v;
      }`,
    fragmentShader:`varying vec3 world;
      varying float depth;
      uniform sampler2D panorama,current,shale;
      uniform float clock,moon,bloom;
      uniform vec3 pads[5];
      void main(){
        vec2 p=world.xz;
        float t=.211*clock;
        vec3 wave=texture2D(current,vec2(.261,.183)*p+vec2(.027,-.093)*t).rgb;
        vec3 chop=texture2D(current,vec2(.521,.747)*p.yx+vec2(-.111,.147)*t).rgb;
        vec2 slope=(wave.rg-.5)*.149+(chop.gr-.5)*.073;
        float shade=1.;
        float ripple=0.;
        for(int i=0;i<5;i++){
          vec3 lily=pads[i];
          vec2 offset=p-lily.xy;
          float r=length(offset);
          shade*=.21+.79*smoothstep(.87*lily.z,1.341*lily.z,r);
          float pass=(1.-smoothstep(lily.z,lily.z+1.851,r))*sin(17.9*r-clock*3.14);
          ripple+=pass;
          slope+=offset/max(.13,r)*pass*(.013+.023*bloom);
        }
        vec3 ray=normalize(world-cameraPosition);
        vec3 n=normalize(vec3(slope.x,1.,slope.y));
        vec3 d=reflect(ray,n);
        vec2 q=vec2(.5+.15915494*atan(d.x,-d.z),.423+.547*d.y);
        vec2 dx=dFdx(q),dy=dFdy(q);
        dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
        vec3 sky=textureGrad(panorama,q,dx,dy).rgb;
        sky=mix(vec3(.43,.627,.719),sky,smoothstep(.0,.017,min(q.x,1.-q.x)));
        sky=mix(vec3(.082,.169,.076),sky,smoothstep(.006,.193,d.y+.136*wave.b));
        float rim=1.-max(.001,d.y);
        float gloss=.091+.711*pow(rim,4.);
        float pool=smoothstep(.01,1.373,depth+.157*wave.b);
        vec2 at=p+.723*slope+max(.0,depth)*.371*ray.xz;
        vec3 bed=texture2D(shale,at*.539).rgb;
        float honey=.59+.21*sin(at.x*1.431+.663*at.y)+.16*cos(at.x*.69-at.y*.787);
        vec3 body=mix(bed*vec3(1.341,1.411,1.281),vec3(.911,.493,.086),honey*.427);
        vec3 deep=mix(vec3(.047,.341,.279),vec3(.031,.179,.157),pool);
        body=mix(body,deep,.957*pool*pool);
        float focus=smoothstep(.687,.971,(wave.b*.637+chop.b*.481));
        vec3 caustic=vec3(.87,.969,.621)*focus*(.51-.371*pool);
        float light=pow(max(0.,dot(d,normalize(vec3(.33,.31,.91)))),241.);
        vec3 col=mix(body+caustic+ripple*.023,sky,gloss);
        col+=vec3(.971,.871,.557)*light;
        col+=bloom*max(.0,ripple)*vec3(.153,.097,.026);
        col*=shade*(.641+.359*smoothstep(.029,.648,depth));
        col*=mix(vec3(1.),vec3(.287,.367,.594),moon);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const g=new T.PlaneGeometry(33,24,low?27:42,low?21:32);
  g.rotateX(-PI/2);g.translate(8,level,39);
  const p=g.attributes.position,d=[];
  for(let i=0;i<p.count;i++)d.push(level-yAt(p.getX(i),p.getZ(i)));
  g.setAttribute('bed',new T.Float32BufferAttribute(d,1));
  const mesh=new T.Mesh(g,mat);mesh.name='Nectar ripples';group.add(mesh);
}

function pad(b,x,z,r,low){
  const point=(u,v)=>{
    const a=TAU*u*.934+.43*z;
    const d=r*v*(.983+.027*cos(17*a)+.033*sin(5*a));
    const y=.059-.023*v+.007*sin(14*TAU*u)*v+v**7*(.034+.041*sin(7*a)+.027*cos(5*a));
    return V(x+cos(a)*d,level+y,z+sin(a)*d);
  };
  b.sheet(low?42:84,low?6:9,(u,v)=>{
    const tone=emerald.clone().lerp(mint,.091+.609*v**2+.199*v**11);
    tone.multiplyScalar(.643+.213*cos(u*TAU*14)+.193*sin(u*TAU*3));
    return [point(u,v),tone,0,4+u,v];
  });
  for(let j=0;j<=14;j++){
    const u=j/14;
    culm(b,t=>point(u,.981*t),t=>.016-.013*t,4,low?3:5,root,mint);
  }
  if(!low)for(let i=0;i<11;i++){
    const p=point(.404+.273*sin(2.427*i+x),.731+.173*cos(4.491*i+x));
    const size=.017+.009*cos(i*7.54);
    b.ellipse(p,V(size,size*.713,size),C(0xc6eeb8),5,3);
  }
}

// Identical vertex order preserves every curved petal, vein and margin
// as the individual blossoms open to release their nectar.
function lotus(low,open){
  const b=new Bed(),shadow=C(0xaf2151),light=C(0xffede3);
  for(let layer=0;layer<3;layer++){
    const count=layer===0?11:9;
    for(let j=0;j<count;j++){
      const a=TAU*(j+.37*layer)/count;
      const len=1.01-.093*layer+.064*sin(7*a);
      const pitch=(open?.132+.29*layer:1.211+.074*layer)+.061*sin(8.31*j+layer);
      b.sheet(low?4:7,low?6:9,(u,v)=>{
        const side=2*u-1;
        const width=side*(.012+.296*(sin(PI*v*.992)**.814))*(1-.084*layer);
        const bend=.231*sin(PI*v)+.137*abs(side)**2*v+.119*sin(3.77*a)*v**4;
        const r=.067+len*v*cos(pitch)+.174*sin(PI*v)-.079*bend+.013*side*sin(3*a);
        const y=.119+len*v*sin(pitch)+.18*layer*.16+.421*bend+.031*v*side;
        const p=V(r*cos(a)-width*sin(a),y,r*sin(a)+width*cos(a));
        const tint=shadow.clone().lerp(light,s(v,.083,.781)).lerp(white,v**3);
        tint.multiplyScalar(.709+.271*sin(PI*u)+.221*v+.079*sin(17.7*a));
        return [p,tint,.117*v,8+u,.147+.841*v];
      });
    }
  }
  return b.geometry();
}

export function pond(parent,art,state){
  const {low,yAt=ground}=art;
  const group=new T.Group();group.name='Nectar lily pond';parent.add(group);
  water(group,art,state);
  const leaves=new Bed(),bankPlants=new Bed(),rand=sequence(738384);
  const bloom=lotus(low,false),wide=lotus(low,true);
  for(const attr of ['position','normal'])bloom.morphAttributes[attr]=[wide.attributes[attr]];
  const buds=seats.map(([x,z,r],j)=>{
    pad(leaves,x,z,r,low);
    const mat=pollen(art,state);mat.color.copy(pinks[j]);mat.roughness=.559;
    const lot=new T.Mesh(bloom,mat);lot.name='Nectar lily '+(j+1);
    lot.position.set(x,level+.072,z);lot.scale.setScalar(.81*r);group.add(lot);
    // A waxy receptacle cups the bud all the way through its bob.
    const base=V(x,level+.119,z);
    const head=V(x,level+.239,z);
    leaves.ellipse(base,V(.173*r,.151,.173*r),root,12,6);
    for(let i=0;i<7;i++){
      const angle=i*2.399;
      leaf(leaves,head,angle,.213*r,.14+.063*cos(angle*5),.107,0,
        {stem:root,tip:mint,wind:0});
    }
    const core=lot.position.clone().add(V(0,.29,0));
    const count=low?15:27;
    for(let i=0;i<count;i++){
      const a=TAU*i/count;
      const filament=t=>core.clone().add(V(.241*t*cos(a),(.293+.047*sin(a*5))*t,.241*t*sin(a)));
      leaves.tube(filament,.021,gold,cream,4,2);
      leaves.ellipse(filament(1),V(.043,.077,.043),gold,5,3);
    }
    leaves.ellipse(core,V(.233,.132,.233),gold,10,6);
    return lot;
  });
  for(let i=0;i<(low?81:117);i++){
    const a=i*2.39996,x=8+cos(a)*rand(10.61,12.62),z=39+sin(a)*rand(7.6,9.34);
    if(bank(x,z)>1.17||z<33)continue;
    const p=V(x,yAt(x,z)-.088,z);
    const h=rand(.84,2.14),angle=rand(0,TAU),bend=rand(.09,.261);
    const stalk=t=>p.clone().add(V(cos(angle)*t*t*bend,t*h,sin(angle)*t*t*bend));
    culm(bankPlants,stalk,.019,5,3,root,sun);
    culm(bankPlants,t=>stalk(.714+.221*t),t=>.063*sin(t*PI)**.22,6,6,C(0x642d19),C(0xac6428));
    for(let j=0;j<4;j++)leaf(bankPlants,p,angle+j*2.39,.47,h*rand(.27,.83),.067,low?0:1,
      {stem:root,tip:sun,wind:.869,tilt:.293});
  }
  const wet=pollen(art,state);wet.roughness=.531;
  leaves.build(group,'Water lily leaves',wet);
  bankPlants.build(group,'Bulrushes',pollen(art,state));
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
