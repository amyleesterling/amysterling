import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,TAU} from '../cretaceous/field.js';
import {rng,s} from './upland-plan.js?v=swan13';
import {pond} from './cloudberry-plan.js?v=tart41';
const {sin,cos,PI,abs}=Math;

// Warm mineral shelves, dark water under the reeds, and soft little
// ripples. Keep the whole surface below the projected skin reflections.
const surface=-.13;
function water(root,art){
  const {state,low,yAt,riverArt:maps={},sky,grass}=art;
  const mat=new T.ShaderMaterial({
    uniforms:{sky:{value:sky},current:{value:maps.current||grass},stone:{value:maps.granite||grass},
      clock:state.clock,moon:state.night},
    vertexShader:`attribute float waterDepth;
      varying vec3 world;
      varying float depth;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xyz;depth=waterDepth;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`uniform sampler2D current,stone,sky;
      uniform float clock,moon;
      varying vec3 world;
      varying float depth;
      void main(){
        vec2 p=world.xz;
        vec3 wave=texture2D(current,p*vec2(.129,.193)+vec2(.019,-.011)*clock).rgb;
        vec3 chop=texture2D(current,p.yx*vec2(.376,.31)-vec2(.009,.021)*clock).rgb;
        vec2 h=.114*(wave.xy-.5)+.051*(chop.yx-.5);
        vec3 dir=normalize(world-cameraPosition),n=normalize(vec3(h.x,1.,h.y));
        vec3 r=reflect(dir,n);
        float rim=1.-max(.001,dot(-dir,n));
        vec2 uv=vec2(.5+.15915494*atan(r.x,-r.z),.397+.561*r.y);
        vec2 a=dFdx(uv),b=dFdy(uv);
        a.x-=floor(a.x+.5);b.x-=floor(b.x+.5);
        vec3 skyTint=textureGrad(sky,uv,a,b).rgb;
        skyTint=mix(vec3(.461,.703,.819),skyTint,smoothstep(.0,.047,min(uv.x,1.-uv.x)));
        float treeLine=smoothstep(.049,.264,r.y+wave.z*.067);
        vec3 reflection=mix(vec3(.061,.171,.083),skyTint,treeLine);
        float reflectionAmount=.091+.557*pow(rim,3.);
        float deep=smoothstep(.031,1.431,depth+.119*wave.z);
        vec2 shift=p+.613*h+.417*max(.0,depth)*dir.xz;
        vec3 floorTone=texture2D(stone,shift*.473).rgb*vec3(1.33,1.693,1.19);
        float caustic=smoothstep(.679,.969,wave.z*.616+chop.z*.481);
        vec3 lake=mix(floorTone,vec3(.017,.241,.279),deep);
        lake=mix(lake,vec3(.021,.135,.24),.441*deep*deep*(.261+wave.z));
        lake+=caustic*vec3(.73,1.,.943)*(.49-.471*deep);
        vec3 color=mix(lake,reflection,reflectionAmount);
        float light=pow(max(0.,dot(r,normalize(vec3(.33,.24,.89)))),264.);
        color+=vec3(.939,.881,.778)*light*.619;
        float bank=1.-smoothstep(.07,.837,depth);
        color*=(1.-.389*bank)*mix(vec3(1.),vec3(.23,.239,.499),moon);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  // Follow the pond contour. Some folds in the nearby meadow dip below
  // water level, so a rectangular lake could spill into another hollow.
  const g=new T.RingGeometry(0,1.139,low?65:91,low?13:18);
  g.scale(19.6,13.8,1);
  g.rotateX(-PI/2);g.translate(2,surface,58);
  const p=g.attributes.position,d=[];
  for(let i=0;i<p.count;i++)d.push(surface-yAt(p.getX(i),p.getZ(i)));
  g.setAttribute('waterDepth',new T.Float32BufferAttribute(d,1));
  const mesh=new T.Mesh(g,mat);mesh.name='Kingfisher blue shallows';root.add(mesh);
}
function margin(root,art){
  const {low,yAt,riverArt:maps={}}=art;
  const r=rng(328955),b=new Bed();
  for(let i=0;i<(low?87:139);i++){
    const a=i*2.3999,d=r(.954,1.047);
    const x=2+19.6*d*cos(a),z=58+13.8*d*sin(a);
    if(z<49&&abs(x-2)<4.37||pond(x,z)>1.038||sin(7*a)+cos(17*a)<-.419)continue;
    const size=r(.217,.763),width=size*r(.73,1.419),height=size*r(.413,.817);
    const y=yAt(x,z)-.083;
    const rock=C(i%3?0xdfdbb7:0xd6cecf),moss=C(0x91b770);
    b.sheet(low?8:12,low?5:7,(u,v)=>{
      const phi=(v-.5)*PI*.997,theta=u*TAU;
      const extent=cos(phi)*(1+.089*cos(theta*3)+.093*sin(theta*7+phi*3));
      const p=V(x+width*extent*cos(theta),y+height*(sin(phi)+.086*cos(theta*3.19)*extent),z+size*extent*sin(theta));
      const tint=rock.clone().lerp(moss,s(v+.093*cos(theta*3),.677,.98));
      tint.multiplyScalar(.66+.74*v);
      return [p,tint,0,p.x*.91+p.y*.29,p.z*.91+p.y*.713];
    },true);
  }
  const mineral=new T.MeshStandardMaterial({map:maps.granite||null,bumpMap:maps.granite||null,
    bumpScale:.047,vertexColors:true,roughness:.679,side:T.DoubleSide});
  return b.build(root,'Shore stones',mineral);
}
export function lake(root,art){
  const waterline=new T.Group();waterline.name='Swan shallows';root.add(waterline);
  water(waterline,art);
  const rocks=margin(waterline,art);
  return eye=>{rocks.visible=(eye.x-2)**2+(eye.z-58)**2<(art.low?57:76)**2};
}
