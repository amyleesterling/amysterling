// The camera is at calf height for the last few steps. Model this small
// patch at real scale and keep the cheap, crossed sprays for the distance.
import * as T from 'three';
import {C,TAU,mix,smooth} from '../cretaceous/field.js';
import {seed,economical} from './landscape.js?v=coast2';
import {openings} from './meadow-airlight.js?v=ginkgo1';
import {ground,nearRoad} from './meadow-path.js?v=roost1';
import {between} from './steps.js?v=spit1';
import {arrivalPaths} from './goodbye.js?v=coast2';
const {cos,sin,abs,min,max,sqrt,hypot}=Math;

// Sweep a rounded footprint along each real curve, including the turn
// onto the parking bay. Bucket the samples once at load, never in XR.
export function passageMargin(){
 const bins=new Map();
 function sample(x,z,r){
   if(abs(x)>15||z< -12||z>9)return;
   for(let a=Math.floor(x-2);a<=x+2;a++)for(let b=Math.floor(z-2);b<=z+2;b++){
     const k=a+b*64;
     let bucket=bins.get(k);
     if(!bucket)bins.set(k,bucket=[]);
     bucket.push(x,z,r);
   }
 }
 for(const {height:h,marks} of arrivalPaths){
   for(let j=1;j<marks.length;j++){
     const a=marks[j-1],b=marks[j],walk=between(a,b);
     const n=Math.ceil(15+10*hypot(b[1]-a[1],b[2]-a[2]));
     for(let i=0;i<=n;i++){
       const {x,z,yaw}=walk(i/n),dx=sin(yaw)*h,dz=cos(yaw)*h;
       sample(x,z,.445*h+.093);
       sample(x+.492*dx,z+.492*dz,.356*h+.062);
       sample(x-.471*dx,z-.471*dz,.323*h+.05);
     }
   }
 }
 return (x,z)=>{
   const row=bins.get(Math.floor(x)+64*Math.floor(z));
   let m=1.06;
   if(row)for(let j=0;j<row.length;j+=3){
     const dx=x-row[j],dz=z-row[j+1],r=row[j+2],d=dx*dx+dz*dz;
     if(d<(m+r)*(m+r))m=min(m,sqrt(d)-r);
     if(m<0)break;
   }
   return m;
 };
}

