// The ribbons are tucked into the fleece at the throat. Each leg can
// fold at the knee and the hock without turning the hoof inside out.
import {knitting} from './cotton-loom.js?v=forest45';
import {V,C,group,shadow,TAU} from '../cretaceous/field.js';
import {Inlay,gold,champagne,pearl} from './ornaments.js?v=opal5';
import {Creature,between} from './menagerie.js?v=swan13';
import {rng,s,lerp} from './upland-plan.js?v=swan13';
import {height} from './cloudberry-plan.js?v=tart41';
const {sin,cos,sqrt,hypot,PI,max,min}=Math;
const colors=[0xf45088,0x209fd3,0xffad27];
export function lamb(index,low){
 const g=new Creature(),r=rng(503+index);
 const wool=[0xfff6e5,0xf9f4ff,0xffebc7][index],ribbon=colors[index];
 const skin=[0xc58b76,0x695061,0xb46b48][index],nose=[0xfdd8bf,0x9d7480,0xf1af84][index];
 const neck=g.bone('Neck',0,V(0,.77,.26)),head=g.bone('Poll',neck,V(0,.896,.409));
 g.loft(0,[[.73,-.567,0,0],[.66,-.439,.324,.316],[.653,-.194,.405,.388],
    [.651,.148,.396,.381],[.716,.37,.33,.368],[.814,.486,.264,.27],[.936,.516,.079,.146]],
    wool,(u,v)=>between(0,neck,(v-.6)/.24),low?12:24,16);
 // Distribute locks over the entire back, with shorter wool below.
 const n=low?61:101;
 for(let j=0;j<n;j++){
   const a=j*2.39996,h=2*j/n-1,d=sqrt(1-h*h),z=.495*d*cos(a);
   if(z>.29&&h>.13)continue;
   const w=(low?.17:.136)*r(.82,1.16)*(.964+.124*h);
   g.oval(V(.358*d*sin(a),.662+.354*h,z-.034),V(w,w*.96,w*1.08),
     C(wool).lerp(C(0xfffcf6),r(0,.65)).multiplyScalar(.957+.066*h),0,null,low?6:9);
 }
 const bob=g.bone('Tail',0,V(0,.75,-.51));
 g.oval(V(0,.82,-.61),V(.134,.145,.15),wool,bob,[.48,0,0]);
 const feet=[];
 for(const side of [-1,1])for(const facing of [-1,1]){
   const x=side*.216,z=facing*.315;
   const leg=g.bone((facing===1?'Front':'Back')+(side===1?'L':'R'),0,V(x,.53,z));
   const knee=g.bone('Knee'+leg,leg,V(x,.237,z+.019*facing));
   g.loft(x,[[.544,z,.115,.119],[.393,z,.088,.095],[.237,z+.019*facing,.066,.072],
    [.113,z,.054,.059],[.063,z,.05,.057]],(a,v)=>C(skin).lerp(C(nose),v*.41),
     (u,v)=>between(leg,knee,(v-.365)*3.6),12,12);
   g.oval(V(x,.071,z+.014),V(.072,.069,.091),0x50313b,knee,[-.12,0,0],12);
   feet.push([leg,knee,side,facing]);
 }
 g.loft(0,[[1.054,.303,.05,.05],[1.023,.4,.213,.22],[1.014,.565,.269,.271],
    [.957,.674,.225,.201],[.882,.773,.161,.129],[.89,.83,.078,.062],[.897,.839,.017,.01]],
   (a,v,p)=>C(skin).lerp(C(nose),s(v,.45,.8)),head,26,19);
 const ears=[],eyes=[];
 for(const side of [-1,1]){
   const ear=g.bone('Ear'+side,head,V(.213*side,1.09,.492));
   g.oval(V(.371*side,1.059,.504),V(.207,.091,.061),skin,ear,[0,-side*.12,-side*.28]);
   g.oval(V(.386*side,1.053,.541),V(.152,.052,.031),0xff939c,ear,[0,-side*.12,-side*.28]);
   ears.push(ear);
   const at=V(.138*side,1.001,.786),eye=g.bone('Lid'+side,head,at);
   const rot=[-.04,.59*side,0];
   g.oval(at,V(.08,.091,.048),0x302134,eye,rot,18);
   g.oval(V(.151*side,1,.805),V(.06,.076,.036),0x211b33,eye,rot,14);
   g.oval(V(.165*side-.011,1.036,.843+side*.006),V(.019,.018,.014),0xffffff,eye,rot,10);
   g.oval(V(.156*side+.019,.975,.839-side*.014),V(.008,.008,.009),0xffffff,eye,rot,8);
   eyes.push(eye);
   g.oval(V(.17*side,.913,.786),V(.047,.019,.018),0xee9596,head,rot,10);
   g.oval(V(.023*side,.91,.858),V(.037,.024,.015),0x6a3b42,head,[0,0,.39*side],12);
   g.grid(7,3,(u,v)=>[V(side*.074*u,.854-.007*sin(PI*u)+.018*u**4,.87-.032*u*u)
      .add(V(0,.006*sin(v*TAU),.006*cos(v*TAU))),0x633651],head);
 }
 g.oval(V(0,.875,.864),V(.004,.021,.004),0x633651,head,null,6);
 for(let j=0;j<18;j++){
   const a=j*2.4,w=.113+r(-.023,.009),d=sqrt(j/18);
   g.oval(V(.238*d*sin(a),1.269-.071*d,.506+d*.187*cos(a)),V(w,w,w*1.13),
     C(wool).lerp(C(0xffffff),r(0,.7)),head,null,low?7:10);
 }
 // A curled forelock, bandanna and little brass bell.
 for(let j=0;j<5;j++){
   const a=j*.85;
   g.oval(V(.049*sin(a),1.186-.041*cos(a),.718-.012*j),V(.055,.067,.051),wool,head);
 }
 for(const k of [-1,1]){
   g.oval(V(.134*k,.675,.681),V(.147,.093,.054),ribbon,neck,[0,k*.19,k*.3],13);
   g.oval(V(.077*k,.565,.681),V(.044,.139,.019),ribbon,neck,[.28,0,k*.6],11);
 }
 g.oval(V(0,.669,.726),V(.061,.058,.052),ribbon,neck);
 g.oval(V(0,.57,.722),V(.064,.06,.061),gold,neck);
 g.oval(V(0,.527,.725),V(.017,.029,.018),0x53333d,neck);
 const model=g.make();
 model.name=['Peach','Stormy','Honey'][index];
 function pose(t,turning,stretch,stride,jump,air){
   const joint=id=>g.joints[id],phase=t*1.7+index*2.08;
   joint(neck).rotation.x=.079*sin(phase)-jump*.291+stretch*.36;
   joint(head).rotation.set(.067*sin(phase*1.36)+jump*.114,.32*sin(phase*.596)-turning*.52,.134*cos(phase*.73));
   joint(bob).rotation.set(.14*sin(2*phase),.63*sin(13*t+index),.11);
   feet.forEach(([leg,knee,side,facing])=>{
     const step=(sin(23*t)*side+cos(23*t)*facing)*.27*stride;
     joint(leg).rotation.x=step+.33*stretch*facing+lerp(-.94,.52,air)*jump*facing;
     joint(knee).rotation.x=-step*.69-.72*stretch*facing+lerp(1.61,-.42,air)*jump*facing;
   });
   ears.forEach((id,i)=>joint(id).rotation.z=(i?1:-1)*(.078*sin(5*phase+i)+jump*.61+.24*stretch));
   eyes.forEach(id=>joint(id).scale.y=max(.039,1-1.2*s(sin(phase*1.2),.989,1)));
 }
 return {model,pose};
}
function wicket(root,low){
 const b=new Inlay(low);
 for(const k of [-1,1]){
   const x=k*3.86;
   b.turn('wood',0xaa6241,x,0,0,[[.143,-.09],[.123,.21],[.087,.3],[.081,1.1],
     [.117,1.137],[.114,1.196],[.042,1.214],[.069,1.25],[0,1.29]]);
   b.bead('gilt',gold,x,1.34,0,.119);
   for(const y of [.19,.705,1.084])b.ring('gilt',champagne,x,y,0,.101,.024,[PI*.5,0,0]);
   b.strand('wood',0xcc9867,.06,[V(x,.52,0),V(x+k*.59,.57,-1.6),V(x+k*1.21,.5,-3.19)],9);
   for(let i=1;i<=2;i++)b.rod('wood',0x9b5638,V(x+k*.596*i,-.12,-1.593*i),V(x+k*.596*i,.809,-1.593*i),.09,.072);
 }
 b.finish(root);
 const rope=u=>V((u-.5)*7.72,.714-.129*sin(PI*u),.01*cos(TAU*u));
 b.strand('silk',pearl,.019,rope,32);
 for(let j=0;j<25;j++){
   const p=rope((j+.5)/25);
   b.cloth('silk',colors[j%3],(u,v)=>V(p.x+(u-.5)*.274*v,p.y-.247*(1-v),p.z+.032*sin(4*u)*v+.03*sin(j)*(1-v)),5,3);
 }
 return b.finish(root);
}
export function cotton(root,low){
 const base=group(root,53,height(53,25),25);base.rotation.y=Math.atan2(-7,-3);
 const string=wicket(base,low);
 const sheep=Array.from({length:3},(_,i)=>{
   const {model,pose}=lamb(i,low),holder=group(base,2.19*(i-1));
   holder.scale.setScalar([.956,1.124,.934][i]);
   holder.add(model);const shade=shadow(holder,0,.018,0,1.5,1.8,.43);
   let start=-100,direction=-1;
   function skip(at){
     if(at-start<3.04)return;
     start=at;direction*=-1;
   }
   function move(t){
     const age=t-start,air=s(age,.872,1.866),turning=direction<0?s(age,0,.706)-s(age,2.06,2.71):0;
     const jump=sin(PI*max(0,min(1,(age-.872)/.994)));
     const bend=.75*(s(age,.54,.782)-s(age,.782,.96)+s(age,1.66,1.92)-s(age,1.92,2.24));
     const walk=s(age,.016,.142)-s(age,2.602,2.795),advance=s(age,.58,2.16);
     const hop=(1-jump)*walk*.031*(1-cos(46*age));
     holder.position.z=(advance*2-1)*1.827*direction;
     holder.rotation.y=(i-1)*-.177*cos(PI*turning)+turning*PI;
     model.position.y=jump*(1.26+.139*i)-.048*bend+hop;
     model.rotation.x=-.177*jump*cos(PI*air);
     shade.material.opacity=.43-.249*jump;
     pose(t,turning*(1-turning)*3,bend,walk*(1-jump),jump,air);
   }
   return {model,skip,move};
 });
 const meshes=sheep.map(o=>o.model);
 function play(t,i=-1){
   sheep.forEach((e,k)=>{if(i===-1||k===i)e.skip(t+(i<0?k*.66:0))});
   return {at:base.position.clone().add(V(0,1.32,0)),hz:349.23,notes:i<0?[1,1.26,1.5,1,1.26,1.5,2]:[1,1.5,2]};
 }
 const loom=knitting(base,sheep,low,string,play);
 return {play,gamePlay:loom.gamePlay,touch(ray,t){
   if(!base.visible)return;
   const h=ray.intersectObjects(meshes,false)[0];
   const index=h?.distance<15?meshes.indexOf(h.object):-1;
   return loom.touch(ray,t,index)||(index>=0?play(t,index):null);
 },tick(t,eye){
   base.visible=hypot(eye.x-53,eye.z-25)<(low?38:58);
   if(base.visible){for(const e of sheep)e.move(t);loom.tick(t)}
 }};
}
