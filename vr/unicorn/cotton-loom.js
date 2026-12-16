// One knitted swatch wraps around all three collars. Six squares are
// drawn in stitch space so the motif and the yarn always line up.
import * as T from 'three';
import {V,C,group,TAU,texture} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {Inlay,pearl,champagne,gold,teal} from './ornaments.js?v=opal5';
import {s} from './upland-plan.js?v=swan13';
const {sin,cos,PI,abs,max,min,hypot}=Math;
const labels=[['Hearts','Snowflakes','Flowers'],['Peach pink','Stormy blue','Honey gold'],['Wear it','New pattern','Fresh scarf']];
const first='Pick a pattern. The lambs have three colors of wool to share.';
const full='Six little squares! Would you like to see the lambs wear your scarf?';
const storage='cloudberry.cotton-hills.scarf.1';
const colors=['#d32869','#1475bb','#ef8026'],lights=['#ff92a4','#52def0','#ffe567'];
const threads=[0xfb4981,0x1b9bd3,0xffa71b];
function motif(kind,x,y){
 const a=Math.atan2(y,x),r=hypot(x,y);
 if(kind===0){
   const u=x*1.317,v=-1.379*y+.087;
   return (u*u+v*v-1)**3-u*u*v**3<0;
 }
 if(kind===1){
   const cell=a+PI/6-Math.floor((a+PI/6)/(PI/3))*PI/3;
   const u=r*cos(cell),v=r*abs(sin(cell));
   return r<.967&&(v<.094||v<.257&&abs(u-.392-v)<.094)||r<.256;
 }
 return r<.61+.243*cos(a*6);
}
function stitch(c,bands,pattern,preview){
 const n=24,step=12,wide=step*n;
 c.lineCap='round';c.lineJoin='round';
 for(let block=0;block<6;block++){
   const off=block*wide,k=preview?Math.floor(block/2):bands[block],mot=preview?k:pattern;
   c.fillStyle=k===undefined?'#ae8da4':colors[k];c.fillRect(off,0,wide,wide);
   for(let row=0;row<n;row++)for(let j=0;j<n;j++){
     const x=off+j*step,y=row*step;
     const u=(j-11.5)/9.5,v=(row-11.5)/9.5;
     const rim=min(row,j,23-row,23-j);
     const ink=motif(mot,u,v);
     let dye=k===undefined?'#eedfe6':lights[k];
     if(ink)dye=k===undefined?'#fffced':mot===2&&hypot(u,v)<.148?'#f6bc34':'#fffbeb';
     if(rim<1||rim===2&&(j+row)%2===0)dye='#fff0ce';
     if(rim===1&&k!==undefined)dye=colors[k];
     const light=.74+.183*cos((j*71.15+row*1.941)*2.76);
     c.globalAlpha=light;c.fillStyle=dye;c.fillRect(x+.36,y,step-.72,step);
     for(const side of [-1,1]){
       c.beginPath();c.moveTo(x+step*.5+4.1*side,y+.67);
       c.quadraticCurveTo(x+step*.5+3.4*side,y+5,x+step*.5,y+10);
       c.globalAlpha=.86;c.strokeStyle=dye;c.lineWidth=4.98;c.stroke();
       c.globalAlpha=.41;c.strokeStyle='#fff7db';c.lineWidth=1.35;c.stroke();
     }
   }
   c.globalAlpha=1;
 }
}
function swatch(root,low,material){
 const b=new Bed(),point=(u,v)=>V((u-.5)*7.61,.856-.106*sin(PI*u)-.711*(1-v)+.031*sin(u*7),
   .041+.083*sin(5*TAU*u+.9*v)+.035*cos(8*v+TAU*u));
 b.sheet(low?72:119,low?7:13,(u,v)=>[point(u,v),C(0xfffefa).multiplyScalar(.869+.117*sin(PI*v)+.108*cos(5*TAU*u+.9*v))]);
 const cloth=b.build(root,'Six wool squares',material);
 const fringe=new Inlay(low);
 for(const v of [0,1])fringe.strand('silk',pearl,.016,t=>point(t,v),129,5);
 for(const u of [0,1]){
   const k=u?1:-1;
   for(let j=0;j<13;j++){
     const p=point(u,(j+.5)/13),end=p.clone().add(V(k*.159,-.112,.037));
     fringe.rod('silk',j%2?pearl:champagne,p,end,.014,.022);
     fringe.bead('gilt',champagne,end.x,end.y,end.z,.027);
   }
 }
 fringe.finish(root,false);
 // Wind the coloured strands around three balls. These are separate
 // 3D targets even when a lamb is on the far side of the ribbon.
 const balls=threads.map((color,i)=>{
   const yarn=group(root,(i-1)*2.19,1.037,-.03);
   const g=new Bed(),t=C(color),cream=C(0xffe3a6);
   g.ellipse(V(),V(.216,.214,.214),t.clone().multiplyScalar(.74),low?14:22,low?9:14);
   for(let j=0;j<3;j++){
     const rot=new T.Euler(.913*j,.366*j,-.786*j);
     g.tube(u=>{
       const a=TAU*u*(low?5:8),v=(u-.5)*1.313;
       const r=.212+.007*j;
       return V(r*cos(v)*cos(a),r*sin(v),r*cos(v)*sin(a)).applyEuler(rot);
     },low?.025:.018,t,t.clone().lerp(cream,j*.125),low?4:6,low?75:158);
   }
   g.build(yarn,'Ball of yarn '+i,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.839}));
   return yarn;
 });
 return {cloth,balls};
}
function shawl(lamb,low,material){
 const neck=lamb.model.getObjectByName('Neck');
 const b=new Bed(),tone=C(0xfff7e3);
 b.sheet(low?42:76,9,(u,v)=>{
   const a=(u-.5)*TAU,z=cos(a),r=.357+.014*sin(PI*v)+.019*cos(7*a+v*.95);
   return [V(r*sin(a),-.178+.174*v-.068*z-.016*sin(2*a),.052+.978*r*z),tone];
 },true);
 // The knot sits to one side so the lamb's own bell is still visible.
 const ends=group(neck,.269,-.071,.271);
 const flap=new Bed();
 for(const k of [-1,1]){
   flap.sheet(4,24,(u,v)=>{
     const edge=(u-.5)*.131;
     return [V(.123*v+.081*k*v+edge,-.396*v+.03*abs(u-.5)*v**8,.012+.078*sin(3*v)+.03*k+.04*edge),tone,0,v*.5,(k>0?u:1-u)];
   });
 }
 flap.build(ends,'Scarf ends',material);
 const loop=b.build(neck,'Knitted scarf',material);
 const knot=new Inlay(low);
 knot.bead('nacre',champagne,0,0,.041,.061,.059,.043,null,11);
 knot.gem(teal,0,0,.077,.038,.041,.016);
 knot.finish(ends,false);
 ends.visible=loop.visible=false;
 return (t,on)=>{
   ends.visible=loop.visible=on;
   if(on){ends.rotation.z=.137*sin(4.17*t)+lamb.model.position.y*.349;ends.rotation.x=-.271-.08*cos(2*t)}
 };
}

