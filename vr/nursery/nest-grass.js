// Forest litter for Honey's clutch. Distances are in the local metres of
// rookery.py. All the blades, fibres and stems share a single opaque draw.
import * as T from 'three';
import {texture} from '../cretaceous/field.js';
import {standalone} from './quality.js?v=zoo1';
import {seed} from './sward.js?v=ginkgo1';

const {cos,sin,PI,abs,pow,exp,max,min}=Math;
const TAU=PI*2;
const step=T.MathUtils.smoothstep;
function cuticle(){
 const rng=seed(510);
 const tex=texture(128,512,(c,w,h)=>{
   const pixel=c.createImageData(w,h),d=pixel.data;
   const strands=Array.from({length:w+1},()=>rng()-.5);
   for(let y=0;y<h;y++){
     const t=y/h;
     for(let x=0;x<w;x++){
       const k=(y*w+x)*4;
       const s=x+.44*sin(16*t+x*.078)+.38*cos(t*3);
       const rib=abs(x/w-.5);
       const fibres=strands[Math.round(max(s,0))];
       const streak=7*sin(.47*s)+5*sin(s*1.47+.51*cos(9*t))+6*cos(14*t+.29*s);
       const skin=18*sin(s*.052+.37*sin(t*11))+13*cos(s*.157+sin(t*13));
       const b=207+skin+streak+fibres*46+22*(rng()-.5)+39*exp(-rib*58)
         -48*exp(-abs(rib-.042)*89)+32*pow(rib*2,8)-24*cos(2*PI*t);
       d[k]=b+4;d[k+1]=b;d[k+2]=b-5;d[k+3]=255;
     }
   }
   c.putImageData(pixel,0,0);
 });
 tex.anisotropy=4;
 return tex;
}
// Match the hummocks of the earthen ring, keeping the lining low at the
// front so even the smallest hatchling is visible from a seated position.
function floor(a,r){
 const hump=exp(-(((r-.574)/.207)**2));
 return .131-.216*pow(max(0,(r-.48)/.55),1.06)+
   (.106+.037*sin(2*a+.1)+.023*sin(6*a)+.011*cos(11*a))*hump;
}
function width(a){
 return 1+.052*sin(3*a-.46)+.05*sin(5*a+.5)+.022*cos(9*a);
}
// Bake a small topographical map of the actual interleaved stems. The
// crown of each tuft catches the sky. Its underside and the hollows
// against the clutch stay warm and dark, even without XR shadow maps.
function settle(pos,rgb,tri,compact){
 const N=compact?128:224, scale=N/2.8,mid=N>>1;
 const heights=new Float32Array(N*N);
 const at=(x,z)=>Math.floor(x*scale+mid)+N*Math.floor(z*scale+mid);
 for(let t=0;t<tri.length;t+=3){
   const i=3*tri[t],k=3*tri[t+1];
   const x=pos[i],y=pos[i+1],z=pos[i+2];
   const dx=pos[k]-x,dy=pos[k+1]-y,dz=pos[k+2]-z;
   const pieces=1+Math.floor(scale*max(abs(dx),abs(dz)));
   for(let j=0;j<=pieces;j++){
     const f=j/pieces,b=at(x+dx*f,z+dz*f);
     heights[b]=max(heights[b],y+dy*f);
   }
 }
 const shell=[[-.018,.086,.137],[-.291,.114,.111],[-.272,-.134,.111],[-.042,-.191,.111],
   [.195,-.19,.111],[.294,.027,.111],[.177,.254,.111]];
 const offsets=[1,-1,N,-N,N+1,N-1,1-N,-N-1];
 for(let i=0;i<pos.length;i+=3){
   const x=pos[i],y=pos[i+1],z=pos[i+2],b=at(x,z);
   let shade=0;
   for(let k=0;k<8;k++){
     const d=offsets[k];
     shade+=step(heights[b+d]-y,.002,.037)*.082+step(heights[b+d*3]-y,.011,.067)*.033;
   }
   let contact=1;
   if(x*x+z*z<.32){
     for(const [cx,cz,r] of shell){
       const gap=(x-cx)**2+(z-cz)**2;
       contact=min(contact,.38+.62*step(gap,(r*.68)**2,(r+.051)**2));
     }
   }
   const light=(1-.84*shade)*contact;
   rgb[i]*=light;rgb[i+1]*=light*(1-.074*shade);rgb[i+2]*=light*(1-.14*shade);
 }
}
function thatch(compact){
 const pos=[],uv=[],rgb=[],tri=[];
 const random=seed(829324);
 const rnd=(a,b)=>a+(b-a)*random();
 const color=new T.Color();
 // Curved ribbons have a rolled centre vein. Twist the local cross
 // section as they dry, letting thin fibres split away at the far end.
 function blade(a,r,span,dr,level,bow,w,shade,kind,n){
   const wiggle=rnd(-.029,.029),radial=rnd(-.037,.037);
   const turn=rnd(-1.6,1.6),phase=rnd(0,TAU),roll=rnd(-.9,.9);
   const ripple=rnd(0,.011),pinch=rnd(.1,.52);
   const split=kind===1||kind===2;
   const cols=split?3:2;
   const cross=dr/span;
   const rootShade=rnd(.63,.97),bleach=rnd(1,1.33);
   for(let j=0;j<=n;j++){
     const t=j/n,k=t-.5,s=sin(PI*t);
     const q=a+span*k/r+wiggle*s+.003*sin(phase+17*t);
     const d=max(.08,r+dr*k+radial*s+.007*sin(phase+TAU*t));
     const form=step(d,.145,.477);
     const rise=level+bow*s+ripple*sin(phase+TAU*t)*s;
     const y=max(.001,floor(q,d))+rise*(.58+.42*form);
     const alpha=roll+turn*k+.39*sin(phase+7*t);
     const taper=kind===2?(.043+.94*pow(s,.82)):(1-pinch*t)*(.029+.971*(1-step(t,.65,1)));
     const gain=(.82+.18*form)*(.68+.52*step(rise,.001,.067))*
        (rootShade+(bleach-rootShade)*t)*(.953+.047*sin(phase+14*t));
     for(let l=0;l<cols;l++){
       const u=l/(cols-1),ratio=u*2-1;
       const side=ratio*w*taper*(.94+.095*sin(phase+18*t+3*u)),shift=side*cos(alpha);
       const angle=q-cross*shift/d;
       const dist=(d+shift)*width(angle);
       const ridge=split&&l===1?w*taper*(kind===2?.28:.52):0;
       const i=pos.length/3;
       pos.push(dist*cos(angle)*1.04,y+side*sin(alpha)+ridge,dist*sin(angle)*.947);
       uv.push(u,t);
       const g=gain*(split?(l===1?1.34:.79-.24*u):1.13-.33*u)*(.94+.12*sin(phase+12*t+u));
       rgb.push(g*shade.r,g*shade.g,g*shade.b);
       if(l&&j)tri.push(i-cols-1,i-1,i,i-cols-1,i,i-cols);
     }
   }
 }
 // Short, overlapping beds of tawny fern litter. The outermost spill
 // merges into the forest floor instead of stopping at the rim.
 const husks=[0x894b25,0x593321,0x8c6f3e,0x84582a,0x796f39,0x694924,0x6f562a];
 const straw=[0xd6a166,0xc9975e,0xc78d4a,0x975f35,0xe8c37a,0xba8647,0xcb9b53,0x89803f,0x95663c,0x96964e,0xd3ad6b];
 const pick=a=>a[Math.floor(random()*a.length)];
 const total=compact?156:292;
 for(let j=0;j<total;j++){
   const a=rnd(0,TAU),r=rnd(.30,1.014);
   color.set(pick(husks)).multiplyScalar(rnd(.59,1.02));
   blade(a,r,rnd(.11,.35),rnd(-.13,.13),rnd(.004,.039),rnd(-.008,.017),rnd(.004,.014),color,2,compact?5:9);
 }
 // Each bundle follows the same loose sweep around the clutch. The
 // central stems are broader and older, with sun-bleached fibres above.
 const clumps=compact?159:402;
 for(let j=0;j<clumps;j++){
   const a=TAU*(j*.61803398875%1);
   const r=j%7===0?rnd(.704,1.012):rnd(.283,.747);
   const span=rnd(.125,.428),dr=rnd(-.185,.185);
   const rise=rnd(.019,.065),arch=rnd(.003,.049);
   const bladeCount=compact?4:6;
   for(let l=0;l<bladeCount;l++){
     const main=l===0,shift=rnd(-.06,.06);
     const shade=main?pick(husks):pick(straw);
     color.set(shade).multiplyScalar(rnd(.74,1.21));
     const half=main?rnd(.0022,.0044):l===1?rnd(.0014,.0027):rnd(.00056,.0018);
     blade(a+shift,r+rnd(-.023,.023),span*rnd(.74,1.19),dr+rnd(-.073,.073),
       rise+rnd(-.013,.012),arch+rnd(-.012,.012),half*(compact?1.49:1),color,main?1:0,compact?6:main?15:11);
   }
 }
 // Short crushed hay between shells; loose broken filaments arch over
 // the foundation. A few tufts curl across the grain of the ring.
 for(let i=0;i<(compact?324:2060);i++){
   const a=TAU*(i*.61803398875%1),inside=i%3===0;
   const r=inside?rnd(.11,.362):rnd(.295,.806);
   const stem=i%4===1;
   color.set(pick(straw)).multiplyScalar(rnd(.78,1.37));
   blade(a,r,rnd(.063,.269),rnd(-.134,.149),
     inside?rnd(.039,.066):rnd(.029,.084),rnd(.005,.047),
     (stem?rnd(.0011,.0026):rnd(.00047,.00113))*(compact?1.55:1),color,stem&&!compact?1:0,compact?5:11);
 }
 settle(pos,rgb,tri,compact);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geometry.setIndex(tri);geometry.computeVertexNormals();geometry.computeBoundingSphere();
 return geometry;
}
export function lineNest(model){
 const wood=model.getObjectByName('Branches_and_fronds');
 if(!wood)return;
 wood.geometry.dispose();
 wood.geometry=thatch(standalone||matchMedia('(pointer:coarse)').matches);
 wood.material.map?.dispose();
 wood.material.map=cuticle();
 wood.material.vertexColors=true;
 wood.material.side=T.DoubleSide;
 wood.material.roughness=.83;
 wood.material.needsUpdate=true;
}
