import {route} from './route.js?v=atlas1';

// One illustrated zoo property. All positions refer to the same 1500 × 1000
// survey, including the points a visitor can select with a headset controller.
// Each animal is [horizontal center, feet, width, facing right].
export const grounds=[
 {key:'prairie',name:'Fern Prairie',terrain:'Fern plain & creek',sign:[235,205],
  animals:[[147,167,249,1],[351,144,176]],
  note:'Look for the quick runners along the creek and the rows of orange plates above the ferns.'},
 {key:'coast',name:'Amber Coast',terrain:'Coastal forest',sign:[718,222],
  animals:[[556,175,226,1],[870,189,268]],
  note:'The Triceratops family browses above the cove. Follow Amber and her youngsters down to the sand.'},
 {key:'canyon',name:'Red Rock Canyon',terrain:'Desert & oasis',sign:[1232,196],
  animals:[[1112,158,234,1],[1332,146,218]],
  note:'Two feathered families shelter below the sandstone cliffs. Look for the bright blue crest by the oasis.'},
 {key:'lagoon',name:'Reed Lagoon',terrain:'Freshwater marsh',sign:[1170,545],
  animals:[[1273,469,248],[1058,505,241,1]],
  note:'Listen for the crested herd beyond the reeds. The coast road curves past a pair of Spinosaurus on the way to the bluffs.'},
 {key:'bluffs',name:'Basalt Bluffs',terrain:'Rocky woodland',sign:[696,558],
  animals:[[838,463,199],[697,518,166,1],[551,473,195,1]],
  note:'Three families share these rocky paths. Watch for a flash of red crest and a whole brood hiding among the trees.'},
 {key:'valley',name:'Conifer Valley',terrain:'Redwood forest',sign:[240,532],
  animals:[[337,488,262,1],[121,493,214,1]],
  note:'Look up to find the long neck among the treetops, then down to see Maiasaura hatchlings around their nests.'},
 {key:'delta',name:'Sailfin Delta',terrain:'Tidal river & sandbars',sign:[255,842],
  animals:[[146,799,195,1],[286,748,195],[375,813,210]],
  note:'Where the river meets the sea, look for long claws, a broad bill and an enormous sail above the water.'},
 {key:'grove',name:'Glider Grove',terrain:'Misty rainforest',sign:[730,849],
  animals:[[616,806,226,1],[840,788,240]],
  note:'Watch the forest floor for striped tails. Above them, a four-winged glider slips between the branches.'},
 {key:'meadow',name:'Giants’ Meadow',terrain:'Flowering meadow',sign:[1225,849],special:'finale',
  animals:[[1103,757,240,1],[1348,732,287],[1221,812,237]],
  note:'Three giant plant eaters from Patagonia. Their bones tell us how long they might have grown. No one has found a complete skeleton of any of the three.'}
];
export const sideTrips=[
 {key:'garden',name:'Cretaceous Garden',terrain:'Botanical walk',special:'garden',sign:[223,322],
  note:'Walk among tree ferns, cycads and conifers. Follow the dragonflies to a pond of water lilies.'},
 {key:'submarine',name:'Submarine',terrain:'Open ocean',special:'submarine',sign:[154,945],
  note:'Dive below the river mouth to meet two giant marine reptiles and their young.'}
];
export const lengths=[37.5,35,26];
export const titans=['Patagotitan','Argentinosaurus','Dreadnoughtus'];
const portraits=[];
for(const area of grounds){
 const start=portraits.length;
 area.animals.forEach(([x,y,width,flip],i)=>{
   const n=start+i;
   portraits.push({id:route[n]??n,x,y,width,flip,area,n});
 });
 area.residents=portraits.slice(start);
}
export const habitat=id=>portraits[route.indexOf(id)].area;
export const stations=portraits.slice(0,route.length).map(({x,y,width})=>[x/15,(y-.215*width)/10]);
export const stationNumber=n=>String(n+1).padStart(2,'0');
export function artwork(redraw){
 const image=new Image();image.onload=redraw;image.src='assets/property.webp';
 return image;
}
function sign(ctx,area,selected,here,scale){
 const [x,y]=area.sign;
 if(area.key==='garden')scale=Math.min(scale,1.31);
 const lit=area===selected;
 ctx.save();ctx.translate(x,area.key==='garden'?y-14*(scale-1):y);ctx.scale(scale,scale);
 ctx.font='bold 29px Georgia,serif';
 const w=ctx.measureText(area.name).width+42+(area===here?27:0);
 const w2=w/2;
 ctx.beginPath();ctx.roundRect(-w2,-25,w,50,12);
 ctx.shadowBlur=8;ctx.shadowOffsetY=5;ctx.shadowColor='#21160b9c';
 ctx.fillStyle=lit?'#ffe091':'#102e25f5';ctx.fill();
 ctx.shadowColor='transparent';ctx.lineWidth=lit?4:2.4;ctx.strokeStyle=lit?'#473319':'#fff0c8';ctx.stroke();
 ctx.fillStyle=lit?'#142f24':'#fffdeb';
 if(area===here){
   const x=-w2+23;
   ctx.fillStyle=lit?'#0c382b':'#ffdf83';
   ctx.beginPath();ctx.moveTo(x,16);ctx.quadraticCurveTo(x-10,4,x-10,-3);
   ctx.arc(x,-3,10,Math.PI,2*Math.PI);ctx.quadraticCurveTo(x+10,4,x,16);ctx.fill();
   ctx.beginPath();ctx.arc(x,-3,4,0,Math.PI*2);ctx.fillStyle=lit?'#ffdf83':'#092f2a';ctx.fill();
   ctx.fillStyle=lit?'#142f24':'#fffdeb';
 }
 ctx.fillText(area.name,area===here?13.5:0,1);
 ctx.restore();
}

