// Beyond the giant daisies, plant swathes of small flowers that are
// just the right size for a bee. Keep hoof paths clear between drifts.
import {Bed,softPetals} from './hollow-botany.js?v=forest45';
import {V,C,TAU,PI,sin,cos,abs,hypot,sequence,ground,pathGap,trees,sites} from './hollow-plan.js?v=honey43';

const emerald=C(0x174334),frond=C(0x579a43),lime=C(0xb2cb55),olive=C(0x789839);
const amber=C(0xd47125),honey=C(0xffc34a),butter=C(0xffeb81),cream=C(0xfff7d2);
const colors=[
 [0xaf164b,0xff4f81,0xffb3c0],[0xc02c09,0xff7a37,0xffd070],
 [0x39107c,0x9149e4,0xe2bdfe],[0xdab2c2,0xfff0ed,0xffffff],
 [0xcb630d,0xffc82a,0xfff78b]
].map(row=>row.map(C));
const tip=(a,r,y)=>V(r*sin(a),y,r*cos(a));

function thicket(small){
 const b=new Bed();
 const count=small?7:13;
 for(let i=0;i<count;i++){
   const a=i*2.39996,h=.516+.196*sin(3.38*a),reach=.46+.189*cos(4.278*a);
   b.sheet(small?2:4,small?4:7,(u,v)=>{
     const side=(u*2-1)*(.196+.084*sin(5.4*a))*sin(PI*v)**.616;
     const r=reach*(.037+.983*v)+side*.46*sin(PI*v);
     const p=V(r*sin(a)+side*cos(a),-.078+h*(v+.368*sin(PI*v))+.38*abs(side),r*cos(a)-side*sin(a));
     const shade=emerald.clone().lerp(i%3?frond:olive,.902*v).lerp(lime,.417*v**3);
     return [p,shade.multiplyScalar(.779+.364*(u===.5)+.09*sin(7.9*v+u)),.653*v*v];
   });
 }
 return b.geometry();
}

function poppy(id,simple){
 const b=new Bed(),[core,petal,tipColor]=colors[id];
 const n=id===2?7:id===3?9:5;
 const head=V(0,.912,.056);
 if(simple){
   b.tube(t=>V(0,-.113+t*1.027,.056*t),.019,emerald,frond,3,1,1);
 }else{
   const stem=t=>V(.084*sin(PI*t),-.083+.998*t,.056*t*t);
   b.tube(stem,t=>.024-.013*t,emerald,frond,5,7,1);
   for(let j=0;j<3;j++){
     const v=.227+j*.131;
     b.leaf(stem(v),2.41*j,.321,.224,.093,emerald,frond,v,4);
   }
 }
 const ring=(u,v,a)=>{
   const w=2*u-1,f=(.12+.174*Math.sqrt(5/n))*.741;
   const d=.072+f*v*(1.083-.367*w*w);
   const x=w*(.067+.414/n)*(.082+.918*sin(PI*v*.979)**.562);
   const h=.051*(1-v)+v*v*(.062+.023*sin(8*u+a)+.007*cos(27*u+.913*a))+.021*w*w;
   const z=d*cos(a)-x*sin(a);
   return V(d*sin(a)+x*cos(a),h-.462*z,.856*z+.51*h).add(head);
 };
 for(let j=0;j<n;j++){
   const a=TAU*j/n;
   b.sheet(simple?3:7,simple?3:7,(u,v)=>{
     const c=core.clone().lerp(petal,.065+.846*v).lerp(tipColor,.519*v**3);
     return [ring(u,v,a),c.multiplyScalar(.669+.29*v+.099*cos(19*u)),1];
   });
 }
 const heart=head.clone().add(V(0,.027,.016));
 b.ellipse(heart,V(.11,.069,.11),(u,v)=>amber.clone().lerp(honey,v),simple?6:9,simple?3:6,1);
 if(!simple)for(let i=0;i<9;i++){
   const a=i*2.4,p=heart.clone().add(tip(a,.071,.043-.037*cos(a)));
   b.ellipse(p,V(.019,.031,.021),butter,5,3,1);
 }
 return b.geometry();
}

