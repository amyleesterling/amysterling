// The trail bends gently enough to keep each plant in front of a
// forward-facing visitor. Distances along the path are in metres.
import * as T from 'three';
import {V,C,TAU,batch,smooth,mix,Garden} from '../cretaceous/field.js';
import {tile,seed,terrain,economical,bloom,fernBank,evergreen,treeLine} from './landscape.js?v=horizon1';
import {depth,lake} from './garden-water.js?v=horizon1';
import {ferns,horsetails,coneBranch} from './fronds.js?v=horizon1';

const {PI,cos,sin,pow,abs,min,max}=Math;
export const track=d=>mix(1.3*sin(.262*d)-.65*sin(.403*d),1.63,smooth(d,22.83,26.15));
const offset=(x,z)=>abs(x-track(-z));
const meadow=(x,z)=>.5+.21*sin(x*.62+sin(z*.67))+.25*cos(z*.51+x*.13)+.04*sin(x*2.41+z*4);
const edge=(x,z)=>offset(x,z)+.115*sin(2*z+x*.6)+.03*cos(x*5.82-z*.84);
function level(x,z){
 const n=meadow(x,z),dst=offset(x,z),d=depth(x,z);
 const bank=smooth(dst,1,2.85)*(.055+.52*n)+smooth(dst,4,21)*n*3.8;
 const climb=smooth(max(-z-46,z-3,abs(x)-18),0,20)*(4.5+8*n);
 const trail=.018*cos(.61*z)+.017*sin(x+.37*z);
 const land=bank+climb+trail;
 return mix(land,lake-.04-.7*smooth(d,-.02,.27),smooth(d,-.105,.012));
}
function ground(x,z,h){
 const n=meadow(x,z),d=depth(x,z);
 const moss=C('#538645').lerp(C('#bcce6b'),n);
 moss.lerp(C('#858d71'),smooth(h,2.63,6));
 moss.lerp(C('#d0bc82'),smooth(d,-.19,.02));
 const w=smooth(edge(x,z),.78,1.48);
 return C('#ebcea2').multiplyScalar(1.07+.32*n).lerp(moss,w);
}
function bridge(scene){
 const wood=tile('../cretaceous/assets/bark_brown_02.jpg');
 wood.repeat.set(1.5,.64);
 const material=new T.MeshStandardMaterial({map:wood,roughness:.78});
 const shade=new T.MeshLambertMaterial({color:0x4b3724});
 const x=1.63,posts=[],boards=[],pegs=[];
 const random=seed(533);
 for(let j=0;j<28;j++){
   const d=25.86+j*.2;
   const y=.041+.005*random(),r=1.102+.136*smooth(d,29.1,30.7);
   boards.push([x,y,-d,[r*2,.12,.19],(random()-.5)*.005,j%3?'#e1ba94':'#be956c']);
   for(const s of [-1,1])pegs.push([x+s*(r-.15),y+.061,-d,[.014,.008,.014],0]);
 }
 const rope=new Garden();
 for(const side of [-1,1]){
   const a=x+side*1.058;
   for(let j=0;j<=4;j++){
     const z=-25.94-1.31*j;
     posts.push([a,-.29,z,[.097,1.774,.097],0,j%2?'#c99762':'#bc8964']);
     if(!j)continue;
     let p=V(a,.44,z);
     for(let k=1;k<=12;k++){
       const q=V(a,.44-.14*sin(PI*k/12),z+1.31*k/12);
       rope.stem(p,q,.019,.019,'#ae8051','#9a7853',6);p=q;
     }
   }
   boards.push([a,-.113,-28.53,[.14,.19,5.62],0,'#af7d49']);
 }
 batch(scene,new T.BoxGeometry(),material,boards,true);
 batch(scene,new T.CylinderGeometry(1,1.05,1,12),material,posts,true);
 batch(scene,new T.CylinderGeometry(1,1,1,7),shade,pegs);
 rope.build(scene,true);
}

