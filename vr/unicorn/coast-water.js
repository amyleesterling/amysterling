import * as T from 'three';
import {V,add} from '../cretaceous/field.js';
import {sand,tide,greenery,distance,palms,stones} from './coast-plan.js?v=tide55';

const {min,max,hypot,cos,sin,abs}=Math,{smoothstep:s,lerp,clamp}=T.MathUtils;
const width=242,length=176,x0=-121,z0=-51;

// An extra strip of vertices at the waterline keeps each pool smooth.
// Reuse the exact land triangles as a transparent, horizontal surface. The
// original Y coordinate is the depth even where the shoreline curls back.
function bed(low){
 const nx=low?166:264,nz=low?130:202;
 const xs = Array.from({length:nx+1},(_,i)=>x0+width*i/nx);
 const zs=Array.from({length:nz+1},(_,i)=>z0+length*i/nz);
 for(const [list,left,right] of [[xs,-35,-18],[xs,16,46],[zs,-16,-4]])for(let i=1;i<list.length-1;i++){
   if(list[i]>left&&list[i]<right){list.splice(i,0,(list[i-1]+list[i])*.5);i++}
 }
 const coords=[],uvs=[],data=[],indices=[],sea=[];
 const patches=[];
 for(const [x,y,z,h,a,bend] of palms)patches.push([x+h*(bend*sin(a)+.55),z+h*(bend*cos(a)-.46),.54*h]);
 const row=xs.length;
 const wet=[];
 for(const [j,z] of zs.entries())for(const [i,x] of xs.entries()){
   const h=sand(x,z),fade=greenery(x,z),trail=distance(x,z);
   const rim=.74+.08*sin(x*1.26+z)+.09*cos(z*2.28-x);
   const grass=fade*s(trail,rim,1.65);
   const dune=.96+.07*sin(.41*x+z*.65)+.036*cos(x+.64*z);
   let shadow=1;
   for(const [u,v,r] of patches){
     if(abs(u-x)>r||abs(v-z)>r)continue;
     const a=(u-x)/r,b=(v-z)/r;
     shadow=min(shadow,.52+.48*s(a*a+b*b,.02,1.02));
   }
   for(const [u,v,r] of stones){
     if(abs(u-x)>r+1.46||abs(v-z)>r+1.46)continue;
     shadow=min(shadow,.46+.54*s(hypot(u-x,v-z),.85*r,1.33*r+1.14));
   }
   const index=wet.length;wet.push(h<tide+.19);
   coords.push(x,h,z);uvs.push(x*.24,z*.24);data.push(grass,shadow,dune);
   if(!i||!j)continue;
   const l=index-row;
   if(h>-2.14||coords[(l-1)*3+1]>-2.14||coords[l*3+1]>-2.14||coords[(index-1)*3+1]>-2.14)indices.push(l-1,index-1,index,l-1,index,l);
   if(wet[index]||wet[index-1]||wet[l]||wet[l-1])sea.push(l-1,index-1,index,l-1,index,l);
 }
 // Extra horizon ring. The surf is all one draw, from foam to far sea.
 for(const [j,n,step,dx,dz] of [[0,row,1,0,-385],[(zs.length-1)*row,row,1,0,385],[0,zs.length,row,-395,0],[row-1,zs.length,row,395,0]]){
   for(let i=0;i<n;i++){
     const a=j+i*step,u=coords[a*3],v=coords[a*3+2],p=coords.length/3;
     coords.push(dx?u+dx:u*6,-5,dz?v+dz:v*7);uvs.push(0,0);data.push(0,0,0);
     if(i>0)sea.push(a-step,a,p,a-step,p,p-1);
   }
 }
 const land=new T.BufferGeometry(),water=new T.BufferGeometry();
 const position=new T.Float32BufferAttribute(coords,3);
 land.setAttribute('position',position);land.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
 land.setAttribute('dune',new T.Float32BufferAttribute(data,3));
 land.setIndex(indices);land.computeVertexNormals();
 land.boundingSphere=new T.Sphere(V(0,0,36),157);
 water.setAttribute('position',position);water.setIndex(sea);
 return {land,water};
}
const noise=`
 float hash21(vec2 p){
   vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
   a+=dot(a,a.yzx+33.33);
   return fract((a.x+a.y)*a.z);
 }
 float waveNoise(vec2 p){
   vec2 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),
              mix(hash21(i+vec2(0.,1.)),hash21(i+vec2(1.,1.)),f.x),f.y);
 }
 float comb(vec2 p,float t){
   return .062*sin(.49*p.x-1.44*p.y+t*1.94+.35*sin(.76*p.x+t*.63))
     +.023*cos(.97*p.x+.97*p.y-t*1.26)+.017*sin(p.y*2.22-t*1.89);
 }
`;
function shoreMaterial({grass,sand,normal,scans}, clock,moon){
 for(const tex of [grass,sand,normal]){
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=6;
   if(tex!==normal)tex.colorSpace=T.SRGBColorSpace;
 }
 const mat=new T.MeshStandardMaterial({map:sand,normalMap:normal,normalScale:new T.Vector2(.68,.68),roughness:.8});
 mat.grit=scans.grit;mat.turf=grass; // Keep the injected sampler visible to the scene disposer.
 mat.customProgramCacheKey=()=> 'coral sand 2';
 mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{turf:{value:grass},shells:{value:scans.grit},clock,moon});
   const varying='varying vec3 vSand,vDune;\n';
   shader.vertexShader=varying+'attribute vec3 dune;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvSand=position;vDune=dune;');
   shader.fragmentShader=varying+'uniform sampler2D turf,shells;uniform float clock,moon;\n'+noise+shader.fragmentShader
   .replace('#include <map_fragment>',`
     vec2 p=vSand.xz;
     vec3 a=texture2D(map,vMapUv).rgb,b=texture2D(map,mat2(.6,-.8,.8,.6)*vMapUv*.36).rgb;
     float d=vSand.y+${-tide}-comb(p,clock);
     float wet=1.-smoothstep(.054,.214,d+.023*sin(p.x*4.92+p.y*2.1));
     float grain=.917+.151*waveNoise(p*143.);
     vec3 grit=texture2D(shells,mat2(.8,.6,-.6,.8)*vMapUv*1.819).rgb;
     float gritBed=smoothstep(.286,.741,waveNoise(p*.961+.392));
     float scatter=mix(.056,.52,gritBed);
     float tone=dot(mix(.841*a+.159*b,grit,scatter),vec3(.27,.53,.2));
     vec3 beach=mix(vec3(.268,.146,.076),vec3(1.107,.931,.673),smoothstep(.026,.348,tone));
     beach*=vDune.z*grain*(1.-.32*wet)*(.891+.337*grit.g);
     float blades=smoothstep(.135,.81,vDune.x+.46*(waveNoise(p*5.5)-.5));
     vec3 leaves=texture2D(turf,vMapUv*1.46).rgb*vec3(.8,1.15,1.34);
     float ribbons=sin(2.8*p.x+4.2*p.y+sin(p.y*2.+clock))*sin(3.1*p.y-clock+sin(3.4*p.x));
     beach+=smoothstep(.0,.23,-d)*vec3(.25,.6,.6)*pow(abs(ribbons),6.);
     diffuseColor.rgb*=mix(beach,leaves,blades)*vDune.y;
   `)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.88,.29,wet);');
 };
 return mat;
}

