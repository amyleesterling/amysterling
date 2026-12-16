import * as T from 'three';

// Each eye has its own projection into the bind surface, even on an
// asymmetric sculpture. Center XYZ and radii are in thousandths of standing
// height. Then follow the lash tilt, two depth gradients and the depth gate.
// The gate keeps a lock of hair in front of a closing eye unchanged.
const orbits={
 maribel: [0xffdeeb,[-70,758,251,44,32,.18,.08,.24,23],[60,759,253,42,32,.18,.08,.24,23]],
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

// Round the sculpted lash tips back into the upper lid. Moving only
// along the projection axis keeps the iris and lash line registered.
export function shapeLids(geometry){
 const p=geometry.attributes.position;
 const masks=[project(-1,orbits.maribel[1]),project(1,orbits.maribel[2])];
 const a=new T.Vector3(),s=T.MathUtils.smoothstep;
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),side=x<0?-1:1;
   if(y<.737||y>.804||z<.202||z>.298)continue;
   const q=a.set(x,y,z).multiplyScalar(1000).applyMatrix4(masks[x<0?0:1]);
   const cap=s(q.y,.046,.44)*(1-s(q.y,.98,1.29));
   const edge=s(q.x,-1.14,-.81)*(1-s(q.x,-.587,-.18));
   const face=(1-s(Math.abs(x),x<0?.1:.09,x<0?.108:.096))*(1-s(q.z,.29,.52));
   const fold=.0086*cap*edge*face*s(q.z,-.49,.22);
   p.setXYZ(i,x-.73480*side*fold,y,z-.67828*fold);
 }
}

