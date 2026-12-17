// Draw a shaded relief chart from the same floor the visitor can walk.
// The paper, icons and route are static. Position and focus are live DOM.
import {markChart} from './footsteps.js?v=starlit58';
const {sin,cos,PI,round,min,max}=Math,TAU=2*PI;
function paint(region,xy,project){
 const sheet=document.createElement('canvas');
 sheet.width=sheet.height=1200;sheet.setAttribute('aria-hidden','true');
 const c=sheet.getContext('2d'),[deep,water,pearl]=region.colors;
 const [scale,x0,z0]=xy;
 let seed=3645;
 const pick=(a,b)=>a+(b-a)*(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
 const oval=(x,y,w,h,col,a=0)=>{
   c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=col;c.fill();
 };
 function wash(x,y,r,from,to){
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,from);g.addColorStop(1,to);return g;
 }
 c.scale(2,2);c.translate(2,2);
 c.beginPath();c.roundRect(2,2,592,592,58);c.strokeStyle='#ecbd6e';c.lineWidth=4;c.stroke();c.clip();
 c.fillStyle=wash(290,270,398,water,deep);c.fillRect(0,0,600,600);
 c.lineCap='round';c.lineJoin='round';
 for(let k=0;k<1600;k++){
   const x=pick(0,600),y=pick(0,600);
   oval(x,y,pick(.32,9.2),pick(.35,1.7),k%3?'#fcf8ff2f':'#08143715',.28*sin(y*.07));
 }
 const grid=246,d=600/grid;
 const sample=Array.from({length:grid+1},(_,j)=>Array.from({length:grid+1},(_,i)=>{
   const x=x0+scale*i/grid,z=z0+scale*j/grid;
   const y=region.floor(x,z);
   return [y,y!==null&&(!region.clear||region.clear(x,z,.08))];
 }));
 for(let j=1;j<=grid;j++)for(let i=1;i<=grid;i++){
   const [y,free]=sample[j][i];
   if(y===null)continue;
   const x=(i-.5)*d,z=(j-.5)*d;
   const left=sample[j][i-1][0],up=sample[j-1][i][0];
   const slope=left===null||up===null?.75:(2*y-left-up)/scale*grid;
   const shade=min(.86,max(-.57,.47*slope+.044*y+pick(-.07,.07)));
   c.fillStyle=free?pearl:deep;
   c.globalAlpha=free?.64:.83;c.fillRect(x,z,d+.83,d+.83);
   c.fillStyle=shade>0?'#fffde2':deep;c.globalAlpha=Math.abs(shade);c.fillRect(x,z,d+.75,d+.75);
   if(!free||left===null||up===null){
     c.globalAlpha=.48;oval(x,z,1.86,1.32,free?'#fffade':'#160e44',pick(0,PI));
   }
 }
 c.globalAlpha=1;
 // Wind-rose rhumb lines and a double margin in gold.
 for(let j=0;j<16;j++){
   c.beginPath();c.moveTo(530,67);c.lineTo(530+810*cos(j*PI/8),67+810*sin(j*PI/8));
   c.strokeStyle='#fffadb44';c.lineWidth=.93;c.stroke();
 }
 for(const route of region.routes||[region.route||[]]){
   for(const [w,col,dash] of [[5,deep+'45',[]],[2.8,'#fff7cd',[4,5]]]){
     c.beginPath();
     for(const [x,z] of route)c.lineTo(...project(x,z));
     c.setLineDash(dash);c.lineWidth=w;c.strokeStyle=col;c.stroke();c.setLineDash([]);
   }
 }
 for(const [x,z,r,color] of region.trees||[]){
   const [u,v]=project(x,z);
   oval(u+.86,v+2,r,r*.74,deep+'50');oval(u,v,r,r*.94,color);
   oval(u-r*.3,v-r*.42,r*.47,r*.34,'#fffddd85');
 }
 for(const {entry:[x,z],aim:[a,b]} of region.sites){
   const [u,v]=project(x,z),[du,dv]=project(a,b);
   oval(u,v,49,49,wash(u,v,47,deep+'95',deep+'00'));
   const angle=Math.atan2(dv-v,du-u);
   c.save();c.translate(u,v);c.rotate(angle);
   c.beginPath();c.moveTo(17,10);c.lineTo(35,0);c.lineTo(17,-10);c.fillStyle='#fff4c4';c.fill();c.strokeStyle=deep;c.lineWidth=1;c.stroke();c.restore();
 }
 c.beginPath();c.roundRect(11,11,576,576,50);c.strokeStyle='#ffefbcad';c.lineWidth=1.6;c.stroke();
 c.translate(530,67);
 oval(0,0,26,26,deep+'b6');
 c.lineWidth=1;c.strokeStyle='#ffeec7';c.stroke();
 for(let i=0;i<8;i++){
   c.beginPath();c.moveTo(0,i%2?-15:-32);c.lineTo(-4,0);c.lineTo(0,6);c.closePath();c.fillStyle='#ffe7a8';c.fill();
   c.beginPath();c.moveTo(0,i%2?-15:-32);c.lineTo(4,0);c.lineTo(0,6);c.closePath();c.fillStyle='#da9848';c.fill();
   c.rotate(PI/4);
 }
 oval(0,0,5.2,5.2,'#f992af');
 c.font='bold 16px Georgia';c.textAlign='center';c.fillStyle='#fff4c3';c.fillText('N',0,-36);
 return sheet;
}

export function regionSheet(region){
 const [x1,z1,x2,z2]=region.bounds,span=max(x2-x1,z2-z1)*1.03;
 const x0=(x1+x2-span)*.5,z0=(z1+z2-span)*.5;
 const project=(x,z)=>[600*(x-x0)/span,600*(z-z0)/span];
 return {x0,z0,span,project,canvas:paint(region,[span,x0,z0],project)};
}
export function chart(region,plan,links,visit){
 const bounds=regionSheet(region),{span,project}=bounds;
 const position=(node,x,z)=>{
   const [u,v]=project(x,z);node.style.left=u/6+'%';node.style.top=v/6+'%';
 };
 const pin=document.createElement('i'),targets=[];
 pin.title='You are here';pin.setAttribute('aria-hidden','true');
 plan.replaceChildren(bounds.canvas);links.replaceChildren();
 const stamp=markChart(plan,links,bounds);
 for(const site of region.mapSites||region.sites){
   const i=region.sites.indexOf(site);
   for(const node of site.passage?[links]:[plan,links]){
     const b=document.createElement('button'),label=document.createElement('span');
     b.dataset.landmark=site.id;b.title=site.title;b.setAttribute('aria-label',site.title);
     const game=region.activities?.[site.id];
     if(game){
       b.dataset.play=game.title;
       b.title=site.title+' · '+game.title;
       b.setAttribute('aria-label',b.title);
     }
     if(site.passage)b.dataset.passage=site.id;
     label.textContent=site.passage?(region.castle?'↩':'♛'):i+1;b.append(label);
     if(node===plan)position(b,...(site.marker||site.entry));else b.append(site.title);
     b.onclick=()=>visit(site);node.append(b);if(!site.passage)targets.push([b,site]);
   }
 }
 plan.append(pin);
 return ({x,z},book,key)=>{
   stamp(book,key,region.sites);
   pin.hidden=false;position(pin,x,z);
   for(const [b,site] of targets){
     if(Math.hypot(site.entry[0]-x,site.entry[1]-z)<5.3){
       pin.hidden=true;b.setAttribute('aria-current','location');
     }else b.removeAttribute('aria-current');
   }
 };
}
