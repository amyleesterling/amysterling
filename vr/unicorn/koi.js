import * as T from 'three';
import {Garden,TAU,V} from '../cretaceous/field.js';
const {sin,cos,PI,floor}=Math;

// Tail root to nose. The back sits above the lateral line, with a small
// hollow behind the gill cover and a flat lip just below the snout.
const outline=[
  [-.46,.017,.022,.003],[-.415,.029,.046,.004],[-.36,.037,.052,.005],
  [-.26,.059,.078,.007],[-.16,.078,.106,.009],[-.056,.103,.127,.009],
  [.046,.123,.144,.008],[.15,.136,.149,.004],[.236,.14,.144,0],
  [.307,.135,.129,-.003],[.333,.128,.12,-.004],[.389,.117,.112,-.006],
  [.459,.092,.096,-.005],[.513,.06,.067,-.008],[.546,.044,.043,-.012],
  [.562,.02,.029,-.017],[.572,0,0,-.017]
];

function sculpt(low){
  const g=new Garden(),attributes=[],ivory=new T.Color(0xfffbdf),vermilion=new T.Color(0xf7561b);
  function grid(n,m,kind,point){
    g.grid(n,m,(u,v)=>{
      const [p,c]=point(u,v);
      attributes.push(u,v,kind);
      return [p,c];
    });
  }
  grid(low?14:22,outline.length-1,1,(u,v)=>{
    const a=TAU*(u-.5);
    const [z,w,h,b]=outline[Math.round(v*(outline.length-1))];
    return [V(sin(a)*w,b+cos(a)*h,z),ivory];
  });
  function gem(x,y,z,w,h,d,color,angle=0){
    const c=new T.Color(color);
    grid(low?6:9,low?4:6,0,(u,v)=>{
      const a=TAU*u,b=PI*v,rx=cos(a)*sin(b)*w,ry=cos(b)*h;
      return [V(x+cos(angle)*rx-sin(angle)*ry,y+sin(angle)*rx+cos(angle)*ry,z+sin(a)*sin(b)*d),c];
    });
  }
  const silk=(u,v)=>vermilion.clone().lerp(ivory,.26+.6*v)
    .multiplyScalar(.88+.12*cos(TAU*(u*6.02+.043*v)));
  // A forked tail, two pectorals, two pelvics and a ribbed dorsal fin.
  grid(low?12:24,low?5:9,2,(u,v)=>{
    const k=2*u-1;
    const tip=.204+.126*Math.abs(k)**1.52-.054*k**12;
    const y=k*(.042+.15*v),x=.011*sin(3*PI*u)*v;
    return [V(x,y,-.386-v*tip),silk(u,v)];
  });
  grid(low?8:16,4,3,(u,v)=>{
    const z=-.244+.477*u;
    const y=.056+.072*sin((u*.62+.11)*PI)+.075*u*sin(PI*u)**.71*v;
    return [V(.012*sin(2*PI*u)*v,y,z-.095*v),silk(u,.73*v)];
  });
  for(const side of [-1,1]){
    for(const front of [false,true]){
      const k=front?1:.68;
      grid(low?10:17,low?4:6,front?4:5,(u,v)=>{
        const x=side*((front?.108:.062)+k*v*(.098+.099*sin(PI*u)**.64));
        const z=(front?.292:-.028)-u*.106*k-k*v*(.102+.125*u);
        return [V(x,-.031-.012*v+.036*sin(PI*u)*v,z),silk(u,v)];
      });
    }
    // Gold iris, dark pupil, glint and a tiny pair of sensory barbels.
    gem(.083*side,.041,.416,.024,.019,.029,0x683820);
    gem(.089*side,.048,.42,.021,.019,.023,0xe4b55e);
    gem(.094*side,.056,.421,.017,.014,.017,0x150e28);
    gem(.097*side,.068,.427,.006,.005,.006,0xffffff);
    grid(4,5,0,(u,v)=>[
      V((.042+.038*v+sin(TAU*u)*.004*(1-.72*v))*side,-.031-.039*v*v+cos(TAU*u)*.004,
        .527+.026*sin(PI*v)-.035*v),new T.Color(0xffbf8c)]);
  }
  gem(0,-.029,.56,.042,.017,.018,0xff9c78);
  gem(0,-.007,.563,.038,.01,.015,0xffccab);
  const source=g.build(new T.Group());
  const geo=source.geometry;
  geo.setAttribute('fin',new T.Float32BufferAttribute(attributes,3));
  // Make the normals continuous at the seam on the underside of the body.
  const n=geo.attributes.normal,row=low?14:22,a=V(),b=V();
  for(let i=0;i<outline.length;i++){
    const k=i*(row+1);
    a.fromBufferAttribute(n,k).add(b.fromBufferAttribute(n,k+row)).normalize();
    n.setXYZ(k,a.x,a.y,a.z);n.setXYZ(k+row,a.x,a.y,a.z);
  }
  return source;
}

