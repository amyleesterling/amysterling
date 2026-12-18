import {sward,flats} from './sward.js?v=ginkgo1';
import {meadowView} from './herds.js?v=tidal1';
import {waterClear} from './basin.js?v=coast2';
import {standalone,modelPath} from './quality.js?v=zoo1';
import {largeGlade} from './clearing.js?v=coast2';
import {route,stopZ,bearing} from './route.js?v=tidal1';
import {additions} from './floodplain.js?v=crest1';
import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';
import {C,V,TAU,group,rand,Garden,meshes,batch} from '../cretaceous/field.js';
import {understory} from './understory.js?v=coast2';
import {crown} from '../cretaceous/botany.js?v=forest1';
const {sin,cos,abs}=Math;

// Layer curved sprays of needles around a tapering trunk. The UV rectangle
// isolates one branch in the fir atlas. Each level has a different insertion angle.
export function boughs(){
 const xyz=[],uv=[];
 const levels=standalone?31:51;
 for(let j=0;j<levels;j++){
  const t=j/levels,a=j*2.4,r=(1-.82*t)*rand(.69,1.12);
  const at=(f,s)=>{
   const w=s*r*.42,l=r*(f-.08);
   xyz.push(cos(a)*l-sin(a)*w,.28+.69*t+r*(.07*f*f-.04*abs(s)-.034*sin(f*3)),sin(a)*l+cos(a)*w);
   uv.push(.456+s*.164,.215+.337*f);
  };
  at(0,-1);at(1,-1);at(0,1);
  at(1,-1);at(1,1);at(0,1);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
function breeze(mat,time){
 mat.onBeforeCompile=s=>{
   s.uniforms.windTime=time;
   s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float gust=.026*sin(windTime*1.39+instanceMatrix[3].x*.82+position.z)+.011*sin(windTime*2.58+instanceMatrix[3].z);
    transformed.y+=gust*dot(position.xz,position.xz);
    transformed.x+=gust*position.y*.58;
   `);
 };
 return mat;
}
function shoots(g,x,y,z,h){
 const base=V(x,y,z);
 const end=V(x+rand(-.11,.11),y+h,z+.05);
 g.stem(base,end,.012,.006,'#33502d','#aac051',5);
 for(let n=1;n<6;n++){
   const node=base.clone().lerp(end,.15*n);
   for(let j=0;j<7;j++)g.blade(node,j*.898+n,.19*h*(1.3-n*.14),h*.12,.02,.009,'#2c612f','#b9ce66',2);
 }
}
export function woodland(scene,floor,bank,tile,time,focusZ){
 const scatter=understory(time,floor,bank),cover=sward(time);
 const loader=new GLTFLoader(),zones=[];
 const bark=tile('../cretaceous/assets/bark_brown_02.jpg');bark.repeat.set(1.5,5);
 const wood=new T.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.095});
 const trunk=new T.CylinderGeometry(.14,1,1,standalone?7:10,standalone?1:3),branch=boughs();
 const needles=new T.MeshLambertMaterial({map:tile('assets/needles.webp'),alphaTest:.32,side:T.DoubleSide});
 const fronds=[crown(true,true),crown(false,true)];
 const green=breeze(new T.MeshStandardMaterial({vertexColors:true,roughness:.76,side:T.DoubleSide}),time);
 const plant=async name=>{
   const path=modelPath(name);
   try{
     const model=await loader.loadAsync(path+(path===name?'.glb':'.glb?v=compact2')).catch(error=>{
       if(path===name)throw error;
       return loader.loadAsync(name+'.glb');
     });
     return meshes(model.scene);
   }catch(error){console.warn(name,error);return []}
 };
 const rocks=plant('assets/rock_moss_set_01'),logs=plant('assets/dead_tree_trunk');
 const specimens=['buttress','magnolia','cycad'].map(name=>plant('assets/'+name).then(ms=>{
   for(const m of ms){
     const g=m.geometry;g.computeBoundingBox();
     const b=g.boundingBox,c=b.getCenter(V()),size=1/(b.max.y-b.min.y);
     g.translate(-c.x,-b.min.y,-c.z);g.scale(size,size,size);
     m.material.metalness=0;m.material.roughness=name==='buttress'?.89:.49;
   }
   return ms;
 }));
 const ferns=plant('../cretaceous/assets/fern').then(ms=>ms.map(m=>{breeze(m.material,time);return m}));
 // Repeat the riverbank in short sections so distant plants can leave the draw list.
 for(let stop=-1;stop<=route.length;stop++){
   // A fixed pullout never needs trees beyond the walking and fog ranges.
   if(focusZ!=null&&abs(stopZ(stop)-focusZ)>80)continue;
   const i=route[stop]??stop;
   if(i===18)continue; // Open water between the reeds and bluffs
   const n=stop>8?stop-1:stop;
   const prairie=n<=1,coast=n===2||n===3,canyon=n===4||n===5;
   const high=n===11||n===12,jungle=n>=16,lagoon=n===6||n===7;
   const arid=canyon||prairie;
   const basalt=n>=8&&n<=10;
   const z0=stopZ(stop),far=group(scene),near=group(scene),close=group(scene);
   zones.push({z:z0-5,far,near,close});
   const stems=[],canopy=[],trees=[],cycads=[],patches=[[],[],[],[]],stones=[],debris=[],roots=new Garden();
   const forest=(x,z,h,w)=>{
     if(arid||largeGlade(x,z,w*2.5+1.35))return;
     if((lagoon||coast)&&Math.sin(z*14+x*3)>-.23)return;
     if(high){h*=1.6;w*=1.52}
     if(jungle){h*=.86;w*=1.16}
     const y=floor(x,z);
     stems.push([x,y+h*.5-.28,z,[w,h,w],rand(0,TAU),'#948675']);
     canopy.push([x,y,z,[h*.21,h,h*.21],rand(0,TAU),C('#71956c').lerp(C('#ebdfaa'),rand())]);
     if(abs(x)<17)for(let j=0;j<6;j++){
       const a=TAU*j/6+rand(-.2,.2),end=V(x+w*3*cos(a),y-.085,z+w*3*sin(a));
       roots.stem(V(x,y+w,z),end,.44*w,.035,'#493428','#736643',6);
     }
   };
   for(let j=0;j<32;j++){
     const z=z0+rand(-18,8);
     const x=j<17?rand(-23,-6):bank(z)+rand(15,25);
     forest(x,z,rand(10,23),rand(.21,.72));
   }
   const fern=(x,z,s,j)=>!canyon&&!largeGlade(x,z,s*.45)&&patches[j%4].push([x,floor(x,z)-.022,z,s*(prairie?.73:1),rand(0,TAU),prairie?'#fff89a':jungle?'#7acc93':j%3?'#d5f59b':'#a5d689']);
   const rock=(x,z,s)=>(s<.22&&!waterClear(x,z)||!largeGlade(x,z,s*.6))&&stones.push([x,floor(x,z)-.05*s,z,s,rand(0,TAU),'#b7be9a']);
   const palm=(x,z,s,tall)=>!(arid&&tall)&&!largeGlade(x,z,s*1.75)&&(tall?trees:cycads).push([x,floor(x,z)-.035,z,[s,s*rand(.89,1.13)*(jungle?1.48:1),s],rand(0,TAU),rand()>.48?'#e3db9f':'#8ab899']);
   for(let j=0;j<6;j++){
     const z=z0+rand(-17,-13),x=rand(3.2,13.4);
     if(i!==1||j===0)forest(x,z,rand(9,19),rand(.22,.64));
     if(j<3)palm(x+.54,z+1,rand(1.05,1.95),true);
   }
   for(let j=0;j<22;j++){
     const z=z0+rand(-18,8),x=j<13?rand(-6,-2.35):bank(z)-rand(.5,2.1);
     if(j%5===0)palm(x,z,rand(.68,1.7),j%2===0);
     fern(x,z,rand(1.5,4.5),j);
     if(j%3===0)rock(x,z,rand(.4,1.75));
   }
   // Frame each family in its own local coordinates. Keep a window across
   // the river for the runners and open space directly in front of the nest.
   const d=[4.5,5.65,8.65,10.8,4.62][i]||additions[i-5]?.distance||6;
   const left=sin(bearing(i)),along=cos(bearing(i));
   const local=(x,z)=>[left*(d-z)+along*x,z0-along*(d-z)+left*x];
   const width=[2.35,3.38,4.35,5.65,2.32][i]||d*.55;
   // The Triceratops turns before greeting the calf. Her tail sweeps
   // out to x=6.1 m, through the old buttress and the two slimmer stems.
   // Widen just that wing, leaving the understory and the other stops seeded alike.
   const right=i===2?7.24:width;
   for(const side of [-1,1]){
     const edge=side<0?width:right;
     const [x,z]=local(side*(edge+1.7),-2.55);
     if(x>2&&x<14&&i!==1)forest(x,z,rand(10,17),rand(.27,.56));
     const [a,b]=local(side*(edge+1.02),-1.9);
     if(a>1.8&&a<14)palm(a,b,i===1?.81:1.53,true);
     for(let k=0;k<4;k++){
       const [u,v]=local(side*(edge+rand(.1,1.5)),rand(-2.35,-.68));
       if(u<1.82||u>14)continue;
       if(k===0)palm(u,v,rand(.55,1.13),false);
       else rock(u,v,rand(.41,1.35));
     }
   }
   // Keep landmarks behind the animals and out of the Jeep corridor.
   const dry=canyon||basalt,marsh=[5,7,14,15].includes(i);
   if(i>=4&&i<18)for(let k=0;k<16;k++){
     const [x,z]=local((k/15-.5)*(width*2+2),-rand(5.2,7.8));
     if(x<2||x>14.2)continue;
     const y=floor(x,z);
     if(dry&&k%2===0&&!meadowView(x,z,2))stones.push([x,y-.2,z,[rand(1,2.6),rand(.6,2.6),1.54],rand(0,TAU),canyon?'#ffad70':'#b09e9a']);
     if(marsh&&!waterClear(x,z,.3))shoots(roots,x,y-.05,z,rand(.76,1.75));
     if([11,13,17].includes(i)&&k%3===0)forest(x,z,rand(17,25),rand(.51,.77));
     if([6,12,16].includes(i)&&k%3===0)palm(x,z,rand(1.3,2.1),true);
   }
   for(let j=0;j<(dry?12:47);j++){
     const [x,z]=local(rand(-width-1.6,width+1.6),rand(-5.4,i>4?-3.6:-1.72));
     if(x<1.85||x>14.45)continue;
     const scale=i===1?.53:i===3?.84:1;
     if(j%2===0)fern(x,z,rand(1.15,3.24)*scale,j/2);
     if(j%8===0)rock(x,z,rand(.34,1.33));
     if(j%14===0)palm(x,z,scale*rand(.48,1.26),false);
   }
   if(i===1){
     const [x,z]=local(.27,-3.25);debris.push([x,floor(x,z)-.04,z,1.35,-.38,'#ceb984']);
   }
   for(let j=0;j<76;j++){
     const z=z0+rand(-18,8),x=bank(z)-rand(.45,1.4);
     if(z<z0-2&&z>z0-14)continue;
     if(j%7===0&&!waterClear(x,z))shoots(roots,x,floor(x,z)-.05,z,rand(.37,1.15));
     if(j%5===0)rock(x,z,rand(.12,.6));
   }
   for(let j=0;j<98;j++){
     const x=rand(1.9,13),z=z0+rand(-18,8);
     if(waterClear(x,z,.12))continue;
     if(j%8===0)rock(x,z,rand(.045,.19));
     for(let k=0;k<6;k++)roots.blade(V(x,-.006,z),rand(0,TAU),rand(.04,.15),rand(.02,.11),.035,.011,'#3a5122','#abc052',3);
   }
   // The visitor circles behind the sandstone outcrop between runs.
   // Keep the running lane open on the far side of the ridge.
   if(i===10){
     for(const [u,v,w,h,angle] of [[5.99,1.98,3.06,5.15,-.13],[7.38,2.28,3.92,6.21,.09],[8.82,1.91,3.48,4.54,-.08]]){
       const [x,z]=local(u,v);
       stones.push([x,-.21,z,[w,h,1.84],angle-bearing(i),'#d6ae81']);
     }
   }
   if(i===7){
     // Stagger trees on the spit, leaving a window for the morning sky.
     // The water clearance is wide for randomly scattered trees above.
     // Here every trunk is placed along the actual ridge of the bank.
     for(const [x,h,w] of [[2.83,8,.24],[3.7,13,.37],[4.25,7,.27],[5.7,6,.19],[6.3,9,.28],[7.44,4.1,.19],
       [10.81,4.3,.17],[11.8,6.5,.2],[12.7,12,.29],[13.3,8.85,.24],[14.5,15,.41],[15.15,7.6,.24]]){
       const z=z0-18.61+.53*cos(x*.9)+.17*sin(x*7),y=floor(x,z);
       stems.push([x,y+h*.5-.32,z,[w,h,w],x,'#867a65']);
       canopy.push([x,y,z,[h*.25,h,h*.25],x,'#91a871']);
     }
     for(let j=0;j<42;j++){
       const x=2.3+.32*j,z=z0-18.3+.69*sin(j*8.63)+.29*cos(x*.9);
       const y=floor(x,z),s=1+.55*cos(j*1.8);
       if(j%3===0)stones.push([x,y-.23,z+.46,[s*1.58,1.46*s,1.36],j,'#c6b891']);
       if(j%4===0)trees.push([x,y-.32,z,1.1*s+.67,j,'#a4bb87']);
       patches[j%4].push([x,y-.12,z+.19,2*s+.4,j,'#e7e393']);
     }
     // A rocky bar where the inlet meets the river.
     for(let j=0;j<19;j++){
       const z=z0-14.9+.67*j,x=14.92+.38*cos(j*3.59),y=floor(x,z);
       const w=1.46+.67*cos(j*1.94);
       stones.push([x,y-.21,z,[2*w,w*1.63,1.53*w],j,'#bcb399']);
       if(j%3===1)cycads.push([x-.45,y-.1,z,w*.73,j,'#d4da9d']);
     }
   }
   // A belt of younger trees along the opposite shore breaks up the skyline.
   for(let j=0;!arid&&j<11;j++){
     const z=z0-17+j*2.31;
     const x=bank(z)+15+1.1*cos(j*8),y=floor(x,z),h=7+3*sin(j*5);
     if(waterClear(x,z,1.9))continue;
     stems.push([x,y+h*.5-.27,z,[.18,h,.18],j,'#857459']);
     canopy.push([x,y,z,[h*.29,h,h*.29],j,'#aec180']);
   }
   // A distant line of very tall conifers beyond the nest clearing.
   if(i===3)for(let j=0;j<10;j++){
     const x=-5.7+j*2.17,z=z0-20.8-1.53*cos(j*1.54);
     if(x>2.3||x< -2.35)forest(x,z,19+5*sin(2.73*j),.46+.21*sin(j*.74));
   }
   // Fill the gap between stops without narrowing the vehicle corridor.
   for(let j=0;!arid&&j<12;j++){
     const x=2.65+(j*7.67)%11,z=z0-18.4-4*(.5+.5*cos(2.47*j));
     if(largeGlade(x,z,1.74))continue;
     const h=9+4*sin(j*4.19+i);
     stems.push([x,h*.5-.28,z,[.29,h,.29],j,'#806953']);
     canopy.push([x,0,z,[h*.25,h,h*.25],j,'#86a17d']);
   }
   if(i>=0&&i<18){
     const places=[[],[],[]];
     if(i===3){
       // A broad, mossy bole just across the drive from Amber's nest.
       // Keep it with the middle-distance trees on a walk down the road.
       const [x,z]=local(-15.4*1.5,.2*1.5),y=floor(x,z);
       specimen(1,...local(-15.72*1.5,1.29*1.5),2.91,-.55);
       specimen(1,...local(-16.51*1.5,-.17*1.5),4.3,-1.05);
       specimens[0].then(ms=>{
         for(const m of ms)batch(near,m.geometry,m.material,[[x,y-.91,z,8.3,-.64,'#e2debd']],true).name='Scent tree';
       });
     }
     function specimen(k,x,z,h,rotation){
       if(arid&&(k!==2||prairie)||largeGlade(x,z,h*.52))return;
       if(x>1.85&&x<14.7||x< -2.25)places[k].push([x,floor(x,z)-.036*h,z,h,rotation,'#f2ebce']);
     }
     if(!arid&&![6,9,10].includes(i))specimen(0,...local(right+.71,-2.96),3.7+i*.24,.46+i);
     specimen(0,-3.6,z0-7.4,5.4,-.7);
     specimen(1,...local(-width-.54,-2.54),1.87,-.55);
     specimen(1,...local(right+.37,-1.18),1.27,-1.04);
     specimen(2,...local(right-.23,-.94),1.06,.34);
     specimen(2,bank(z0-4)-2.4,z0-6.7,1.54,.61);
     specimens.forEach((ready,k)=>ready.then(ms=>{
       if(places[k].length)for(const m of ms)batch(close,m.geometry,m.material,places[k],true);
     }));
   }
   for(let j=0;j<23;j++){
     const z=z0-15.2+j*1.04+.43*sin(j*4.36);
     const x=bank(z)+(j%2===0?-.34:14.9)+.19*cos(4.8*j);
     rock(x,z,.56+.31*cos(3.53*j));
   }
   if(!canyon)scatter(near,close,z0,local,width,i);
   if(arid||lagoon)flats(cover,near,z0,floor,prairie,canyon,(x,z)=>largeGlade(x,z,.04));
   if(canyon)for(const p of stones)p[5]='#ff8848';
   roots.build(near);
   if(stems.length)batch(far,trunk,wood,stems,true);
   if(canopy.length)batch(far,branch,needles,canopy);
   if(trees.length)batch(near,fronds[0],green,trees,true);
   if(cycads.length)batch(close,fronds[1],green,cycads,true);
   if(!canyon)ferns.then(ms=>ms.forEach((m,k)=>batch(close,m.geometry,m.material,patches[k],true)));
   rocks.then(ms=>ms.forEach((m,k)=>{
     const geo=m.geometry.clone();geo.computeBoundingBox();const box=geo.boundingBox,c=box.getCenter(V()),size=box.getSize(V());
     geo.translate(-c.x,-box.min.y,-c.z);const s=1/Math.max(size.x,size.z);geo.scale(s,s,s);
     batch(near,geo,m.material,stones.filter((p,j)=>j%ms.length===k),true).name='Stone';
   }));
   if(debris.length)logs.then(ms=>ms.forEach(m=>batch(near,m.geometry,m.material,debris,true)));
 }
 // Keep the line of sight open when a visitor steps into a plant bed.
 // Store original transforms once and restore them on return to the vehicle.
 const sight=new WeakMap(),matrix=new T.Matrix4();
 function clearView(m,x,z,target,byRiver){
   if(!m.isInstancedMesh)return;
   if(!byRiver&&m.name==='Stone'&&x>13.5)target=null;
   let state=sight.get(m);
   if(!target&&!state)return;
   const buffer=m.instanceMatrix;
   if(!state){
     if(!m.boundingSphere)m.computeBoundingSphere();
     state={base:buffer.array.slice(),hidden:new Uint8Array(m.count)};
     sight.set(m,state);
   }
   const dx=target?target.x-x:0,dz=target?target.z-z:0;
   for(let j=0;j<m.count;j++){
     const at=16*j,px=state.base[at+12]-x,pz=state.base[at+14]-z;
     const u=Math.min(.84,Math.max(0,(dx*px+dz*pz)/(dx*dx+dz*dz||1)));
     const ford=byRiver&&target&&state.base[at+12]>bank(state.base[at+14])-3.3&&
       state.base[at+12]<target.x+2&&state.base[at+14]<target.z+2&&state.base[at+14]>target.z-8;
     const hide=Number(ford||!!target && (px*px+pz*pz<3.85 || (px-u*dx)**2+(pz-u*dz)**2<1.22));
     if(hide===state.hidden[j])continue;
     state.hidden[j]=hide;
     matrix.fromArray(state.base,at);
     if(hide)matrix.elements[13]-=70;
     m.setMatrixAt(j,matrix);buffer.needsUpdate=true;
   }
   if(!target)sight.delete(m);
 }
 return (t,x,z,target,byRiver)=>{
   for(const zone of zones){
     const distance=abs(z-zone.z);
     zone.far.visible=x<100&&distance<(standalone?39:52);zone.near.visible=x<100&&distance<(standalone?20:24);zone.close.visible=x<100&&distance<19;
     if(x>100)continue;
     for(const g of [zone.far,zone.near,zone.close]){
       for(const m of g.children)clearView(m,x,z,distance<23?target:null,byRiver);
     }
   }
 };
}
