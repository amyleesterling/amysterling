// Exercise the two real input paths, with swapped input order and a
// turned tracking frame. No headset or renderer is required.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,context,next){
 if(id==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(id,context);
}});
const stub=new Proxy({},{get:()=>()=>stub});
globalThis.document={createElement:()=>({getContext:()=>stub})};
const T=await import('three');
const {shoalTide,V}=await import('../reef-surfaces.js');
const {handLevels}=await import('../hand-levels.js');
const {mirror}=await import('../manta-mirror.js');
const {calf}=await import('../ripple.js');
const {recording}=await import('../dialogue.js');
const {sin,cos}=Math;
const tide=shoalTide();
for(const low of [true,false]){
 const stage=new T.Group(),head=new T.Object3D(),reference=new T.Group();
 reference.position.set(27,10,-45);reference.rotation.y=-2.46;reference.add(head);
 const lesson=mirror(stage,{low,tide}),game=lesson.gamePlay;
 const hero=stage.getObjectByName('Ripple');
 assert.equal(hero.skeleton.bones.length,26);
 const eye=V(-26,1.22,8),reach=handLevels();
 const controls=[1,-1].map(k=>{
   const c=new T.Object3D(),h=new T.Group();h.joints={};
   reference.add(c,h);
   for(const name of ['wrist',...['middle-finger','ring-finger','pinky-finger'].flatMap(x=>[x+'-phalanx-proximal',x+'-tip'])]){
     h.joints[name]=new T.Object3D();h.add(h.joints[name]);
   }
   return {k,h,c,handGrab:{held:()=>false,armed:false}};
 });
 let t=0;
 function advance(dt){
   t+=dt;lesson.tick(t,eye,false);stage.updateMatrixWorld(true);
 }
 function name(x){const item=stage.getObjectByName(x);assert(item,x);return item}
 function point(x){
   const p=name('Practice shell '+x).getWorldPosition(V());
   const ray=new T.Raycaster(eye.clone(),p.sub(eye).normalize());
   const result=lesson.touch(ray,t);
   assert(result&&recording(result.text),'No touch or missing voice '+result?.text);
   return result.text;
 }
 function pose(id,duration,mode='hand'){
   const events=[];
   for(let i=0;i<Math.ceil(duration*48);i++){
     for(const ctrl of controls){
       const {c,h,k}=ctrl;
       const high=id===1||id===k+1;
       h.visible=mode!=='controller';c.visible=true;
       c.position.set(.32*k,0,-.37).applyQuaternion(head.quaternion).add(head.position);
       c.position.y=head.position.y+(high?-.037:-.48)+.026*sin(i*1.32);
       h.position.copy(c.position);h.quaternion.copy(head.quaternion);
       for(const [key,q]of Object.entries(h.joints)){
         const length=key==='wrist'?0:key.endsWith('tip')?(mode==='fist'?.039:.154):.079;
         q.position.set(0,0,-length);
         q.visible=mode!=='lost'||k<0;
       }
       ctrl.handGrab.armed=mode==='grab';ctrl.wait=mode==='pinch';
     }
     const answer=reach(game,controls,head,1/48,t);
     if(answer){assert(recording(answer.text),answer.text);events.push(answer.text)}
     advance(1/48);
   }
   return events;
 }
 for(const [j,yaw] of [2.68,.212,-1.91,.077,-3.113,.922].entries()){
   head.position.set(.18,.036,-.093);head.rotation.set(.13,yaw,-.018,'YXZ');
   game.focus(true,t);advance(.54);
   assert.deepEqual(pose(-1,.5),[]);
   for(const mode of ['fist','grab','pinch','lost'])assert.deepEqual(pose(1,.65,mode),[]);
   assert.deepEqual(pose(1,.11),[]);
   assert.deepEqual(pose(-1,.216),[]);
   const order=[[0,1,2],[1,2,0],[2,0,1],[2,1,0],[1,0,2],[0,2,1]][j];
   const method=j%2?'controller':'hand';
   for(const [n,id] of order.entries()){
     const lines=pose(id,.676,method);
     assert.equal(lines.length,1);
     assert.equal(lines[0],n===2?'Three moves! Ripple made a heart for you.':
       ['Left fin up!','Up go both fins!','Right fin up!'][id]);
     const l=name('Fin 0 6').localToWorld(V(-.133,0,-.43)),r=name('Fin 1 6').localToWorld(V(.133,0,-.43));
     const test=p=>p.y-hero.getWorldPosition(V()).y;
     if(id===0)assert(test(l)>test(r)+.12);
     if(id===1)assert(Math.min(test(l),test(r))>.49,[test(l),test(r)]);
     if(id===2)assert(test(r)>test(l)+.12);
     assert.deepEqual(pose(id,.847,method),[]);
   }
   assert.equal(game.choices[0],'Twirl');
   assert(point(0).includes('turn'));advance(2.7);
   assert(point(1).includes('kiss'));advance(1.04);
   const tip=hero.localToWorld(V(0,-.076,.612));
   assert(tip.distanceTo(eye)>.94&&tip.distanceTo(eye)<2.1,'Cuddle distance '+tip.distanceTo(eye));
   advance(1.421);assert(point(2).includes('shells'));
   assert.equal(game.choices[0],'Left up');
   game.focus(false,t);advance(.37);
   assert.deepEqual(pose(0,1.166),[]);
 }
 for(const id of [0,1,2]){
   game.focus(true,t);advance(.611);point(id);advance(2.13);
 }
 assert(game.choices.includes('Twirl'));
 lesson.tick(t,eye,true);lesson.tick(t+1,eye,true);stage.updateMatrixWorld(true);
 assert(hero.getWorldPosition(V()).distanceTo(eye)>5.36,'Move for Ondine');
 console.log(low?'Low':'Full','all six orders, shells, hands, controllers, narration, cuddle and swim passed');
}
// Compare the actual skinned triangles with their rest pose. Exclude
// eyelids and corneas, which are intentionally flattened as she blinks.
const root=new T.Group(),body=calf(root,false,tide);
const mesh=body.mesh,g=mesh.geometry,p=g.attributes.position,skin=g.attributes.skinIndex;
const ind=g.index.array,edges=[];
const rest=Array.from({length:p.count},(_,j)=>V().fromBufferAttribute(p,j));
for(let i=0;i<ind.length;i+=3)for(let k=0;k<3;k++){
 const a=ind[i+k],b=ind[i+(k+1)%3],d=rest[a].distanceTo(rest[b]);
 if(a<b&&d>.00058&&!mesh.skeleton.bones[skin.getX(a)].name.startsWith('Eye'))edges.push([a,b,d]);
}
const vertices=rest.map(()=>V());
let lo=1,hi=1,minAt,maxAt,n=0;
for(let j=0;j<152;j++){
 const t=j*.113;
 body.pose(t,Math.max(0,sin(t*1.44)),Math.max(0,cos(t*2.11)),.5+.5*cos(t),0);
 root.updateMatrixWorld(true);
 for(let i=0;i<vertices.length;i++)mesh.getVertexPosition(i,vertices[i]);
 for(const [a,b,d] of edges){
   const q=vertices[a].distanceTo(vertices[b])/d;
   assert(Number.isFinite(q));
   if(q<lo){lo=q;minAt=rest[a].toArray()}
   if(q>hi){hi=q;maxAt=rest[a].toArray()}
   n++;
 }
}
console.log(n,'posed edges. Length ratios',lo.toFixed(3),'to',hi.toFixed(3));
assert(lo>.8&&hi<1.27,'Unexpected stretch at '+minAt+' or '+maxAt);
