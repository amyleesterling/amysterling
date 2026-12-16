// A small set of playable instruments for the bandstand. All animation
// pivots belong to the physical piece being struck, plucked or pressed.
import * as T from 'three';
import {Inlay,gold,champagne,pearl} from './ornaments.js';
import {V,TAU,texture} from '../cretaceous/field.js';

const {PI,sin,cos,exp}=Math;
export const tones=['C','D','E','F','G','A','B','C'];
const colors=[0xff567b,0xff9872,0xffcf4e,0x65d998,0x1cdbd7,0x61aaff,0xb176f5,0xf77cce];
const violet=0x634091,pink=0xfc88b1,mint=0x31c3ba;
const stand=[PI*.5,0,0];
const keyX=i=>(i-3.5)*.303;

function floret(b,x,y,z,scale,tint){
 for(let i=0;i<5;i++){
   const a=i*TAU/5;
   b.bead('nacre',tint,x+.045*scale*sin(a),y+.045*scale*cos(a),z,.028*scale,.051*scale,.028*scale,[0,0,-a]);
 }
 b.bead('gilt',champagne,x,y,z+.012*scale,.031*scale);
 b.gem(mint,x,y,z+.041*scale,.021*scale,.021*scale,.017*scale);
}

function bower(b){
 // A mother-of-pearl soundboard with a laminated, scalloped apron.
 const wave=(t,u)=>V(2.49*(t-.5),-.611-.115*sin(PI*t)+.047*cos(TAU*t*3)-.117*u,.074-.161*u);
 b.cloth('nacre',pearl,(t,u)=>wave(t,u),68,4);
 for(const u of [0,1])b.strand('gilt',gold,.026,t=>wave(t,u),55,9);
 for(let i=0;i<33;i++){
   const p=wave((i+.5)/33,.46);
   b.bead('nacre',i%2?0xffd4ef:0x92e3fd,p.x,p.y,p.z+.011,.024,.024,.024,null,8);
 }
 for(const k of [-1,1]){
   const stem=t=>V(k*(1.21+.2*sin(PI*t)),t*1.38-.609,-.111*sin(PI*t));
   for(const [r,v] of [[.071,0],[.016,-.071],[.015,.071]]){
     b.strand(v?'gilt':'enamel',v?gold:violet,r,t=>stem(t).add(V(v,0,0)),34,10);
   }
   b.strand('gilt',champagne,.013,t=>stem(t).add(V(.059*sin(t*TAU*4),0,.07)),88);
   for(let j=0;j<6;j++){
     const p=stem(j/5);
     b.bead('nacre',j===2?mint:pearl,p.x,p.y,p.z,.084,.045,.082);
   }
   floret(b,k*1.21,.754,.034,1.59,pink);floret(b,k*1.21,-.59,.101,1.24,0xf3abed);
 }
}

