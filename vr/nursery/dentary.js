// The scan includes a row of painted teeth *below* the lip line.
// The moving dentary needs its own narrower profile and continuous
// pebble scales under the enamel. Author in jaw space so they never
// slide when the neck or the mandible swings.
import * as T from 'three';
const {sin,cos,abs,floor,hypot,max,min}=Math;
const ease=T.MathUtils.smoothstep;
let cells;
function scutes(){
 if(cells)return cells;
 const W=384,H=192,columns=36,rows=16;
 const field=new Uint8Array(W*H*4);
 let seed=17291;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const seeds=Array.from({length:columns*rows},()=>[.08+.81*random(),.09+.79*random(),random()]);
 // Distance to the nearest two cells controls the convex centre,
 // recessed scale margins and the tiny pits in each scale.
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const x=columns*i/W,y=rows*j/H;
   let a=12,b=12,shade=0;
   for(let r=floor(y)-1;r<=floor(y)+1;r++)for(let k=floor(x)-1;k<=floor(x)+1;k++){
     const [u,v,c]=seeds[(r+rows)%rows*columns+(k+columns)%columns];
     const d=hypot(x-k-u-.16*(r&1),y-r-v);
     if(d<a){b=a;a=d;shade=c}else if(d<b)b=d;
   }
   const h=ease(b-a,0,.26),grain=random();
   const n=(j*W+i)*4;
   field[n]=84+88*h+40*shade+34*grain;
   field[n+1]=44+130*h+47*max(0,1-a)+28*grain;
   field[n+2]=175+73*random();
   field[n+3]=Math.round(255*(shade>.931?1-ease(a,.024,.22):0));
 }
 const tex=new T.DataTexture(field,W,H);
 tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;
 return cells=tex;
}

