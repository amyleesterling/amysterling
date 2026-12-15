import {trail} from './trails.js?v=kin1';
import {streamGame} from './stream.js';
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
 const wet=['stego','deino','spino','para'].includes(key);
 const level=key==='stego'?.075:key==='spino'?.245:.13;
 if(wet)ticks.push(shallows(root,spec.distance*.76,key==='stego'?1.62:4.85,key==='stego'?bz:.28,level));
 let child=0;
 const fly=key==='micro',chase=key==='pachy';
 function animal(k,h,x,z,yaw,delay=0,steps=3,path=null,player=null){
   const {scene,animations}=models[k],model=copy(scene),actor=group(root,x,.003,z);
   actor.userData.young=!!k;
   const walk=k&&!path?trail(spec,child++):null;
   actor.add(model);model.scale.setScalar(h);
   const game=player===null?null:streamGame(player,bz,h,model);
   const mixer=new T.AnimationMixer(model),clip=animations[0];
   mixer.clipAction(clip).play();mixers.push(mixer);
   const pins=[];
   model.traverse(b=>{if(b.isBone&&/^(Fore|Hind)/.test(b.name))pins.push([b,b.quaternion.clone()])});
   const shade=shadow(actor,0,.009,0,h*.99,h*1.72,.58);
   const splash=wet&&(k||key!=='stego')?ripples(actor,h,level):null;
   const stride=(['anky','stego','brachio'].includes(key)?.28:.42)*h;
   const period=k?.91:1.72;
   ticks.push(t=>{
     const age=Math.max(0,t-delay);
     const duration=steps*period*1.45;
     const cycles=steps?steps*ease(age/duration):0;
     let motion=steps?ease(age/.28)*ease((duration-age)/.35):0;
     const offset=stride*(cycles-steps*.68);
     actor.position.set(x+sin(yaw)*offset,.003,z+cos(yaw)*offset);
     actor.rotation.y=yaw;
     let phase=cycles;
     if(walk)({phase,motion}=walk(actor,t,stride));
     if(game)({phase,motion}=game.position(actor,t));
     if(path){
       phase=path(actor,t,stride);motion=1;
       if(fly){shade.position.y=.009-actor.position.y;shade.material.opacity=.16}
     }
     const idle=(walk?t-delay:steps?(age>=duration?age-duration:Math.min(0,t-delay)):t-delay)*.219;
     game?.restore();
     mixer.setTime(clip.tracks[0].times[0]+(motion?phase:(idle%1+1)%1)*clip.duration);
     if(!fly){
       for(const [b,bind] of pins)b.quaternion.slerp(bind,1-motion);
     }
     game?.pose();
     splash?.(phase,motion);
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
   for(let j=0;j<2;j++)animal(j,j?baby:height,0,0,0,0,0,(actor,t,stride)=>{
     // A short feint, a catch-up sprint, then the leader pulls away.
     const run=.53*t+.54*sin(.77*t-j*.93);
     const a=run-1.77*j+.65;
     actor.position.set(1.79*sin(a),.003,1.28*cos(a));
     actor.rotation.y=Math.atan2(1.79*cos(a),-1.48*sin(a)+.21*sin(t*1.9));
     return (1.55*run+.128*(sin(2*a)-sin(1.3-3.54*j)))/stride;
   });
 }else{
   const line=['psitta','anky','para','spino'].includes(key);
   const big=key==='brachio';
   animal(0,big?height*.91:height,big?2.24:height*.17,big?-1.54:-height*.17,-1.16,0,big||key==='maia'||key==='theri'?0:1);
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
 let start;
 const reset=t=>{start=t};
 return {root,arrive:reset,settle:reset,tick(t){for(const f of ticks)f(start==null?0:t-start)},
   dispose(){
     mixers.forEach(m=>m.stopAllAction());
     const resources=new Set();
     for(const {scene} of models)scene.traverse(m=>{
       if(m.material)for(const v of Object.values(m.material))if(v?.isTexture)resources.add(v);
     });
     root.traverse(m=>{
       if(m.skeleton)resources.add(m.skeleton);
       if(m.isInstancedMesh)resources.add(m);
       if(m.material)resources.add(m.material);
       if(m.geometry&&!m.material?.map?.isCanvasTexture)resources.add(m.geometry);
     });
     resources.forEach(x=>x.dispose());
   }};
}
