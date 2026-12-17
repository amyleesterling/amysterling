import * as T from 'three';
import {V,Garden,C,TAU} from '../cretaceous/field.js';
import {coastalRandom,sand,coastFloor,distance,palms,greenery} from './coast-plan.js?v=tide55';
import {population,bouquets} from './estate-plants.js?v=rooted57';
const {sin,cos,PI,hypot,abs,floor,pow}=Math;

const bendOf=type=>.16+type*.208;
function trunk(type,level,botanical,bark){
 const g=new Garden(),uv=[],n=level===0?15:level===1?10:6;
 const height=level===0?106:level===1?25:7;
 g.grid(n,height,(u,v)=>{
   const a=u*TAU;
   const scar=(v*22+.08*sin(a+.2)+.03*sin(3*a))%1;
   const w=.018+.022*(1-v)**4+.007*v**8+.0028*(scar<.31?scar/.31:1.23-1.29*scar);
   const p=V(w*sin(a)+.031*sin(5*v),v,bendOf(type)*v*(1.62-.62*v)+w*cos(a));
   uv.push(u+.026*sin(v*11),3.96*v+.021*sin(a));
   const shade=.69+.34*v+.37*scar**.76;
   return [p,C(0xffc69d).multiplyScalar(shade*.96)];
 });
 const mesh=g.build(new T.Group(),true,new T.MeshStandardMaterial({map:botanical,vertexColors:true,
   side:T.DoubleSide,normalMap:bark,normalScale:new T.Vector2(.66,.67)}));
 mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return mesh;
}
function frond(type,level,wind){
 const g=new Garden(),r=coastalRandom(19+961*type),x0=.031*sin(5),z0=bendOf(type);
 const n=level===0?16:level===1?14:11,detail=level===0;
 const start=V(x0,1,z0);
 for(let i=0;i<n;i++){
   const a=2.4*i+r(-.18,.18),dx=sin(a),dz=cos(a),rank=i/n;
   const tilt=-.25+.41*rank,len=r(.42,.64)*(1-.59*rank**5);
   const arch=r(.12,.21),twist=r(-.065,.065),veil=r(.84,1.22);
   const low=C(i%5?0x135735:0x377636),tip=C(i%3?0x9dcc35:0xc3d94c);
   const p=(v,w)=>{
     const reach=v*len,flank=twist*sin(v*4)+w;
     return V(x0+dx*reach+dz*flank,1+tilt*v+arch*(1-(v*2-1)**2)*.87-.073*v**4,
       z0+dz*reach-dx*flank);
   };
   if(level<2){
     for(let k=0;k<(detail?6:3);k++){
       const v=k/(detail?6:3);
       g.stem(p(v,0),p(v+1/(detail?6:3),0),.008*(1-v),.006*(1-v),0x6d9328,0xaab235,4);
     }
   }
   if(level===0){
     for(const sign of [-1,1])for(let k=0;k<24;k++){
       const u=k/24,w=(.043+.081*pow(sin(PI*u),.61))*(1-u**5)*r(.8,1.07);
       const reach=.042+.095*u,offset=r(-.038,.038),color=veil*r(.73,1.31);
       g.grid(2,3,(q,v)=>{
         const width=.053*(q-.5)*(1-v**2);
         const leaf=p(u+width+reach*v,sign*w*v);
         leaf.y+=.023*sin(PI*v)-w*.71*v*v+offset*v-.005*abs(q-.5);
         return [leaf,low.clone().lerp(tip,.19*v+.45*u+.22*rank).multiplyScalar(color*(q===.5?1.1:.88))];
       });
     }
   }else{
     const rows=level===1?20:6;
     g.grid(2,rows,(q,v)=>{
       const t=q*2-1,edge=abs(t);
       const w=level===1&&Math.round(rows*v)%2?.85:1;
       const span=(.026+.084*pow(sin(PI*v),.61))*(1-v**4)*w;
       const leaf=p(v+.07*edge,t*span);leaf.y-=span*edge*.48;
       return [leaf,low.clone().lerp(tip,.62*v+.2*rank).multiplyScalar(veil*(1.11-.27*edge))];
     });
   }
 }
 if(level<2)for(let i=0;i<6;i++){
   const a=i*2.4;
   g.grid(7,5,(u,v)=>{
     const phi=u*TAU,y=v*PI;
     return [start.clone().add(V(.037*sin(a)+.022*cos(phi)*sin(y),-.036+.028*cos(y),.037*cos(a)+.023*sin(phi)*sin(y))),C(0xa1752d).multiplyScalar(1.16-.73*v)];
   });
 }
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.62});
 mat.customProgramCacheKey=()=> 'palm wind 2';
 mat.onBeforeCompile=shader=>{
   shader.uniforms.wind=wind;
   shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float phase=wind*1.46+.34*instanceMatrix[3].x+.59*instanceMatrix[3].z;
     transformed.x+=.018*(.14+length(position.xz))*sin(phase+position.x);
     transformed.y+=.029*(position.x*position.x+position.z*position.z)*cos(phase+position.z*6.3);
   `);
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     outgoingLight+=diffuseColor.rgb*(gl_FrontFacing?.073:.257);
     #include <opaque_fragment>
   `);
 };
 return g.build(new T.Group(),false,mat);
}

