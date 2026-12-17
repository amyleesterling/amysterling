// A clutch at the upper edge of the tide. Paths are continuous from
// the nest to deep water, including the turns at each end.
import * as T from 'three';
import {V,TAU,group,shadow} from '../cretaceous/field.js';
import {sand,tide,coastalRandom} from './coast-plan.js?v=tide55';
import {detailRange} from './fur-light.js?v=cove50';
import {kelpie} from './kelpie.js?v=cove50';
import {Bed,C,score,cream,butter,coral,gold} from './coast-jewels.js?v=tide55';

const {sin,cos,min,max,PI,abs,hypot,atan2,exp}=Math;
const {smoothstep:s,lerp,clamp}=T.MathUtils;
const X=41.5,Z=-11.53;
const names=['Clover','Kelpie','Taffy'];
const ready='Which hatchling should show the others the way to the sea?';
const one='One tiny trail! Who wants to go next?';
const two='Two little trails. Can you help the last hatchling?';
const home='Follow them into the waves. What shall we do together?';
const trace='Look! A heart is rising out of the water.';
const dive='Down to the sea stars, then up for a breath!';
const bark='Three little noses pop up to say hello.';
const cove=(x,z)=>sand(X+x,Z+z);

// Matches the swell in coast-water, so the shell rocks with the surf.
export function tideAt(x,z,t){
 return tide+.062*sin(.49*x-1.44*z+t*1.94+.35*sin(.76*x+t*.63))
   +.023*cos(.97*x+.97*z-t*1.26)+.017*sin(z*2.22-t*1.89);
}
const crest=(x,z,t)=>tideAt(X+x,Z+z,t);
const base=i=>[[-1.11,-.253],[0,.171],[1.11,-.223]][i];
export function firstSwim(i,p){
 const [x,z]=base(i),k=i-1;
 const a=p*PI*(i===2?3:2);
 return V(x+.584*k*sin(p*PI)+.167*sin(a)+k*.402*p,0,z-4.836*p-.315*p*(1-abs(k)));
}
function nest(root,low,mat){
 const work=new Bed(),sandStone=new Bed(),r=coastalRandom(129),silk=C(0xd9975e);
 // Broken egg cups and the small chips kicked out of each nest.
 for(let i=0;i<3;i++){
   const [x,z]=base(i);
   for(const k of [-1,1]){
     const u=x+.291*k,v=z+.418+r(-.06,.04),h=cove(u,v);
     const Q=new T.Quaternion().setFromEuler(new T.Euler(.054,k*.07,k*.77));
     work.sheet(38,8,(a,b)=>{
       const w=a*TAU,m=.073+b*(1.17+.274*cos(9*w+.81)+.084*cos(6*w));
       const p=V(.116*cos(w)*sin(m),-.132*cos(m),.113*sin(w)*sin(m));
       p.applyQuaternion(Q);p.add(V(u,h+.087,v));
       return [p,cream.clone().lerp(silk,.53*(1-b))];
     },true);
     for(let n=0;n<9;n++){
       const a=r(0,TAU),d=r(.091,.221),xx=u+d*sin(a),zz=v+d*cos(a);
       work.ellipse(V(xx,cove(xx,zz)+.009,zz),V(.012,.006,r(.007,.026)),cream,6,4);
     }
   }
   // Low spirals of crushed shells, whelks and warm pink pebbles.
   for(let j=0;j<(low?29:52);j++){
     const a=r(-1.919,1.919),d=r(.293,.468),xx=x+d*sin(a),zz=z+d*cos(a);
     const y=cove(xx,zz),size=r(.014,.045);
     sandStone.ellipse(V(xx,y+.004,zz),V(size*1.38,size*.76,size),
      silk.clone().lerp(j%5?cream:coral,r(.32,.87)),7,4);
   }
 }
 for(const k of [-1,1]){
   for(let j=0;j<5;j++){
     const x=k*(1.73+j*.228),z=r(-.431,.922);
     const h=cove(x,z),a=r(.056,.144);
     const tint=[coral,cream,butter,C(0x86b9ee),C(0xf6b38a)][j];
     for(let m=0;m<5;m++)work.tube(t=>{
       const b=k*.72+1.257*m;
       return V(x+cos(b)*t*a,h+.022+.03*(1-t),z+sin(b)*t*a);
     },t=>.039-.032*t,tint,cream,7,8);
   }
 }
 work.build(root,'First morning eggshells',mat.shell);
 sandStone.build(root,'Shell grit',mat.wood);
}
function prints(root,i){
 const patch=new Bed();
 const tawny=C(0x985c3e),tint=C(0xf7cc91);
 // A short swept crescent for every alternate front strike.
 for(let j=0;j<12;j++){
   const p=.038+.0455*j,v=firstSwim(i,p);
   const dir=firstSwim(i,p+.004).sub(v).normalize(),k=j%2?1:-1;
   patch.sheet(8,3,(a,b)=>{
     const down=(a-.5)*.149,side=k*(.296+.13*sin(a*PI)+.039*(b-.5));
     const u=v.x-dir.z*side+dir.x*down,z=v.z+dir.x*side+dir.z*down;
     const light=b<.51?s(b,0,.39):s(1-b,0,.36);
     return [V(u,cove(u,z)+.017+.004*light,z),tint.clone().lerp(tawny,.62*light)];
   });
 }
 const draw=patch.build(root,'Crescent tracks',new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));
 return p=>{
   const n=min(12,max(0,Math.floor((p-.071)/.0455)+1));
   draw.geometry.setDrawRange(0,8*3*6*n);draw.visible=n>0;
 };
}
function rings(root,low){
 const count=low?30:57;
 const little=new T.IcosahedronGeometry(1,0);
 const material=new T.MeshBasicMaterial({color:0xfff5c9,transparent:true,opacity:.86,depthWrite:false});
 const spray=new T.InstancedMesh(little,material,count*3);
 spray.name='Shore foam';spray.frustumCulled=false;spray.renderOrder=4;root.add(spray);
 const p=V(),d=V(),m=new T.Matrix4(),q=new T.Quaternion();
 function tick(family,t){
   let n=0;
   for(const [i,kid] of family.entries()){
     if(!kid.splash)continue;
     const {x,z}=kid.mesh.position;
     for(let k=0;k<count;k++){
       const age=(k*.61804+t*1.728)%1,a=2.4*k;
       const r=.118+.187*age+.025*sin(a*3.1);
       const s=.022*sin(PI*age)*kid.splash;
       const u=x+r*sin(a),v=z+r*cos(a);
       p.set(u,crest(u,v,t)+.025+.125*age*(1-age),v);d.set(s*1.483,s,s);
       spray.setMatrixAt(n++,m.compose(p,q,d));
     }
   }
   spray.count=n;spray.visible=!!n;
   spray.instanceMatrix.needsUpdate=!!n;
 }
 return tick;
}
// Seventy-two dots drawn in turn by the three swimmers.
function wishes(root){
 const g=new T.OctahedronGeometry(.038,0);
 const m=new T.MeshStandardMaterial({color:0xfff9f1,emissive:0x612642,metalness:.225,roughness:.147});
 const stamp=new T.InstancedMesh(g,m,72),q=new T.Quaternion(),scale=V(),matrix=new T.Matrix4();
 stamp.name='Heart on the tide';stamp.renderOrder=5;stamp.frustumCulled=false;
 const colors=[0xff64a9,0xffac68,0xffe867,0x95ffd0,0x72e9ff,0xb5b6ff,0xff99ef,0xff64a9].map(C);
 for(let i=0;i<72;i++)stamp.setColorAt(i,colors[Math.floor(i*7/72)].clone().lerp(colors[1+Math.floor(i*7/72)],i*7/72%1));
 const path=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(72*2*3),3);
 const shades=new Float32Array(positions.array.length),idx=[];
 for(let i=0;i<72;i++){
   let a=2*i,b=(a+2)%144;idx.push(a,b,a+1,a+1,b,b+1);
   const c=C(0xffffff);stamp.getColorAt(i,c);
   c.toArray(shades,a*3);c.clone().multiplyScalar(.719).toArray(shades,(a+1)*3);
 }
 path.setIndex(idx);path.setAttribute('position',positions);
 path.setAttribute('color',new T.BufferAttribute(shades,3));
 const silk=new T.Mesh(path,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false}));
 silk.frustumCulled=false;silk.renderOrder=4;silk.name='Iridescent wake';root.add(silk);
 root.add(stamp);
 function beat(t,age){
   silk.visible=stamp.visible=age>0&&age<12.483;
   if(!stamp.visible)return;
   const count=min(24,Math.ceil(4.102*age)),size=1-s(age,10.49,12.483),rise=s(age,4.82,7.307);
   for(let i=0;i<count;i++)for(let k=0;k<3;k++){
     const p=heart((i+k*24)/72);
     const j=i+24*k;
     const depth=-p.z-6.692;
     p.y=lerp(crest(p.x,p.z,t)+.123+.042*sin(t*4+i*.742),1.041+depth*.684+.045*sin(t*2.84),rise);
     p.z+=rise*(depth+.14);
     p.x*=1-.29*rise;
     const tangent=heart((j+1)/72).sub(heart((j-1)/72)).normalize();
     const width=.046*size;
     positions.setXYZ(2*j,p.x+tangent.z*width,p.y+width*tangent.x*rise,p.z-tangent.x*(1-rise)*width);
     positions.setXYZ(2*j+1,p.x-tangent.z*width,p.y-width*tangent.x*rise,p.z+tangent.x*(1-rise)*width);
     scale.setScalar((1+.324*sin(7*t+i))*size);scale.y*=1.18;
     stamp.setMatrixAt(i*3+k,matrix.compose(p,q,scale));
   }
   stamp.count=3*count;stamp.instanceMatrix.needsUpdate=true;
   positions.needsUpdate=true;silk.visible=age>5.833;
   silk.material.opacity=.92*size*s(age,5.833,6.42);
 }
 return beat;
}
function heart(u){
 const a=u*TAU;
 return V(1.885*sin(a)**3,0,-6.692-.078*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)));
}


