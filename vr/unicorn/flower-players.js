// Little musicians in Honeybee Hollow. The wing covers wrap around
// the back and the hands pivot on their shoulders to reach their music.
import {V,C,s,PI,TAU,sin,cos,max} from './hollow-plan.js?v=honey43';
import {rig} from './little-friends.js?v=forest45';

const ink=C(0x221333),midnight=C(0x14103d),plum=C(0x552641),poppy=C(0xf32847),rouge=C(0x951b35);
const sun=C(0xffb811),amber=C(0xe7720e),milk=C(0xfff6d8),white=C(0xffffff),blush=C(0xfd695c);
const leaf=C(0x64b639),lime=C(0xb1e947),dark=C(0x19634f),jade=C(0x15e1b7),glass=C(0x9fcff1);
const fill=[ink,lime,sun],shade=[plum,dark,amber],cream=[C(0xffbc90),C(0xdff68c),C(0xffdf62)];
const title=['Dot','Chirp','Sunny'];
export function singer(parent,id,low,mat,name=title[id]){
 const kin=rig(name,mat),body=kin.joint('Thorax',kin.trunk,0,.426,0),b=kin.shape(body);
 const dots=id===0,fiddle=id===1,bee=id===2,n=low?12:19;
 b.ellipse(V(0,0,-.027),V(.264,.307,.224),(u,v)=>{
   if(!bee)return fill[id];
   // Carry the paired velvet bands all the way around Sunny.
   const stripe=v>.228&&v<.367||v>.553&&v<.689;
   return fill[id].clone().lerp(stripe?ink:shade[id],stripe?.974:.418*(1-v));
 },n,bee?36:12);
 b.ellipse(V(0,-.029,.086),V(.231,.247,.168),(u,v)=>{
   let color=cream[id].clone().lerp(milk,s(v,.1,.671));
   if(bee)color=shade[id].clone().lerp(ink,(v>=.225&&v<.376)||(v>=.578&&v<.717)?.97:0);
   return color;
 },n+6,18);
 const head=kin.joint('Brow',body,0,.369,.039);
 const h=kin.shape(head);
 h.ellipse(V(),V(.411,.358,.345),(u,v)=>fill[id].clone().lerp(shade[id],.283*(1-v)),low?26:38,low?16:24);
 // Soft heart-shaped mask around the eyes.
 h.ellipse(V(0,-.071,.187),V(.357,.223,.184),cream[id],low?19:31,14);
 const flutter=[],lids=[],taps=[],ears=[];
 const rotate=V(0,1,0),vane=V();
 for(const k of [-1,1]){
   const hip=kin.joint('Knee '+k,body,k*.153,-.197,0);
   const foot=kin.shape(hip);
   foot.tube(t=>V(k*t*.091,-t*.161,t*.081),.044,shade[id],ink,9,6);
   foot.ellipse(V(.093*k,-.16,.142),V(.102,.072,.127),dots?poppy:fill[id],14,9);
   foot.ellipse(V(.093*k,-.151,.237),V(.032,.028,.039),milk,8,6);
   const arm=kin.joint('Shoulder '+k,body,k*.22,.089,.058);
   const hand=kin.shape(arm);
   hand.tube(t=>V(0,.284*t,.047*sin(t*PI)),t=>.042+.014*cos(PI*t),ink,shade[id],10,8);
   hand.ellipse(V(0,.286,0),V(.065,.076,.064),fiddle?leaf:fill[id],12,9);
   hand.ellipse(V(0,.326,.038),V(.064,.02,.051),milk,10,6);
   if(dots){
     hand.tube(t=>V(0,.25+.184*t,0),.011,amber,milk,9,6);
     hand.ellipse(V(0,.441,0),V(.044,.047,.044),sun,10,7);
   }
   taps.push((t,beat,play,wave)=>{
     const hit=Math.pow(.5+.5*cos(beat+(k<0?0:PI)),4);
     const a=play?.921:0,z=dots?.35:fiddle?.304:.19;
     const open=k===1?wave:0;
     vane.set(k*(.09+.051*sin(2*t+k)-a*(fiddle?.179:.151)),dots?-.041+.091*a-.112*a*hit:-.077+.09*a+.075*hit*a,
       z+.02*cos(t*2.7+k));
     if(bee)vane.y+=play?.215:.087;
     if(fiddle)vane.x+=a*.132*cos(beat+k);
     vane.x+=open*k*(.261+.096*sin(t*8.94));
     vane.y+=open*.299;
     arm.quaternion.setFromUnitVectors(rotate,vane.normalize());
     hip.rotation.x=(play?.17:.033)*sin(beat*.5+k);
   });
   h.ellipse(V(k*.144,.01,.269),V(.197,.222,.103),cream[id],n+3,14);
   const lip=V(k*.161,.035,.322);
   h.ellipse(lip,V(.107,.131,.067),milk,n,12);
   h.ellipse(lip.clone().add(V(0,.007,.028)),V(.094,.114,.059),ink,n,13);
   h.ellipse(lip.clone().add(V(0,-.014,.047)),V(.086,.089,.043),(u,v)=>[glass,jade,C(0x788aff)][id].clone().lerp(midnight,s(v,0,.649)),n,12);
   h.ellipse(lip.clone().add(V(-k*.006,.012,.056)),V(.067,.085,.04),midnight,n,12);
   h.ellipse(lip.clone().add(V(-.029,.046,.089)),V(.029,.032,.018),white,12,7);
   h.ellipse(lip.clone().add(V(.032,-.026,.097)),V(.013,.014,.008),milk,9,6);
   h.ellipse(V(.254*k,-.098,.304),V(.059,.033,.022),blush,14,8);
   const lid=kin.joint('Blink '+k,head,lip.x,lip.y,lip.z+.013);
   const cover=kin.shape(lid);
   cover.sheet(n,10,(u,v)=>{
     const a=(u-.5)*PI,b=v*PI;
     return [V(.117*sin(a),.153*cos(a)*sin(b),.127*cos(a)*cos(b)),cream[id]];
   });
   cover.tube(t=>V(.118*sin((t-.5)*PI),.001,.126*cos((t-.5)*PI)),.008,plum,ink,7,15);
   lids.push(lid);
   const ant=kin.joint('Feelers '+k,head,k*.16,.269,.029);
   const antenna=kin.shape(ant);
   function curl(t){return V(k*(.109*t+.134*t**3),.331*t-.193*t**5,.066*sin(t*PI))}
   antenna.tube(curl,t=>.019-.008*t,ink,shade[id],7,14);
   antenna.ellipse(curl(1),V(.038,.048,.044),dots?poppy:fiddle?sun:ink,11,8);
   ears.push(ant);
   if(dots){
     const wing=kin.joint('Scarlet shell '+k,body,k*.08,.226,-.053);
     const shell=kin.shape(wing);
     shell.ellipse(V(k*.117,-.198,-.118),V(.191,.331,.201),(u,v)=>rouge.clone().lerp(poppy,.351+.649*v),n+4,16);
     for(const [a,j,r] of [[-.49,.023,.057],[.356,-.167,.074],[-.67,-.252,.043],[.603,-.341,.041],[1.39,-.12,.062],[1.5,-.251,.037]]){
       const d=Math.sqrt(1-((j+.198)/.335)**2);
       shell.ellipse(V(k*(.117+.163*sin(a)*d),j,-.118-.171*cos(a)*d),V(r,r,r),ink,11,7);
     }
     flutter.push((t,beat,play)=>wing.rotation.z=k*(.371+.063*sin(t*4.1)+(play?.13*cos(beat):0)));
   }else{
     for(let j=0;j<2;j++){
       const hinge=kin.joint('Wing '+k+' '+j,body,.088*k,.115,-.119);
       const wing=kin.shape(hinge),w=(j?.371:.551)+(fiddle?.072:0),r=j?.115:.154;
       const patch=(u,v)=>V(k*w*u,r*sin(PI*u)**.621*v*(.74+.571*u),-.135*u*u+.023*v*v);
       wing.sheet(n,8,(u,v)=>{
         const a=Math.abs(2*v-1);
         return [patch(u,v*2-1),glass.clone().lerp(milk,.276+.724*s(a,.527,.999))];
       });
       for(const j of [-1,0,1])wing.tube(t=>patch(t,j*.981),.006,glass,milk,5,11);
       flutter.push((t,beat,play)=>{
         hinge.rotation.set(.24,k*(.31+.397*sin(t*(fiddle?14:31)+j)),
           k*((j?-.211:.427)+.074*sin(beat)*(play?1:0)));
       });
     }
   }
 }
 h.tube(t=>V((t-.5)*.141,-.119-.039*sin(PI*t),.373-.012*(2*t-1)**2),.009,ink,plum,9,16);
 const jaw=kin.joint('Voice',head,0,-.137,.351);
 const smile=kin.shape(jaw);
 smile.ellipse(V(),V(.057,.038,.019),plum,12,9);
 smile.ellipse(V(0,-.022,.008),V(.038,.014,.013),blush,12,8);
 // Flower in the hair.
 const clip=V(-.237,.247,.164);
 for(let i=0;i<6;i++){
   const a=TAU*i/6;
   h.ellipse(clip.clone().add(V(.063*sin(a),.058*cos(a),0)),V(.042,.046,.036),dots?milk:poppy,10,7);
 }
 h.ellipse(clip.clone().add(V(0,0,.041)),V(.041,.041,.028),sun,10,7);
 const mesh=kin.finish(parent);
 function pose(t,beat,playing=false,wave=0){
   const jump=max(0,sin(beat*.5));
   body.rotation.set(.061*sin(t*2.106),.063*sin(t*1.607),.049*cos(t*2.317)+(playing?.093*cos(beat*.5):0));
   body.position.y=.426+(playing?.035*jump:0);
   head.rotation.set(-.064+(playing?.123*cos(beat):0),-.134*sin(.979*t+id),-.082*cos(t*1.4)+wave*.218);
   const q=(t+id*1.13)%4.376;
   const blink=s(q,2.8,2.908)*(1-s(q,2.949,3.057));
   for(const lid of lids)lid.rotation.x=-1.431+2.731*blink;
   jaw.rotation.x=-1.134+(playing?.931*jump:.142);
   for(const [i,ear] of ears.entries())ear.rotation.set(.05*sin(t*3.13+i*3),.06,.18*cos(t*3.6+i));
   for(const tap of taps)tap(t,beat,playing,wave);
   for(const move of flutter)move(t,beat,playing);
 }
 pose(0,0);
 return {mesh,pose,head};
}