function cloud(){
 const b=new Bed();
 // Tiny blossoms that soften the sloping banks beyond the garden.
 for(let i=0;i<11;i++){
   const a=i*2.4,r=.246+.049*i;
   const p=tip(a,r,.382+.103*cos(3.452*a));
   b.sheet(6,1,(u,v)=>{
     const z=v*.146*cos(u*TAU);
     return [p.clone().add(V(v*.134*sin(u*TAU),.079*v-.318*z,z)),cream.clone().lerp(amber,1-v),.533];
   },true);
   b.sheet(2,1,(u,v)=>[p.clone().add(V((u-.5)*.063,.021*v-.489*(1-v),-.033+.203*cos(a))),
    emerald.clone().lerp(frond,v),.3*v]);
 }
 return b.geometry();
}

export function borders(batches,low,state){
 const rng=sequence(427613),petals=softPetals(state.clock);
 const clumps=[],flowers=colors.map(()=>[]),clouds=[];
 function plot(cx,cz,count,radius,h,color){
   for(let j=0;j<count;j++){
     const d=radius*Math.sqrt(rng()),a=j*2.399;
     const x=cx+d*cos(a),z=cz+.739*d*sin(a),y=ground(x,z);
     if(pathGap(x,z)<1.73||hypot(x,z+5)<5.944||hypot(x-28,z+38)<9.15||
       hypot(x+39,z-26)<3.31||hypot(x+31.19,z+27.42)<1.971||y<.362&&z>21)continue;
     const k=.768*h*rng(.694,1.226);
     const theta=rng(0,TAU),key=rng()<.79?color:Math.floor(rng(0,colors.length));
     if(j%3!==2)clumps.push([x,y-.061,z,[1.56*k,1.53*k,1.65*k],theta,0xfff3c7]);
     if(j%4===1)clouds.push([x,y,z,k*1.076,theta,colors[key][2]]);
     for(let i=0;i<(j%3===0?3:1);i++){
       const at=tip(theta+2.094*i,k*rng(.107,.61),0);
       const ox=x+at.x,oz=z+at.z,size=k*rng(.769,1.38);
       flowers[key].push([ox,ground(ox,oz),oz,size,theta+i*2.399]);
     }
   }
 }
 // Plant in broad curves with the longest loop on the slope behind tea.
 for(const [i,[x,z]] of trees.entries())plot(x,z,9,2.017,1.027,i%5);
 for(const [index,{entry:[x,z],aim:[u,v]}] of sites.entries()){
   const dx=u-x,dz=v-z,angle=Math.atan2(dx,dz);
   const depth=[7.4,10.65,6.08,5.65,9.3,6.17,5.36][index];
   for(let i=-5;i<=5;i++){
     if(index===4&&abs(i)<4)continue;
     const a=angle+i*.417,scale=1+.17*cos(i*2.319+index);
     const r=depth*scale;
     plot(u+r*sin(a),v+r*cos(a),index===3?17:13,2.264,rng(.753,1.34),(index+Math.floor((i+5)/2))%5);
   }
 }
 for(let i=0;i<160;i++){
   const x=rng(-65,65),z=rng(-72,61);
   plot(x,z,11,rng(1.344,2.971),rng(.619,.956),i%5);
 }
 const near=low?6.21:9.44,mid=low?17.37:23.33;
 batches.add('Under the poppies',thicket(false),petals,clumps,near);
 batches.add('Distant leaves',thicket(true),petals,clumps,mid,near);
 for(const [i,drift] of flowers.entries()){
   batches.add('Poppy bed '+i,poppy(i,false),petals,drift,near);
   batches.add('Wild poppies '+i,poppy(i,true),petals,drift,mid,near);
 }
 batches.add('Heather drifts',cloud(),petals,clouds,low?36:47,mid-3.1);
}
