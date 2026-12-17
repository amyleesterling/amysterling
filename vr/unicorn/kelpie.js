// The shell stays rigid. The shoulder and wrist drive the long fore
// flippers while the rear pair steer and tuck back under the carapace.
import * as T from 'three';
import {animal} from './fur-light.js?v=cove50';
const {sin,cos}=Math;
const {lerp,clamp}=T.MathUtils;
export function kelpie(parent,source,i=1){
 const {mesh,b}=animal(parent,source,['Clover','Kelpie','Taffy'][i]);
 const coat=mesh.material;
 if(coat.normalMap)coat.normalScale.setScalar(.63);
 coat.customProgramCacheKey=()=> 'turtle scales 1';
 const water={value:0};
 coat.onBeforeCompile=shader=>{
  shader.uniforms.baby={value:i};
  shader.uniforms.ocean=water;
  shader.vertexShader='attribute vec4 _zone; varying vec4 region;\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n region=_zone;');
  shader.fragmentShader='varying vec4 region; uniform float ocean, baby;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`
     #include <map_fragment>
     vec3 body=diffuseColor.rgb;
     float pattern=smoothstep(.0,.12,max(body.b,body.g)-body.r)*(1.-.76*region.w);
     vec3 mint=vec3(.531*body.g,.834*body.g+.38*body.b,.097*body.b+.22*body.g);
     vec3 honey=vec3(1.292*body.b+.543*body.g,.398*body.g+.129*body.b,.133*body.g+.056*body.b);
     if(baby<.5)body=mix(body,mint,pattern);
     if(baby>1.5)body=mix(body,honey,pattern);
     float shell=(1.-region.x)*(1.-region.y);
     float iris=region.w*(1.-smoothstep(.042,.189,dot(body,vec3(.29,.54,.17))));
     diffuseColor.rgb=body*(1.-.066*ocean);
    `)
   .replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor=mix(mix(.621,.41,shell)-.124*ocean,.198,iris);
    `)
   .replace('#include <opaque_fragment>',`
     float angle=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
     outgoingLight+=angle*(.097+.12*ocean)*vec3(.41,.81,.97);
     outgoingLight=mix(outgoingLight,diffuseColor.rgb,.164-.121*iris);
     outgoingLight=min(outgoingLight,vec3(.205+iris)+diffuseColor.rgb*2.61);
     #include <opaque_fragment>`);
 };
 // A crawl is diagonal. When buoyant both paddles pull together.
 function pose(phase,swim,look,motion=1){
   water.value=swim;
   const glance=clamp(look,-1,1);
   const breath=sin(.573*phase);
   const lift=(1-swim)*motion*.058*sin(2*phase);
   const gaze=.109+.055*breath+lift+.134*swim;
   b.Collar.rotation.set(.36*gaze,.092*glance,0);
   b.Neck.rotation.set(.41*gaze,.167*glance,.034*breath);
   b.Head.rotation.set(.23*gaze,.132*glance,.094*glance+.022*breath,'YXZ');
   b.Chin.rotation.x=(.019+.018*sin(phase*1.437))*(1-swim);
   b.Tail.rotation.set(-.057+.078*swim,.091*breath,0);
   b.Tip.rotation.y=.128*cos(.881*phase);
   for(const [q,k] of [['R',-1],['L',1]]){
     const pull=cos(phase),up=sin(phase);
     const crawl=.5*motion*(1-k*up),late=sin(phase-.527);
     const rest=.071+.021*breath;
     b['FrontArm'+q].rotation.set(lerp(-.141*crawl,-.123*pull,swim),
       lerp(.162*motion*pull,k*(.172*pull+.075),swim),
       k*lerp(rest+.073*crawl,.211+.239*up,swim),'YZX');
     b['FrontElbow'+q].rotation.set(lerp(.035*crawl,-.072*pull,swim),
       lerp(.139*motion*cos(phase-.41),k*(.199*pull+.139),swim),
       k*lerp(.029+.148*crawl,.052+.316*late,swim),'YZX');
     b['FrontFins'+q].rotation.set(-.061*motion*pull,k*swim*.137,
       k*lerp(.019+.093*crawl,.018+.149*sin(phase-.794),swim));
     b['FrontTip'+q].rotation.z=k*lerp(-.041*motion,.109*sin(phase-1.161),swim);
     b['BackArm'+q].rotation.set(lerp(-.042+.163*motion*(.5+.5*k*up),.13+.031*late,swim),
       .147*motion*k*pull-.098*motion*pull*(1-swim),0,'YXZ');
     b['BackFins'+q].rotation.set(-.031+.07*swim,k*.096*pull,.037*late);
     b['BackTip'+q].rotation.x=.073*sin(phase+.73*k);
   }
 }
 return {mesh,b,pose};
}
