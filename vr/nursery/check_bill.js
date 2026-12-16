// Run one complete wet and dry circuit, including calls during both dips.
// The lower edge is a measured vertex in Jaw’s local frame on each LOD.
import {build} from './families.js?v=tidal1';
import {roadZ,shoulder} from './route.js?v=tidal1';
import {line} from './basin.js?v=tidal1';
import {floor} from './riverbed.js?v=tidal1';
import {Vector3,Quaternion} from 'three';

const scene=await build(14),eye=new Vector3(shoulder(14),1.93,roadZ(14));
const actors=scene.root.children.filter(a=>a.getObjectByName('Skull'));
const bind=new Quaternion(0,Math.SQRT1_2,Math.SQRT1_2,0);
const assert=(ok,s)=>{if(!ok)throw Error('Deinocheirus '+s)};
assert(actors.length===2,'expected two bills');
const bills=actors.map(actor=>{
 const jaw=actor.getObjectByName('Jaw'),skull=actor.getObjectByName('Skull');
 assert(jaw?.parent===skull,'missing mandibular joint');
 // A mobile simplification that crosses UV islands can connect unrelated
 // parts of the atlas. The original triangles span at most .074 in UV.
 const {index,attributes:{uv}}=actor.getObjectByProperty('isSkinnedMesh',true).geometry;
 for(let j=0;j<index.count;j+=3){
   for(let k=0;k<3;k++){
     const a=index.getX(j+k),b=index.getX(j+(k+1)%3);
     assert(Math.hypot(uv.getX(a)-uv.getX(b),uv.getY(a)-uv.getY(b))<.15,'stretched UVs');
   }
 }
 const naris=actor.userData.young?[-.071,.231,.048]:[-.11,.26,.041];
 return {actor,skull,jaw,nostril:new Vector3(...naris),tip:new Vector3(...jaw.userData.contact),
   toes:['L','R'].map(side=>actor.getObjectByName('Hind'+side+'Toes')),pads:[new Vector3(),new Vector3()],
   entries:0,drains:0,wet:false,gape:0,slip:0,depth:0};
});
try{
 scene.arrive(0);
 for(let j=0;j<750;j++){
   const t=j/30;
   if(j===139||j===268||j===518)scene.chirp(t);
   scene.tick(t,1/30,t,eye);
   for(const b of bills){
     const {jaw,skull}=b;
     const lower=jaw.localToWorld(b.tip.clone()),nose=skull.localToWorld(b.nostril.clone());
     const upper=jaw.getWorldPosition(new Vector3()).sub(lower);
     const gape=jaw.quaternion.angleTo(bind);
     b.gape=Math.max(b.gape,gape);
     assert(nose.y>line+.09,'submerged nostril');
     const wet=lower.y<line;
     if(wet){
       if(!b.wet){b.entries++;assert(gape>.18,'closed before touching water')}
       b.depth=Math.max(b.depth,line-lower.y);
       assert(lower.y>floor(lower.x,lower.z)+.065,'bill struck the bottom');
       const angle=Math.asin(upper.y/upper.length());
       assert(angle>.47&&angle<1.2,'excessive downward angle');
     }
     b.wet=wet;
     const shift=b.toes.map((toe,k)=>{
       const pos=toe.getWorldPosition(new Vector3()),d=b.pads[k].distanceTo(pos);
       b.pads[k].copy(pos);return d;
     });
     if(j)b.slip=Math.max(b.slip,Math.min(...shift));
     for(const v of scene.voices){
       if(v.sound!=='spill'||Math.hypot(v.pos.x-lower.x,v.pos.z-lower.z)>.02)continue;
       assert(!wet&&gape<.05,'spill without a closed, lifting bill');
       b.drains++;
     }
   }
 }
 for(const b of bills){
   const count=b.actor.userData.young?1:2;
   assert(b.entries===count&&b.drains===count,'unexpected number of sips');
   assert(b.gape>.23&&b.gape<.31&&b.depth>.023,'jaw did not open into water');
   assert(b.slip<.001,'feet slipping while drinking');
   console.log(b.actor.userData.young?'Chick':'Parent',b.entries,'sips, max depth',b.depth,'max slip',b.slip);
 }
}finally{scene.dispose?.()}