export function renderPark(ctx,art,selected,here,extras,scale=1){
 ctx.save();ctx.scale(ctx.canvas.width/1500,ctx.canvas.height/1000);
 ctx.fillStyle='#345244';ctx.fillRect(0,0,1500,1000);
 if(art.naturalWidth)ctx.drawImage(art,0,0,1500,1000);
 ctx.textAlign='center';ctx.textBaseline='middle';
 const active=grounds.filter(area=>!area.special||extras[area.special]);
 for(const area of [...active,...sideTrips.filter(a=>extras[a.special])]){
   sign(ctx,area,selected,here,scale);
 }
 ctx.restore();
}

// Headset users choose an individual animal. Calculate distances in
// the plane of the physical map so both eyes and both hands agree.
export function mapPick(x,y){
 let nearest=Infinity,result;
 for(const [j,[a,b]] of stations.entries()){
   const d=Math.hypot(x-a*15,y-b*10);
   if(d<nearest&&d<99){nearest=d;result=j}
 }
 return result;
}
export function drawPark(ctx,art,selected,here){
 renderPark(ctx,art,portraits[selected].area,null,{finale:true});
 ctx.save();ctx.scale(ctx.canvas.width/1500,ctx.canvas.height/1000);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 33px sans-serif';
 for(const [j,[a,b]] of stations.entries()){
   const lit=selected===j,x=a*15,y=b*10;
   ctx.beginPath();ctx.arc(x,y,33,0,2*Math.PI);
   ctx.fillStyle=lit?'#ffda80':'#09322d';ctx.fill();
   ctx.strokeStyle=lit?'#10261a':'#fff5c8';ctx.lineWidth=3;ctx.stroke();
   if(j===here){
     ctx.beginPath();ctx.arc(x,y,40,0,2*Math.PI);
     ctx.lineWidth=7;ctx.strokeStyle='#0a3027';ctx.stroke();
     ctx.lineWidth=4;ctx.strokeStyle='#87ffe8';ctx.stroke();
   }
   ctx.fillStyle=lit?'#11271e':'#fffce3';ctx.fillText(j+1,x,y+2);
 }
 ctx.restore();
}
