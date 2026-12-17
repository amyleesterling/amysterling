// Import only the region the visitor has chosen. Each provides the same
// terrain sampler for walking, headset landings, the map and visiting friends.
export async function prepareRegion(place,loader,textures){
 switch(place){
  case 'meadow':return (await import('./cloudberry.js?v=pomelo49')).prepareMeadow(loader,textures);
  case 'court':return (await import('./court.js?v=pomelo49')).prepareCourt(loader,textures);
  case 'frost':return (await import('./frost.js?v=cove50')).prepareFrost(loader,textures);
  case 'grove':return (await import('./wildrose.js?v=cove50')).prepareFalls(loader,textures);
  case 'hollow':return (await import('./hollow.js?v=pomelo49')).prepareHollow(loader,textures);
  case 'sky':{
    const [scene,bark]=await Promise.all([
      import('./skyways.js?v=forest45'),
      import('./sakura.js?v=petals36').then(m=>m.cherryBark(textures)).catch(()=>null)
    ]);
    return (world,ctx)=>scene.skyways(world,{...ctx,bark});
  }
  case 'grotto':return (await import('./constellations.js?v=forest45')).constellations;
  case 'lagoon':return (await import('./lagoon.js?v=forest45')).lagoon;
  case 'shore':{
    const [scene,cliff,grass,scans,fauna]=await Promise.all([
      import('./coast.js?v=cove50'),loader.loadAsync('../nursery/assets/coastal_cliff_02.glb'),
      textures.loadAsync('assets/turf.webp'),import('./coast-stone.js?v=cove50').then(m=>m.coastMaterials(textures)),
      import('./coast-crew.js?v=cove50').then(m=>m.newFriends(loader))]);
    return (world,ctx)=>scene.coast(world,{...ctx,sand:ctx.grass,grass,cliff,scans,botanical:scans.palms,bark:scans.scars,normal:scans.grains,fauna});
  }
  default:return null;
 }
}
export function safeFloor(region,x,z){
 const y=region.floor(x,z);
 return y!==null&&(!region.clear||region.clear(x,z))?y:null;
}
// Move out along a ray so a raised walk is hit before the ground behind
// it. The sky can cost two full sweeps per XR frame. Test nearby obstacles
// only for points close enough to the terrain for a landing.
export function landOnSurface(region,ray,point){
 if(!region)return null;
 for(let d=.4;d<34;d+=.12){
   ray.at(d,point);
   const y=region.floor(point.x,point.z);
   if(y===null||!(Math.abs(point.y-y)<.081))continue;
   if(region.clear&&!region.clear(point.x,point.z))continue;
   if(region.obstructed?.(ray.origin,point))return null;
   point.y=y;
   return point;
 }
 return null;
}
