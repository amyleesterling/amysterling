// A little atlas saved in this browser. Keep occupied patches of ground,
// with no time, identity, order of travel or line between teleport points.
const step=1.25,width=512,offset=256;
const id=(x,z)=>Math.round(x/step)+offset+width*(Math.round(z/step)+336);
const inside=(x,z)=>Math.abs(x)<310&&z> -410&&z<210;
const prefix='vale.steps.1.';

export function fieldBook(storage=()=>localStorage){
  const records=new Map();
  let pending=null;
  function reload(key,record){
    try{
      const data=JSON.parse(storage().getItem(prefix+key));
      if(Array.isArray(data?.stops))for(const name of data.stops){
        if(typeof name==='string'&&name.length<64)record.stops.add(name);
      }
      if(Array.isArray(data?.ground))for(const n of data.ground){
        if(Number.isInteger(n)&&n>=0&&n<width**2)record.ground.add(n);
      }
    }catch{/* Even an unsaved adventure gets a map. */}
    return record;
  }
  function sheet(key){
    let record=records.get(key);
    if(!record){
      record=reload(key,{stops:new Set(),ground:new Set(),changed:false});
      records.set(key,record);
    }
    return record;
  }
  function flush(){
    clearTimeout(pending);pending=null;
    for(const [key,record] of records)if(record.changed){
      // Merge visits made in another tab before writing this page.
      reload(key,record);
      const {stops,ground}=record;
      try{
        storage().setItem(prefix+key,JSON.stringify({stops:[...stops],ground:[...ground]}));
      }catch{/* Private browsing or no storage space. */}
      record.changed=false;
    }
  }
  function record(key,sites,position,site){
    if(!position||!key)return;
    const {x,z}=position;
    if(!inside(x,z))return;
    const page=sheet(key);
    const old=page.stops.size;
    if(site&&!site.passage)page.stops.add(site.id);
    else{
      // A visitor walking beside a landmark may not open its activity.
      for(const s of sites){
        if(s.passage)continue;
        const dx=s.entry[0]-x,dz=s.entry[1]-z;
        if(dx*dx+dz*dz<4.4**2)page.stops.add(s.id);
      }
    }
    const cell=id(x,z);
    if(old===page.stops.size&&page.ground.has(cell))return;
    page.ground.add(cell);
    page.changed=true;
    pending??=setTimeout(flush,1200);
  }
  function count(key,sites){
    const s=sheet(key).stops;
    return sites.reduce((total,site)=>total+Number(s.has(site.id)),0);
  }
  function points(key,visit){
    for(const n of sheet(key).ground){
      visit((n%width-offset)*step,(Math.floor(n/width)-336)*step);
    }
  }
  return {
    record,flush,points,count,
    visited:(key,site)=>sheet(key).stops.has(site.id),
    seen:key=>sheet(key).ground.size>0,
    update:key=>{if(key?.startsWith(prefix)){
      const area=key.slice(prefix.length),page=records.get(area);
      if(page)reload(area,page);
    }}
  };
}

// Stamp a luminous path onto a transparent sheet, under every interactive
// pin. Draw in a single fill per layer so doubling back keeps the same hue.
export function inkTrail(c,book,key,{x0,z0,span},size){
  const scale=size/span,points=[];
  book.points(key,(x,z)=>points.push([(x-x0)*scale,(z-z0)*scale]));
  c.save();
  c.beginPath();
  c.roundRect(7,7,size-14,size-14,size*.088);
  c.clip();
  const radius=Math.max(1.1*scale,.0049*size);
  for(const [r,color] of [[2.58,'#112e66a3'],[2.06,'#2fe6d2c2'],[1,'#feffd7']]){
    c.fillStyle=color;c.beginPath();
    for(const [x,y] of points){
      c.moveTo(x+r*radius,y);c.arc(x,y,r*radius,0,2*Math.PI);
    }
    c.fill();
  }
  c.restore();
}

export function markChart(plan,links,bounds){
  const layer=document.createElement('canvas');
  layer.width=layer.height=1200;
  layer.className='footsteps';
  layer.setAttribute('aria-hidden','true');
  plan.firstChild.after(layer);
  return (book,key,sites)=>{
    const c=layer.getContext('2d');
    c.clearRect(0,0,1200,1200);
    inkTrail(c,book,key,bounds,1200);
    const byId=new Map(sites.map(site=>[site.id,site]));
    for(const parent of [plan,links])for(const b of parent.querySelectorAll('button:not([data-passage])')){
      const site=byId.get(b.dataset.landmark||b.dataset.site);
      if(!site)continue;
      const visited=book.visited(key,site);
      b.toggleAttribute('data-visited',visited);
      const label=site.title+(b.dataset.play?' · '+b.dataset.play:'');
      b.title=label+(visited?' · Visited':'');
      b.setAttribute('aria-label',b.title);
    }
  };
}
