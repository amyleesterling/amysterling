// Use the live skeleton and terrain. Check the actual skinned sole at
// each step in addition to the pivot, headroom and camera along the way.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';

const url=name=>new URL(name,import.meta.url);
registerHooks({resolve(specifier,context,next){
 if(specifier==='three')return {url:url('../../cretaceous/assets/three.module.js').href,shortCircuit:true};
 return next(specifier,context);
}});
const T=await import('three');
const {GLTFLoader}=await import('../../cretaceous/assets/GLTFLoader.js');
const {raspberry}=await import('../raspberry.js');
const parser=new GLTFLoader();
const loader={loadAsync(uri){
 // Leave all skin, vertex, node and clip data intact. Skip WebP decoding
 // in this in-memory copy because Node has no browser ImageBitmap.
 const data=fs.readFileSync(url('../'+uri.split('?')[0]));
 const size=data.readUInt32LE(12),json=JSON.parse(data.subarray(20,20+size));
 for(const mesh of json.meshes)for(const prim of mesh.primitives)delete prim.material;
 delete json.images;delete json.textures;delete json.materials;
 data.fill(32,20,20+size);data.write(JSON.stringify(json),20);
 return parser.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
}};

globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
const {trailRide}=await import('../gallop.js');
const {prairie}=await import('../cloudberry-plan.js'),fjord=await import('../frost-plan.js');
const court=await import('../court-plan.js');
const regions=[
 ['sprinkles',{...court,ridePoints:court.courtRide}],
 ['sunberry',{...prairie,ridePoints:prairie.ring}],
 ['solstice',{...fjord,ridePoints:fjord.fjordRide}]
];
const v=(...args)=>new T.Vector3(...args);
const {max,abs,atan2,sin,cos}=Math;
for(const [id,region]of regions){
 const pony=await raspberry(loader,id),mesh=pony.meshes[0];
 const {position,skinWeight,skinIndex}=mesh.geometry.attributes;
 const feet=mesh.skeleton.bones.filter(b=>b.name.endsWith('_Hoof'));
 const pads=feet.map(()=>[]);
 for(let i=0;i<position.count;i++){
   let sum=0;
   for(let k=0;k<4;k++)sum+=skinWeight.getComponent(i,k);
   assert(Math.abs(sum-1)<1e-5,id+' live weights');
   if(position.getY(i)>.023)continue;
   const leg=feet.indexOf(mesh.skeleton.bones[skinIndex.getX(i)]);
   if(leg!==-1)pads[leg].push(i);
 }
 const low=pads.map(indices=>{
   assert(indices.length>0,id+' missing sole');
   return indices.reduce((a,b)=>position.getY(a)<position.getY(b)?a:b);
 });
 const point=v(),pivot=new T.Group();pivot.add(pony.root);
 const touches=[];
 const originalUpdate=pony.update;
 pony.update=(clock,s)=>{originalUpdate(clock,{...s,footprint:(i,phase,contact)=>{touches[i]=phase<=contact}})};
 const start=[[-1.48,-3.61,.89,5.65],[-2.7,-5.4,-2.36,6.81]];
 for(const [x,z,yaw,radius]of start){
   const f={id,pivot,yaw,pony,cycle:2.16};pivot.position.set(x,0,z);
   const track=trailRide(f,0,region),camera=new T.PerspectiveCamera();
   const history=feet.map(()=>({on:false,point:v()}));
   const rate=30,look=v(),direction=v(),at=v(),prev=v(),record={};
   const summary=(key,value,frame)=>{
     if(value>(record[key]?.n??0))record[key]={n:value,t:frame/rate};
   };
   const errors={};
   const check=(key,b,j)=>{
     if(b)return;
     const frames=errors[key]??=[];if(!frames.length||j-frames.at(-1)[1]>2)frames.push([j,0]);frames.at(-1)[1]=j;
   };
   let valid=0,lastYaw=0;
   for(let j=0;j<=Math.ceil(track.duration*rate);j++){
     const age=j/rate;
     track(age,f);
     const yaw=f.yaw+.08,p=pivot.position;
     look.copy(p);look.y+=pony.height*.64;
     track.follow(camera,yaw,.13,radius,look);
     look.add(at.set(.57*sin(yaw),.02,.57*cos(yaw)));
     direction.copy(look).sub(camera.position).normalize();
     if(j){
       summary('pan',prev.angleTo(direction)*57.2958*rate,j);
       summary('turn',abs(atan2(sin(f.yaw-lastYaw),cos(f.yaw-lastYaw)))*57.2958*rate,j);
     }
     lastYaw=f.yaw;prev.copy(direction);
     check('walk',region.clear(p.x,p.z,.617),j);
     for(let step=1;step<=5;step++){
       at.lerpVectors(look,camera.position,step*.2);
       check('camera',region.clear(at.x,at.z,.17),j);
       const y=region.floor(at.x,at.z);
       check('above',y==null||at.y>y+.48,j);
     }
     pivot.updateMatrixWorld(true);
     for(let k=0;k<4;k++){
       mesh.getVertexPosition(low[k],point).applyMatrix4(mesh.matrixWorld);
       const y=region.floor(point.x,point.z);
       if(y===null){check('sole',false,j);continue}
       const h=point.y-y;
       const planted=touches[k];
       const last=history[k];
       summary('sink',-h*1000,j);
       if(planted){
         summary('float',h*1000,j);
         if(last.on){
           summary('slip',last.point.distanceTo(point)*1000,j);valid++;
         }
         last.point.copy(point);
       }
       last.on=planted;
     }
   }
   const values=Object.fromEntries(Object.entries(record).map(([k,v])=>[k,+v.n.toFixed(2)+' at '+v.t.toFixed(1)]));
   console.log(id,radius+'m camera',+track.lengthMeters.toFixed(1)+'m',+track.duration.toFixed(2)+'s',valid+' contacts',values);
   assert.deepEqual(errors,{},id+' left the trail '+JSON.stringify(errors).slice(0,330));
   assert(record.turn.n<=55&&record.pan.n<62,'abrupt turn '+id);
   assert(valid>3100&&record.slip.n<.05,'planted hoof slipped '+id);
   assert(record.sink.n<18&&record.float.n<18,'toe clearance in mm '+id);
 }
}