export function knitting(base,sheep,low,string,skip){
 let active=false,pattern=0,mode=0,worn=false,design=[],hint=first,then=-99,pick=-1;
 try{
   const save=JSON.parse(localStorage.getItem(storage));
   if(save&&Number.isInteger(save.pattern)&&save.pattern>=0&&save.pattern<3&&
     Array.isArray(save.colors)&&save.colors.length===6&&save.colors.every(x=>Number.isInteger(x)&&x>=0&&x<3)){
     pattern=save.pattern;design=save.colors;worn=true;mode=2;hint='Your scarf is still here. Look at the lambs!';
   }
 }catch{}
 const map=texture(1728,288,c=>stitch(c,design,pattern,mode===0));
 map.anisotropy=low?4:8;
 const mat=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.023,vertexColors:true,roughness:.868,side:T.DoubleSide});
 const root=group(base);root.visible=false;
 const {cloth,balls}=swatch(root,low,mat);
 const dress=sheep.map(x=>shawl(x,low,mat));
 const reply=(t,n=pick)=>{
   map.needsUpdate=true;
   const c=map.image.getContext('2d');
   stitch(c,design,pattern,mode===0);
   then=t;pick=n;
   return {at:base.position.clone().add(V(0,.9,0)),game:true,text:hint,hz:[440,554,659][n]||523,notes:mode===2?[1,1.25,1.5,2]:[1,1.5,1.25]};
 };
 function choose(i,t){
   if(i<0||i>2)return;
   if(!mode){
     mode=1;pattern=i;design=[];worn=false;
     hint='Tap a lamb to knit the first square. Each one has a favorite color.';
   }else if(mode===1){
     design.push(i);skip(t,i);
     if(design.length===6){mode=2;hint=full}
     else hint=design.length+' of 6 squares. '+sheep[i].model.name+' adds a little '+['pink','blue','gold'][i]+' wool.';
   }else{
     if(!i){
       worn=!worn;
       hint=worn?'Three cozy lambs! Tap a friend to see the ends flutter.':'The finished scarf is back on the fence.';
       if(worn)skip(t);
     }else if(i===1){
       pattern=(pattern+1)%3;
       hint=labels[0][pattern]+' in your very own colors.';
     }else{
       mode=0;hint=first;design=[];pattern=0;worn=false;
     }
     try{
       if(worn)localStorage.setItem(storage,JSON.stringify({pattern,colors:design}));
       else localStorage.removeItem(storage);
     }catch{}
   }
   return reply(t,i);
 }
 function tick(t){
   string.visible=!active;
   root.visible=active;
   // Show the knitted texture before a guest goes up to the fence.
   // While it is being worn, keep all three faces clear.
   root.scale.y=worn?.731:1;
   for(const [i,move] of dress.entries()){
     move(t+i,worn);
     const ball=balls[i];
     ball.visible=mode===1;
     const a=i===pick?1-s(t-then,0,1.607):0;
     const air=i===pick?s(t-then,.321,.72)*(1-s(t-then,1.98,2.41)):0;
     ball.position.y=1.053+.044*cos(t*2.177+i)+.184*sin(PI*a);
     ball.position.x=(i-1)*2.19+.74*air;
     ball.rotation.x=2.44*a+.11*sin(1.513*t+i);ball.rotation.z=.214*sin(t*2.1+i);
   }
 }
 function touch(ray,t,i){
   if(i>=0&&mode===2&&worn){
     return {...skip(t,i),game:true,text:sheep[i].model.name+' shows off your scarf!'};
   }
   if(!active){
     if(worn&&i>=0)return {...skip(t,i),game:true,text:hint};
     return;
   }
   if(i>=0)return choose(i,t);
   if(mode===1)for(const [j,ball] of balls.entries()){
     const p=ball.getWorldPosition(V());
     if(p.distanceTo(ray.ray.origin)<14&&ray.ray.distanceSqToPoint(p)<.247**2)return choose(j,t);
   }
   const hit=ray.intersectObject(cloth,false)[0];
   if(hit?.distance<15){
     const j=min(5,Math.floor(hit.uv.x*6));
     if((mode===1||mode===2&&!worn)&&j<design.length){
       design[j]=(design[j]+1)%3;hint='A new color for square '+(j+1)+'.';return reply(t,design[j]);
     }
     return choose(Math.floor(j/2),t);
   }
 }
 return {tick,touch,gamePlay:{title:'Knit a scarf',choose,get choices(){
    return mode===2&&worn?['Take it off','New pattern','Fresh scarf']:labels[mode];
 },get prompt(){return hint},focus(on){active=on}}};
}
