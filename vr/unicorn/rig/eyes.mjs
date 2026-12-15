// Bake the good eye onto the other UV islands using the angle around the
// poll. Project in mesh space, so the face stays a single skinned material.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import sharp from 'sharp';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const path='originals/sprinkles.glb',doc=await io.read(path);
const p=doc.getRoot().listMeshes()[0].listPrimitives()[0];
const pos=p.getAttribute('POSITION'),uv=p.getAttribute('TEXCOORD_0'),indices=p.getIndices().getArray();
const base=p.getMaterial().getBaseColorTexture();
const {data,info:{width:w,height:h}}=await sharp(base.getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true});
const output=Buffer.from(data);
const W=1350,H=1180;
const smooth=(x,a,b)=>{let u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u)};
function raster([[x,y],[u,v],[s,t]],width,height,write){
 u-=x;v-=y;s-=x;t-=y;
 const den=u*t-v*s;
 if(Math.abs(den)<.00001)return;
 const l=Math.max(0,Math.floor(x+Math.min(0,u,s))),m=Math.min(width-1,Math.ceil(x+Math.max(0,u,s)));
 for(let j=Math.max(0,Math.floor(y+Math.min(0,v,t)));j<=Math.min(height-1,Math.ceil(y+Math.max(0,v,t)));j++){
  for(let i=l;i<=m;i++){
   const a=((i-x)*t-(j-y)*s)/den,b=((j-y)*u-(i-x)*v)/den;
   if(a>=-.0001&&b>=-.0001&&a+b<=1.0001)write(i+j*width,1-a-b,a,b);
  }
 }
}
const field=new Float32Array(W*H*3),blend=new Float32Array(w*h);
for(let side of [-1,1]){
 for(let i=0;i<indices.length;i+=3){
  const tri=Array.from(indices.subarray(i,i+3)),points=tri.map(j=>pos.getElement(j,[]));
  if(!points.some(([x,y,z])=>x*side>0&&y>.693&&y<.831&&z>.603))continue;
  const projected=points.map(([x,y,z])=>[Math.atan2(x*side,z-.61)*910,(y-.696)*8600,Math.hypot(x,z-.61)]);
  const coords=tri.map(j=>{const [a,b]=uv.getElement(j,[]);return [a*w-.5,b*h-.5]});
  const src=side<0?coords:projected;
  raster(side<0?projected:coords,side<0?W:w,side<0?H:h,(k,a,b,c)=>{
   const X=src[0][0]*a+src[1][0]*b+src[2][0]*c,Y=src[0][1]*a+src[1][1]*b+src[2][1]*c;
   if(side<0){
    const z=a*projected[0][2]+b*projected[1][2]+c*projected[2][2];
    if(z>field[3*k])field.set([z,X,Y],3*k);
   }else{
    const j=3*(Math.round(X)+Math.round(Y)*W);
    if(X<0||X>=W||Y<0||Y>=H||!field[j])return;
    const alpha=smooth(X,25,155)*smooth(X,1040,864)*smooth(Y,179,330)*smooth(Y,872,780);
    if(alpha<=0)return;
    const u=field[j+1],v=field[j+2],x=Math.floor(u),y=Math.floor(v),du=u-x,dv=v-y;
    for(let channel=0;channel<3;channel++){
     const l=3*(y*w+x)+channel,q=l+3*w,t=3*k+channel;
     const px=(1-dv)*((1-du)*data[l]+du*data[l+3])+dv*((1-du)*data[q]+du*data[q+3]);
     output[t]=Math.round(data[t]*(1-alpha)+px*alpha);
    }
    blend[k]=alpha;
   }
  });
 }
}
// Extend UV gutters before mipmapping.
for(let i=0;i<3;i++){
 const mask=blend.slice();
 for(let k=w;k<mask.length-w;k++)if(!mask[k]){
  const q=[k-1,k+1,k-w,k+w].find(t=>mask[t]>.2);
  if(q){output.copy(output,3*k,3*q,3*q+3);blend[k]=mask[q]}
 }
}
base.setImage(await sharp(output,{raw:{width:w,height:h,channels:3}}).webp({quality:96}).toBuffer());
await io.write(path,doc);
