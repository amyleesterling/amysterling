// North is -Z. Keep the same order, compass and three rows of habitats
// as the illustrated zoo survey. Positions are metres from the farewell.
import {V,mix,smooth} from '../cretaceous/field.js';
import {grounds,sideTrips} from './reserve.js?v=deep1';
const {sin,cos,abs,max,min,hypot}=Math;
export const bounds={west:-3488,east:1088,north:-2432,south:704,ceiling:260};
export const meadowBounds={west:-600,east:600,north:-660,south:140};
export const sea=-.156;
const areas=[...grounds,...sideTrips];
const location=(key,id,x,y,z,icon=id)=>{
 const {name:title,color}=areas.find(a=>a.key===key);
 return {name:key,title,color,id,icon,where:V(x,y,z)};
};
export const destinations=[
 location('prairie',5,-2672,12,-1718),
 location('coast',2,-1309,1,-1774),
 location('canyon',0,146,26,-1692),
 location('lagoon',7,121,1,-1037),
 location('bluffs',8,-1168,18,-1010),
 location('valley',11,-2677,14,-957),
 location('delta',13,-2611,1,-169),
 location('grove',16,-1345,6,-182),
 location('garden','tree-ferns',-2286,1,-1284),
 location('meadow','dread',-60,0,-15,21)
];
// A clear patch for each family. Leave long sight lines between
// compatible neighbours and distinct paddocks for the predators.
export const colonies=[
 ['prairie',5,'stego','stegokid'],['prairie',1,'runner','stripe',116,26],
 ['coast',2,'frill','calf'],['coast',3,'amber','pepper',326,12],
 ['canyon',0,'crest','chick'],['canyon',4,'sorrel','pip',-332,-58],
 ['lagoon',7,'para','parakid'],['lagoon',6,'anky','ankykid',-153,9],
 ['lagoon',18,'spino','spinokid',393,9],
 ['bluffs',8,'dilo','dilokid'],['bluffs',10,'pachy','pachykid',-354,83],
 ['valley',11,'brachio','brachiokid'],['valley',12,'maia','maiakid',125,-34],
 ['delta',13,'theri','therikid'],['delta',14,'deino','deinokid',163,-42],
 ['grove',16,'sino','sinokid'],['garden','tree-ferns',null,null]
].map(([key,id,adult,young,dx=0,dz=0])=>{
 const region=destinations.find(a=>a.name===key),p=region.where;
 const water=id===18;
 const x=p.x+dx,z=p.z+dz,y=water?-1.81:p.y;
 const radius=id===11?53:id===18?45:32;
 const title=region.title;
 return {region,id,adult,young,x,z,y,radius,title,water};
});
export function nearHabitat(x,z){
 let best=Infinity,zone;
 for(const p of destinations){
   const d=(p.where.x-x)**2+(p.where.z-z)**2;
   if(d<best){best=d;zone=p}
 }
 return zone;
}
export const outer=(x,z)=>smooth(max(abs(x)-612,abs(z+260)-420),0,128);
const bump=(x,z)=>max(0,1-x*x-z*z);
// Signed distance to the coastline. The two inlets cut through the
// beach into a sheltered cove and a low, reed-filled estuary.
export function shore(x,z){
 const u=x+1195,v=z+856;
 const s=57*sin(.013*x+.011*z)+31*cos(.020*z-.035*x)+19*sin(.07*z+.045*x)+11*cos(.131*x+.04*z);
 const a=abs(u)-1718,b=abs(v)-1007;
 const land=326-hypot(max(0,a),max(0,b))-min(0,max(a,b));
 const amber=-1814-z-((x+1157)/37)**2+27*sin(.03*x);
 const lagoon=x-175-((z+1118)/16.7)**2+29*sin(.028*x);
 const delta=76-abs(x+2791+132*sin(.006*z-.61))-max(0,-322-z);
 const rill=48-abs(z+286+33*cos(.007*x))-.59*max(0,abs(x+2635)-387);
 return min(land+.69*s,-amber+.27*s,-lagoon+.41*s,-delta+.19*s,-rill+.15*s);
}
export function desert(x,z){
 return smooth(x,-781,-177)*(1-smooth(z,-1570,-1250));
}
export function evergreens(x,z){
 const ridge=sin(.023*x+.015*z)+.76*cos(.031*z-.024*x)+.4*sin(.084*x+.065*z);
 const west=1-smooth(x,-2140,-1768);
 const high=1-smooth(z,-1522,-1235);
 const valley=west*(1-high)*smooth(-z,240,720);
 const grove=(1-west)*(1-smooth(-z,180,591));
 return smooth(ridge+.94*valley+.68*grove,-.05,1.34)*(1-.89*desert(x,z));
}
function peak(x,z){
 // A broken watershed between forest, canyon, lagoon and grassland.
 const a=bump((x+1627)/699,(z+1269)/361);
 const b=bump((x+1051)/256,(z+594)/789);
 const c=bump((x-182)/724,(z+1402)/202);
 const d=bump((x+2938)/324,(z+913)/565);
 const rough=sin(.027*x+.032*z)+.51*cos(.051*x-.018*z)+.32*sin(.12*x+.041*z);
 return max(a,b,c,d)*max(0,90+29*rough+16*sin(.067*z));
}
export function islandHeight(x,z){
 const d=shore(x,z),swell=sin(.012*x+.004*z)*cos(.019*z)+.32*sin(.033*z+.012*x)+.12*cos(.079*x-.06*z);
 const sand=desert(x,z);
 const mesa=sin(.027*x-.012*z)+.72*cos(.019*z+.011*x)+.09*cos(.12*z);
 const hill=14+8*swell+5.6*sin(.029*x+.015*z)+peak(x,z)+sand*smooth(mesa,.09,.43)*49;
 const wet=max(bump((x+2624)/727,(z+183)/643),bump((x-258)/764,(z+1083)/400));
 let y=d<0?max(-21,d*.18):.076*min(d,64)+hill*smooth(d,12,144)*(1-wet*.87);
 for(const site of colonies){
   const dx=x-site.x,dz=z-site.z,limit=site.radius+65;
   if(abs(dx)>434||abs(dz)>434)continue;
   const r=hypot(dx,dz);
   // The air tour descends through a saddle instead of a vertical hole
   // in the mountainside. Keep the stream beds below it.
   if(y>site.y&&r<434)y=min(y,site.y+.32*max(0,r-57)+134*smooth(r,259,434));
   if(r<limit)y=mix(site.y,y,smooth(r,site.radius,limit));
 }
 // The sheltered marsh lies behind the open mudflat. The herd stands
 // clear of the water and the shore winds toward the sea.
 if(abs(x-121)<117&&abs(z+1071)<57){
   const pool=hypot((x-118)/81,(z+1076+5*sin(x*.076))/22);
   y=mix(-1.32,y,smooth(pool,.73,1.35));
 }
 if(abs(x+2286)<23&&abs(z+1284)<21){
   const pond=hypot((x+2286)/15,(z+1284)/12)+.069*sin(.71*x-.44*z);
   y=mix(-1.52,y,smooth(pond,.78,1.32));
 }
 return y;
}
// At this distance the island appears as a single landmass. Moving
// closer to a particular family switches to its field guide entry.
export function islandView(x,z){
 let best=Infinity,focus;
 for(const a of colonies){
   const d=(x-a.x)**2+(z-a.z)**2;
   if(d<best){best=d;focus=a}
 }
 return {site:focus,d:Math.sqrt(best)};
}
