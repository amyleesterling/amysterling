// A concert growing between the bluebells. Slender leaves make a harp,
// and a pair of hollow acorns are just the right size for Dot.
import * as T from 'three';
import {V,C,TAU,sin,cos,s,PI} from './hollow-plan.js?v=honey43';
import {Bed} from './hollow-botany.js?v=forest45';

const wood=C(0x784423),earth=C(0x622230),rose=C(0xe64584),raspberry=C(0xbd2255),pink=C(0xff97bf);
const sun=C(0xf5a926),amber=C(0xd06b12),honey=C(0xffd270),milk=C(0xfff3bf),vanilla=C(0xfffaf1);
const blue=C(0x6167e3),lilac=C(0xc3acff),leaf=C(0x44813c),lime=C(0xaac842),curl=C(0x8ba939);
const lacquer=C(0x125e71),teal=C(0x20bbbc);

function stem(b,x,z,h,r,colors,low,seed){
 const at=t=>V(x+.084*sin(TAU*t),h*t-.074,z+.044*sin(PI*t));
 b.tube(at,t=>r*(.11+.074*t*t),leaf,lime,12,11);
 for(let i=0;i<7;i++)b.leaf(at(.083+.066*i),i*2.41+seed,r*.933,h*.44,r*.254,leaf,i%2?lime:curl);
 const p=V(x,h,z);
 for(let layer=0;layer<2;layer++){
   const count=layer?11:12;
   for(let i=0;i<count;i++){
     const a=TAU*i/count+seed+.143*layer;
     function petals(u,v){
       const q=2*u-1,l=r*(.984+.1*cos(3.88*a))*(1-.166*layer);
       const along=.21*r+v*l*(.92-.157*q*q);
       const side=l*q*.31*(.349+.651*sin(PI*v*.86)**.437),y=-.051+.042*layer;
       const up=y+.07*sin(v*PI)+l*(-.136*sin(v*PI)-.014*v+.083*q*q*v+.082*v**3*(layer+.123)+.017*sin(v*22.+q*14)*v);
       return V(along*sin(a)+side*cos(a),up,along*cos(a)-side*sin(a)).add(p);
     }
     b.sheet(low?5:9,low?6:10,(u,v)=>{
       const c=colors[0].clone().lerp(colors[1],.675*v+.137+Math.abs(2*u-1)*.11);
       return [petals(u,v),c.lerp(milk,.41*v**6).multiplyScalar(.716+.26*v+.102*layer+.046*cos(44*u))];
     });
     if(!low)b.tube(t=>petals(.52,t).add(V(0,.004,0)),.004,colors[0],colors[1],4,10);
   }
 }
 b.ellipse(p,V(r*.56,.081,r*.56),sun,20,7);
 for(let j=0;j<52;j++){
   const a=j*2.4,radius=r*(.393+.132*(j/52));
   b.ellipse(V(radius*sin(a),.066-.00074*j,radius*cos(a)).add(p),V(.031,.041,.031),j%2?milk:honey,6,4);
 }
}

function kettle(b,k){
 const x=-1.558+.223*k,z=.609,y=1.098+(k>0?.047:0);
 const row=[[0,-.347,wood],[.136,-.319,earth],[.161,-.27,amber],[.164,-.246,sun],[.218,-.011,rose],[.224,.027,sun],[.221,.047,milk],[.187,.061,vanilla],[0,.062,milk]];
 const point=(a,h,r)=>V(x+r*sin(a),y+h,z+r*cos(a));
 b.sheet(21,row.length-1,(u,v)=>{
   const [r,h,c]=row[Math.round(v*(row.length-1))];return [point(u*TAU,h,r),c];
 },true);
 for(let i=0;i<12;i++){
   const a=i*TAU/12;
   b.tube(t=>point(a+TAU/12*t,-.231+.224*(1-Math.abs(2*t-1)),.173+.048*(1-Math.abs(2*t-1))),.011,sun,honey,6,8);
   b.ellipse(point(a+.251,.004,.219),V(.021,.021,.021),milk,7,4);
 }
}
function lyre(b){
 const origin=V(1.548,.818,.627);
 const pts=[[-.316,.497],[-.369,.393],[-.281,.162],[-.171,.051],[0,0],[.171,.051],[.281,.162],[.369,.393],[.316,.497]];
 const rail=new T.CatmullRomCurve3(pts.map(([x,y])=>V(x,y,0).add(origin)));
 b.tube(t=>rail.getPoint(t),t=>.029+.036*sin(PI*t)**2,wood,honey,12,32);
 for(const k of [-1,1]){
   const q=V(k*.315,.492,0).add(origin);
   b.ellipse(q,V(.057,.059,.051),sun,14,8);
   b.ellipse(q.clone().add(V(0,0,.039)),V(.027,.027,.021),teal,10,7);
   for(let i=0;i<3;i++){
     b.leaf(q,k*(.049+.336*i)+(k===-1?PI:0),.096+.077*i,.247-.098*i,.063,leaf,lime);
   }
 }
 const top=x=>V(x,.502-.093*cos(PI*x/.662),0).add(origin);
 b.tube(t=>top((t-.5)*.63),.023,lacquer,teal,9,18);
 for(let i=0;i<7;i++){
   const d=(i-3)/3,x=.268*d;
   const a=V(.281*d,.054+.123*d*d,0).add(origin);
   b.tube(t=>a.clone().lerp(top(x),t),.0068,sun,milk,6,3);
   b.ellipse(top(x),V(.022,.029,.024),honey,8,5);
 }
}
export function stage(root,low){
 const b=new Bed();
 stem(b,0,.03,.72,1,[amber,honey],low,1.3);
 stem(b,-1.557,.127,.728,.813,[raspberry,pink],low,.875);
 stem(b,1.551,.127,.728,.813,[blue,lilac],low,2.178);
 kettle(b,-1);kettle(b,1);lyre(b);
 // A garland invites visitors in from the path behind the flowers.
 for(let i=0;i<3;i++){
   const x=(i-1)*1.55;
   const curve=t=>V(x+.343*cos(t*TAU*1.24),.119+.495*t,.054+.312*sin(t*TAU*1.24));
   b.tube(curve,.016,leaf,curl,7,21);
   for(let j=0;j<11;j++){
     const a=j*1.7;
     b.leaf(curve(.04+.084*j),a,.214,.094,.057,leaf,lime);
     if(j%2)b.ellipse(curve(.09*j),V(.044,.053,.046),j%3?rose:milk,9,7);
   }
 }
 return b.build(root,'Acorn drums and a seven-string harp',new T.MeshStandardMaterial({
   side:T.DoubleSide,roughness:.492,metalness:.04,vertexColors:true
 }));
}
