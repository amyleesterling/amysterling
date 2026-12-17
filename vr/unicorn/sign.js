import {cuts,outline} from './goldsmith.js?v=harp59';
import {pearlBow} from './lagoon-gift.js?v=nacre42';
import {stones} from './rainbow-loom.js?v=prism37';
import {texture} from '../cretaceous/field.js';

const charms={};
export function loadCharms(){
 return Promise.all(['maribel','bow','rainbow','heart','sand-treasures'].map(async name=>{
   const img=new Image();img.src='assets/charms/'+name+'.webp';
   try{await img.decode();charms[name]=img}catch{/* The painted flower is always available. */}
 }));
}
function charm(c,name,x,y,w){
 const img=charms[name];
 if(!img){blossom(c,x,y,.35*w);return}
 const h=w*img.naturalHeight/img.naturalWidth;
 c.save();c.shadowBlur=5;c.shadowOffsetY=3;c.shadowColor='#93396555';
 c.drawImage(img,x-.5*w,y-.5*h,w,h);c.restore();
}
function iridescent(c,x,w){
 const g=c.createLinearGradient(x,0,x+w,0);
 for(const [i,t] of ['#ffb5e0','#ffdda2','#fffbc3','#83fce2','#98dfff','#d6a6ff','#ffabe1'].entries())g.addColorStop(i/6,t);
 return g;
}
function jewel(c,x,y,i,active){
 const {bands}=stones[i];
 const edge=c.createLinearGradient(x-24,y-34,x+22,y+26);
 bands.forEach((color,k)=>edge.addColorStop(k/6,color));
 c.save();c.translate(x,y);
 if(active){c.shadowBlur=24;c.shadowColor='#ffc348'}
 c.beginPath();
 for(let j=0;j<8;j++)c.lineTo(30*Math.sin(Math.PI*j/4),-31*Math.cos(Math.PI*j/4));
 c.closePath();c.fillStyle=edge;c.fill();c.strokeStyle='#fff8ce';c.lineWidth=4;c.stroke();
 c.clip();c.shadowBlur=0;
 for(let j=0;j<8;j++){
   c.rotate(Math.PI*.25);c.beginPath();c.moveTo(0,0);c.lineTo(0,-31);c.lineTo(22,-22);
   c.fillStyle=j%2?'#fff6':'#7d144a33';c.fill();
 }
 glint(c,-10,-11,13,'#fff');c.restore();
}
function crystal(c,x,y,index,r){
 const color='#'+cuts[index][1].toString(16).padStart(6,'0');
 c.save();c.translate(x,y);c.beginPath();
 for(let j=0;j<60;j++){
   const p=outline(index,j/60);
   c.lineTo(p.x*r,-p.y*r);
 }
 c.closePath();c.lineJoin='round';
 c.lineWidth=5;c.strokeStyle='#9c5d42';c.stroke();
 c.lineWidth=3;c.strokeStyle='#fff1ae';c.stroke();
 c.fillStyle=silk(c,-r,2*r,'#fff',color,color,'#992a93');c.fill();
 c.clip();
 for(let j=0;j<12;j++){
   c.rotate(Math.PI/6);
   c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*1.2);c.lineTo(.6*r,-1.1*r);
   c.fillStyle=j%2?'#fff6':'#5a23713d';c.fill();
 }
 glint(c,-.33*r,-.4*r,.53*r,'white');
 c.restore();
}
function glint(c,x,y,r,ink){
 c.save();c.translate(x,y);c.fillStyle=ink;c.beginPath();c.moveTo(0,-r);
 for(let i=0;i<4;i++){
   c.quadraticCurveTo(0,0,r,0);c.rotate(Math.PI*.5);
 }
 c.fill();c.restore();
}
function silk(c,y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h);
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
 return g;
}
function panel(c,x,y,w,h,r,fill,stroke,line=2){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
 if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
}
function blossom(c,x,y,r){
 c.save();c.translate(x,y);
 const gold=silk(c,-r,r*2,'#fff5be','#ffbd60','#fff0af');
 for(let i=0;i<6;i++){
   c.rotate(Math.PI/3);c.beginPath();c.ellipse(0,r*.55,r*.215,r*.51,0,0,Math.PI*2);
   c.fillStyle=gold;c.fill();
 }
 c.beginPath();c.arc(0,0,.3*r,0,Math.PI*2);c.fillStyle='#8defff';c.fill();
 c.lineWidth=2;c.strokeStyle='#ffe3a1';c.stroke();c.restore();
}

// Two controls on their own small tab. Leave the tab in place when folded.
export function gripArt(folded,active){
 return texture(1024,160,c=>{
   panel(c,5,5,1014,150,75,silk(c,0,160,active?'#55a1c3':'#a765cc',active?'#225d95':'#512477'),'#ffe1a1',7);
   panel(c,13,13,998,134,67,'transparent',iridescent(c,0,1024),3);
   panel(c,648,17,359,126,63,silk(c,18,124,'#ffefbf','#ffcf80'),'#fff3ca',3);
   c.textAlign='center';c.textBaseline='middle';c.font='bold 65px Garden, sans-serif';
   c.fillStyle='#45233d';c.fillText(folded?'Show':'Hide',826,81);
   c.fillStyle='#fff9ed';c.fillText(active?'Moving':'Move',365,81);
   for(const x of [115,143,171])for(const y of [64,96]){
     c.beginPath();c.arc(x,y,8,0,2*Math.PI);c.fillStyle='#ffdd99';c.fill();
   }
   charm(c,'bow',555,80,142);pearlBow(c,555,75,138);
 });
}

