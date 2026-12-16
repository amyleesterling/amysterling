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
const {ways,views}=await import('../scenic-ways.js');
const grove=await import('../wildrose-plan.js'),hollow=await import('../hollow-plan.js');
const {starFloor,starClear,cavernY,starSites}=await import('../starcave-layout.js');
const {coastFloor,coastClear,sand,coastSites}=await import('../coast-plan.js');
const grotto={floor:starFloor,clear:starClear,height:cavernY,sites:starSites};
const coast={floor:coastFloor,clear:coastClear,height:sand,sites:coastSites};
const rides=[
 ['grove',grove,['briar','thistle']],
 ['hollow',hollow,['sakurabloom','honeybee']],
 ['grotto',grotto,['vesper','prism']],
 ['shore',coast,['sprout','cloudberry']],
 ['inlet',coast,['nereid']]
];
// Starting positions in trails.js and herd.js. Every other launch changes
// the first and last metres of the curve but shares the same middle.
const starts=[
 [[-1.48,-3.61],[-2.7,-5.4],[.4,-3.03],[-2.3,-3.95],[-.44,-4.29]],
 [[1.48,-6.39],[2.65,-4.83],[.18,-7.45],[2.34,-6.38],[-.72,-6.3]],
 [[26,-9],[24,-10.6],[28.5,-8.3],[25.2,-7.2],[27.8,-10.3]]
];
const guestZones=[[-16,-4,4.73],[50.5,0,5.85]];
const v=()=>new T.Vector3(),rate=30;
const {abs,sin,cos,atan2,max,hypot}=Math;
const degrees=rate*180/Math.PI;

function groundProbe(pony){
 const mesh=pony.meshes[0],{position,skinIndex}=mesh.geometry.attributes;
 const feet=mesh.skeleton.bones.filter(b=>b.name.endsWith('_Hoof'));
 assert.equal(feet.length,4);
 const soles=feet.map(()=>-1),touch=[];
 for(let i=0;i<position.count;i++){
   if(position.getY(i)>.023)continue;
   const k=feet.indexOf(mesh.skeleton.bones[skinIndex.getX(i)]);
   if(k>=0&&(soles[k]<0||position.getY(i)<position.getY(soles[k])))soles[k]=i;
 }
 assert(soles.every(index=>index>=0));
 const update=pony.update,point=v(),previous=feet.map(()=>v()),down=[];
 pony.update=(t,args)=>update(t,{...args,footprint:(i,phase,contact)=>touch[i]=phase<=contact});
 return (pivot,region,report)=>{
   pivot.updateMatrixWorld(true);
   for(let k=0;k<4;k++){
     mesh.getVertexPosition(soles[k],point).applyMatrix4(mesh.matrixWorld);
     const y=region.floor(point.x,point.z);
     assert(Number.isFinite(y),'hoof outside ground');
     report('sink',(y-point.y)*1000);
     if(touch[k]){
       report('float',(point.y-y)*1000);
       if(down[k])report('slip',point.distanceTo(previous[k])*1000);
       previous[k].copy(point);
     }
     down[k]=touch[k];
   }
 };
}

for(const [name,plan,ids]of rides){
 const region={...plan,height:plan.height||plan.ground,ridePoints:ways[name],rideViews:views[name]};
 const home=name==='inlet'?[26,-9]:[0,-5];
 assert.deepEqual(ways[name][0],home);assert.deepEqual(ways[name].at(-1),home);
 const zones=name==='shore'?[...guestZones,[26,-9,4.81]]:name==='inlet'?[...guestZones,[0,-5,5.83]]:[];
 for(const [slot,id]of ids.entries()){
   const pony=await raspberry(loader,id),probe=groundProbe(pony),pivot=new T.Group();
   pivot.add(pony.root);
   const height=pony.height,startsHere=starts[name==='inlet'?2:slot];
   const yaw=name==='inlet'?-1.1:slot?-1.13:.89;
   const record={},worst={},errors=new Set();
   let meters,contacts=0;
   for(const [index,[x,z]]of startsHere.entries()){
     const full=index===0;
     const f={id,pivot,pony:full?pony:{height,update(){}},yaw,cycle:2.16};
     const look=v(),at=v(),direction=v(),prev=[v(),v()],camera=new T.PerspectiveCamera();
     pivot.position.set(x,0,z);
     const track=trailRide(f,0,region),p=pivot.position,N=Math.ceil(rate*track.duration);
     if(full)meters=Math.round(track.lengthMeters);
     let lastYaw=0;
     for(let j=0;j<=N;j++){
       if(!full&&j>rate*14&&j<N-rate*14)j=N-rate*14;
       const continuous=j!==0&&(full||j!==N-rate*14);
       track(j/rate);
       const angle=f.yaw+.08;
       const report=(key,value)=>{
         if(key==='slip')contacts++;
         if(value>(record[key]||0)){record[key]=value;worst[key]=[+p.x.toFixed(2),+p.z.toFixed(2)]}
       };
       if(continuous)report('turn',degrees*abs(atan2(sin(f.yaw-lastYaw),cos(f.yaw-lastYaw))));
       lastYaw=f.yaw;
       if(!region.clear(p.x,p.z,.617))errors.add('horse');
       for(const [a,b,r]of zones)if(hypot(p.x-a,p.z-b)<r)errors.add('grazing herd');
       for(const [k,radius]of [5.65,6.81].entries()){
         look.copy(p);look.y+=height*.64;
         track.follow(camera,angle,.13,radius,look);
         look.add(at.set(.57*sin(angle),.02,.57*cos(angle)));
         direction.copy(look).sub(camera.position).normalize();
         if(continuous)report('pan',prev[k].angleTo(direction)*degrees);
         prev[k].copy(direction);
         for(let m=1;m<=10;m++){
           at.lerpVectors(look,camera.position,m*.1);
           if(!region.clear(at.x,at.z,.3))errors.add('camera');
           const y=region.floor(at.x,at.z);
           if(y!==null&&at.y<=y+.48)errors.add('camera height');
         }
       }
       if(full)probe(pivot,region,report);
     }
     assert(hypot(p.x-x,p.z-z)<1e-5,id+' did not return home');
   }
   const value=key=>(record[key]??0).toFixed(2);
   for(const [key,limit]of Object.entries({turn:55,pan:65,slip:.05,sink:18,float:18})){
     assert((record[key]??0)<=limit,id+' '+key+' '+value(key)+' at '+worst[key]);
   }
   assert(contacts>2900,id+' too few planted hoof samples');
   assert.deepEqual([...errors],[],id+' left the trail');
   console.log(name,id,meters+'m',contacts+' contacts',
     'turn '+value('turn')+'°/s','pan '+value('pan')+'°/s',
     'sole -'+value('sink')+' / +'+value('float')+' mm');
 }
}
