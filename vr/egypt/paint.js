// Original ornamental studies. A painted marsh, water lilies and a bead border.
// Draw once per material at texture resolution, shared by all painted surfaces.
import * as T from './three.module.min.js'
export function pigments(name){
 const canvas=document.createElement('canvas')
 const w=canvas.width=1024,h=canvas.height=name==='marsh'?512:256
 const c=canvas.getContext('2d'),black='#392b22',blue='#144468',green='#228685',gold='#ffcd6a',cream='#ffe8b8',red='#b04726'
 function rect(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
 function path(q,col,edge=black,line=2){
  const p=new Path2D(q)
  if(col){c.fillStyle=col;c.fill(p)}
  if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke(p)}
 }
 function dot(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function lily(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  for(let j=-4;j<=4;j++){
   c.save();c.rotate(j*.307)
   path('M0 0 Q-36 -51 0 -106 Q36 -51 0 0',j%2?green:blue,cream,3)
   path('M0 -6 L0 -94',null,gold,2)
   c.restore()
  }
  path('M-54 -24 Q0 -8 54 -24 L20 5 H-20 Z',gold)
  c.restore()
 }
 function rail(y){
  rect(0,y,1024,32,black)
  for(let j=0;j<32;j++){
   rect(j*32+3,y+4,26,24,[red,cream,green,gold,blue,gold][j%6])
   rect(j*32+5,y+5,22,2,cream)
  }
  rect(0,y-5,w,5,gold);rect(0,y+32,w,5,gold)
 }
 rect(0,0,w,h,blue)
 if(name==='marsh'){
  rect(0,0,w,h,cream)
  for(let i=0;i<4;i++){
   const y=355+i*25
   rect(0,y,w,25,i%2?blue:green)
   for(let j=0;j<32;j++)path('M'+32*j+' '+(y+18)+'l16 -10 l16 10',null,cream,2)
  }
  for(let n=0;n<25;n++){
   const x=(n%2?1024:0)+(n%2?-1:1)*(n*16+20)
   const b=x+52*Math.cos(1.6*n),y=208+90*Math.sin(n*4.1)
   path('M'+x+' 357 Q'+(x+22)+' 266 '+b+' '+y,null,green,6)
   c.save();c.translate(b,y);c.rotate(.44*Math.cos(n))
   path('M0 0 L-42 -39 Q0 -65 42 -39 Z',n%2?green:blue)
   for(let j=-4;j<=4;j++)path('M0 0 L'+9*j+' '+(-48+j*j*.57),null,gold,1.4)
   c.restore()
  }
  dot(509,157,67,gold);dot(509,157,59,red)
  // A long-legged wading bird in profile
  for(const x of [510,538])path('M'+x+' 265 l-8 52 l6 53 l35 1',null,black,5)
  path('M400 249 Q479 202 554 230 C610 231 515 132 605 122 L634 134 L603 143 C568 154 631 227 578 265 Q528 301 454 263 Z','#fff8d9',black,4)
  path('M397 256 Q500 192 547 247 Q488 281 397 256Z',blue)
  for(let j=0;j<7;j++)path('M440 '+(251+j)+' q'+(32+j*6)+' '+(-31+j*4)+' '+(64+j*5)+' '+(-19+j*3),null,cream,2)
  dot(608,133,4,black);path('M622 129 L703 136 L621 141 Z',gold)
  for(let j=0;j<5;j++)lily(j*240+30,360,.71)
  rail(22);rail(h-56)
 }else if(name==='bloom'){
  for(let i=0;i<4;i++){
   const x=128+i*256
   lily(x,188,1.2);dot(x+128,124,24,gold);dot(x+128,124,16,red)
   path('M'+(x+128)+' 153 l10 25 l-10 22 l-10 -22Z',green,gold)
  }
  rail(8);rail(216)
 }else{
  rect(0,0,w,h,'#15354e')
  for(let j=0;j<8;j++)for(let i=0;i<2;i++){
   c.save();c.translate(j*128+32+i*64,i*128+64)
   for(let n=0;n<5;n++){path('M-5 4 L0 -46 L5 4Z',gold,null);c.rotate(2*Math.PI/5)}
   dot(0,0,5,red);c.restore()
  }
 }
 let seed=97
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let j=0;j<18000;j++)rect(rand()*w,rand()*h,rand()*4,rand()*3,j%3?'#48220931':'#ffedbb63')
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 return map
}