// Draw and hit-test the same cells. Coordinates are fractions of the sign
// so moving it or bringing it closer in the carriage preserves every target.
export function sign(board,rows){
 const hits=[];
 const map=texture(1536,768,c=>{
   c.scale(1.5,1.5);
   const w=1024,h=512;
   // A pearl plaque, two bands of polished gold and a prismatic inlay.
   panel(c,4,5,w-8,h-10,60,silk(c,0,h,'#fff8e4','#f4bd5f','#e8ac55','#fff1b8','#cb7638'),'#fff0c8',4);
   panel(c,13,14,w-26,h-28,52,iridescent(c,0,w),'#ffd8fa',3);
   panel(c,24,25,w-48,h-50,41,silk(c,0,h,'#ffe1f2','#fff9fc','#ede2ff','#c9c7ff'),'#df9285',3);
   c.save();c.clip();
   for(let i=0;i<43;i++){
     const x=(i*233)%w,y=(i*71)%h;
     glint(c,x,y,4+i%11,'#ffffffde');
   }
   c.restore();
   c.textAlign='center';c.textBaseline='middle';
   let top=0;
   for(const [weight,...cells] of rows){
     const cw=w/cells.length,ch=weight*h,y=top*h;
     for(const [i,[text,press,mode='',size=38]] of cells.entries()){
       const x=i*cw,stone=mode.startsWith('stone'),gem=mode.startsWith('gem'),gold=mode==='gold'||mode==='gem+'||(stone||mode.startsWith('tray'))&&mode.endsWith('+'),heading=mode==='heading';
       const cy=y+ch/2+(top===0?16:top+weight>.999?-15:top===.16?6:0);
       const single=heading&&cells.length===1&&weight<=.25;
       if(press){
         hits.push({x:i/cells.length,y:top,width:1/cells.length,height:weight,press});
         const l=x+(i?6:36),span=cw-(i?6:36)-(i===cells.length-1?36:6);
         const depth=ch-(top===0||top+weight>.999?46:16),start=cy-depth/2;
         const wash=gold?silk(c,start,depth,'#fffaf1','#ffe5a7','#ffcb78','#ffe9a5'):
           silk(c,start,depth,'#aa75d0','#76439d','#58337e','#714b9c');
         panel(c,l,start+5,span,depth,depth/2,gold?'#c87554':'#4f2b69');
         panel(c,l,start,span,depth,depth/2,wash,gold?'#da9049':'#522b74',3);
         panel(c,l+4,start+4,span-8,depth-8,depth/2,'transparent',gold?'#fff8d5':'#f7caff88',3);
         if(mode.startsWith('tray')&&charms['sand-treasures']){
           const [id,cost]=mode.slice(4).replace('+','').split('-').map(Number);
           const side=Math.min(depth-9,span-9);
           c.save();c.globalAlpha=cost?.56:1;
           c.drawImage(charms['sand-treasures'],(id%6)*224,Math.floor(id/6)*224,224,224,
             x+(cw-side)/2,cy-side/2,side,side);c.restore();
           if(cost){
             panel(c,l+span-52,cy+5,49,32,15,'#44255e','#ffc86e',2);
             c.font='700 21px Garden, sans-serif';c.fillStyle='#fff2c1';
             c.fillText('♦'+cost,l+span-28,cy+22,41);
           }
           continue;
         }
         if(stone)crystal(c,l+36,cy,Number(mode[5]),Math.min(23,.34*depth));
         if(gem)jewel(c,l+40,cy,i,gold);
         if(mode==='game')charm(c,'heart',l+34,cy,55);
         if(gold&&cells.length===1){
           const badge=/rainbow|sky|off|aboard|garden|flight/i.test(text)?'rainbow':'heart';
           charm(c,badge,l+91,cy,138);
           glint(c,l+span-105,cy-6,25,'#c56851');glint(c,l+span-72,cy+10,16,'#e88260');
         }
       }
       c.font=(heading?size+'px Vale, Georgia, serif':'600 '+size+'px Garden, sans-serif');
       c.fillStyle=gold?'#5d283d':press?'#fffcfc':heading?'#813670':'#462351';
       let lines=text.split('\n');
       const caption=top===.16&&!press;
       const available=cw-(caption?116:mode==='game'?165:60);
       if(!press&&lines.length===1&&c.measureText(text).width>available&&ch>size*2.2){
         let width=Infinity;
         for(const m of text.matchAll(/ /g)){
           const halves=[text.slice(0,m.index),text.slice(m.index+1)];
           const longest=Math.max(...halves.map(l=>c.measureText(l).width));
           if(longest<width){width=longest;lines=halves}
         }
       }
       if(single&&lines.length===1&&weight>=.16){
         charm(c,'maribel',96,68,94);
         charm(c,'heart',926,66,108);
         c.fillStyle='#813670';
       }
       for(const [j,line] of lines.entries()){
         if(stone){
           const left=i?6:36,right=i===cells.length-1?36:6;
           c.fillText(line,x+cw/2+29+(left-right)*.5,cy,cw-left-right-83);
           continue;
         }
         c.fillText(line,x+cw/2+(gem?i===0?43:i===cells.length-1?14:29:0),cy+(j-(lines.length-1)/2)*size*1.12,cw-(gem?i===0||i===cells.length-1?116:93:gold&&cells.length===1?342:single&&lines.length===1?326:caption&&lines.length>1?287:cells.length===1?98:68));
       }
     }
     top+=weight;
   }
 });
 board.material.map?.dispose();board.material.map=map;board.material.needsUpdate=true;
 return uv=>{
   const hit=hits.find(r=>uv.x>=r.x&&uv.x<=r.x+r.width&&1-uv.y>=r.y&&1-uv.y<=r.y+r.height);
   if(!hit)return false;
   hit.press();return true;
 };
}
