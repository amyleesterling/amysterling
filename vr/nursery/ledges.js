import * as T from 'three';
import {add,group,C,V,Garden,TAU} from '../cretaceous/field.js';
import {roadZ} from './route.js?v=tidal1';
import {lane} from './road.js?v=coast2';
import {standalone} from './quality.js?v=zoo1';
import {seed} from './sward.js?v=ginkgo1';

// The last two shelves at Red Rock Canyon. The measured caps are also
// takeoff and landing coordinates, in world metres on either side of the road.
const shelf=(side,h,d)=>{
 const z=roadZ(4)-d;
 return V(lane(z)+side,h,z);
};
export const ledges=[
 [shelf(3.98,3.94,9.57),shelf(-4.02,2.81,12.8)],
 [shelf(-3.84,4.31,16.76),shelf(4.02,2.74,19.36)]
];
const {sin,cos,abs,pow,sign,PI}=Math;
// Trace beds across adjacent buttresses in world space. Narrow striae
// fade before they shimmer in motion. Both eyes see the same strata.
export function sandstone(source){
 const mat=source.clone();
 mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 mesa;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nmesa=position;');
   s.fragmentShader='varying vec3 mesa;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     vec3 stone=texture2D(map,vMapUv).rgb;
     vec2 world=vec2(mesa.x+.524*mesa.z,mesa.z-.79*mesa.x);
     vec3 crust=texture2D(map,world*.041+mesa.y*vec2(.017,.034)).rgb;
     float wear=clamp(crust.r*1.84+crust.g*.93,0.,1.);
     float h=mesa.y-.122*mesa.x+.085*mesa.z+.076*sin(world.x*1.71)
             +.019*sin(world.y*6.)+.095*wear+.042*(stone.g-.23);
     float d=max(.001,fwidth(h));
     float fine=(1.-smoothstep(.011,.069,d))*(.49*sin(h*109.)+.36*sin(h*181.));
     float pale=smoothstep(.05,.905,sin(h*3.72+.67*sin(h*7.3)));
     float streak=.54+.26*cos(h*20.65)+.187*sin(h*61.37)+.13*fine;
     float seam=1.-smoothstep(.044,.19,abs(sin(h*4.89)));
     vec3 pigment=mix(vec3(.815,.75,.91),vec3(1.29,1.42,1.68),
                      clamp(.48*pale+.705*streak-.18,0.,1.));
     vec3 grain=mix(vec3(.225,.18,.143),stone,.37);
     float patina=smoothstep(.445,.835,wear);
     vec3 mineral=grain*pigment*(.72+.489*wear+.057*fine-.29*seam);
     mineral+=patina*vec3(.047,.017,.006);
     diffuseColor.rgb=(diffuseColor.rgb+vec3(.027,.086,.068))*mineral;
   `);
 };
 return mat;
}
export function shelves(parent,material){
 const root=group(parent),random=seed(30177),fern=new Garden();
 const p=[],uv=[],idx=[],rgb=[];
 root.name='Red Rock Canyon';
 function tuft(x,y,z,scale){
   const h=scale*(.84+random()*.44);
   for(let i=0;i<(standalone?8:16);i++){
     const t=i/(standalone?8:16),angle=i*2.4+random()*.3;
     const point=V(x+.084*h*cos(angle),y-.026,z+.084*h*sin(angle));
     fern.blade(point,angle,h*(.18+.26*t)*(.74+random()*.55),h*(.44-.39*t),
       h*(.046+.14*t),.024*h,'#544525',random()>.28?'#adba51':'#ddb462',standalone?3:5);
   }
   if(random()<.47)for(let i=0;i<(standalone?2:4);i++){
     const start=V(x,y-.04,z),end=V(x+h*(random()-.5)*.58,y+h*(.37+.36*random()),z+h*(random()-.5)*.33);
     fern.stem(start,end,h*.008,h*.003,'#74522b','#cbb06a',3);
     const p=end.clone().lerp(start,.22);
     fern.stem(p,end,h*.027,h*.007,'#9c582c','#ffe494',4);
   }
 }
 // Each row is a bed of harder or softer rock. Eroded seams and dark
 // undercuts wrap around the full column. Tops flatten under the toes.
 function spur(x,y,z,h,rx,rz,side,seat=false){
   const base=p.length/3,angle=random()*TAU,k=random()*12;
   const split=.12+.17*random(),offset=.47*random();
   const n=seat?(standalone?32:64):h>1?(standalone?18:32):(standalone?9:16);
   const beds=seat?[
     [0,1.39,.71],[.12,1.21,1],[.28,1.18,1.16],[.341,.996,.83],
     [.36,.987,.67],[.368,1.071,.68],[.40,1.098,1.07],[.47,1.021,1.32],
     [.50,.99,1.18],[.515,.983,1.36],[.61,.937,.94],[.66,.911,.66],
     [.72,.904,.75],[.756,.99,1.1],[.787,.96,1.29],[.815,.95,1],
     [.872,.935,.72],[.886,.933,.57],[.895,.958,.61],[.904,1.025,.73],
     [.917,1.061,.84],[.937,1.081,1],[.961,1.069,1.27],[.981,1.033,1.34],
     [.992,.994,1.37],[.998,.928,1.4],[1,.755,1.5],[1,0,1.48]
   ]:[[0,1.32,.71],[.29,1.06,.91],[.49,.923,1],[.53,.88,.66],[.63,1.01,.94],[.887,.853,1.22],[.939,.826,1.3],[.979,.751,1.4],[.997,.61,1.42],[1,0,1.5]];
   const warm=C(random()>.35?'#e57540':'#df8144'),light=C('#ffc587');
   const signed=v=>v*pow(.063+v*v,-.122);
   for(let j=0;j<beds.length;j++)for(let i=0;i<=n;i++){
     const [a,width,shade]=beds[j],t=TAU*(i%n)/n;
     const square=signed(cos(t)),deep=signed(sin(t));
     const groove=sin(7*t+angle+.5*a)*.017+sin(3*t-a+k)*.064+.011*cos(10*t+.7*a+k);
     const fissure=pow(Math.max(.0,cos(3*t+.273*angle+.19*a)),6);
     // Keep broad dips in the silhouette while a vertical seam continues
     // through several beds. Sandstone pores belong in the material.
     const rr=width*(1+groove+.011*sin(6*t+7*a)-.605*split*fissure+.037*cos(5*t+k));
     const taper=1-a,lip=j>=beds.length-2;
     const weather=(.021*cos(t+angle)+.017*sin(2*t+k+a)+.007*sin(6*t+k))*Math.min(1,taper*9);
     p.push(x+side*(.86*rx*taper)+rx*square*rr,y+h*(a+(lip?0:weather)),
            z+rz*(deep*rr+(.15+offset)*taper*sin(k)));
     const layer=.5+.31*cos(12*a+k)+.12*cos(t+a*4);
     const color=warm.clone().lerp(light,layer*.74).multiplyScalar((1.76+groove*2+.13*sin(8*t+angle)-.79*fissure)*shade);
     rgb.push(color.r,color.g,color.b);
     // Keep the top of the cap from collapsing into a single texture line.
     uv.push(i/n*Math.round((rx+rz)*1.4)+k,(a+weather)*h*.563+.432*Math.max(0,1-width)*(a>.975));
     if(!i||!j)continue;
     const v=base+j*(n+1)+i;
     idx.push(v-n-2,v-1,v,v-n-2,v,v-n-1);
   }
 }
 for(const point of ledges.flat()){
   const {x,y,z}=point,side=sign(x-lane(z));
   spur(x,-.5,z,y+.5,1.1,1.34,side,true);
   spur(x+side*1.41,-.54,z+.32,y*(.68+.26*random()),1.66,1.51,side);
   for(let n=0;n<5;n++){
     const dz=(n-2)*.893;
     const r=.72+random()*.84;
     const rise=y*(.46+.42*random());
     const px=x+side*(.67+r),pz=z+dz;
     spur(px,-.5,pz,.5+rise,r*1.4,r,side);
     tuft(px,rise,pz,.78);
   }
   for(const s of [-1,1]){
     const h=y*(.27+.24*random());
     spur(x+.78*side,-.38,z+s*1.07,.38+h,.87,.78,side);
     tuft(x+.81*side,h-.012,z+s*1.09,.7);
     tuft(x+.58*side,y-.01,z+s*.49,.84+random()*.42);
     tuft(x+.09*side,y-.017,z+s*.78,.78);
     tuft(x-.36*side,y-.022,z+s*.65,.47);
   }
   for(let i=0;i<(standalone?7:14);i++){
     const t=random()*PI-PI/2,rad=1.64+random()*.56;
     const px=x+side*(.78-rad*cos(t)),pz=z+rad*sin(t);
     if(abs(px-lane(pz))<2.32)continue;
     if(i%2)tuft(px,.017,pz,.53+random()*.72);
     else spur(px,-.14,pz,.24+random()*.41,.18+.25*random(),.2+.31*random(),side);
   }
 }
 const geo=new T.BufferGeometry();
 for(const [key,array,size] of [['position',p,3],['color',rgb,3],['uv',uv,2]])
   geo.setAttribute(key,new T.Float32BufferAttribute(array,size));
 geo.setIndex(idx);geo.computeVertexNormals();
 add(root,geo,sandstone(material),true,true).name='Weathered sandstone ledges';
 fern.build(root,false);
}
