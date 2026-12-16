// Willow uprights with a continuous alternating over-and-under weave.
import {V,C,TAU} from '../cretaceous/field.js';
import {pearl} from './ornaments.js?v=opal5';
const {cos,sin,PI,max,abs}=Math;
export function wicker(b,w,h,d=w,rows=13,n=32){
 const width=h/rows;
 const point=(a,y,f=0)=>V(w*(.758+.242*y+f)*sin(a),h*y,d*(.758+.242*y+f)*cos(a));
 b.cloth('wood',0xba733a,(u,v)=>point(u*TAU,v,-.039),n,4,true);
 b.bead('wood',0x8b4829,0,.043,0,.782*w,.047,.782*d,null,n);
 for(let j=0;j<n;j++){
   const a=TAU*j/n;
   b.rod('wood',0xb96c37,point(a,.02),point(a,.99),width*.41,width*.49,6);
 }
 for(let j=0;j<rows;j++){
   const v=(j+.5)/rows;
   const c=C([0xedac63,0xc5894e,0xe6a668,0xd88d4d][j%4]);
   b.strand('wood',c,width*.526,u=>{
     const a=u*TAU;
     return point(a,v,.041*cos(a*n*.5+j*PI));
   },n*2,b.low?4:6);
 }
 for(const y of [.94,1,.056]){
   b.strand('wood',y===1?0xf2c481:0xbd773d,width*.841,u=>point(u*TAU,y),n,8);
 }
}
export function gingham(b,h,w,d,color=0xe04464){
 const tone=C(color),cream=C(pearl);
 const cloth=(u,v)=>{
   const a=u*TAU,crest=sin(a*14),r=.925+.16*sin(PI*v*.68)+.016*v*crest;
   const height=h+.021*crest+.059*sin(v*PI)-(.094+.21*max(cos(a),0)**12)*v*v;
   return V(w*r*sin(a),height,d*r*cos(a));
 };
 b.cloth('silk',(u,v)=>{
   const x=abs(sin(28*PI*u)),y=abs(cos(PI*v*5));
   return tone.clone().lerp(cream,.04+(x>.66?.41:0)+(y>.68?.49:0));
 },cloth,b.low?112:168,18,true);
 b.strand('silk',pearl,.014,u=>cloth(u,1),96);
}
// Satin knot and softly folded tails, facing out along +Z.
export function tiedBow(b,x,y,z,w,color,trim=pearl){
 const blush=C(color).lerp(C(0xffdbdb),.51);
 for(const k of [-1,1]){
   const curve=(u,v)=>{
     const r=w*(.037+u*.97);
     return V(x+k*r,y+r*.231+w*(v-.5)*(.19+.62*u**.71),z+w*(.201*sin(u*PI)+.079*sin(v*TAU)*(1-u)+.031*cos(PI*v)));
   };
   const trail=(u,v)=>V(x+k*w*(.021+.53*u+.17*sin(PI*u)+.31*(v-.5)),
    y-w*(u*1.16-.094*cos(TAU*v)*u**6),z+w*(.03+.18*sin(PI*u)+.044*cos(v*TAU)));
   b.cloth('silk',color,curve,10,8);b.cloth('silk',color,trail,10,6);
   b.bead('silk',blush,x+w*.93*k,y+.195*w,z-w*.07,w*.11,w*.362,w*.126,[0,0,-k*.16],11);
   for(const v of [.041,.959])for(const line of [trail,curve])b.strand('silk',trim,.022*w,u=>line(u,v),10);
 }
 b.bead('silk',color,x,y,z+.021,w*.171,w*.197,w*.138);
 b.bead('gilt',0xffcb5c,x,y,z+w*.158,w*.1);
}
