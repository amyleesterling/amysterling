import {rexChorus} from './chorus.js?v=cove1';
import {siblings} from './siblings.js?v=spit1';
import {familyWalk,walkSeconds,snack,gnaw} from './promenade.js?v=cove1';
import {voiceJaw} from './vocal-jaws.js?v=coast2';
import {cue} from './chorus.js?v=cove1';
import {dragonfly} from './darner.js';
import {invitation} from './invitation.js?v=spit1';
import {plumage} from './plumage.js?v=holo1';
import {beachPlay,watch} from './family_beach.js?v=cove1';
import {leap} from './leap.js?v=spit1';
import {tide} from './tide.js?v=cove1';
import {mouth} from './mouth.js?v=spit1';
import * as T from 'three';
import {group,V,shadow,smooth,mix,meshes} from '../cretaceous/field.js';
import {hatchery} from './hatch.js?v=glass1';
import {gaitFor,padTurn} from './legs.js?v=spit1';
import {shoreline} from './shore.js?v=cove1';
import {articulate} from './rex-digits.js?v=spit1';
import {followToPoint,pointArrival} from './rock-hop.js?v=cove1';
import {tipStone} from './point-trail.js?v=cove1';
import {investigate,scentEnd} from './scent.js?v=cove1';

function actor(parent,model,name,height,stride){
 const root=group(parent),skin=model.scene;
 root.name=name;root.add(skin);skin.scale.setScalar(height);
 articulate(skin,name);
 for(const m of meshes(skin)){m.frustumCulled=false;m.castShadow=m.receiveShadow=true}
 const [neck,upper,head,tail,tip]=['Neck','UpperNeck','Skull','Tail','TailTip'].map(k=>skin.getObjectByName(k));
 const step=gaitFor(skin,stride);
 const pelvis=skin.getObjectByName('Pelvis');
 const arms=['L','R'].map(side=>['Arm','Elbow','Hand'].map(part=>skin.getObjectByName(side+part)));
 function forearms(t,phase,weight,display=0,bow=0){
   const stride=phase*2*Math.PI;
   for(const [index,[arm,elbow,hand]] of arms.entries()){
     if(!arm)continue;
     const side=index?1:-1;
     const beat=side*weight*Math.sin(stride);
     const breath=Math.sin(t*2.13+side*.35);
     // Allow a little lag down the chain. The elbows fold out and back to
     // make room for the throat before the chin reaches a hatchling.
     const lag=side*weight*Math.sin(stride-.54),flick=side*weight*Math.sin(stride-.96);
     arm.rotation.set(.225*beat+.041*breath-.21*display+.392*bow,
       side*(.075+.071*display+.14*bow),side*(.068+.062*lag+.14*display+.225*bow),'ZXY');
     elbow.rotation.set(-.12+.145*lag-.047*breath-.22*display-.15*bow,side*.072*bow,side*(.045*beat+.037*bow));
     hand.rotation.set(-.148*flick+.093*breath+.108*display+.242*bow,-side*(.08+.095*lag+.16*bow),side*(.064+.075*flick));
   }
 }
 if(['Cinnamon','Pepper','Honey'].includes(name))plumage(skin,name);
 const shade=shadow(root,0,.009,0,height*1.1,height*1.45,.58);
 function pose(t,yaw,pitch,tilt,phase=0,weight=0,advance=null,action=null){
   pelvis.position.x=0;
   forearms(t,phase,weight);
   step(phase,weight,weight,advance,action);
   const beat=phase*Math.PI*2,lean=weight*Math.sin(beat);
   neck.rotation.set(pitch*.43+.017*Math.sin(t*1.9),yaw*.3-.051*lean,-.042*lean);
   upper.rotation.set(pitch*.35,yaw*.33,0);
   head.rotation.set(pitch*.22+.027*Math.sin(t*2.3),yaw*.37+.038*lean,tilt+.033*lean,'YXZ');
   tail.rotation.y=(.107-.056*weight)*Math.sin(t*1.74)+.105*weight*Math.sin(beat-.42);
   tip.rotation.y=(.112-.047*weight)*Math.sin(t*1.74-.85)+.061*weight*Math.sin(beat-1.12);
 }
 return {root,pose,skin,shade,tail,tip,forearms,gaze:[neck,upper,head]};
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
 const [amber,cobalt,cinnamon,pepper,honey,eggs,rocks,wood,lining,relief]=await Promise.all([
   ...['amber','cobalt','cinnamon','pepper','honey'].map(k=>load('assets/rigs/'+k)),
   load('assets/rookery'),load('assets/rock_moss_set_01'),load('assets/dead_tree_trunk'),
   ...['lining','papillae'].map(k=>new T.TextureLoader().loadAsync('assets/'+k+'.webp'))
 ]);
 const dad=actor(root,cobalt,'Cobalt',4.86,.65);
 dad.root.visible=false;
 const mom=actor(root,amber,'Amber',4.05,.65);
 const speak=mouth(mom.skin,lining,relief),invite=invitation(mom);
 const roar=mouth(dad.skin,lining,relief);roar(0);
 const scene=tide(mom);
 const sniff=investigate(mom);
 let sniffAt=Infinity;
 // Project the two pads separately. A single shadow under the pelvis
 // cannot show which foot is carrying her weight during a turn.
 const pads=['HindLToes','HindRToes'].map(name=>({
   toe:mom.skin.getObjectByName(name),shade:shadow(mom.root,0,.005,0,1.1,1.52,.6)
 }));
 const red=actor(root,cinnamon,'Cinnamon',.98,.53);
 const dark=actor(root,pepper,'Pepper',1.06,.51);
 const [logY,rockY,log,stone]=playground(root,rocks,wood,red,dark);
 const shorePlay=beachPlay(root,red,dark,dad,scene.sound,roar);
 const walk=familyWalk(mom,red,dark,dad,scene.sound);
 const crossing=followToPoint(root,mom,red,dark,scene.sound);
 const viewer=V();
 const fly=dragonfly(root);

 const nursery=group(root);nursery.name='Forest nest';
 const little=actor(nursery,honey,'Honey',1.48,.47);
 const hatch=hatchery(nursery,eggs.scene,little);
 const calls=rexChorus(mom,red,dark,little,dad,speak);
 const beach=shoreline(root,rocks,wood,[mom,red,dark,dad]);
 const home=V(10.8*Math.sin(.64),0,-78-10.8*Math.cos(.64));
 let promenade=null,start=0,onBeach=false,leaving=false,station=0,homeAt=Infinity;
 function coast(active){
   if(active)sniffAt=Infinity;
   nursery.visible=log.visible=stone.visible=!active;
   if(!active){promenade=null;beach.clear()}
   onBeach=active;beach.group.visible=active;
   root.position.copy(home);if(active)root.position.x+=240;
   root.updateMatrixWorld(true);
 }
 // Alternating leaps, crouch, landing and a short pause before turning back.
 function jump(a,t,u,from,to,z,surface,duration){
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
 const forestPlay=siblings(red,dark,jump,fly,logY,rockY);
 function dispose(){
   beach.dispose();
   // Non-skinned meshes include the coast, teeth, eyes and forest props.
   // Keep the shared dragonfly template and shadow plane for other stops.
   const used=new Set();
   const {geometry:plane,material:{map:halo}}=mom.shade;
   root.traverse(m=>{
     if(!m.isMesh||m.userData.darner)return;
     if(m.geometry!==plane)used.add(m.geometry);
     if(m.isInstancedMesh)used.add(m);
     if(m.skeleton)used.add(m.skeleton);
     if(m.customDepthMaterial)used.add(m.customDepthMaterial);
     for(const mat of [].concat(m.material)){
       used.add(mat);
       for(const v of Object.values(mat))if(v?.isTexture&&v!==halo)used.add(v);
     }
   });
   used.forEach(item=>item.dispose());
 }
 return {root,coast,voices:calls.voices,chirp:calls.chirp,prepareCoast:beach.prepare,dispose,
   stone(k){station=k},
   exploring(active,t){
     if(!active||onBeach){sniffAt=Infinity;return}
     if(!Number.isFinite(start))start=t;
     if(!Number.isFinite(sniffAt))sniffAt=Math.max(t+.45,start+9);
   },
   excursion(mode,t){calls.reset();promenade=mode;start=t;station=0;homeAt=Infinity},
   get leaving(){return leaving},sound:scene.sound,
   settle(t){calls.reset();sniffAt=Infinity;if(t===undefined)coast(false);start=t??Infinity},
   arrive(t){calls.reset();sniffAt=Infinity;promenade=null;start=t;leaving=false},
   tick(t,dt,sinceCrack,eye){
   const age=Math.max(0,t-start);
   leaving=!onBeach&&age>5.15;
   if(!onBeach&&age>2.5)beach.prepare();
   let wake;
   if(eye)root.worldToLocal(viewer.copy(eye));else viewer.set(0,1.8,10.58);
   const rocks=onBeach&&promenade==='rocks';
   const scent=scene.sound.scent=t-sniffAt;
   const inspecting=!onBeach&&scent>=0&&scent<scentEnd;
   let effects;
   scene.sound.landings=null;
   shorePlay(onBeach&&!promenade,t,age);
   if(rocks){
     if(station>tipStone&&!Number.isFinite(homeAt))homeAt=Math.max(pointArrival,age);
     wake=crossing(t,age,homeAt);
   }
   else if(onBeach&&promenade)wake=walk(promenade==='trail',t,age);
   else if(onBeach)wake=scene.animate(t,age);
   else{
     scene.reset();
     if(inspecting)effects=sniff(t,scent,scene.sound);
     else invite(t,scent>=scentEnd?scent-scentEnd+9:age);
   }
   if(!promenade)watch(mom,viewer,t,age,onBeach,wake?.rest,
      1-smooth(scent,0,.96)+smooth(scent,scentEnd-1.38,scentEnd));
   for(const {toe,shade} of pads){
     shade.visible=rocks||mom.shade.visible;
     if(!shade.visible)continue;
     toe.getWorldPosition(shade.position);
     if(rocks)root.worldToLocal(shade.position);
     const surface=rocks?wake.stepHeight(shade.position.x,shade.position.z):0;
     if(rocks)root.localToWorld(shade.position);
     mom.root.worldToLocal(shade.position);
     shade.material.opacity=.63*(1-smooth(shade.position.y,.098,.39));
     shade.position.y=.004+(rocks?surface-mom.root.position.y:0);
   }
   if(onBeach)fly(t,null);
   else forestPlay(t,age);
   // Honey stretches above the rim to watch. Preserve the original Hatch replay.
   const crack=Number.isFinite(sinceCrack)?sinceCrack:age-.7;
   if(!onBeach)hatch(t,crack);
   const u=onBeach&&promenade==='walk'?age%walkSeconds:-1;
   calls.tick(t,age,onBeach,!!promenade,crack,rocks,inspecting?scent:-1,u>31&&u<41.5);
   if(u>=0){
     for(const [i,a] of [red,dark].entries()){
       const nibble=snack(i+1,u);
       if(nibble)voiceJaw(a.gaze[2],nibble*gnaw(i+1,u));
     }
     cue(calls.voices,dad.gaze[2],'cobaltQuiet',u-28.82,.96,.94);
     roar(.145*(smooth(u,28.82,29.26)-smooth(u,29.83,30.55)));
   }
   if(effects)calls.voices.push(...effects);
   if(onBeach){
     red.root.getWorldPosition(scene.sound.chick);
     dark.root.getWorldPosition(scene.sound.pepper);
     beach.tick(t,wake,viewer.z,rocks?station:null);
   }
 }};
}
