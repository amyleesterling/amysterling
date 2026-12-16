import * as T from 'three';
import {Inlay,gold,champagne,teal,pearl} from './ornaments.js?v=opal5';
import {V,C,PI,TAU,sin,cos,abs,max,min,hypot,isles,islandGap,sequence} from './ribbon-layout.js?v=silk8';
import {Fabric} from './ribbon-earth.js?v=charm40';
import {silk} from './ribbon-bridges.js?v=charm40';

const pink=0xff9dc8,ivory=0xffeedb,blue=0x418cca,flat=[PI/2,0,0];

function spray(parent,state,low){
  const points=[],seed=[],colors=[],rnd=sequence(761);
  for(let j=0;j<12;j++){
    const a=j*TAU/12;
    for(let i=0;i<(low?21:52);i++){
      const u=rnd(0,TAU);
      points.push(-53,5.21,17);
      seed.push(a+rnd(-.043,.043),rnd(.68,.96),rnd(0,1),rnd(.33,1.41));
      colors.push(...C(silk[j%7]).toArray());
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('jet',new T.Float32BufferAttribute(seed,4));
  g.setAttribute('shade',new T.Float32BufferAttribute(colors,3));
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock:state.clock,burst:state.pulses[4]},
    vertexShader:`
      uniform float clock,burst;
      attribute vec4 jet;
      attribute vec3 shade;
      varying vec3 color;
      void main(){
        float t=fract(jet.z+clock*jet.y);
        float lift=.57+burst+.27*sin(3.*clock+3.*jet.x);
        float d=1.+t*(2.33+.54*lift);
        vec3 world=position+vec3(d*sin(jet.x),12.*lift*t*(1.-t)-.831*t,d*cos(jet.x));
        vec4 view=modelViewMatrix*vec4(world,1.);
        gl_Position=projectionMatrix*view;
        color=mix(vec3(.62,.92,1.),shade,burst*.72);
        gl_PointSize=clamp(jet.w*52./max(1.,-view.z),1.1,17.);
      }`,
    fragmentShader:`
      varying vec3 color;
      void main(){
        vec2 v=gl_PointCoord*2.-1.;
        float r=length(v);
        if(r>1.)discard;
        float shine=1.-smoothstep(.05,.33,length(v-vec2(-.3)));
        gl_FragColor=vec4(color+shine,(.58+.37*r)*(1.-smoothstep(.88,1.,r)));
        #include <colorspace_fragment>
      }`
  });
  const jets=new T.Points(g,mat);jets.frustumCulled=false;jets.name='Dancing droplets';parent.add(jets);
}

