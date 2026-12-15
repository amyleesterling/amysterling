import {browse} from './browsing.js?v=browse1';
import {lagoon} from './wetland.js?v=splash1';
import {wade} from './lagoon.js?v=browse1';
import {greeting,sparring} from './domes.js?v=browse1';
import {hiding,hideaway} from './peek.js?v=browse1';
import {trail,approach} from './trails.js?v=browse1';
import {footwork} from './footwork.js?v=roar1';
import {brace,timber} from './timber.js?v=scale1';
import {streamGame} from './stream.js?v=roar1';
import * as T from 'three';
import {group,shadow} from '../cretaceous/field.js';
const {sin,cos,PI}=Math;
const tau=2*PI;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));

// Bind a fresh skeleton per animal, sharing all geometry, animation data and textures.
function copy(source){
 const scene=source.clone(true);
 scene.traverse(m=>{
   if(!m.isSkinnedMesh)return;
   const skeleton=m.skeleton.clone();
   skeleton.bones=skeleton.bones.map(b=>scene.getObjectByName(b.name));
   m.bind(skeleton,m.bindMatrix);
   m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
   m.material.roughness=.94;
   if(m.material.map)m.material.map.anisotropy=4;
 });
 return scene;
}
function mesh(root,geometry,material,x,y,z){
 const m=new T.Mesh(geometry,material);root.add(m);m.position.set(x,y,z);return m;
}
function shallows(root,width,depth,z,level){
 const water=mesh(root,new T.CircleGeometry(1,72),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{time:{value:0}},
   vertexShader:`varying vec2 p;
   void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 p;uniform float time;
   void main(){
    float r=length(p)+.024*sin(p.x*21.+p.y*7.)+.012*cos(p.y*32.-p.x*22.);
    float t=time*.8;
    float w=sin(p.x*37.+t+sin(p.y*26.))*cos(54.*p.y+t)+.68*sin(p.y*96.-t+sin(p.x*18.+t)*3.);
    vec3 c=mix(vec3(.035,.14,.13),vec3(.36,.61,.56),.5+.23*w);
    c+=smoothstep(1.18,1.6,w)*vec3(.7,.61,.41);
    gl_FragColor=vec4(c,.78*(1.-smoothstep(.76,1.,r)));
    #include <colorspace_fragment>
   }`
 }),0,level,z);
 water.rotation.x=-PI/2;water.scale.set(width,depth,1);
 return t=>water.material.uniforms.time.value=t;
}
function ripples(actor,h,level){
 const drop=new T.SphereGeometry(.013,5,4),glint=new T.MeshBasicMaterial({color:0xe3fff8});
 const drops=Array.from({length:10},()=>mesh(actor,drop,glint,0,0,0));
 const ring=mesh(actor,new T.RingGeometry(.94,1,32),new T.MeshBasicMaterial({color:0xd7f5eb,transparent:true,depthWrite:false}),0,level+.008,0);
 ring.rotation.x=-PI/2;ring.renderOrder=3;
 return (phase,weight)=>{
   const u=(phase*2)%1;
   ring.position.x=(phase%1<.5?-1:1)*h*.14;
   ring.scale.setScalar(.04+.39*u);
   ring.material.opacity=.57*(1-u)*weight;
   drops.forEach((m,j)=>{
     const dt=u*.52,vy=1.12+.52*sin(j*4.6);
     m.position.set(ring.position.x+dt*cos(j*2.4),level+vy*dt-4.905*dt*dt,dt*sin(j*2.4));
     m.visible=weight>.14&&m.position.y>level;
   });
 };
}
function clutch(root,x,z){
 const bed=group(root,x,0,z);
 const mat=new T.MeshStandardMaterial({color:0x674226,roughness:1});
 const twig=new T.CylinderGeometry(.012,.008,.25,5);
 const twigs=new T.InstancedMesh(twig,mat,65),stick=new T.Object3D();bed.add(twigs);
 for(let j=0;j<65;j++){
   const a=j*2.4,r=.42+.06*sin(j*17);
   stick.position.set(r*cos(a),.054+.046*sin(j*9),r*sin(a));
   stick.rotation.set(PI/2,-a,.34*cos(j),'YXZ');stick.updateMatrix();twigs.setMatrixAt(j,stick.matrix);
 }
 const shell=new T.MeshStandardMaterial({color:0xf2d99b,side:T.DoubleSide});
 const caps=[];
 for(let i=0;i<5;i++){
   const a=tau*i/5;
   for(const top of [false,true]){
     const g=new T.SphereGeometry(.098,16,8,0,tau,top?0:PI/2,PI/2);
     const p=g.attributes.position;
     for(let k=0;k<p.count;k++)if(Math.abs(p.getY(k))<.001)p.setY(k,k%17%2?.018:-.012);
     const m=mesh(bed,g,shell,.255*cos(a),.126,.255*sin(a));m.scale.y=1.34;
     if(top)caps.push(m);
   }
 }
 return t=>caps.forEach((m,i)=>{
   const f=i===0?ease(t/.54):.14*ease((t-i*.8)/.54);
   if(i===0)m.position.x=.255+.164*f;
   m.position.y=.126+f*(i?.066:-.025);m.rotation.z=f*(i? .65:-1.82)+.036*sin(t*31+i)*(1-f);
 });
}
export async function crossing(root,load,spec){
 const {key,adult:[height],young:[baby,bx,bz]}=spec;
 const models=await Promise.all([key,key+'kid'].map(k=>load('assets/rigs/'+k)));
 const ticks=[],mixers=[];
 if(key==='psitta')await hideaway(root,load);
 const effect=key==='anky'?await timber(root,load):key==='pachy'?greeting(root):null;
 const wet=['stego','deino','spino','para'].includes(key);
 const level=key==='stego'?.075:key==='spino'?.245:.13;
 if(wet&&key!=='spino')ticks.push(shallows(root,spec.distance*.76,key==='stego'?1.62:4.85,key==='stego'?bz:.28,level));
 let child=0;
 const fly=key==='micro',chase=key==='pachy';
 function animal(k,h,x,z,yaw,delay=0,steps=3,path=null,player=null){
   const {scene,animations}=models[k],model=copy(scene),actor=group(root,x,.003,z);
   actor.userData.young=!!k;

   actor.add(model);model.scale.setScalar(h);
   const game=key==='brachio'?browse(actor,h,k):
     chase?sparring(actor,child++,h):player===null?null:streamGame(player,bz,h,model);
   const stride=(['anky','stego','brachio'].includes(key)?.34:.5)*h;
   const route=key==='spino'&&!k?wade(h):key==='psitta'?hiding(child++,h):game?game.position:k&&!path?trail(spec,child++,stride):null;
   const walk=route??(steps?approach(x,z,yaw,steps,stride,delay,k?.91:1.72):null);
   const plant=walk?footwork(model):null;
   const mixer=new T.AnimationMixer(model),clip=animations[0];
   mixer.clipAction(clip).play();mixers.push(mixer);
   const pins=[];
   model.traverse(b=>{if(!walk&&b.isBone&&/^(Fore|Hind)/.test(b.name))pins.push([b,b.quaternion.clone()])});
   const shade=shadow(actor,0,.009,0,h*.99,h*1.72,.58);
   const splash=wet&&key!=='spino'&&(k||key!=='stego')?ripples(actor,h,level):null;
   ticks.push(t=>{
     actor.position.set(x,.003,z);
     actor.rotation.y=yaw;
     const gait=walk?.(actor,t);
     const clipTime=path?path(actor,t,stride):(t-delay)*(k?.224:.149);
     if(fly){shade.position.y=.009-actor.position.y;shade.material.opacity=.16}
     game?.restore?.();
     // The Blender clip supplies head, arms and tail, with a continuous
     // clock so they don't snap when switching from walking to watching.
     mixer.setTime(clip.tracks[0].times[0]+(clipTime%1+1)%1*clip.duration);
     if(gait)plant(actor,gait,key==='anky'&&!k?brace(t):game?.drop?.()??0);
     else if(!fly)for(const [b,bind] of pins)b.quaternion.copy(bind);
     game?.pose?.(t);
     if(splash&&gait)splash(gait.phase,gait.motion);
   });
 }
 if(fly){
   for(let j=0;j<2;j++)animal(j,j?baby:height,0,0,0,0,0,(actor,t)=>{
     const dive=(1-Math.cos(.84*t-.68*j))*.5;
     const a=.64*t+2.5*j-.86+.24*sin(t-.7*j);
     actor.position.set(2.72*sin(a),2.14+.68*j+.27*cos(a*2)-1.24*dive,1.48*cos(a));
     actor.rotation.set(.12*sin(a*2),Math.atan2(2.72*cos(a),-1.48*sin(a)),.48*sin(a)+.21*sin(t*1.9),'YXZ');
     return t*.68+.28*j;
   });
 }else if(chase){
   animal(0,height,0,0,0,0,0);
   animal(1,baby,0,0,0,0,0);
   animal(0,height,0,0,0,0,0);
 }else{
   const line=['psitta','anky','para','spino'].includes(key);
   const big=key==='brachio';
   // Stand broadside up the bank. The taller mother's feet are clear
   // of the calf's lane and her neck reaches over the road-side ferns.
   if(big)animal(0,height,3.04,-1.69,-1.53,0,0);
   else if(key==='spino')animal(0,height,0,0,0);
   else animal(0,height,height*.17,key==='anky'?-.54:-height*.17,key==='anky'?-1.44:-1.16,0,key==='maia'||key==='theri'?0:1);
   if(key==='stego'){
     animal(1,baby,0,bz,0,0,0,null,0);
     animal(1,baby*.934,0,bz,0,0,0,null,1);
   }else if(key==='maia')animal(1,baby,0,bz+1.36,-.2,0,0);
   else animal(1,baby,bx,bz,big?-.41:line?-1.29:1.24,key==='theri'?.85:.22,key==='theri'?0:big?2:4);
   if(line||key==='sino'||key==='dilo'){
     const count=key==='psitta'?4:key==='para'?3:2;
     for(let j=1;j<count;j++)animal(1,baby*(1-.066*j),bx+(line?1:-1)*j*baby*2.04,bz-.19*j,line?-1.22:1.25,.22+j*.51,4);
   }
   if(key==='para')animal(0,height*.79,-3.58,-2.5,-1.14,.74,2);
   if(key==='maia'){
     for(let j=0;j<4;j++){
       const x=(j-1.5)*1.75,z=bz+.63*(j%2);
       const hatch=clutch(root,x,z);
       const birth=1.1+j*2.1;
       animal(1,baby*.68,x+.255,z,0,0,0,(actor,t)=>{
         const emerge=ease((t-birth-.33)/1.22);
         actor.visible=emerge>0;
         actor.position.y=.085+.032*emerge;
         actor.scale.setScalar(.01+.99*emerge);
         actor.rotation.y=.52*sin(t*1.42+j);
         return t*.22;
       });
       ticks.push(t=>hatch(t-birth));
       for(let n=0;n<6;n++){
         const a=tau*n/6;
         animal(1,baby*(.55+.09*sin(j*4+n)),x+.69*cos(a),z+.61*sin(a),-a-.48,.45*n+j,0);
       }
     }
   }
 }
 const pool=key==='spino'?lagoon(root,level):null;
 if(pool)ticks.push(pool.step);
 let start;
 const reset=t=>{start=t};
 return {root,effect:pool?.sound??effect,reflect:pool?.reflect,arrive:reset,settle:reset,tick(t){for(const f of ticks)f(start==null?0:t-start)},
   dispose(){
     pool?.dispose();
     mixers.forEach(m=>m.stopAllAction());
     const resources=new Set();
     for(const {scene} of models)scene.traverse(m=>{
       if(m.material)for(const v of Object.values(m.material))if(v?.isTexture)resources.add(v);
     });
     root.traverse(m=>{
       if(m.userData.darner)return;
       if(m.skeleton)resources.add(m.skeleton);
       if(m.isInstancedMesh)resources.add(m);
       if(m.material)resources.add(m.material);
       if(m.geometry&&!m.material?.map?.isCanvasTexture)resources.add(m.geometry);
     });
     resources.forEach(x=>x.dispose());
   }};
}
