import {texture} from '../cretaceous/field.js';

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
   panel(c,5,5,1014,150,75,silk(c,0,160,active?'#6b548a':'#413262','#211736'),'#ffdfa6',6);
   panel(c,648,17,359,126,63,silk(c,18,124,'#ffefbf','#ffcf80'),'#fff3ca',3);
   c.textAlign='center';c.textBaseline='middle';c.font='bold 65px Garden, sans-serif';
   c.fillStyle='#45233d';c.fillText(folded?'Show':'Hide',826,81);
   c.fillStyle='#fff9ed';c.fillText(active?'Moving':'Move',365,81);
   for(const x of [115,143,171])for(const y of [64,96]){
     c.beginPath();c.arc(x,y,8,0,2*Math.PI);c.fillStyle='#ffdd99';c.fill();
   }
   blossom(c,555,80,35);
 });
}

// Draw and hit-test the same cells. Coordinates are fractions of the sign
// so moving it or bringing it closer in the carriage preserves every target.
export function sign(board,rows){
 const hits=[];
 const map=texture(1536,768,c=>{
   c.scale(1.5,1.5);
   const w=1024,h=512;
   panel(c,5,5,w-10,h-10,49,silk(c,0,h,'#433263fb','#2d1e4af9','#211539fa'),
     silk(c,0,h,'#fff4cf','#e5aa64','#ffedb8'),6);
   panel(c,15,15,w-30,h-30,39,'transparent','#f3caff50',2);
   c.textAlign='center';c.textBaseline='middle';
   let top=0;
   for(const [weight,...cells] of rows){
     const cw=w/cells.length,ch=weight*h,y=top*h;
     for(const [i,[text,press,mode='',size=38]] of cells.entries()){
       const x=i*cw,gold=mode==='gold',heading=mode==='heading';
       const cy=y+ch/2+(top===0?7:top+weight>.999?-7:0);
       if(press){
         hits.push({x:i/cells.length,y:top,width:1/cells.length,height:weight,press});
         const l=x+(i?6:23),span=cw-(i?6:23)-(i===cells.length-1?23:6);
         const depth=ch-(top===0||top+weight>.999?32:15),start=cy-depth/2;
         const wash=gold?silk(c,start,depth,'#fff7c8','#ffe29a','#ffc879'):silk(c,start,depth,'#59437b','#44305f');
         panel(c,l,start+4,span,depth,depth/2,gold?'#bf7651':'#160f2a');
         panel(c,l,start,span,depth,depth/2,wash,gold?'#fff4cb':'#bca6d3aa',gold?4:2.5);
         if(gold&&cells.length===1){
           for(const u of [l+68,l+span-68]){
             c.save();c.translate(u,cy);c.rotate(Math.PI*.25);
             panel(c,-10,-10,20,20,4,'#ae6240');c.restore();
           }
         }
       }
       c.font=(heading?size+'px Vale, Georgia, serif':'600 '+size+'px Garden, sans-serif');
       c.fillStyle=gold?'#50253c':heading?'#ffebae':'#fffcfc';
       let lines=text.split('\n');
       if(!press&&lines.length===1&&c.measureText(text).width>cw-60&&ch>size*2.2){
         let width=Infinity;
         for(const m of text.matchAll(/ /g)){
           const halves=[text.slice(0,m.index),text.slice(m.index+1)];
           const longest=Math.max(...halves.map(l=>c.measureText(l).width));
           if(longest<width){width=longest;lines=halves}
         }
       }
       if(heading&&cells.length===1&&lines.length===1&&c.measureText(text).width<760){
         for(const u of [68,w-68])blossom(c,u,cy,25);
         c.fillStyle='#ffebae';
       }
       for(const [j,line] of lines.entries()){
         c.fillText(line,x+cw/2,cy+(j-(lines.length-1)/2)*size*1.12,cw-(gold&&cells.length===1?205:54));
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
