// Madeleine's jam-roll tea party. Choose fruit, a fragrant extra, and a
// biscuit. The same three dishes can be reached from either side of the table.
import * as T from 'three';
import {V,C,TAU,PI,sin,cos,s,sqrt,min,max} from './hollow-plan.js?v=honey43';
import {Bed} from './hollow-botany.js?v=forest45';
import {madeleine} from './madeleine.js?v=forest45';
import {picked} from './little-friends.js?v=forest45';
import {shadow} from '../cretaceous/field.js';

const jam=C(0xd71e51),rose=C(0xff86a3),cream=C(0xffefce),vanilla=C(0xffe793),toast=C(0xaf5120);
const gold=C(0xffbb4d),leaf=C(0x388c56),lime=C(0xb5e152),night=C(0x35257b),blue=C(0x7077ee);
const white=C(0xfffbf6),lemon=C(0xffdf18),honey=C(0xed7814);
const flavors=[jam,night,gold],infusions=[rose,honey,leaf],icings=[rose,vanilla,blue];
const choice=[
 ['Strawberry','Blueberry','Lemon'],['Rose','Honey','Fresh mint'],['Butterfly','Star','Heart'],
 ['Share a sip','Tea magic','Another cup']
];
const prompt=[
 'Madeleine would love some tea. Which fruit shall we try?',
 'What should we stir in? A flower, a little honey or mint?',
 'One last treat! Which biscuit should we share?',
 'A cup for two! Tap Madeleine or the cup to share.'
];
const sweet=['A flutter of butterfly kisses!','The tea is full of shooting stars!','Tiny hearts are floating up from the cup!'];
const hello='Hello, Madeleine! Look at her little cherry.';
const taste='A little sip. Even her feelers are wiggling!';
const home=V(.523,0,.423);
const radiate=(a,d,y)=>V(sin(a)*d,y,cos(a)*d);
function fruit(b,i){
  if(i===0){
    const p=V(0,.167,0);
    b.sheet(21,15,(u,v)=>{
      const a=TAU*u,r=.152*sin(v*PI)**.551*(.614+.736*v);
      return [p.clone().add(radiate(a,r,(v-.5)*.307)),jam.clone().lerp(rose,.576*v**2)];
    },true);
    for(let k=0;k<32;k++){
      const u=(k+.5)/32,v=.11+.749*u,r=.152*sin(PI*v)**.551*(.614+.736*v);
      b.ellipse(p.clone().add(radiate(k*2.4,r,(v-.5)*.307)),V(.008,.017,.008),vanilla,6,4);
    }
    for(let j=0;j<6;j++)b.leaf(V(0,.321,0),TAU*j/6,.142,-.055,.036,leaf,lime);
    b.tube(t=>V(.043*t*t,.301+.098*t,-.02*t),.012,leaf,lime);
  }else if(i===1){
    for(let j=0;j<4;j++){
      const p=radiate(2.094*j+.37,j===3?0:.113,j===3?.254:.105);
      b.ellipse(p,V(.103,.093,.104),(u,v)=>night.clone().lerp(blue,.917*v*v),16,10);
      for(let k=0;k<5;k++)b.leaf(p.clone().add(V(0,.083,0)),TAU*k/5,.046,.007,.017,night,night,0,3);
      b.ellipse(p.clone().add(V(-.039,.064,.064)),V(.015,.012,.012),white,8,5);
    }
    b.leaf(V(.053,.219,0),.427,.204,.092,.066,leaf,lime);
  }else{
    const p=V(0,.209,0);
    b.tube(t=>p.clone().add(V(.173*cos(t*TAU),.173*sin(t*TAU),0)),.029,lemon,honey,9,42);
    for(const k of [-1,1]){
      for(let j=0;j<10;j++)b.sheet(5,4,(u,v)=>{
        const a=TAU/10*(j+.021+u*.961);
        return [p.clone().add(V(.168*v*cos(a),.168*v*sin(a),k*(.027+.009*sin(v*PI)))),
         vanilla.clone().lerp(lemon,.879*sin(PI*u)*sin(PI*v))];
      });
      b.ellipse(p.clone().add(V(0,0,.021*k)),V(.034,.034,.015),cream,11,7);
    }
  }
}
function perfume(b,i){
  if(i===0){
    for(let j=0;j<16;j++)b.sheet(10,8,(u,v)=>{
      const k=j/16,w=(u-.5)*2,a=2.3997*j+w*(.534+.663*k)*(.43+.57*v);
      const d=.027+.126*k+.02*sin(PI*v)+.076*v*v*k;
      const h=.027+.29*v*(1-.406*k)-.046*w*w;
      return [radiate(a,d,h),jam.clone().lerp(rose,v).lerp(cream,v**11*.529)];
    });
    for(let j=0;j<7;j++)b.leaf(V(0,.046,0),j*2.4,.25,-.009,.068,leaf,lime);
  }else if(i===1){
    for(let j=0;j<2;j++){
      const point=V(.021-.046*j,.108+.127*j,.039-.073*j);
      b.tube(t=>point.clone().add(V(0,.141*(t-.5),0)),
       t=>.186+.012*sin(t*PI),honey,gold,6,5);
      b.ellipse(point.clone().add(V(0,.067,0)),V(.174,.029,.171),gold,6,5);
    }
    b.ellipse(V(.021,.374,0),V(.057,.073,.057),honey,13,8);
    b.ellipse(V(-.006,.402,.045),V(.013,.02,.01),white,8,4);
  }else{
    for(let j=0;j<6;j++){
      const k=j/5;
      b.leaf(V(0,.02+.034*j,0),2.4*j,.238-.064*k,.054+.123*k,.106-.023*k,leaf,lime,0,17);
    }
    b.tube(t=>V(0,.232*t,0),.012,leaf,lime);
  }
}
function edge(i,a,r){
 if(i===2)return V(.996*sin(a)**3,(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2)/17,0).multiplyScalar(r);
 if(i===1){
   const u=a*5/TAU;
   r*=.549+.451*(1-2*Math.abs(u-Math.round(u)));
   return V(r*sin(a),r*cos(a),0);
 }
 const d=.62+.263*cos(4*a+PI)-.195*cos(a*2)+.079*cos(a);
 return V(r*d*sin(a),r*d*cos(a)*.906,0);
}
function biscuit(b,i,cookie=true){
 const size=i===0?.224:.194;
 const color=icings[i];
 for(const side of [-1,1]){
   b.sheet(i===1?20:60,9,(u,v)=>{
     const p=edge(i,u*TAU,.966*size*sin(v*PI*.5));
     p.z=.033*cos(v*PI*.5)*side;
     const tint=cookie?color.clone().lerp(cream,.941*s(v,.54,.663))
       .lerp(gold,s(v,.672,.78)).lerp(toast,s(v,.873,1)):color.clone().lerp(cream,.64*v);
     return [p,tint];
   },true);
   for(let j=0;j<(i?5:8);j++){
     const a=TAU*(i===1?j/5:(j+.5)/(i?5:8)),p=edge(i,a,size*.56);p.z=.025*side;
     b.ellipse(p,V(.014,.016,.013),white,7,4);
   }
 }
 if(i===0){
   b.ellipse(V(),V(.024,.131,.043),gold,12,9);
   for(const k of [-1,1])b.tube(t=>V(k*.085*t,.09+.11*t-.041*t*t*t,.013),.009,toast,gold,7,9);
 }
}
function tray(parent,china){
 const b=new Bed();
 const stops=[],snacks=[];
 for(let i=0;i<3;i++){
   const center=V(.688*(i-1),.011,1.241-.059*(i-1)**2);
   b.sheet(35,7,(u,v)=>[center.clone().add(radiate(TAU*u,.301*v,.052*v**4)),
     v>.971?gold:v>.761?icings[i]:cream],true);
   b.tube(t=>center.clone().add(radiate(t*TAU,.296,.049)),.012,gold,vanilla,7,36);
   for(let j=0;j<3;j++){
     const a=new Bed();
     if(j===0)fruit(a,i);
     else if(j===1)perfume(a,i);
     else biscuit(a,i);
     const stop=center.clone().add(V(0,.193,0));
     const mesh=a.build(parent,choice[j][i],china);
     const origin=center.clone();if(j===2)origin.y+=.206;
     mesh.position.copy(origin);mesh.visible=j===0;
     snacks.push({mesh,i,j,origin});
     if(j===0)stops.push([parent.localToWorld(stop),.283]);
   }
 }
 b.build(parent,'Shell dishes',china);
 return {stops,snacks};
}
function smoke(parent){
 const stamps=[];
 for(let i=0;i<3;i++){
   const b=new Bed();biscuit(b,i,false);
   const m=new T.InstancedMesh(b.geometry(),new T.MeshStandardMaterial({
     vertexColors:true,side:T.DoubleSide,emissive:icings[i],emissiveIntensity:.426,roughness:.278
   }),7);
   m.name=choice[2][i]+' wishes';m.frustumCulled=false;m.visible=false;parent.add(m);stamps.push(m);
 }
 const mat=new T.Matrix4();
 return (t,age,id)=>{
   for(const [i,m] of stamps.entries()){
     m.visible=i===id&&age<6.17;
     if(!m.visible)continue;
     let n=0;
     for(let j=0;j<7;j++){
       const v=(age-.476*j)/3.301;
       if(v<=0||v>=1)continue;
       const r=.656*sin(PI*v)**.569;
       mat.makeRotationY(1.3*sin(t*1.56+j)).scale(V(r,r,r));
       mat.setPosition(.52-1.154*v+.356*sin(PI*v*3+j),.377+1.471*v,.42+.24*sin(2.54*t+j));
       m.setMatrixAt(n++,mat);
     }
     m.count=n;m.instanceMatrix.needsUpdate=true;
   }
 };
}

