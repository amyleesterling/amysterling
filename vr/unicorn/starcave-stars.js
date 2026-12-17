import * as T from 'three';
import {sequence,cavernY,clusters} from './starcave-layout.js?v=pearl7';

const {sin,cos,PI}=Math,TAU=PI*2;
// Extend the cave art over the zenith. Both eyes see distant stars
// along the same directions. The veil fades before the painted horizon.
function veil(parent,{gem,riverArt}){
  const mat=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide,
    uniforms:{facets:{value:gem},dust:{value:riverArt?.current||gem}},
    vertexShader:`
      varying vec3 bearing;
      void main(){
        bearing=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position*97.,1.);
      }`,
    fragmentShader:`
      varying vec3 bearing;
      uniform sampler2D facets,dust;
      void main(){
        vec3 ray=normalize(bearing);
        vec2 p=ray.xz/(1.+ray.y);
        float a=.74*p.x+.673*p.y;
        float b=.74*p.y-.673*p.x+.066*sin(9.1*a);
        vec2 strip=vec2(a,b);
        vec3 cloud=texture2D(dust,strip*.77+.361).rgb;
        vec3 motes=texture2D(facets,strip*.933+.11*cloud.rg).rgb;
        vec3 haze=texture2D(dust,strip*3.4).rgb;
        b+=.119-.31*cloud.r+.061*haze.b;
        float glow=exp(-abs(b)*6.37);
        float tail=exp(-abs(b-.176)*9.41);
        vec3 color=mix(vec3(.197,.194,.74),vec3(.199,.81,.976),cloud.g*.89);
        color*=.714*glow*(.317+.71*motes.g)*(.43+.827*haze.r);
        color+=vec3(.531,.231,.623)*tail*(.247+.613*cloud.r);
        color+=vec3(.137,.124,.327)*motes.g*.61;
        gl_FragColor=vec4(color,smoothstep(.426,.696,ray.y));
      }`
  });
  const mesh=new T.Mesh(new T.SphereGeometry(1,44,9,0,TAU,0,1.139),mat);
  mesh.name='River of stars';mesh.frustumCulled=false;mesh.renderOrder=-9;
  parent.add(mesh);
}
export function stars(parent,art,clock,crystal){
  const {low}=art;
  veil(parent,art);
  const p=[],tone=[],seeds=[],rnd=sequence(7934);
  function point(x,y,z,hue,size,kind,note=-1){
    p.push(x,y,z);tone.push(hue.r,hue.g,hue.b);seeds.push(size,kind,rnd(0,TAU),note);
  }
  for(const [v,color,r,note] of crystal.glows)point(v.x,v.y,v.z,color,r,0,note);
  const colors=[0xadf7ff,0x82caff,0x9e7cff,0xffafec,0xffde7f].map(x=>new T.Color(x));
  for(let i=0;i<(low?1410:3100);i++){
    const a=rnd(0,TAU),radius=rnd(2,77);
    const x=radius*cos(a),z=radius*sin(a)-5,y=cavernY(x,z);
    point(x,y+rnd(.31,8.67),z,colors[i%5],rnd(.19,.56),1);
  }
  for(const {x,z,r,y,index} of clusters){
    for(let j=0;j<(low?5:13);j++){
      const a=rnd(0,TAU),k=r*rnd(.44,2.1);
      point(x+k*cos(a),y+rnd(.061,.581),z+k*sin(a),colors[index%4],rnd(.12,.29),1);
    }
  }
  for(let i=0;i<(low?180:386);i++){
    point(rnd(-37.54,-26.43),-.47,rnd(31.89,32.44),colors[i%3],rnd(.12,.32),2);
  }
  for(let i=0;i<(low?1780:3174);i++){
    const a=TAU*rnd(),h=rnd(.437,1),w=Math.sqrt(1-h*h);
    point(w*cos(a),h,w*sin(a),colors[i%5],1.55+5.71*rnd()**5,3);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geometry.setAttribute('hue',new T.Float32BufferAttribute(tone,3));
  geometry.setAttribute('seed',new T.Float32BufferAttribute(seeds,4));
  const mat=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{clock,chimes:{value:crystal.pulses}},
    vertexShader:`
      attribute vec3 hue;
      attribute vec4 seed;
      uniform float clock,chimes[7];
      varying float brightness,star;
      varying vec3 tint;
      void main(){
        vec3 p=position;
        float t=seed.z+.96*clock;
        float age=fract(.77*t);
        star=1.-step(.5,seed.y);
        if(seed.y>2.5){
          gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*p*96.,1.);
          float glow=.88+.12*sin(1.771*t);
          brightness=(.276+.517*glow)*smoothstep(.437,.69,p.y);
          tint=mix(hue,vec3(1.),.363);
          gl_PointSize=seed.x;
          return;
        }
        if(seed.y>1.5){
          p.y+=1.71*sin(3.14159*age);
          p.z-=2.43*age;p.x+=age*cos(t);
        }else if(seed.y>.5){
          p.x+=.35*sin(t);p.z+=.43*cos(.63*t);
          p.y+=.28*cos(t+seed.z);
        }
        vec4 view=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*view;
        float d=length(view.xyz);
        float pulse=.51+.49*cos(seed.z+t*1.71);
        float song=seed.w<-.1?0.:chimes[int(clamp(seed.w,0.,6.))];
        brightness=mix(.24+.83*pulse*pulse,.54+.34*pulse+song,star);
        brightness*=smoothstep(.21,1.18,d)*(1.-smoothstep(17.,33.,d));
        tint=hue;
        gl_PointSize=clamp((.62+.44*pulse+song)*seed.x*(93.+313.*star)/max(1.3,d),1.,115.);
        if(brightness<.001)gl_Position=vec4(2.,0.,0.,1.);
      }`,
    fragmentShader:`
      varying float brightness,star;
      varying vec3 tint;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float d=length(p);
        if(d>=1.)discard;
        float core=exp(-18.*d*d);
        vec2 a=abs(p);
        float beam=pow(max(0.,1.-min(a.x,a.y)*34.),2.)*pow(1.-d,2.);
        float light=mix(core+.16*(1.-d),.37*exp(-4.3*d*d)+.72*beam+exp(-443.*d*d),star);
        gl_FragColor=vec4(mix(tint,vec3(1.),.24*core),brightness*light);
        #include <colorspace_fragment>
      }`
  });
  const particles=new T.Points(geometry,mat);
  particles.name='Drifting starlight';particles.frustumCulled=false;particles.renderOrder=2;
  parent.add(particles);
}
