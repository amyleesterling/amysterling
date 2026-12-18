import {geology} from './geology.js?v=coast2';
import {lane} from './road.js?v=coast2';
import {cove} from './passage.js?v=stride1';
import {inletZ,roadZ} from './route.js?v=tidal1';
import {waterClear} from './basin.js?v=coast2';
import {riverMaps} from './wetland.js?v=zoo3';
import {standalone} from './quality.js?v=zoo1';
import * as T from 'three';
import {V,add,rand,smooth} from '../cretaceous/field.js';
import {woodland} from './woodland.js?v=coast2';
import {impressions} from './tracks.js';
import {air} from './air.js?v=tidal1';

const {sin,cos,abs}=Math;
const textures=new T.TextureLoader();
function tile(url,color=true){
 const tex=textures.load(url);
 if(color)tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=standalone?2:4;
 return tex;
}
import {bank,floor} from './riverbed.js?v=coast2';
export {bank,floor};
// Two scanned surfaces share a tangent frame. Break up the boundary between
// leafy humus and exposed sediment with the same mask for colour and relief.
function terrain(scene,time){
 const geo=new T.PlaneGeometry(88,536,standalone?90:122,standalone?454:656);
 geo.rotateX(-Math.PI/2);geo.translate(6,0,-237);
 const p=geo.attributes.position,colors=[],silt=[],cut=[],land=[];
 for(let j=0;j<p.count;j++){
   const x=p.getX(j),z=p.getZ(j),d=x-bank(z);
   const elevation=floor(x,z);
   cut.push(x-lane(z));
   p.setY(j,elevation);
   // The strand is wet silt and gravel. Keep the forest floor and the
   // dry road clear of the repeating patches of reflected sky here.
   const south=-z+.76*cos(x*.61)+.64*sin(x*.95);
   const band=(a,b)=>smooth(south,a-6,a+6)*(1-smooth(south,b-5,b+6));
   land.push(1-smooth(south,35,49),band(43,92),band(92,147),band(222,305));
   silt.push(waterClear(x,z,.55)?1:0);
   const shade=(1-.56*smooth(abs(x),6,18))*(1-.44*smooth(d,-1,0))*(.9+.1*sin(x*2+z));
   colors.push(shade,shade,shade);
 }
 geo.setAttribute('zones',new T.Float32BufferAttribute(land,4));
 geo.setAttribute('lateral',new T.Float32BufferAttribute(cut,1));
 geo.setAttribute('strand',new T.Float32BufferAttribute(silt,1));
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
   s.vertexShader='attribute vec4 zones;varying vec4 biome;attribute float strand,lateral;varying float shore,crossTrack;varying vec2 ground;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n biome=zones;ground=position.xz;shore=strand;crossTrack=lateral;');
   s.fragmentShader=`varying vec4 biome;varying vec2 ground;varying float shore,crossTrack;
   uniform sampler2D litter,relief,grain,mud,prints,sunrise;
   float track(vec2 q){
     float stop=clamp(floor((q.y+6.)/26.),0.,18.);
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
     float across=abs(crossTrack-.041*sin(q.y*1.16));
     float grit=mottling(q*5.69)-.48;
     float road=1.-smoothstep(1.24,1.93,across+grit*.96+.073*sin(q.y*1.73));
     float groove=1.-smoothstep(.073,.195,abs(across-.815)+.073*grit);
     float tread=1.-smoothstep(.025,.314,abs(sin(q.y*19.+abs(across-.81)*7.35)));
     float chevron=groove*tread;
     float fern=smoothstep(.36,.68,mottling(q*1.58)+.14-.38*road);
     float shade=smoothstep(.31,.61,mottling(q+vec2(5.+.08*sin(time*.68),1.2)));
     vec3 light=mix(vec3(.38,.48,.52),vec3(1.35,1.2,.95),shade);
     float bed=mottling(q*.65+vec2(9.7,1.4))+.06*sin(q.x*3.+q.y);
     float wet=smoothstep(.42,.71,bed+.11*road);
     float station=clamp(floor((q.y+6.)/26.),0.,18.);
     float range=station<.5?9.6:station==5.?4.5:station<1.5?5.65:station<2.5?8.65:station<3.5?10.8:4.62;
     vec2 local=q-vec2(.597*range,station*26.+.802*range);
     vec2 basin=mat2(.802,.597,-.597,.802)*local;
     float hollow=length((basin-vec2(-1.37,-.05))*vec2(.97,2.03));
     float pool=max(smoothstep(.727,.782,bed+.085*road),
        1.-smoothstep(.6,.69,hollow+.44*(mottling(q*2.4)-.5)));
     wet=max(wet,smoothstep(.03,.83,pool));
     float arid=biome.z;
     float prairie=biome.x;
     float gravel=biome.w;
     float coast=biome.y;
     pool*=1.-shore;
     pool*=1.-max(arid,max(gravel*.64,prairie*.79));
     wet*=1.-max(arid,max(gravel*.37,prairie*.34));
     pool*=1.-road*.96;
     wet=mix(wet,.83,shore);
     float mark=mix(track(q),.502,shore);
     float depth=clamp((.502-mark)*2.,0.,1.);
     vec3 dirt=mix(texture2D(map,uvA).rgb,texture2D(litter,uvB).rgb,fern);
     dirt=mix(dirt,texture2D(mud,q*.43).rgb*1.68,wet*.81);
     float sand=1.-smoothstep(11.5,15.8,abs(q.y+${inletZ.toFixed(2)}));
     float seaEdge=smoothstep(1.74,3.4,q.x+1.5*mottling(q)-.83)*sand;
     vec3 mudflat=texture2D(litter,uvA*.72).rgb*vec3(1.85,1.58,1.23)+vec3(.08,.052,.023);
     dirt=mix(dirt,mudflat,shore*.92);
     dirt=mix(dirt,vec3(.296,.19,.096)+texture2D(mud,q*.39).rgb*.74,seaEdge);
     // Blend complete surface bands along the drive. Reuse the same
     // material samplers on Quest, including the sand, tracks and litter.
     vec3 dry=vec3(.134,.044,.023)+mudflat*vec3(.91,.678,.491);
     dirt=mix(dirt,dry*(.71+.62*bed),arid);
     dirt=mix(dirt,mix(dirt*vec3(1.04,1.33,.77),mudflat*vec3(1.17,1.07,.83),.47*bed+.11),coast);
     dirt=mix(dirt,(vec3(.077,.084,.063)+dirt*vec3(.94,.86,.92))*(.58+bed*.84),gravel);
     vec3 wild=mix(vec3(.15,.166,.029),vec3(.328,.258,.052),smoothstep(.267,.58,bed+grit));
     dirt=mix(dirt,(wild*(.67+grit)+dirt*1.29),prairie*(1.-shore*.65));
     float verdant=smoothstep(423.,449.,q.y);
     dirt*=mix(vec3(1.),vec3(.7,1.22,.91),verdant);
     light=mix(light,vec3(1.21,1.13,.942),max(arid,prairie)*.62);
     vec3 wheelpath=(texture2D(litter,ground*.34).rgb+vec3(.064,.046,.017))*vec3(1.57,1.59,1.49);
     wheelpath=mix(wheelpath,dry*.94,arid);
     wheelpath*=.94+grit*.56+.21*cos(1.9*across-1.84)-.34*groove-.22*chevron;
     dirt=mix(dirt,wheelpath,.91*road);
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
     bump.xy+=vec2(-.36*sign(across-.815)*sign(crossTrack)*groove,.24*chevron);
     bump.xy*=1.-water*.95;
     normal=normalize(tbn*bump);
   `);
 };
 const path=add(scene,geo,mat,false,true);
 // After rotation the first row is at z = -505. Derive the stride and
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
 const {pebbles,panorama}=riverMaps();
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
       // The river starts under the dry spit. Only the lagoon should
       // be visible on the near side, even at a steep viewing angle.
       if(p.x<14.34&&abs(p.y+${(8.5-roadZ(15)).toFixed(2)})<11.2)discard;
       // The rolling sea takes the place of the river in the estuary.
       float tide=p.y - ${inletZ.toFixed(2)};
       if(abs(tide+.59*sin(p.x*.53))<10.35+.282*p.x+.33*(cos(tide*.81)+.46*sin(1.71*tide+.16*p.x)+.17*cos(tide*3.37)))discard;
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
       // The cylindrical panorama runs out of elevation on the steep
       // look up through the canyon. Project the upper cloud bank onto
       // the sky dome, keeping the same ray in both eyes at the zenith.
       float high=smoothstep(.34,.61,d.y)*(1.-smoothstep(20.,45.,abs(cameraPosition.z+117.)));
       if(high>0.&&cameraPosition.x<75.){
         vec2 overhead=vec2(.565,.881)+vec2(.062*d.x+.016*d.z,.115*d.z-.024*d.x);
         vec3 cirrus=texture2D(panorama,overhead).rgb;
         vec3 deep=mix(vec3(.127,.297,.445),vec3(.256,.472,.605),1.-d.y);
         float veil=smoothstep(.048,.365,cirrus.r-cirrus.b*.63);
         vec3 blue=mix(deep,cirrus*vec3(1.02,1.055,1.12),.22+.56*veil);
         col=mix(col,blue,high);
       }
       // The coastal set is east of the valley. Only sample the sky
       // above the photographed treetops. The lower sky meets open sea.
       if(cameraPosition.x>150.){
         vec2 coast=vec2(dot(d.xz,vec2(.802096,.597195)),dot(d.xz,vec2(-.597195,.802096)));
         float h=clamp(d.y,0.,1.);
         float skyV=clamp(.658+.711*h,.661,.991);
         vec3 clouds=texture2D(panorama,vec2(.51+.386*coast.x-.067*coast.y,skyV)).rgb;
         vec3 sunray=normalize(vec3(-.394,.223,-.897));
         float toward=clamp(dot(vec3(coast.x,d.y,coast.y),sunray),0.,1.);
         vec3 line=mix(vec3(.48,.742,.829),vec3(1.,.765,.481),pow(toward,6.));
         vec3 skyColor=mix(line,clouds*vec3(1.08,.954,.973),smoothstep(.032,.31,h)*.89);
         col=mix(skyColor,vec3(.109,.302,.547),smoothstep(.215,.706,h));
         col+=vec3(1.,.627,.214)*(.213*pow(toward,14.)+.57*pow(toward,92.)+1.01*pow(toward,1542.));
         col+=vec3(1.,.937,.731)*1.51*smoothstep(.999709,.999817,toward);
         // Beyond the end of the wave mesh keep the ocean on the
         // horizon, including when viewed from the high stones.
         float cap=1.-smoothstep(-.008,-.005,d.y);
         col=mix(col,mix(vec3(.094,.28,.405),line,.37),cap);
       }
      #endif
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`});
 }
 const sky=add(scene,new T.SphereGeometry(150,36,22),surface(false),false,false);
 const water=add(scene,new T.PlaneGeometry(21,536),surface(true),false,false);
 water.rotation.x=-Math.PI/2;water.position.set(23,-.085,-237);
 return {sky,water};
}

export function valley(scene,renderer,focusZ){
 const time={value:0};
 scene.fog=new T.FogExp2(0xd1d6c0,.026);
 const sun=new T.DirectionalLight(0xffe1a4,3.08);
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,far:68});
 sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=2.5;sun.shadow.normalBias=.018;sun.shadow.bias=-.00022;
 scene.add(sun,sun.target,new T.HemisphereLight(0xe6f5ff,0xd9b79b,1.69));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const {sky,water}=river(scene,time);
 const ground=terrain(scene,time),inlet=focusZ==null?cove(scene):null,ridges=geology(scene,time);
 const animate=woodland(scene,floor,bank,tile,time,focusZ),haze=air(scene,time);
 const climates=[
   [0xf7cea6,.023],[0xe3e3b4,.017],[0xc3d8bd,.028],[0xe3c7a3,.023],
   [0xffd0ac,.017],[0xe7ebc2,.021],[0xabc3ad,.031],[0xe5cfb2,.023],
   [0xd8d7c6,.025],[0xe1e8d8,.023],[0xd8d0bb,.023],[0xabc5cc,.033],
   [0xf7daa2,.022],[0xb0cfbe,.038],[0x9abdb8,.034],[0xbad9de,.024],
   [0x91c7b8,.044],[0x93b5ba,.049],[0xbfe3ef,.016]
 ].map(([hex,d])=>[new T.Color(hex),d]);
 function change(t,x,z,target,station=0,ford=false){
   inlet?.show(t,x,z);ridges(x,z);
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
 }
 change.ocean=inlet?.ocean;
 return change;
}
