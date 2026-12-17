import {href,flag} from './links.js?v=meadow1';
import {locality} from './habitats.js?v=tidal1';
import {record} from './records.js?v=crest1';
import {badgeNo} from './route.js?v=tidal1';

export function fieldGuide(link,current){
 const card=document.querySelector('#field-card');
 const text=(sel,t)=>card.querySelector(sel).textContent=t;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let shown=-1;
 function write({id,spec,approaching,page,section}){
   const data=page??record(id,spec);
   const {title,place,date,period,diet,movement,fossil,age}=data;
   const n=page?'':badgeNo(id);
   text('small',section?section+'   ·   '+place:approaching?'Approaching stop '+n:'Stop '+n+'   ·   '+place);
   if(shown===id)return;
   shown=id;
   const listen=card.querySelector('#sayName');if(listen)listen.hidden=!!data.plant;
   text('h2',title);text('strong',period);text('time',date);
   text('figcaption',data.caption??(data.length?(id===15?'Wingspan ≈ ':page?data.measure+' ≈ ':'≈ ')+data.length:'Length uncertain'));
   card.querySelector('figure').setAttribute('aria-label',data.caption??(data.length?'Estimated '+data.measure.toLowerCase()+' '+data.length:'Body length uncertain'));
   const site=page?null:locality(id);
   text('.find',data.site??(site.place+' · '+site.formation));
   text('dt:first-child',data.plant?'Look for':'Diet');
   text('dt:nth-of-type(2)',data.plant?'Growth':'Movement');
   text('.diet',diet);text('.movement',movement);text('.fossil',fossil);
   const source=card.querySelector('a');
   source.href=page?data.link:'guide.html'+href(id);
   source.textContent=page?'Read the research':'Full illustrated guide';
   source.target=page?'_blank':'_self';
   source.rel='noopener';
   const tile=id===18?15:id,scan=card.querySelector('.scan');
   const url=data.scan??(id===15?'assets/brand/quetzal-scan.webp':'');
   scan.style.backgroundImage=url?'url('+url+')':'';
   scan.style.backgroundSize=url?'contain':'';
   scan.style.backgroundPosition=url?'center':(tile%3)*50+'% '+Math.floor(tile/3)*20+'%';
   card.style.setProperty('--fossil-age',((201-age)/135)*100+'%');
   card.scrollTop=0;
   // Redraw in place without hiding the panel or stealing focus from Next.
   if(card.open&&!reduced.matches){
     card.querySelector('.scan').animate([{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0)'}],
       {duration:520,easing:'ease-out'});
     for(const part of card.querySelectorAll('h2,figcaption,strong,time,dl')){
       part.animate([{opacity:.22,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
     }
   }
 }
 function open(){
   write(current());
   flag('guide',true);
   card.show();card.scrollTop=0;
   link.setAttribute('aria-expanded','true');
   card.querySelector('button').focus({preventScroll:true});
 }
 link.setAttribute('aria-controls',card.id);
 link.setAttribute('aria-haspopup','dialog');
 link.setAttribute('aria-expanded','false');
 link.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   if(card.open)card.close();else open();
 });
 card.addEventListener('close',()=>{
   if(!card.open)flag('guide',false);
   link.setAttribute('aria-expanded','false');
   if(document.activeElement===document.body)link.focus({preventScroll:true});
 });
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&card.open&&!document.querySelector('dialog:modal')){
     e.preventDefault();e.stopPropagation();card.close();
   }
 });
 return {open,dismiss:()=>card.close(),refresh(){if(card.open)write(current())}};
}

// The headset has no HTML overlay. Draw the same record on a stationary
// panel and keep the choices large enough to aim at with a controller.
const pterosaur=new Image();
pterosaur.src='assets/brand/quetzal-scan.webp';
export function drawRecord(ctx,data,atlas){
 const {id,title,place,date,period,diet,movement,fossil}=data;
 const bg=ctx.createLinearGradient(0,0,1000,1000);
 bg.addColorStop(0,'#104549f8');bg.addColorStop(1,'#021a20fa');
 ctx.clearRect(0,0,1100,1060);
 ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(3,3,1094,1054,54);ctx.fill();
 ctx.strokeStyle='#8cf2e4';ctx.lineWidth=4;ctx.stroke();
 ctx.textAlign='left';ctx.fillStyle='#9beee1';ctx.font='bold 32px sans-serif';
 ctx.fillText('FIELD GUIDE    /    '+place.toUpperCase(),56,74);
 ctx.font='70px Georgia, serif';ctx.fillStyle='#fffce9';ctx.fillText(title,56,166,980);
 const tile=id===18?15:id;
 if(data.image){
   if(data.image.naturalWidth)ctx.drawImage(data.image,555,182,492,203);
 }else if(id===15){
   if(pterosaur.naturalWidth)ctx.drawImage(pterosaur,555,182,492,203);
 }else if(atlas.naturalWidth)ctx.drawImage(atlas,(tile%3)*504,Math.floor(tile/3)*208,504,208,555,182,492,203);
 ctx.font='bold 42px sans-serif';ctx.fillStyle='#ffdf9d';ctx.fillText(period,56,268);
 ctx.font='36px sans-serif';ctx.fillStyle='#fffef2';ctx.fillText(date,56,325,490);
 ctx.font='bold 34px sans-serif';ctx.fillStyle='#93eadd';
 ctx.fillText(data.caption??(data.length?data.measure+' ≈ '+data.length:'Length uncertain'),56,380,490);
 let y=438;
 for(const [label,content] of [[data.plant?'Look for':'Diet',diet],[data.plant?'Growth':'Movement',movement],['Fossil clue',fossil]]){
   ctx.font='bold 36px sans-serif';ctx.fillStyle='#93eadd';ctx.fillText(label,56,y);
   ctx.font='37px sans-serif';ctx.fillStyle='#ffffff';
   let row='';
   for(const word of content.split(' ')){
     if(ctx.measureText(row+word).width>760){ctx.fillText(row,283,y);y+=46;row=''}
     row+=word+' ';
   }
   ctx.fillText(row,283,y);y+=76;
 }
 ctx.fillStyle='#ffdfa2';ctx.textAlign='center';ctx.font='bold 36px sans-serif';
 if(!data.plant){
   ctx.fillStyle='#83ede3';ctx.beginPath();ctx.roundRect(40,927,429,106,24);ctx.fill();
   ctx.fillStyle='#08252b';ctx.fillText('Hear the name',254,993);
 }
 ctx.fillStyle='#ffdfa2';ctx.fillText('Close guide',data.plant?550:781,993);
}
