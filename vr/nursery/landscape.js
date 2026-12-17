// Local scenery for the meadow and botanical path. The camera and the
// horizon share an origin. The hills, forest and flowers have real depth.
import * as T from 'three';
import {V,C,TAU,add,batch,group,texture,smooth,mix} from '../cretaceous/field.js';
import {crown} from '../cretaceous/botany.js?v=forest1';
import {boughs} from './woodland.js?v=ginkgo1';
import {standalone} from './quality.js?v=zoo1';
import {seed,sward} from './sward.js?v=ginkgo1';
export {seed};

const {sin,cos,min,max,pow,abs,sqrt}=Math;
export const economical=standalone||matchMedia('(pointer:coarse)').matches;
const decoding=new WeakMap();
export async function ready(scene){
 const pending=new Set();
 scene.traverse(m=>{
   for(const material of [m.material].flat()){
     if(!material)continue;
     for(const t of Object.values(material))if(decoding.has(t))pending.add(decoding.get(t));
     if(material.uniforms)for(const u of Object.values(material.uniforms))if(decoding.has(u.value))pending.add(decoding.get(u.value));
   }
 });
 await Promise.all(pending);
}
export function tile(path,color=true){
 let t;
 const done=new Promise(resolve=>{t=new T.TextureLoader().load(path,resolve,undefined,()=>resolve())});
 decoding.set(t,done);
 t.wrapS=t.wrapT=T.RepeatWrapping;
 t.anisotropy=economical?2:4;
 if(color)t.colorSpace=T.SRGBColorSpace;
 return t;
}
export function daylight(scene,garden=false,wide=false){
 scene.fog=new T.FogExp2(garden?0xc4dbc1:wide?0xffe4c5:0xffe8ce,garden?.036:wide?.00147:.0091);
 const sun=new T.DirectionalLight(garden?0xffeda3:wide?0xffe0ad:0xffdfaa,garden?3.47:wide?3.91:2.82);
 sun.shadow.mapSize.setScalar(2048);
 sun.shadow.normalBias=.027;sun.shadow.bias=-.00032;
 const range=garden?14:wide?47:29;
 Object.assign(sun.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:.25,far:125});
 sun.shadow.camera.updateProjectionMatrix();
 scene.add(sun,sun.target,new T.HemisphereLight(garden?0xf1ffff:wide?0xc5e1ff:0xe3fbff,garden?0xcaa488:wide?0xe9ae7f:0xe59a73,garden?1.83:wide?1.18:1.66));
 const rim=new T.DirectionalLight(0xffce8f,garden?1.43:1.28);
 rim.position.set(-5,2.6,-9);scene.add(rim);
 if(wide){
   rim.color.setHex(0xf4f6f4);rim.intensity=.58;
   rim.position.set(-.79,.62,1.47);
 }
 const mat=new T.ShaderMaterial({
   uniforms:{enclosed:{value:garden?1:0},vista:{value:tile(garden?'../cretaceous/assets/sunrise.png':'assets/dawn.webp')}},
   side:T.BackSide,depthWrite:false,defines:wide?{OPEN_MEADOW:1}:{},
   vertexShader:`varying vec3 ray;void main(){
     ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:`varying vec3 ray;uniform sampler2D vista;uniform float enclosed;
   void main(){
     vec3 d=normalize(ray);
     vec3 top=mix(vec3(.46,.58,.81),vec3(.11,.29,.52),max(0.,d.y));
     vec3 sky=top;
     // Above the photographic band the gradient already has full weight.
     // Avoid undefined polar texture derivatives when looking straight up.
     if(d.y<.55){
       // The painting has daylight on its left edge and blue on the right.
       // Give the rear half its own projection and crossfade at the shoulders.
       // Both atan seams lie completely outside their visible sectors.
       float latitude=asin(clamp(d.y,-1.,1.));
       float v=clamp(.487+latitude*.635,.487,.99);
       float side=smoothstep(-.67,-.356,d.z);
       vec3 photo=vec3(0.);
       if(side<1.){
          float u=.516+.391*atan(d.x,-d.z);
          photo=texture2D(vista,vec2(clamp(u,.018,.982),v)).rgb;
       }
       if(side>0.){
          float rear=abs(d.x)+abs(d.z)<.0001?0.:atan(d.x,d.z);
          float backU=.675+.128*rear;
          float backV=clamp(.512+latitude*.413+.034*d.x,.484,.985);
          photo=mix(photo,texture2D(vista,vec2(clamp(backU,.08,.978),backV)).rgb,side);
       }
       sky=mix(photo,top,smoothstep(.38,.55,d.y));
       sky=mix(vec3(1.,.84,.61),sky,smoothstep(-.035,.14,d.y));
       sky=mix(sky,vec3(.96,.51,.31),.34*pow(max(0.,1.-smoothstep(.06,.44,d.y)),1.6));
     }
     float sun=clamp(dot(d,normalize(vec3(-.53,.32,-1.))),0.,1.);
     sky+=vec3(1.,.53,.13)*(.56*pow(sun,82.)+.89*pow(sun,1150.)+3.5*pow(sun,7450.));
     #ifdef OPEN_MEADOW
       float exposure=dot(sky,vec3(.213,.715,.072));
       sky=mix(sky,vec3(exposure),.31);
       sky*=mix(vec3(1.,1.,.985),vec3(.54,.65,.74),smoothstep(.15,.75,d.y));
       sky+=vec3(1.,.827,.58)*pow(sun,11.)*.19;
     #endif
     sky=mix(sky,vec3(.57,.74,.56),enclosed*(1.-smoothstep(.09,.31,d.y)));
     gl_FragColor=vec4(sky,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 });
 const sky=add(scene,new T.SphereGeometry(244,48,24),mat,false,false);sky.renderOrder=-20;
 return (eye,xr,renderer)=>{
   sun.castShadow=renderer.shadowMap.enabled=!xr&&!economical&&(!wide||eye.y<62);
   sky.position.copy(eye);
   const z=garden?eye.z-4:wide?eye.z:-17;
   const y=wide?max(0,min(13,eye.y-3)):0;
   if(wide)sun.position.set(eye.x-30.21,y+26.79,z-57);
   else sun.position.set(eye.x-26,y+42,z+16);
   sun.target.position.set(eye.x,y,z);
 };
}

export function terrain(scene,cx,cz,width,length,step,floor,paint,scale,soil='assets/brown_mud_leaves_01_diff.webp',grid=null){
 const n=Math.ceil(width/step),m=Math.ceil(length/step);
 const geo=new T.PlaneGeometry(width,length,n,m);geo.rotateX(-Math.PI/2);geo.translate(cx,0,cz);
 const {position,uv}=geo.attributes,colors=[];
 for(let i=0;i<position.count;i++){
   const x=grid?cx+grid.x(position.getX(i)-cx):position.getX(i);
   const z=grid?cz+grid.z(position.getZ(i)-cz,x):position.getZ(i);
   const h=floor(x,z);
   position.setXYZ(i,x,h,z);paint(x,z,h).toArray(colors,3*i);
   uv.setXY(i,(x+.17*sin(z*1.4))/scale,(z+.21*cos(x*.75))/scale);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const map=tile(soil);
 const material=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.96});
 if(!economical){material.bumpMap=map;material.bumpScale=.047}
 return add(scene,geo,material);
}