export function springs(parent,{low,sky,gem},state){
  const q=isles[4],group=new T.Group();
  group.name='Cloud Springs';parent.add(group);
  const body=new Inlay(low),x=-53,z=17;
  body.turn('stone',ivory,x,4.21,z,[[0,-.42],[1.81,-.41],[1.73,.37],[1.42,.54],[1.01,.69],
    [.53,.91],[.423,1.13],[.62,1.33],[.94,1.42],[.39,1.71],[0,1.92]],36);
  for(const [y,r] of [[.42,1.62],[.67,1.03],[1.38,.92]])body.ring('gilt',champagne,x,4.21+y,z,r,.064,flat);
  body.gem(teal,x,6.79,z,.42,.917);
  for(let j=0;j<12;j++){
    const a=j*TAU/12;
    const leaf=(u,v)=>{
      const w=(u-.5)*.46*sin(v*PI),r=.97+v;
      return V(x+r*cos(a+w),5.03+.91*v+.22*sin(u*PI),z+r*sin(a+w));
    };
    body.cloth('nacre',j%2?blue:pink,leaf,5,8);
    body.strand('gilt',gold,.023,t=>leaf(1,t),8);
    const p=leaf(.5,.94);
    body.bead('nacre',pearl,p.x,p.y,p.z,.119,.121,.119,null,8);
  }
  body.finish(group,false);
  spray(group,state,low);
  const material=new T.ShaderMaterial({
    uniforms:{clock:state.clock,burst:state.pulses[4],gem:{value:gem},sky:{value:sky||gem},night:state.night},
    side:T.DoubleSide,transparent:true,
    vertexShader:`
      varying vec3 positionInSky;
      varying vec2 st;
      void main(){
        positionInSky=position;st=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 positionInSky;
      varying vec2 st;
      uniform sampler2D gem,sky;
      uniform float clock,night,burst;
      void main(){
        vec2 p=positionInSky.xz;
        float d=length(p-vec2(-53.,17.));
        float wave=cos(11.*d-5.43*clock)+sin(8.9*p.x+clock*.83)*cos(16.2*p.y-clock*1.19);
        vec2 warp=vec2(wave,.71*cos(7.*d-5.42*clock))*.037;
        vec3 n=normalize(vec3(warp.x,1.,warp.y));
        vec3 ray=reflect(normalize(positionInSky-cameraPosition),n);
        vec3 water=texture2D(gem,fract(warp+.194*p-.014*clock)).rgb;
        vec3 shine=texture2D(sky,vec2(.5,.41)+.371*ray.xy).rgb;
        vec3 color=.37*shine+.48*water+vec3(.018,.38,.442);
        color+=.12*pow(max(0.,wave*.5),3.);
        float spark=pow(.5+.5*cos(14.71*d-7.12*clock),4.);
        color+=vec3(.59,.47,.28)*burst*spark;
        float ribbon=st.x*371.+2.31*sin(st.x*38.+2.17*clock)+st.y*6.;
        float flow=.73+.27*sin(82.*st.y-19.*clock+6.*cos(ribbon));
        float fall=smoothstep(.46,.81,st.y);
        vec3 curtain=mix(vec3(.179,.81,.94),vec3(1.),flow*(.5+.5*cos(ribbon)));
        float fade=1.-smoothstep(.85,.997,st.y);
        float side=mix(1.,smoothstep(.0,.081,min(st.x,1.-st.x)),fall);
        color=mix(color,curtain,fall)*mix(vec3(1.),vec3(.36,.55,.95),night);
        gl_FragColor=vec4(color,(.88-fall*.26)*fade*side);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  gem.colorSpace=T.SRGBColorSpace;
  const surface=new Fabric(),white=C(0xffffff);
  const level=4.531;
  surface.patch(52,10,(u,v)=>{
    const a=u*TAU;
    return [V(x+6.71*v*cos(a),level,z+5.59*v*sin(a)),white,u,v*.192];
  },true);
  // Find the true scalloped edge for every stream lane. Continue the
  // arc out over the lip before letting the water fall into vapour.
  const river=new Fabric();
  function point(u,z){return x+1.05*sin((z-13)*.36)+4.81*(u-.5)}
  river.patch(34,37,(u,v)=>{
    let lo=24,hi=39;
    for(let i=0;i<13;i++){
      const mid=(lo+hi)*.5;
      if(islandGap(q,point(u,mid),mid)<0)hi=mid;
      else lo=mid;
    }
    const t=max(0,(v-.54)/.46),y=level+.017-.14*t-30.6*t*t;
    const z=20.4+(lo-20.4)*min(v/.54,1);
    const px=point(u,z)+.31*sin(PI*t)*sin(u*17.1);
    return [V(px,y,z+6.73*t),white,u,v];
  });
  const pool=surface.finish(group,material,'Fountain pool');
  const drop=river.finish(group,material,'Falls among the clouds');
  pool.renderOrder=1;drop.renderOrder=2;
  return ()=>{};
}

// An eddy of blossom and gold follows each local performance, with a
// longer stationary interval between visits. Particle origins are local
// to the individual stop rather than looping about the entire scene.
export function festival(parent,{low},state){
  const places=[[-1,-5,2.1],[-9,-18,5.7],[10,-24,6.5],[-49,-36,14.4],
    [-53,17,7.4],[0,49,14.3],[53,17,12],[61,-35,17]];
  const rand=sequence(4251),n=low?36:84;
  const pose=new T.Matrix4(),rotation=new T.Quaternion(),axis=new T.Euler(),size=V(),spot=V();
  const petal=new T.PlaneGeometry(1,1,3,3);
  const p=petal.attributes.position;
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=p.getY(j);
    p.setXYZ(j,x*(.93-2.86*y*y),y,.71*x*x+.19*y*y);
  }
  petal.computeVertexNormals();
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.62,emissive:0x451829});
  const bits=new T.InstancedMesh(petal,material,n*places.length);
  bits.name='Petal dances';bits.frustumCulled=false;bits.count=0;
  bits.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(bits);
  const ranks=places.map(([x,z,y],index)=>{
    const colors=index===1?[0x89d5ff,0xc1b1ff,0x85acff,0xffdb83]:index===2||index===6?[0xffe3d4,0xff8ba8,0xffc5c1]:silk;
    return {x,y,z,particles:Array.from({length:n},()=>({
      a:rand(0,TAU),phase:rand(.04,.98),h:rand(.43,1.24),r:rand(1.17,index<3?4.1:5.7),
      size:rand(.063,.198),color:C(colors[Math.floor(rand(0,colors.length))])
    }))};
  });
  return (t,eye)=>{
    bits.count=0;
    for(const [i,{x,y,z,particles}] of ranks.entries()){
      const pulse=state.pulses[i].value;
      if(pulse<.002||hypot(x-eye.x,z-eye.z)>38)continue;
      for(const q of particles){
        const angle=q.a+t*.69*q.h;
        const age=(q.phase+t*.26*q.h)%1;
        const r=q.r*(1-.66*age);
        spot.set(x+r*sin(angle),y+(age-.5)*4.71,z+r*cos(angle));
        rotation.setFromEuler(axis.set(t*3.1+q.a,angle,age*11.82));
        size.setScalar(Math.max(.001,q.size*pulse*sin(age*PI)**.61));
        bits.setMatrixAt(bits.count,pose.compose(spot,rotation,size));
        bits.setColorAt(bits.count++,q.color);
      }
    }
    bits.visible=bits.count>0;
    if(bits.visible){bits.instanceMatrix.needsUpdate=true;bits.instanceColor.needsUpdate=true}
  };
}
