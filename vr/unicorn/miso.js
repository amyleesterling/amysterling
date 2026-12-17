// The little sea otter at Starfish Pools. The animal was sculpted in a
// three-quarter seated pose. Local origins are measured on the bind mesh.
import * as T from 'three';
import {animal} from './fur-light.js?v=cove50';
import {Bed,V,C,PI,TAU,group,cos,sin,max,s,clamp,gold,butter,aqua,cream,navy,lagoon} from './coast-jewels.js?v=tide55';
const mm=.000686;

// Slide a tiny cowrie and turquoise beads onto a braided silk cord.
function beads(mesh,b,low){
 // The left shoulder is higher and the back of the neck moves with
 // the head. The thread follows the measured, asymmetric neckline.
 const radii=[390,386,386,376,375,391,413,429,441,418,401,378,366,358,352,347,347,348,
    347,350,352,359,357,366,377,383,398,431,454,458,462,443,417,399,397,401];
 const anchors=radii.map((r,i)=>{
   const a=TAU*i/36,h=cos(a);
   return V(r*sin(a),947+146-118*h-61*h*h,r*h-42).multiplyScalar(mm);
 });
 const cord=new T.CatmullRomCurve3(anchors,true,'catmullrom');
 const work=new Bed();
 work.tube(t=>cord.getPoint(t),.0052,navy,lagoon,6,76);
 for(let i=0;i<36;i++){
   const p=anchors[i],size=i%3?.012:.018;
   work.ellipse(p,V(size,size,size),i%3?cream:aqua,low?8:12,low?5:8);
   if(i%3===0)work.ellipse(p.clone().add(V(0,.002,.003)),V(size*1.19,size*.51,size),gold,10,6);
 }
 const geo=work.geometry(),indices=[],weights=[],q=V();
 // Weights of the local coat along the strand at 30-degree intervals.
 const chest=[.907,.917,.867,.74,.55,.36,.29,.22,.16,.16,.42,.735,.907];
 const head=[0,0,0,.05,.13,.28,.36,.45,.55,.5,.12,.01,0];
 const joints=[b.Chest,b.Neck,b.Head];
 const skel=new T.Skeleton(joints,joints.map(j=>{
   const origin=V();
   for(;j!==mesh;j=j.parent)origin.add(j.position);
   return new T.Matrix4().makeTranslation(-origin.x,-origin.y,-origin.z);
 }));
 for(let i=0;i<geo.attributes.position.count;i++){
   q.fromBufferAttribute(geo.attributes.position,i);
   const a=(Math.atan2(q.x,q.z+42*mm)*12/TAU+12)%12,k=Math.floor(a);
   const c=T.MathUtils.lerp(chest[k],chest[k+1],a-k),h=T.MathUtils.lerp(head[k],head[k+1],a-k);
   indices.push(0,1,2,0);weights.push(c,1-c-h,h,0);
 }
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 const opal=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.251,metalness:.127,clearcoat:.509});
 const necklace=new T.SkinnedMesh(geo,opal);
 necklace.name='Sea pearls';necklace.frustumCulled=false;
 mesh.add(necklace);necklace.bind(skel,new T.Matrix4());
 const hook=group(b.Chest,0,.085,.232);
 const shell=new Bed();
 for(let i=-4;i<=4;i++){
   const a=i*.213;
   shell.tube(t=>V(.062*sin(a)*t,-.011-.061*cos(a)*t,.013+.012*cos(a)*sin(PI*t)),
      t=>.005+.005*t,aqua,i%2?C(0x319fb8):C(0x208485),8,10);
 }
 shell.ellipse(V(0,-.011,.026),V(.016,.016,.016),butter,16,9);
 shell.build(hook,'Turquoise cockle',opal);
 return (t,joy,forage)=>{
   hook.rotation.set(-.13-.16*forage-.051*cos(4*t),.19*sin(6*t)*joy,.14*sin(3.6*t));
 };
}
function whiskers(snout,low){
 const tint=C(0x91653e),milk=C(0xffe3ce),all=[];
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.503});
 for(const k of [-1,1]){
   const w=new Bed();
   const groupAt=group(snout,(52+k*134)*mm,(-19+k*41)*mm,(111-41*k)*mm);
   groupAt.rotation.z=.243;
   for(let i=-2;i<=2;i++){
     w.tube(t=>V(k*(.158+.021*cos(i*2.1))*t,.0081*i+(.024*i-.026)*t*t+.021*sin(PI*t),
         -.032+.061*sin(2.66*t)-.046*k*t),t=>.00042+.00149*(1-t),tint,milk,low?3:5,low?8:14);
   }
   w.build(groupAt,'Whiskers',mat);all.push(groupAt);
 }
 return (t,curl)=>{
   for(const [i,w] of all.entries())w.rotation.x=.077*sin(t*7.31+i)+curl*(.31+.24*cos(12*t+i));
 };
}

