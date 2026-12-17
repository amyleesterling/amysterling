// One air column for the river, forest and exposed island ground. Fog
// applied in display space gave hill silhouettes a cream paper cut edge
// right through the blue tree line. Blend in linear light, before output.
export const airlight=`
 vec3 throughAir(vec3 pigment,float rangeM,float againstSun,float y){
   float broad=clamp(againstSun,0.,1.);
   float valley=1.-smoothstep(13.,172.,y);
   float longRange=smoothstep(125.,780.,rangeM);
   vec3 nearHaze=mix(vec3(.23,.331,.389),vec3(.835,.661,.426),broad);
   vec3 distant=mix(vec3(.189,.268,.344),vec3(.843,.62,.449),broad);
   vec3 air=mix(nearHaze,distant,longRange);
   float dust=rangeM*(.00078+.00038*valley+.00148*broad);
   float t=rangeM*.00104;
   float amount=1.-exp(-dust-t*t);
   return mix(pigment,air,amount);
 }
 float facingDawn(vec3 ray){
   float a=max(0.,dot(normalize(ray),normalize(vec3(-.53,.32,-1.))));
   a*=a;a*=a;return a*a;
 }`;
