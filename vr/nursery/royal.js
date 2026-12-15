import {plumage} from './plumage.js?v=down2';
import {beachPlay,watch} from './family_beach.js?v=nest1';
import {leap,cycles} from './leap.js?v=giants1';
import {tide} from './tide.js?v=nest1';
import {mouth} from './mouth.js?v=shallows2';
import * as T from 'three';
import {group,V,shadow,smooth,mix,add,meshes} from '../cretaceous/field.js';
import {nest} from '../cretaceous/animals.js?v=peek';
import {gaitFor,padTurn} from './legs.js?v=cobalt1';
import {shoreline} from './shore.js?v=cobalt1';

function actor(parent,model,name,height,stride){
 const root=group(parent),skin=model.scene;
 root.name=name;root.add(skin);skin.scale.setScalar(height);
 for(const m of meshes(skin)){m.frustumCulled=false;m.castShadow=m.receiveShadow=true}
 const [neck,upper,head,tail,tip]=['Neck','UpperNeck','Skull','Tail','TailTip'].map(k=>skin.getObjectByName(k));
 const step=gaitFor(skin,stride);
 if(['Cinnamon','Pepper','Honey'].includes(name))plumage(skin,name);
 const shade=shadow(root,0,.009,0,height*1.1,height*1.45,.58);
 function pose(t,yaw,pitch,tilt,phase=0,weight=0,advance=null,action=null){
   step(phase,weight,weight,advance,action);
   neck.rotation.set(pitch*.43+.017*Math.sin(t*1.9),yaw*.3,0);
   upper.rotation.set(pitch*.35,yaw*.33,0);
   head.rotation.set(pitch*.22+.027*Math.sin(t*2.3),yaw*.37,tilt,'YXZ');
   tail.rotation.y=.107*Math.sin(t*1.74)+.085*weight*Math.sin(phase*Math.PI*2);
   tip.rotation.y=.112*Math.sin(t*1.74-.85);
 }
 return {root,pose,skin,shade,tail,tip,gaze:[neck,upper,head]};
}

// Body and two pairs of veined wings, each articulated about its own root.
export function dragonfly(parent){
 const root=group(parent),joints=[];
 const shell=new T.MeshStandardMaterial({color:0x00aaa3,metalness:.48,roughness:.25});
 const edge=new T.MeshStandardMaterial({color:0x273941,roughness:.25});
 const film=new T.MeshPhongMaterial({color:0x95f9fa,specular:0xffffff,transparent:true,opacity:.71,depthWrite:false});
 const oval=new T.SphereGeometry(1,12,8);
 const body=add(root,oval,shell);body.scale.set(.021,.021,.133);
 for(const side of [-1,1]){
   const eye=add(root,oval,edge);eye.scale.setScalar(.018);eye.position.set(.013*side,0,.124);
   for(const pair of [-1,1]){
     const pivot=new T.Bone();pivot.name='Wing'+side+'_'+pair;root.add(pivot);
     pivot.position.z=.051+.028*pair;joints.push(pivot);
     const w=add(pivot,oval,film);w.scale.set(.101,.002,.026);w.position.x=side*.1;
     pivot.rotation.y=pair*side*.26;
     const spar=add(pivot,oval,shell);spar.scale.set(.093,.0018,.002);spar.position.set(side*.101,.001,.013);
   }
 }
 return (t,x,y,z,dir)=>{
   root.visible=x!==null;if(!root.visible)return;
   root.position.set(x,y+.115*Math.sin(t*4),z+.19*Math.cos(t*2.5));root.rotation.y=dir;
   joints.forEach((w,j)=>w.rotation.z=(j<2?-1:1)*(.28+.82*Math.sin(t*88+j%2)));
 };
}

function playground(root,rocks,wood,red,dark){
 const stone=meshes(rocks.scene)[2].clone();
 stone.position.set(-2.59,0,.42);stone.scale.set(.69,.52,.65);
 stone.castShadow=stone.receiveShadow=true;root.add(stone);
 const log=meshes(wood.scene)[0].clone();
 log.rotation.y=Math.PI/2;log.position.set(1.83,-.04,1.7);log.scale.set(.7,1.86,3.35);
 log.castShadow=log.receiveShadow=true;root.add(log);
 // Measure both landing surfaces once, under the left and right pads at
 // each turning angle. The crest of a curved log is higher than its edges.
 root.updateMatrixWorld(true);
 function landing(m,actor){
   const probe=new T.Raycaster(V(0,1,0),V(0,-1,0));
   const scale=actor.skin.scale.y;
   const pads=['HindLFoot','HindRFoot'].map(name=>{
     const foot=actor.root.worldToLocal(actor.skin.getObjectByName(name).getWorldPosition(V()));
     foot.z+=scale*.044;
     return foot;
   });
   const samples=Array.from({length:31},(_,j)=>{
     const yaw=1.45-2.9*j/30;
     return pads.map(p=>{
       probe.ray.origin.y=1;
       probe.ray.origin.x=m.position.x+p.x*Math.cos(yaw)+p.z*Math.sin(yaw);
       probe.ray.origin.z=m.position.z+p.z*Math.cos(yaw)-p.x*Math.sin(yaw);
       root.localToWorld(probe.ray.origin);
       const hit=probe.intersectObject(m)[0];
       return hit?root.worldToLocal(hit.point).y:.3;
     });
   });
   return turn=>pads.map((_,k)=>{
     const j=padTurn(turn,k).angle*30,i=Math.min(29,Math.floor(j));
     return mix(samples[i][k],samples[i+1][k],j-i);
   });
 }
 return [landing(log,red),landing(stone,dark),log,stone];
}

