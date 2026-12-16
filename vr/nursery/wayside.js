import * as T from 'three';
import {group,texture,batch} from '../cretaceous/field.js';
import {pullouts,roadZ} from './route.js?v=tidal1';
import {grade,lane,heading,bridgeZ,bridgeX} from './road.js?v=flight1';
import {water} from './currents.js?v=tidal1';
import {habitat} from './reserve.js?v=deep1';

function lumber(){
 let seed=43197;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const map=texture(512,128,c=>{
   c.fillStyle='#926239';c.fillRect(0,0,512,128);
   for(let i=0;i<1250;i++){
     const y=random()*128,f=random()*.05,x=random()*570-133,r=random()*239;
     c.lineWidth=.38+random()*1.25;
     c.strokeStyle=random()<.43?'#52210d3a':'#ffe5b522';
     c.beginPath();
     for(let a=x;a<x+r;a+=3)c.lineTo(a,y+1.3*Math.sin(f*a)+.4*random());
     c.stroke();
   }
   for(const y of [0,127]){
     c.fillStyle='#140a079c';c.fillRect(0,y,512,1);
   }
 });
 map.anisotropy=4;
 return new T.MeshStandardMaterial({map,roughness:.83,bumpMap:map,bumpScale:.04});
}

// One atlas, indexed by visitor number. Use short labels and high
// contrast lettering for the couple of seconds a sign is in view.
function signAtlas(stops,homeward=false){
 const w=512,h=149;
 const map=texture(w*3,h*6,c=>{
   pullouts.forEach((ids,n)=>{
     const id=ids[0],pair=ids.length>1;
     c.save();c.translate((n%3)*w,Math.floor(n/3)*h);
     c.fillStyle='#123d35';c.fillRect(0,0,w,h);
     c.strokeStyle='#cbab63';c.lineWidth=3;c.strokeRect(8,8,w-16,h-16);
     c.font='bold 53px Georgia';c.fillStyle='#ffe1a0';
     c.fillText(String(n+1).padStart(2,'0'),25,92,69);
     c.fillRect(104,32,2,85);
     c.fillStyle='#fff8e0';c.font=pair?'bold 31px Georgia':'bold 36px Georgia';
     ids.forEach((guest,j)=>c.fillText(stops[guest].title,125,pair?49+34*j:71,348));
     c.fillStyle='#edd38a';c.font='600 20px sans-serif';
     c.fillText(habitat(id).name.toUpperCase(),126,pair?115:107,295);
     const a=homeward?478:456,b=homeward?456:478;
     c.beginPath();c.moveTo(a,89);c.lineTo(b,100);c.lineTo(a,110);c.fill();
     for(const x of [18,494])for(const y of [20,129]){
       c.fillStyle='#b29763';c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill();
     }
     c.restore();
   });
 });
 map.anisotropy=4;
 return new T.MeshBasicMaterial({map,color:0xf6edda});
}

export function wayside(parent,stops){
 const wood=lumber(),box=new T.BoxGeometry(),post=new T.CylinderGeometry(.085,.106,1,8);
 const bed=group(parent,bridgeX,0,bridgeZ),details=[],piers=[],bolts=[];
 bed.name='Timber crossing';
 const choices=['#e0d7c7','#faf0e3','#eae0d9','#f2e9d1','#c7c1aa'];
 for(let j=0;j<36;j++){
   const z=-4.55+.26*j;
   details.push([0,.226,z,[3.92,.124,.257],0,choices[j*7%5]]);
   for(const side of [1,-1])bolts.push([side*1.49,.287,z,[.28,.014,.28],0]);
 }
 for(const s of [-1,1]){
   for(const y of [.405,.77,1.142]){
     details.push([s*1.91,y,0,[9.48,.115,.092],Math.PI/2,'#aea497']);
   }
   details.push([s*1.49,.024,0,[9.8,.3,.219],Math.PI/2,'#736554']);
   for(let j=0;j<=5;j++){
     piers.push([1.87*s,-.134,-4.5+j*1.8,[1.26,2.81,1.26],0,'#ad9d88']);
   }
 }
 batch(bed,box,wood,details,true);
 batch(bed,post,wood,piers,true);
 batch(bed,post,new T.MeshStandardMaterial({color:0x493f36,metalness:.45,roughness:.53}),bolts);
 const channel=group(parent);
 const pool=water(parent,channel,-2,[]);
 const face=signAtlas(stops);
 const boards=pullouts.map(([id],j)=>{
   const z=roadZ(id)+3.9,x=lane(z)-2.61;
   const root=group(parent,x,grade(z),z);
   root.name='Marker '+(j+1);
   root.rotation.y=heading(z)*.47+.53;
   const sign=new T.PlaneGeometry(2.15,.68);
   const uv=sign.attributes.uv;
   for(let k=0;k<uv.count;k++){
     uv.setXY(k,(uv.getX(k)+j%3)/3,(uv.getY(k)+5-Math.floor(j/3))/6);
   }
   const front=new T.Mesh(sign,face);
   front.position.set(0,1.395,.106);root.add(front);
   batch(root,box,wood,[[0,1.395,0,[2.23,.743,.197],0,'#e0d1b8'],
     [-.692,.62,-.107,[.156,1.856,.16],0,'#938379'],[.692,.62,-.107,[.156,1.856,.16],0,'#938379']],true);
   const reverseZ=roadZ(pullouts[j].at(-1))-3.9;
   return {root,front,z,reverseZ};
 });
 let returning=false,other;
 return (t,x,z,homeward=false)=>{
   if(returning!==homeward){
     returning=homeward;
     if(homeward)other??=signAtlas(stops,true);
     for(const b of boards){
       const s=homeward?b.reverseZ:b.z;
       b.root.position.set(lane(s)-2.61,grade(s),s);
       b.root.rotation.y=heading(s)*.47+(homeward?Math.PI-.53:.53);
       b.front.material=homeward?other:face;
     }
   }
   for(const {root} of boards)root.visible=x<30&&Math.abs(root.position.z-z)<24;
   bed.visible=channel.visible=x<34&&Math.abs(bridgeZ-z)<34;
   if(channel.visible)pool.tick(t);
 };
}
