import {standalone} from './quality.js?v=quest1';
import * as T from 'three';
import {V,add,rand,smooth} from '../cretaceous/field.js';
import {woodland} from './woodland.js?v=domes1';
import {impressions} from './tracks.js';
import {air} from './air.js?v=scale1';

const {sin,cos,abs}=Math;
const textures=new T.TextureLoader();
function tile(url,color=true){
 const tex=textures.load(url);
 if(color)tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=standalone?2:4;
 return tex;
}
import {bank,floor} from './riverbed.js?v=pads1';
export {bank,floor};
// Two scanned surfaces share a tangent frame. Break up the boundary between
// leafy humus and exposed sediment with the same mask for colour and relief.
function terrain(scene,time){
 const geo=new T.PlaneGeometry(88,510,standalone?74:106,standalone?432:624);
 geo.rotateX(-Math.PI/2);geo.translate(6,0,-224);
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
 const mud=tile('assets/mud_forest.webp'),prints=impressions(),sunrise=tile('../cretaceous/assets/sunrise.png');
 mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{mud:{value:mud},prints:{value:prints},sunrise:{value:sunrise}});
   Object.assign(s.uniforms,{time,litter:{value:litter},relief:{value:relief},grain:{value:grain}});
   s.vertexShader='varying vec2 ground;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ground=position.xz;');
   s.fragmentShader=`varying vec2 ground;
   uniform sampler2D litter,relief,grain,mud,prints,sunrise;
   float track(vec2 q){
     float stop=clamp(floor((q.y+6.)/26.),0.,17.);
     float size=stop<.5?.66:stop==5.?.42:stop<1.5?.48:stop<2.5?.62:stop<3.5?.74:.29;
     float gap=size*1.64;
     float z=q.y-stop*26.;
     float n=floor(z/gap+.5);
     float foot=mod(n,2.)-.5;
     float x=q.x-(1.84+.44*z+foot*size*.59+.11*sin(n));
     vec2 uv=mat2(.952,.305,-.305,.952)*vec2(x,z-gap*n)/size;
     if(max(abs(uv.x),abs(uv.y))>.499)return .502;
     return texture2D(prints,vec2(.5+uv.x,.25-.5*uv.y+(stop==2.?.5:0.))).r;
   }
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
     float bed=mottling(q*.65+vec2(9.7,1.4))+.06*sin(q.x*3.+q.y);
     float wet=smoothstep(.42,.71,bed+.11*road);
     float station=clamp(floor((q.y+6.)/26.),0.,17.);
     float range=station<.5?9.6:station==5.?4.5:station<1.5?5.65:station<2.5?8.65:station<3.5?10.8:4.62;
     vec2 local=q-vec2(.597*range,station*26.+.802*range);
     vec2 basin=mat2(.802,.597,-.597,.802)*local;
     float hollow=length((basin-vec2(-1.37,-.05))*vec2(.97,2.03));
     float pool=max(smoothstep(.727,.782,bed+.085*road),
        1.-smoothstep(.6,.69,hollow+.44*(mottling(q*2.4)-.5)));
     wet=max(wet,smoothstep(.03,.83,pool));
     float mark=track(q);
     float depth=clamp((.502-mark)*2.,0.,1.);
     vec3 dirt=mix(texture2D(map,uvA).rgb,texture2D(litter,uvB).rgb,fern);
     dirt=mix(dirt,texture2D(mud,q*.43).rgb*1.68,wet*.81);
     diffuseColor.rgb*=light*dirt*(.49+mark)*(1.-depth*.46);
     vec3 reflected=reflect(-normalize(vViewPosition),normalize(vNormal));
     vec2 specUv=vec2(.49+.22*reflected.x,.54+.19*reflected.y+.009*sin(q.y*17.+time));
     vec3 reflection=texture2D(sunrise,specUv).rgb;
     float water=max(pool,depth*.25*wet);
     diffuseColor.rgb=mix(diffuseColor.rgb,reflection*.75,water*.84);
   `).replace('#include <roughnessmap_fragment>',`
     float roughnessFactor=mix(.94,.41,wet)-.26*water;

   `).replace('#include <normal_fragment_maps>',`
     vec3 bump=mix(texture2D(normalMap,uvA).xyz,texture2D(relief,uvB).xyz,fern)*2.-1.;
     bump.xy*=normalScale;
     vec2 slope=vec2(track(q+vec2(.009,0.))-mark,track(q+vec2(0.,.009))-mark);
     bump.xy-=slope*2.5;
     bump.xy*=1.-water*.95;
     normal=normalize(tbn*bump);
   `);
 };
 const path=add(scene,geo,mat,false,true);
 // After rotation the first row is at z = -479. Derive the stride and
 // direction from the mesh so culling tracks the Jeep at both ends.
 // Draw only the area within fog range, including the ground behind the Jeep.
 const rows=geo.parameters.heightSegments, stride=geo.parameters.widthSegments*6;
 const first=p.getZ(0),last=p.getZ(p.count-1);
 return (z,visible)=>{
   path.visible=visible;
   if(!visible)return;
   const row=Math.round((z-first)*rows/(last-first));
   const span=standalone?68:114;
   const start=Math.max(0,row-span),end=Math.min(rows,row+span);
   geo.setDrawRange(stride*start,stride*(end-start));
 };
}

