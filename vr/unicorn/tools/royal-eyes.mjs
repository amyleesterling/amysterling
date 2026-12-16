// Transfer the in-game iris normals and lid shape to regular glTF shading.
// Rasterize along the UVs of the mesh. No lighting or camera pose is baked.
import * as T from '../../cretaceous/assets/three.module.js';
import sharp from 'sharp';

const {smoothstep:s}=T.MathUtils;
const V=(x,y,z)=>new T.Vector3(x,y,z);

function princess(v,uv){
 const fit=(side,x,y,z)=>{
   const r=V(-side*.67828,0,.73480);
   const d=v.clone().sub(V(x,y,z));
   const n=V(side*.73480,-.24,.67828).addScaledVector(r,.08);
   return V(d.dot(r)/(side<0?44:42),(d.y+.18*d.dot(r))/32,d.dot(n)/23);
 };
 const l=fit(-1,-70,758,251),r=fit(1,60,759,253);
 const first=l.lengthSq()<r.lengthSq(),q=first?l:r;
 if(q.lengthSq()>=2.73)return;
 const [u,w]=uv;
 if(q.x<-.28){
   const lock=first?
     ((u<.39&&w>.073&&w<.75)||(u>.9&&w<.21)||(u<.41&&w>.873&&w<.92)||(u>.64&&w>.058&&w<.13)):
     (u<.05||(u>.919&&w>.697&&w<.87)||(u>.32&&u<.42&&w>.14&&w<.23)||(u>.18&&u<.23&&w>.277&&w<.34)||(u<.35&&w<.054));
   if(lock||Math.abs(v.x)>(first?107:93))return;
 }
 const cover=s(q.z,-1,-.66)*(1-s(q.z,.52,.84))*(1-s(((q.x+.074)/1.067)**4+((q.y-.103)/1.137)**4,.74,1.54));
 return [cover,V((first?-1:1)*(.69-.26*q.x),.12+.31*q.y,.72+.22*q.x).normalize(),q,first];
}
function pearl(v,zone){
 v.sub(V(8,553,-295));
 if(v.y<174||v.y>338||v.z<=638||zone>.26)return;
 const l=v.x<32;
 const d=v.sub(l?V(-8,248,766):V(80,269,720));
 const right=l?V(.934,-.18,.311):V(-.168,-.158,.973);
 const up=l?V(.134,.922,.379):V(.101,.966,.243);
 const normal=l?V(-.41,-.394,.822):V(.976,-.165,.134);
 const dx=d.dot(right)/(l?25.1:24.4),dy=d.dot(up)/19.5;
 const cover=(1-s(Math.abs(d.dot(normal)),10,19))*(1-s(Math.hypot(dx*.899,dy*.92),1.11,1.51))*(1-s(zone,.063,.263));
 return [cover,normal.addScaledVector(d,.013).normalize()];
}

export function smoothOrbits(id,mesh){
 const pos=mesh.getAttribute('POSITION'),uv=mesh.getAttribute('TEXCOORD_0'),normal=mesh.getAttribute('NORMAL'),zone=mesh.getAttribute('_ZONE');
 const weights=new Float32Array(pos.getCount());
 let total=0;
 for(let k=0;k<pos.getCount();k++){
   const v=V().fromArray(pos.getElement(k,[])).multiplyScalar(1000);
   const hit=id==='maribel'?princess(v,uv.getElement(k,[])):pearl(v,zone.getElement(k,[])[0]);
   if(!hit||hit[0]<.001)continue;
   const [w,axis]=hit;
   const n=V().fromArray(normal.getElement(k,[])).lerp(axis,.988*w).normalize();
   normal.setElement(k,n.toArray());weights[k]=w;
   total+=w;
 }
 if(!(total>21&&total<3800))throw Error('Invalid lid mask '+total);
 console.log('Lid mask',total.toFixed(2));
 const index=mesh.getIndices().getArray(),faces=[];
 for(let k=0;k<index.length;k+=3){
   const a=index[k],b=index[k+1],c=index[k+2];
   if(weights[a]+weights[b]+weights[c]<.001)continue;
   faces.push([a,b,c].map(i=>[...uv.getElement(i,[]),weights[i]]));
 }
 const masks=new Map();
 return async(t,buffer)=>{
   const {data,info}=await sharp(buffer).removeAlpha().raw().toBuffer({resolveWithObject:true});
   const size=info.width;
   if(size!==info.height||info.channels!==3)throw Error('Expected square RGB');
   if(!masks.has(size)){
     const mask=new Float32Array(size*size);
     for(const face of faces){
       const [[ax,ay,a],[bx,by,b],[cx,cy,c]]=face.map(([u,v,t])=>[u*size-.5,v*size-.5,t]);
       const d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
       if(Math.abs(d)<.0001)continue;
       for(let y=Math.max(0,Math.ceil(Math.min(ay,by,cy)));y<=Math.min(size-1,Math.max(ay,by,cy));y++){
         for(let x=Math.max(0,Math.ceil(Math.min(ax,bx,cx)));x<=Math.min(size-1,Math.max(ax,bx,cx));x++){
           const l=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/d;
           const m=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/d;
           const n=1-l-m;
           if(Math.min(l,m,n)<-.001)continue;
           const k=y*size+x;
           mask[k]=Math.max(mask[k],l*a+m*b+n*c);
         }
       }
     }
     masks.set(size,mask);
   }
   const coverage=masks.get(size);
   const target=t===mesh.getMaterial().getNormalTexture()?[128,128,255]:[255,159,0];
   for(let k=0;k<coverage.length;k++){
     if(coverage[k]<.001)continue;
     const w=s(coverage[k],0,.955);
     for(let j=0;j<3;j++){
       const i=k*3+j;
       data[i]=Math.round(data[i]*(1-w)+target[j]*w);
     }
   }
   return sharp(data,{raw:{width:size,height:size,channels:3}});
 };
}

// Pack each iris into an unbroken piece of the UV atlas. Call only on
// the triangle soup. New seams are placed well outside both pupils.
export function plate(mesh){
 const pos=mesh.getAttribute('POSITION'),uv=mesh.getAttribute('TEXCOORD_0');
 let modified=0;
 if(mesh.getIndices())throw Error('Expected unindexed mesh');
 for(let i=0;i<pos.getCount();i+=3){
   const group=[];
   for(let j=i;j<i+3;j++){
     const v=V().fromArray(pos.getElement(j,[])).multiplyScalar(1000);
     const t=uv.getElement(j,[]);
     group.push(v.y>710&&v.y<808&&v.z>186&&v.z<329?princess(v,t):null);
     uv.setElement(j,[t[0],t[1]*8/9]);
   }
   if(!group.every(p=>p&&p[0]>.988&&Math.abs(p[2].x)<1.092&&Math.abs(p[2].y)<1.13&&p[3]===group[0][3]))continue;
   for(let j=i;j<i+3;j++){
     const [,,q,first]=group[j-i];
     uv.setElement(j,[((first?0:1)+.5+q.x/2.56)/8,(8.5+q.y/2.56)/9]);
   }
   modified++;
 }
 console.log('New orbital atlas',modified,'triangles');
 if(modified<147)throw Error('Too few facial triangles');
}
