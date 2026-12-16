import * as T from 'three';

// Each eye has its own projection into the bind surface, even on an
// asymmetric sculpture. Center XYZ and radii are in thousandths of standing
// height. Then follow the lash tilt, two depth gradients and the depth gate.
// The gate keeps a lock of hair in front of a closing eye unchanged.
const orbits={
 sprinkles: [0xf7d4dc,[-63,750,254,41,27,.1,.31,.24,22],[62,750,254,41,27,.1,.16,.33,22]],
 mallow: [0xbf7855,[-197,767,578,35,24,-.15,-.14,.29,17],[-17,768,554,33,24,-.16,-.15,.05,22]],
 solstice: [0x474358,[-46,876,476,16,11,.22,-.37,.28,15],[37,876,476,15,10,.18,-.24,.1,16]],
 pip: [0xbcb0b3,[-57,839,401,24,18,.09,-.27,.25,16],[53,839,399,24,18,.12,-.24,.29,16]],
 briar: [0xafa5a4,[-40,869,383,16,11,.35,.03,.16,14],[44,867,371,18,13,.36,-.36,.27,16]],
 thistle: [0xefd9e6,[-93,790,378,41,28,.23,.08,.18,18],[46,789,365,40,28,.22,-.21,.17,21]],
 vesper: [0x534389,[-15,856,418,16,11,.24,-.33,.1,19],[74,855,386,15,11,.22,-.69,.28,18]],
 prism: [0xb3ccdc,[-9,840,397,20,13,.47,.18,.44,14],[71,840,371,20,13,.49,-.35,0,15]],
 lark: [0xe9b98e,[-43,836,377,23,15,.32,.05,.54,17],[43,837,364,22,15,.35,-.31,.28,17]],
 nereid: [0xd4adb8,[-55,844,437,23,14,.12,-.27,.36,15],[37,845,431,22,14,.25,-.47,.4,15]],
 sunberry: [0xfbd2cb,[-57,794,304,33,21,.36,-.01,.15,17],[19,794,301,34,21,.33,-.06,-.01,17]],
 cococurl: [0xf5d2c5,[-58,746,374,43,30,.23,.03,-.02,20],[55,746,374,43,30,.23,.06,-.09,20]],
 sprout: [0xffdee6,[-45,824,408,34,24,.32,-.09,.23,17],[61,824,415,33,24,.32,.1,.27,17]],
 cloudberry: [0xe7c8bc,[-46,811,467,26,19,.27,.01,.36,16],[66,800,473,25,21,.14,.25,.41,16]],
 sakurabloom: [0xe0a1b1,[-48,827,465,31,19,.3,.02,.18,18],[49,815,459,31,19,.28,.08,.38,18]],
 honeybee: [0xffad55,[-39,844,424,26,21,.22,.14,.23,17],[50,844,437,26,21,.27,.45,.48,17]]
};

function project(side,[x,y,z,rx,ry,tilt,du,dv,depth]){
 // Horizontal and vertical eye axes in the fitted three-quarter view.
 const c=.67828,s=.73480;
 const right=new T.Vector3(-side*c,0,s),up=new T.Vector3(0,1,0);
 const normal=new T.Vector3(side*s,0,c).addScaledVector(right,du).addScaledVector(up,-dv);
 up.addScaledVector(right,tilt);
 const projector=new T.Matrix4().makeBasis(right.divideScalar(rx),up.divideScalar(ry),normal.divideScalar(depth));
 return projector.transpose().multiply(new T.Matrix4().makeTranslation(-x,-y,-z));
}

// The lids move across the painted eye in the coat material. No vertex
// displacement, duplicate face, transparent shell or additional draw call.
export function eyelids(material,id){
 const [coat,left,right]=orbits[id],blink={value:0};
 material.customProgramCacheKey=()=> 'vale-lids-v1';
 material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{
     uClose:blink,uLid:{value:new T.Color(coat)},
     uLeft:{value:project(-1,left)},uRight:{value:project(1,right)}
   });
   shader.vertexShader=`
     varying vec3 vSculpt,vLidNormal;
     uniform float uClose;
     uniform mat4 uLeft,uRight;
   `+shader.vertexShader.replace('#include <skinnormal_vertex>',`
     #include <skinnormal_vertex>
     vSculpt=position*1000.;
     vLidNormal=vec3(0.);
     if(uClose>.001){
       // Round the shading over baked lash ridges, following the skin.
       vec3 l=(uLeft*vec4(vSculpt,1.)).xyz;
       vec3 r=(uRight*vec4(vSculpt,1.)).xyz;
       bool left=dot(l,l)<dot(r,r);
       vec3 p=left?l:r;
       float side=left?-1.:1.;
       vec3 n=vec3(side*(.76-.22*p.x),.12+.3*p.y,.72+.22*p.x);
       vLidNormal=normalMatrix*mat3(skinMatrix)*n;
     }
   `);
   shader.fragmentShader=`
     varying vec3 vSculpt,vLidNormal;
     uniform float uClose;
     uniform vec3 uLid;
     uniform mat4 uLeft,uRight;
   `+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     if(uClose>.001){
       vec3 l=(uLeft*vec4(vSculpt,1.)).xyz;
       vec3 r=(uRight*vec4(vSculpt,1.)).xyz;
       vec3 eye=dot(l,l)<dot(r,r)?l:r;
       float edge=max(length(eye.xy),abs(eye.z));
       if(edge<1.24){
         // The upper lid does most of the work. The lower one rises to
         // meet it, leaving a smiling arc at full closure.
         float x=eye.x, y=eye.y;
         float seam=.34*x*x-.29;
         float top=mix(1.22,seam,uClose);
         float bottom=mix(-1.22,seam,uClose);
         float mask=(1.-smoothstep(.95,1.24,edge))*smoothstep(.0,.16,uClose);
         float lash=(1.-smoothstep(.02,.13,abs(y-top)))*(1.-smoothstep(.69,1.,abs(x)));
         float lid=smoothstep(-.04,.07,max(y-top,bottom-y));
         vec3 color=uLid*(.91+.085*y);
         diffuseColor.rgb=mix(diffuseColor.rgb,mix(color,vec3(.033,.014,.024),lash),mask*max(lash,lid));
         totalEmissiveRadiance*=1.-mask*lid;
         normal=normalize(mix(normal,normalize(vLidNormal),mask*lid*.91));
         roughnessFactor=mix(roughnessFactor,.83,mask*lid);
       }
     }
   `);
 };
 return blink;
}
