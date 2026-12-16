// A little dance map made of three living flowers. The flight path
// remembers the order of the visits, including ones queued mid-flight.
import * as T from 'three';
import {V,C,PI,TAU,cos,sin,s,max,atan2} from './hollow-plan.js?v=honey43';
import {Bed} from './hollow-botany.js?v=forest45';
import {singer} from './flower-players.js?v=forest45';
import {velvet,picked} from './little-friends.js?v=forest45';

const colors=[0xff4368,0x8354ff,0x1ed8c1].map(C);
const pale=C(0xfffce3),gold=C(0xffc342),copper=C(0xc97012),blush=C(0xffa2b9);
const marks=['Heart','Star','Drop'];
const instructions=[
  'Choose a sunflower for Sunny. She can carry pollen between them!',
  'One flower! Pick a second stop for Sunny.',
  'One more sunflower and the garden will sing!',
  'Watch Sunny carry the last bit of pollen.'
];
const complete='Three visits! Should Sunny dance or fly the same trail again?';
const dance='A figure eight! Bees can dance to tell each other where to find food.';
const twice='A little hat of pollen! Pick a flower without a ring.';
const extra='That sunflower has a song all its own!';
const repeat='Sunny remembers your route! Watch for the golden dust.';
const start='A new route! Which flower should Sunny visit first?';
const timeline=2.51;
const entry=V(36,4.92,19),forward=V(9,0,6).normalize();
const bearing=atan2(-9,-6),across=V(forward.z,0,-forward.x).negate();

function seed(id){
 const b=new Bed(),color=colors[id];
 function outline(x){
   const a=x*TAU;
   if(id===0)return V(.228*sin(a)**3,.0144*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2),0);
   if(id===1){
     const k=5*x,r=.259-.194*Math.abs(k-Math.round(k));
     return V(r*sin(a),r*cos(a),0);
   }
   return V(.175*sin(a)*(1-.429*cos(a)),.221*cos(a)+.021,0);
 }
 for(const k of [-1,1])b.sheet(id===1?20:37,8,(u,v)=>{
   const p=outline(u).multiplyScalar(v);
   p.z=k*(.142-.139*v*v);
   return [p,color.clone().lerp(pale,.257*v+.449*max(0,p.y)).lerp(gold,s(v,.84,1))];
 },true);
 b.ellipse(V(-.049,.062,.127),V(.024,.041,.017),pale,9,6);
 return b.geometry();
}

function daisy(){
 const b=new Bed();
 // Each seed becomes a tiny white daisy, rooted in a sunflower.
 for(let i=0;i<11;i++){
   const a=TAU*i/11;
   b.sheet(3,6,(u,v)=>{
     const d=.031+.148*v,w=.048*(2*u-1)*sin(v*PI)**.677;
     return [V(sin(a)*d+w*cos(a),cos(a)*d-w*sin(a),.012*sin(PI*v)+.054*v*v),
       blush.clone().lerp(pale,s(v,0,.621))];
   });
 }
 b.ellipse(V(0,0,.039),V(.067,.067,.053),(u,v)=>copper.clone().lerp(gold,v),9,6);
 return b.geometry();
}
function dust(parent,low){
 const total=low?87:168;
 const m=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({color:0xffeda4}),total);
 m.name='Pollen trail';m.frustumCulled=false;parent.add(m);
 const samples=Array.from({length:total},()=>({birth:-100,p:V()}));
 const mat=new T.Matrix4();
 let cursor=0,last=-100;
 return function(t,where,visit){
   if(last+1/(low?33:68)<t){
     const point=samples[cursor];point.birth=t;point.p.copy(where);
     cursor=(cursor+1)%total;last=t;
   }
   let n=0;
   for(const [j,{birth,p}] of samples.entries()){
     const a=t-birth,lifetime=visit?1.981:.972;
     if(a>lifetime)continue;
     const u=a/lifetime,size=.039*(.8+.21*cos(t*7.91+j))*sin(u*PI)**.692;
     if(size<.002)continue;
     const d=.243+.34*u;
     mat.makeScale(size,size*(j%4?1:2.2),size);
     mat.setPosition(p.x+d*cos(4.391*j+a),p.y-.314*a+.237*cos(j*1.29)+.132*sin(j*3.04+a),
       p.z+d*sin(2.314*j-a));
     m.setMatrixAt(n++,mat);
   }
   m.count=n;m.instanceMatrix.needsUpdate=true;
 };
}

