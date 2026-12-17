import {standalone} from './quality.js?v=zoo1';
import {cove} from './cove.js?v=ginkgo1';
import {tideSand} from './tide-sand.js?v=spit1';
import {sandprints} from './sandprints.js?v=spit1';
import * as T from 'three';
import {seaFlight} from './coast-flight.js?v=spit1';
import {stonePoint} from './point-trail.js?v=ginkgo1';
import {group,add} from '../cretaceous/field.js';

// A separate stretch of coast lets the same rigged family play at the tideline.
export function shoreline(root,rocks,wood,family){
 const g=group(root);g.visible=false;
 const glide=seaFlight(g);
 const clock={value:0},trail={value:new T.Vector4()},foam={value:0};
 let spray,detail,steps;
 const prints=sandprints(g,family,clock);
 let ready;
 function prepare(){
   if(ready)return ready;
   const pending=[];
   const loader=new T.TextureLoader();
   function tile(key,slot){
     pending.push(loader.loadAsync((standalone?'assets/mobile/coast_':'assets/coast_')+key+'.webp').then(tex=>{
       tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(24,24);tex.anisotropy=4;
       if(key==='Diffuse')tex.colorSpace=T.SRGBColorSpace;
       surface[slot]=tex;
       if(slot==='map')surface.color.set(0xffffff);
       surface.needsUpdate=true;
     }));
   }
   const surface=new T.MeshStandardMaterial({color:0xc3a77d,normalScale:new T.Vector2(.58,.58),vertexColors:true});
   tile('Diffuse','map');tile('nor_gl','normalMap');
   const bed=tideSand(surface,clock);
   prints.bed(bed);
   add(g,bed.geometry,surface).name='Amber Coast sand';
   steps=stonePoint(g);
   const sea=new T.PlaneGeometry(282,125,standalone?98:154,standalone?90:160).rotateX(-Math.PI/2).translate(0,0,-64.5);
   const mat=new T.ShaderMaterial({
     uniforms:{clock,trail,foam,shoals:{value:steps.shoals}},side:T.DoubleSide,
     vertexShader:`varying vec3 pt;varying vec3 eye;uniform float clock;
       void main(){
        pt=position;float x=pt.x,z=pt.z;
        float crease=.51*sin(.91*x+.15*clock)+.77*sin(.29*x+.32*z);
        pt.y=-.14+(.097*sin(z*2.19-clock*1.95+crease)+.035*sin(x*1.4+z*3.4-clock*2.1)
           +.041*cos(z*.86-x*.16-clock*1.15))*smoothstep(2.,5.9,-z);
        eye=(modelMatrix*vec4(pt,1.)).xyz-cameraPosition;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
       }`,
     fragmentShader:`varying vec3 pt;varying vec3 eye;uniform float clock;
       uniform vec4 trail;uniform float foam;uniform sampler2D shoals;
       float hash(vec2 p){return fract(sin(dot(p,vec2(71.63,199.11)))*4348.82);}
       float noise(vec2 p){
        vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
        return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
       }
       void main(){
        vec2 q=pt.xz;float t=clock;
        float n=noise(q*4.+vec2(t*.39,-t))+.46*noise(q*17.+t*.77)+.23*noise(q*42.);
        float crease=.51*sin(.91*q.x+.15*t)+.77*sin(.29*q.x+.32*q.y);
        float wave=sin(pt.z*2.19-t*1.95+crease+n*.37);
        float shore=1.-smoothstep(4.75,5.86,-pt.z+n*.45);
        float energy=noise(q*vec2(.29,.75)-vec2(.18,.51)*t);
        float froth=smoothstep(1.,1.31,wave+.34*n+.19*energy)*(1.-smoothstep(5.,14.,-pt.z));
        vec3 water=mix(vec3(.035,.334,.31),vec3(.018,.127,.171),smoothstep(4.,16.,-pt.z));
        float chop=sin(10.2*q.y+1.31*q.x-3.52*t+2.2*n)*.42+sin(.84*q.x-5.5*q.y+t*1.93+n)*.21;
        float glint=clamp(.32*wave+.3*n+chop*.5+.28*energy,0.,1.);
        float horizon=smoothstep(6.,42.,length(eye));
        water+=vec3(.21,.18,.138)*(.21+.28*wave+.33*glint+.45*horizon);
        water+=vec3(.94,.83,.58)*pow(glint,11.)*smoothstep(.62,1.16,n);
        water=mix(water,vec3(.92,.96,.86),clamp((froth+shore)*n,0.,1.));
        vec2 delta=q-trail.xy;
        float along=dot(delta,trail.zw),side=abs(dot(delta,vec2(trail.w,-trail.z)));
        float behind=2.15-along;
        float dist=length(vec2(side,along*.52));
        float bow=1.-smoothstep(.04,.41,abs(dist-1.2+.2*n));
        float fan=side-.9-.33*behind+.19*n;
        float crest=(1.-smoothstep(.03,.62,abs(fan)))*smoothstep(-.5,1.,behind)*(1.-smoothstep(1.,7.,behind));
        float ripple=sin(14.*fan+2.*t+n*4.)*.5+.5;
        water*=1.-foam*.43*(1.-smoothstep(.75,2.,dist));
        water=mix(water,vec3(.89,.98,.94),foam*clamp((bow+crest)*(.41+.72*ripple)*n,0.,1.));
        // The warm lane of broken light is tied to the coastal sun and
        // the viewing direction. It travels across the water as you walk.
        vec2 e=normalize(vec2(.802096*eye.x+.597195*eye.z,-.597195*eye.x+.802096*eye.z));
        float spec=max(0.,dot(e,normalize(vec2(-.394,-.897))));
        float d=length(eye);
        float breeze=noise(q*vec2(1.57,12.)+vec2(.53,.71)*t);
        float fine=sin(1.3*q.x+q.y*21.+3.25*t+3.9*breeze+.85*chop);
        float rough=.35*glint+.14*noise(q*vec2(1.,21.))+.16*breeze+.27*fine+.17;
        float reflectSky=smoothstep(4.,15.,-pt.z);
        vec3 depth=mix(vec3(.024,.174,.247),vec3(.142,.425,.48),rough);
        depth+=.107*fine*vec3(.31,.65,.72);
        water=mix(water,depth,reflectSky*.92);
        float blade=smoothstep(.678,.931,rough)*.956;
        float line=pow(spec,94.)*(.31+2.45*blade);
        water+=vec3(1.,.673,.328)*(line+.35*pow(spec,16.)*glint)*smoothstep(3.,12.,-pt.z);
        if(q.x>4.&&q.x<36.&&q.y>-29.){
          vec2 uv=vec2(q.x-4.,3.-q.y)/32.;
          float stone=texture2D(shoals,uv).r;
          float shade=texture2D(shoals,uv+vec2(-.012,.019)).r;
          float shelter=smoothstep(.08,.86,stone);
          water*=1.-.57*shelter;
          water=mix(water,vec3(.014,.083,.092),.53*smoothstep(.16,.93,shade));
          float contact=stone+.104*(n-.8)+.066*wave;
          float wash=smoothstep(.41,.76,contact)*smoothstep(.48,1.18,n+.13*fine+.18*wave);
          water=mix(water,vec3(.82,.939,.86),wash*.86);
        }
        vec3 far=mix(vec3(.185,.398,.508),vec3(.808,.621,.427),pow(spec,8.));
        water=mix(water,far,.73*smoothstep(44.,164.,d));
        gl_FragColor=vec4(water,1.);
        #include <colorspace_fragment>
       }`
   });
   add(g,sea,mat,false,false);
   spray=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xe5fff7,transparent:true,opacity:.72}),96);
   spray.frustumCulled=false;g.add(spray);
   detail=cove(g,rocks,wood);
   return ready=Promise.allSettled([...pending,detail.ready]);
 }
 const dot=new T.Object3D();
 return {group:g,prepare,clear:prints.clear,dispose(){detail?.dispose();prints.dispose();steps?.shoals.dispose()},tick(t,{pos,dir,wet,swim},viewZ,stone){
   if(!ready)prepare();
   detail.tick(viewZ);prints.tick(t);clock.value=t;glide(t);steps.tick(t,stone);
   trail.value.set(pos.x,pos.z,dir.x,dir.z);foam.value=wet;
   spray.visible=wet>0;
   if(!spray.visible)return;
   for(let i=0;i<spray.count;i++){
     const f=(t*(1.39+.43*Math.sin(i*72))+i*.618)%1;
     const lateral=(i%2?-1:1)*(.68+.62*f+.26*Math.sin(i*3.67));
     const along=swim*1.42+.69*Math.cos(i*63.1)-f;
     const y=-.14+wet*f*(1-f)*(1.29+.84*Math.sin(i*45+t*3));
     dot.position.set(pos.x+dir.x*along+dir.z*lateral,y,pos.z+dir.z*along-dir.x*lateral);
     const r=.026*wet*(1-f);
     dot.scale.set(r,r*1.55,r);dot.updateMatrix();spray.setMatrixAt(i,dot.matrix);
   }
   spray.instanceMatrix.needsUpdate=true;
 }};
}
