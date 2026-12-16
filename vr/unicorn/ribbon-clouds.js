import * as T from 'three';
import {V,C,TAU,sin,cos,max,min,s,sequence,isles} from './ribbon-layout.js?v=silk8';

// Density and diffuse transmission of a bank of cumulus. The field is
// built once per visit and shared by the moving volumes. Sunlight passes
// through the upper tufts before reaching the cool shaded belly.
function vapor(low){
  const w=low?54:82,h=low?26:41,d=low?35:51;
  const rand=sequence(845);
  const grain=Float32Array.from({length:32**3},()=>rand(-1,1));
  const field=new Uint8Array(w*h*d*2);
  function noise(x,y,z){
    const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);
    let u=x-a,v=y-b,t=z-c;
    u*=u*(3-2*u);v*=v*(3-2*v);t*=t*(3-2*t);
    const lo=a&31,hi=(a+1)&31,f=(b&31)*32,g=((b+1)&31)*32;
    const m=(c&31)*1024,n=((c+1)&31)*1024;
    return ((grain[m+f+lo]*(1-u)+grain[m+f+hi]*u)*(1-v)+(grain[m+g+lo]*(1-u)+grain[m+g+hi]*u)*v)*(1-t)+
           ((grain[n+f+lo]*(1-u)+grain[n+f+hi]*u)*(1-v)+(grain[n+g+lo]*(1-u)+grain[n+g+hi]*u)*v)*t;
  }
  const pillows=[];
  for(let i=0;i<21;i++){
    const a=i*2.4,m=i/21;
    const x=.71*m*sin(a),z=.392*m*cos(a),y=.21*(1-m)-.18+rand(-.086,.091);
    const r=(.334-.174*m)*rand(.82,1.23);
    pillows.push({x,y,z,r:1/(r*r)});
  }
  for(let k=0;k<d;k++)for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=(i+.5)*2/w-1,y=(j+.5)/h-.5,z=(k+.5)*1.24/d-.62;
    let density=-2;
    for(const b of pillows){
      const radius=((x-b.x)**2+(y-b.y)**2+(z-b.z)**2)*b.r;
      density=max(density,1-radius);
    }
    if(density<-.73)continue;
    let puff=0,scale=5;
    for(let octave=0;octave<4;octave++){
      puff+=noise(x*scale,y*scale,z*scale)*2.3/scale;
      scale*=2.11;
    }
    const fade=min(i,j,k,w-1-i,h-1-j,d-1-k);
    const q=2*((k*h+j)*w+i);
    field[q]=Math.round(255*s(density+puff,-.34,.51)*s(fade,0,2));
  }
  for(let k=0;k<d;k++)for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const q=2*((k*h+j)*w+i);
    if(!field[q])continue;
    let shadow=0;
    for(let n=1;n<11;n++){
      const a=i-n,b=j+n,c=k+n;
      if(a<0||b>=h||c>=d)break;
      shadow+=field[2*((c*h+b)*w+a)]/255;
    }
    field[q+1]=Math.round(255*Math.exp(-.204*shadow));
  }
  const texture=new T.Data3DTexture(field,w,h,d);
  texture.format=T.RGFormat;texture.type=T.UnsignedByteType;
  texture.minFilter=texture.magFilter=T.LinearFilter;texture.unpackAlignment=1;
  texture.needsUpdate=true;
  return texture;
}

