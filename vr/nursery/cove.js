import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';
import {batch,group,meshes,C,TAU} from '../cretaceous/field.js';
import {crown} from '../cretaceous/botany.js?v=forest1';
import {boughs} from './woodland.js?v=cove1';
import {sandHeight} from './coastground.js?v=cove1';
import {bluff} from './strand-rock.js?v=cove1';
import {boneBeach} from './bone-beach.js?v=cove1';

const {sin,cos,abs}=Math;
function seedRandom(seed){
 return (a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
// Real scanned, textured outcrops. The cliff faces point into the bay.
// Keep a sea channel between the headlands and leave a wide strip of sand
// along the tide line for the family, even at the ends of their routes.
export function cove(parent,rocks,wood){
 const loader=new GLTFLoader(),random=seedRandom(9169);
 const outcrops=group(parent),forest=group(parent);
 outcrops.name='Basalt shelves';forest.name='Coastal woodland';
 bluff(outcrops);
 let removed=false;
 // Keep each stand small enough for frustum culling. A single forest
 // instance batch wraps around the camera, including when facing the sea.
 function stands(parent,geometry,material,spots,cast=false,band=15){
   const groups=new Map();
   for(const spot of spots){
     const k=(spot[0]>0?'r':'l')+Math.floor(spot[2]/band);
     if(!groups.has(k))groups.set(k,[]);
     groups.get(k).push(spot);
   }
   return [...groups.values()].map(chunk=>batch(parent,geometry,material,chunk,cast));
 }
 const model=async (name,spots,cast=false,where=outcrops)=>{
   const {scene}=await loader.loadAsync('assets/'+name+'.glb');
   if(removed)return;
   for(const m of meshes(scene)){
     m.material.metalness=0;m.material.roughness=.84;
     if(m.material.map)m.material.map.anisotropy=6;
     for(const a of stands(where,m.geometry,m.material,spots,cast,90))a.name=name;
   }
 };
 const ready=Promise.allSettled([
   boneBeach(parent,loader),
   model('coastal_cliff_01',[
     [3,-1.6,49,[.81,1.15,1.7],3.07,'#b9c0a6']
   ]),
   model('coastal_cliff_02',[
     [-72,-1.07,-8,[1.13,1.1,1.19],1.24,'#d5cdc0'],
     [57,-1.28,-4,[1.46,.94,1.58],-1.21,'#dbd3ba'],
     [-45,-1.28,35.8,[1.15,1.05,1.24],1.67,'#d9d4b2'],
     [41,-2.11,29,[1.06,1.07,1.71],-1.88,'#d4ccaf']
   ]),
   model('coast_land_rocks_02',[
     [-22.5,-.26,8.61,[1.06,1.18,.78],.75,'#eadbc5'],
     [22.1,-.24,9.18,[1.3,1.33,1.05],-.81,'#eadbc5'],
     [-38.9,-.92,-15.4,[2.5,2.2,1.34],.25,'#b7ab98'],
     [52.8,-1.39,-10.2,[2.4,2.65,1.81],-.57,'#d9ccbd'],
     [-19.6,-.09,24.7,[1.45,1.06,1.97],1.92,'#e8d9b7'],
     [16.5,-.03,16.4,[1.31,1.22,1.56],-1.43,'#cec7a5']
   ],true),
   model('sand_rocks_small_01',[
     [-5.82,-.066,4.11,.78,.12,'#f7e6ce'],[5.76,-.054,4.16,.86,-.97,'#fde8d7'],
     [-16.83,-.043,7.21,.88,1.11,'#dfd4be'],[12.25,-.072,7.86,.94,.85,'#dfd4be'],
     [3.82,-.042,6.82,.64,-.7,'#e5daba'],[-5.24,-.047,8.23,.85,1.9,'#d8c6a7']
   ])
 ]).then(out=>{for(const item of out)if(item.status==='rejected')console.warn('Coast detail unavailable',item.reason)});
 // Sea stacks with rock ledges above the water, densely grouped at the
 // foot of the cliffs. Tiny shingle is flattened and rounded by the waves.
 const ledges=meshes(rocks.scene);
 ledges.forEach((r,j)=>{
   const spots=[];
   for(const side of [-1,1])for(let k=0;k<6;k++){
     const z=-random(9.4,33),x=side*(random(33,51)+.21*abs(z)),scale=random(.58,2.75);
     spots.push([x+(side>0?10:0),-.32-.42*scale,z,[scale,scale*random(.63,1.46),scale*random(1.1,2.2)],random(0,TAU),'#b8b8af']);
   }
   stands(outcrops,r.geometry,r.material,spots,false,90);
 });
 const grit=[];
 for(let i=0;i<385;i++){
   const x=random(-10,10),z=random(2.25,10.45)+.7*cos(x);
   if(abs(x+1.3+.34*z)<.64)continue;
   const r=random(.008,.068);
   grit.push([x,-.002,z,[r,r*random(.24,.53),r*random(.56,1.23)],random(0,TAU),
     C('#69503c').lerp(C('#e4d5b1'),random())]);
 }
 batch(parent,new T.IcosahedronGeometry(.91,0),new T.MeshStandardMaterial({roughness:.83,flatShading:false}),grit);
 const trunk=meshes(wood.scene)[0];
 batch(parent,trunk.geometry,trunk.material,[[14.41,-.06,8.05,1.15,-.3],[-5.6,-.04,3.59,.82,1.3],[-8.6,-.14,11,2.2,1.62]],true);
 // A forest seen in the round, including from the water. Keep the track
 // flat and open between stands of conifers, cycads and low ferns.
 const tile=url=>{
   const tex=new T.TextureLoader().load(url);
   tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
   return tex;
 };
 const bark=tile('../cretaceous/assets/bark_brown_02.jpg');bark.repeat.set(1.25,4);
 const pine=new T.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.135});
 const spray=new T.MeshLambertMaterial({map:tile('assets/needles.webp'),side:T.DoubleSide,alphaTest:.36});
 const stems=[],crowns=[],shoots=[],palms=[];
 for(let j=0;j<219;j++){
   const x=(j%2?1:-1)*random(9.42,56),z=random(x<0?25.1:18.9,45.7)+2*cos(x*.47);
   const y=sandHeight(x,z),h=random(7.3,20.1),w=h*random(.017,.04);
   stems.push([x,y+h*.5-.24,z,[w,h,w],random(0,TAU),'#afa496']);
   crowns.push([x,y,z,[h*.24,h,h*.24],random(0,TAU),C('#466458').lerp(C('#b0aa75'),random())]);
 }
 for(let j=0;j<30;j++){
   const x=random(-14,14),z=random(42.3,46.1),h=random(6.6,17),w=.029*h;
   stems.push([x,h*.5-.25,z,[w,h,w],j,'#aca28c']);
   crowns.push([x,0,z,[h*.25,h,h*.25],j,'#839057']);
 }
 const trunks=stands(forest,new T.CylinderGeometry(.14,1,1,10,3),pine,stems,true);
 stands(forest,boughs(),spray,crowns);
 const green=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.73});
 for(let j=0;j<63;j++){
   const x=(j%2?1:-1)*random(9.5,33),z=random(x<0?23.75:15.4,37.6);
   const h=random(.75,1.95);
   (j%4?shoots:palms).push([x,sandHeight(x,z)-.073,z,h,j,j%5?'#d3daa5':'#b4c9bc']);
 }
 const low=stands(forest,crown(false,true),green,shoots,false,9);
 const fronds=stands(forest,crown(true,true),green,palms,true,9);
 // The taller canopy stays visible on foot, but keep its shadow pass
 // and the lowest layer out of the draw list while facing out to sea.
 const layers=[...low,...fronds],casting=[...trunks,...fronds];
 return {ready,tick(z){
   for(const a of casting)a.castShadow=z>5;
   for(const a of layers)a.visible=z>-9;
 },dispose(){removed=true}};
}
