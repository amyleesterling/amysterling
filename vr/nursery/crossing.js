import {feedingBend} from './bill.js?v=coast2';
import {displayWalk} from './fan.js?v=spit1';
import {pondId,groundIn,playAtPond} from './marsh.js?v=coast2';
import {pond} from './pond.js?v=coast2';
import {browse} from './browsing.js?v=stride1';
import {greeting,sparring} from './domes.js?v=stride1';
import {hiding,hideaway} from './peek.js?v=spit1';
import {trail,approach,ringtails} from './trails.js?v=spit1';
import {footwork} from './footwork.js?v=spit1';
import {rigRingtails,ringtailStride} from './ringtail-arms.js?v=stride1';
import {brace,timber} from './timber.js?v=scale1';
import {streamGame} from './stream.js?v=spit1';
import {glider} from './gliding.js?v=take1';
import {roost} from './roost.js?v=crest1';
import {duplicate} from './wildlife.js?v=coast2';
import * as T from 'three';
import {group,shadow} from '../cretaceous/field.js';
const {sin,cos,PI}=Math;
const tau=2*PI;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));

// Bind a fresh skeleton per animal, sharing all geometry, animation data and textures.
function copy(source){
 // Use the same clone path as the meadow. It reattaches each moving
 // jaw to the palate of this animal, including the adults at the pond.
 const {scene}=duplicate({scene:source});
 scene.traverse(m=>{
   if(!m.isSkinnedMesh)return;
   m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
   m.material.roughness=.94;
   if(m.material.map)m.material.map.anisotropy=4;
 });
 return scene;
}
function mesh(root,geometry,material,x,y,z){
 const m=new T.Mesh(geometry,material);root.add(m);m.position.set(x,y,z);return m;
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
 if(key==='sino')models.forEach(({scene},k)=>rigRingtails(scene,!!k));
 const ticks=[],mixers=[],flyers=[];
 if(key==='psitta')await hideaway(root,load);
 const effect=key==='anky'?await timber(root,load):key==='pachy'?greeting(root):null;
 const marsh=pondId(key),bed=marsh?groundIn(root):null;
 let herd=0;
 let child=0;
 const fly=key==='micro',chase=key==='pachy';
 function animal(k,h,x,z,yaw,delay=0,steps=3,path=null,player=null){
   const {scene,animations}=models[k],model=copy(scene),actor=group(root,x,.003,z);
   actor.userData.young=!!k;

   actor.add(model);model.scale.setScalar(h);
   const game=key==='para'?playAtPond(herd++,h):key==='brachio'?browse(actor,h,k):
     key==='theri'&&k?displayWalk(h):chase?sparring(actor,child++,h):player===null?null:streamGame(player,bz,h,model);
   const stride=(['anky','stego','brachio'].includes(key)?.34:.5)*h;
   const route=key==='psitta'?hiding(child++,h):key==='sino'&&k?ringtails(child++,h):game?game.position:k&&!path?trail(spec,child++,stride):null;
   const walk=route??(steps?approach(x,z,yaw,steps,stride,delay,k?.91:1.72):null);
   const plant=walk?footwork(model):null;
   if(key==='sino')model.swingArms=ringtailStride(model.getObjectByName('Pelvis'));
   const mixer=new T.AnimationMixer(model),clip=animations[0];
   mixer.clipAction(clip).play();mixers.push(mixer);
   const pins=[];
   model.traverse(b=>{if(!walk&&b.isBone&&/^(Fore|Hind)/.test(b.name))pins.push([b,b.quaternion.clone()])});
   const shade=shadow(actor,0,.009,0,h*.99,h*1.72,.58);
   if(marsh&&!k&&key!=='stego')shade.visible=false;
   ticks.push(t=>{
     actor.position.set(x,.003,z);
     actor.rotation.y=yaw;
     const gait=walk?.(actor,t);
     const clipTime=path?path(actor,t,stride):(t-delay)*(k?.224:.149);
     game?.restore?.();
     // The Blender clip supplies head, arms and tail, with a continuous
     // clock so they don't snap when switching from walking to watching.
     mixer.setTime(clip.tracks[0].times[0]+(clipTime%1+1)%1*clip.duration);
     if(bed){
       const y=bed(actor.position.x,actor.position.z);
       actor.position.y=y;
       if(gait)gait.ground=bed;
       shade.material.opacity=.52*(1-Math.min(1,(game?.hop?.()??0)*6));
     }
     if(gait)plant(actor,gait,key==='deino'?feedingBend(t,k):key==='anky'&&!k?brace(t):game?.drop?.()??0);
     else for(const [b,bind] of pins)b.quaternion.copy(bind);
     if(gait)model.swingArms?.(gait);
     game?.pose?.(t);
     if(game?.hop){actor.position.y+=game.hop();shade.position.y=.01-game.hop()}
   });
 }
 if(fly){
   const shade=await roost(root,load,models);
   for(let j=0;j<2;j++){
     const model=copy(models[j].scene),actor=group(root);
     model.scale.setScalar(j?baby:height);actor.add(model);
     actor.name=j?'Glider chick':'Glider adult';
     actor.userData.young=!!j;
     const bird=glider(root,model,actor,j,shade);
     flyers.push(bird);ticks.push(bird.tick);
   }
 }else if(chase){
   animal(0,height,0,0,0,0,0);
   animal(1,baby,0,0,0,0,0);
   animal(0,height,0,0,0,0,0);
 }else{
   const line=['psitta','anky','para'].includes(key);
   const big=key==='brachio';
   // Stand broadside up the bank. The taller mother's feet are clear
   // of the calf's lane and her neck reaches over the road-side ferns.
   if(big)animal(0,height,3.04,-1.69,-1.53,0,0);
   else if(key==='deino')animal(0,height,1.65,-1.22,-1.38,0,1);
   else animal(0,height,height*.17,key==='anky'?-.54:-height*.17,key==='anky'?-1.44:-1.16,0,key==='maia'||key==='theri'?0:1);
   if(key==='stego'){
     animal(1,baby,0,bz,0,0,0,null,0);
     animal(1,baby*.934,0,bz,0,0,0,null,1);
   }else if(key==='maia')animal(1,baby,0,bz+1.36,-.2,0,0);
   else animal(1,baby,bx,bz,big?-.41:line?-1.29:1.24,key==='theri'?.85:.22,key==='theri'?0:big?2:4);
   if(key==='sino'){
     // Six siblings share one textured mesh, but have independent
     // skeletons, footfalls, calls and reactions to the dragonfly.
     for(const size of [.94,.87,1.06,.91,.8])animal(1,baby*size,0,bz,0);
   }
   if(line||key==='dilo'){
     const count=key==='psitta'?4:key==='para'?3:2;
     for(let j=1;j<count;j++)animal(1,baby*(1-.066*j),bx+(line?1:-1)*j*baby*2.04,bz-.19*j,line?-1.22:1.25,.22+j*.51,4);
   }
   if(key==='para')animal(0,height*.88,0,0,0,.74,0);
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
 const pool=marsh?pond(root,marsh):null;
 if(pool?.step)ticks.push(pool.step);
 let start;
 const reset=t=>{start=t};
 const flutters=(_,voices)=>{for(const bird of flyers)bird.effect(voices)};
 return {root,effect:fly?flutters:pool?.sound??effect,reflect:pool?.reflect,arrive:reset,settle:reset,
   tick(t,_,__,eye,atRiver){for(const f of ticks)f(start==null?0:t-start,atRiver)},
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
       if(m.material?.map?.isDataTexture||m.name==='Glider bough')resources.add(m.material.map);
       if(m.isInstancedMesh)resources.add(m);
       if(m.material)resources.add(m.material);
       if(m.geometry&&!m.material?.map?.isCanvasTexture)resources.add(m.geometry);
     });
     resources.forEach(x=>x.dispose());
   }};
}
