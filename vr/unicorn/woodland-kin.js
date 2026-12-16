// The little bakers stand on their hocks. The spine leans into a
// spoonful, while the toes and haunches stay on the counter.
import * as T from 'three';
import {V,TAU} from '../cretaceous/field.js';
import {rig,C} from './little-friends.js?v=forest45';
import {dormouse,buttercup,leafCollar,silkTail,baton} from './posy.js?v=forest45';
import {face} from './kin-faces.js?v=forest45';

const {PI,sin,cos,min,max,abs,exp}=Math;
const {smoothstep:s,clamp}=T.MathUtils;
const vanilla=C(0xffebc8),spice=C(0x8c452b),flour=C(0xfff8ed),linen=C(0xd7bdd2),sun=C(0xffd780);
const shade=C(0x682727),cinnamon=C(0xbb5d2b),caramel=C(0xe2a05e),peach=C(0xef9784),jam=C(0xd71842);
const bell=(a,w)=>exp(-((a/w)**2));
function stripe(x,y,z,a,b,c){
 const shadow=s(x,.088,.164)*s(z,-.36,-.088);
 const lift=-.031+.132*(x-.19)+.034*sin(a*1.74)**2;
 const arch=bell(y-.113+.051*x,.088)*s(z,-.36,.211);
 const upper=bell(x-.16+.104*y,.029)*s(y,.08,.196);
 c.lerp(spice,.71*shadow*bell(y-.088,.141));
 c.lerp(vanilla,min(1,.87*shadow*arch+.39*upper));
 c.lerp(spice,.967*shadow*bell(y-lift,.035));
 c.lerp(vanilla,shadow*.942*bell(y-lift+.056,.022));
 c.lerp(spice,.67*bell(x,.111)*s(y,-.024,.164));
 return c;
}

function mouseEar(kin,head,k,low,p,big=false){
 const size=big?.204:.099;
 const bone=kin.joint('Pinna '+k,head,k*(big?.296:.253),big?.151:.201,-.014);
 const skin=kin.shape(bone);
 const edge=C(big?0xffc794:0xe89551);
 const depth=(u,v)=>{
   const a=TAU*u,arc=Math.sin(v*PI*.99996),r=arc*size;
   const x=r*cos(a)*(1-.096*sin(a)),y=r*sin(a)*(big?1:1.309);
   const z=-size*.46*cos(v*PI)-(v>.5?.71*size*(1-arc)**2:0);
   return V(x,y+.053,z);
 };
 skin.sheet(low?20:36,low?13:22,(u,v)=>{
   const col=p.tip.clone().lerp(edge,s(v,.14,.51)).lerp(peach,s(v,.518,.62));
   if(!big)col.lerp(spice,.74*s(v,.59,.846));
   else col.lerp(p.blush,.431*s(v,.7,.91));
   return [depth(u,v),col];
 },true);
 skin.tube(t=>depth(t,.541),size*.081,edge,p.cream,6,32);
 return (t,age)=>{
   const twitch=.5+.5*sin(2.77*t+.91*k);
   bone.rotation.set(-.06+.225*age,-k*(.137+.057*twitch+.31*age),-k*(.424+.07*twitch+.17*age));
 };
}

