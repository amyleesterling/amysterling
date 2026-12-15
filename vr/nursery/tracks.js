import * as T from 'three';

// The red channel stores a signed relief profile. Separate impressions for
// three-toed tracks and the paired fore/hind prints of a horned dinosaur.
export function impressions(){
 const c=document.createElement('canvas');c.width=512;c.height=1024;
 const ctx=c.getContext('2d');ctx.fillStyle='#808080';ctx.fillRect(0,0,512,1024);
 function pad(x,y,w,h,r){
   ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,2*Math.PI);ctx.fill();
 }
 for(let k=0;k<2;k++){
   ctx.save();ctx.translate(256,256+k*512);
   for(let pass=0;pass<4;pass++){
     const extra=[32,18,6,0][pass];
     ctx.fillStyle=['#858585','#dadada','#454545','#0b0b0b'][pass];
     ctx.filter='blur('+[12,8,6,10][pass]+'px)';
     if(k){
       pad(0,16,131+extra,112+extra,0);
       for(let j=-1;j<=1;j++)pad(j*87,-92+24*Math.abs(j),35+extra,47+extra,j*.41);
     }else{
       pad(0,84,74+extra,68+extra,0);
       for(let j=-1;j<=1;j++){
         ctx.save();ctx.rotate(.72*j);pad(0,-34,33+extra,111+extra,0);
         pad(0,-124,21+extra,55+extra,0);ctx.restore();
       }
     }
   }
   ctx.restore();
 }
 const map=new T.CanvasTexture(c);map.flipY=false;return map;
}
