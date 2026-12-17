// The kitchen faces the front doors of the berry cottages. Individual
// blossoms and tendrils are visible from behind the counter as well.
import * as T from 'three';
import {V,TAU,shadow} from '../cretaceous/field.js';
import {garlands,flowerVisibility} from './rosettes.js?v=gate63';
import {Inlay,gold} from './ornaments.js?v=opal5';
import {rng} from './upland-plan.js?v=swan13';
import {houses,height} from './cloudberry-plan.js?v=tart41';
const {sin,cos,PI}=Math;
const noise=`
 varying vec3 pastry;
 float mixSugar(vec3 p){
   p=fract(p*vec3(.1273,.1741,.2437));
   p+=dot(p,p.zyx+47.163);
   return fract(p.x*p.z+p.y);
 }
`;
function addGlaze(mat,grain,recipe){
  const apply=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=>'jam-'+grain;
  mat.onBeforeCompile=shader=>{
    apply(shader);
    shader.vertexShader='varying vec3 pastry;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npastry=position;');
    shader.fragmentShader=noise+shader.fragmentShader.replace('#include <opaque_fragment>',recipe+'\n#include <opaque_fragment>');
  };
}

export function glazes(hut){
 for(const m of hut.children){
   const paint=m.material;
   if(paint?.userData.finish==='enamel')addGlaze(paint,'berry',`
     // Dappled wax and fine pores follow the surface without a UV seam.
     float bruise=marbling(pastry*4.296)+.44*marbling(pastry*19.);
     float pore=mixSugar(floor(pastry*341.));
     float strength=1.-smoothstep(.002,.012,length(fwidth(pastry)));
     float marks=smoothstep(.87,.99,pore);
     outgoingLight*=.758+.247*bruise+strength*(.078*pore-.119*marks);
     outgoingLight+=diffuseColor.rgb*(.19*rim+.061*windowLight);
     outgoingLight+=vec3(1.,.784,.351)*smoothstep(.95,1.,pore)*.143*strength;`);
   if(paint?.userData.finish==='stone')addGlaze(paint,'biscuit',`
     vec2 row=vec2(atan(pastry.x,pastry.z)*4.138,pastry.y*8.673);
     row.x+=mod(floor(row.y),2.)*.50;
     vec2 edge=abs(fract(row)-.5);
     float grout=max(smoothstep(.471,.501,edge.y),smoothstep(.481,.50,edge.x));
     float slab=mixSugar(vec3(floor(row),7.12));
     float grain=mixSugar(floor(pastry*329.));
     float strength=1.-smoothstep(.001,.009,length(fwidth(pastry)));
     float wash=.97+.045*slab+.081*strength*(grain-.5);
     float sky=smoothstep(.014,.279,pastry.y)*(1.-smoothstep(.561,.815,pastry.y));
     outgoingLight*=mix(vec3(.71,.55,.466),vec3(1.,.969,.918),sky)*wash;
     outgoingLight+=vec3(.059,.042,.024)*grout*sky;`);
 }
}

export function jamGarden(world,base,low){
 const r=rng(4192),flowers=garlands(world,low,443),v=V();
 for(const [index,[,x,z,w,a]] of houses.entries()){
   const y=height(x,z);
   const angles=index<3?[.693,-.693,1.724,-1.724,2.612,-2.612]:[.693,-.693];
   for(const angle of angles){
     const dir=angle+a;
     for(let j=0;j<14;j++){
       const along=(j-6.5)*.031;
       const q=dir+along;
       const R=(.91+r(-.021,.029))*w;
       const point=V(x+R*sin(q),y+(.292+.024*cos(j*1.45)+r(0,.046))*w,z+R*cos(q));
       flowers.blossom(point,V(sin(q),r(.231,1.29),cos(q)),r(.039,.061)*w,j%3,j%3===2?0xffedaf:undefined);
     }
   }
 }
 const b=new Inlay(low),position=(x,y,z)=>{
   v.set(x,y,z);return v.clone().applyQuaternion(base.quaternion).add(base.position);
 };
 for(const side of [-1,1]){
   const x=side*1.811;
   b.turn('enamel',0x107f91,x,0,0,[[0,.034],[.251,.013],[.31,.061],[.186,.157],[.259,.198],[.314,.381],[.298,.552],[.327,.611],[.305,.654],[0,.621]],21);
   for(const [h,r] of [[.08,.281],[.217,.272],[.555,.31],[.638,.327]])b.ring('gilt',gold,x,h,0,r,.019,[PI/2,0,0]);
   for(let i=0;i<9;i++){
     const a=i*TAU/9;
     b.gem(0xf49aad,x+.316*sin(a),.41,.316*cos(a),.035,.085,.024,[0,a,0]);
   }
   for(let j=0;j<28;j++){
     const a=j*2.4,d=r(.034,.283),h=1.294-1.746*d+r(-.087,.074);
     const end=V(x+d*sin(a),h,d*cos(a));
     b.rod('silk',0x558345,V(x,.571,0),end,.014,.012,5);
     b.bead('silk',j%2?0x58a156:0x499744,x+d*sin(a),h-.116,d*cos(a),.084,.194,.034,[.814,a,.34],9);
     flowers.blossom(position(...end.toArray()),V(sin(a),1.16,cos(a)),r(.081,.161),j%3);
   }
   // Tiny red berries growing on the hanging vines.
   for(let j=0;j<24;j++){
     const a=TAU*j/24;
     const p=V(x+.347*sin(a),.693+r(-.087,.091),.347*cos(a));
     b.bead('silk',0x4a9443,p.x,p.y+.026,p.z,.071,.121,.043,[.78,a,0],8);
     if(j%4===2)b.bead('enamel',0xff4267,p.x,.571,p.z,.041,.066,.048,[0,a,.162],12);
   }
   shadow(base,x,.028,0,1.082,.936,.43);
   const curve=t=>position(side*(1.327-.417*t),2.104+.372*t,-.173);
   flowers.strand(8,curve,()=>V(sin(base.rotation.y),.109,cos(base.rotation.y)),.105);
 }
 b.finish(base,false);
 flowers.finish(true);
 const see=flowerVisibility(world),frustum=new T.Frustum(),matrix=new T.Matrix4();
 return (eye,camera)=>{
   const cull=camera?.isPerspectiveCamera;
   if(cull)frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   // Hide the window boxes before the cottage underneath fades.
   see(cull?frustum:null,eye,low?.74:1,low?27:42);
 };
}
