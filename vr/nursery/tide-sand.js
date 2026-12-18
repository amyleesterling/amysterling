import * as T from 'three';
import {standalone} from './quality.js?v=zoo1';
import {sandHeight} from './coastground.js?v=cove1';
const {smoothstep:curve}=T.MathUtils;
const {max,min,floor,ceil,sin,cos,abs}=Math;

// The coast is one indexed mesh. Replace a square of its surface with fine
// triangles only while it carries a print. No parallel plane covers the hollows.
export function tideSand(material,clock){
 const n=standalone?10:16,stride=n+1,perTile=n*n*6;
 const columns=148,rows=114,outer=(columns+1)*(rows+1),base=columns*rows*6;
 // A patch lives only as long as its most recent print. Keep a separate
 // pool of vertex blocks so a draw list compaction never moves live claws.
 // Two complete laps peak at ~370 simultaneously compressed squares.
 const blocks=576,vertices=stride*stride;
 const tiles=new Map(),active=[],free=[];
 for(let b=blocks-1;b>=0;b--)free.push(outer+b*vertices);
 const key=(x,z)=>z*columns+x;
 const zone=(x,z)=>z<8.5?x>=-54&&x<16:(x>=-6&&x<6)||(z<20.5&&x>=-40&&x< -10);
 for(let z=-3.5;z<31.5;z++)for(let x=-54;x<16;x++)if(zone(x,z)){
   const cell=(z+53.5)*columns+x+74;
   tiles.set(key(x,z),{x,z,cell,first:-1,slot:-1,until:0});
 }
 const count=outer+blocks*vertices;
 const geometry=new T.BufferGeometry();
 const positions=new Float32Array(count*3),uv=new Float32Array(count*2),color=new Float32Array(count*3);
 const indices=new Uint32Array(base+blocks*perTile);
 const faces=new T.BufferAttribute(indices,1).setUsage(T.DynamicDrawUsage);
 function point(i,x,z,level=false){
   const wet=.98-.56*curve(-z+.18*sin(2*x),1.23,4.67);
   const scrub=curve(z+sin(x*.54)+cos(x*.87),9.4,24.4);
   const line=.55+.45*sin(x*.89+.37*sin(z));
   positions[i*3]=x;positions[i*3+1]=level?0:sandHeight(x,z);positions[i*3+2]=z;
   uv[i*2]=.5+x/96;uv[i*2+1]=.5-z/96;
   color[i*3]=wet*(1-.52*scrub*line);color[i*3+1]=wet*(.93-.39*scrub*line);color[i*3+2]=wet*(.82-.57*scrub*line);
 }
 function quad(k,v,row){
   indices[k]=v;indices[k+1]=v+row;indices[k+2]=v+1;
   indices[k+3]=v+row;indices[k+4]=v+row+1;indices[k+5]=v+1;
 }
 function coarse(cell){quad(cell*6,cell+floor(cell/columns),columns+1)}
 for(let row=0;row<=rows;row++){
   const z=row<14?-48+row*2.75:row<50?-9.5+(row-14)/6:row<=85?row-53.5:31.5+(row-85)*16.5/(rows-85);
   for(let col=0;col<=columns;col++){
     point(row*(columns+1)+col,col-74,z);
     if(row<rows&&col<columns)coarse(row*columns+col);
   }
 }
 geometry.setAttribute('position',new T.BufferAttribute(positions,3));
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
 geometry.setAttribute('color',new T.BufferAttribute(color,3));
 geometry.setIndex(new T.BufferAttribute(indices.subarray(0,base),1));
 geometry.computeVertexNormals();
 geometry.setIndex(faces);geometry.setDrawRange(0,base);
 for(let v=outer;v<count;v++)geometry.attributes.normal.setY(v,1);
 const streams=['position','uv','color'].map(name=>geometry.attributes[name].setUsage(T.DynamicDrawUsage));
 const buffer=new T.InterleavedBuffer(new Float32Array(count*5),5).setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('compression',new T.InterleavedBufferAttribute(buffer,3,0));
 geometry.setAttribute('recovery',new T.InterleavedBufferAttribute(buffer,2,3));
 const data=buffer.array;
 // Collapse the original two triangles, then append the fine patch to the
 // active range. Recycling moves only the last index block, never a footprint.
 function update(attribute,offset,length){
   if(attribute.updateRanges.length<48)attribute.addUpdateRange(offset,length);
   else{attribute.clearUpdateRanges();attribute.addUpdateRange(0,attribute===faces?base+active.length*perTile:attribute.array.length)}
   attribute.needsUpdate=true;
 }
 function activate(tile){
   tile.first=free.pop();
   data.fill(0,tile.first*5,(tile.first+vertices)*5);
   for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)
     point(tile.first+i+j*stride,tile.x+i/n,tile.z+j/n,true);
   for(const attr of streams)update(attr,tile.first*attr.itemSize,vertices*attr.itemSize);
   update(buffer,tile.first*5,vertices*5);
   tile.slot=active.length;active.push(tile);
   indices.fill(0,tile.cell*6,tile.cell*6+6);
   update(faces,tile.cell*6,6);
   const off=base+tile.slot*perTile;
   for(let j=0;j<n;j++)for(let i=0;i<n;i++)
     quad(off+6*(j*n+i),tile.first+j*stride+i,stride);
   update(faces,off,perTile);geometry.drawRange.count+=perTile;
 }
 function release(tile){
   const last=active.pop();
   coarse(tile.cell);update(faces,tile.cell*6,6);
   if(tile!==last){
     const dest=base+perTile*tile.slot,src=base+perTile*last.slot;
     indices.copyWithin(dest,src,src+perTile);update(faces,dest,perTile);
     last.slot=tile.slot;active[last.slot]=last;
   }
   free.push(tile.first);tile.first=-1;tile.slot=-1;tile.until=0;geometry.drawRange.count-=perTile;
 }
 function tick(t){
   for(let i=active.length-1;i>=0;i--)if(active[i].until<=t)release(active[i]);
 }
 material.onBeforeCompile=shader=>{
   shader.uniforms.sandClock=clock;
   shader.vertexShader='attribute vec3 compression; attribute vec2 recovery; uniform float sandClock;\n'+shader.vertexShader
     .replace('#include <beginnormal_vertex>',`
       #include <beginnormal_vertex>
       float elapsed=sandClock-recovery.x;
       float load=(1.-smoothstep(.5,1.,elapsed*recovery.y))*smoothstep(-.018,.143,elapsed);
       objectNormal=normalize(objectNormal+load*vec3(compression.x,0.,compression.z));
     `)
     .replace('#include <begin_vertex>',`
       #include <begin_vertex>
       transformed.y+=load*compression.y;
       vColor.rgb*=1.+load*clamp(compression.y*12.7,-.67,.22);
     `);
 };
 function press(x,z,yaw,size,t,stamp){
   const c=cos(yaw),s=sin(yaw),radius=.68*size;
   const {width:w,data:img}=stamp.image;
   const end=7+29*curve(z,-3.55,-1.52),depth=size>1?.058:.018;
   let onSand=false;
   for(let iz=floor(z-radius+.5)-.5;iz<=z+radius;iz++)for(let ix=floor(x-radius);ix<=x+radius;ix++){
     const tile=tiles.get(key(ix,iz));if(!tile)continue;
     const fresh=tile.slot<0;
     if(fresh&&!free.length)continue;
     let wrote=false;
     const x0=max(0,ceil((x-radius-ix)*n)),x1=min(n,floor((x+radius-ix)*n));
     const z0=max(0,ceil((z-radius-iz)*n)),z1=min(n,floor((z+radius-iz)*n));
     for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
       const px=ix+i/n,pz=iz+j/n,dx=px-x,dz=pz-z;
       const u=floor(w*(.5+(dx*c-dz*s)/size)),v=floor(w*(.5+(dx*s+dz*c)/size));
       if(u<0||u>=w||v<0||v>=w)continue;
       const k=(u+v*w)*4;
       const pad=img[k]/255,rim=img[k+3]/255;
       if(pad+rim<.007)continue;
       onSand=true;
       const edge=curve(max(min(px+54,16-px,pz+3.5,8.5-pz),min(6-abs(px),31.5-pz,pz+3.5),
         min(px+40,-10-px,20.5-pz,pz+3.5)),0,.18);
       const height=(rim*.29-pad)*depth*edge;
       if(!height)continue;
       if(tile.slot<0)activate(tile);
       const pos=(tile.first+i+j*stride)*5;
       const strength=1-curve((t-data[pos+3])*data[pos+4],.5,1);
       if(abs(height)<=abs(data[pos+1])*strength)continue;
       const scale=depth*edge*w/(634*size),a=(img[k+1]-128)*scale,b=(img[k+2]-128)*scale;
       data[pos]=c*a+s*b;data[pos+1]=height;data[pos+2]=c*b-s*a;
       // The load rolls off the heel into the three claws.
       data[pos+3]=t+.068*curve(v/w,.21,.83);data[pos+4]=1/end;
       wrote=true;
     }
     if(!wrote)continue;
     tile.until=max(tile.until,t+end+.07);
     if(!fresh)update(buffer,(tile.first+x0+z0*stride)*5,((z1-z0)*stride+x1-x0+1)*5);
   }
   return onSand;
 }
 function clear(){
   while(active.length)release(active[active.length-1]);
   data.fill(0);buffer.clearUpdateRanges();update(buffer,outer*5,data.length-outer*5);
 }
 return {geometry,press,clear,tick};
}
