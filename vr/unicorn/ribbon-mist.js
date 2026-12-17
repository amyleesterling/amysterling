import * as T from 'three';
import {Inlay,gold,champagne,teal,pearl} from './ornaments.js?v=opal5';
import {V,C,PI,TAU,sin,cos,abs,max,min,hypot,isles,islandGap,sequence} from './ribbon-layout.js?v=silk8';
import {Fabric} from './ribbon-earth.js?v=post51';
import {silk} from './ribbon-bridges.js?v=post51';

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

export function springs(parent,{low,sky,gem,riverArt,yAt},state){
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
    uniforms:{clock:state.clock,burst:state.pulses[4],water:{value:riverArt?.current||gem},sky:{value:sky||gem},night:state.night},
    side:T.DoubleSide,transparent:true,vertexColors:true,
    vertexShader:`
      varying vec3 pool;
      varying vec2 st;
      varying float deep;
      uniform float clock;
      void main(){
        st=uv;
        pool=position;
        deep=color.r;
        float fall=smoothstep(.643,.98,st.y);
        float wave=.006*sin(3.*position.x+3.11*clock)+.007*sin(4.71*position.z-clock*2.81);
        pool.y+=wave*(1.-fall);
        pool.z+=fall*.127*sin(st.x*13.21+st.y*24.31-2.78*clock);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pool,1.);
      }`,
    fragmentShader:`
      varying vec3 pool;
      varying vec2 st;
      varying float deep;
      uniform sampler2D water,sky;
      uniform float clock,night,burst;
      void main(){
        vec2 p=pool.xz;
        float d=length(p-vec2(-53.,17.));
        float drift=smoothstep(.202,.617,st.y);
        vec2 motion=vec2(.013,-.023-.051*drift)*clock;
        vec3 current=texture2D(water,p*.217+motion).rgb;
        vec3 curls=texture2D(water,p.yx*.51-vec2(.012+.163*drift,.071)*clock+.064*current.xy).rgb;
        float phase=11.*d-4.113*clock;
        float wave=sin(phase)*(1.-drift);
        vec2 warp=.235*(current.rg-.5)+.073*(curls.gr-.5)+.022*wave;
        vec3 n=normalize(vec3(warp.x,1.,warp.y));
        vec3 look=normalize(pool-cameraPosition);
        vec3 ray=reflect(look,n);
        vec2 mapUV=vec2(.5,.421)+ray.xy*.371;
        vec3 skyWater=texture2D(sky,mapUV).rgb;
        float fresnel=.133+.646*pow(clamp(1.-abs(dot(-look,n)),0.,1.),3.);
        vec3 pond=mix(vec3(.153,.726,.583),vec3(.017,.271,.451),deep);
        float rays=pow(curls.b,3.)*.391;
        float froth=current.b*.671+.327*curls.b;
        float shore=1.-smoothstep(.01,.47,deep-froth*.13);
        vec3 color=mix(pond,skyWater,fresnel);
        color+=rays*vec3(.48,.83,.879)+vec3(.34,.394,.29)*shore*froth;
        float glint=pow(max(0.,dot(ray,normalize(vec3(.391,.811,.421)))),83.);
        float spark=pow(.5+.5*cos(14.71*d-7.12*clock),4.);
        color+=vec3(.59,.47,.28)*(burst*spark+glint);
        float fall=smoothstep(.574,.721,st.y);
        float edge=min(st.x,1.-st.x);
        vec2 silk=vec2(st.x*1.127,st.y*2.371-clock*.42);
        vec3 a=texture2D(water,silk).rgb;
        vec3 b=texture2D(water,silk*vec2(3.317,1.217)+.071*a.xy).rgb;
        float stripe=.53*a.g+.47*b.b;
        float bias=.68*sin(st.x*28.173+1.91*a.r)+.415*sin(53.1*st.x+2.17*b.r);
        bias+=.339*sin(169.13*st.x+19.17*st.y+2.33*a.g)+.24*sin(238.09*st.x+3.72*b.g);
        float veil=smoothstep(.142,.843,stripe+.291*bias+.13*a.b);
        vec3 curtain=mix(vec3(.057,.274,.444),vec3(.711,.88,.997),.19+.87*veil);
        float lip=1.-smoothstep(.004,.073,abs(st.y-.648));
        curtain+=vec3(.239,.341,.37)*lip*froth;
        color=mix(color,curtain,fall)*mix(vec3(1.),vec3(.29,.52,.918),night);
        float tail=1.-smoothstep(.81,.989,st.y+.041*stripe);
        float side=mix(1.,smoothstep(.017,.104,edge+.037*bias),fall);
        float alpha=mix(.953,.449+.493*veil,fall)*tail*side;
        gl_FragColor=vec4(color,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  const surface=new Fabric(),level=4.531;
  function outlet(u,z){return x+1.05*sin((z-13)*.36)+5.36*(u-.5)}
  const n=low?34:54;
  const bank=Array.from({length:n+1},(_,j)=>{
    let lo=24,hi=39;
    for(let i=0;i<14;i++){
      const mid=(lo+hi)*.5;
      if(islandGap(q,outlet(j/n,mid),mid)<0)hi=mid;
      else lo=mid;
    }
    return lo;
  });
  // One uninterrupted strip from the basin to the last fall of spray.
  // The same edge solution sets both the lip and the falling water.
  surface.patch(n,low?65:90,(u,v)=>{
    const f=max(0,(v-.646)/.354),lim=bank[Math.round(n*u)];
    const z=v<.4?10.87+12.41*v/.4:23.28+(lim-23.28)*min((v-.4)/.246,1);
    let px=outlet(u,z);
    if(v<.4){
      const d=Math.sqrt(max(0,1-((z-17)/6.244)**2))*7.296;
      const left=min(px-5.36*u,x-d),right=max(px+5.36*(1-u),x+d);
      px=left+(right-left)*u;
    }
    const y=level-.093*f-27.81*f*f;
    const side=.17*sin(PI*f)*sin(23*u)+.126*sin(u*51)*f;
    const at=V(px+side,y,z+5.61*f+.167*sin(u*27+4*f)*sin(PI*f));
    const floor=yAt(px,z,q);
    const depth=f?1:max(0,min(1,(level-floor)/.347));
    return [at,C(0xffffff).multiplyScalar(depth),u,v];
  });
  const pool=surface.finish(group,material,'Fountain pool');
  pool.renderOrder=1;
  const points=[],seed=[],random=sequence(17672);
  for(let i=0;i<(low?211:479);i++){
    const u=random(.017,.983),z=bank[Math.round(n*u)];
    points.push(outlet(u,z),level,z);
    seed.push(random(0,1),random(.441,1.48),random(-1,1),random(.9,1.1));
  }
  const drift=new T.BufferGeometry();
  drift.setAttribute('position',new T.Float32BufferAttribute(points,3));
  drift.setAttribute('seed',new T.Float32BufferAttribute(seed,4));
  drift.boundingSphere=new T.Sphere(V(x,-5.31,33.19),16.77);
  const mica=new T.Points(drift,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock:state.clock,night:state.night},
    vertexShader:`
      attribute vec4 seed;
      uniform float clock;
      varying float sparkle;
      void main(){
        float u=fract(seed.x+clock*(.411+.037*seed.z));
        float k=u*seed.w;
        vec3 p=position+vec3(.4*seed.z*k,-27.81*k*k,5.61*k+1.17*seed.y*u);
        p.x+=seed.z*k*k*.7;
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(67.*seed.y/max(1.,-v.z),1.,15.);
        sparkle=(1.-smoothstep(.36,.9,k))*(.51+.46*seed.z*seed.z);
      }`,
    fragmentShader:`
      uniform float night;varying float sparkle;
      void main(){
        float d=length(gl_PointCoord*2.-1.);
        vec3 hue=mix(vec3(.674,.95,.995),vec3(.237,.613,1.),night);
        gl_FragColor=vec4(hue,sparkle*(1.-smoothstep(.1,.99,d)));
        #include <colorspace_fragment>
      }`
  }));
  mica.name='Spray in the wind';group.add(mica);

  return (t,eye)=>{group.visible=hypot(eye.x-x,eye.z-z)<(low?87:141)};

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