export function miso(parent,source,low = false){
 const {mesh,b}=animal(parent,source,'Miso',0xfffaf6,true);
 const fitting=group(b.Head,-86*mm,595*mm,-8*mm);
 fitting.rotation.set(-.025,.232,.248,'ZXY');
 const skull=group(fitting,0,-.279,0);
 const neck=beads(mesh,b,low),tickle=whiskers(b.Snout,low);
 let last=NaN,gaze=0;
 function pose(t,action='rest',age=99,look=0){
   const e=action==='rest'?0:s(age,0,.442)*(1-s(age,1.76,2.314));
   const u=action==='hop'?clamp((age-.242)/.669,0,1):0;
   const hop=4*u*(1-u),gather=action==='hop'?s(age,0,.167)*(1-s(age,.167,.308))+s(age,.826,.943)*(1-s(age,.949,1.163)):0;
   const clap=action==='clap'?e:0,wave=action==='wave'?e:0,pet=action==='pet'?e:0;
   const dig=action==='dig'?e:0;
   const joy=max(hop,clap,wave,pet);
   const pulse=sin(t*2.55),chirp=clap*.5*(1+cos(14*age))+.26*wave*(1+sin(9*age));
   const aim=clamp(look,-.69,.7);
   gaze+=(aim-gaze)*(Number.isFinite(last)?1-Math.exp(-4.65*clamp(t-last,.001,.551)):1);last=t;
   b.Root.position.y=.192*hop;
   b.Seat.rotation.set(-.016*joy,.027*gaze,.013*wave);
   b.Spine.rotation.set(.011+.013*pulse+.129*gather-.063*joy+.131*dig,.045*gaze,.031*wave);
   b.Chest.rotation.set(.004+.017*pulse-.06*joy+.102*dig,.071*gaze+.056*dig*sin(t*5.71),.054*wave);
   const tilt=-.091+.047*sin(1.57*t)+.151*pet-.137*wave+.081*clap;
   const pitch=-.038+.04*sin(t*1.374)-.118*pet+.124*dig+.057*chirp+.052*hop;
   const turn=-.199+.392*gaze+.066*cos(1.174*t)+.072*wave;
   b.Neck.rotation.set(.38*pitch,.32*turn,.39*tilt,'YXZ');
   b.Head.rotation.set(.62*pitch,.68*turn,.61*tilt,'YXZ');
   b.Snout.rotation.x=-.057*chirp-.017*pet;
   b.Nose.rotation.x=.026*sin(15.1*t)+.077*pet;
   b.Jaw.rotation.x=.06*chirp;
   for(const [j,q] of ['R','L'].entries()){
     const k=2*j-1,hello=j?wave:0,prop=dig*(.52+.48*k*sin(8.381*age));
     const flipper=hello*(.83+.17*sin(12.27*age));
     b['Arm'+q].rotation.set(-.028+.021*pulse-.174*flipper-.089*chirp+.104*prop-.09*hop,
       k*(.132*flipper-.027*chirp+.031*prop+.049*hop),k*(.126*flipper+.031*hop));
     b['Elbow'+q].rotation.set(-.321*flipper-.168*joy-.168*prop+.028*pulse,
       k*(.151*flipper-.231*chirp+.077*hop),k*(.116*flipper+.049*hop));
     b['Wrist'+q].rotation.set(-.241*flipper-.121*chirp-.066*pet+.125*prop,
       k*(.166*hello*sin(12*age)-.147*chirp),k*(.224*hello*cos(12*age)-.065*pet));
     b['Paw'+q].rotation.set(-.13*pet+.067*prop+.131*hello*cos(12.47*age),0,k*.117*flipper);
     b['Ear'+q].rotation.z=k*(.044*sin(5.71*t+j)+.169*joy-.031*dig);
     b['Toes'+q].rotation.x=-.038*joy+.092*hop;
   }
   for(let j=0;j<7;j++){
     const flex=(1.14+j*.174)*(.023*sin(2.65*t-.471*j)+joy*.041*sin(7*t-.531*j));
     b['Brush'+j].rotation.set(.012*j*joy,.86*flex,(.008+.011*j)*joy+.51*flex);
   }
   neck(t,joy,dig);tickle(t,pet+.76*chirp);
 }
 return {mesh,b,pose,skull};
}