export function evergreen(scene,positions){
 const bark=tile('../cretaceous/assets/bark_brown_02.jpg');
 bark.repeat.set(1,4);
 const trunk=new T.CylinderGeometry(.142,1,1,8,1).translate(0,.5,0);
 const wood=new T.MeshStandardMaterial({map:bark,roughness:1});
 const needles=new T.MeshLambertMaterial({map:tile('assets/needles.webp'),alphaTest:.32,side:T.DoubleSide});
 const piles=positions.map(([x,y,z,h,a])=>[x,y-.17,z,[h*.023,h,h*.023],a]);
 const tiers=positions.map(([x,y,z,h,a,color])=>[x,y,z,[h*.221,h,h*.221],a,color]);
 batch(scene,trunk,wood,piles,true);
 batch(scene,boughs(),needles,tiers,true);
}

export function fernBank(scene,time,level,patches,bushes=[],palms=[],openings=''){
 const sprouts=[],leaves=[],tall=[];
 const place=(array,target)=>{for(const [x,z,s,yaw,color,y=level(x,z)] of array)target.push([x,y-.015,z,s,yaw,color])};
 place(patches,sprouts);place(bushes,leaves);place(palms,tall);
 if(sprouts.length)sward(time,openings)(scene,sprouts);
 const green=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide});
 if(leaves.length)batch(scene,crown(false,true),green,leaves,true);
 if(tall.length)batch(scene,crown(true,true),green,tall,true);
}