export function flowerBank(scene,time){
 const margin=passageMargin(),rand=seed(505927),range=(a,b)=>mix(a,b,rand());
 const p=[],rgb=[],idx=[],blade=[],fibres=[],roots=[];
 const visitors=[0,1,2].map(()=>new T.Vector4(500,500,0,0));
 let x,y,z,H;
 function pt(a,b,c,col,value,u=0,v=0,kind=0){
   const i=p.length/3;
   p.push(x+a,y+b,z+c);rgb.push(col.r*value,col.g*value,col.b*value);
   blade.push(x,z,y,min(1,max(0,b)/H));
   fibres.push(u,v,kind);
   return i;
 }
 // Blades emerge in a fan. The long midrib rises separately from the
 // two margins, then bends toward the tip. Short grass uses three faces.
 function leaf(a,b,c,len,bend,t,w,col,rich,bright=1){
   const U=cos(t),V=sin(t);
   const at=(s,breadth,ridge,light,u)=>pt(a+U*bend*s*s-V*breadth,
       b+len*s*(1-.47*s*s)+ridge,c+V*bend*s*s+U*breadth,col,light*bright,u,s,1);
   const base=at(0,0,0,.31,0),left=at(.426,w,0,.79,1),right=at(.426,-w,0,.66,-1);
   if(rich){
     const mid=at(.427,0,w*.48,1.29,0);
     const ll=at(.786,w*.67,0,1.15,1),rr=at(.786,-w*.67,0,1.02,-1),rib=at(.786,0,w*.37,1.47,0);
     const tip=at(1,0,0,1.61,0);
     idx.push(base,mid,left,base,right,mid,left,mid,ll,mid,rib,ll,mid,right,rib,right,rr,rib,ll,rib,tip,rib,rr,tip);
   }else{
     const mid=at(.807,w*.51,0,1.13,1),tip=at(1,0,0,1.52,0);
     idx.push(base,right,left,right,mid,left,right,tip,mid);
   }
 }
 const straw=['#819044','#92a648','#82913a','#a3a745','#8d9941','#b7a861','#60753c'].map(C);
 const green=C('#779635'),stem=C('#687c32'),ochre=C('#a9520e'),bud=C('#f1ac2c');
 const shades=['#ffd139','#ffc525','#ffad1e','#fff0b2','#b584e3','#ae78de','#d08bbf','#f8d7aa'].map(C);
 function head(x0,z0,h,size,tint,dense){
   const t=rand()*TAU,lean=range(.007,.052),X=x0+lean*cos(t),Z=z0+lean*sin(t);
   const sides=economical?3:4;
   let j0=p.length/3;
   for(let r=0;r<3;r++){
     const f=r*.5,thickness=(1-.52*f)*.0048;
     for(let j=0;j<sides;j++){
       const k=t+TAU*j/sides;
       const m=pt(x0+lean*f*f*cos(t)+thickness*cos(k),h*f,
         z0+lean*f*f*sin(t)+thickness*sin(k),stem,.68+.39*f);
       if(r){
         const next=j0+sides*r+(j+1)%sides;
         idx.push(m-sides,m,next,next,next-sides,m-sides);
       }
     }
   }
   for(let l=0;l<(economical?1:3);l++){
     const q=.21+.184*l;
     leaf(x0+lean*q*q*cos(t),h*q,z0+lean*q*q*sin(t),h*(.27-.027*l),
       min(.102,h*.32),t+2.39*l,.013,green,!economical);
   }
   // Tilt each open corolla off the vertical. A cupped petal is broad at
   // the shoulder and narrows at the disc. Tiny gold anthers catch sunlight.
   const petals=dense?9:7,slant=range(.21,1.14),s=sin(slant),c=cos(slant);
   const A=cos(t),B=sin(t);
   const world=(u,v,w,col,l,a,b)=>pt(X+size*(A*(c*u+s*w)-B*v),h+size*(c*w-s*u),
      Z+size*(B*(c*u+s*w)+A*v),col,l,a,b,2);
   const radial=(k,u,v,w,col,l,a=0,b=0)=>world(u*cos(k)-v*sin(k),u*sin(k)+v*cos(k),w,col,l,a,b);
   const eye=world(0,0,.256,bud,1.33,0,0),rim=eye+1;
   for(let j=0;j<petals;j++)radial(j*TAU/petals,.324,0,.121,ochre,range(.92,1.4));
   for(let j=0;j<petals;j++){
     const k=j*TAU/petals,reach=range(.91,1.08),w=range(.27,.36),lift=range(.044,.265);
     idx.push(eye,rim+(j+1)%petals,rim+j);
     const base=radial(k,.116,0,.057,tint,.61,0,0);
     const edge1=radial(k,.68,-w,lift+.06,tint,1.17,-1,.63);
     const edge2=radial(k,.68,w,lift+.085,tint,1.34,1,.63);
     const end1=radial(k,reach,-w*.47,lift,tint,1.52,-.5,1);
     const end2=radial(k,reach,w*.47,lift+.04,tint,1.61,.5,1);
     if(!economical){
       const crease=radial(k,.69,0,lift-.068,tint,1.03,0,.62);
       idx.push(base,crease,edge1,base,edge2,crease,crease,end1,edge1,crease,end2,end1,crease,edge2,end2);
     }else idx.push(base,edge2,edge1,edge1,end2,end1,edge2,end2,edge1);
   }
 }
 // Cluster related blooms on two shoulders, leaving a sightline between
 // the calf and the Jeep. The whole plant, including sway, fits its margin.
 const rows=[];
 for(const side of [-1,1]){
   for(const [a,b,r,n,col] of [[3.89,-3.74,1.33,42,0],[4.72,-5.26,1.73,51,4],
     [7.13,-3.39,1.8,38,2],[8.31,-7.11,2.4,46,4],[2.5,-7.73,2.21,41,1],
     [5.22,3.42,2.57,28,3],[7.43,.05,2.62,23,5],[10.15,-2.1,1.83,21,0]]){
     for(let j=0;j<n;j++){
       const phi=j*2.4,D=r*sqrt(rand());
       rows.push([a*side+D*cos(phi),b+.692*D*sin(phi),col,j]);
     }
   }
 }
 // Low clumps on the near bank and a pair of smaller pockets between
 // the three converging paths. Taller gold and violet heads sit behind.
 for(const [a,b,w,d,n,color] of [
    [-2.45,-3.57,.68,.74,64,4],[-1.93,-3.12,.68,.37,39,0],
    [2.608,-3.72,.67,.58,72,1],[1.95,-3.06,.776,.41,42,5],
    [-1.14,-5.89,.89,.69,72,3],[.92,-5.43,.49,.77,56,1],
    [-3.65,-8.77,2.65,.436,40,4],[3.95,-8.86,2.82,.438,47,3],
    [-.52,-3.13,.28,.196,15,-1],[.79,-3.27,.32,.218,21,-1]
 ]){
   for(let j=0;j<n;j++)rows.push([a+range(-w,w),b+range(-d,d),color,j,true]);
 }
 for(let j=0;j<680;j++)rows.push([range(-12,12),range(-9.3,6),-1,j]);
 const keep=seed(33627),sites=seed(8188);
 for(const [u,v,hue,j,near] of rows){
   const groundCover=hue<0,thin=keep(),crowded=sites();
   if(economical&&thin>(groundCover?.48:.535))continue;
   if(nearRoad(u,v,2.6)||hypot(u,v)<2.89)continue;
   let space=margin(u,v);
   if(space<.081)continue;
   const large=space>.266&&v< -2.35&&abs(u)>2.82;
   const verge=near&&space>.201&&!large;
   x=u;y=ground(u,v)-.013;z=v;
   if(y<-.059)continue;
   H=min(.267+.235*crowded,.096+space*.86)*(large?1:verge?.786:.53);
   if(groundCover)H*=near?.43:.68;
   if(v> -3.48)H*=.714;
   const spread=min(.237,H*.69,space*.846);
   roots.push([x,z,spread*.97]);
   const rich=(large||verge)&&!groundCover;
   const n=(rich?11:7)-(economical?3:0);
   for(let i=0;i<n;i++){
     const t=i*2.397+u*5.3+v;
     const radius=spread*range(.01,.139);
     const len=H*range(.39,1.22),reach=spread*range(.32,.852);
     leaf(radius*cos(t),0,radius*sin(t),len,reach,t,range(.008,.022),
          straw[Math.floor(rand()*straw.length)],rich&&!economical&&i<6);
   }
   if(rich&&crowded<(near?.73:.623)){
     const count=1+(!economical&&j%3!==0&&!verge?1:0)+(j%7===1&&!verge?1:0);
     for(let k=0;k<count;k++){
       const t=rand()*TAU,offset=k===0?.019:range(.051,.084);
       const type=(hue+(j%6===1?1:0))%shades.length;
       head(cos(t)*offset,sin(t)*offset,H*range(.79,1.16),
            range(.037,.066)*(verge?.833:1),shades[type],type<4);
     }
   }
 }
 const geo=new T.BufferGeometry();
 for(const [name,values,k] of [['position',p,3],['color',rgb,3],['reed',blade,4],['floret',fibres,3]])
   geo.setAttribute(name,new T.Float32BufferAttribute(values,k));
 geo.setIndex(idx);geo.computeVertexNormals();
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 mat.customProgramCacheKey=()=> 'flower-bank-1';
 mat.onBeforeCompile=s=>{
   s.uniforms.windTime=time;s.uniforms.leaders={value:visitors};
   s.vertexShader=openings+`
     uniform float windTime;
     uniform vec4 leaders[3];
     attribute vec4 reed;
     attribute vec3 floret;
     varying vec3 detail;
     varying float lightGap;
   `+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     detail=floret;
     float height=max(position.y-reed.z,0.);
     float gust=sin(.84*reed.x+reed.y*1.53+windTime*1.65)
               +.38*cos(reed.x*2.12+reed.y*.436+windTime*2.91);
     vec2 tilt=vec2(.057,-.017)*gust;
     for(int j=0;j<3;j++){
       vec2 rel=reed.xy-leaders[j].xy;
       vec2 axis=leaders[j].zw;
       rel-=axis*clamp(dot(rel,axis),-.5,.65);
       float distance2=dot(rel,rel);
       float part=1.-smoothstep(.37,2.06,distance2);
       tilt+=.67*part*rel*inversesqrt(distance2+.01);
     }
     // Keep roots fixed. The bend shortens the vertical component, so
     // passing animals do not stretch a stem or pull it through the sand.
     vec2 slope=tilt*reed.w;
     transformed.xz+=slope*height;
     transformed.y-=min(.41,.52*dot(slope,slope))*height;
     lightGap=canopy(transformed);
   `);
   s.fragmentShader='varying vec3 detail; varying float lightGap;\n'+s.fragmentShader
     .replace('#include <color_fragment>',`
       #include <color_fragment>
       float d=abs(detail.x);
       float a=max(.012,fwidth(d));
       float vein=(1.-smoothstep(.03,.045+1.5*a,d))*.17;
       float ribs=.042*sin(24.*d-7.*detail.y)*(1.-smoothstep(.03,.134,a));
       diffuseColor.rgb*=mix(.62,1.33,lightGap)*mix(1.,1.+vein+ribs,step(.6,detail.z));
     `)
     .replace('#include <opaque_fragment>',`
       outgoingLight+=diffuseColor.rgb*(.103+.25*detail.y)*lightGap;
       #include <opaque_fragment>`);
 };
 const mesh=new T.Mesh(geo,mat);
 mesh.name='Creekside meadow • grass and flowers';mesh.receiveShadow=true;scene.add(mesh);
 function follow(herd){
   for(let j=0;j<3;j++){
     const a=herd?.[j];
     if(!a?.visible)visitors[j].set(500,500,0,0);
     else visitors[j].set(a.position.x,a.position.z,sin(a.rotation.y),cos(a.rotation.y));
   }
 }
 return {mesh,roots,follow,margin};
}
