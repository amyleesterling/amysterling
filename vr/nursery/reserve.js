import {route,badgeNo,together,slot} from './itinerary.js?v=tidal1';

// One illustrated zoo property. All positions refer to the same 1500 × 1000
// survey, including the points a visitor can select with a headset controller.
// Each animal is [horizontal center, feet, width, facing right].
export const grounds=[
 {key:'prairie',name:'Fern Prairie',terrain:'Fern plain & creek',color:'#a85c08',sign:[256,120],
  animals:[[147,167,249,1],[351,144,176]],
  note:'Look for the quick runners along the creek and the rows of orange plates above the ferns.'},
 {key:'coast',name:'Amber Coast',terrain:'Coastal forest',color:'#037f8b',sign:[735,133],
  animals:[[556,175,226,1],[870,189,268]],
  note:'The Triceratops family browses above the cove. Follow Amber and her youngsters down to the sand.'},
 {key:'canyon',name:'Red Rock Canyon',terrain:'Desert & oasis',color:'#b13f23',sign:[1216,123],
  animals:[[1112,158,234,1],[1332,146,218]],
  note:'Two feathered families shelter below the sandstone cliffs. Look for the bright blue crest by the oasis.'},
 {key:'lagoon',name:'Reed Lagoon',terrain:'Marsh & open coast',color:'#1569ad',sign:[1213,418],
  animals:[[1370,462,207],[1218,487,202,1],[1049,477,215]],
  note:'Listen for the crested herd beyond the reeds. The coast road curves past a pair of Spinosaurus on the way to the bluffs.'},
 {key:'bluffs',name:'Basalt Bluffs',terrain:'Rocky woodland',color:'#635982',sign:[733,394],
  animals:[[838,463,199],[697,518,166,1],[551,473,195,1]],
  note:'Look for a flash of red crest in a sheltered canyon. Around the bend, a whole brood hides among the trees.'},
 {key:'valley',name:'Conifer Valley',terrain:'Redwood forest',color:'#286351',sign:[202,463],
  animals:[[337,488,262,1],[121,493,214,1]],
  note:'Look up to find the long neck among the treetops, then down to see Maiasaura hatchlings around their nests.'},
 {key:'delta',name:'Sailfin Delta',terrain:'Tidal river & sandbars',color:'#126474',sign:[270,706],
  animals:[[146,799,195,1],[286,748,195],[375,813,210]],
  note:'Two families wade along the reed beds. Follow the river to the next inlet and watch the sky above the water.'},
 {key:'grove',name:'Glider Grove',terrain:'Misty rainforest',color:'#498229',sign:[672,720],
  animals:[[616,806,226,1],[840,788,240]],
  note:'Follow a family of striped tails through the ferns. Across the bridge, a separate grove is home to four-winged gliders.'},
 {key:'meadow',name:'Giants’ Meadow',terrain:'Flowering meadow',color:'#9d467a',sign:[1159,700],special:'finale',
  animals:[[1103,757,240,1],[1348,732,287],[1221,812,237]],
  note:'Three giant plant eaters from Patagonia. Their bones tell us how long they might have grown. No one has found a complete skeleton of any of the three.'}
];
export const sideTrips=[
 {key:'garden',name:'Cretaceous Garden',terrain:'Botanical walk',special:'garden',color:'#bd4963',sign:[349,334],
  note:'Walk among tree ferns, cycads and conifers. Follow the dragonflies to a pond of water lilies.'},
 {key:'submarine',name:'Submarine',terrain:'Open ocean',special:'submarine',color:'#194281',sign:[160,928],
  note:'Follow the long neck of Elasmosaurus. Then dive deeper to see Mosasaurus and its sweeping tail. Both were marine reptiles.'}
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
export const stationNumber=n=>badgeNo(route[n]);
export const styles={wash:'Watercolor',model:'Miniature',night:'Night'};
export function mapStyle(){
 let saved;
 try{saved=localStorage.getItem('zoo.map')}catch{}
 for(const id of [new URLSearchParams(location.search).get('style'),saved]){
   if(Object.hasOwn(styles,id))return id;
 }
 return 'wash';
}
export function artwork(redraw,style='wash'){
 const image=new Image();image.onload=redraw;image.src='assets/brand/'+style+'.webp';
 return image;
}

// The three original paintings share this survey. The numbers follow
// the road, including the coastal stretch between stops 8 and 9.
const road=[[188,223],[397,204],[634,232],[843,239],[1079,221],[1324,272],
 [1381,414],[1249,560],[1077,549],[890,545],[730,573],[578,558],[350,580],
 [141,595],[194,801],[300,840],[427,814],[605,847],[811,814]];
export const stations=road.map(([x,y])=>[x/15,y/10]);
// The screen map has one dot per physical stop. The two adjacent
// pick targets in the VR map remain individually accessible.
const pin=n=>slot(together(route[n])[0]);
const track='M90 236 Q133 240 188 223 C252 201 275 185 397 204 S520 208 634 232 S786 251 843 239 S945 190 1079 221 S1267 208 1324 272 S1415 361 1381 414 Q1336 514 1249 560 C1130 616 1019 506 890 545 S783 555 730 573 S640 542 578 558 S480 560 350 580 S234 617 141 595 C56 583 62 692 130 729 Q159 752 194 801 Q225 848 300 840 Q380 820 427 814 C475 806 551 832 605 847 Q678 866 811 814 Q880 787 973 814 T1197 813';
const spurs={garden:'M426 208 Q460 248 365 332',submarine:'M262 839 Q238 908 159 929'};
const jeep=new Map();
function drawJeep(ctx,x,y,scale,reverse){
 // Outline stays legible against either the sandstone or dark evergreens.
 ctx.save();ctx.translate(x,y);ctx.scale(reverse?-scale:scale,scale);
 ctx.lineCap=ctx.lineJoin='round';
 const shape='M-32 -5H-26V-19H9L15 -6L30 -3L32 10H-31Z';
 const path=d=>{
   if(!jeep.has(d))jeep.set(d,new Path2D(d));
   return jeep.get(d);
 };
 const paint=(d,fill,stroke,w)=>{
   ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.fillStyle=fill;ctx.fill(path(d));ctx.stroke(path(d));
 };
 ctx.shadowBlur=9;ctx.shadowColor='#0009';
 paint(shape,'#fffdf0','#fffdf0',10);
 ctx.shadowColor='transparent';
 paint(shape,'#ffae31','#103531',4.4);
 paint('M-21 -15H-9V-5H-21Z M-4 -15H6L11 -5H-4Z','#103531','#103531',1);
 for(const dx of [-18,18]){
   ctx.beginPath();ctx.arc(dx,11,9,0,Math.PI*2);
   ctx.fillStyle='#103531';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#fffdf0';ctx.stroke();
   ctx.beginPath();ctx.arc(dx,11,3.2,0,Math.PI*2);ctx.fillStyle='#ffea9d';ctx.fill();
 }
 ctx.restore();
}
function path(ctx,d,color,width,dash=[]){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);
 ctx.stroke(new Path2D(d));ctx.setLineDash([]);
}
function drawRoad(ctx,selected,here,extras,style,small,vr){
 const dark=style==='night';
 ctx.save();ctx.lineCap=ctx.lineJoin='round';
 const width=small?1.48:1;
 path(ctx,track,dark?'#041f27ad':'#1535306b',12*width);
 path(ctx,track,dark?'#041d2a':'#fff9db',8.2*width);
 path(ctx,track,dark?'#ffe29b':'#745939',3.2*width,[5*width,9.5*width]);
 for(const [k,spur] of Object.entries(spurs))if(extras[k]){
   path(ctx,spur,dark?'#c3f4df':'#ffffff',6.4);
   path(ctx,spur,'#204740',3,[3,8]);
 }
 if(!vr)road.forEach(([x,y],j)=>{
   const a=portraits[j].area;
   const lit=selected===a;
   if(j!==pin(j)||here>=0&&j===pin(here))return;
   ctx.beginPath();ctx.arc(x,y,width*(lit?12:7.7),0,Math.PI*2);
   ctx.fillStyle=lit?a.color:'#193935';ctx.fill();
   ctx.lineWidth=lit?4.2:3;ctx.strokeStyle='#fffeec';ctx.stroke();
 });
 if(!vr&&road[here]){
   const [x,y]=road[pin(here)];
   drawJeep(ctx,x,y,small?1.85:1.3,here>=6&&here<=12);
 }
 ctx.restore();
}
export function renderPark(ctx,art,selected,here,extras,style='wash',small=false,vr=false){
 ctx.save();ctx.scale(ctx.canvas.width/1500,ctx.canvas.height/1000);
 ctx.fillStyle=style==='night'?'#071e2d':'#97bab0';ctx.fillRect(0,0,1500,1000);
 if(art.naturalWidth)ctx.drawImage(art,0,0,1500,1000);
 drawRoad(ctx,selected,here,extras,style,small,vr);
 ctx.restore();
}