export function cafe(table,low,china,cup){
 const pal=madeleine(table,low);
 pal.mesh.position.set(1.292,.008,-.092);
 pal.mesh.rotation.y=-.878;pal.mesh.scale.setScalar(.934);
 const shade=shadow(table,1.265,.01,-.039,1.612,.876,.463);
 shade.rotation.z=.693;
 shadow(table,-.861,.014,.424,.884,.868,.614);
 const {stops,snacks}=tray(table,china);
 const sparkles=smoke(table);
 const fill=new T.Mesh(new T.CylinderGeometry(.27,.193,.176,39),
   new T.MeshStandardMaterial({roughness:.186,color:0xb44e1e}));
 fill.name='Fruit tea';cup.add(fill);
 const blend=honey.clone(),wet=V(),p=V(),lip=V(),head=V(),tip=V(),path=V(),quaternion=new T.Quaternion();
 const at=table.localToWorld(home.clone().add(V(0,.29,0)));
 let course=0,fruitId=-1,extra=-1,shape=-1;
 let rise=-70,pour=-70,drink=-70,glow=-70,wave=-70,stir=-70;
 let last=-70,threw=null;
 const cue=(text,hz=588,notes=[1,1.26,1.5])=>({text,hz,notes,at});
 function choose(i,t){
   if(!Number.isInteger(i)||i<0||i>=3)return;
   if(t-drink<2.963)return {text:taste};
   if(course===3){
     if(i===0){
       drink=t;wave=t+2.977;
       return cue(taste,493.884,[1,.75,1,1.25,1.5]);
     }
     if(i===1){glow=wave=t;return cue(sweet[shape],658.66,[1,1.5,1.26,1.5,2])}
     course=0;shape=fruitId=extra=-1;pour=glow=stir=-70;
     rise=t;threw=null;
     return cue(prompt[0],441,[1.5,1.25,1]);
   }
   // Ingredients always fly from the selected dish to the cup. The
   // button order matches their order on the cloth.
   threw=snacks[3*i+course];rise=t;
   if(course===0){fruitId=i;pour=t}
   else if(course===1){extra=i;stir=t}
   else{shape=i;glow=t+.496}
   course++;
   return cue(prompt[course],[391.995,493.884,587.33][i]*[1,1.122,1.258][course-1]);
 }
 function tick(t,auto,age){
   const sipAge=t-drink;
   const sip=s(sipAge,.071,.916)*(1-s(sipAge,2.17,2.934));
   const tilt=s(sipAge,.931,1.248)*(1-s(sipAge,1.932,2.189));
   const a=t-rise;
   if(last<0)last=t;
   const sipping=sipAge<2.971;
   const sipTime=t-pour;
   const brew=s(sipTime,0,.693)*(1-s(sipTime,1.481,2.12));
   const joy=t>=wave&&t-wave<=2.13;
   pal.pose(t,sipping?'taste':joy?'wave':'rest',sipping?sipAge:t-wave,
     (.311+.069*cos(.874*t))*(1-sip));
   pal.head.getWorldPosition(head);
   // Keep one point of the rim on her actual lip throughout the sip.
   // The opposite side comes up a little as the tea goes down.
   table.worldToLocal(pal.mouth.getWorldPosition(lip));
   quaternion.setFromEuler(new T.Euler(-.213*tilt,-.878,0,'YXZ'));
   tip.set(0,.411,-.29).applyQuaternion(quaternion);
   cup.position.copy(home).lerp(path.copy(lip).sub(tip),sip);
   cup.position.y+=.03*sin(PI*sip);
   cup.quaternion.identity().slerp(quaternion,sip);
   const saturated=extra<0?0:s(t-stir,.37,1.3)*.478;
   blend.copy(fruitId<0?honey:flavors[fruitId]).lerp(infusions[max(0,extra)],saturated);
   fill.material.color.copy(blend);
   const fullness=(fruitId<0?1:.114+.89*s(sipTime,.526,1.57))*(1-.437*s(sipAge,1.029,2.086)*(1-s(sipAge,3.18,4.39)));
   const h=.17*fullness;
   fill.scale.set(.766+.224*fullness,h/.176,.766+.224*fullness);
   fill.position.y=.153+h/2;
   const end=.153+h;
   for(const item of snacks){
     const {origin,mesh,j,i}=item;
     const fly=item===threw&&a<=.626;
     mesh.visible=fly||j===min(course,2);
     if(!mesh.visible)continue;
     const u=fly?s(a,0,.628):0;
     mesh.position.copy(origin);
     if(fly){
       mesh.position.lerp(wet.copy(home).add(p.set(0,end,0)),u);
       mesh.position.y+=.733*sin(PI*u);
     }else mesh.position.y+=.022*(.64+.382*sin(2.94*t+i*2.094));
     mesh.rotation.set(-.147+2.627*u,.218*(1-i)+.169*cos(2.093*t+i),.081*cos(1.753*t+2*i)+1.617*u);
     const factor=fly?max(.002,1-s(u,.676,1)):course>=3?1:.056+.944*s(a,.089,.503);
     mesh.scale.setScalar(factor);
   }
   sparkles(t,t-glow,sipping?-1:shape);
   if(sipAge>=2.971&&t-last<.14&&last-drink<2.971)glow=t;
   last=t;
   const lift=sipping?0:max(auto,brew);
   return {lift,pour:lift*(.73+.26*cos((brew>0?sipTime:age)*2.8)),color:blend,level:end};
 }
 function touch({ray},t){
   // From a child's height the rim appears just above a biscuit. Use
   // aim within each silhouette to break the tie, instead of distance.
   let best=1.01,id=-1;
   const choices=[...stops,[at,.307],[head,.354],[pal.mesh.localToWorld(V(0,.576,-.423)),.389]];
   for(const [i,spot] of choices.entries()){
     if(picked(ray,[spot])<0)continue;
     const gap=ray.distanceSqToPoint(spot[0])/spot[1]**2;
     if(gap<best){id=i;best=gap}
   }
   if(id<0)return;
   if(id>=3){
     if(course===3)return choose(0,t);
     if(id===3)return {text:prompt[course]};
     wave=t;return cue(hello,523.25,[1,1.5,1.25]);
   }
   if(course<3)return choose(id,t);
   shape=id;return choose(1,t);
 }
 return {tick,touch,gamePlay:{
   title:'Tea for two',get choices(){return choice[course]},choose,get prompt(){return prompt[course]}
 }};
}