function swimmer(i,age,song,dt){
 const p=firstSwim(i,1);
 const frequency=.982+.094*i;
 p.x+=sin(age*frequency+.17*i)*.273;
 p.z-=.713+.464*cos(age*.884+i*.347);
 if(song==='heart'&&dt>=-1.64&&dt<=10.17){
   const a=s(dt,-1.64,0)*(1-s(dt,8.279,10.167));
   const loop=clamp(dt/5.883,0,1)*(1-s(dt,5.886,8.429));
   p.lerp(heart((i-1+loop)/3),a);
 }
 if(song==='dive')p.z-=s(dt,-.72,1.85)*(1-s(dt,3.85,6.12))*3.817;
 return p;
}
const march=age=>s(age,1.135,8.631);
const travel=(i,age,song,dt)=>{
 const p=firstSwim(i,march(age));
 if(age>6.13)p.lerp(swimmer(i,age,song,dt),s(age,6.13,9.183));
 return p;
};
export function turtleCove(parent,low,mat,source){
 const root=group(parent,X,0,Z);root.name='Turtle Cove';
 nest(root,low,mat);
 const foam=rings(root,low),beat=wishes(root);
 const family=names.map((name,i)=>{
   const turtle=kelpie(root,source,i);
   const size=[1.08,1.202,1.03][i];
   turtle.mesh.scale.setScalar(size);
   return {...turtle,name,scale:size,marks:prints(root,i),splash:0,
     departed:Infinity,pat:-100,shade:shadow(root,0,0,0,.894*size,.632*size,.429)};
 });
 let ahead='',entry=-Infinity,reset=-Infinity,greeting=-99,found=0,prompt=ready;
 const speak=(text,hz,notes)=>score(root,text,hz,notes);
 const greet=t=>{
   greeting=t;
   return {...speak(bark,523,[1,1.26,1.5]),game:false};
 };
 const pet=(i,t)=>{
   const k=family[i];k.pat=t;
   return speak(names[i]+' waves a flipper!',[392,494,587][i],[1,1.25,1.5,1.25]);
 };
 function choose(i,t){
   if(i<0||i>2)return;
   const k=family[i];
   if(found===3){
     if(i===2){
       reset=t;found=0;ahead='';prompt=ready;
       for(const kid of family)kid.departed=Infinity;
       return speak(ready,349,[1,1.5,2]);
     }
     entry=max(t+(i?.748:1.643),...family.map(b=>b.departed+10.839));ahead=i?'dive':'heart';
     prompt=i?dive:trace;
     return speak(prompt,i?440:587,i?[1.5,1.26,1,.75,1]:[1,1.26,1.5,2,1.5,2]);
   }
   if(Number.isFinite(k.departed))return pet(i,t);
   k.departed=t;found++;
   prompt=[ready,one,two,home][found];
   return speak(prompt,[392,494,587][i],found===3?[1,1.26,1.5,2,2.5]:[1,1.26,1.5]);
 }
 function tick(t,eye){
   root.visible=root.position.distanceToSquared(eye)<(low?28:42)**2;
   if(!root.visible)return;
   const distance=hypot(eye.x-X,eye.z-Z);
   detailRange(source.geometry,distance>(low?5.4:8.3));
   let allAtSea=true;
   for(const [i,k] of family.entries()){
     const dash=t-k.departed,atSea=dash>7.95,dt=t-entry;
     if(!atSea)allAtSea=false;
     const age=max(0,dash),p=march(age),crawl=s(age,.54,1.14)*(1-s(age,6.2,7.78));
     const recent=age>0&&age<1.1?sin(PI*age/1.1):0;
     const attention=max(0,1-abs(t-greeting-.163*i-.676)*1.46,1-abs(t-k.pat-.461)*1.73);
     const stage=travel(i,age,ahead,dt),next=travel(i,age+.037,ahead,dt+.037);
     const {x,z}=stage,u=X+x,v=Z+z;
     const y=cove(x,z),surf=crest(x,z,t);
     const swimming=s(surf-y,.067,.245),moving=s(age,.06,1.23);
     const beat=age<=0?0:age*6.11;
     const phase=1.4*i+1.538*t+beat-3.761*max(0,age-6.17);
     const stroke=swimming+max(recent,attention,.88*crawl,.1)*(1-swimming);
     const heading=(1-i)*.277+.116*sin(1.553*t+i);
     let azimuth=atan2(next.x-x,next.z-z);
     if(age<1.4)azimuth=i===0?-3.43:3.12;
     const yaw=lerp(heading,azimuth,moving);
     // Follow the slope under the breast. Water lifts the paddles
     // before the shell leaves the sand. A dive starts in the deep.
     const dx=(cove(x+.217,z)-cove(x-.217,z))/.434;
     const dz=(cove(x,z+.217)-cove(x,z-.217))/.434;
     const slope=sin(yaw)*dx+cos(yaw)*dz;
     const roll=cos(yaw)*dx-sin(yaw)*dz;
     const diving=ahead==='dive'?s(dt-.204*i,.11,1.931)*(1-s(dt-.204*i,3.112,4.754)):0;
     const pitch=lerp(-Math.atan(slope)-.097*attention-.063*recent-.028*crawl*cos(2*phase),
         .073+.093*sin(phase)+.357*sin(diving*PI)*(dt<2?1:-1),swimming);
     const waterY=surf-(.201+diving*.596)*k.scale+.036*sin(phase)-.016*cos(.917*t+i);
     const height=max(y+.004+.006*crawl+.009*attention,waterY);
     k.mesh.position.set(x,height,z);k.mesh.rotation.set(pitch,yaw,
         lerp(Math.atan(roll)+.036*crawl*sin(phase),.052*cos(phase+.71),swimming),'YXZ');
     const seed=s(t-reset,.098*i,.54+.098*i);
     k.mesh.scale.setScalar(k.scale*max(.001,seed));
     const look=lerp(atan2(eye.x-u,eye.z-v)-heading,.89*sin(t*.967+i),moving);
     k.pose(phase,swimming,look,stroke);
     k.splash=swimming*(1-s(diving,0,.48))*(.64+.36*cos(phase));
     k.shade.position.set(x,y+.021,z);k.shade.rotation.set(-PI*.5-Math.atan(dz),0,Math.atan(dx),'ZXY');
     k.shade.scale.set(.864*k.scale*seed,.762*k.scale*seed,1);
     k.shade.material.opacity=.5*seed*(1-swimming);
     k.shade.visible=swimming<.981;
     k.marks(p);
   }
   if(allAtSea&&distance>3.3)detailRange(source.geometry,true);
   foam(family,t);beat(t,ahead==='heart'?t-entry:-111);
 }
 function touch(ray,t){
   if(!root.visible)return;
   for(const [i,k] of family.entries()){
     const d=ray.ray.distanceSqToPoint(k.mesh.getWorldPosition(V()));
     if(d>.504||!ray.intersectObject(k.mesh,false)[0])continue;
     return found===3?pet(i,t):choose(i,t);
   }
 }
 const gamePlay={
   title:'First swim',choose,get prompt(){return prompt},
   framing(t,aspect){
     const last=Math.max(...family.map(k=>k.departed));
     const far=s(t-last,1.682,7.942);
     const sky=ahead==='heart'?s(t-entry,3.87,6.648)*(1-s(t-entry,10.01,12.654)):0;
     return {zoom:1+far*(aspect<.78?.639:.832),turn:far*(.11+sky*.098)};
   },
   get choices(){return found===3?['Make a heart','Deep dive','Play again']:names}
 };
 return {root,tick,touch,gamePlay,family,greet,blocked:()=>false};
}
