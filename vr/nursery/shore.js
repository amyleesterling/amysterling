import {standalone} from './quality.js?v=quest1';
import {cove} from './cove.js?v=browse1';
import {sandHeight} from './coastground.js?v=roar1';
import {impressions} from './tracks.js';
import * as T from 'three';
import {group,add} from '../cretaceous/field.js';

// A separate stretch of coast lets the same rigged family play at the tideline.
export function shoreline(root,rocks,wood){
 const g=group(root);g.visible=false;
 const clock={value:0},trail={value:new T.Vector4()},foam={value:0};
 let spray,detail,prints;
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
   const width=standalone?72:124;
   const sand=new T.PlaneGeometry(96,96,width,132).rotateX(-Math.PI/2);
   const p=sand.attributes.position,colors=[];
   for(let i=0;i<p.count;i++){
     // Concentrate the triangles in the breaker zone and along the
     // backshore. The dry, flat walking strip needs very few rings.
     const row=Math.floor(i/(width+1));
     const x=p.getX(i),z=row<14?-48+row*2.75:row<50?-9.5+(row-14)/6:
       row<60?-3.5+(row-50)*1.15:8+(row-60)*(40/72);
     p.setZ(i,z);sand.attributes.uv.setY(i,.5-z/96);
     p.setY(i,sandHeight(x,z));
     const wet=.98-.56*T.MathUtils.smoothstep(-z+.18*Math.sin(2*x),1.23,4.67);
     const scrub=T.MathUtils.smoothstep(z+Math.sin(x*.54)+Math.cos(x*.87),9.4,24.4);
     const line=.55+.45*Math.sin(x*.89+.37*Math.sin(z));
     colors.push(wet*(1-.52*scrub*line),wet*(.93-.39*scrub*line),wet*(.82-.57*scrub*line));
   }
   sand.computeVertexNormals();sand.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   const surface=new T.MeshStandardMaterial({color:0xc3a77d,normalScale:new T.Vector2(.58,.58),vertexColors:true});
   tile('Diffuse','map');tile('nor_gl','normalMap');
   prints=impressions();
   surface.onBeforeCompile=s=>{
     s.uniforms.prints={value:prints};
     s.vertexShader='varying vec2 sandPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sandPos=position.xz;');
     s.fragmentShader='varying vec2 sandPos; uniform sampler2D prints;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       float stride=floor(sandPos.y/1.18+.5);
       vec2 paw=sandPos-vec2(-1.3-.34*sandPos.y+.53*(mod(stride,2.)-.5),stride*1.18);
       vec2 texel=mat2(.94,.34,-.34,.94)*paw/.79;
       float mark=0.;
       if(sandPos.y>2.7&&max(abs(texel.x),abs(texel.y))<.5){
         mark=texture2D(prints,vec2(.5+texel.x,.25+.5*texel.y)).r-.502;
       }
       diffuseColor.rgb*=1.+mark*1.32;
     `);
   };
   add(g,sand,surface);
   const sea=new T.PlaneGeometry(190,96,standalone?72:104,standalone?72:128).rotateX(-Math.PI/2).translate(0,0,-50);
   const mat=new T.ShaderMaterial({
     uniforms:{clock,trail,foam},side:T.DoubleSide,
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
       uniform vec4 trail;uniform float foam;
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
        gl_FragColor=vec4(mix(water,vec3(.527,.76,.836),smoothstep(12.,86.,length(eye))),1.);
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
 return {group:g,prepare,dispose(){detail?.dispose();prints?.dispose()},tick(t,{pos,dir,wet,swim},viewZ){
   if(!ready)prepare();
   detail.tick(viewZ);clock.value=t;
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