// Rolled brim and fourteen gathered gores. All of the cloth bobs as
// a unit on a head tilt. The creases taper toward the crown.
function toque(kin,head,low){
 const base=kin.joint('Baker hat',head,-.041,.277,-.031);
 const b=kin.shape(base);
 const band=C(0xf4ddd0),highlight=C(0xffefd5);
 const drape=(u,v)=>{
   const a=u*TAU,fold=cos(14*a+.36*sin(4*a)+.33*v);
   const r=(.198+.139*sin(PI*v)**.69)*(.046*fold+.97)*(1-.97*v**4.13);
   const tilt=.028*sin(2*a+.72);
   return V(r*sin(a)-.039*v,.126+.236*v+tilt*sin(PI*v),r*cos(a)-.012*v);
 };
 b.sheet(low?56:98,low?9:16,(u,v)=>{
   const a=u*TAU,fold=cos(14*a+.36*sin(4*a)+.33*v);
   const tint=linen.clone().lerp(flour,min(1,.49+.45*sin(v*PI*.5)+.16*fold*(1-v)));
   return [drape(u,v),tint.multiplyScalar(.867+.082*fold*(1-.6*v)+.176*v)];
 },true,true);
 b.sheet(low?32:57,7,(u,v)=>{
   const a=u*TAU,r=.203-.006*v+.014*cos(PI*v);
   return [V(r*sin(a),v*.154-.012,r*cos(a)),band.clone().lerp(flour,.37+.56*sin(PI*v))];
 },true,true);
 for(const [y,r]of [[-.011,.218],[.131,.184]])b.tube(t=>V(r*sin(t*TAU),y,r*cos(t*TAU)),.012,band,highlight,7,49);
 b.ellipse(V(-.039,.36,-.012),V(.019,.004,.018),flour,10,4);
 // A tiny glazed cherry on the felt label.
 b.ellipse(V(.02,.06,.212),V(.028,.029,.012),jam,14,8);
 b.tube(t=>V(.019-.041*t*t,.081+.037*t,.216),.004,C(0x4c813d),C(0x9abd54),5,7);
 b.ellipse(V(.033,.105,.208),V(.022,.012,.005),C(0x699f48),9,6);
 b.ellipse(V(.033,.071,.223),V(.005,.006,.003),flour,8,5);
 return (t,cheer)=>base.rotation.set(.051+.037*sin(2*t),.22,.158+.071*cheer+.044*sin(2.317*t));
}

function kerchief(kin,chest,low){
 const knot=kin.joint('Neckerchief',chest,0,.156,.053);
 const fabric=kin.shape(knot);
 // Separate checks keep their threads straight along a curved strip.
 const colours=[C(0xfff5dc),C(0xf58d92),jam];
 function cloth(n,m,fn){
   for(let i=0;i<n;i++)for(let j=0;j<m;j++)
     fabric.sheet(low?1:2,2,(u,v)=>{
       const point=fn((i+u)/n,(j+v)/m);
       return [point,colours[i%2+j%2].clone().multiplyScalar(.88+.13*sin(v*PI))];
     });
 }
 const collar=(u,v)=>{
   const a=u*TAU,r=.264+.012*sin(PI*v)-.018*v+.009*sin(v*PI*3);
   return V(r*sin(a),.17*v-.062-.046*cos(a+.36)-.021*sin(PI*v),r*cos(a));
 };
 cloth(30,4,collar);
 for(const y of [0,1])fabric.tube(t=>collar(t,y),.009,jam,peach,6,40);
 const tie=kin.joint('Scarf knot',knot,.193,-.041,.213);
 const loop=kin.shape(tie);
 loop.ellipse(V(),V(.057,.061,.048),jam,14,9);
 for(const k of [-1,1]){
   const tab=(u,v)=>{
     const w=(u-.5)*.139*(.51+.51*sin(v*PI));
     return V(.105*v+k*.109*v+w,-.231*v+k*.05*v-.038*abs(u-.5)*v**5+.034*sin(PI*v),.018+.072*sin(v*PI*.71)+w*.34);
   };
   for(let j=0;j<6;j++)for(let i=0;i<3;i++)loop.sheet(2,2,(u,v)=>[tab((i+u)/3,(j+v)/6),colours[(i+1)%2+j%2]]);
   for(const u of [0,1])loop.tube(t=>tab(u,t),.005,jam,peach,4,13);
 }
 return t=>{tie.rotation.z=.14*sin(2.334*t);tie.rotation.y=.086*cos(3.63*t)};
}