// The distant landscape is projected at infinity. Only the river samples its
// reflection, with shorter and more closely spaced ripples at grazing angles.
function river(scene,time){
 const pebbles=tile('assets/river_small_rocks.webp');
 const panorama=textures.load('../cretaceous/assets/sunrise.png');
 panorama.colorSpace=T.SRGBColorSpace;
 function surface(water){
  return new T.ShaderMaterial({uniforms:{mist:{value:scene.fog.color},panorama:{value:panorama},pebbles:{value:pebbles},time},
   side:water?T.FrontSide:T.BackSide,depthWrite:water,defines:water?{RIVER:1}:{},
   vertexShader:`varying vec3 point;
    void main(){point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
   fragmentShader:`varying vec3 point;uniform vec3 mist;uniform sampler2D panorama,pebbles;uniform float time;
    void main(){
      vec3 d=normalize(point-cameraPosition);
      // Reflect the panorama at its two edges. Uniform angular spacing
      // keeps trees from smearing across the sky when visitors look back.
      float a=atan(d.x,-d.z),u=1.-abs(mod(.5+a*.318309886,2.)-1.);
      float v=.34+asin(clamp(d.y,-1.,1.))*.96;
      #ifdef RIVER
       vec2 p=point.xz;
       vec2 curl=texture2D(pebbles,p*.041+vec2(.0,time*.012)).rg;
       vec2 flow=p+.57*curl+vec2(sin(p.y*3.1+time),cos(p.x*4.6+time))*.065;
       float f=sin(flow.x*8.+flow.y*19.-time*1.1+sin(p.y*4.))+sin(flow.y*34.+time*1.3)*sin(p.x*4.+time*.72);
       float r=sin(flow.y*48.+flow.x*6.-time*2.);
       v=clamp(.322+d.y*.46+.009*f,.006,.336);u+=.006*r;
      #endif
      vec3 col=texture2D(panorama,vec2(u,clamp(v,.01,.99))).rgb;
      #ifdef RIVER
       // Bend the view ray at the surface into the shallows. The optical
       // distance through water determines how much of the bed is visible.
       vec3 wave=normalize(vec3(.049*f,1.,.045*r));
       vec3 ray=refract(d,wave,1./1.333);
       float bank=16.7+1.55*sin(.137*p.y)+.44*sin(.63*p.y);
       float depth=.18+.69*smoothstep(-.3,3.6,p.x-bank);
       float travel=depth/max(.08,-ray.y);
       vec2 bed=p+ray.xz*travel;
       vec3 gravel=texture2D(pebbles,bed*.46).rgb;
       vec2 cell=mat2(.87,.5,-.5,.87)*bed*1.6+.15*sin(bed.yx*3.);
       float seed=fract(sin(dot(floor(cell),vec2(57.13,13.3)))*437.5);
       vec2 offset=fract(cell)-vec2(.5+.32*(seed-.5),.5+.3*sin(seed*49.));
       float radius=length(offset*vec2(1.,1.41));
       float stone=smoothstep(.17,.29,seed)*(1.-smoothstep(.232,.265,radius+.14*seed));
       vec3 stoneN=normalize(vec3(offset.x,.145,offset.y));
       gravel=mix(gravel,vec3(.145,.121,.091)*(.32+max(0.,dot(stoneN,normalize(vec3(-.85,1.,.41)))))*(.52+gravel*3.),stone);
       float net=abs(sin(bed.x*7.+f*.32+time*.55)+sin(bed.y*9.+sin(bed.x*4.)-time*.74));
       gravel*=1.42+.42*(1.-smoothstep(.0,.16,net));
       vec3 bottom=mix(vec3(.016,.124,.109),gravel*vec3(.73,1.1,1.19),exp(-travel*1.23));
       float fresnel=.048+.95*pow(1.-clamp(dot(-d,wave),0.,1.),4.);
       col=mix(bottom,col,.11+.78*fresnel);
       col+=vec3(1.,.78,.47)*smoothstep(1.52,2.85,f+r)*.13*smoothstep(.03,.18,-d.y);
      #else
       col=mix(col,vec3(.22,.46,.64),smoothstep(.875,1.0,v));
      #endif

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
 const water=add(scene,new T.PlaneGeometry(21,510),surface(true),false,false);
 water.rotation.x=-Math.PI/2;water.position.set(23,-.085,-224);
 return {sky,water};
}

export function valley(scene,renderer){
 const time={value:0};
 scene.fog=new T.FogExp2(0xd1d6c0,.026);
 const sun=new T.DirectionalLight(0xffe1a4,3.08);
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,far:68});
 sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=2.5;sun.shadow.normalBias=.018;sun.shadow.bias=-.00022;
 scene.add(sun,sun.target,new T.HemisphereLight(0xe6f5ff,0xd9b79b,1.69));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const {sky,water}=river(scene,time);
 const ground=terrain(scene,time);
 const animate=woodland(scene,floor,bank,tile,time),haze=air(scene,time);
 const climates=[
   [0xd1d6c0,.026],[0xf4d8ac,.022],[0xc3d8bd,.028],[0xe3c7a3,.023],
   [0xf3c197,.020],[0xb3d3ce,.034],[0xabc3ad,.031],[0xe5cfb2,.023],
   [0xffca91,.019],[0xf5d8ab,.021],[0xe6b08d,.024],[0xabc5cc,.033],
   [0xf7daa2,.022],[0xb0cfbe,.038],[0x9abdb8,.034],[0xbad9de,.024],
   [0xf8c78c,.028],[0x9fb7cf,.041],[0xbfe3ef,.016]
 ].map(([hex,d])=>[new T.Color(hex),d]);
 return (t,x,z,target,station=0,ford=false)=>{
   const [color,density]=climates[x>150?18:station];
   scene.fog.color.lerp(color,.08);
   scene.fog.density+=(density-scene.fog.density)*.08;
   time.value=t;
   // The bounding spheres of the long terrain strips reach the beach.
   // They should never be submitted there, especially in stereo.
   water.visible=x<150;ground(z,water.visible);sky.position.set(x,1.7,z);
   // In stereo keep the bone-following foot and body contact shadows
   // and skip the extra shadow pass over the entire valley.
   sun.castShadow=renderer.shadowMap.enabled=!standalone&&!renderer.xr.isPresenting;
   sun.target.position.set(x,0,z-3);sun.position.set(x-11,14,z+3);
   animate(t,x,z,target,ford);haze(t,x,z);
 };
}