export function clouds(parent,{low,sky},state){
  // Project the original cloud cover below the horizon, including
  // straight down. Preserve the skyline layer and its evening colours.
  if(sky){
    const below=new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms:{sky:{value:sky},night:state.night,clock:state.clock},
      vertexShader:`
        varying vec3 ray;
        void main(){
          ray=transpose(mat3(viewMatrix))*vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);
          gl_Position=vec4(position.xy,.999998,1.);
        }`,
      fragmentShader:`
        uniform sampler2D sky;
        varying vec3 ray;
        uniform float night,clock;
        void main(){
          vec3 d=normalize(ray);
          float fade=smoothstep(.175,.342,-d.y);
          if(fade<.002)discard;
          vec2 q=d.xz/(1.-d.y)+.00024*cameraPosition.xz;
          // The panorama is twice as wide as it is high. Keep texels
          // square on the stereographic cap even when looking straight down.
          vec2 uv=vec2(.535,.2)+q*vec2(.104,.208);
          uv.x+=.012*sin(.047*clock+q.y*3.1);
          vec3 cloud=texture2D(sky,clamp(uv,vec2(.023),vec2(.973,.389))).rgb;
          cloud*=mix(vec3(.94,.97,1.),vec3(.144,.19,.423),night);
          gl_FragColor=vec4(cloud,fade);
          #include <colorspace_fragment>
        }`
    });
    const sea=new T.Mesh(new T.PlaneGeometry(2,2),below);
    sea.renderOrder=-10;sea.frustumCulled=false;sea.name='Sea of clouds';parent.add(sea);
  }
  const rnd=sequence(3315),layers=[];
  function bank(x,y,z,w,h,d,a){
    layers.push({x,y,z,w,h,d,a,p:V(),phase:rnd(0,TAU),distance:0});
  }
  for(const {x,y,z,w,h,d,i} of isles){
    for(let j=0;j<(low?2:3);j++){
      const a=TAU*j/3+i*1.82;
      bank(x+cos(a)*w*.87,y-h*rnd(.84,1.34),z+d*.91*sin(a),w*rnd(1.2,2.2),w*.67,d*1.22,a+1.57);
    }
  }
  for(let i=0;i<(low?33:51);i++){
    const a=i*2.4,r=rnd(27,213),w=rnd(29,74);
    bank(cos(a)*r,-18-rnd(9,42),sin(a)*r-5,w,w*rnd(.31,.63),w*rnd(.51,.86),rnd(0,TAU));
  }
  for(let i=0;i<(low?18:29);i++){
    const a=i*2.399,r=rnd(238,2850),w=r*rnd(.17,.41);
    bank(r*cos(a),-r*rnd(.11,.37),r*sin(a),w,w*.44,w*.66,rnd(0,TAU));
  }
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{skyCloud:{value:vapor(low)},clock:state.clock,night:state.night},
    vertexShader:`
      varying vec3 cell,viewpoint;
      varying float farBank;
      void main(){
        mat4 m=modelMatrix*instanceMatrix;
        cell=position+.5;
        vec3 origin=m[3].xyz,toCamera=cameraPosition-origin;
        vec3 a=m[0].xyz,b=m[1].xyz,c=m[2].xyz;
        viewpoint=vec3(dot(toCamera,a)/dot(a,a),dot(toCamera,b)/dot(b,b),dot(toCamera,c)/dot(c,c))+.5;
        farBank=smoothstep(90.,1300.,length(toCamera));
        gl_Position=projectionMatrix*viewMatrix*m*vec4(position,1.);
        // The remote cloud banks extend well beyond the normal far plane.
        // Keep real x/y parallax and store them in the last sliver of depth.
        gl_Position.z=min(gl_Position.z,gl_Position.w*.999996);
      }`,
    fragmentShader:`
      precision highp sampler3D;
      uniform sampler3D skyCloud;
      uniform float clock,night;
      varying vec3 cell,viewpoint;
      varying float farBank;
      void main(){
        vec3 dir=normalize(cell-viewpoint);
        vec3 t=(step(vec3(0.),dir)-cell)/(dir+vec3(.000001));
        float lengthInCloud=min(t.x,min(t.y,t.z));
        const int steps=${low?7:13};
        vec3 stepSize=dir*(lengthInCloud/float(steps));
        vec3 p=cell+.5*stepSize;
        vec3 sun=mix(vec3(1.26,.97,.834),vec3(.346,.457,.841),night);
        vec3 shadow=mix(vec3(.286,.336,.619),vec3(.047,.041,.172),night);
        vec3 haze=mix(vec3(.81,.886,1.),vec3(.08,.135,.37),night);
        vec3 sum=vec3(0.);
        float through=1.;
        for(int i=0;i<steps;i++){
          vec3 sampleP=p+.009*sin(p.yzx*19.+clock*.137);
          vec2 fog=texture(skyCloud,sampleP).rg;
          float a=1.-exp(-fog.r*lengthInCloud*(9.2/float(steps)));
          float shade=clamp(.37*fog.g+.73*p.y,0.,1.);
          vec3 shadeColor=mix(shadow,sun,shade);
          shadeColor+=sun*pow(fog.g,3.)*.39;
          sum+=through*a*shadeColor;
          through*=1.-a;
          p+=stepSize;
          if(through<.018)break;
        }
        float opacity=1.-through;
        if(opacity<.004)discard;
        vec3 color=mix(sum/opacity,haze,.48*farBank);
        gl_FragColor=vec4(color,opacity*(.93-.44*farBank));
        #include <colorspace_fragment>
      }`
  });
  const clouds=new T.InstancedMesh(new T.BoxGeometry(),mat,layers.length);
  clouds.frustumCulled=false;clouds.instanceMatrix.setUsage(T.DynamicDrawUsage);
  clouds.renderOrder=-7;clouds.name='Sunlit cumulus';parent.add(clouds);
  const q=new T.Quaternion(),rot=new T.Euler(),m=new T.Matrix4(),scale=V();
  return (t,eye)=>{
    for(const layer of layers){
      const {x,y,z,w,phase}=layer;
      layer.p.set(x+w*.13*cos(.032*t+phase),y+.71*sin(.11*t+phase),z+2.43*sin(.051*t+phase));
      layer.distance=layer.p.distanceToSquared(eye);
    }
    layers.sort((a,b)=>b.distance-a.distance);
    for(const [i,{p,w,h,d,a}] of layers.entries()){
      q.setFromEuler(rot.set(0,a,0));
      clouds.setMatrixAt(i,m.compose(p,q,scale.set(w,h,d)));
    }
    clouds.instanceMatrix.needsUpdate=true;
  };
}