function brush(kin,body,low){
 const base=kin.joint('Brush root',body,.109,.156,-.193);
 const bend=kin.joint('Brush bend',base,.366,.301,-.284);
 const tuft=kin.joint('Brush tip',bend,.083,.46,.03);
 const curve=new T.CatmullRomCurve3([
   V(),V(.184,.078,-.216),V(.366,.301,-.284),V(.358,.527,-.302),
   V(.462,.756,-.254),V(.621,.821,-.131),V(.754,.754,-.061),V(.772,.642,-.046)
 ]);
 const axes=curve.computeFrenetFrames(90,false);
 const dims=t=>.047+.135*sin(PI*t)**.84+.014*bell(t-.56,.173)-.047*t**8;
 const vector=(u,v,fluff=0)=>{
   const f=Math.max(0,Math.min(v,.99999)),t=f*90,a=TAU*u;
   const normal=axes.normals[Math.floor(t)].clone().lerp(axes.normals[Math.ceil(t)],t%1).normalize();
   const d=curve.getTangentAt(f);
   const across=normal.clone().cross(d);
   const radius=dims(f)*(1+.054*sin(11*a+v*11)+fluff);
   return curve.getPointAt(f).addScaledVector(normal,radius*cos(a)).addScaledVector(across,radius*sin(a));
 };
 for(const [bone,offset,a,b] of [[bend,V(.366,.301,-.284),0,.418],[tuft,V(.449,.761,-.254),.418,1]]){
   const skin=kin.shape(bone,(_,u,v)=>1-s(v,bone===bend?.22:.29,bone===bend?.793:.761));
   const sample=(u,v,fluff=0)=>{
     const f=a+(b-a)*v;
     const q=sin(TAU*u*2+.24*sin(6.7*f));
     const c=spice.clone().lerp(caramel,.69+.24*cos(TAU*u));
     c.lerp(shade,.853*s(q,.013,.478)).lerp(vanilla,.97*s(-q,.242,.677));
     return [vector(u,f,fluff).sub(offset),c.lerp(vanilla,.43*s(f,.82,1))];
   };
   skin.sheet(low?23:39,low?18:32,(u,v)=>sample(u,v),true);
   for(let j=0;j<(low?41:108);j++){
     const u=j*.6180339%1,v=.159+.806*((j*.14272647)%1);
     const [p,c]=sample(u,v,.012);
     const direction=sample(u,Math.min(1,v+.047),.116)[0].sub(p);
     // The skinned hairs carry the same blend as their roots.
     skin.sheet(2,2,(i,t)=>[p.clone().addScaledVector(direction,t).addScaledVector(V(.003,.004,.003),(2*i-1)*(1-t)),c,0,i,v]);
   }
 }
 return (t,age,jump)=>{
   base.rotation.z=.168*sin(t*1.877)+.067*age+.11*jump;
   bend.rotation.y=.167*sin(t*2.108+.71)+.26*age;
   tuft.rotation.x=.211*sin(t*1.73+.33)+.32*jump;
 };
}

function littlePaws(kin,chest,k,p,low){
 const b=kin.shape();
 b.ellipse(V(.173*k,.23,-.081),V(.151,.211,.186),(u,v)=>p.tip.clone().lerp(p.coat,.27+v*.73),low?14:23,low?11:16);
 b.ellipse(V(.193*k,.061,.037),V(.116,.063,.146),p.coat,low?15:21,11);
 for(let i=-1;i<=1;i++)b.ellipse(V(.208*k+.061*i,.042,.161-.013*i*i),V(.043,.043,.061),p.foot||p.coat,11,8);
 const arm=kin.joint('Arm '+k,chest,.199*k,.097,.108);
 const wrist=kin.joint('Wrist '+k,arm,.017*k,-.229,.113);
 if(p===dormouse&&k===1)baton(kin.shape(wrist));
 const fore=kin.shape(wrist,(_,u,v)=>s(v,.357,.854));
 const hand=t=>V(k*(.052*sin(t*PI)-.017*t),.234*t-.012,.054-.173*t);
 fore.tube(hand,t=>(.081+.018*sin(PI*t))*(.731+.27*sin(PI*t)),p.coat,p.coat,low?13:22,low?8:14);
 fore.ellipse(V(-.033*k,-.008,.057),V(.079,.081,.091),p.coat,17,12);
 for(let i=-1;i<=1;i++){
   const q=V(-.052*k+i*.039,-.024,.126-.013*i*i);
   fore.ellipse(q,V(.029,.043,.043),p.foot||p.coat.clone().lerp(p.blush,.25),11,8);
   q.z+=.021;q.y-=.021;
   fore.ellipse(q,V(.016,.017,.018),p.cream,8,6);
 }
 return (t,cheer,wave,stir,lick,beat)=>{
   const lift=k===1?wave:0,a=4.491*t;
   const start=V(-.064*k,-.106,.224);
   start.lerp(V(-.092*k,-.029,.242),cheer).lerp(V(-.109*k,.069,.228),lick);
   start.lerp(V(k*(.092*cos(a)-.046),-.158+.021*sin(a),.221),stir);
   start.lerp(V(k*.229,.094+.045*sin(t*9.562),.111),lift);
   if(p===dormouse){
     start.lerp(V(-.112*k,-.162,.154),1-max(lift,cheer,Number.isFinite(beat)?1:0));
     if(Number.isFinite(beat))start.lerp(V(k*(.107+.097*cos(beat*.5)),.06-.119*k*cos(beat),.214),1-lift);
   }
   arm.quaternion.setFromUnitVectors(wrist.position.clone().normalize(),start.normalize());
   wrist.rotation.x=.11*sin(t*3.49)+.661*lift+.12*stir*cos(a)+.164*lick;
   wrist.rotation.z=k*(.312*cheer-.571*lift+.719*lift*sin(t*12));
   if(Number.isFinite(beat))wrist.rotation.z-=k*.573*cos(beat);
 };
}

