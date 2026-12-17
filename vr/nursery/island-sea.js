import * as T from 'three';
import {airlight} from './meadow-airlight.js?v=ginkgo1';
import {add} from '../cretaceous/field.js';
import {islandHeight,bounds,sea} from './island.js?v=range1';

// A depth chart for the lagoon, tidal flats and outer reef. The rolling
// white lines break only where the seabed comes close to the surface.
export function tide(scene,time){
 const w=(bounds.east-bounds.west)/8,h=(bounds.south-bounds.north)/8;
 const data=new Uint8Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=bounds.west+4+i*8,z=bounds.north+4+j*8;
   const depth=sea-islandHeight(x,z);
   data[j*w+i]=T.MathUtils.clamp(depth*10+30,0,255);
 }
 const bed=new T.DataTexture(data,w,h,T.RedFormat);
 bed.magFilter=bed.minFilter=T.LinearFilter;bed.needsUpdate=true;
 const mat=new T.ShaderMaterial({
   uniforms:{seconds:time,shelf:{value:bed},haze:{value:scene.fog.density},
     chart:{value:new T.Vector4(bounds.west,bounds.north,w*8,h*8)}},
   vertexShader:`varying vec3 point;
   void main(){
     point=(modelMatrix*vec4(position,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
   }`,
   fragmentShader:airlight+`uniform sampler2D shelf;uniform vec4 chart;uniform float haze,seconds;
   varying vec3 point;
   float hash(vec2 q){
     vec3 p=fract(q.xyx*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);
     return fract((p.x+p.y)*p.z);
   }
   float noise(vec2 q){
     vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
   }
   void main(){
     vec2 p=point.xz;
     vec3 look=point-cameraPosition;
     float d=length(look),t=seconds;
     vec3 dir=normalize(look);
     float depth=texture2D(shelf,(p-chart.xy)/chart.zw).r*25.5-3.;
     float slow=noise(p*.037+vec2(.012,.061)*t);
     float ripple=noise(p*vec2(.14,.68)-vec2(.07,.41)*t+slow);
     float crest=noise(p*vec2(.9,3.8)+vec2(.37,-.55)*t+1.8*ripple);
     float weight=1.-smoothstep(70.,370.,d);
     float wave=(slow-.5)*.29+(ripple-.5)*.51+.54*(crest-.5)*weight;
     float sun=pow(max(dot(dir.xz,vec2(-.465,-.885)),0.),26.);
     vec3 oce=mix(vec3(.008,.203,.234),vec3(.008,.084,.149),smoothstep(2.,22.,depth+3.*slow));
     oce=mix(vec3(.12,.50,.433),oce,smoothstep(-1.,5.,depth+.9*wave));
     float fres=pow(max(0.,1.-abs(dir.y)+.17*wave),3.);
     oce=mix(oce,vec3(.43,.64,.73),clamp(fres*.68,0.,.89));
     oce+=vec3(.21,.39,.38)*wave*.36+vec3(.97,.61,.31)*sun*(.29+2.5*smoothstep(.21,.52,wave));
     float surf=sin(depth*2.89+t*1.74+1.23*slow);
     float foam=(1.-smoothstep(.13,3.57,depth))*(.19+.79*smoothstep(.41,1.23,surf+.67*wave));
     oce=mix(oce,vec3(.91,.968,.884),clamp(foam,0.,1.));
     // The lily pond and reed pool are sheltered from the beach break.
     // Resolve their banks analytically, below the scale of the chart.
     vec2 pond=p+vec2(2286.,1284.),lagoon=p-vec2(118.,-1076.);
     if(dot(pond,pond)<26.*26.||dot(lagoon,lagoon)<124.*124.){
       float bank=min(length(pond/vec2(15.,12.))+.069*sin(.71*p.x-.44*p.y),
         length((lagoon+vec2(0.,5.*sin(p.x*.076)))/vec2(81.,22.)));
       float littoral=smoothstep(.56,1.09,bank+.18*wave);
       vec3 fresh=mix(vec3(.014,.117,.121),vec3(.094,.241,.207),ripple);
       fresh=mix(fresh,vec3(.18,.265,.107),littoral*.66);
       fresh+=.054*vec3(.52,1.,1.2)*crest;
       fresh=mix(fresh,vec3(.51,.723,.726),clamp(fres+.12*wave,0.,.85));
       fresh+=vec3(1.,.86,.59)*smoothstep(.31,.49,wave)*(.048+.91*sun);
       oce=mix(fresh,oce,smoothstep(1.17,1.48,bank));
     }
     vec3 hazeTint=throughAir(oce,d,facingDawn(point-cameraPosition),point.y);
     gl_FragColor=vec4(mix(hazeTint,vec3(1.,.775,.558),smoothstep(1430.,3300.,d)),1.);
     #include <colorspace_fragment>
   }`
 });
 const mesh=add(scene,new T.PlaneGeometry(9700,9000),mat,false,false);
 mesh.rotation.x=-Math.PI/2;mesh.position.set(-1200,sea-.057,-864);
 mesh.name='Island sea';
}
