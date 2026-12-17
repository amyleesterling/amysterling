// A calf's rostrum, melon, barrel and peduncle share one surface. The
// crescent flukes flex with the last vertebra. Thrust is dorsoventral.
import * as T from 'three';
import {rig} from './little-friends.js?v=pomelo49';
import {V,C,s,lerp,TAU,PI,cos,sin,max,min,abs,clamp} from './coast-jewels.js?v=tide55';

const white=C(0xfffaf3),ink=C(0x10132f),ice=C(0xd7ffff),rose=C(0xfc7897);
const swatches=[
 [0x3140a6,0x22b4e7,0x78f5ef,0xc6c9fc],
 [0x621898,0xa572ff,0xffabdd,0xffc6c1],
 [0x105799,0x1cc4b7,0xb4faac,0xd3c8ff]
];
// z, half breadth, keel and crown of the cross section.
const rings=[
 [-1.154,.002,.019,.023],[-1.109,.056,-.012,.062],[-.99,.064,-.047,.086],
 [-.844,.077,-.093,.121],[-.61,.141,-.166,.169],[-.4,.197,-.215,.199],
 [-.19,.243,-.244,.257],[.095,.274,-.272,.305],[.287,.289,-.272,.328],
 [.433,.285,-.25,.338],[.504,.273,-.242,.333],[.578,.249,-.23,.312],
 [.664,.212,-.208,.264],[.725,.172,-.193,.198],[.763,.167,-.194,.103],
 [.782,.161,-.182,.051],[.811,.153,-.174,.027],[.872,.138,-.146,.021],
 [.929,.126,-.132,.023],[.984,.111,-.117,.019],[1.025,.078,-.108,-.013],[1.044,.002,-.084,-.076]
];
function section(f){
 const i=min(Math.floor(f),rings.length-2),v=f-i;
 const a=rings[max(0,i-1)],b=rings[i],c=rings[i+1],d=rings[min(rings.length-1,i+2)];
 return b.map((y,k)=>y+v*.5*(c[k]-a[k]+v*(2*a[k]-5*y+4*c[k]-d[k]+v*(3*(y-c[k])+d[k]-a[k]))));
}
function at(f,a){
 const [z,r,y,h]=section(f);
 return V(r*cos(a),lerp(y,h,.5+.5*sin(a)),z);
}
function eyes(joint,shape,skull,lids,side,light,low){
 const cheek=joint('Cheek '+side,skull,side*.195,.035,.298),head=shape(cheek);
 const lid=joint('Eyelid '+side,cheek),b=shape(lid);
 const n=low?14:22;
 // Rotate the eye inside the cheek so that the same highlight reads
 // in profile, at three quarters, and when the calf is facing us.
 const p=(x,y,z)=>V(.697*x+.717*z*side,y,.697*z-.717*x*side);
 const orb=(x,y,z,rx,ry,rz,tint)=>{
   b.sheet(n,12,(u,v)=>{
     const a=u*TAU,h=.999*(v-.5)*PI;
     return [p(x+rx*cos(a)*cos(h),y+ry*sin(h),z+rz*sin(a)*cos(h)),typeof tint==='function'?tint(v):tint];
   },true);
 };
 orb(0,0,0,.101,.108,.057,ink);
 orb(0,-.004,.008,.098,.105,.054,white);
 orb(-.011*side,.002,.019,.083,.096,.056,v=>light.clone().lerp(ink,s(v,.079,.54)));
 orb(-.013*side,.015,.035,.066,.073,.047,ink);
 orb(-.034,.048,.071,.021,.025,.009,white);
 orb(.021,-.016,.075,.012,.012,.007,ice);
 head.tube(t=>p(side*(.068-.1*t),.12+.023*sin(PI*t)-.019*(1-t),-.001),
   t=>.003+.006*sin(t*PI),ink,ink,7,11);
 head.ellipse(V(.057*side,-.112,-.074),V(.018,.021,.038),rose,13,7);
 lids.push(lid);
}
function face(shape,joint,skull,lids,light,low){
 const b=shape(skull);
 // A curved mouth line follows the changing section of the lower jaw.
 const grin=t=>{
   const f=lerp(12.571,20.997,t);
   const [,,keel,top]=section(f);
   const y=.004-.086*(1-(1-t)**3)-.004*sin(PI*t);
   const a=Math.asin(clamp((2*y-keel-top)/(top-keel),-.94,.94));
   const v=at(f,a);v.z-=.321;v.x+=.002;return v;
 };
 for(const sign of [-1,1]){
   b.tube(t=>{const a=grin(t);a.x*=sign;return a},t=>.0063+.0024*sin(PI*t),ink,ink,7,42);
   const lip=grin(0);lip.x*=sign;
   b.ellipse(lip,V(.011,.012,.013),ink);
   eyes(joint,shape,skull,lids,sign,light,low);
 }
 // Blowhole and the faint pale lip of the melon.
 b.ellipse(V(0,.329,-.014),V(.052,.007,.021),ink,15,6);
 b.tube(t=>V(.051*cos(PI*t),.329,.023*sin(PI*t)-.014),.004,light,white,5,14);
}
function fluke(b,side,base,light){
 b.sheet(26,22,(u,v)=>{
   const a=u*TAU;
   const foil=(1-v**2.36)**.604;
   const z=-(.024+.246*v**1.83)+.133*foil*cos(a)+.051*(1-v)**5;
   return [V(side*(.419*v-.002),.011+.068*v**2+.037*foil*sin(a),z),
     base.clone().lerp(light,.19+.78*v**4).lerp(ice,.62*s(-sin(a),.02,.74))];
 },true,side>0);
}
function dorsal(b,base,light){
 b.sheet(23,22,(u,v)=>{
   const a=u*TAU;
   const z=.008-.297*v-.082*sin(PI*v)+.258*(1-v**.616)**.756*cos(a);
   return [V(.071*(1-v)**.77*sin(a),.153+.37*v+.048*(1-v)*cos(a),z),
     base.clone().lerp(light,.32*v+.541*v**6)];
 },true);
}
function fin(b,side,base,light){
 b.sheet(20,24,(u,v)=>{
   const a=u*TAU,g=(1-v**1.94)**.58;
   return [V(side*(.361*v+.032*sin(PI*v)),.042*g*sin(a)-.141*v-.056*sin(v*PI),.111*g*cos(a)-.298*v**1.622),
     base.clone().lerp(light,.29+.613*v**5).lerp(ice,.46*s(-sin(a),.1,.61))];
 },true,side>0);
}
export function dolphin(parent,i,low,material){
 const [base,body,light,blush]=swatches[i].map(C);
 const {trunk,shape,joint,finish}=rig(['Pip','Lilac','Mint'][i],material);
 const tail=[trunk],flippers=[],flukes=[],lids=[];
 const head=joint('Melon',trunk,0,0,.321);
 for(let j=0;j<6;j++)tail.push(joint('Spine '+(j+1),tail[j],0,0,-.18));
 const b=shape();
 b.sheet(low?38:66,(rings.length-1)*(low?3:5),(u,v)=>{
   const a=u*TAU,f=v*(rings.length-1),p=at(f,a);
   const band=sin(a)-.232*cos(5.4*p.z+.788);
   const w=s(sin(a),-.669,-.22);
   const tint=white.clone().lerp(blush,.47*(1+sin(a)));
   const back=base.clone().lerp(body,.484+.421*cos(2.825*p.z-a*.12));
   back.lerp(light,.361*(1-s(abs(band+.117),.051,.487))).lerp(base,.34*s(sin(a),.087,.863));
   tint.lerp(back,w).lerp(white,.864*s(p.z,.729,.968)*s(-sin(a),-.153,.483));
   return [p,tint];
 },true);
 for(const side of [-1,1]){
   const flipper=joint('Pectoral fin '+side,trunk,.223*side,-.086,.224);
   fin(shape(flipper,p=>1-s(p.x*side,0,.096)),side,base,light);
   flippers.push([side,flipper]);
   const vane=joint('Fluke '+side,tail.at(-1));
   fluke(shape(vane,p=>1-s(abs(p.x),.025,.159)),side,base,light);
   flukes.push([side,vane]);
   // Small silvery spots follow the spine's own weights.
   for(let j=0;j<13;j++){
     const a=.214+.156*sin(j*1.52),f=3.939+j*.293;
     const r=.015+.011*sin(8.11*j);
     b.sheet(10,2,(u,v)=>{
       const p=at(f+cos(u*TAU)*v*r*5.2,a+sin(u*TAU)*v*r*4.13);
       p.x=side*(p.x+.0024);
       return [p,light.clone().lerp(white,.19+.213*cos(j*2.67))];
     },true);
   }
 }
 dorsal(b,base,light);
 face(shape,joint,head,lids,light,low);
 const mesh=finish(parent),{bones}=mesh.skeleton;
 const {skinIndex:idx,skinWeight:w,position:pos}=mesh.geometry.attributes;
 // The continuous barrel skin crosses several joints. Weight from bind
 // coordinates so the dorsal root bends with the spine as well.
 for(let j=0;j<pos.count;j++){
   if(idx.getX(j)!==0)continue;
   const z=pos.getZ(j);
   if(z>0){
     const f=s(z,.186,.397);
     idx.setXY(j,0,bones.indexOf(head));w.setXY(j,1-f,f);
   }else{
     const k=min(6,-z/.18),left=min(5,Math.floor(k)),f=s(k-left,0,1);
     idx.setXY(j,bones.indexOf(tail[left]),bones.indexOf(tail[left+1]));
     w.setXY(j,1-f,f);
   }
 }
 // Bob at rest, build up speed below water, then let the tail follow
 // the back on a glide. Keep the head still relative to the shoulders.
 function stroke(t,swim,arch,bow,hello){
   const phase=i*2.019+t*6.141;
   for(let j=1;j<tail.length;j++){
     const motor=sin(phase-j*.578),wave=(.057+.113*swim)*motor;
     tail[j].rotation.x=wave*(.42+.094*j)-arch*(j<=2?.111:.189);
     tail[j].rotation.y=.024*cos(.54*phase-.484*j);
   }
   for(const [side,p] of flippers){
     p.rotation.z=side*(.195+.239*cos(.772*phase)+hello*(.771+.532*sin(phase)));
     p.rotation.y=side*(.191*sin(.684*phase)+swim*.193);
   }
   for(const [side,p] of flukes)p.rotation.z=side*.114*cos(phase-2.69);
   head.rotation.set(.041*sin(.753*phase)+.112*bow,.12*cos(.38*phase),.113*hello*sin(.4*phase));
   const blink=(t+.89*i)%3.748;
   for(const lid of lids)lid.scale.y=1-.964*s(blink,0,.083)*(1-s(blink,.088,.176));
 }
 return {mesh,stroke};
}
