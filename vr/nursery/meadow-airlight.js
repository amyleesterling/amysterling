// One air column for the river, forest and exposed island ground. Fog
// applied in display space gave hill silhouettes a cream paper cut edge
// right through the blue tree line. Blend in linear light, before output.
export const airlight=`
 vec3 throughAir(vec3 pigment,float rangeM,float againstSun,float y){
   float broad=clamp(againstSun,0.,1.);
   float valley=1.-smoothstep(13.,172.,y);
   float longRange=smoothstep(125.,780.,rangeM);
   vec3 nearHaze=mix(vec3(.24,.323,.381),vec3(.91,.72,.473),broad);
   vec3 distant=mix(vec3(.189,.268,.344),vec3(.843,.62,.449),broad);
   vec3 air=mix(nearHaze,distant,longRange);
   float low=1.-smoothstep(1.,39.,y);
   float dust=rangeM*(.00064+.00041*valley+.00168*broad+.00127*low*smoothstep(31.,157.,rangeM));
   float t=rangeM*.00104;
   float amount=1.-exp(-dust-t*t);
   return mix(pigment,air,amount);
 }
 float facingDawn(vec3 ray){
   float a=max(0.,dot(normalize(ray),normalize(vec3(-.53,.32,-1.))));
   a*=a;a*=a;return a*a;
 }`;

// Islands of light through the canopy. All plant batches sample the
// same projection as the soil. Project down the sun vector so a stem
// rising into the light can catch it, even when its roots are in shade.
export const openings=`
 float canopy(vec3 p){
   vec2 q=p.xz+vec2(1.128,2.128)*p.y;
   q+=vec2(1.7*sin(.58*q.y+.23*q.x),1.1*sin(.22*q.y-.34*q.x));
   float a=sin(dot(q,vec2(.327,-.19))+.86*sin(.731*q.y+.47*q.x));
   float b=cos(dot(q,vec2(.883,.436))-.71*cos(.679*q.x-q.y));
   float c=sin(2.56*q.x+1.79*q.y)*cos(2.3*q.y-2.67*q.x);
   float glow=smoothstep(-.55,.78,.83*a+.54*b+.42*c);
   float border=1.-smoothstep(5.,23.,abs(q.y+2.81));
   return mix(1.,.19+1.04*glow,border);
 }`;