function sculpture(b,kind){
 const f=t=>V(2.466*(t-.5),.701+.179*sin(t*PI*2+.23)+.113*cos(t*TAU*2),.004);
 for(const u of [-1,0,1]){
   b.strand(u?'gilt':'nacre',u?gold:pearl,u?.017:.069,t=>f(t).add(V(0,u*.069,0)),71,10);
 }
 b.strand('enamel',pink,.013,t=>f(t).add(V(0,.027*sin(22*t),.069)),82);
 for(let i=0;i<=12;i++){
   const p=f(i/12);
   b.bead('gilt',gold,p.x,p.y,.067,.023);
 }
 const mid=f(.5);
 for(const k of [-1,1]){
   for(let i=0;i<4;i++){
     const a=.63+.26*i;
     b.bead('nacre',i%2?pearl:0xffddf8,k*(.085+.087*i),mid.y+.068+.052*i,.138,.072,.186,.052,[0,0,-a*k]);
   }
   b.bead('gilt',champagne,k*.065,mid.y+.12,.179,.119,.169,.054,[0,0,-k*.63]);
   b.bead('crystal',0xe72f6f,k*.059,mid.y+.12,.198,.103,.144,.047,[0,0,-k*.63]);
 }
 if(kind!=='harp'){
   for(let i=0;i<8;i++){
     const x=keyX(i),v=(x/2.466)+.5,top=f(v);
     const drumEdge=.128-.079*sin(i*.93);
     const h=kind==='bells'?.49-i*.039:-.107+drumEdge*cos(.85)+.129*sin(.85);
     const z=kind==='bells'?.016:.319+drumEdge*sin(.85)-.129*cos(.85);
     for(const k of [-1,1]){
       b.rod('gilt',champagne,V(x+k*.032,h,z),V(top.x,top.y,0),.008);
     }
     b.bead('gilt',gold,x,h,z,.038);
   }
 }
 return f;
}
function chime(b,key){
 const c=colors[key],h=.49-key*.039,r=.131;
 b.turn('enamel',c,0,h,.011,[[0,0],[.03,0],[.063,-.047],[.094,-.11],[.092,-.21],[.102,-.25],[r,-.309],[r,-.333],[.121,-.331],[.065,-.148],[0,-.111]],26);
 for(const [w,y] of [[.042,.018],[.093,.139],[.105,.252],[.135,.319]]){
    b.ring('gilt',gold,0,h-y,.011,w,.009,stand,null,25);
 }
 for(let i=0;i<8;i++){
   const a=i*TAU/8;
   b.strand('gilt',champagne,.006,t=>V(sin(a+t*.27)*(.09+.034*t*t),h-.136-.159*t,.011+cos(a+t*.27)*(.09+.034*t*t)),9,4);
 }
 b.rod('gilt',gold,V(0,h-.17,0),V(0,-.42,0),.012);
 b.bead('gilt',champagne,0,h-.337,0,.044);
 b.gem(c,0,-.421,0,.064,.106,.06);
 b.ring('gilt',gold,0,-.421,0,.068,.009,null,V(1,1.64,1));
}
function stringKey(b,i,crown){
 const x=keyX(i),top=crown(.5+x/2.466);
 b.rod('gilt',champagne,V(0,-.73,.016),V(0,top.y,.016),.012,.009,9);
 b.rod('light',colors[i],V(0,-.56,.016),V(0,top.y-.136,.016),.017,.014,8);
 for(const y of [-.572,top.y-.086]){
   b.bead('gilt',gold,0,y,.016,.056,.061,.052);
   b.gem(colors[i],0,y,.063,.041,.043,.031);
 }
 b.gem(colors[i],0,.067,.018,.062,.101,.043);
 b.ring('gilt',champagne,0,.067,.018,.068,.009,null,V(1,1.54,1));
}
function drum(b,i){
 const y=.142-.079*sin(i*.93),c=colors[i],r=.14;
 // Tilt the skin towards the visitor. The dropped tassels and alternating
 // tension ropes wrap round the shell, never across the playable head.
 b.turn('wood',c,0,y,0,[[0,-.46],[.11,-.46],[r,-.418],[r,-.22],[.134,-.1],[.137,0],[0,0]],24);
 for(const h of [.016,.411]){
   b.ring('gilt',gold,0,y-h,0,.144,.013,stand);
 }
 for(let j=0;j<14;j++){
   const a=j*TAU/14,v=(a,h)=>V(.143*sin(a),y-h,.143*cos(a));
   b.rod('gilt',champagne,v(a,j%2?.414:.023),v(a+TAU/14,j%2?.023:.414),.0047);
 }
 b.bead('nacre',0xffefbc,0,y+.003,0,.136,.017,.136);
 b.ring('enamel',c,0,y+.018,0,.082,.006,stand);
 b.gem(c,0,y-.46,0,.039,.089,.045);
}
// Stretch a translucent silk over a curved frame. Its boundary follows the
// rails, so a tilted stereo view never reveals a square behind the harp.
function damask(root,crown,low){
 const g=new T.PlaneGeometry(1,1,low?45:76,low?17:32),{position:p,uv}=g.attributes;
 for(let i=0;i<p.count;i++){
   const u=uv.getX(i),v=uv.getY(i);
   const top=crown(u),bottom=-.62-.115*sin(PI*u)+.047*cos(TAU*u*3);
   const level=bottom+(top.y-bottom)*v;
   const x=(u-.5)*(2.43+.39*sin(PI*(level+.609)/1.38)*Math.min(1,7*v,7*(1-v)));
   p.setXYZ(i,x,level,-.045-.21*sin(v*PI)*(.43+.64*sin(u*PI)));
 }
 const map=texture(1024,674,c=>{
   const grad=c.createRadialGradient(518,317,12,508,344,633);
   grad.addColorStop(0,'#583b88');grad.addColorStop(.56,'#372666');grad.addColorStop(1,'#14133f');
   c.fillStyle=grad;c.fillRect(0,0,1024,674);c.lineWidth=2;
   for(let i=0;i<10;i++){
     c.strokeStyle=i<5?'#edbdff48':'#7cd3ed45';
     c.beginPath();
     for(let x=0;x<1025;x+=2)c.lineTo(x,397+(i%5-2)*16+125*sin(i<5?x*.005-.63:-x*.005));
     c.stroke();
   }
   let seed=543;
   const r=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let i=0;i<404;i++){
     const x=r()*1024,y=r()*674,size=2+11*r();
     c.fillStyle=['#fec6e3','#ffe7ab','#96cefc','#dbf9ff'][i%4];
     c.globalAlpha=.38+.43*r();
     c.beginPath();
     if(i<360)c.arc(x,y,size*.184,0,TAU);
     else{
       for(let j=0;j<8;j++){
         const t=j*.25*PI,w=j%2?size*.269:size;
         c.lineTo(x+w*.75*cos(t),y+w*sin(t));
       }
     }
     c.fill();
   }
 });
 const veil=new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,opacity:.918,
   depthWrite:false,toneMapped:false,side:T.DoubleSide}));
 veil.renderOrder=-2;root.add(veil);
}
export function musicStage(parent,kind,low){
 const root=new T.Group();
 root.name='Music Lawn • '+kind;parent.add(root);
 const frame=new Inlay(low);bower(frame);
 const f=sculpture(frame,kind);
 damask(root,f,low);
 frame.finish(root,false);
 const target=new T.BoxGeometry(.303,1.455,.353),mat=new T.MeshBasicMaterial({visible:false});
 const keys=[],hits=[],label=new T.PlaneGeometry(.209,.208);
 for(let i=0;i<8;i++){
   const b=new Inlay(low);
   if(kind==='harp')stringKey(b,i,f);else if(kind==='drums')drum(b,i);else chime(b,i);
   const pivot=b.finish(root,false);
   pivot.position.x=keyX(i);if(kind==='drums'){pivot.rotation.x=.85;pivot.position.z=.319}
   const hit=new T.Mesh(target,mat);
   hit.position.set(pivot.position.x,-.066,0);hit.userData.note=i;root.add(hit);hits.push(hit);
   const badge=texture(144,144,c=>{
     c.beginPath();c.arc(72,72,63,0,TAU);c.fillStyle='#fff0bf';c.fill();
     c.strokeStyle='#d68a33';c.lineWidth=5;c.stroke();
     c.beginPath();c.arc(72,72,54,0,TAU);c.fillStyle='#361946';c.fill();
     c.font='bold 79px Garden, sans-serif';c.textAlign='center';c.textBaseline='middle';
     c.fillStyle='#fff5dd';c.fillText(i===7?'C′':tones[i],72,74);
   });
   const tag=new T.Mesh(label,new T.MeshBasicMaterial({map:badge,alphaTest:.31,toneMapped:false}));
   tag.position.set(keyX(i),-.68,.141);root.add(tag);
   const light=new T.Mesh(new T.SphereGeometry(.104,12,9),new T.MeshBasicMaterial({color:colors[i]}));
   light.position.copy(tag.position);light.scale.z=.17;root.add(light);
   keys.push({pivot,tag,light});
 }
 const pulse=Array(8).fill(-30);
 function tick(t,hint=-1){
   for(const [i,{pivot,tag,light}] of keys.entries()){
     const age=t-pulse[i],fade=exp(-4.28*age);
     const pop=sin(Math.min(1,age*2.81)*PI);
     light.scale.set(1.04+.66*pop+(i===hint?.49:0),1.04+.66*pop+(i===hint?.49:0),.19);
     light.position.z=tag.position.z-.024;
     if(kind==='harp')pivot.position.x=keyX(i)+.057*fade*sin(age*67);
     if(kind==='bells'){
       // Pivot about the eyelet, keeping the top of each bell on its hook.
       const a=.103*fade*sin(age*12.3),h=.49-i*.039;
       pivot.rotation.z=a;pivot.position.x=keyX(i)+h*sin(a);pivot.position.y=h*(1-cos(a));
     }
     if(kind==='drums')pivot.position.y=-.107-.112*fade*sin(age*26);
   }
 }
 return {root,hits,tick,hit(i,t){pulse[i]=t}};
}
