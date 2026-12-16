// Compose a coloured window on the porch. The same nineteen colours
// shine from the wax and lanterns inside Honey Lantern Hall.
import * as T from 'three';
import {V,C,cos,sin,sqrt,TAU,PI,s} from './hollow-plan.js?v=honey43';
import {Bed} from './hollow-botany.js?v=forest45';
import {picked} from './little-friends.js?v=forest45';

const id='vale.lantern.v1';
const tones=[0xe82f72,0x6934ee,0x1476fd,0x03d9c3,0x8ed422,0xffb714,0xff510d].map(C);
const names=['Rose','Violet','Blue','Mint','Lime','Honey','Coral'];
const amber=C(0xd37914),gold=C(0xffcc63),milk=C(0xfffadd),umber=C(0x834427),wax=C(0xffc578);
const center=V(28,4.88,-28.943);
const start='Tap a cell or paint the one with a star. The little drops change colors.';
const returning='Your lantern is here! Take a look at the colors inside the hall.';
const shine='Walk through the doorway! Your colors light up the whole hall.';
const more='Move the star, undo a color or light up the hall.';
const paint='Try a new color or choose More to light up the hall.';
const clean='The lantern is clear. Try a new pattern!';
const undo='One step back. Which cell should sparkle next?';
const all='All nineteen cells are glowing! Choose More to light up the hall.';
const setup='Pick a color for the lantern before we light it.';
const empty='There are no more steps to undo.';
const tick=(a,r,z=0)=>V(r*sin(a),r*cos(a),z);
const keyPosition=[];
for(let i=0;i<=2;i++){
 const layer=[];
 for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
   if(Math.max(Math.abs(x),Math.abs(y),Math.abs(y+x))!==i)continue;
   layer.push(V((x+.5*y)*.482,y*.482*sqrt(.75),0));
 }
 layer.sort((a,b)=>Math.atan2(a.x,a.y)-Math.atan2(b.x,b.y));
 keyPosition.push(...layer);
}
function tray(){
 const b=new Bed();
 for(const p of keyPosition){
   b.sheet(6,5,(u,v)=>{
     const r=[.267,.269,.282,.282,.266,.266][Math.round(5*v)];
     const z=[-.06,-.069,-.036,.033,.068,.062][Math.round(5*v)];
     return [tick(TAU*u,r,z).add(p),amber.clone().lerp(milk,.25+v*.641)];
   },true);
 }
 for(const r of [1.264,1.337]){
   b.tube(t=>tick(TAU*t,r),.033,umber,gold,8,79);
 }
 for(let i=0;i<24;i++){
   const a=TAU*i/24;
   b.ellipse(tick(a,1.301),V(.041,.041,.041),i%2?gold:milk,10,6);
   if(i%4)continue;
   b.tube(t=>tick(a,.948+.37*t,-.012),.03,amber,gold,8,4);
   for(const k of [-1,1]){
     const petal=t=>tick(a+k*.452*t,1.225-.116*sin(t*PI),-.018);
     b.tube(petal,.016,gold,milk,7,19);
   }
 }
 for(let j=0;j<6;j++){
   const a=PI*j/3;
   for(const k of [-1,1]){
     b.tube(t=>tick(a+k*.414*t,1.348+.103*sin(t*PI),.019),.016,amber,milk,6,12);
   }
 }
 for(let j=-1;j<=1;j++){
   b.tube(t=>V(.671*j,1.126+.793*t,-.534*t),.022,umber,gold,7,9);
   for(let i=0;i<4;i++)b.ellipse(V(.671*j,1.219+.181*i,-.046-.122*i),V(.041,.063,.041),gold,10,6);
 }
 return b;
}
function pane(){
 const b=new Bed();
 for(const k of [-1,1])b.sheet(6,7,(u,v)=>{
   const ring=[.0001,.12,.14,.16,.21,.238,.259,.269][Math.round(v*7)];
   const depth=k*(.089-.053*v**3);
   const color=milk.clone().multiplyScalar(.949+.241*cos(12*u+v*4));
   return [tick(u*TAU,ring,depth),color];
 },true,k<0);
 b.ellipse(V(-.077,.119,.087),V(.043,.026,.015),milk,9,5);
 return b.geometry();
}
function drop(){
 const b=new Bed();
 b.sheet(16,12,(u,v)=>{
   const a=u*TAU,r=.142*(1.526-v*1.163)*sin(v*PI)**.73;
   return [V(r*sin(a),.423*(v-.5),r*cos(a)),milk.clone().multiplyScalar(.68+.68*v)];
 },true);
 b.ellipse(V(-.065,.012,.116),V(.028,.047,.021),milk,9,6);
 return b.geometry();
}
function halo(){
 const b=new Bed();
 b.tube(t=>tick(TAU*t,.237),.017,gold,milk,7,29);
 b.sheet(10,4,(u,v)=>{
   const r=(.138-.061*(Math.round(u*10)%2))*v;
   return [tick(u*TAU,r,.049*(1-v)),milk.clone().lerp(gold,v)];
 },true);
 return b.geometry();
}
export function lanternStudio(parent,{low,sound},state,light){
 const root=new T.Group();root.name='Lantern studio';parent.add(root);
 root.position.copy(center);
 const frame=tray().build(root,'Gold honeycomb frame',
   new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.29,metalness:.361}));
 const paintwork=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.163,metalness:.248});
 paintwork.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 bead;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nbead=position;');
   shader.fragmentShader='varying vec3 bead;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float edge=1.-abs(dot(normal,normalize(vViewPosition)));
     vec3 glow=diffuseColor.rgb*(.371+pow(clamp(edge,0.,1.),2.)*.97);
     vec2 p=bead.xy;
     float r=length(p),a=atan(p.y,p.x);
     float lily=abs(r-(.116+.074*cos(6.*a)));
     float line=1.-smoothstep(.003,.007+fwidth(lily),lily);
     float rim=1.-smoothstep(.002,.006+fwidth(r),abs(r-.202));
     float jewel=smoothstep(.184,.224,abs(bead.y));
     float glint=exp(-length((p-vec2(-.081,.133))*vec2(.731,1.23))*58.);
     float stone=pow(1.-smoothstep(.0,.159,length(p-vec2(.028,-.094))),2.);
     outgoingLight=outgoingLight*.661+glow*(.833+.224*sin(6.*a+r*26.));
     outgoingLight+=diffuseColor.rgb*stone*1.26+vec3(glint*3.4);
     outgoingLight+=vec3(.586,.371,.106)*(.531*line+.729*rim)*(1.-jewel);
     #include <opaque_fragment>`);
 };
 const panes=new T.InstancedMesh(pane(),paintwork,19);
 const palette=new T.InstancedMesh(drop(),paintwork,7);
 const wire=new Bed();
 const colorPositions=tones.map((_,i)=>tick(PI+.231*(3-i),1.58,.011));
 for(const p of colorPositions){
   wire.tube(t=>p.clone().multiplyScalar(.81+.18*t),.014,gold,milk,8,3);
   wire.ellipse(p.clone().add(V(0,.174,0)),V(.062,.05,.062),gold,9,6);
   wire.ellipse(p.clone().add(V(0,-.184,0)),V(.039,.038,.036),milk,8,6);
 }
 wire.build(root,'Threads of honey',frame.material);
 const mark=new T.Mesh(halo(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 const choice=new T.Mesh(new T.TorusGeometry(.222,.016,8,31),new T.MeshBasicMaterial({color:0xfff6be}));
 mark.name='Painter’s star';choice.name='Current brush';panes.name='Honey panes';palette.name='Honey brushes';
 for(const mesh of [panes,palette,mark,choice]){mesh.frustumCulled=false;root.add(mesh)}
 const memory=Array(19).fill(-1),history=[],rayTargets=[];
 let brush=0,index=0,easel=false,menu=false,painted=-1,previous=-80;
 let line=start;
 try{
   const saved=JSON.parse(localStorage.getItem(id));
   if(Array.isArray(saved)&&saved.length===19&&saved.every(i=>Number.isInteger(i)&&i>=-1&&i<7)&&saved.some(i=>i>=0)){
     memory.splice(0,19,...saved);line=returning;
     index=Math.max(0,memory.indexOf(-1));
   }
 }catch{}
 const glass=state.lanternColors={value:Array.from({length:19},()=>C(0))};
 const mat=new T.Matrix4(),tint=C(0xffffff);
 function sync(save=true){
   const palette=memory.filter(k=>k>=0);
   for(const [i,k] of memory.entries()){
     // Repeat the selected colours around the hall even when only one
     // cell has been painted. Leave the other panes on the easel blank.
     if(palette.length)glass.value[i].copy(tones[k>=0?k:palette[i%palette.length]]);
     else glass.value[i].setRGB(0,0,0);
   }
   if(save)try{localStorage.setItem(id,JSON.stringify(memory))}catch{}
 }
 sync(false);
 function update(t,eye){
   const dist=center.distanceToSquared(eye);
   root.visible=dist<(low?29:44)**2;
   if(!root.visible)return;
   // Slide the hanging window higher in its arch as a rider approaches,
   // leaving space for the tallest mount's horn and both camera modes.
   const raise=1-s(Math.hypot(eye.x-center.x,eye.z-center.z),2.6,4.76);
   root.position.y=center.y+1.713*raise;
   const heat=state.pulses[1].value;
   rayTargets.length=0;
   for(const [i,p] of keyPosition.entries()){
     const k=memory[i],pulse=i===painted?1-s(t-previous,.154,1.041):0;
     const glow=.976+heat*.523*(.6+.4*sin(t*3.411-.202*i))+.27*pulse;
     tint.copy(k<0?wax:tones[k]).multiplyScalar(glow);
     if(k<0)tint.multiplyScalar(.56+.133*cos(t*1.238+i*2.71));
     panes.setColorAt(i,tint);
     mat.makeTranslation(p.x,p.y,.081*pulse);
     panes.setMatrixAt(i,mat);
     rayTargets.push([p.clone().add(root.position),.261]);
   }
   for(const [i,p] of colorPositions.entries()){
     palette.setColorAt(i,tones[i]);
     mat.makeRotationY(.349*sin(2.138*t+i)).setPosition(p);
     palette.setMatrixAt(i,mat);
     rayTargets.push([p.clone().add(root.position),.171]);
   }
   mark.visible=easel||t-previous<1.4;
   mark.position.copy(keyPosition[index]);mark.position.z=.214;
   mark.rotation.z=.177*sin(t*2.17);
   choice.position.copy(colorPositions[brush]);choice.position.z=.074;
   choice.scale.setScalar(1+.071*sin(t*4.663));
   for(const mesh of [palette,panes]){
     mesh.instanceColor.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true;
   }
 }
 function note(t,text,key=brush){
   menu=false;line=text;
   sound?.instrument?.('bells',key,.82,5);
   return {text};
 }
 function stain(i,t){
   if(memory[i]!==brush){
     if(history.length>=96)history.shift();
     history.push([i,memory[i]]);
     memory[i]=brush;sync();
   }
   painted=i;previous=t;
   index=(i+1)%19;
   if(memory.includes(-1))while(memory[index]>=0)index=(index+1)%19;
   return note(t,memory.includes(-1)?paint:all);
 }
 function choose(i,t){
   if(!Number.isInteger(i)||i<0||i>2)return;
   if(menu){
     if(i===0){
       index=(index+1)%19;
       return note(t,start);
     }
     if(i===1){
       if(!history.length)return note(t,empty);
       const [last,before]=history.pop();
       index=last;memory[last]=before;sync();
       return note(t,memory.every(i=>i<0)?clean:undo);
     }
     if(!memory.some(i=>i>=0))return note(t,setup);
     light();
     menu=false;line=shine;
     return {text:line,hz:493.884,notes:[1,1.25,1.5,1.888,2,1.5,1.25,1],at:center};
   }
   if(i===0)return stain(index,t);
   if(i===1){brush=(brush+1)%7;return note(t,start)}
   menu=true;line=more;return {text:line};
 }
 function touch({ray},t){
   if(!root.visible)return;
   const i=picked(ray,rayTargets,14.53);
   if(i<0)return;
   if(i>=19){brush=i-19;return note(t,start)}
   return stain(i,t);
 }
 return {tick:update,touch,gamePlay:{
   title:'Glass painter',get prompt(){return line},
   get choices(){return menu?['Next cell','Undo','Glow now']:['Paint '+names[brush],'Next color','More']},
   choose,focus(on,t){easel=on;if(!on&&menu){menu=false;line=paint}}
 }};
}