// One normalised mesh per source. Far copies use the compact geometry,
// including on desktop. No second texture upload for a specimen.
function plant(data,scene,coords,props={}){
 const m=data.scene.getObjectByProperty('isMesh',true);
 const g=m.geometry;
 g.computeBoundingBox();
 const b=g.boundingBox,c=b.getCenter(V()),s=1/(b.max.y-b.min.y);
 g.translate(-c.x,-b.min.y,-c.z);g.scale(s,s,s);
 m.material.metalness=0;m.material.roughness=props.roughness??.71;
 const plots=coords.map(([x,d,h,a,col,dip=0],j)=>{
   let y=level(x,-d)-dip;
   if(j<props.bury){
     // Measure the low rim, including the downhill side of each root
     // flare. A single height at the centre can suspend half a stump.
     const samples=[],v=g.attributes.position;
     const [w,height,depth]=Array.isArray(h)?h:[h,h,h];
     for(let k=0;k<v.count;k++){
       if(v.getY(k)>.119)continue;
       const u=v.getX(k)*w,z=v.getZ(k)*depth;
       samples.push(level(x+cos(a)*u+sin(a)*z,-d+cos(a)*z-sin(a)*u)-v.getY(k)*height);
     }
     samples.sort((a,b)=>a-b);
     if(samples.length)y=min(y,samples[Math.floor(.067*samples.length)]-.085);
   }
   return [x,y,-d,h,a,col??'#ffffff'];
 });
 const group=batch(scene,g,m.material,plots,true);group.name=props.name??'';
 return group;
}

