import * as T from 'three';
import {standalone} from './quality.js?v=zoo1';
import {sandHeight} from './coastground.js?v=spit1';
const {smoothstep:curve,clamp}=T.MathUtils;
const {max,min,floor,ceil,sin,cos,abs}=Math;

// Replace just the flat central strip with a fine grid. The outer beach keeps
// its old resolution. Coordinates, texture scale and shading match at the join.
export function tideSand(material,clock){
 const width=standalone?108:188,strip=new T.PlaneGeometry(148,96,width,132);
 const x0=floor(width*.404),x1=width-x0,z0=50,z1=58;
 const left=148*(x0/width-.5),span=-2*left,front=-3.5,length=(z1-z0)*1.15;
 const nx=standalone?296:496,nz=standalone?98:166;
 const grid=new T.PlaneGeometry(span,length,nx,nz);
 const outer=strip.attributes.position.count;
 const count=outer+grid.attributes.position.count;
 const index=[],p=[],uv=[],color=[];
 function point(x,z){
   const wet=.98-.56*curve(-z+.18*sin(2*x),1.23,4.67);
   const scrub=curve(z+sin(x*.54)+cos(x*.87),9.4,24.4);
   const line=.55+.45*sin(x*.89+.37*sin(z));
   p.push(x,sandHeight(x,z),z);uv.push(.5+x/96,.5-z/96);
   color.push(wet*(1-.52*scrub*line),wet*(.93-.39*scrub*line),wet*(.82-.57*scrub*line));
 }
 for(let row=0;row<=132;row++){
   const z=row<14?-48+row*2.75:row<50?-9.5+(row-14)/6:row<60?-3.5+(row-50)*1.15:8+(row-60)*(40/72);
   for(let col=0;col<=width;col++){
     point(148*(col/width-.5),z);
     if(row>=132||col>=width||(row>=z0&&row<z1&&col>=x0&&col<x1))continue;
     let k=(row*width+col)*6;
     for(let j=0;j<6;j++)index.push(strip.index.array[k++]);
   }
 }
 for(let row=0;row<=nz;row++)for(let col=0;col<=nx;col++)point(left+span*col/nx,front+length*row/nz);
 for(const id of grid.index.array)index.push(id+outer);
 strip.dispose();grid.dispose();
 const geometry=new T.BufferGeometry();
 for(const [key,data,n] of [['position',p,3],['uv',uv,2],['color',color,3]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(data,n));
 geometry.setIndex(index);
 geometry.computeVertexNormals();
 // A vertex remembers its landing time, recovery period, slope and depth.
 // Store the results once per landing. Both eye views evaluate the same
 // recovery from that imprint, with no per-frame height texture upload.
 const buffer=new T.InterleavedBuffer(new Float32Array(count*5),5).setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('compression',new T.InterleavedBufferAttribute(buffer,3,0));
 geometry.setAttribute('recovery',new T.InterleavedBufferAttribute(buffer,2,3));
 material.onBeforeCompile=shader=>{
   shader.uniforms.sandClock=clock;
   shader.vertexShader='attribute vec3 compression; attribute vec2 recovery; uniform float sandClock;\n'+shader.vertexShader
     .replace('#include <beginnormal_vertex>',`
       #include <beginnormal_vertex>
       float since=(sandClock-recovery.x)*recovery.y;
       float load=(1.-smoothstep(.5,1.,since))*smoothstep(-.025,.056,since/max(.00001,recovery.y));
       objectNormal=normalize(objectNormal+load*vec3(compression.x,0.,compression.z));
     `)
     .replace('#include <begin_vertex>',`
       #include <begin_vertex>
       transformed.y+=load*compression.y;
       vColor.rgb*=1.+load*clamp(compression.y*9.,-.48,.18);
     `);
 };
 const data=buffer.array;
 function press(x,z,yaw,size,t,stamp){
   const X=nx/span,Z=nz/length;
   const first=max(1,floor((x-size*.69-left)*X)),last=min(nx-1,ceil((x+size*.69-left)*X));
   const start=max(1,floor((z-size*.69-front)*Z)),stop=min(nz-1,ceil((z+size*.69-front)*Z));
   if(last<first||stop<start)return;
   const c=cos(yaw),s=sin(yaw);
   const {width:n,data:img}=stamp.image;
   const end=7+29*curve(z,-3.55,-1.52),depth=size>1?.058:.016;
   // Height measured in local metres. Press the pad down, raise a lip of
   // damp sand, and rotate the recovered gradients with the individual foot.
   let wrote=false;
   for(let j=start;j<=stop;j++)for(let i=first;i<=last;i++){
     const dx=i/X+left-x,dz=j/Z+front-z;
     const u=floor(n*(.5+(dx*c-dz*s)/size)),v=floor(n*(.5+(dx*s+dz*c)/size));
     if(u<0||u>=n||v<0||v>=n)continue;
     const k=(u+v*n)*4;
     const pad=img[k]/255,rim=img[k+3]/255;
     if(pad+rim<.007)continue;
     const pos=(outer+i+j*(nx+1))*5;
     const edge=curve(min(i/X,(nx-i)/X,j/Z,(nz-j)/Z),0,.18);
     const height=(rim*.31-pad)*depth*edge;
     const strength=1-curve((t-data[pos+3])*data[pos+4],.5,1);
     if(abs(height)<abs(data[pos+1])*strength)continue;
     const scale=depth*edge*n/(634*size),a=(img[k+1]-128)*scale,b=(img[k+2]-128)*scale;
     data[pos]=c*a+s*b;data[pos+1]=height;data[pos+2]=c*b-s*a;
     data[pos+3]=t;data[pos+4]=1/end;
     wrote=true;
   }
   if(!wrote)return;
   // A single contiguous range keeps the upload count low during a pivot.
   const offset=(outer+first+start*(nx+1))*5;
   if(buffer.updateRanges.length<24)buffer.addUpdateRange(offset,((stop-start)*(nx+1)+last-first+1)*5);
   else{buffer.clearUpdateRanges();buffer.addUpdateRange(outer*5,data.length-outer*5)}
   buffer.needsUpdate=true;
 }
 function clear(){
   data.fill(0);
   buffer.clearUpdateRanges();buffer.addUpdateRange(outer*5,data.length-outer*5);buffer.needsUpdate=true;
 }
 return {geometry,press,clear};
}