// The two eyes in the portrait look over one shoulder. Give the guide a
// shared gaze in the new, forward-facing pose. The iris sits on the original
// curved surface, inside the lash and tear duct on each side.
const maribelEyes=`
 {
   vec3 qL=(uLeft*vec4(vSculpt,1.)).xyz;
   vec3 qR=(uRight*vec4(vSculpt,1.)).xyz;
   bool first=dot(qL,qL)<dot(qR,qR);
   vec3 q=first?qL:qR;
   if(dot(q,q)<2.73){
     // Depth separates the overhanging curls from the eyelid surface.
     vec3 dye=diffuseColor.rgb;
     float depth=smoothstep(-1.,-.66,q.z)*(1.-smoothstep(.52,.84,q.z));
     float hair=0.;
     #ifdef USE_MAP
     // The lock crossing each temple is a separate set of UV islands.
     // Gate on the fitted atlas so the blink never paints across a curl.
     if(q.x<-.28){
       vec2 t=vMapUv;
       bool lock=first?
         ((t.x<.39&&t.y>.073&&t.y<.75)||
          (t.x>.9&&t.y<.21)||(t.x<.41&&t.y>.873&&t.y<.92)||
          (t.x>.64&&t.y>.058&&t.y<.13)) :
         (t.x<.05||(t.x>.919&&t.y>.697&&t.y<.87)||
          (t.x>.32&&t.x<.42&&t.y>.14&&t.y<.23)||
          (t.x>.18&&t.x<.23&&t.y>.277&&t.y<.34)||
          (t.x<.35&&t.y<.054));
       if(lock||abs(vSculpt.x)>(first?107.:93.))hair=1.;
     }
     #endif
     vec2 field=(q.xy-vec2(-.074,.103))/vec2(1.067,1.137);
     vec2 sq=field*field;
     float face=depth*(1.-hair)*(1.-smoothstep(.74,1.54,dot(sq,sq)));
     if(face>.001){
       float x=(q.x-.03)/(first?.799:.774),y=q.y;
       float phase=uClose;
       float span=sqrt(max(0.,1.-x*x));
       float corner=(first?-.246:-.176)-.071*x;
       float smile=corner-.146*(1.-x*x);
       float high=corner+span*(.851+.203*x-.161*x*x);
       float low=corner-span*(.446+.067*x-.042*x*x);
       float upper=mix(high,smile,phase);
       float lower=mix(low,smile,phase);
       float h=y-upper,b=y-lower;
       float aa=clamp(.45*fwidth(h)+.007,.008,.064);
       float aperture=(1.-smoothstep(-aa,aa,h))*smoothstep(-aa,aa,b)*(1.-smoothstep(.97,1.,abs(x)))*(1.-smoothstep(.94,1.,phase));

       // A violet limbal ring and two clean points of reflected light.
       vec2 p=(q.xy-(first?vec2(.092,-.069):vec2(.124,.011)))/vec2(.54,.69);
       float r=length(p),theta=atan(p.y,p.x);
       float spokes=.055*cos(39.*theta+6.*r)+.052*sin(69.*theta-8.*r)+.03*sin(124.*theta+r);
       vec3 blue=mix(vec3(.014,.053,.23),vec3(.038,.573,1.06),clamp(.47-.61*p.y+spokes,0.,1.));
       blue+=vec3(.045,.184,.2)*exp(-225.*(r-.691)*(r-.691));
       vec3 eye=mix(blue,vec3(.012,.029,.115),smoothstep(.81,.969,r));
       eye=mix(eye,vec3(.0024,.0047,.018),1.-smoothstep(.621,.661,length(p-vec2(.012,.014))));
       vec3 white=mix(vec3(1.025,1.,1.065),vec3(.73,.69,.93),.46*abs(x*x));
       eye=mix(eye,white,smoothstep(.971,1.012,r));
       vec2 c=vec2(first?1.:-1.,1.)*p;
       float gleam=1.-smoothstep(.15,.181,length(c-vec2(.327,.34)));
       gleam+=1.-smoothstep(.051,.079,length(c-vec2(-.34,-.467)));
       float sky=(1.-smoothstep(.65,.98,r))*smoothstep(.16,.64,p.y)*.65;
       eye=eye*(.51+.49*smoothstep(0.,.32,-h))+sky*vec3(.069,.139,.214);
       float caustic=smoothstep(.28,.88,-p.y)*(1.-smoothstep(.77,.865,r));
       eye+=vec3(.058,.125,.129)*caustic;
       eye=mix(eye,vec3(1.25,1.31,1.36),gleam);

       vec3 skin=mix(vec3(1.,.821,.864),uLid,smoothstep(.1,1.04,y));
       float socket=(y-high-.2)*(y-high-.2);
       skin*=1.-.15*exp(-7.6*socket)*(1.-smoothstep(.74,.98,abs(x)));
       skin+=vec3(.026,.018,.037)*smoothstep(.68,1.18,y);
       skin*=1.-.145*exp(-18.*h*h);
       float run=1.-smoothstep(.46,1.08,x);
       float width=(.092-.027*x)*run*(1.-.31*phase);
       float lash=(1.-smoothstep(width-aa,width+aa,abs(h-width*.47)))*(1.-smoothstep(.906,1.,abs(x)));
       for(int i=0;i<3;i++){
         float n=float(i),tip=.51+.155*n;
         float u=(-x-tip)/(.24+.044*n);
         float root=(first?-.246:-.176)+.071*tip;
         root+=mix(sqrt(1.-tip*tip)*(.851-.203*tip-.161*tip*tip),-.146*(1.-tip*tip),phase);
         float rise=mix(.146-.031*n,-.066+.012*n,phase);
         float shaft=y-root-.044-u*(rise+.097*u);
         float strand=(1.-clamp(u,0.,1.))*.089;
         lash=max(lash,smoothstep(-.056,.012,u)*(1.-smoothstep(.8,1.02,u))*(1.-smoothstep(strand-.015,strand+.017,abs(shaft))));
       }
       float water=(1.-smoothstep(.0,.034+aa,abs(b)))*(1.-smoothstep(.37,1.,abs(x)));
       float cornerFade=1.-smoothstep(.8,1.01,abs(x));
       float shade=(1.-smoothstep(.032,.155,abs(b)))*cornerFade;
       skin=mix(skin,vec3(.384,.138,.234),.46*shade*(1.-phase));
       vec3 color=mix(skin,eye,aperture);
       color=mix(color,vec3(.093,.034,.1),.44*water);
       color=mix(color,vec3(.015,.006,.029),lash);
       diffuseColor.rgb=mix(dye,color,face);
       totalEmissiveRadiance+=face*aperture*(eye*.068+.24*gleam);
       normal=normalize(mix(normal,normalize(vLidNormal),face*(.986+.012*aperture)));
       roughnessFactor=mix(roughnessFactor,.83-.458*aperture,face);
     }
   }
 }
`;

// Lids move across the painted eye in the coat material. The Pegasus
// and mer-horse shaders also need the orbital normal with eyes open.
export function eyelids(material,id,shadeOpen=id==='maribel'){
 const [coat,left,right]=orbits[id],blink={value:0};
 material.customProgramCacheKey=()=>id==='maribel'?'vale-hostess-v4':shadeOpen?'vale-lids-open':'vale-lids-v1';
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
     ${shadeOpen?'':'if(uClose>.001)'}{
       // Round the shading over baked lash ridges, following the skin.
       vec3 l=(uLeft*vec4(vSculpt,1.)).xyz;
       vec3 r=(uRight*vec4(vSculpt,1.)).xyz;
       bool left=dot(l,l)<dot(r,r);
       vec3 p=left?l:r;
       float side=left?-1.:1.;
       vec3 n=vec3(side*(.69-.26*p.x),.12+.31*p.y,.72+.22*p.x);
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
     ${id==='maribel'?maribelEyes:blinkLids}
   `);
 };
 return blink;
}

const blinkLids=`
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
`;
