// Each tart is made in its own local x,z plane, then set on a tilted
// turntable. Hand and controller hits use those same coordinates.
import * as T from 'three';
import {V,C,TAU,group,shadow} from '../cretaceous/field.js';
import {Inlay,gold,champagne,pearl,rose,teal} from './ornaments.js?v=opal5';
import {Bed} from './hollow-botany.js?v=forest45';
import {pocketPal} from './pocket-pals.js?v=forest45';

const {PI,sin,cos,abs,max,min,hypot,atan2}=Math,{smoothstep:s,clamp}=T.MathUtils;
const butter=C(0xffc252),toast=C(0x98411d),milk=C(0xfff6d9),flour=C(0xfffcf3);
const red=C(0xe31840),berry=C(0x760c37),leaf=C(0x65a72b),mint=C(0xc5e261);
const jam=[0xea214a,0x823cae,0xffb727];
const words=[['Scalloped','Heart','Star'],['Strawberry','Blueberry','Lemon'],
  ['Add berry','Pipe cream','Serve tart'],['Let him taste','Sprinkles','Bake another']];
const prompts=['Crumpet has warmed the oven. Which shape shall we bake?',
 'A golden crust! Which filling would you like?',
 'Tap the tart to place berries or cream. Tap one again to pick it up.',
 'Your tart is ready! Should Crumpet try a little bite?'];

