// Add the relaxed swimming cycle and a diving stroke to the connected
// GLB. The bind matrices stay in the same frame as the new sculpture.
import * as T from '../../cretaceous/assets/three.module.js';
import {swimmer,headPose} from './ondine-motion.js';
import fs from 'node:fs';

const [source,destination]=process.argv.slice(2);
const raw=fs.readFileSync(source),end=20+raw.readUInt32LE(12);
const j=JSON.parse(raw.subarray(20,end)),chunks=[raw.subarray(end+8)];
function add(array,type,count,extra={}){
  const b=Buffer.from(Float32Array.from(array).buffer);
  const bufferView=j.bufferViews.push({buffer:0,byteOffset:j.buffers[0].byteLength,byteLength:b.length})-1;
  j.buffers[0].byteLength+=b.length;chunks.push(b);
  return j.accessors.push({bufferView,componentType:5126,type,count,...extra})-1;
}
const bones=j.skins[0].joints.map(i=>{
  const bone=new T.Bone();bone.name=j.nodes[i].name;
  bone.position.fromArray(j.nodes[i].translation);
  return bone;
});
const b=Object.fromEntries(bones.map(b=>[b.name,b]));
const swim=swimmer(b);
j.animations=[];
for(const dive of [false,true]){
  const channels=[],samplers=[],times=[],rows=bones.map(()=>[]),chest=[],centres=[];
  const steps=64,duration=dive?2.04:Math.PI*2/1.91;
  for(let i=0;i<=steps;i++){
    const f=i/steps,a=2*Math.PI*f;
    swim(a,{run:dive?1:0,tuck:dive?Math.sin(a/2)**2:0});
    headPose(b,{tilt:-.041+.056*Math.cos(a-.27),nod:.017*Math.sin(a),yaw:.14*Math.sin(a-.6),roll:.034*Math.cos(a)});
    if(dive){b.Spine.rotation.x+=.135*Math.sin(a);b.Spine.position.y-=.141*Math.sin(a)}
    centres.push(...b.Spine.position.toArray());
    times.push(f*duration);
    bones.forEach((bone,k)=>{
      if(!dive&&i===0)j.nodes[k].rotation=bone.quaternion.toArray();
      rows[k].push(...bone.quaternion.toArray());
    });
    chest.push(...b.Ribcage.scale.toArray());
  }
  const input=add(times,'SCALAR',times.length,{min:[0],max:[duration]});
  function channel(node,path,values,type){
    const output=add(values,type,times.length);
    const sampler=samplers.push({input,output,interpolation:'LINEAR'})-1;
    channels.push({target:{node,path},sampler});
  }
  rows.forEach((values,k)=>{
    if(values.some((v,i)=>i%4!==3&&Math.abs(v)>.0001))channel(k,'rotation',values,'VEC4');
  });
  channel(bones.indexOf(b.Spine),'translation',centres,'VEC3');
  channel(bones.indexOf(b.Ribcage),'scale',chest,'VEC3');
  j.animations.push({name:dive?'Dive':'Swim',channels,samplers});
}
const json=Buffer.from(JSON.stringify(j)),data=Buffer.concat(chunks);
const n=Math.ceil(json.length/4)*4,header=Buffer.alloc(28+n,32);
[0x46546c67,2,header.length+data.length,n,0x4e4f534a].forEach((x,i)=>header.writeUInt32LE(x,i*4));
json.copy(header,20);header.writeUInt32LE(data.length,20+n);header.writeUInt32LE(0x004e4942,24+n);
fs.writeFileSync(destination,Buffer.concat([header,data]));