function paint(m,time){
  m.roughness=.36;m.metalness=.085;
  m.customProgramCacheKey=()=>'water-lily-koi';
  m.onBeforeCompile=shader=>{
    shader.uniforms.koiTime=time;
    const vars='uniform float koiTime;varying vec4 koiSkin;varying vec3 koiData;\n';
    shader.vertexShader=vars+'attribute vec3 fin;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float index=float(gl_InstanceID);
      float pulse=koiTime*(5.02+.72*sin(index))+index*2.37;
      float tail=1.-smoothstep(-.84,.36,position.z);
      float wave=sin(pulse+position.z*5.27);
      transformed.x+=wave*.167*tail*tail;
      // Narrow ripples of apparent displacement under the refracting surface.
      vec2 world=(instanceMatrix*vec4(position,1.)).xz;
      transformed.x+=.004*sin(19.*world.x+8.*world.y+1.92*koiTime);
      transformed.z+=.005*sin(23.*world.y+17.*world.x+3.13*koiTime);
      if(fin.z>3.5){
        float beat=pulse*.68+fin.x*.72+step(4.5,fin.z);
        transformed.y+=fin.y*sin(beat)*.046;
        transformed.z+=fin.y*cos(beat)*.035;
      }
      if(fin.z==3.)transformed.x+=fin.y*wave*.018;
      koiSkin=vec4(position,fin.z);
      koiData=vec3(fin.xy,index);
    `);
    shader.fragmentShader=vars+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=koiSkin.xyz;
      float index=koiData.z;
      float body=koiSkin.w;
      if(body>.5 && body<1.5){
        float u=koiData.x-.5,z=p.z;
        float type=mod(index,4.);
        float x=p.x+p.y*.16;
        float pattern=sin(z*19.+index*2.+sin(x*24.+index)*.81)
             +.71*sin(z*10.6+x*13.1-index*.625)+.53*cos(z*37.7-x*28.+index)
             +.155*cos(z*107.+sin(83.*x))+ .102*sin(92.*x+z*111.);
        vec3 white=vec3(1.,.944,.831);
        vec3 orange=mix(vec3(.99,.037,.004),vec3(1.,.284,.009),step(1.5,type));
        float red=smoothstep(-.26,-.12,pattern+(.55-abs(u))*.29);
        float ink=1.-smoothstep(-1.41,-1.25,pattern);
        if(type<.5){
          red=1.-smoothstep(.047,.059,length(vec2(p.x,(p.z-.379)*.76)));
          ink=0.;
        }
        if(type>1.5&&type<2.5){red=.916+pattern*.052;ink=0.;}
        if(type>2.5){orange=vec3(.96,.066,.003);ink*=.12;}
        vec3 color=mix(white,orange,red);
        color=mix(color,vec3(.026,.02,.043),ink*.958);
        color=mix(color,white,smoothstep(.24,.427,abs(u))*.83);
        // Gill covers. The scale pattern stops behind the head.
        float line=abs(z-.277-.067*smoothstep(.035,.17,abs(u)));
        color*=1.-.31*(1.-smoothstep(.001,.009,line))*smoothstep(.05,.11,abs(u));
        vec2 q=vec2(u*22.,z*33.);
        float detail=1.-smoothstep(.28,1.27,max(fwidth(q.x),fwidth(q.y)));
        vec2 arc=vec2(fract(q.x+.5*mod(floor(q.y),2.))-.5,fract(q.y));
        float curve=arc.y-.12-.98*arc.x*arc.x;
        float scale=(1.-smoothstep(-.33,.26,abs(u))*.3)*(1.-smoothstep(.184,.328,z));
        float shine=.126*cos(6.283*(curve+.1))-.24*(1.-smoothstep(.01,.091,abs(curve)));
        color*=1.+detail*scale*shine;
        color+=vec3(1.,.766,.486)*scale*detail*.102*(.5+.5*cos(23.*q.y+13.*q.x));
        diffuseColor.rgb=color;
      }else if(body>1.5){
        float rays=cos(6.283*(koiData.x*9.+.05*koiData.y));
        diffuseColor.rgb*=.88+.118*rays;
        if(mod(index,4.)<.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.97,.88),.73);
      }
      float water=sin(9.*p.x+4.4*p.z+koiTime*1.61)+.51*sin(18.*p.z+index-.89*koiTime);
      diffuseColor.rgb+=vec3(.086,.171,.173)*pow(max(0.,1.-abs(water)),3.1);
    `);
  };
}

