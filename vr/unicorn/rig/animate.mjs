// Bake looping in-place clips into bound/*.glb. Run in the same staging
// directory as bind.py. Only the Node standard library and vendored Three
// are needed. Game code solves the same chains at the current speed.
import * as T from '../../cretaceous/assets/three.module.js';
import {locomotion,stance,stride,offset} from '../gait.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
fs.mkdirSync('animated',{recursive:true});
for(const file of fs.readdirSync('bound').filter(f=>f.endsWith('.glb'))){
 const raw=fs.readFileSync('bound/'+file),end=20+raw.readUInt32LE(12);
 const j=JSON.parse(raw.subarray(20,end));
 const blobs=[raw.subarray(end+8)];
 function append(array,type,n,other={}){
   const bytes=Buffer.from(Float32Array.from(array).buffer);
   const view=j.bufferViews.push({buffer:0,byteOffset:j.buffers[0].byteLength,byteLength:bytes.length})-1;
   blobs.push(bytes);j.buffers[0].byteLength+=bytes.length;
   return j.accessors.push({bufferView:view,componentType:5126,type,count:n,...other})-1;
 }
 const bones=j.skins[0].joints.map(i=>{
   const b=new T.Bone();b.name=j.nodes[i].name;b.position.fromArray(j.nodes[i].translation);return b;
 });
 bones.forEach((b,i)=>j.nodes[i].children?.forEach(k=>b.add(bones[k])));
 const named=Object.fromEntries(bones.map(b=>[b.name,b]));
 const solve=locomotion(named),feet=bones.filter(b=>b.name.endsWith('_Hoof'));
 assert.equal(feet.length,4);
 const rest=feet.map(b=>b.getWorldPosition(new T.Vector3()));
 j.animations=[];
 let worst=0;
 for(const run of [0,1]){
   const name=run?'Gallop':'Walk',duration=run?.625:1,channels=[],samplers=[];
   const tracks=bones.map(()=>[]),height=[],times=[];
   for(let i=0;i<=240;i++){
     const cycle=i/240,t=cycle*2*Math.PI;
     solve({cycle,walk:1,tuck:0,graze:0,run});
     named.Neck.rotation.x=.034*Math.sin(t*2);
     named.Poll.rotation.x=-.024*Math.sin(t*2+.7);
     named.Dock.rotation.y=.09*Math.sin(t);
     named.Tail.rotation.y=.09*Math.sin(t-.65);
     named.Crest.rotation.z=.052*Math.sin(t+.3);
     bones[0].updateMatrixWorld(true);
     feet.forEach((foot,k)=>{
       const phase=(cycle+offset(k,run))%1;
       const movement=foot.getWorldPosition(new T.Vector3()).sub(rest[k]);
       assert(movement.y>-.0001);
       if(phase<=stance(run)){
         movement.z-=(stance(run)*.5-phase)*stride(run);
         worst=Math.max(worst,movement.length());
       }
     });
     if(i%6)continue;
     times.push(duration*cycle);
     bones.forEach((b,k)=>tracks[k].push(...b.quaternion.toArray()));
     height.push(...named.Spine.position.toArray());
   }
   const input=append(times,'SCALAR',times.length,{min:[0],max:[duration]});
   function channel(node,path,values,type){
     const output=append(values,type,times.length);
     channels.push({target:{node,path},sampler:samplers.push({input,output,interpolation:'LINEAR'})-1});
   }
   channel(bones.indexOf(named.Spine),'translation',height,'VEC3');
   tracks.forEach((track,k)=>{if(track.some((x,i)=>i%4!==3&&Math.abs(x)>.0001))channel(k,'rotation',track,'VEC4')});
   j.animations.push({name,channels,samplers});
 }
 console.log(file,'maximum normalized stance error',worst);
 assert(worst<.0001);
 const json=Buffer.from(JSON.stringify(j)),data=Buffer.concat(blobs);
 const n=Math.ceil(json.length/4)*4,header=Buffer.alloc(28+n,32);
 [0x46546c67,2,header.length+data.length,n,0x4e4f534a].forEach((x,i)=>header.writeUInt32LE(x,i*4));
 json.copy(header,20);header.writeUInt32LE(data.length,20+n);header.writeUInt32LE(0x004e4942,24+n);
 fs.writeFileSync('animated/'+file,Buffer.concat([header,data]));
}
