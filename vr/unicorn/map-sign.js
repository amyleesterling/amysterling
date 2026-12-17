// Same paper, footprints and destinations as the flat map. Keep the text
// list on the sign too: a near-vertical controller can miss a small pin.
import {sign} from './sign.js?v=queen60';
import {inkTrail} from './footsteps.js?v=starlit58';
import {gardenSheet} from './estate-map.js?v=starlit58';
import {regionSheet} from './chart.js?v=starlit58';
import {sites,promenade} from './estate-plan.js';

export function mapSign(board,book,key,region,point,choose,back,close){
  const sheet=region?regionSheet(region):gardenSheet();
  const list=region?region.sites:promenade.map(i=>sites[i]);
  sign(board,[]);
  const ctx=board.material.map.image.getContext('2d');
  ctx.setTransform(1.5,0,0,1.5,0,0);
  ctx.save();
  const targets=[],pins=[];
  const text=(s,x,y,w,size,color='#fffded')=>{
    ctx.fillStyle=color;ctx.font='bold '+size+'px Garden, sans-serif';
    ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.fillText(s,x,y,w);
  };
  function button(s,x,y,w,h,action,ink='#572e79',size=24){
    ctx.beginPath();ctx.roundRect(x+3,y+3,w-6,h-6,18);
    ctx.fillStyle=ink;ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='#ffde99';ctx.stroke();
    text(s,x+w/2,y+h/2,w-23,size);
    targets.push({x,y,w,h,action});
  }
  const project=(x,z)=>[42+(x-sheet.x0)/sheet.span*428,42+(z-sheet.z0)/sheet.span*428];
  const disk=(x,y,r,color)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  };
  ctx.drawImage(sheet.canvas,42,42,428,428);
  ctx.save();ctx.translate(42,42);inkTrail(ctx,book,key,sheet,428);ctx.restore();
  const rows=Math.ceil(list.length/2),height=298/rows,count=book.count(key,list);
  text('My trail  ·  '+count+' of '+list.length+' visited',735,70,458,32,'#582757');
  const current=point?project(point.x,point.z):null;
  for(const [i,site] of list.entries()){
    const seen=book.visited(key,site);
    const [x,y]=project(...(site.marker||site.pin||(region?site.entry:[site.x,site.z])));
    const active=point&&(region?Math.hypot(point.x-site.entry[0],point.z-site.entry[1])<5.3:sites[point.where]===site);
    const ink=active?'#8e451a':seen?'#106372':'#582773';
    const action=()=>choose(region?site:promenade[i]);
    disk(x,y,16.5,active?'#ffdd6d':seen?'#80ffe6':'#ffc7e8');
    disk(x,y,14,ink);text(String(i+1),x,y+1,25,18);
    if(seen){
      disk(x-11,y+11,8.7,'#93ffdf');
      text('✓',x-11,y+12,15,14,'#114458');
    }
    pins.push({x,y,action});
    button((seen?'✓ ':'')+(i+1)+'  '+site.title,486+(i%2)*250,101+Math.floor(i/2)*height,
      250,height,action,ink,Math.min(26,.44*height));
  }
  if(current){
    disk(...current,7,'#462058');disk(...current,4.6,'#5afff6');
  }
  button('‹  Stops',486,409,250,64,back);
  button('Close',736,409,250,64,close);
  ctx.restore();
  board.material.map.needsUpdate=true;
  return uv=>{
    const x=uv.x*1024,y=(1-uv.y)*512;
    let hit=targets.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
    let radius=24;
    if(!hit)for(const pin of pins){
      const d=Math.hypot(pin.x-x,pin.y-y);
      if(d<radius){radius=d;hit=pin}
    }
    if(!hit)return false;
    hit.action();return true;
  };
}