function point(shape,t,w=1,y=0){
 const a=TAU*t;
 if(shape===1)return V(.578*w*sin(a)**3,y,w*(.036-.0347*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))));
 const r=w*(shape===2?.469+.111*cos(5*a):.531+.025*cos(10*a));
 return V(r*sin(a),y,-r*cos(a));
}
function crust(shape,low){
 const b=new Bed();
 const profile=[[0,0],[.78,.003],[.85,.029],[.96,.127],[1,.192],[.981,.216],[.923,.23],[.862,.211],[.802,.089],[0,.087]];
 b.sheet(low?108:180,profile.length-1,(u,v)=>{
   const j=Math.round(v*(profile.length-1)),[w,y]=profile[j],ripple=cos(TAU*30*u);
   const heat=.253+.523*sin(v*PI)+.15*ripple+.113*cos(u*TAU*17);
   const c=toast.clone().lerp(butter,heat).lerp(milk,j===5?.41:.029);
   return [point(shape,u,w*(1+.019*ripple),y+.005*ripple*w),c];
 },true);
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.841});
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 crust;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncrust=position;');
   shader.fragmentShader='varying vec3 crust;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=fract(floor(crust*139.)*vec3(.1191,.1267,.1153));
      p+=dot(p,p.zyx+37.71);
      float fleck=fract((p.x+p.y)*p.z);
      diffuseColor.rgb*=1.+.32*(fleck-.5)*(1.-smoothstep(.003,.023,length(fwidth(crust))));
   `);
 };
 return new T.Mesh(b.geometry(),mat);
}
function filling(shape,low){
 const b=new Bed();
 b.sheet(low?60:95,15,(u,v)=>{
   const r=.863*v;
   const p=point(shape,u,r,.186+.026*(1-v**4)+.0026*cos(u*TAU*17)*v);
   return [p,flour.clone().multiplyScalar(.61+.421*(1-v**6))];
 },true);
 const mat=new T.MeshPhysicalMaterial({roughness:.264,clearcoat:.53,clearcoatRoughness:.214,vertexColors:true,side:T.DoubleSide});
 return new T.Mesh(b.geometry(),mat);
}
function strawberry(low){
 const b=new Bed();
 const pos=(u,v)=>{
   const a=TAU*u,y=PI*(v-.5),r=.078*cos(y)*(.85-.317*sin(y));
   return V(sin(a)*r,.073+.089*sin(y),cos(a)*r);
 };
 b.sheet(low?20:32,16,(u,v)=>[pos(u,v),berry.clone().lerp(red,.37+.637*sin(v*PI*.77))],true);
 for(let i=0;i<(low?14:29);i++){
   const v=.167+.651*(i+.5)/(low?14:29);
   b.ellipse(pos(i*.382,v),V(.0041,.0067,.0041),butter,5,4);
 }
 for(let j=0;j<5;j++)b.leaf(V(0,.026,0),j*TAU/5,.105,.008,.024,leaf,mint,0,4);
 return b.geometry();
}
function cream(low){
 const b=new Bed();
 b.sheet(low?20:30,low?16:24,(u,v)=>{
   const a=u*TAU+4.41*v,edge=sin(6*u*TAU);
   const r=(.091-.02*v-.071*v**3)*(.885+.116*edge);
   const p=V(r*sin(a)+.037*v**4,.15*v+.018*sin(v*PI),r*cos(a)+.021*v**6);
   return [p,milk.clone().lerp(flour,v).multiplyScalar(.871+.108*edge+.053*v)];
 },true);
 return b.geometry();
}

function plates(parent,low){
 const b=new Inlay(low),flat=[PI/2,0,0];
 b.turn('nacre',pearl,0,0,0,[[.501,-.047],[.606,-.038],[.657,.029],[.656,.061],[.618,.067],[.579,.003],[0,0],[0,-.047],[.501,-.047]],low?52:86);
 b.ring('gilt',gold,0,.066,0,.636,.012,flat,null,68);
 b.ring('gilt',champagne,0,.016,0,.59,.009,flat,null,68);
 for(let j=0;j<40;j++){
   const a=j*TAU/40;
   b.bead('enamel',j%2?rose:teal,.617*sin(a),.042,.617*cos(a),.013,.018,.021,[.06,a,0],7);
 }
 return b.finish(parent,false);
}

export function kitchen(base,actor,low,ring){
 const root=group(base);
 root.name='Crumpet’s kitchen';
 const friend=pocketPal(root,'chipmunk',low),baker=friend.mesh;
 baker.position.set(-.651,1.012,-.084);baker.scale.setScalar(.962);
 shadow(root,-.633,1.008,-.084,1.33,.923,.36);
 const tray=group(root,.543,1.667,.011);
 tray.rotation.x=1.029;
 const foot=new Inlay(low);
 foot.turn('nacre',pearl,.541,.984,-.086,[[0,0],[.306,.004],[.279,.087],[.093,.117],[.08,.552]],low?16:28);
 foot.finish(root,false);
 const plate=plates(tray,low);
 const shells=[],glazes=[];
 for(let i=0;i<3;i++){
   const pie=crust(i,low),base=filling(i,low);
   tray.add(pie,base);shells.push(pie);glazes.push(base);
   pie.name='Tart shell '+i;base.name='Lemon and berry preserve '+i;
 }
 const material=new T.MeshStandardMaterial({roughness:.438,vertexColors:true,side:T.DoubleSide});
 const fruit=strawberry(low),icing=cream(low);
 const decorations=Array.from({length:10},(_,i)=>{
   const m=new T.Mesh(i%2?icing:fruit,material);m.name='Topping '+i;tray.add(m);return m;
 });
 const sweets=new Bed();
 for(let i=0;i<32;i++){
   const d=.18*Math.sqrt((i+.15)/32),a=i*2.4,x=d*sin(a),z=d*cos(a)+.057;
   sweets.ellipse(V(x,.216,z),V(.009,.009,.016),C([0x1ab7cd,0xffefad,0xff5a79,0xb47be7][i%4]),7,5);
 }
 const sugar=sweets.build(tray,'Candy stars',material);
 const sample=new T.Mesh(icing,material);root.add(sample);
 const taster=group(root);
 const jelly=Array.from({length:3},(_,j)=>{
   const m=new T.Mesh(new T.SphereGeometry(.149,low?14:26,14),new T.MeshPhysicalMaterial({color:jam[j],clearcoat:.57,roughness:.24}));
   m.scale.y=.631;return m;
 });
 const proofs=shells.map(shell=>shell.clone());
 for(const m of proofs)m.scale.setScalar(.31);
 const stamp=[new T.Mesh(fruit,material),new T.Mesh(icing,material)];
 for(const mesh of stamp)mesh.scale.setScalar(1.63);
 const flag=new Inlay(low);
 flag.rod('gilt',gold,V(),V(0,.196,0),.013);
 flag.bead('silk',0xeb2555,-.037,.19,0,.063,.095,.044,[0,0,.736]);
 flag.bead('silk',0xeb2555,.037,.19,0,.063,.095,.044,[0,0,-.736]);
 stamp.push(flag.finish(taster,false));
 const pans=Array.from({length:3},(_,i)=>{
   const spot=group(taster,(i-1)*.897,1.144,.622);
   const b=new Inlay(low);
   b.turn('nacre',pearl,0,0,0,[[0,-.066],[.159,-.068],[.226,-.019],[.218,.035],[.156,.004],[0,.004]],22);
   b.ring('gilt',gold,0,.029,0,.221,.009,[PI/2,0,0],null,29);
   b.finish(spot,false);
   spot.add(proofs[i],jelly[i],stamp[i]);spot.rotation.x=.436;
   return spot;
 });
 let active=false,action='rest',then=-99,stage=0,mold=0,fruitId=0;
 let start=-99,pour=-99,served=-99,taste=-99,selected=0,frosted=false,hint=prompts[0];
 let items=[];
 const plateTop=p=>point(mold,p,.586,.204);
 function stampAt(p,t){
   const chosen=decorations[items.length];
   chosen.geometry=selected?icing:fruit;
   chosen.position.copy(p);chosen.rotation.y=items.length*2.4;
   items.push({p,kind:selected,at:t});
 }
 function scatter(){
   items=[];
   for(let j=0;j<8;j++){selected=j%2;stampAt(plateTop(j/8),-99)}
 }
 scatter();selected=0;
 const at=base.localToWorld(tray.position.clone());
 function announce(text,actionName,t,hz=523,notes=[1,1.25,1.5]){
   if(actionName){action=actionName;then=t}
   hint=text;
   return {text,game:true,hz,notes,at};
 }
 function serve(t){
   stage=3;served=t;ring(t);
   return announce(prompts[stage],'hop',t,440,[1,1.25,1.5,2,2.5]);
 }
 function add(i,t,p){
   selected=i;
   if(items.length===decorations.length)return serve(t);
   const fits=q=>items.every(k=>hypot(q.x-k.p.x,q.z-k.p.z)>.115);
   if(!p||!fits(p)){
     const candidates=[...Array.from({length:9},(_,j)=>plateTop(j/9)),V(0,.207,.064)];
     p=candidates.find(fits);
     if(!p)return serve(t);
   }
   stampAt(p,t);
   const count=items.length;
   if(count===decorations.length)return serve(t);
   return announce(i?'A curl of cream! Tap the tart to pipe another.':'A sweet berry! Tap the tart to add another.',i?'wave':'stir',t,392+count*33,[1,1.5]);
 }
 function choose(i,t){
   if(i<0||i>2)return;
   if(!stage){
     mold=i;stage=1;start=t;items=[];frosted=false;
     return announce(prompts[stage],'wave',t,392);
   }
   if(stage===1){
     fruitId=i;stage=2;pour=t;selected=0;
     return announce(prompts[stage],'stir',t,494,[1,1.125,1.25,1.5]);
   }
   if(stage===2)return i===2?serve(t):add(i,t);
   if(i===0){taste=t;return announce('Crumpet takes a bite. Even his whiskers are smiling!','taste',t,523,[1,1.5,2,1.5,1.25])}
   if(i===1){
     frosted=!frosted;
     return announce(frosted?'A shower of sprinkles!':'Just the fruit and cream.','clap',t,784,[1.5,1,1.25]);
   }
   stage=0;
   return announce(prompts[0],'wave',t,494,[1,.75,1.25]);
 }
 function tick(t,eye){
   const local=base.worldToLocal(eye.clone());
   const d=hypot(local.x,local.z);
   root.visible=d<(low?12:19);
   if(!root.visible)return;
   const dir=atan2(local.x-baker.position.x,local.z-baker.position.z);
   const show=t-served;
   const idle=t-then>2.36;
   const greet=idle&&d<8.4&&!active&&t%8.32<2.32;
   baker.rotation.y=.113+clamp(dir,-.65,.65)*.473;
   friend.pose(t,greet?'wave':idle?'rest':action,greet?t%8.32:t-then,dir-baker.rotation.y);
   taster.visible=active&&stage!==3;
   for(const a of actor)a.cake.visible=!active;
   for(let i=0;i<3;i++){
     shells[i].visible=i===mold;
     const filling=glazes[i];filling.visible=i===mold&&stage!==1;
     filling.material.color.setHex(jam[fruitId]);
     filling.scale.setScalar(.043+.957*s(t-pour,0,.774));
     filling.position.y=(1-filling.scale.y)*.141;
     proofs[i].visible=!stage;jelly[i].visible=stage===1;stamp[i].visible=stage===2;
     pans[i].position.y=1.132+.013*sin(t*2.88+i*2.43);
   }
   sugar.visible=frosted;
   for(const [i,o] of decorations.entries()){
     o.visible=i<items.length;
     if(o.visible){
       const age=t-items[i].at,u=s(age,0,.32);
       o.scale.setScalar(.117+.883*u+.129*sin(PI*u));
       o.position.y=items[i].p.y+.184*(1-u);
     }
   }
   tray.rotation.x=1.029+.031*sin(t*1.997);
   tray.rotation.y=TAU*s(show,0,2.77);
   tray.position.y=1.667+.091*sin(PI*s(t-start,0,.62))+.12*sin(PI*s(show,0,2.77));
   const n=s(t-taste,.083,1.094);
   sample.visible=t-taste>=0&&n<1;
   if(sample.visible){
     const mouth=friend.skull.localToWorld(V(0,-.128,.418));
     sample.position.copy(tray.position).lerp(root.worldToLocal(mouth),n);
     sample.position.z+=.372*(1-n);
     sample.position.y+=.39*sin(n*PI);
     sample.scale.setScalar(1-s(n,.716,1));
   }
 }
 function touch(ray,t){
   if(!root.visible)return;
   root.updateWorldMatrix(true,true);
   if(taster.visible){
     for(const [j,pan] of pans.entries()){
       const target=pan.getWorldPosition(V());
       if(ray.ray.origin.distanceTo(target)<12&&ray.ray.distanceSqToPoint(target)<.0518)return choose(j,t);
     }
   }
   const hit=ray.intersectObjects([baker,...plate.children,...shells,...glazes,...decorations,sugar],false)
     .find(h=>h.object.visible&&h.distance<12);
   if(!hit)return;
   if(hit.object===baker){
     if(stage===3)return choose(0,t);
     return announce('Hello, Crumpet! Shall we bake something together?','wave',t);
   }
   if(stage===2){
     const i=decorations.indexOf(hit.object);
     if(i!==-1){
       items.splice(i,1);
       for(let j=i;j<items.length;j++){
         decorations[j].geometry=items[j].kind?icing:fruit;
         decorations[j].position.copy(items[j].p);
       }
       return announce('All picked up. There’s room for another topping!','clap',t);
     }
     if(hit.object===glazes[mold]){
       const p=tray.worldToLocal(hit.point.clone());p.y=.207;
       return add(selected,t,p);
     }
   }
   return {game:true,text:hint};
 }
 return {tick,touch,gamePlay:{title:'Bake a tart',choose,get prompt(){return hint},get choices(){return words[stage]},
   focus(on){active=on}}};
}
