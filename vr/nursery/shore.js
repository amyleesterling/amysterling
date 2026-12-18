import {spectrum} from './currents.js?v=coast2';
import {standalone} from './quality.js?v=zoo1';
import {cove} from './cove.js?v=cove1';
import {tideSand} from './tide-sand.js?v=cove1';
import {sandprints} from './sandprints.js?v=cove1';
import * as T from 'three';
import {seaFlight} from './coast-flight.js?v=spit1';
import {stonePoint} from './point-trail.js?v=cove1';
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
     uniforms:{clock,trail,foam,shoals:{value:steps.shoals},wind:{value:spectrum()}},side:T.DoubleSide,
     vertexShader:`varying vec3 pt;varying vec3 eye;uniform float clock;
       void main(){
        pt=position;
        vec2 p=position.xz;
        float t=clock;
        float swell=.058*sin(dot(p,vec2(.24,1.32))-t*1.48+.48*sin(p.x*.39))+
                    .037*cos(dot(p,vec2(-.51,.77))-t*1.17)+
                    .021*sin(dot(p,vec2(1.56,.76))-t*1.94);
        pt.y=-.14+swell*smoothstep(2.5,5.8,-p.y);
        eye=(modelMatrix*vec4(pt,1.)).xyz-cameraPosition;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
       }`,
     fragmentShader:`varying vec3 pt;varying vec3 eye;uniform float clock;
       uniform vec4 trail;uniform float foam;uniform sampler2D shoals,wind;
       void main(){
        vec2 q=pt.xz;float t=clock,d=length(eye);
        // Rotate the sight line into coast space, so specular highlights
        // stay under the sky's sun as the viewer turns or changes eyes.
        vec3 ray=normalize(vec3(dot(eye.xz,vec2(.802096,.597195)),eye.y,dot(eye.xz,vec2(-.597195,.802096))));
        vec3 sun=normalize(vec3(-.394,.223,-.897));
        vec3 a=texture2D(wind,mat2(.069,.032,-.028,.112)*q+vec2(.012,-.042)*t).rgb-.5;
        vec3 b=texture2D(wind,mat2(.203,-.123,.164,.277)*q+vec2(-.035,.047)*t).rgb-.5;
        vec3 c=texture2D(wind,mat2(-.039,.018,.019,.032)*q+vec2(.008,-.013)*t).rgb-.5;
        float phase=dot(q,vec2(.24,1.32))-t*1.48+.48*sin(q.x*.39);
        float surge=cos(phase+1.4*c.b);
        float fade=1.-smoothstep(14.,75.,d);
        vec2 slope=.37*a.xy+.24*b.yx+.28*c.yx;
        slope+=vec2(-.019,-.071)*cos(phase)+vec2(-.02,.029)*sin(dot(q,vec2(-.51,.77))-t*1.17);
        vec3 normal=normalize(vec3(slope.x*(.57+.43*fade),1.,slope.y*(.56+.44*fade)));
        vec3 refl=reflect(ray,normal);
        float spec=max(0.,dot(refl,sun));
        float face=clamp(dot(-ray,normal),0.,1.);
        float fresnel=.047+.79*pow(1.-face,4.);
        float horizon=smoothstep(23.,147.,d);
        float spark=pow(spec,415.)+1.78*pow(spec,1990.);
        float nearSky=pow(max(0.,dot(ray.xz,normalize(sun.xz))),8.);
        vec3 skyLine=mix(vec3(.35,.596,.68),vec3(.935,.693,.414),nearSky);
        vec3 sky=mix(skyLine,vec3(.118,.329,.574),smoothstep(.015,.61,refl.y));
        sky+=vec3(.64,.337,.14)*pow(spec,18.);
        vec2 uv=vec2(q.x-4.,3.-q.y)/48.;
        float valid=step(.0,min(uv.x,uv.y))*step(max(uv.x,uv.y),1.);
        float stone=texture2D(shoals,uv).r*valid;
        float shade=texture2D(shoals,uv+vec2(-.008,.012)).r*valid;
        float green=smoothstep(.03,.93,max(stone,shade));
        float deep=smoothstep(4.8,17.,-q.y+3.3*c.z+.94*a.z);
        float clarity=clamp(.19+(.5-deep)*.94+green*.32+.22*a.b+.4*c.b,0.,1.);
        vec3 sea=mix(vec3(.012,.125,.185),vec3(.066,.468,.397),clarity);
        sea*=1.+.18*c.z+.15*a.z+.38*slope.y;
        vec3 water=mix(sea,sky,fresnel*.82);
        water=mix(water,mix(vec3(.094,.28,.405),skyLine,.37),horizon);
        water*=1.-.57*green;
        water+=vec3(1.,.788,.43)*(spark*.94+.16*pow(spec,40.))*(1.-.75*green);
        // Leave clear, dark pockets between the moving threads of foam.
        float flecks=clamp(.38+.83*a.b+.78*b.z+.49*c.b,.0,1.);
        float edge=stone+.123*a.b+.083*surge;
        float lace=smoothstep(.46,.76,edge)*(1.-smoothstep(.81,.994,edge));
        float froth=lace*smoothstep(.29,.8,flecks+.22*surge);
        float breaking=sin(phase+.69*c.z+.98*a.z)+.21*b.z;
        float beach=1.-smoothstep(4.4,7.2,-q.y+.44*c.z);
        froth+=beach*smoothstep(.6,1.08,breaking+flecks*.27)*(.27+.82*flecks);
        froth+=.69*smoothstep(-5.41,-4.7,q.y+.26*a.b+.29*breaking)*flecks;
        vec2 delta=q-trail.xy;
        float along=dot(delta,trail.zw),side=abs(dot(delta,vec2(trail.w,-trail.z)));
        float behind=2.15-along;
        float dist=length(vec2(side,along*.52));
        float bow=1.-smoothstep(.04,.41,abs(dist-1.2+.2*a.z));
        float fan=side-.9-.33*behind+.19*b.z;
        float crest=(1.-smoothstep(.03,.62,abs(fan)))*smoothstep(-.5,1.,behind)*(1.-smoothstep(1.,7.,behind));
        water*=1.-foam*.43*(1.-smoothstep(.75,2.,dist));
        froth+=foam*(bow+crest)*(.35+flecks*1.35);
        water=mix(water,vec3(.845,.955,.882),clamp(froth,.0,.91));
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
