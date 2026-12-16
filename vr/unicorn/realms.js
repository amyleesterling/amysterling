// Import only the region the visitor has chosen. Each provides the same
// terrain sampler for walking, headset landings, the map and visiting friends.
export async function prepareRegion(place,loader,textures){
 switch(place){
  case 'meadow':return (await import('./cloudberry.js?v=peacock15')).prepareMeadow(loader,textures);
  case 'court':return (await import('./court.js?v=cloud13c')).court;
  case 'frost':return (await import('./frost.js?v=cloud13c')).frost;
  case 'grove':return (await import('./wildrose.js?v=canter14')).prepareFalls(loader,textures);
  case 'hollow':return (await import('./hollow.js?v=tide13b')).hollow;
  case 'sky':return (await import('./skyways.js?v=canter14')).skyways;
  case 'grotto':return (await import('./constellations.js?v=tide13b')).constellations;
  case 'lagoon':return (await import('./lagoon.js?v=canter14')).lagoon;
  case 'shore':{
    const [scene,cliff,grass,normal,bark,botanical]=await Promise.all([
      import('./coast.js?v=peacock15'),loader.loadAsync('../nursery/assets/coastal_cliff_02.glb'),
      textures.loadAsync('assets/turf.webp'),textures.loadAsync('../egypt/sand_01_nor_gl.jpg'),
      textures.loadAsync('../egypt/estate/palm-n.webp'),textures.loadAsync('../egypt/botanical.webp')]);
    return (world,ctx)=>scene.coast(world,{...ctx,sand:ctx.grass,grass,cliff,bark,botanical,normal});
  }
  default:return null;
 }
}
export function safeFloor(region,x,z){
 const y=region.floor(x,z);
 return y!==null&&(!region.clear||region.clear(x,z))?y:null;
}