export function nutkin(parent,kind,low,mat){
 const mouse=kind==='dormouse';
 const p=mouse?dormouse:{name:'Crumpet',coat:caramel,cream:vanilla,blush:peach,tip:spice,nose:C(0x633331),eyeSpacing:.156,hue:156,mark:stripe};
 const kin=rig(p.name,mat),chest=kin.joint('Spine',kin.trunk,0,.428,-.031);
 const body=kin.shape(chest,q=>1-s(q.y,-.291,-.031));
 body.sheet(low?26:42,low?15:25,(u,v)=>{
   const a=TAU*u,b=PI*(v-.5)*.9999,r=cos(b)*(.294-.046*sin(b));
   const point=V(r*sin(a),-.027+.376*sin(b),r*1.097*cos(a)+.034+.067*sin(b));
   const coat=p.coat.clone().lerp(cinnamon,.63*s(1-cos(a),0,1.48));
   const border=s(cos(a),.337,.771);
   return [point,coat.lerp(p.cream,border).multiplyScalar(.76+.24*sin(PI*v))];
 },true,true);
 const skull=kin.joint('Head',chest,0,.446,.093);
 const expression=face(kin,skull,p,low);
 const ears=[-1,1].map(k=>mouseEar(kin,skull,k,low,p,mouse));
 const arms=[-1,1].map(k=>littlePaws(kin,chest,k,p,low));
 const hat=(mouse?buttercup:toque)(kin,skull,low);
 const bow=(mouse?leafCollar:kerchief)(kin,chest,low);
 const tail=(mouse?silkTail:brush)(kin,kin.trunk,low);
 const mesh=kin.finish(parent);
 function pose(t,action='rest',age=99,look=0,beat=null){
   const on=action==='rest'?0:s(age,0,.33)*(1-s(age,1.627,2.331));
   const wave=action==='wave'?on:0,clap=action==='clap'?on*(.52+.47*sin(t*13.628)):0;
   const hop=action==='hop'?sin(PI*clamp((age-.18)/.93,0,1)):0;
   const eat=action==='taste'?on:0,stir=action==='stir'?on:0,pet=action==='pet'?on:0;
   const blink=bell((t+.171)%4.29-3.669,.071);
   const laugh=sin(9.37*age)*on+(Number.isFinite(beat)?cos(beat):0);
   kin.trunk.position.y=hop*.24;kin.trunk.rotation.x=-hop*.134;
   chest.rotation.x=.038*sin(2.513*t)+.227*stir+.13*pet-.071*wave;
   skull.rotation.set(-.067+.033*sin(1.672*t)+.043*laugh+.19*eat+.147*stir-.127*pet,
     clamp(look,-.55,.55)+.069*sin(1.17*t)+.139*stir*cos(4.491*t),.068*cos(1.542*t)-.127*wave+.08*laugh+.194*pet,'YXZ');
   expression(max(blink,pet,eat),max(clap,wave,eat*(.5+.5*sin(age*16.639))));
   for(const twitch of ears)twitch(t,on);
   for(const step of arms)step(t,clap,wave,stir,eat,beat);
   hat(t,laugh);bow(t);tail(t,on,hop);
 }
 pose(0);
 return {mesh,pose,skull};
}
