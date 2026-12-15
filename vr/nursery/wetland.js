import * as T from 'three';
import {standalone} from './quality.js?v=quest1';

// The river and the lagoon live in the same valley. Share the GPU maps
// instead of uploading fresh panorama and gravel textures at each arrival.
let maps;
export function riverMaps(){
 if(!maps){
   const loader=new T.TextureLoader();
   const pebbles=loader.load('assets/river_small_rocks.webp');
   pebbles.wrapS=pebbles.wrapT=T.RepeatWrapping;
   pebbles.anisotropy=standalone?2:4;
   const panorama=loader.load('../cretaceous/assets/sunrise.png');
   panorama.colorSpace=pebbles.colorSpace=T.SRGBColorSpace;
   maps={pebbles,panorama};
 }
 return maps;
}

// Reflect just the three animals. Borrow their animated skeletons and
// geometry. No second forest, lights or shadow maps. Standalone headsets
// and phones use only the shared sky reflection and surface waves.
function silhouettes(root,animals,surface,uniforms){
 if(standalone||matchMedia('(pointer:coarse)').matches)return null;
 const scene=new T.Scene(),mirror=new T.PerspectiveCamera();
 const film=new T.WebGLRenderTarget(384,216);
 const color=new T.Color(),direction=new T.Vector3(),level=new T.Vector3();
 const images=animals.map(a=>{
   const source=a.getObjectByProperty('isSkinnedMesh',true);
   const material=new T.MeshBasicMaterial({map:source.material.map,color:0xe2bd90});
   const copy=new T.SkinnedMesh(source.geometry,material);
   copy.frustumCulled=false;
   copy.bind(source.skeleton,source.bindMatrix);
   scene.add(copy);
   return copy;
 });
 uniforms.image.value=film.texture;
 return {
   draw(renderer,camera,visible){
     uniforms.reflecting.value=false;
     if(!visible||renderer.xr.isPresenting)return;
     camera.getWorldPosition(mirror.position);
     const y=surface.getWorldPosition(level).y;
     if(mirror.position.y<y+.02)return;
     mirror.position.y=2*y-mirror.position.y;
     camera.getWorldDirection(direction);direction.y*=-1;
     mirror.lookAt(direction.add(mirror.position));
     mirror.projectionMatrix.copy(camera.projectionMatrix);
     root.updateMatrixWorld(true);
     const target=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
     const shadows=renderer.shadowMap.autoUpdate;
     renderer.getClearColor(color);
     try{
       renderer.shadowMap.autoUpdate=false;
       renderer.setRenderTarget(film);renderer.setClearColor(0,0);
       renderer.render(scene,mirror);
       uniforms.reflecting.value=true;
     }finally{
       renderer.setRenderTarget(target);renderer.setClearColor(color,alpha);
       renderer.shadowMap.autoUpdate=shadows;
     }
   },
   dispose(){
     film.dispose();
     for(const m of images)m.material.dispose();
   }
 };
}

const vertexShader=`
 varying vec3 point;
 varying vec2 pool;
 varying vec4 clip;
 void main(){
   pool=position.xy;
   point=(modelMatrix*vec4(position,1.)).xyz;
   clip=projectionMatrix*viewMatrix*vec4(point,1.);
   gl_Position=clip;
 }`;
