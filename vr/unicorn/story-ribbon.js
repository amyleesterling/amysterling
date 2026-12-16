// Keep the dialogue inside the visible area as captions, fonts, the
// keyboard and the viewport change. The bow stays available when folded.
export function storyRibbon(card,bow){
 let drag=null,rest=null,dx=0,dy=0;
 const cap=(a,b,x)=>Math.max(a,Math.min(b,x));
 function place(){
   if(!rest||card.hidden||!card.offsetWidth)return;
   const box=card.getBoundingClientRect(),grip=bow.getBoundingClientRect();
   const x=innerWidth*rest.x,y=innerHeight*rest.y;
   const left=cap(8+Math.max(0,box.left-grip.left),
     innerWidth-box.width-8-Math.max(0,grip.right-box.right),x-box.width/2);
   const top=cap(Math.max(12,box.top-grip.top+4),innerHeight-box.height-10,y-box.height/2);
   dx+=left-box.left;dy+=top-box.top;
   card.style.setProperty('--story-x',dx+'px');
   card.style.setProperty('--story-y',dy+'px');
 }
 function reset(){
   rest=null;dx=dy=0;
   card.style.removeProperty('--story-x');card.style.removeProperty('--story-y');
 }
 function fold(){
   const hide=card.classList.toggle('tucked');
   bow.setAttribute('aria-expanded',String(!hide));
   bow.title=hide?'Show controls or drag the bow':'Hide controls or drag the bow';
   bow.setAttribute('aria-label',bow.title);place();
 }
 function move(x,y){
   rest={x:x/innerWidth,y:y/innerHeight};place();
 }
 card.addEventListener('pointerdown',e=>{
   const button=e.target.closest('button');
   if(e.button!==0||drag||button&&button!==bow)return;
   const box=card.getBoundingClientRect();
   drag={bow:button===bow,id:e.pointerId,x:e.clientX,y:e.clientY,cx:box.left+box.width/2,cy:box.top+box.height/2};
   bow.setPointerCapture(e.pointerId);
 });
 bow.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(dx,dy)<5)return;
   drag.moved=true;move(drag.cx+dx,drag.cy+dy);
 });
 bow.addEventListener('pointerup',e=>{
   if(e.pointerId!==drag?.id)return;
   const tap=drag.bow&&!drag.moved;drag=null;
   if(tap)fold();
 });
 bow.addEventListener('lostpointercapture',()=>{drag=null});
 bow.addEventListener('click',e=>{if(!e.detail)fold()});
 bow.addEventListener('keydown',e=>{
   if(e.key==='Home'){e.preventDefault();e.stopPropagation();reset();return}
   if(!e.key.startsWith('Arrow'))return;
   e.preventDefault();e.stopPropagation();
   const box=card.getBoundingClientRect(),n=e.shiftKey?100:28;
   move(box.left+box.width/2+(e.key==='ArrowLeft'?-n:e.key==='ArrowRight'?n:0),
        box.top+box.height/2+(e.key==='ArrowUp'?-n:e.key==='ArrowDown'?n:0));
 });
 new ResizeObserver(place).observe(card);
 window.addEventListener('resize',place);
}