export async function royal(root,load){
 const [amber,cobalt,cinnamon,pepper,honey,eggs,rocks,wood,soil]=await Promise.all([
   ...['amber','cobalt','cinnamon','pepper','honey'].map(k=>load('assets/rigs/'+k)),
   load('../cretaceous/assets/nest'),load('assets/rock_moss_set_01'),load('assets/dead_tree_trunk'),
   new T.TextureLoader().loadAsync('assets/soil.webp')
 ]);
 soil.colorSpace=T.SRGBColorSpace;soil.wrapS=soil.wrapT=T.RepeatWrapping;
 const dad=actor(root,cobalt,'Cobalt',4.86,.65);
 dad.root.visible=false;
 const mom=actor(root,amber,'Amber',4.05,.65);
 const speak=mouth(mom.skin);
 const scene=tide(mom,speak);
 const red=actor(root,cinnamon,'Cinnamon',.98,.53);
 const dark=actor(root,pepper,'Pepper',1.06,.51);
 const [logY,rockY,log,stone]=playground(root,rocks,wood,red,dark);
 const shorePlay=beachPlay(root,red,dark,dad);
 const viewer=V();
 const fly=dragonfly(root);
 let peekUp=0;
 const hatch=nest(root,eggs,parent=>{
   const little=actor(parent,honey,'Honey',1.48,.47);
   little.skin.position.y=-.716;little.shade.visible=false;
   little.tail.rotation.x=-.92;little.tip.rotation.x=-.83;
   return {g:little.root,peek(t,look,call){
     little.skin.position.y=-.716+.45*peekUp;
     little.pose(t,look*1.6-.38*peekUp,-.18*call+.11*Math.sin(2*t),.13*Math.cos(t*1.43),0,0,null,{flight:.44+.06*Math.sin(t*3),compression:.032});
   }};
 },soil,true);
 const beach=shoreline(root,rocks,wood);
 const home=V(10.8*Math.sin(.64),0,-78-10.8*Math.cos(.64));
 let start=0,onBeach=false;
 function coast(active){
   log.visible=stone.visible=!active;
   onBeach=active;beach.group.visible=active;
   root.position.copy(home);if(active)root.position.x+=240;
   root.updateMatrixWorld(true);
 }
 // Alternating leaps, crouch, landing and a short pause before turning back.
 function jump(a,t,from,to,z,surface,duration){
   const u=t%duration;
   const turn=smooth(u,duration*.30,duration*.51)-smooth(u,duration*.765,duration*.985);
   const yaw=1.45-turn*2.9;
   const [left,right]=surface(turn);
   const top=Math.min(left,right),scale=a.skin.scale.y;
   const {f,at,y,travel,bias,roll,compression,crouch,absorb}=leap(u,duration,to-from,top,scale,root.scale.y);
   const lift=4*f*(1-f),tuck=Math.sin(f*Math.PI);
   const x=from+travel;
   a.root.position.set(x,0,z);
   a.root.rotation.y=yaw;
   a.skin.position.y=y;
   a.shade.position.y=.009+top*smooth(at,.69,.97);
   a.shade.material.opacity=.55*(1-.79*lift);
   const action={flight:f,turn,direction:-2.9,compression,bias,roll,yaw,
      support:[at*(left-top)/scale,at*(right-top)/scale]};
   a.pose(t,.32*Math.sin(t*1.74),-.21+.16*Math.cos(t*1.43)+.32*(f-.5)*tuck+.23*crouch+.155*absorb,
     .115*Math.sin(2*t),0,0,null,action);
   a.tail.rotation.x=.13*crouch+.09*absorb-.08*tuck;
   return x;
 }
 return {root,coast,sound:scene.sound,settle(t){if(t===undefined)coast(false);start=t??Infinity},arrive(t){start=t},tick(t,dt,sinceCrack,eye){
   const age=Math.max(0,t-start);
   let wake;
   if(eye)root.worldToLocal(viewer.copy(eye));else viewer.set(0,1.8,10.58);
   if(onBeach)wake=scene.animate(t,age);
   else{
     scene.reset();
     speak(.72*(smooth(age,3.8,4.4)-smooth(age,4.7,5.53)));
     const advance=smooth(age,.78,3.94),remaining=2.16*(1-advance);
     const yaw=-1.25;
     mom.root.position.set(.48-Math.sin(yaw)*remaining,0,-1.46-Math.cos(yaw)*remaining);
     mom.root.rotation.y=yaw;
     const watch=smooth(age,1.05,3.2)-smooth(age,6.3,8.55);
     mom.pose(t,.76*watch+.145*Math.sin(.72*t),.14+.12*Math.sin(.89*t),.11*watch,advance,Math.sin(advance*Math.PI),2.16/4.05);
   }
   watch(mom,viewer,t,age,onBeach,wake?.rest);
   shorePlay(onBeach,t,age);
   if(onBeach){
     fly(t,null);
     if(viewer.z<5&&age%60<33)dad.root.visible=false;
   }else{
   const x=jump(red,age,.48,1.83,1.7,logY,cycles[0]);
   jump(dark,age,-3.83,-2.59,.42,rockY,cycles[1]);
   fly(t,x+.84+.38*Math.sin(age*2.1),1.39+red.skin.position.y,1.72,1.4*Math.sin(age*1.1));
   }
   // Honey stretches above the rim to watch. Preserve the original Hatch replay.
   peekUp=onBeach&&!Number.isFinite(sinceCrack)?smooth(age%60,35,37)-smooth(age%60,47,49):0;
   hatch(t,Number.isFinite(sinceCrack)?sinceCrack:age-.7);
   if(onBeach){
     red.root.getWorldPosition(scene.sound.chick);
     dark.root.getWorldPosition(scene.sound.pepper);
     beach.tick(t,wake);
   }
 }};
}