const fragmentShader=`
 varying vec3 point;
 varying vec2 pool;
 varying vec4 clip;
 uniform float time;
 uniform sampler2D panorama,pebbles,image;
 uniform bool reflecting;
 uniform vec4 wakes[6];
 void main(){
   vec2 p=point.xz;
   vec3 ray=normalize(point-cameraPosition);
   float t=time*.59;
   // Intersecting wind ripples break up the edges of each reflection.
   vec2 n=texture2D(pebbles,p*.052+vec2(.016*t,-.01*t)).rg-.105;
   vec2 r=texture2D(pebbles,p.yx*.119+vec2(-.024*t,.026*t)).gr-.105;
   vec2 rough=clamp(n*.55+r*.45,-.2,.22);
   vec2 drift=texture2D(pebbles,p.yx*.014+vec2(-.003*t,.006*t)).gr-.105;
   vec2 longWave=sin(p.xy*vec2(3.3,4.5)+t*vec2(-.75,1.33));
   vec2 phase=vec2(dot(p,vec2(8.7,16.4))+2.1*t+n.y*6.,
     dot(p,vec2(-4.3,27.8))-2.6*t+r.x*5.)+2.8*longWave+13.*drift;
   // Suppress unresolved wave crests in the distance and at grazing angles.
   vec2 wind=sin(phase)*(1.-smoothstep(vec2(1.3),vec2(3.),fwidth(phase)));
   vec2 ripple=rough*.37+wind*vec2(.024,.033)+.013*longWave;
   ripple+=drift*.22;
   float foam=0.;
   // A front expands in world space from each print. It stays behind
   // when the foot lifts and cannot rotate along with the animal.
   for(int i=0;i<6;i++){
     vec4 wave=wakes[i];
     if(wave.z>1.75)continue;
     vec2 delta=p-wave.xy;
     float d=length(delta);
     float u=(d-wave.w-wave.z*(.97+.54*wave.w)+rough.x*.29);
     float strength=(1.-smoothstep(.1,1.75,wave.z))*(.51+.75*wave.w);
     float envelope=(1.-smoothstep(.0,.235,abs(u)))*strength;
     float crest=sin(46.*u);
     ripple+=delta/max(.05,d)*crest*envelope*.14;
     foam+=envelope*smoothstep(.27,.93,crest);
   }
   vec3 normal=normalize(vec3(ripple.x,1.,ripple.y));
   vec3 reflected=reflect(ray,normal);
   float angle=atan(reflected.x,-reflected.z);
   vec2 lookup=vec2(1.-abs(mod(.5+angle*.318309886,2.)-1.),clamp(.278+reflected.y*.72,.01,.88));
   vec3 sky=texture2D(panorama,lookup).rgb;
   float edge=length(pool)+.48*rough.x+.019*sin(pool.y*23.);
   float shoal=smoothstep(.50,1.03,edge);
   float incidence=clamp(dot(normal,-ray),0.,1.);
   float fresnel=.06+.84*pow(1.-incidence,4.);
   vec3 gravel=texture2D(pebbles,p*.38+.11*ripple).rgb;
   vec3 deep=mix(vec3(.027,.201,.196),gravel*vec3(.87,1.29,1.13),.09+.35*shoal);
   vec3 reflectedLight=mix(vec3(.21,.38,.42),sky,.55);
   if(reflecting){
     vec2 uv=.5+.5*(clip.xy/clip.w)*vec2(1.,-1.)+ripple*vec2(.22,.43);
     vec4 animal=texture2D(image,uv);
     float border=min(min(uv.x,uv.y),1.-max(uv.x,uv.y));
     reflectedLight=mix(reflectedLight,.65*animal.rgb,animal.a*smoothstep(.0,.045,border));
   }
   vec3 col=mix(deep,reflectedLight,.26+.66*fresnel);
   float sun=dot(reflected,normalize(vec3(.29,.18,-1.)));
   col+=vec3(1.,.66,.27)*.33*smoothstep(.994,1.,sun)*(.92+rough.y*3.);
   col+=vec3(.72,.73,.57)*foam*.53;
   col+=vec3(.84,.76,.45)*smoothstep(.058,.138,ripple.y)*.35;
   float opacity=(.75+.15*fresnel+.13*foam)*(1.-smoothstep(.81,1.,edge));
   gl_FragColor=vec4(col,clamp(opacity,.0,.97));
   #include <colorspace_fragment>
 }`;

export function lagoon(root,level){
 const animals=root.children.filter(c=>c.getObjectByName('Skull'));
 const {panorama,pebbles}=riverMaps();
 const wakes=[],pads=[],contacts=[],v=new T.Vector3();
 for(const actor of animals){
   const h=actor.children[0].scale.y*root.scale.y;
   for(const side of ['L','R']){
     const bone=actor.getObjectByName('Hind'+side+'Foot');
     const center=bone.getWorldPosition(v).y;
     const wave=new T.Vector4(0,0,5,h*.088);
     wakes.push(wave);
     const voice={pos:new T.Vector3(),sound:actor.userData.young?'patter':'wade',rate:1};
     pads.push({bone,h,center,wave,voice,peak:0});
   }
 }
 const uniforms={time:{value:0},wakes:{value:wakes},image:{value:null},reflecting:{value:false},
   pebbles:{value:pebbles},panorama:{value:panorama}};
 const surface=new T.Mesh(new T.CircleGeometry(1,72),new T.ShaderMaterial({
   uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false
 }));
 surface.name='Lagoon';surface.rotation.x=-Math.PI/2;surface.renderOrder=2;
 surface.position.set(0,level,.18);surface.scale.set(9.73,6.31,1);root.add(surface);
 const mirror=silhouettes(root,animals,surface,uniforms);
 let last=-1;
 return {
   reflect:mirror?.draw,
   sound(t,voices,atRiver){
     if(!atRiver)for(const contact of contacts)voices.push(contact);
   },
   step(t){
     const delta=t-last;
     contacts.length=0;
     uniforms.time.value=t;
     for(const pad of pads){
       const {bone,h,center,wave}=pad;
       if(delta<0||delta>.55){wave.z=5;pad.peak=0}
       else wave.z+=delta;
       bone.getWorldPosition(v);
       const rise=(v.y-center)/h;
       pad.peak=Math.max(pad.peak,rise);
       if(pad.peak>.007&&rise<.003){
         const size=.042+.046*T.MathUtils.smoothstep(pad.peak,.007,.044);
         wave.set(v.x,v.z,0,size*h);
         // A footfall and its wave share one trigger. Anchor the sound
         // at the surface, even when the ankle is below the water.
         const {voice}=pad;
         voice.pos.set(v.x,level*root.scale.y+root.position.y,v.z);
         voice.rate=1.09-size*1.35+.038*Math.sin(t*3.46);
         contacts.push(voice);
         pad.peak=0;
       }
     }
     last=t;
   },
   dispose(){mirror?.dispose()}
 };
}
