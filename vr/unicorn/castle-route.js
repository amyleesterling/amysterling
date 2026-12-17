// The panorama uses a curved longitude mapping. Hit the two actual
// silhouettes, including the towers, from all three views of the valley.
export const castleName='Waterfall Castle';
export const castleStops=['forecourt','castle','rosewalk','ballad','library','watermusic','summit','fallsview'];
export const inCastle=(key,id)=>key==='grove'&&castleStops.includes(id);
export const onLake=key=>key==='grove'||key==='hollow'||key==='court';

function silhouette(u,v){
  return u>.7&&u<.954&&v>.503&&(
     (u>.844&&u<.908&&v<.989)||
     (u>.79&&u<.943&&v<.855)||
     (u>.749&&v<.731)||
     (u>.7&&v<.644)
  )||u>.027&&u<.194&&v>.512&&v<.759-Math.abs(u-.116)*1.23;
}
export function pointsToCastle(key,ray,region){
  if(!onLake(key)||region?.castle)return false;
  const {direction:d,origin:o}=ray;
  if(d.y<.116||d.y>.693)return false;
  let a=Math.atan2(d.x,-d.z);
  if(key==='grove')a-=a<0?-Math.PI:Math.PI;
  if(Math.abs(a)>1.587)return false;
  const u=.5+a*.288+(key==='grove'?.054:.082)*Math.sin(2*a);
  const v=.345+Math.asin(d.y)*(key==='court'?1.17:.92);
  if(!silhouette(u,v))return false;
  // A nearby hill takes priority over a picture in the sky.
  for(let i=.35;i<65;i+=.44){
    const y=region?.floor(o.x+d.x*i,o.z+d.z*i);
    if(y!=null&&y>=o.y+d.y*i-.053)return false;
  }
  return true;
}
// Map passages are not walking or ride stops in the previous land.
export function passages(region,key,home){
  const gateway=region.castle?
    {id:'valley',title:home.title,passage:home}:
    {id:'castle',title:castleName,passage:{key:'grove',spot:'castle'}};
  if(!region.castle&&!onLake(key))return;
  region.mapSites=region.castle?[...region.sites,gateway]:[gateway,...region.sites];
}