// White, coral and carmine hibiscus have curved ruffled petals, a projecting
// column of pollen and a spray of glossy pointed leaves at their base.
function hibiscus(type,level){
 const g=new Garden(),fine=level===0,r=coastalRandom(35+type);
 for(let i=0;i<(fine?21:level===1?14:7);i++){
   const a=i*2.4,h=r(.16,.46);
   g.blade(V(),a,r(.23,.49),h,.11,r(.056,.121),0x073d2c,i%2?0x57a530:0x71b53b,fine?8:4,.38);
 }
 const tint=[0xff696e,0xffb243,0xfff4d5][type];
 for(let i=0;i<(level===2?3:5);i++){
   const a=i*2.4,d=r(.11,.33);
   const base=V(d*sin(a),r(.36,.61),d*cos(a));
   g.stem(V(),base,.009,.004,0x275329,0x89ab2f,4);
   const normal=V(sin(a)*.89,1,cos(a)*.89).normalize(),u=V(cos(a),0,-sin(a)),v=V().crossVectors(normal,u);
   for(let j=0;j<5;j++)g.grid(fine?7:2,fine?5:2,(p,q)=>{
     const t=TAU*j/5+(p-.5)*1.82+.29*q;
     const span=.153*q*(.7+.33*pow(sin(p*PI),.56))*(1+.036*sin(42*p+q));
     const y=.073*q+.031*q*sin(q*3.87)+.025*sin(p*PI+5*q)*q+.011*cos(8*PI*p)*q*q;
     const petal=base.clone().addScaledVector(u,sin(t)*span).addScaledVector(v,cos(t)*span).addScaledVector(normal,y);
     return [petal,C(0xad092e).lerp(C(tint),Math.min(1,q*1.39)).multiplyScalar(.86+.25*q+.06*cos(11*PI*p))];
   });
   const stalk=base.clone().addScaledVector(normal,.164);
   if(level<2)g.stem(base,stalk,.007,.004,0xe64044,0xffbc22,4);
   if(fine)for(let k=0;k<12;k++){
     const from=stalk.clone().addScaledVector(normal,-.003*k);
     const tip=from.clone().addScaledVector(u,.022*sin(k*2.4)).addScaledVector(v,.022*cos(k*2.4));
     g.stem(from,tip,.002,.007,0xffc345,0xffdd53,3);
   }
 }
 return g.build(new T.Group());
}

export function plantCoast(parent,{botanical,bark,low}){
 const wind={value:0},r=coastalRandom(5532);
 botanical.colorSpace=T.SRGBColorSpace;botanical.anisotropy=4;
 bark.wrapS=bark.wrapT=botanical.wrapS=botanical.wrapT=T.RepeatWrapping;
 const trees=palms.map(([x,y,z,h,a,b])=>[x,y,z,h,a,b>.26?1:0]);
 const wood=population(parent,(type,level)=>trunk(type,level,botanical,bark),trees,[13,42,196],low,10);
 const leaves=population(parent,(type,level)=>frond(type,level,wind),trees,[14,41,196],low,10);
 const flowers=[],beds=[];
 function plant(x,z,h){
   const y=coastFloor(x,z);
   if(y===null||y<-.09||hypot(x,z+5)<4.35||hypot(x-26,z+9)<4.18)return;
   flowers.push([x,y-.026,z,h,r(0,TAU),floor(r(0,3))]);
 }
 for(const [x,y,z,h] of palms){
   const n=z<17?8:4;
   for(let i=0;i<n;i++){
     const a=i*2.4,d=r(.44,1.64);
     plant(x+d*sin(a),z+d*cos(a),r(.74,1.64));
   }
 }
 for(let i=0;i<41;i++){
   const a=i*2.4,d=r(10.2,12.2);
   plant(47+1.1*d*sin(a),57+d*.89*cos(a),r(.8,1.55));
 }
 for(let j=0;j<3276;j++){
   const x=r(-97,97),z=r(0,103),trail=distance(x,z);
   if(trail<1.59||greenery(x,z)<.64)continue;
   const y=sand(x,z),type=sin(x*.28+cos(z*.28))>.51?2:sin(z*.23)>.44?0:3;
   beds.push([x,y,z,r(.39,1.19),r(0,TAU),type]);
 }
 const hibiscusDraw=population(parent,hibiscus,flowers,[5.56,13.3,37],low,1.38);
 const bloom=bouquets(parent,beds,low);
 return (t,eye,camera)=>{
   wind.value=t;wood(t,eye,camera);leaves(t,eye,camera);hibiscusDraw(t,eye,camera);bloom(t,eye,camera);
 };
}