export function dentary(mesh,point,seam,start,length,young){
 const geo=mesh.geometry,pos=geo.attributes.position;
 const normal=geo.attributes.normal,origin=point(0,0,0),dir=new T.Vector3();
 const uv=new T.BufferAttribute(new Float32Array(pos.count*3),3);
 geo.setAttribute('dentary',uv);
 function shape(x,y,z,t){
   const f=(z-start)/length,u=t*ease(f,.26,.68);
   const mid=young?0:5+4*ease(f,.7,1);
   const depth=seam(x,z)-y;
   const dx=(x-mid)*u*(young?.14:.151);
   // Carry the rounded chin into the tip, softening the last pointed
   // tooth impressions on the scanned edge without pulling on the lip.
   const under=max(0,depth);
   return point(x-dx,y-u*(under*(young?.159:.045)-.47),z-length*.009*u);
 }
 function fit(i,x,z,gap){
   // Project only the outside of the chin onto an ellipsoidal arc.
   // Pin the gum edge, preserving the line where the two surfaces join.
   const u=(z-start)/length;
   const v=-gap/length;
   const tip=ease(u,.33,.564)*ease(v,.002,.037);
   const center=start+length*.754,mid=young?0:5.8+1.9*ease(u,.69,.95);
   const width=length*(young?.164:.143+.034*(1-ease(u,.36,.72)));
   const depth=length*(young?.114+.024*(1-ease(u,.39,.621)):.116+.041*(1-ease(u,.459,.728)));
   const ahead=max(0,z-center);
   const weight=1+tip*(1/max(.69,hypot((x-mid)/width,gap/depth,ahead/(.24*length)))-1);
   const tx=mid+(x-mid)*weight,tz=z+ahead*(weight-1);
   const q=shape(tx,gap*weight+seam(tx,tz),tz,1);
   pos.setXYZ(i,q.x,q.y,q.z);
   // The reconstructed surface has a second set of grooves carved
   // into its normals. Fit a rounded jaw in the local bone frame.
   const f=ease(u,.275,.475);
   if(f>0){
     const dx=(x-(young?0:5+4*ease(u,.7,1)))/length;
     const forward=ease(u,.807,1.034);
     const bed=.045-11.7*v;
     const nx=dx*(young?6.8:7.72),nz=1.24*forward-.095-.34*sin(10*(u-.55))*ease(v,.01,.12);
     const n=point(nx,bed,nz).sub(origin).normalize();
     dir.fromBufferAttribute(normal,i).lerp(n,f).normalize();
     normal.setXYZ(i,dir.x,dir.y,dir.z);
   }
   uv.setXYZ(i,(tz-start)/length,v*weight,tx/length);
 }
 const mat=mesh.material;
 mat.customProgramCacheKey=()=>young?'reef-calf-1':'reef-mother-1';
 // The second set of coordinates is confined to the lower jaw. Keep
 // the original colour map and normals intact on the rest of the head.
 const tiles=scutes().clone();
 mat.addEventListener('dispose',()=>tiles.dispose());
 mat.onBeforeCompile=shader=>{
   shader.uniforms.plates={value:tiles};
   shader.vertexShader='attribute vec3 dentary; varying vec3 lowerJaw;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\nlowerJaw=dentary;');
   shader.fragmentShader='uniform sampler2D plates; varying vec3 lowerJaw;\n'+shader.fragmentShader
     .replace('#include <map_fragment>',`#include <map_fragment>
     float blend=smoothstep(.251,.478,lowerJaw.x)*smoothstep(-.069,-.029,lowerJaw.y);
     float ridge=0.;
     if(blend>0.){
       float u=lowerJaw.x;
       float v=lowerJaw.y;
       float side=lowerJaw.z;
       vec2 st=vec2(1.16*u+.28*side,2.47*v-.59*abs(side)) * ${young?'1.18':'1.73'};
       st+=.005*vec2(sin(66.*u+15.*v),cos(91.*u+37.*v));
       vec4 cells=texture2D(plates,st);
       vec3 speckle=texture2D(plates,st*.347+.193).rgb;
       float seam=abs(v)+.002*sin(89.*u);
       float light=.39+.61*smoothstep(-.001,.011,seam);
       float mottled=.69+.18*sin(37.*u+42.*v)+.08*cos(101.*u-33.*v)+.37*(speckle.r-.53);
       float stripe=.036+.035*sin(7.*u+cos(12.*u))+.009*cos(u*34.)+.014*speckle.r;
       float smudge=(1.-smoothstep(.0,.034,abs(v-stripe)))*(1.-smoothstep(.46,.82,u));
       float chin=mix(.14,.67,smoothstep(.015,.105,v));
       vec3 lip=${young?'vec3(.49,.339,.193)':'vec3(.397,.255,.131)'};
       vec3 pale=vec3(.735,.556,.346);
       vec3 colour=mix(lip*.49,pale,.68*mottled+chin*.37);
       colour*=light*(.28+.71*cells.r+.35*cells.g+.29*(cells.b-.81))*(1.-smudge*.65);
       colour*=1.-.59*cells.a*(1.-smoothstep(.015,.061,seam));
       ridge=blend*(cells.g-.56-.61*cells.a+.33*speckle.r);
       diffuseColor.rgb=mix(diffuseColor.rgb,colour,blend);
     }`)
     .replace('#include <normal_fragment_maps>',`
       vec3 skinNormal=normal;
       #include <normal_fragment_maps>
       vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);
       vec3 ax=cross(dy,skinNormal),ay=cross(skinNormal,dx);
       float det=dot(dx,ax);
       vec3 grain=(dFdx(ridge)*ax+dFdy(ridge)*ay)*sign(det);
       vec3 lit=normalize(skinNormal*max(1.e-14,abs(det))+.000067*grain);
       normal=normalize(mix(normal,lit,blend));`);
 };
 function upper(i,x,z,gap){
   uv.setXYZ(i,(z-start)/length,-Math.max(.0001,gap/length),x/length);
 }
 return {fit,shape,young,upper};
}