export function mapPick(x,y){
 let nearest=Infinity,result;
 for(const [j,[a,b]] of stations.entries()){
   const d=Math.hypot(x-a*15,y-b*10);
   if(d<nearest&&d<79){nearest=d;result=j}
 }
 return result;
}
export function drawPark(ctx,art,selected,here){
 const zone=portraits[selected].area;
 renderPark(ctx,art,zone,here,{finale:true},'wash',false,true);
 ctx.save();ctx.scale(ctx.canvas.width/1500,ctx.canvas.height/1000);
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(const a of grounds){
   const [x,y]=a.sign;
   const w=33+a.name.length*17;
   ctx.fillStyle=a===zone?'#fff2b5':'#052720ec';
   ctx.beginPath();ctx.roundRect(x-w/2,y-26,w,52,14);ctx.fill();
   ctx.font='bold 33px sans-serif';ctx.fillStyle=a===zone?'#163624':'#fff7d6';
   ctx.fillText(a.name,x,y+1,w-20);
 }
 for(const [j,[a,b]] of stations.entries()){
   const lit=selected===j,x=a*15,y=b*10;
   ctx.beginPath();ctx.arc(x,y,34,0,2*Math.PI);
   ctx.fillStyle=lit?'#ffda80':'#09322d';ctx.fill();
   ctx.strokeStyle=lit?'#10261a':'#fff5c8';ctx.lineWidth=3;ctx.stroke();
   if(j===here){
     ctx.beginPath();ctx.arc(x,y,41,0,Math.PI*2);
     ctx.lineWidth=8;ctx.strokeStyle='#0a3027';ctx.stroke();
     ctx.lineWidth=4;ctx.strokeStyle='#87ffe8';ctx.stroke();
   }
   ctx.fillStyle=lit?'#11271e':'#fffce3';ctx.fillText(j+1,x,y+2);
 }
 ctx.restore();
}