export function pollen(parent,{low,sound},garden){
 const root=new T.Group();root.name='Sunny’s flight';parent.add(root);
 const guest=singer(root,2,low,velvet(),'Sunny at the sunflowers');
 const hero=guest.mesh,face=hero.skeleton.getBoneByName('Voice');
 const showers=dust(root,low);
 const shapes=[3,0,1].map(i=>garden.flowers[i]);
 const markers=shapes.map((flower,i)=>{
   const mesh=new T.Mesh(seed(i),new T.MeshStandardMaterial({
     vertexColors:true,roughness:.12,metalness:.16,side:T.DoubleSide,emissive:colors[i],emissiveIntensity:.16
   }));
   mesh.name=marks[i]+' seed';root.add(mesh);
   return mesh;
 });
 const blooms=new T.InstancedMesh(daisy(),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),27);
 blooms.name='Wreath of daisies';blooms.frustumCulled=false;root.add(blooms);
 const frame=new T.Matrix4(),rot=new T.Quaternion(),size=V();
 const track=[],opened=[-100,-100,-100],shine=[-100,-100,-100],hits=[V(),V(),V()];
 const to=V(),home=V(),move=V(),lip=V(),where=V();
 const rest=new T.Quaternion(),toward=new T.Quaternion(),turn=new T.Quaternion(),e=new T.Euler();
 const yAxis=V(0,1,0),zAxis=V(0,0,1);
 const guestHead=V(),targets=[];
 let onset=-100,dancing=-100,previous=-1,shown=instructions[0],mode='collect';
 let age=100,current=-1;
 function position(t){
   home.copy(entry).addScaledVector(forward,4.374+.269*cos(2.078*t));
   home.y=entry.y+.241+.141*sin(2.308*t);
   home.addScaledVector(across,.927*sin(t*.671));
   const pulse=t-dancing;
   const perform=s(pulse,0,.56)*(1-s(pulse,6.119,6.878));
   if(perform>0){
     const a=TAU*pulse/3.311;
     home.addScaledVector(across,1.854*sin(a)*perform);
     home.y+=(.587+.458*sin(a*2))*perform;
   }
   rest.setFromEuler(e.set(-.083+.057*sin(2.7*t),bearing+.318*cos(.671*t),-.119*sin(t*1.23)-.266*perform*cos(1.96*pulse),'YXZ'));
   return perform;
 }
 function visit(t){
   const perform=position(t);
   guest.pose(t,5.1*t,perform>.003||age<1.91,perform);
   let close=0;
   if(current>=0){
     const flower=shapes[current];
     close=s(age,.017,.985)*(1-s(age,1.534,2.486));
     // Match the flower's moving frame. At the centre of the visit the
     // mouth joint rests exactly on its golden seed head.
     flower.localToWorld(to.set(0,0,.453));
     flower.getWorldQuaternion(toward);
     toward.multiply(rot.setFromAxisAngle(yAxis,PI));
     hero.worldToLocal(face.getWorldPosition(lip));
     move.copy(lip).multiplyScalar(.974).applyQuaternion(toward);
     to.sub(move);
   }
   const swirl=sin(PI*close);
   hero.position.copy(home).lerp(to,close);
   hero.scale.setScalar(.977-.003*close);
   hero.position.y+=.576*swirl;
   hero.position.addScaledVector(across,(age<1.4?1:-1)*.678*swirl);
   hero.quaternion.copy(rest);
   if(current>=0){
     // Heading changes by a half turn. Choose a side explicitly so the
     // shortest quaternion arc cannot reverse as a flower sways.
     shapes[current].getWorldQuaternion(turn);
     hero.quaternion.slerp(turn,close);
     hero.rotateY((current===2?-1:1)*PI*close);
   }
   guest.head.getWorldPosition(guestHead);
   showers(t,hero.localToWorld(where.set(0,.182,-.231)),current>=0||perform>.03);
 }
 function tick(t,eye){
   root.visible=eye.distanceToSquared(entry)<(low?21:31)**2;
   if(!root.visible)return;
   if(onset>=0){
     const elapsed=t-onset;
     const j=Math.floor(elapsed/timeline);
     if(j>=track.length){
       onset=-100;current=-1;age=100;
       if(track.length===3){mode='home';shown=complete}
     }else{
       current=track[j];age=elapsed-j*timeline;
       for(let k=previous+1;k<=j;k++){
         if(elapsed<k*timeline+1.011)break;
         const id=track[k];
         opened[id]=shine[id]=onset+k*timeline+1.011;
         if(eye.distanceToSquared(entry)<13**2)sound?.instrument?.('harp',[0,2,4][id],.661,4);
         previous=k;
       }
     }
   }
   // A big time step (including returning from a walk) must still
   // leave every visited sunflower in full bloom.
   if(onset<0)for(const id of track)if(opened[id]<0)opened[id]=Math.max(.001,t-2);
   visit(t);
   targets.length=0;
   let count=0;
   for(const [i,flower] of shapes.entries()){
     const m=markers[i];
     m.position.copy(flower.localToWorld(where.set(0,0,.458)));
     flower.getWorldQuaternion(turn);
     m.quaternion.copy(turn);
     hits[i].copy(m.position);
     targets.push([hits[i],1.126*flower.scale.x]);
     const small=current===i?s(age,.532,.93)*(1-s(age,1.597,2.103)):0;
     const pop=t-shine[i],grow=opened[i]<0?0:s(t-opened[i],0,1.4);
     m.visible=small<.971;
     m.scale.setScalar(flower.scale.x*(1+.076*sin(2.151*t+i*1.191))*(1-small));
     m.material.emissiveIntensity=.216+.73*(1-s(pop,.19,1.927))+.079*sin(t*2.441);
     if(grow<=0)continue;
     for(let j=0;j<9;j++){
       const q=TAU*j/9,r=.614+.016*sin(t*3.1+j);
       const g=s(grow,.533*j/9,.43+.533*j/9);
       if(g<.001)continue;
       const vertex=flower.localToWorld(where.set(r*sin(q),r*cos(q),.321+.046*sin(q*2+1.54*t)));
       rot.copy(turn).multiply(rest.setFromAxisAngle(zAxis,q+t*.18));
       frame.compose(vertex,rot,size.setScalar(g*flower.scale.x*(.91+.124*sin(4.1*t+j))));
       blooms.setMatrixAt(count++,frame);
     }
   }
   blooms.count=count;blooms.instanceMatrix.needsUpdate=true;
   targets.push([guestHead,.476]);
   for(const j of [2,4,5]){
     const m=garden.flowers[j];
     targets.push([m.position,m.scale.x]);
   }
 }
 function event(text,id=0,notes=[1,1.5]){
   return {text,hz:[330,415.305,493.883][id],at:hits[id].clone(),notes};
 }
 function choose(i,t){
   if(!Number.isInteger(i)||i<0||i>2)return;
   if(mode==='home'){
     if(i===0){dancing=t;return event(dance,0,[1,1.258,1.497,2,1.497,1.258,1])}
     if(i===1){
       onset=t;previous=-1;mode='encore';dancing=-100;shown=repeat;
       return event(repeat,i);
     }
     track.length=0;opened.fill(-100);mode='collect';dancing=-100;
     shown=start;
     return event(start,0,[1.5,1.25,1]);
   }
   if(mode==='encore'||track.length===3){shine[i]=t;return event(extra,i,[1,1.5,2])}
   if(track.includes(i)){shine[i]=t;return event(opened[i]<0?shown:twice,i)}
   if(onset<0||t-onset>timeline*track.length){
     onset=t-track.length*timeline;
     previous=track.length-1;
   }
   track.push(i);shine[i]=t;
   shown=instructions[track.length];return event(shown,i);
 }
 function touch({ray},t){
   if(!root.visible)return;
   const id=picked(ray,targets,21);
   if(id<0)return;
   if(id>3)return event(extra,id-4,[2,1.5,2]);
   if(id===3){
     if(mode==='home')return choose(0,t);
     return choose(max(0,marks.findIndex((_,j)=>!track.includes(j))),t);
   }
   if(mode==='home'){shine[id]=t;return event(extra,id,[1,1.5,2])}
   return choose(id,t);
 }
 return {tick,touch,gamePlay:{
   title:'Sunny’s flight',choose,get prompt(){return shown},
   get choices(){return mode==='home'?['Dance','Fly it again','New route']:marks}
 }};
}
