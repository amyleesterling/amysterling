import * as T from 'three';
import {V,add,rand,smooth} from '../cretaceous/field.js';
import {woodland} from './woodland.js';

const {sin,cos,abs}=Math;
const textures=new T.TextureLoader();
function tile(url,color=true){
 const tex=textures.load(url);
 if(color)tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=4;
 return tex;
}
export const bank=z=>16.7+1.55*sin(.137*z)+.44*sin(.63*z);
function floor(x,z){
 const d=x-bank(z),edge=Math.max(-x-6,d-16,0);
 const rise=smooth(abs(x),2,14);
 return .002*sin(2*x+.76*z)+rise*(.13+.12*cos(.6*z+.9*x))*smooth(d,-4,-2)
  -.95*smooth(d,-1,2)*(1-smooth(d,10,15))
  +edge*.25*(1+.52*cos(x*.36+z*.29))+.38*sin(z*.87)*smooth(edge,0,6);
}

// Two scanned surfaces share a tangent frame. Break up the boundary between
// leafy humus and exposed sediment with the same mask for colour and relief.
function terrain(scene,time){
 const geo=new T.PlaneGeometry(88,146,106,178);
 geo.rotateX(-Math.PI/2);geo.translate(6,0,-42);
 const p=geo.attributes.position,colors=[];
 for(let j=0;j<p.count;j++){
   const x=p.getX(j),z=p.getZ(j),d=x-bank(z);
   p.setY(j,floor(x,z));
   const shade=(1-.56*smooth(abs(x),6,18))*(1-.44*smooth(d,-1,0))*(.9+.1*sin(x*2+z));
   colors.push(shade,shade,shade);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,map:tile('assets/forest_ground_04_diff.webp'),
  normalMap:tile('assets/forest_ground_04_nor_gl.webp',false),normalScale:new T.Vector2(.71,.71)});
 const litter=tile('assets/brown_mud_leaves_01_diff.webp'),relief=tile('assets/brown_mud_leaves_01_nor_gl.webp',false);
 const noise=new Uint8Array(256*256);
 for(let i=0;i<noise.length;i++)noise[i]=rand()*255;
 const grain=new T.DataTexture(noise,256,256,T.RedFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=grain.minFilter=T.LinearFilter;grain.needsUpdate=true;
 mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{time,litter:{value:litter},relief:{value:relief},grain:{value:grain}});
   s.vertexShader='varying vec2 ground;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ground=position.xz;');
   s.fragmentShader=`varying vec2 ground;
   uniform sampler2D litter,relief,grain;
   uniform float time;
   float mottling(vec2 p){
    return .54*texture2D(grain,p*.002).r+.29*texture2D(grain,p*.006).r+.17*texture2D(grain,p*.021).r;
   }
   `+s.fragmentShader.replace('#include <map_fragment>',`
     vec2 q=ground*vec2(1.,-1.);
     vec2 uvA=q*.32,uvB=q*.47;
     float road=1.-smoothstep(.95,2.3,abs(q.x)+.22*sin(q.y*.7));
     float fern=smoothstep(.36,.68,mottling(q*1.58)+.14-.38*road);
     float shade=smoothstep(.31,.61,mottling(q+vec2(5.+.08*sin(time*.68),1.2)));
     vec3 light=mix(vec3(.38,.48,.52),vec3(1.35,1.2,.95),shade);
     diffuseColor.rgb*=light*mix(texture2D(map,uvA).rgb,texture2D(litter,uvB).rgb,fern);
   `).replace('#include <normal_fragment_maps>',`
     vec3 bump=mix(texture2D(normalMap,uvA).xyz,texture2D(relief,uvB).xyz,fern)*2.-1.;
     bump.xy*=normalScale;
     normal=normalize(tbn*bump);
   `);
 };
 add(scene,geo,mat,false,true);
}

// The distant landscape is projected at infinity. Only the river samples its
// reflection, with shorter and more closely spaced ripples at grazing angles.
function river(scene,time){
 const panorama=textures.load('../cretaceous/assets/sunrise.png');
 panorama.colorSpace=T.SRGBColorSpace;
 function surface(water){
  return new T.ShaderMaterial({uniforms:{panorama:{value:panorama},time},
   side:water?T.FrontSide:T.BackSide,depthWrite:water,defines:water?{RIVER:1}:{},
   vertexShader:`varying vec3 point;
    void main(){point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
   fragmentShader:`varying vec3 point;uniform sampler2D panorama;uniform float time;
    void main(){
      vec3 d=normalize(point-cameraPosition);
      float a=atan(d.x,-d.z),u=.5+.46*sin(a*.97);
      float v=.34+asin(clamp(d.y,-1.,1.))*.96;
      #ifdef RIVER
       vec2 p=point.xz;
       float f=sin(p.x*8.+p.y*19.-time*1.1+sin(p.y*4.))+sin(p.y*34.+time*1.3)*sin(p.x*4.+time*.72);
       float r=sin(p.y*48.+p.x*6.-time*2.);
       v=clamp(.322+d.y*.46+.009*f,.006,.336);u+=.006*r;
      #endif
      vec3 col=texture2D(panorama,vec2(u,clamp(v,.01,.99))).rgb;
      #ifdef RIVER
       col=mix(col,vec3(.029,.13,.113),.19+.58*abs(d.y));
       col+=vec3(1.,.78,.47)*smoothstep(1.52,2.85,f+r)*.17*smoothstep(.03,.18,-d.y);
      #else
       col=mix(col,vec3(.22,.46,.64),smoothstep(.86,1.18,v));
      #endif
      vec3 mist=vec3(.64,.673,.53);
      #ifdef RIVER
       col=mix(col,mist,1.-exp(-.00068*dot(point-cameraPosition,point-cameraPosition)));
      #else
       col=mix(col,mist,.97-.74*smoothstep(.025,.34,d.y));
      #endif
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`});
 }
 const sky=add(scene,new T.SphereGeometry(150,36,22),surface(false),false,false);
 const water=add(scene,new T.PlaneGeometry(21,144),surface(true),false,false);
 water.rotation.x=-Math.PI/2;water.position.set(23,-.085,-42);
 return sky;
}

export function valley(scene,renderer){
 const time={value:0};
 scene.fog=new T.FogExp2(0xd1d6c0,.026);
 const sun=new T.DirectionalLight(0xffe1a4,3.08);
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,far:68});
 sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=2.5;sun.shadow.normalBias=.018;sun.shadow.bias=-.00022;
 scene.add(sun,sun.target,new T.HemisphereLight(0xe6f5ff,0xd9b79b,1.69));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const sky=river(scene,time);
 terrain(scene,time);
 const animate=woodland(scene,floor,bank,tile,time);
 return (t,x,z)=>{
   time.value=t;
   sky.position.set(x,1.7,z);
   sun.target.position.set(x,0,z-3);sun.position.set(x-11,14,z+3);
   animate(t,x,z);
 };
}
