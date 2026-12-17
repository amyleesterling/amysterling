import {markChart} from './footsteps.js?v=starlit58';
import {sites,promenade,lakes,paths,gardenWalks,plantings,hedgerows,gardenRandom,estate} from './estate-plan.js?v=vista25';

// A painter's view of the terrain, north up. One map unit is one metre.
// Buttons are real DOM controls so the drawing has a keyboard equivalent.
const span=366,top=-383,x0=-183,turn=2*Math.PI;
const left=x=>(x-x0)/span*100+'%',upper=z=>(z-top)/span*100+'%';

function paint(){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1464;sheet.setAttribute('aria-hidden','true');
  const c=sheet.getContext('2d'),r=gardenRandom(8130);
  c.scale(4,4);c.translate(-x0,-top);
  const oval=(x,y,w,h,col,theta=0)=>{
    c.beginPath();c.ellipse(x,y,w,h,theta,0,turn);c.fillStyle=col;c.fill();
  };
  const wash=(x,y,rad,light,shade)=>{
    const g=c.createRadialGradient(x,y,2,x,y,rad);
    g.addColorStop(0,light);g.addColorStop(1,shade);return g;
  };
  // Gold horizon, mist and a lip of rock below the tree line.
  for(let i=0;i<84;i++){
    const a=i*2.4,d=r(141,169),x=d*Math.sin(a),z=-200+d*Math.cos(a);
    oval(x,z,15,11,wash(x,z,14,'#efd9ffff','#b38ce100'));
  }
  for(const [offset,col] of [[5,'#5c4670'],[3,'#ac877c'],[1,'#ffde95'],[0,'#fefac8']]){
    oval(0,-200+offset,estate.rx+1,estate.rz+1,col);
  }
  oval(0,-200,estate.rx,estate.rz,wash(-44,-244,221,'#c9e5a1','#48978d'));
  c.save();c.clip();
  for(let i=0;i<3300;i++){
    const x=r(-163,163),z=r(-356,-39);
    oval(x,z,r(.53,2.57),r(.48,1.54),i%4?'#43684018':'#fffccb4a',r(-.4,.4));
  }
  c.lineCap='round';c.lineJoin='round';
  for(const [ink,w] of [['#69905f',6.56],['#d8b879',5.62],['#fff6d1',4.25]]){
    c.strokeStyle=ink;c.lineWidth=w;
    for(const path of [...paths,...gardenWalks]){
      c.beginPath();c.moveTo(...path[0]);for(const p of path)c.lineTo(...p);c.stroke();
    }
  }
  for(const [i,[x,z,w,h]] of lakes.entries()){
    oval(x,z,w+1.3,h+1.3,'#f9e6bc');oval(x,z,w,h,wash(x-6,z+6,w,'#74e9d8',i?'#3c51a5':'#2987b1'));
    for(let j=0;j<21;j++){
      const a=r(0,turn),d=r(.3,.92);
      oval(x+Math.sin(a)*d*w,z+Math.cos(a)*d*h,2,.63,'#effdfb9e');
    }
    c.fillStyle='#eab47a';c.fillRect(x-1.9,i?z+2:z-h,3.8,i?h:2*h);
  }
  for(const [x,z,w,h] of hedgerows){
    c.fillStyle='#20695d';c.fillRect(x-w/2-.8,z-h/2-.8,w+1.6,h+1.6);
    c.fillStyle='#518d53';c.fillRect(x-w/2,z-h/2,w,h);
  }
  for(const [x,,z,h,,type,tint] of [...plantings].sort((a,b)=>a[2]-b[2])){
    oval(x+.8,z+1,h*.48,h*.26,'#13462959');
    if(type==='cherry'){
      const col=['#cb5283','#be678a','#cb5965'][tint];
      for(let i=0;i<4;i++){
        const u=x+Math.sin(i*2.4)*h*.26,v=z+Math.cos(i*2.4)*h*.22-h*.29;
        oval(u,v,h*.36,h*.29,wash(u-.37,v-.89,h*.38,'#fff1e8',col));
      }
    }else oval(x,z-h*.42,h*.26,h*.67,wash(x-.42,z-h*.78,h*.64,'#7eca6c','#15655b'));
  }
  c.restore();
  // Offset the two neighbours far enough for small touch screens.
  for(const site of sites)if(site.pin){
    c.beginPath();c.moveTo(site.x,site.z);c.lineTo(...site.pin);
    c.lineWidth=3;c.strokeStyle='#ffefd3';c.stroke();
    c.lineWidth=1.5;c.strokeStyle='#573955';c.stroke();
    oval(site.x,site.z,3,3,'#643762');
    oval(site.x,site.z,2,2,'#ffedb7');
  }
  const x=139,z=-336;
  c.translate(x,z);
  for(let i=0;i<8;i++){
    c.beginPath();c.moveTo(0,i%2?-9:-17);c.lineTo(-3,0);c.lineTo(0,3);c.fillStyle='#ffe8ad';c.fill();
    c.lineTo(3,0);c.lineTo(0,i%2?-9:-17);c.fillStyle='#d29a62';c.fill();c.rotate(Math.PI/4);
  }
  oval(0,0,3,3,'#f7a7c2');
  c.font='bold 11px Georgia';c.textAlign='center';c.fillStyle='#ffe8ad';c.fillText('N',0,-20);
  return sheet;
}
export const gardenSheet=()=>({x0,z0:top,span,canvas:paint()});
export function gardenMap(plan,links,visit){
  let pin,walk,overlay,stamp;
  function showWalk(location){
    if(!location?.leg){if(overlay)overlay.hidden=true;return}
    if(!overlay){
      overlay=document.createElement('canvas');
      overlay.width=overlay.height=1098;
      overlay.setAttribute('aria-hidden','true');
      plan.firstChild.after(overlay);
    }
    overlay.hidden=false;
    const c=overlay.getContext('2d'),{leg}=location;
    c.setTransform(3,0,0,3,-x0*3,-top*3);
    c.clearRect(x0,top,span,span);
    c.lineCap='round';c.lineJoin='round';
    c.beginPath();
    c.moveTo(sites[leg.from].x,sites[leg.from].z);
    for(const p of leg.path)c.lineTo(p.x,p.z);
    const goal=sites[leg.site];
    c.lineTo(goal.x,goal.z);
    if(goal.pin)c.lineTo(...goal.pin);
    c.setLineDash([]);c.strokeStyle='#572054';c.lineWidth=6;c.stroke();
    c.strokeStyle='#fff1a9';c.lineWidth=3.6;c.setLineDash([3.5,6.5]);c.stroke();
  }
  function init(){
    const bounds=gardenSheet();
    plan.append(bounds.canvas);
    stamp=markChart(plan,links,bounds);
    for(const [order,i] of promenade.entries()){
      const site=sites[i];
      for(const el of [plan,links]){
        const b=document.createElement('button'),n=document.createElement('span');
        n.textContent=String(order+1);b.append(n);b.dataset.site=site.id;
        b.setAttribute('aria-label',site.title);b.title=site.title;
        if(el===plan){
          const [x,z]=site.pin||[site.x,site.z];
          b.style.left=left(x);b.style.top=upper(z);
        }else b.append(site.title);
        b.onclick=()=>visit(i);
        el.append(b);
      }
    }
    const tour=document.createElement('button');
    tour.id='garden-loop';tour.type='button';
    const icon=document.getElementById('garden-flight').querySelector('svg').cloneNode(true);
    icon.setAttribute('aria-hidden','true');
    tour.append(icon,'Butterfly tour');
    tour.title='Fly above all eleven stops';
    tour.onclick=()=>visit(-2);
    walk=document.createElement('button');
    walk.id='garden-stroll';walk.type='button';
    walk.onclick=()=>visit({walk:'start'});
    links.append(tour,walk);
    pin=document.createElement('i');pin.title='You are here';pin.setAttribute('aria-hidden','true');plan.append(pin);
  }
  return (location,book,key,onWalk=false)=>{
    if(!pin)init();
    stamp(book,key,sites);
    walk.textContent=onWalk?'Resume walk':'Walk with Maribel';
    walk.title=onWalk?'Return to your walk':'Help Maribel find the chicks’ lullaby on a walk around the garden';
    for(const [i,site] of sites.entries())for(const el of [plan,links]){
      const b=el.querySelector('[data-site="'+site.id+'"]');
      if(location?.where===i)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');
    }
    pin.hidden=!location||location.where>=0;
    showWalk(location);
    if(!pin.hidden){
      // Near a stop leave its number visible and put the cyan ring
      // around it. Elsewhere place the dot at the visitor's actual eye.
      const {x,z}=location;
      const nearby=sites.map(s=>s.pin||[s.x,s.z]).find(([a,b])=>Math.hypot(x-a,z-b)<18);
      pin.classList.toggle('ring',!!nearby);
      pin.style.left=left(nearby?nearby[0]:x);pin.style.top=upper(nearby?nearby[1]:z);
    }
  };
}
