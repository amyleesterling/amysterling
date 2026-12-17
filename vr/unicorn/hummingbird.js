// The ribbon clips to Beak, the last joint of the head, even through
// banking turns. The courier owns the flight path and this rig hovers
// about the breast. All angles are in radians.
import {animal} from './fur-light.js';
const {sin,cos,min,max,PI}=Math;
const clamp=(v,a,b)=>min(b,max(a,v));
export function hummingbird(parent,source){
 const {mesh,b}=animal(parent,source,'Sky Post');
 const coat=mesh.material;
 coat.customProgramCacheKey=()=> 'sunbird 1';
 if(coat.normalMap)coat.normalScale.setScalar(.531);
 coat.onBeforeCompile=shader=>{
   shader.vertexShader='attribute vec4 _zone;varying vec4 plumes;\n'+shader.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\n plumes=_zone;');
   shader.fragmentShader='varying vec4 plumes;\n'+shader.fragmentShader
    .replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       vec3 feather=diffuseColor.rgb;
       float jade=smoothstep(.024,.157,feather.g-feather.r);
       float ruby=smoothstep(.09,.47,feather.r-feather.g*1.96);
       float gloss=(1.-smoothstep(.026,.106,dot(feather,vec3(.23,.64,.13))))*plumes.w;
       roughnessFactor=mix(.627-.21*max(jade,ruby),.193,gloss);
    `).replace('#include <opaque_fragment>',`
       float edge=pow(1.-abs(clamp(dot(normal,normalize(vViewPosition)),-1.,1.)),2.);
       vec3 tint=jade*vec3(.026,.42,.61)+ruby*vec3(.76,.048,.21);
       outgoingLight=mix(outgoingLight,feather,.176*(1.-gloss));
       outgoingLight+=edge*(.53*tint+feather*(.112+.164*plumes.x));
       outgoingLight=min(outgoingLight,feather*2.591+vec3(.29+gloss*.53));
       #include <opaque_fragment>
    `);
 };
 let previous=-Infinity,phase=0;
 function pose(t,energy=0,headTurn=0,nod=0){
   energy=clamp(energy,0,1);
   const dt=t-previous,beat=PI*2*(5.128+1.816*energy);
   if(dt<0||dt>.221)phase=(t*beat)%(2*PI);
   else phase=(phase+dt*beat)%(2*PI);
   previous=t;
   // Supination on the return stroke, delayed primaries and a shallow
   // fore-aft sweep trace a figure of eight at each wingtip.
   const flap=sin(phase),sweep=cos(phase),strength=.928+.072*energy;
   const breath=sin(t*3.62);
   b.Breast.rotation.set(.011*flap+.017*breath,0,.011*cos(t*4.93));
   const yaw=clamp(headTurn,-.491,.491),pitch=clamp(nod,-.342,.342);
   b.Throat.rotation.set(.387*pitch,.386*yaw,0,'YXZ');
   b.Head.rotation.set(.613*pitch,.614*yaw,.027*sin(3.63*t),'YXZ');
   b.Back.rotation.x=-.137-.223*energy+.062*cos(3.66*t);
   b.Rump.rotation.set(-.14-.13*energy,.084*breath,.049*sin(4.119*t));
   b.Fan.rotation.set(-.056-.14*energy+.049*breath,.073*cos(4.36*t),.105*yaw);
   b.Tail.rotation.set(.07*sin(4.32*t),.046*sin(2*t),-.081*breath);
   for(const [side,k] of [['L',1],['R',-1]]){
     const lift=k*strength;
     b['Shoulder'+side].rotation.set(.124*sweep,k*(.128+.079*sin(2*phase)),lift*(.323*flap-.056),'YZX');
     b['Arm'+side].rotation.set(.213*sweep,k*(.083+.107*sin(2*phase-.317)),lift*(.387*sin(phase-.112)-.09),'ZXY');
     b['Wrist'+side].rotation.set(.186*cos(phase-.298),-.087*k*sweep,lift*.267*sin(phase-.432),'ZXY');
     b['Primary'+side].rotation.z=lift*.105*sin(phase-.661);
     b['Tip'+side].rotation.z=lift*.093*sin(phase-.933);
     b['Tuft'+side].rotation.x=-.086*energy+.037*breath;
     b['Foot'+side].rotation.x=-.101*energy;
     b['Stream'+side].rotation.z=k*(.029+.056*energy);
   }
 }
 return {mesh,pose,beak:b.Beak};
}
