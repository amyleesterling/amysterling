// Import only the region the visitor has chosen. Each provides the same
// terrain sampler for walking, headset landings, the map and visiting friends.
export async function prepareRegion(place,loader,textures){
 switch(place){
  case 'meadow':return (await import('./cloudberry.js?v=rooted57')).prepareMeadow(loader,textures);
  case 'court':return (await import('./court.js?v=rooted57')).prepareCourt(loader,textures);
  case 'frost':return (await import('./frost.js?v=rooted57')).prepareFrost(loader,textures);
  case 'grove':return (await import('./wildrose.js?v=rooted57')).prepareFalls(loader,textures);
  case 'hollow':return (await import('./hollow.js?v=rooted57')).prepareHollow(loader,textures);
  case 'sky':return (await import('./skyways.js?v=rooted57')).prepareSky(loader,textures);
  case 'grotto':return (await import('./constellations.js?v=starlit58')).prepareGrotto(loader,textures);
  case 'lagoon':{
    const [scene,scans]=await Promise.all([import('./lagoon.js?v=ripple52'),
      import('./coast-stone.js?v=ripple52').then(m=>m.coastMaterials(textures,['grit','grains','cavities','coral']))]);
    return (world,ctx)=>scene.lagoon(world,{...ctx,scans});
  }
  case 'shore':{
    const [scene,cliff,grass,scans,fauna]=await Promise.all([
      import('./coast.js?v=rooted57'),loader.loadAsync('../nursery/assets/coastal_cliff_02.glb'),
      textures.loadAsync('assets/turf.webp'),import('./coast-stone.js?v=ripple52').then(m=>m.coastMaterials(textures)),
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
