import {standalone} from './quality.js?v=zoo1';
import * as T from 'three';

// Each patch samples the skin beneath it and shares its four bone weights.
export function plumage(skin,name){
 const m=skin.getObjectByProperty('isSkinnedMesh',true);
 const {position,normal,uv,skinIndex,skinWeight}=m.geometry.attributes;
 m.material.normalScale.setScalar(.22);
 m.material.roughness=.96;
 let seed=name.charCodeAt(0);
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const silk=name==='Honey';
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='black';ctx.fillRect(0,0,96,96);
 for(let i=0;i<(silk?24:48);i++){
   const x=12+random()*72,y=4+random()*42,bend=(random()-.5)*18;
   const grad=ctx.createLinearGradient(0,y,0,96);
   grad.addColorStop(0,'#0000');grad.addColorStop(.42,silk?'#fff9':'#fffb');grad.addColorStop(1,'#fff');
   ctx.strokeStyle=grad;ctx.lineWidth=(silk?1.02:.72)+random()*1.24;
   ctx.beginPath();ctx.moveTo(48+(x-48)*.7,96);
   ctx.bezierCurveTo(x-bend,69,x+bend,y+12,x+bend*.6,y);ctx.stroke();
 }
 const alphaMap=new T.CanvasTexture(canvas);alphaMap.channel=1;
 const mat=new T.MeshStandardMaterial({map:m.material.map,alphaMap,transparent:true,opacity:.67,
   depthWrite:false,side:T.DoubleSide,roughness:1});
 mat.forceSinglePass=true;
 // A hair viewed from behind still shades with the outward skin normal.
 mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace("#include <normal_fragment_begin>",
     T.ShaderChunk.normal_fragment_begin.replace("normal *= faceDirection;",""));
 };
 const p=[],n=[],colorUV=[],strandUV=[],joints=[],weights=[],idx=[];
 const v=new T.Vector3(),axis=v.clone(),side=v.clone(),point=v.clone();
 const clamp=x=>Math.min(1,Math.max(0,x));
 const raptor=name==='pip'||name==='fern';
 const face={Pepper:.35,pip:.57,fern:.266}[name]??.38;
 for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i);
   const {y,z}=v;
   let cover=Math.max(clamp((face-z)/.108)*clamp((y-.28)/.14),clamp((y-.907)/.042)*clamp((face+.34-z)/.09));
   if(raptor){
     // Use the same mask as the sculpt. Preserve the eyes, the beak
     // and the long pennaceous feathers of the two flight surfaces.
     const cheek=name==='pip'?.78:.889;
     cover=Math.max(clamp((face-z)/.134)*clamp((y-.296)/.113),
       clamp((y-cheek-.046)/.071)*clamp((face+.25-z)/.094));
     const side=Math.abs(v.x);
     cover*=name==='pip'?1-clamp((side-.147)/.158):1-.93*clamp((side-.106)/.07)*clamp((.65-y)/.085);
   }
   if(random()>cover*Math.min(1,(standalone?4800:raptor?17200:24000)/position.count)||!cover)continue;
   axis.fromBufferAttribute(normal,i).normalize();
   side.set(random()-.5,random()-.5,random()-.5).cross(axis).normalize();
   const h=cover*(silk?.014+.025*random():.026+.017*random()),base=p.length/3;
   const width=(standalone?.048:.035)*(silk?.62:1);
   for(const [u,w] of [[0,0],[1,0],[1,1],[0,1]]){
     point.copy(v).addScaledVector(axis,w*h-.004).addScaledVector(side,(u-.5)*width);
     point.z-=w*h*.47;
     if(silk)point.y-=w*h*.32*(1-Math.abs(axis.y));
     p.push(...point);n.push(...axis);colorUV.push(uv.getX(i),uv.getY(i));strandUV.push(u,w);
     for(let k=0;k<4;k++){joints.push(skinIndex.getComponent(i,k));weights.push(skinWeight.getComponent(i,k))}
   }
   idx.push(base,base+1,base+2,base,base+2,base+3);
 }
 const geo=new T.BufferGeometry();
 for(const [key,a,size] of [['position',p,3],['normal',n,3],['uv',colorUV,2],['uv1',strandUV,2],['skinWeight',weights,4]])
   geo.setAttribute(key,new T.Float32BufferAttribute(a,size));
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));geo.setIndex(idx);
 const coat=new T.SkinnedMesh(geo,mat);coat.name=name+' down';
 coat.position.copy(m.position);coat.quaternion.copy(m.quaternion);coat.scale.copy(m.scale);
 coat.frustumCulled=false;m.parent.add(coat);coat.bind(m.skeleton,m.bindMatrix);
}