// Both schools loop in the view from the bridge. Bring their loops closer
// to its edge on a whistle. Differentiate the path including the narrowing
// of the ellipse so each nose follows the current through the transition.
export function whistle(age){
  const rising=age<3.4;
  const u=T.MathUtils.clamp(rising?age/3.4:(10-age)/3.6,0,1);
  return {call:u*u*(3-2*u),rate:6*u*(1-u)*(rising?1/3.4:-1/3.6)};
}
export function swim(o,i,t,call,rate){
  const band=floor(i/8),side=band%2?-1:1,near=band<2;
  const w=near?.338:-.183;
  const a=(i%8)*TAU/8+t*w+band*.86,u=near?call:0,du=near?rate:0;
  const rx=near?3.4-.95*u:5.56,rz=near?4.28-1.53*u:8.81;
  const x=side*((near?6.5-1.08*u:14.66)+rx*sin(a));
  const z=(near?10.42+1.08*u:-2.23)+rz*cos(a);
  const vx=side*(w*rx*cos(a)-du*(1.08+.95*sin(a)));
  const vz=-w*rz*sin(a)+du*(1.08-1.53*cos(a));
  o.position.set(x,-.352+.032*sin(a*4+i)+.052*u,z);
  o.rotation.set(.025*cos(a*4+i),Math.atan2(vx,vz)+.032*sin(5.7*t+i),.051*sin(t+i*4),'YXZ');
  o.scale.setScalar(.91+.241*cos(i*3.71)**2);
  o.updateMatrix();
}
function shade(n){
  const plane=new T.PlaneGeometry(.94,1.97);
  plane.rotateX(-PI/2);
  const m=new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x002f49});
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 oval;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\noval=uv*2.-1.;');
    s.fragmentShader='varying vec2 oval;\n'+s.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\ndiffuseColor.a=.52*(1.-smoothstep(.025,1.,dot(oval,oval)));');
  };
  const shadow=new T.InstancedMesh(plane,m,n);
  shadow.renderOrder=-2;
  return shadow;
}
export function shoal(root,low){
  const source=sculpt(low),time={value:0},o=new T.Object3D(),n=low?16:32;
  paint(source.material,time);
  const school=new T.InstancedMesh(source.geometry,source.material,n),shadows=shade(n);
  school.name='Tancho, Sanke, Yamabuki and Kohaku';
  for(const m of [school,shadows]){
    m.frustumCulled=false;root.add(m);m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }
  return (t,age)=>{
    time.value=t;
    const {call,rate}=whistle(age);
    for(let i=0;i<n;i++){
      swim(o,i,t,call,rate);
      school.setMatrixAt(i,o.matrix);
      o.position.set(o.position.x-.235,-.796,o.position.z-.211);
      o.rotation.set(0,o.rotation.y,0);o.updateMatrix();
      shadows.setMatrixAt(i,o.matrix);
    }
    school.instanceMatrix.needsUpdate=shadows.instanceMatrix.needsUpdate=true;
  };
}