// Flowering dicots with open corollas. Several flowers and stems share a
// single tuft. Far plants are crossed sprays, with solid petals near the eye.
function sprays(random){
 const stamp=texture(512,512,c=>{
   for(let j=0;j<11;j++){
     const x=38+random()*436,y=45+random()*296;
     c.strokeStyle='#778745';c.lineWidth=3.4;
     c.beginPath();c.moveTo(177+random()*158,512);c.quadraticCurveTo(x+.16*(256-x),y+135,x,y);c.stroke();
     c.save();c.translate(x,y);c.rotate(random()*TAU);
     c.scale(1.04+random()*.66,.65+random()*.68);
     for(let k=0;k<7;k++){
       c.rotate(TAU/7);
       c.fillStyle=k%2?'#fffaee':'#fffffe';
       c.beginPath();c.ellipse(12.7,0,18,8,0,0,TAU);c.fill();
     }
     c.fillStyle='#d27826';c.beginPath();c.arc(0,0,9,0,TAU);c.fill();
     c.restore();
   }
 });
 const p=[],t=[];
 for(const a of [0,1.571]){
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
     p.push((u-.5)*cos(a)+.098*v,v,(u-.5)*sin(a));t.push(u,v);
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(t,2));
 return [geo,new T.MeshBasicMaterial({map:stamp,side:T.DoubleSide,alphaTest:.32})];
}
export function wildflowers(time,openings=''){
 const [geo,base]=sprays(seed(3662));
 const mat=openings?new T.MeshLambertMaterial({map:base.map,alphaTest:.38,side:T.DoubleSide}):base;
 if(openings){
   const normals=[];
   for(let j=0;j<geo.attributes.position.count;j++)normals.push(.11,.98,-.16);
   geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
   mat.customProgramCacheKey=()=> 'meadow-flowers';
 }
 mat.onBeforeCompile=s=>{
   s.uniforms.breeze=time;
   s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     transformed.x+=.102*position.y*position.y*sin(instanceMatrix[3].x*.77+position.z+1.22*breeze);`);
   if(openings){
     s.vertexShader=openings+'varying float spot;\n'+s.vertexShader.replace('#include <project_vertex>',`
       spot=canopy(instanceMatrix[3].xyz+vec3(0.,.31*uv.y,0.));
       #include <project_vertex>`);
     s.fragmentShader='varying float spot;\n'+s.fragmentShader
       .replace('#include <normal_fragment_begin>',`
         #include <normal_fragment_begin>
         normal*=faceDirection;`)
       .replace('#include <opaque_fragment>',`
         float crest=smoothstep(.08,.93,vMapUv.y);
         outgoingLight=(outgoingLight+diffuseColor.rgb*(.12+.15*crest))*(.46+.59*crest);
         outgoingLight*=mix(vec3(.28,.39,.51),vec3(.93,.97,.99),spot);
         #include <opaque_fragment>`);
   }
 };
 return (scene,poses)=>{if(poses.length)batch(scene,geo,mat,poses)};
}
export function bloom(scene,time,level,positions,openings=''){
 if(positions.length)wildflowers(time,openings)(scene,positions.map(([x,z,s,yaw,col])=>[x,level(x,z)-.012,z,s,yaw,col]));
}

// A panoramic margin of slender, umbrella-crowned conifers. Distant
// trees are grouped into a single alpha-tested draw.
export function treeLine(scene,poses){
 const random=seed(8491);
 const map=texture(512,1024,c=>{
   const wood=(x,y,X,Y,d,col)=>{
     c.lineWidth=d;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
   };
   const cx=258;
   wood(cx,1024,cx-5,122,15,'#573c28');
   for(let j=0;j<38;j++){
     const y=158+random()**2*340,rad=(.51+.47*random())*(random()<.5?-1:1)*239*(1-(y-158)*.001);
     const x=cx+rad;
     wood(cx,y+6,x,y-63,5,'#484327');
     for(let i=0;i<34;i++){
       c.fillStyle=['#2a4725','#455e2e','#62752e','#757637'][i%4];
       c.beginPath();
       c.ellipse(x+(random()-.5)*71,y-64-(i/33)*27+random()*18,13+random()*16,7+random()*11,-.4+random()*.8,0,TAU);
       c.fill();
     }
   }
 });
 const geo=new T.PlaneGeometry(.52,1).translate(0,.5,0);
 const mat=new T.MeshBasicMaterial({map,alphaTest:.36,side:T.DoubleSide});
 batch(scene,geo,mat,poses);
}

// Clean up an independent visitor scene before restoring the Jeep. Never
// traverse the visitor's rig, the browser's shadow textures or the road.
export function disposeScene(scene){
 const unique=new Set();
 scene.traverse(m=>{
   for(const item of [m.geometry,m.skeleton,m.isInstancedMesh?m:null,m.shadow])if(item)unique.add(item);
   for(const material of [m.material].flat()){
     if(!material)continue;
     unique.add(material);
     for(const obj of Object.values(material))if(obj?.isTexture)unique.add(obj);
     if(material.uniforms)for(const u of Object.values(material.uniforms))if(u.value?.isTexture)unique.add(u.value);
   }
 });
 for(const item of unique)item.dispose?.();
 scene.clear();
}
