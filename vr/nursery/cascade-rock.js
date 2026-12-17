// A single indexed surface from the submerged talus to the spring above
// the north fork. Bake sun visibility once in the same frame of reference
// as the highlands. No shadow-map pass for the distant cliffs in either eye.
import * as T from 'three';
import {V,add,smooth,TAU,mix} from '../cretaceous/field.js';
import {seed,economical,tile} from './landscape.js?v=ginkgo1';
import {ground} from './meadow-path.js?v=roost1';
import {cliff,shelf,lip,springX,springZ,bed,pool,tributaryMargin} from './cascade-site.js?v=roost1';
const {sin,cos,abs,min,max,floor,pow}=Math;
const towardSun=V(-.53,.47,-1).normalize();
const right=V(1,0,-.53).normalize(),up=V().crossVectors(right,towardSun);
function illumination(geo){
 const p=geo.attributes.position,n=geo.attributes.normal;
 const m=320,atlas=new Float32Array(m*m).fill(-500);
 const idx=new Int32Array(p.count),height=new Float32Array(p.count);
 const normal=V(),v=V(),values=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i);v.x-=34;v.z-=springZ-47;
   const id=floor(160+v.dot(right)*1.47)+m*floor(123+v.dot(up)*1.47);
   const h=v.dot(towardSun);
   idx[i]=id;height[i]=h;
   atlas[id]=max(atlas[id],h);
 }
 const offsets=[0,-1,1,m,-m,m-1,m+1,-m+1,-m-1];
 for(let i=0;i<p.count;i++){
   normal.fromBufferAttribute(n,i);
   const id=idx[i],h=height[i];let shade=0,sky=0;
   for(const q of offsets){
     const d=atlas[id+q]-h;
     shade+=smooth(d,.72,2.66);
     sky+=smooth(d,2.16,7);
   }
   values[2*i]=.1+.9*(1-shade/9);
   values[2*i+1]=(.75+.25*normal.y)*(1-sky*.041);
 }
 geo.setAttribute('baked',new T.BufferAttribute(values,2));
}
function geology(){
 const p=[],index=[];
 function grid(n,m,fn){
   const offset=p.length/3;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const k=offset+j*(n+1)+i;
     p.push(...fn(i/n,j/m));
     if(j&&i)index.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
   }
 }
 const n=economical?126:232,front=economical?24:44,back=economical?27:54;
 const X=u=>mix(-31,99,u);
 // One row shared at the brink. Small vertical catchments break up the
 // lip. The first few metres above the fall get denser tessellation.
 grid(n,front+back,(s,t)=>{
   const x=X(s),row=t*(front+back);
   if(row<=front)return cliff(x,row/front);
   const b=87*pow((row-front)/back,1.41);
   return [x,shelf(x,b),lip(x)-b];
 });
 // Fluted pillars and fallen blocks, grown out of the scree at the foot
 // of the wall. Their joints lean with the local fault.
 const r=seed(123876);
 for(let j=0;j<(economical?47:95);j++){
   const x=mix(-18,83,r());
   if(abs(x-springX)<5.48)continue;
   const v=.018+r()*.74,[,y,z]=cliff(x,v);
   const w=1.21+3.56*r(),h=min(shelf(x,0)-y,1.1+9.3*r()),pitch=r();
   if(y+h<1||h<.45)continue;
   const K=7,J=6,tilt=(r()-.55)*3.3;
   grid(K,J,(u,v)=>{
     const a=-u*TAU+pitch,top=smooth(v,.64,1);
     const radius=(1+.196*sin(a*4)+.153*cos(a*3+v*2.2))*w*(1.14-top*1.09);
     return [x+cos(a)*radius+tilt*(v-.5),mix(-2.9,y+h,v)+.51*sin(a*3.1+pitch)*sin(v*3.14),
       min(z+.81+sin(a)*radius*.79,lip(x)+4.71)];
   });
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);
 g.computeVertexNormals();illumination(g);
 return g;
}
export function escarpment(scene,grain){
 const rock=tile('assets/mossy-rock.webp'),relief=tile('assets/mossy-rock-normal.webp',false);
 const mat=new T.ShaderMaterial({
 uniforms:{surface:{value:rock},relief:{value:relief},grain:{value:grain},sunPos:{value:towardSun}},
 side:T.DoubleSide,
 vertexShader:`
   varying vec3 p,n;attribute vec2 baked;varying vec2 light;
   void main(){
     p=position;n=normal;light=baked;
     gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }`,
 fragmentShader:`
 uniform sampler2D surface,relief,grain;
 uniform vec3 sunPos;
 varying vec3 p,n;varying vec2 light;
 float f(vec2 st){return texture2D(grain,(st+.5)/256.).r;}
 void main(){
   vec3 view=cameraPosition-p;
   float dist=length(view);view/=max(.001,dist);
   vec3 N=normalize(n);if(dot(N,view)<0.)N=-N;
   vec3 facets=normalize(cross(dFdx(p),dFdy(p)));
   N=normalize(N+.48*facets);
   vec2 q=vec2(p.x+.404*p.z,p.y+.52*p.z+.14*p.x);
   float veins=f(q*.56);
   float joints=f(q*vec2(1.64,.272)+.45*veins);
   float layers=f(vec2(q.x*.193,(p.y+p.x*.121)*2.51)+veins*.52);
   vec2 uv=q*vec2(.136,.112);
   vec3 stone=texture2D(surface,uv).rgb;
   vec3 sed=texture2D(surface,vec2(.09*p.x,.085*p.z)).rgb;
   vec3 fine=texture2D(relief,uv).rgb*2.-1.;
   float talus=smoothstep(.41,.86,N.y);
   stone=mix(stone,sed,talus);
   float moss=smoothstep(.29,.94,.7*N.y+.5*layers+.36*veins-.21*joints);
   float wet=(1.-smoothstep(0.,7.,p.y))*.79+.61*(1.-smoothstep(3.,9.,abs(p.x-37.5)));
   vec3 albedo=mix(vec3(.077,.078,.079),vec3(.235,.195,.157),.3*layers+.38*joints+.32*veins);
   albedo*=.33+stone*2.39;
   albedo*=.62+.58*veins+.32*layers;
   albedo=mix(albedo,vec3(.072,.109,.026)*(.39+stone.g*3.35+veins),moss*.79);
   albedo*=1.-.44*wet;
   vec3 norm=normalize(N+vec3(fine.xy,.34*fine.x)*.34);
   float L=max(0.,dot(sunPos,norm));
   float ao=light.y*(.56+.44*smoothstep(-1.,6.,p.y))*(.62+.38*smoothstep(.1,.65,layers+joints*.46));
   vec3 sky=mix(vec3(.16,.211,.222),vec3(.86,.94,1.),.5+.5*N.y)*ao;
   float wrap=smoothstep(-.18,.33,dot(N,sunPos));
   float sun=(1.82*L+.29*wrap)*light.x;
   vec3 col=albedo*(sky+vec3(1.3,1.05,.68)*sun);
   float glint=pow(max(0.,dot(norm,normalize(view+sunPos))),24.);
   col+=vec3(.33,.37,.38)*glint*light.x*(.29+wet);
   float back=pow(max(0.,-dot(view,sunPos)),9.);
   float air=1.-exp(-dist*(.00072+back*.0022)-.11*exp(-.14*max(0.,p.y)));
   col=mix(col,mix(vec3(.38,.52,.589),vec3(1.,.794,.513),back),air);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`});
 const mesh=add(scene,geology(),mat,false,false);
 mesh.name='North fork • Sunbreak cliffs';
 return mesh;
}
// Place conifers on the shelf, out of the basin. Reuse the woodland
// instancing batches and the same tree height data used for rotor safety.
export function upland(stems){
 const random=seed(9842);
 for(let j=0;j<(economical?459:774);j++){
   const x=-24+115*random(),b=pow(random(),1.82)*68;
   if(abs(x-bed(b))<pool(b)+1)continue;
   const h=shelf(x,b),z=lip(x)-b;
   if(h<7||sin(.328*x+b*.12)+sin(.81*x-.42*b)+random()<-.19)continue;
   const size=3.2+random()**2*6.31+1.2*cos(.4*x);
   stems.push([x,h-min(2.29,size*.37),z,size,random()*TAU,j%2?'#a9b598':'#c2ca8d']);
 }
 for(let i=0;i<(economical?410:824);i++){
   const x=-55+150*random();
   const z=lip(x)+2+28*random();
   if(tributaryMargin(x,z)<2.2||z> -80||abs(x-34)<9)continue;
   const size=3.85+7.8*random()**2+2.09*sin(x*.24);
   stems.push([x,ground(x,z)-.81,z,size,random()*TAU,i%4?'#8c9e82':'#d3cb8a']);
 }
 // Ragged sunlit fringe of the opposite ridge. Leave the silhouette
 // against the sky clear for the heads of both browsing giants.
 for(let j=0;j<(economical?350:594);j++){
   const x=-106+120*random(),z=-87-random()*46;
   const h=ground(x,z);
   const t=.43+.36*cos(.12*x)+.25*sin(.122*x-.17*z);
   if(h<0||random()>t||z> -94&&x> -10)continue;
   const notch=1-.6*(1-smooth(abs(x+30),5,27));
   stems.push([x,h-.97,z,4+notch*(random()**2*10+2.8*t),random()*TAU,'#b8bd9c']);
 }
}
