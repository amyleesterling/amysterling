// Sculpt one continuous brow, muzzle and pair of cheeks. The markings use
// the local skull coordinates so the coat stays put during a head tilt.
import * as T from 'three';
import {V,TAU,texture} from '../cretaceous/field.js';
import {C} from './little-friends.js?v=forest45';
const {PI,sin,cos,exp,abs}=Math,{smoothstep:s}=T.MathUtils;
const plum=C(0x421632),white=C(0xfffaf7),honey=C(0xffdcc5);

// Corneas share a painted iris, with the same window in both catchlights.
// Transparent lacquer on the convex surface picks up a moving highlight.
export function eyes(hue){
 const map=texture(512,512,c=>{
   c.translate(256,237);c.scale(.945,1.053);
   const oval=(x,y,w,h,color,angle=0)=>{
     c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fill();
   };
   const rim=c.createLinearGradient(0,-260,0,268);
   rim.addColorStop(0,'#c1a5bf');rim.addColorStop(.56,'#fffaf9');rim.addColorStop(1,'#ffeae4');
   c.fillStyle=rim;c.fillRect(-316,-300,632,600);
   oval(0,6,211,213,'#311d38');
   const iris=c.createLinearGradient(0,-191,0,236);
   for(const [y,l] of [[0,9],[.44,33],[.73,55],[.9,72],[1,75]]){
     iris.addColorStop(y,'hsl('+hue+',87%,'+l+'%)');
   }
   oval(0,4,201,205,iris);
   for(let i=0;i<144;i++){
     const a=i*TAU/144,y=cos(a);
     c.globalAlpha=.085+.18*(.5+.5*y);
     c.strokeStyle=i%3===1?'#ffe3a3':i%3===2?'#161136':'#65fbff';
     c.lineWidth=1.44+(i%4)*.55;
     const r=141+33*sin(i*9.7674);
     c.beginPath();c.moveTo(r*sin(a),r*y);c.lineTo(193*sin(a+.018),193*cos(a+.018));c.stroke();
   }
   c.globalAlpha=1;
   const lens=c.createRadialGradient(17,-105,10,10,-31,172);
   lens.addColorStop(0,'#2f2643');lens.addColorStop(.56,'#100e25');lens.addColorStop(1,'#080e21');
   oval(0,-29,128,144,lens);
   oval(-77,-107,63,55,'#ccedffb8',-.43);
   oval(-79,-116,53,46,'#fffef6',-.43);
   oval(112,47,19,18,'#e9feff',-.21);
   oval(-94,132,41,12,'#e0ffffa6',.57);
   oval(21,-161,10,9,'#f7ffff');
 });
 return new T.MeshPhysicalMaterial({map,roughness:.227,clearcoat:.52,clearcoatRoughness:.18,
   emissiveMap:map,emissive:0xffffff,emissiveIntensity:.107,side:T.DoubleSide});
}
export function socket(kin,head,side,palette,lens,low){
 const {joint,shape}=kin,{eyeSpacing,coat}=palette;
 const at=joint('Eye '+side,head,side*eyeSpacing,.059,.302);
 at.rotation.y=side*.358;
 // The same angular parameter describes the lid and the eye. A real
 // hinge brings the lid over the iris, leaving the eyeball rigid.
 const rx=.092,r=.111;
 const flat=(u,theta,more=0)=>{
   const a=u*1.43,edge=cos(a),b=theta*.944;
   return V((rx+more)*sin(a),(r+more)*edge*sin(b),(r+more)*edge*cos(b)-.049);
 };
 const n=low?18:32,m=low?12:21;
 const geometry=new T.PlaneGeometry(1,1,n,m),{position:p,uv}=geometry.attributes;
 for(let i=0;i<p.count;i++){
   const x=uv.getX(i),y=uv.getY(i),q=flat(x*2-1,y*2-1);
   p.setXYZ(i,q.x,q.y,q.z);
   uv.setXY(i,.5+side*.095+q.x/(rx*1.83),.495+q.y/(r*1.656));
 }
 geometry.computeVertexNormals();
 const ball=new T.Mesh(geometry,lens);ball.name='Iris '+side;at.add(ball);
 const liner=shape(at);
 for(const k of [-1,1]){
   liner.tube(t=>flat((2*t-1)*side,k,.0014),t=>.0008+.0043*sin(PI*t),k===1?plum:C(0x885952),honey,6,n);
 }
 const lid=joint('Lid '+side,at,0,0,-.049);
 const lower=joint('Lower lid '+side,at,0,0,-.049);
 shape(lower).sheet(n,7,(u,v)=>{
   const q=flat(2*u-1,-.97-1.77*v,.0053);
   q.z+=.049;
   return [q,palette.cream.clone().lerp(coat,s(v,0,.54))];
 },false);
 const brow=shape(lid);
 brow.sheet(n,8,(u,v)=>{
   const q=flat(2*u-1,.959+1.74*v,.0061);q.z+=.049;
   return [q,C(0xe7ac99).lerp(coat,s(v,0,.31))];
 },false,true);
 brow.tube(t=>{
   const q=flat(side*(t*2-1),.966+.116*sin(PI*t),.0091);q.z+=.049;return q;
 },t=>.0016+.0068*sin(t*PI)**.54,plum,C(0x5c2d46),7,n);
 return {lid,lower,axis:at};
}
const bell=(x,w)=>exp(-(x*x)/(w*w));
export function face(kin,head,palette,low){
 const {coat,cream,tip,blush,hue,nose,mark,depth=.323}=palette;
 const skin=kin.shape(head);
 const sides=low?56:88,bands=low?35:54;
 const point=(a,b)=>{
   const x=sin(a)*cos(b),y=sin(b),z=cos(a)*cos(b);
   const cheek=bell(y+.34,.35),mx=.357*(1+.147*cheek-.052*y);
   const mask=bell(y+.294,.309)*s(z,.256,.93);
   const rise=bell(abs(x)-.298,.343)*mask;
   return V(x*mx,.342*y,depth*z+.041*rise+.039*mask+.013*cheek);
 };
 skin.sheet(sides,bands,(u,v)=>{
   const a=TAU*u,b=(v-.5)*PI*.99989,q=point(a,b);
   const x=abs(q.x),y=q.y,z=q.z;
   let dye=coat.clone().lerp(tip,.22*bell(x-.34,.062)+.157*s(y,.104,.333));
   if(mark)dye=mark(x,y,z,a,b,dye);
   const moustache=s(z,.005,.304)*(1-s(y,-.102-.039*x,-.036-.106*x));
   dye.lerp(cream,moustache);
   dye.lerp(blush,.58*bell(x-.267,.066)*bell(y+.071,.057)*s(z,.127,.28));
   dye.multiplyScalar(.654+.346*s(y,-.342,-.121));
   return [q,dye];
 },true,true);
 const lens=eyes(hue),sockets=[];
 const jaw=kin.joint('Chin',head,0,-.145,.29);
 const lip=kin.shape(jaw);
 lip.ellipse(V(0,-.021,.015),V(.076,.043,.035),cream,17,10);
 lip.ellipse(V(0,-.001,.034),V(.048,.015,.021),plum,16,9);
 lip.ellipse(V(0,-.012,.039),V(.034,.009,.015),blush,14,7);
 const bridge=point(0,-.232).z;
 // A tapered, slightly notched velvet nose.
 skin.sheet(24,14,(u,v)=>{
   const a=TAU*u,b=(v-.5)*PI*.9998,x=sin(a)*cos(b),y=sin(b);
   return [V(.046*x*(1+.39*y),-.086+.031*y+.006*x*x,bridge+.027*cos(a)*cos(b)),
     nose.clone().lerp(cream,.35*s(y,.27,1))];
 },true,true);
 skin.tube(t=>V(0,-.092-.047*t,bridge+.002+.005*sin(t*PI)),.0037,C(0x923e4c),plum,6,7);
 for(const sign of [-1,1]){
   sockets.push(socket(kin,head,sign,palette,lens,low));
   // Arc over the eye follows the skull surface, with tapered ends.
   skin.tube(t=>{
     const a=sign*(.37+.413*t),b=.627+.088*sin(t*PI)-.128*t;
     const p=point(a,b);p.z+=.0026;return p;
   },t=>.0005+.0091*sin(PI*t),tip,C(0xc08f88),7,16);
   skin.tube(t=>{
     const a=sign*t*.265,b=-.376-.054*sin(t*PI)+.043*t*t;
     const p=point(a,b);p.z+=.0022;return p;
   },t=>.0018+.0042*sin(t*PI)**.51,plum,C(0x9b6159),6,16);
   for(let i=0;i<3;i++){
     const p=point(sign*(.57+i*.071),-.32-i*.044);
     skin.tube(t=>p.clone().add(V(sign*t*(.208+i*.017),t*(.074-.056*i)-.044*t*t,t*.038)),
       t=>.0018*(1-.94*t),cream,white,4,11);
   }
   // A few soft guard hairs break up the cheeks in profile.
   for(let j=0;j<(low?4:9);j++){
     const p=point(sign*(1.507+.13*sin(j*13)), -.418+j*(low?.094:.046));
     const shade=mark?mark(abs(p.x),p.y,p.z,1.54,0,coat.clone()):coat;
     skin.tube(t=>p.clone().add(V(sign*(.019+.009*sin(j*2.653))*t,t*(-.031+.019*t),-t*.026)),
        t=>.0062*(1-t)+.0002,shade,cream,5,4);
   }
 }
 for(let j=-3;j<=3;j++){
   const p=point(.164*j,1.33);
   skin.tube(t=>p.clone().add(V(-.066*t+.014*t*j,.052*sin(PI*t)+.046*t*t-.017*t*abs(j),-.032*t)),
     t=>.028*(1-t**1.8)+.0004,coat,cream,9,11);
 }
 return (closed,smile)=>{
   for(const {lid,lower,axis} of sockets){
     lid.rotation.x=1.037*closed;lower.rotation.x=-.927*closed;
     axis.position.z=.302-.043*closed;
   }
   jaw.rotation.x=.284*smile;
 };
}