export function trail(scene,time,models){
 const random=seed(25961),r=(a,b)=>mix(a,b,random());
 // Concentrate the ground mesh on the path and the shore. Both
 // functions meet the unwarped grid at its edges with no hard seam.
 const grid={
   x:q=>.259*q+.741*q*(q/61)**2,
   z:q=>.381*q+.619*q*(q/71)**6
 };
 const groundMesh=terrain(scene,1,-17,122,142,economical?1.41:1.018,level,ground,4.63,undefined,grid);
 groundMesh.name='Garden floor';
 bridge(scene);
 const woods=[],horizon=[],roots=[],green=[],flower=[],shrubs=[],palms=[],rocks=[],reeds=[];
 for(let k=0;k<(economical?280:488);k++){
   const a=TAU*random(),d=r(34,68),x=d*sin(a),z=-19+d*cos(a);
   horizon.push([x,level(x,z)-.53,z,r(8,24),a,k%2?'#93a893':'#bbc895']);
 }
 treeLine(scene,horizon);
 for(let k=0;k<(economical?94:164);k++){
   const x=r(-27,27),z=r(-57,11);
   if(offset(x,z)<4.9||depth(x,z)>-.18)continue;
   woods.push([x,level(x,z)-.18,z,r(8.3,23),r(0,TAU),k%3?'#a3a970':'#adbeb5']);
 }
 for(const [x,d,h] of [[-2.73,14.42,12.8],[-3.6,14.78,8.7],[2.41,14.6,11.1],[3.34,13.5,16.2],
   [3.24,0,12],[-3.82,6.62,15],[-5.2,18.65,17.5],[3.6,24.8,15],[-3.6,26.3,19.2],
   [-8.93,36.54,11.8],[-7.4,44.8,15.4],[.3,49,16.5],[8.47,46.6,12],[12.8,43.15,12.08]]){
   woods.push([x,level(x,-d)-.2,-d,h,r(0,TAU),'#bccb86']);
 }
 evergreen(scene,woods);
 for(let k=0;k<(economical?1520:3190);k++){
   const x=r(-17,18),z=r(-54,6);
   const trail=edge(x,z),shore=depth(x,z);
   if(trail<1.14||shore>.033)continue;
   const n=meadow(x,z);
   const size=r(.15,.54)*(.74+.66*n);
   if(n>.32||shore>-.2)green.push([x,z,size,r(0,TAU),k%2?'#859943':'#528647']);
   if(n>.461&&k%3===1||shore>-.12&&k%2)flower.push([x,z,size*r(.55,1.17),k,k%4?'#fff1c9':'#ea93c9']);
   if(trail<2.6||n<.37||k%12)continue;
   if(k%36===0&&trail>4.22)palms.push([x,z,r(1.12,2.25),k,'#628a55']);
   else shrubs.push([x,z,r(.57,1.18),k,k%5?'#47825a':'#969d4d']);
 }
 for(let k=0;k<(economical?188:333);k++){
   const z=r(-28,2),x=track(-z)+(k%2?1:-1)*r(1.08,2.41);
   if(depth(x,z)>.0)continue;
   const a=r(0,TAU);
   green.push([x,z,r(.13,.31),a,'#799845']);
   if(k%2===1)flower.push([x,z,r(.17,.303),a,k%3?'#fff2c1':'#ffcca6']);
 }
 bloom(scene,time,level,flower);
 for(let i=0;i<35;i++){
   const a=r(0,TAU),x=2.6+12.4*sin(a),d=37.6+11.14*cos(a);
   if(d<29&&abs(x-1.63)<2.5||d>42&&abs(x-1)<2.45)continue;
   const h=r(.44,1.38);
   rocks.push([x,d,[h*1.21,h*.81,h*.87],a,'#939773',.44*h]);
 }
 for(const [x,d,h] of [[-3.61,1.28,.77],[2.22,4.83,.43],[-.64,8.59,.45],[-1.81,13.56,.386],
   [-3.31,17.88,.74],[.6,18.57,.39],[1.1,21.21,.74],[-1.6,25.07,.74],[4.64,27.84,1.15]]){
   rocks.push([x,d,[h*1.45,h*.7,h*.94],x,'#a2a67b',.28*h]);
 }
 for(let i=0;i<21;i++){
   const f=i/20,h=.38+2.96*sin(f*PI)*r(.7,1.3),x=-5.2+15*f;
   const align=Math.abs(x-1)<3;
   rocks.push([x,align?50.9:48+sin(f*7)*.92,[h*1.6,h,h],i,'#96a186',.38*h]);
 }
 // The stream comes through a notch in the far bank. A buried
 // bed of granite sits just below each waterfall lip.
 for(const [x,d,a,h,w,yaw,floor] of [
   [-1.87,47.42,3.7,4.87,3.55,1.07,-1.17],[3.58,47.88,3.21,4.63,3.82,-.32,-1.27],
   [5.373,46.34,2.68,3.68,3.47,1.1,-1.43],[-3.11,46.38,2.78,3.49,2.64,.43,-1.23],
   [-1.91,45.44,2.21,2.57,1.81,.13,-1.03],[3.23,45.73,1.98,2.88,2.3,.31,-1.15],
   [.88,47.88,3.48,3.32,1.57,.08,-1],[1.06,45.76,3.28,1.69,.96,.04,-.94],
   [-2.17,43.86,1.93,1.48,1.74,1.09,-.64],[4.36,44.46,3.12,1.94,2.42,.45,-.86],
   [-.56,44.65,1.37,1.33,1.34,1.39,-.84],[2.78,44.62,1.28,1.37,1.26,.63,-.91],
   [1.09,45.98,.71,1.44,.76,-1.02,-.61]
 ]){
   rocks.push([x,d,[a,h,w],yaw,'#7c9181',level(x,-d)-floor]);
 }
 const ledges=plant(models.rock,scene,rocks,{name:'Mossy ledges',bury:rocks.length-13});
 // Root small plants in cracks on the upward-facing ledges. This
 // pass only touches vertices from the thirteen stream rocks at load.
 const {position:seeds,normal:face}=ledges.geometry.attributes;
 const choose=seed(36862),point=V(),matrix=new T.Matrix4();
 for(let j=ledges.count-13;j<ledges.count;j++){
   ledges.getMatrixAt(j,matrix);
   for(let k=0;k<seeds.count;k++){
     if(face.getY(k)<.43||choose()>(economical?.143:.24))continue;
     const {x,y,z}=point.fromBufferAttribute(seeds,k).applyMatrix4(matrix);
     if(y<-.08||abs(x-1)<1.15||z<-51)continue;
     green.push([x,z,.14+.32*choose(),choose()*TAU,choose()<.57?'#829c48':'#357f50',y-.04]);
   }
 }
 // Spend the dense leaf geometry on plants within sight of the path.
 const near=([x,z])=>Math.abs(x)+Math.max(0,-z-34,z);
 const byPath=(a,b)=>near(a)-near(b);
 fernBank(scene,time,level,green,shrubs.sort(byPath).slice(0,economical?7:19),palms.sort(byPath).slice(0,economical?4:9));
 for(const [x,d,h] of [[4.36,3.5,4.7],[-2.2,9,3.5],[5.33,17,5.56],[-6.98,23.1,4.26],
   [7.04,26.7,3.72],[-11.05,34.68,5.34]]){
   roots.push([x,d,h,r(0,TAU),'#a99973',.21]);
 }
 plant(models.buttress,scene,roots,{roughness:.96,bury:roots.length,name:'Root flares'});
 const beds=[[2.91,8.4,1.94,.094],[-.76,7.97,1.34,1.54],[3.18,6.87,.85,-.4],
   [3.29,10.76,1.18,2.3],[-1.04,9.48,.88,-.12],[3.26,4.58,1.21,.19],[-5.09,19.45,1.32,1.6]];
 if(models.cycad)plant(models.cycad,scene,beds.slice(0,1),{name:'Cycads'});
 plant(models.smallCycad,scene,beds.slice(+!!models.cycad),{name:'Cycads'});
 const blooms=[[.164,20.33,2.68,-.14],[-3.59,19.57,2.23,.67],[-3.25,21.68,1.42,.14],
   [1.17,21.62,1.46,1.12],[-.88,5.76,1.14,.11],[2.12,2.32,1.22,.24],[4.73,26.84,1.64,.56]];
 const satin={roughness:.56,name:'Magnolia relatives'};
 if(models.magnolia)plant(models.magnolia,scene,blooms.slice(0,1),satin);
 plant(models.smallMagnolia,scene,blooms.slice(+!!models.magnolia),satin);
 const fernPlots=[[-1.34,3.62,.664],[2.52,5.47,1.06],[-1.98,4.61,1.17],[-1.65,-.28,.96],
   [-1.88,10.7,1.28],[-4.03,21.7,.92],[-3.57,23.68,1.15],[4.62,23.95,1.26],[6.63,28.41,1.07]];
 ferns(scene,time,fernPlots.map(([x,d,s])=>[x,level(x,-d)-.03,-d,s,r(0,TAU)]));
 coneBranch(scene,time,-2.73,1.09,-14.42);
 for(const [x,d] of [[-.38,26.83],[-.52,25.28],[-.69,27.54],[3.41,27.02],[-2.85,28.25],[4.15,27.72],[4.29,27.21]]){
   for(let j=0;j<(d<27&&!economical?2:1);j++){
     const X=x+r(-.46,.42),z=-d+r(-.29,.29);
     reeds.push([X,level(X,z),z,r(.65,1.15),r(0,TAU)]);
   }
 }
 horsetails(scene,time,reeds);
 // Paint contact shade onto the slope itself. No floating dark quads.
 const {position,color}=groundMesh.geometry.attributes;
 const bases=[...beds,...blooms,...fernPlots,...reeds.map(([x,,z,s])=>[x,-z,s])];
 const tint=C();
 for(let j=0;j<position.count;j++){
   const x=position.getX(j),z=position.getZ(j);
   if(abs(x)>10||z>3||z< -34)continue;
   let dark=0;
   for(const [a,d,h] of bases){
     const radius=.19+.47*h;
     dark=max(dark,1-((x-a)**2+(z+d)**2)/(radius*radius));
   }
   tint.fromBufferAttribute(color,j).multiplyScalar(1-.52*dark*dark);
   color.setXYZ(j,tint.r,tint.g,tint.b);
 }
}