export function seashore(parent,resources){
 const {low,sky}=resources,clock={value:0},moon={value:0};
 const {land,water}=bed(low);
 const ground=add(parent,land,shoreMaterial(resources,clock,moon));ground.name='Shell sand & dunes';
 const material=new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,uniforms:{clock,moon,sky:{value:sky}},
   vertexShader:noise+`
   varying vec3 vWater;
   varying float vBed;
   uniform float clock;
   void main(){
     vBed=position.y;
     vec2 p=position.xz;
     float lift=comb(p,clock);
     vWater=vec3(p.x,${tide}+lift,p.y);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(vWater,1.);
   }`,
   fragmentShader:noise+`
   varying vec3 vWater;
   varying float vBed;
   uniform sampler2D sky;
   uniform float clock,moon;
   void main(){
     vec2 p=vWater.xz;
     vec3 eye=cameraPosition-vWater;
     float distanceToEye=length(eye);
     vec3 view=eye/distanceToEye;
     float t=clock;
     float amp=1.-smoothstep(21.,118.,distanceToEye);
     float depth=mix(vWater.y,${tide}+comb(p,t),amp*.85)-vBed;
     if(depth<-.006)discard;
     float h=waveNoise(p*vec2(.44,2.01)+vec2(.29*t,-1.73*t));
     float k=waveNoise(p*vec2(1.8,6.6)+vec2(-.82*t,-.29*t));
     float ripple=waveNoise(p*vec2(6.8,18.)+vec2(.21*t,-.9*t));
     float m=comb(p,t);
     vec3 n=normalize(vec3(-.48*(comb(p+vec2(.2,0),t)-m)+.17*(k-.5),
                           1.,-.56*(comb(p+vec2(0.,.2),t)-m)+.22*(h-.5)+.13*(ripple-.5)));
     vec3 r=reflect(-view,n);
     float fr=pow(1.-max(0.,dot(view,n)),4.);
     float a=atan(r.x,-r.z);
     vec2 st=vec2(.5+.29*clamp(a,-1.62,1.62),.26+.86*max(r.y,0.));
     vec3 skyColor=texture2D(sky,st).rgb;
     vec3 base=mix(vec3(.062,.84,.67),vec3(.008,.51,.62),smoothstep(.22,2.67,depth));
     base=mix(base,vec3(.018,.39,.71),smoothstep(20.,90.,distanceToEye));
     base*=.81+.36*h+.1*(k-.5);
     vec3 tint=mix(base,skyColor,.1+.24*fr);
     tint=mix(tint,vec3(.025,.45,.73),smoothstep(91.,369.,distanceToEye));
     tint*=mix(vec3(1.),vec3(.055,.15,.35),moon);
     // An advancing and a receding fringe, each broken into streaks.
     float surge=depth+.082*(h-.5)+.04*(k-.5);
     float rim=1.-smoothstep(.0,.115,abs(surge-.042));
     float lace=k*.58+ripple*.27+.15*h;
     float surf=smoothstep(.52,.84,lace+.39*rim)*(1.-smoothstep(.03,.28,depth));
     surf+=.62*(1.-smoothstep(.005,.022,abs(surge-.165)))*smoothstep(.31,.59,lace);
     float whitecaps=smoothstep(.65,.86,.56*h+.44*k)*.84*amp;
     float glitter=pow(max(0.,dot(r,normalize(vec3(-.41,.25,-.83)))),160.);
     float fire=pow(max(0.,dot(r,normalize(vec3(.28,.18,-.93)))),124.);
     float shine=(glitter+fire)*smoothstep(.32,.88,ripple)*1.05+whitecaps*.38;
     tint+=vec3(1.35,1.48,1.19)*shine*(1.-.68*moon);
     tint=mix(tint,mix(vec3(1.23,1.36,1.27),vec3(.23,.56,.9),moon),min(1.,surf+whitecaps*.33));
     gl_FragColor=vec4(tint,mix(.29,.98,smoothstep(.0,1.21,depth))+min(.68,surf*.72));
     #include <colorspace_fragment>
   }`
 });
 const surface=add(parent,water,material,false,false);
 surface.name='Sun glitter and retreating tide';surface.renderOrder=2;
 return (t,night)=>{clock.value=t;moon.value=night};
}
