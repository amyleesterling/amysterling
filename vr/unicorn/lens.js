// Hold the orbit above the land. A high ridge can conceal a whole
// unicorn even if neither end of the sightline is underground. Sample
// toward the lower chest as well as the camera's near plane.
export function clearOrbit(region,eye,aim){
  if(!region)return;
  const dx=eye.x-aim.x,dz=eye.z-aim.z;
  const base=region.floor(aim.x,aim.z)??0;
  const y=Math.min(aim.y,base+.46);
  // Use a fixed number of samples so a pinch does not change their phase.
  let level=eye.y;
  for(let i=1;i<=20;i++){
    const u=i*.05;
    const h=region.floor(aim.x+dx*u,aim.z+dz*u);
    if(h===null)continue;
    const floor=y+(h+.15-y)/u+.53*u;
    level=Math.max(floor,level);
  }
  eye.y=level;
}
