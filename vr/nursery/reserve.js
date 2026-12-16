import {route} from './route.js?v=atlas1';

// The property is a wayfinding illustration, not a scale drawing. Points
// follow the road in visitor order and avoid placing a land stop in a bay.
export const stations=[
 [12,14],[24,25],[36.5,14.7],[52,21.6],[66,12.5],[80,18.4],
 [93,31.5],[78.7,47.7],[59.6,33.4],[44.6,42.6],[31.3,53.2],[17.3,41],
 [7.5,63.6],[18,88],[30.5,72.7],[42,60.6],[61.1,77],[73.6,64.1]
];
const roads=[
 'C185 65 178 162 240 125','S302 59 365 73.5','S443 133 520 108',
 'S579 42 660 62.5','S728 42 800 92','C842 128 968 108 930 157.5',
 'S874 213 787 238.5','C700 269 642 261 627 237 S668 172 596 167',
 'S550 139 508 154 S487 193 446 213','C398 229 388 295 313 266',
 'S235 186 173 205','C91 226 35 244 75 318','S58 453 180 440',
 'S239 334 305 363.5','C373 398 351 298 420 303',
 'C437 305 457 304 472 318 L552 356 Q576 367 611 385',
 'C700 413 641 331 736 320.5'
];
export const detours={
 garden:[8.1,32,'Garden','M240 125 Q207 169 81 160'],
 submarine:[46,87.2,'Submarine','M420 303 C413 369 457 379 460 436'],
 finale:[88.4,81,'Finale','M736 320.5 C774 373 818 345 884 405']
};
const road='M120 70 '+roads.join(' ');
export function plan(extra){
 // Each path begins at the end of the previous segment. Keep the
 // continuous SVG so smooth Bézier handles meet without kinks.
 const d=road;
 const trips=Object.keys(extra?.items??{});
 return `<svg class="safari-line" viewBox="0 0 1000 500" aria-hidden="true">
   <path stroke="#3a261a" stroke-width="10" d="${d}"/>
   <path stroke="#ffdfa1" stroke-width="6.3" d="${d}"/>
   <path stroke="#53361f" stroke-width="1.65" stroke-dasharray="4 7" d="${d}"/>
   <path stroke="#392318" stroke-width="15" d="M472 318 L552 356"/>
   <path stroke="#ebbf73" stroke-width="12" stroke-dasharray="3 4" stroke-linecap="butt" d="M472 318 L552 356"/>
   ${trips.map(k=>'<path stroke="#402814" stroke-width="5.5" d="'+detours[k][3]+'"/><path stroke="#fff3c7" stroke-width="3" d="'+detours[k][3]+'"/>').join('')}
  </svg>`;
}
export function parkPins(container,extra,rows,choice,selected,visit,detour){
 container.innerHTML=plan(extra);
 for(const [n,id] of route.entries()){
   const [x,y]=stations[n];
   const button=document.createElement('button');
   const label=(n+1)+' · '+rows[id].title;
   button.className='station';
   button.dataset.id=id;
   button.style.left=x+'%';button.style.top=y+'%';
   button.title=label;
   button.textContent=n+1;
   button.disabled=!choice.includes(id);
   button.setAttribute('aria-pressed',String(selected===id));
   button.setAttribute('aria-label','Stop '+label);
   button.onclick=()=>visit(id);
   container.append(button);
 }
 for(const [key,name] of Object.entries(extra?.items??{})){
   const [x,y,label]=detours[key];
   const button=document.createElement('button');
   button.className='detour';
   button.style.left=x+'%';button.style.top=y+'%';
   button.textContent=label;
   button.setAttribute('aria-label',name);
   button.onclick=()=>detour(key);
   container.append(button);
 }
}


// The same station centers drive the headset drawing and both controllers.
// Normalize to park coordinates before hit testing. The forgiving radius
// is wider than the printed markers and never crosses a closer marker.
export function mapPick(x,y){
 let nearest=Infinity,result;
 for(const [j,[a,b]] of stations.entries()){
   const d=Math.hypot(x-a*10,y-b*5);
   if(d<nearest&&d<46){nearest=d;result=j}
 }
 return result;
}
export function drawPark(ctx,art,selected,here){
 ctx.save();ctx.scale(ctx.canvas.width/1000,ctx.canvas.height/500);
 ctx.fillStyle='#073b36';ctx.fillRect(0,0,1000,500);
 if(art.naturalWidth)ctx.drawImage(art,0,0,1000,500);
 ctx.lineJoin=ctx.lineCap='round';
 const track=new Path2D(road);
 for(const [w,c] of [[14,'#433322'],[8,'#ffe8b0']]){
   ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke(track);
 }
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='bold 30px sans-serif';
 for(const [j,[x,y]] of stations.entries()){
   const lit=selected===j;
   ctx.beginPath();ctx.arc(x*10,y*5,lit?33:26,0,2*Math.PI);
   ctx.fillStyle=lit?'#ffda80':'#09322d';ctx.fill();
   ctx.strokeStyle=lit?'#10261a':'#fff5c8';ctx.lineWidth=3;ctx.stroke();
   if(j===here){
     ctx.beginPath();ctx.arc(x*10,y*5,40,0,2*Math.PI);
     ctx.lineWidth=7;ctx.strokeStyle='#0a3027';ctx.stroke();
     ctx.lineWidth=4;ctx.strokeStyle='#87ffe8';ctx.stroke();
   }
   ctx.fillStyle=lit?'#11271e':'#fffce3';ctx.fillText(j+1,x*10,y*5+2);
 }
 ctx.restore();
}
