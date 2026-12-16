import * as T from 'three';
import {sequence,clusters,starChimes,waterY,bank} from './starcave-layout.js?v=pearl7';

const {sin,cos,PI,min}=Math;
const V=(...x)=>new T.Vector3(...x);
const TAU=PI*2;
export const palettes=[
  [0x36dcff,0x194adb,0x76faff,0x3385f6],
  [0xa481ff,0x613bd9,0xc5a5fe,0x856cff],
  [0xdb70ff,0x7467fd,0xff9cec,0xb980ff],
  [0x2fe5d1,0x2fa7f3,0x8efce3,0x857afa],
  [0xff6282,0xf89ab5,0xc758e0,0xffaf87]
];

// A prismatic column terminating in six sloping triangular facets. Each
// face has independent normals and UVs so the edges refract abruptly.
function quartz(){
  const p=[],uv=[];
  function face(a,b,c,d){
    p.push(...a,...b,...c);
    if(d){uv.push(0,0,0,1,1,0);p.push(...c,...b,...d);uv.push(1,0,0,1,1,1)}
    else uv.push(0,0,.5,1,1,0);
  }
  for(let k=0;k<6;k++){
    const a=k*PI/3,b=(k+1)*PI/3;
    const base=t=>[cos(t),0,sin(t)],top=t=>[cos(t),.765,sin(t)];
    face(base(a),top(a),base(b),top(b));
    face(top(a),[0,1,0],top(b));
    p.push(...base(a),...base(b),0,0,0);uv.push(0,0,1,0,.5,1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  return geo;
}

// Both eyes work in world space. Ray/plane intersections on the six
// internal faces provide parallax without copying the drawing buffer.
const gemVS=`
  varying vec3 here,face,light,tint,ray,reflection;
  varying vec2 tex;
  varying float aspect,cap,flash;
  attribute float note;
  uniform float chimes[7],clock;
  void main(){
    mat4 m=modelMatrix*instanceMatrix;
    vec3 world=(m*vec4(position,1.)).xyz;
    vec3 eye=cameraPosition;
    #ifdef MIRROR
      eye.y=-.96-eye.y;
    #endif
    mat3 axes=mat3(normalize(m[0].xyz),normalize(m[1].xyz),normalize(m[2].xyz));
    aspect=length(m[0].xyz)/length(m[1].xyz);
    face=normalize(normal*vec3(1.,aspect,1.));
    here=position;
    light=normalize(transpose(axes)*vec3(.61,.8,-.37));
    vec3 n=axes*face;
    reflection=reflect(world-eye,n);
    ray=transpose(axes)*(world-eye);
    tint=instanceColor;
    tex=uv;cap=step(.001,abs(normal.y));
    flash=note<0.?0.:chimes[int(clamp(note,0.,6.))];
    #ifdef MIRROR
      world.y=-.96-world.y;
      world.x+=.043*sin(world.y*19.+world.x+clock*1.3)+.018*sin(world.y*36.-clock*.86);
    #endif
    vec4 mvPosition=viewMatrix*vec4(world,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
  }`;
const gemFS=`
  varying vec3 here,face,light,tint,ray,reflection;
  varying vec2 tex;
  varying float aspect,cap,flash;
  uniform sampler2D gem,sky;
  uniform float clock;
  void main(){
    vec3 V=normalize(ray);
    vec3 N=normalize(face);
    vec3 R=refract(V,N,.647);
    R.y*=aspect;
    float travel=12.;
    vec3 rear=vec3(0.,1.,0.);
    for(int i=0;i<6;i++){
      float a=(float(i)+.5)*1.04719755;
      vec3 n=vec3(cos(a),0.,sin(a));
      float q=dot(R,n);
      float t=(.86603-dot(here,n))/max(.0001,q);
      if(q>.0&&t<travel){travel=t;rear=n;}
      n.y=3.685;
      q=dot(R,n);
      t=(3.685-dot(here,n))/max(.0001,q);
      if(q>.0&&t<travel){travel=t;rear=normalize(n*vec3(1.,aspect,1.));}
    }
    if(R.y<-.0001)travel=min(travel,-here.y/R.y);
    vec3 back=here+R*max(.0,travel);
    vec2 deep=.41*back.xz+vec2(.44,1.83)*back.y;
    vec3 seam=texture2D(gem,deep).rgb;
    vec3 surface=texture2D(gem,tex*vec2(.53,.83)+.37*here.y).rgb;
    vec3 env=normalize(reflection);
    vec2 v=vec2(.5+atan(env.x,-env.z)*.284,.345+.87*asin(clamp(env.y,-1.,1.)));
    vec3 vista=texture2D(sky,clamp(v,vec2(.01),vec2(.99))).rgb;
    float clarity=.15+.85*abs(dot(N,light));
    float bounce=dot(rear,normalize(light));
    float ice=pow(1.-clamp(dot(-V,N),0.,1.),3.);
    float frost=smoothstep(.12,.95,seam.g);
    float band=.54+.32*sin(41.*back.y+7.*back.x+.69*sin(7.*here.z));
    vec3 color=tint*(.17+.89*seam.g*clarity+.42*max(.0,bounce)+.29*surface.g*band);
    color+=mix(tint,vec3(1.),.43)*pow(frost,2.)*.48;
    color*=.39+.39*here.y+.27*pow(here.y,3.);
    color+=tint*.52*pow(1.-smoothstep(.04,.53,here.y),2.);
    color+=vista*(.27+.92*ice)+.089*ice;
    color+=.89*pow(max(0.,dot(normalize(reflect(V,N)),light)),16.);
    float width=min(tex.x,1.-tex.x)-cap*tex.y*.5;
    float edge=min(width,abs(tex.y-cap));
    float line=1.-smoothstep(.0,.006+1.25*fwidth(edge),edge);
    color+=mix(tint,vec3(1.),.55)*line*(.12+.22*clarity+.43*ice);
    float fire=.53+.47*sin(clock*2.1+here.y*21.+seam.g*14.);
    color+=tint*pow(max(.0,seam.g),5.)*fire;
    color+=mix(tint,vec3(1.),.18)*flash*(1.23+1.54*pow(.5+.5*cos(24.*here.y+3.*clock),5.));
    #ifdef MIRROR
      color*=vec3(.31,.37,.63);
    #endif
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;

export function crystals(parent,{gem,sky,low},clock){
  const rnd=sequence(37128),records=[],glows=[],lights=[];
  const pulses=new Float32Array(7),starts=new Float32Array(7).fill(-10);
  const q=new T.Quaternion(),spin=new T.Quaternion(),up=V(0,1,0),scale=V();
  gem.wrapS=gem.wrapT=T.RepeatWrapping;gem.colorSpace=T.SRGBColorSpace;gem.needsUpdate=true;
  function add(x,y,z,h,r,axis,color,note=-1){
    q.setFromUnitVectors(up,axis.normalize()).multiply(spin.setFromAxisAngle(up,rnd(0,TAU)));
    const pos=V(x,y,z),transform=new T.Matrix4().compose(pos,q,scale.set(r,h,r));
    const center=pos.clone().addScaledVector(axis,.5*h);
    const bound=new T.Sphere(center,h*.56+r);
    const hue=new T.Color(color);
    records.push({bound,transform,hue,note,mirror:bank(x,z)<4.5+h*.77});
    if(h>1.51||rnd()<.074){
      const glint=pos.clone().addScaledVector(axis,.981*h);
      glows.push([glint,hue,rnd(.42,1.24)*min(2,h*.43),note]);
    }
  }
  function bloom(x,y,z,h,r,index,count=9){
    const colors=palettes[index%palettes.length];
    lights.push([x,z,r,new T.Color(colors[0])]);
    for(let i=0;i<count;i++){
      const a=i*2.399+rnd(-.12,.12),m=i/count;
      const dx=sin(a),dz=cos(a),bias=i===0?.12:m*rnd(.47,1.35);
      const w=i===0?r*.41:r*rnd(.117,.286);
      const tall=i===0?h:h*(1-.63*m)*rnd(.48,.97);
      add(x+dx*r*m*.83,y-r*.16,z+dz*r*m*.83,tall,w,V(dx*bias,1,dz*bias),colors[i%colors.length]);
    }
  }
  for(const {x,y,z,h,r,index} of clusters)bloom(x,y,z,h,r,index,low?8:13);
  for(const [i,lamp] of starChimes.entries()){
    const {x,y,z,height,color}=lamp;
    add(x,y-.12,z,height,.573,V(.014,.999,.008),color,i);
    lights.push([x,z,1.47,new T.Color(color)]);
    for(let j=0;j<7;j++){
      const a=TAU*j/7;
      add(x+sin(a)*.41,y-.086,z+cos(a)*.41,rnd(.45,1.26),.138,V(.37*sin(a),1,.37*cos(a)),color,i);
    }
  }
  function finish(){
    const passes=[];
    for(const mirrored of [false,true]){
      const list=mirrored?records.filter(r=>r.mirror):records;
      const geo=quartz();
      const note=new T.InstancedBufferAttribute(new Float32Array(list.length),1);
      note.setUsage(T.DynamicDrawUsage);geo.setAttribute('note',note);
      const material=new T.ShaderMaterial({
        vertexShader:'#include <fog_pars_vertex>\n'+gemVS,fragmentShader:'#include <fog_pars_fragment>\n'+gemFS,
        uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),gem:{value:gem},sky:{value:sky||gem},clock,chimes:{value:pulses}},
        fog:true,defines:mirrored?{MIRROR:1}:{},side:mirrored?T.BackSide:T.FrontSide
      });
      const mesh=new T.InstancedMesh(geo,material,list.length);
      mesh.name=mirrored?'Crystal reflections':'Singing quartz';
      mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.setColorAt(0,new T.Color());mesh.instanceColor.setUsage(T.DynamicDrawUsage);
      mesh.count=0;parent.add(mesh);passes.push({mesh,list,mirrored,note});
    }
    const matrix=new T.Matrix4(),frustum=new T.Frustum(),test=new T.Sphere();
    return (eye,camera)=>{
      const cull=camera?.isPerspectiveCamera;
      if(cull){
        camera.updateMatrixWorld();
        frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      }
      for(let i=0;i<7;i++){
        const age=clock.value-starts[i];
        pulses[i]=age<0?0:Math.exp(-2.38*age);
      }
      for(const {mesh,list,mirrored,note} of passes){
        let n=0;
        for(const record of list){
          test.copy(record.bound);
          if(mirrored)test.center.y=2*waterY-test.center.y;
          const range=(mirrored?(low?22:36):(low?30:37))+test.radius;
          if(test.center.distanceToSquared(eye)>range*range||cull&&!frustum.intersectsSphere(test))continue;
          mesh.setMatrixAt(n,record.transform);mesh.setColorAt(n,record.hue);
          note.setX(n++,record.note);
        }
        mesh.count=n;mesh.visible=n!==0;
        if(n){note.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
      }
    };
  }
  return {add,bloom,finish,lights,glows,pulses,chime:(i,t=clock.value)=>{starts[i]=t}};
}
