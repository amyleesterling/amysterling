// The sand is modelled in metres. Coursing and grooves share a wet
// limestone colour ramp. The fine mineral grain comes from the shore.
import * as T from 'three';
import {Jeweller,gilt,foil,frost,lustre,jewel} from './goldsmith.js?v=harp59';
import {Bed,V,C,group,s,PI,TAU,sin,cos,max,abs,gold,butter,cream,coral,cherry,lagoon,aqua,mahogany} from './coast-jewels.js?v=tide55';

const sun=C(0xffe5ab),honey=C(0xeeae68),shade=C(0xa85b34),dark=C(0x472035);
const sandY=.416;
function grains({sand,normal},height){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:sand,normalMap:normal,
   roughness:.81,normalScale:new T.Vector2(.441,.441)});
 m.customProgramCacheKey=()=> 'sea sand 2';
 m.onBeforeCompile=shader=>{
   shader.uniforms.pour=height;
   shader.vertexShader='varying vec3 mound;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     mound=position;
   `);
   shader.fragmentShader='varying vec3 mound;uniform float pour;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     // Cross grain at two scales, projected in object space, so there
     // are no stretcher seams across the lips and undersides of stairs.
     vec3 n=abs(normalize(cross(dFdx(mound),dFdy(mound))));
     n=n*n*n;n/=max(.0001,dot(n,vec3(1.)));
     vec3 p=mound*1.249;
     vec3 fine=n.x*texture2D(map,p.zy).rgb + n.y*texture2D(map,p.xz).rgb +
               n.z*texture2D(map,p.xy).rgb;
     vec3 grit=texture2D(map,vMapUv).rgb;
     float grade=dot(grit*.37+fine*.63,vec3(.26,.57,.17));
     if(pour<mound.y-.085*grade)discard;
     vec3 fleck=floor(mound*561.);
     float mica=fract(52.982*fract(dot(fleck,vec3(.06711,.005837,.5469))));
     float facing=1.-smoothstep(.94,3.6,length(fwidth(fleck)));
     float dry=smoothstep(.22,.414,mound.y+.043*grade);
     float seam=.5+.5*sin(55.*p.y+.63*sin(p.x*5.79+p.z*4.73));
     float stratum=.026*sin(99.*p.y+3.8*seam);
     float occlusion=mix(.694,1.,dry)*(.835+.184*smoothstep(.43,.583,mound.y));
     diffuseColor.rgb*=occlusion*(.61+.598*smoothstep(.025,.42,grade)+.084*seam+stratum+.27*facing*(mica-.5));
     diffuseColor.rgb+=vec3(.277,.23,.088)*facing*step(.953,mica);
   `);
 };
 return m;
}
function turn(b,x,y,z,r,h,course,n=42,detail){
 const length=course.length-1;
 b.sheet(n,length,(u,v)=>{
   const [radius,lift,c]=course[Math.round(v*length)];
   const a=u*TAU,w=max(.002,r*radius)*(1+.004*sin(8*a+lift)+.003*sin(23*a));
   const rise=detail?detail(a,radius,lift):0;
   const p=V(x+w*cos(a),y+h*(lift+rise),z+w*sin(a));
   return [p,c,0,r*TAU*u*.77,.78*h*(lift+rise)+v*.152];
 },true);
}
function crown(b,x,y,z,r,h,n){
 // Flat parapets with rounded merlons. Keep their sides nearly vertical.
 turn(b,x,y,z,r,h,[[.91,-.09,shade],[1.04,.06,sun],[1.06,.3,honey],[1.034,.52,sun],[.81,.52,sun],
   [.76,.45,honey],[.76,.03,shade],[0,.03,shade]],n*14,
   (a,w,v)=>v<.38?0:.48*s(cos(a*n),-.32,.34));
}
function tower(b,x,z,r,h,low){
 const foot=[[0,-.16,shade],[1.17,-.1,shade],[1.16,.019,shade],[1.131,.069,sun],[1.07,.074,honey],
   [1.06,.102,sun],[1,.114,honey],[.93,.385,honey],[.91,.405,sun],[.91,.423,honey],[.86,.466,honey]];
 const lip=[[.772,.857,sun],[.89,.88,shade],[.96,.921,honey],[.96,.933,sun],
   [.906,.941,honey],[.896,.961,shade],[.96,.991,sun],[0,1,sun]];
 const side=low?10:16;
 turn(b,x,sandY,z,r,h,foot,side*6);
 turn(b,x,sandY,z,r,h,lip,side*6);
 // Cut six vaulted openings into the actual surface. Return the edges
 // inward into the reveals instead of painting a dark patch over a wall.
 const door=.277,angle=PI/3;
 const skin=(a,v,d=0)=>{
   const w=r*(.86-.088*(v-.466)/.391+d)*(1+.004*sin(8*(PI/2-a)+v)+.003*sin(23*(PI/2-a)));
   return V(x+w*sin(a),sandY+v*h,z+w*cos(a));
 };
 const stone=(a,v,d=0,ink=honey)=>[skin(a,v,d),ink,0,a*r*.7,h*v*.779+d*.3];
 for(let j=0;j<6;j++){
   const a=j*angle;
   const arch=u=>.687+.132*Math.sqrt(max(0,1-u*u));
   const base=.508;
   const wall=(u,v,d=0)=>skin(a+u*door,base+(arch(u)-base)*v,d);
   b.sheet(side-4,3,(u,v)=>stone(a+door+(angle-2*door)*u,.466+.391*v,0,honey.clone().lerp(sun,v)));
   b.sheet(side,2,(u,v)=>stone(a+(2*u-1)*door,.466+(base-.466)*v,0,honey));
   b.sheet(side,2,(u,v)=>{
     const high=arch(2*u-1);
     return stone(a+(2*u-1)*door,high+(.857-high)*v,0,sun);
   });
   b.sheet(side,4,(u,v)=>[wall(2*u-1,v,-.294),dark.clone().lerp(C(0xf69850),.599*(1-v)**2*sin(PI*u)),0,u*.14,v*.16]);
   for(const edge of [0,1]){
     b.sheet(side,3,(u,v)=>[wall(2*u-1,edge,-.296*v),honey.clone().lerp(dark,v),0,u*.124,v*.102]);
     b.sheet(5,4,(u,v)=>[wall(edge?1:-1,u,-.296*v),shade.clone().lerp(dark,v),0,u*.19,v*.071]);
     b.tube(v=>wall(edge?1:-1,v,.021),r*.038,honey,sun,low?5:8,3);
   }
   b.tube(u=>wall(2*u-1,1,.015),r*.052,honey,sun,low?7:10,side);
   b.tube(u=>wall(2*u-1,0,.026),r*.059,sun,honey,low?6:8,7);
   // A shallow relief like a row of impressed shells beneath the parapet.
   b.tube(u=>skin(a+(angle-2*door)*u+door,.557+.087*sin(PI*u),.014),
     t=>r*(.016+.023*sin(PI*t)),honey,sun,5,10);
 }
}
// A melon-cut glass finial, held by small gold leaves that curl away
// from the stem. The middle one has a socket for the flagpole.
function finial(b,x,y,z,hue,low){
 const crown=V(x,y,z);
 const offset=x?1:.73;
 b.ellipse(crown.clone().sub(V(0,.058,0)),V(.068,.026,.068),gilt,14,7);
 const lens=(u,v)=>{
   const a=u*TAU,s=sin(PI*v);
   const r=.064*s**.69*(1.2-.447*v)*(.977+.021*cos(a*8));
   return crown.clone().add(V(cos(a)*r,(-.062+.165*v)*offset,sin(a)*r));
 };
 b.surface(2,()=>b.sheet(low?16:32,low?6:10,(u,v)=>[
   lens(u,v),hue.clone().lerp(frost,.033+.256*v+.091*cos(8*TAU*u)**4)
 ],true));
 for(let j=0;j<6;j++)b.wire(t=>lens(j/6+.052*t,.06+.38*t).add(V(.009*cos(j*PI/3)*t*t,0,.009*sin(j*PI/3)*t*t)),
    t=>.004+.007*sin(t*PI),foil,7,5);
 b.pearl(crown.clone().add(V(0,.101*offset)),.021,frost,9,6);
}
function roof(b,gems,i,x,z,r,h,low){
 const y=sandY+h-.014;
 crown(b,x,y,z,r,.165,8);
 const pastel=x===0?C(0xff3c7f):z<0?C(0x9d70fa):C(0x00c7ca);
 if(i===0){
   // The lip follows the outside of each whorl. The recessed groove
   // above it and the rippled nacre edge are part of the same surface.
   const top=y+.083,peak=r*2.014;
   const form=(a,v)=>{
     const bias=a+v*TAU*3.38;
     const ridge=cos(bias);
     const lip=.166*Math.pow(.5+.5*ridge,5);
     const w=r*(.796*(1-v)**1.27+.082*(1-v)+.016)*
       (.972+.073*ridge+lip+.039*sin(9*a+.1*v)+.018*cos(21*a+v*3));
     return V(x+w*cos(a),top+peak*v,z+w*sin(a));
   };
   b.sheet(low?44:72,low?38:61,(u,v)=>{
     const a=u*TAU,bias=a+v*TAU*3.38;
     const edge=cos(bias+.88);
     const tint=honey.clone().lerp(sun,.48+.22*v+.29*cos(bias))
       .lerp(shade,.66*((1+edge)*.5)**12);
     return [form(a,v),tint,0,r*5.41*u,v*peak];
   },true);
   const lip=t=>form(-t*TAU*3.38,t);
   gems.tube(lip,t=>.007+.009*(1-t),gilt,foil,6,low?72:121);
   const count=low?17:29;
   for(let j=0;j<count;j++){
     const t=.047+.75*(1-Math.sqrt(1-j/count));
     gems.pearl(lip(t),.01+.012*(1-t),j%4?frost:pastel,low?6:8,low?4:5);
   }
   finial(gems,x,y+.085+r*2.037,z,pastel,low);
 }else if(i===1){
   turn(b,x,y+.096,z,r,r,[[.81,-.11,shade],[.832,.1,sun],[.9,.157,honey],[.789,.286,sun],[.612,.32,honey],[0,.32,shade]]);
   const dome=(a,t,depth=0)=>{
     const theta=2.057*(1-t),w=r*(.737+.012*sin(12*a)**2+depth)*sin(theta);
     return V(x+cos(a)*w,y+r*(.876+.798*cos(theta)),z+sin(a)*w);
   };
   gems.surface(1,()=>gems.sheet(low?48:72,low?12:24,(u,v)=>{
     const a=TAU*u;
     const tint=C(0xffadd1).lerp(frost,.541+.386*v+.07*cos(12*a));
     return [dome(a,v),tint];
   },true));
   for(let j=0;j<12;j++){
     const a=j*PI/6;
     const edge=t=>dome(a+PI/6*t,.375-.284*sin(t*PI),.016);
     gems.wire(edge,.012,foil,low?10:16,5);
     gems.wire(t=>dome(a,.369+.602*t,.011),.007,gilt,low?9:14,5);
     gems.pearl(edge(0),V(.027,.04,.027),j%2?frost:pastel,9,6);
     gems.pearl(edge(.5),.019,frost,8,4);
   }
   finial(gems,x,y+r*1.668,z,pastel,low);
 }else{
   const ledge=y+.096;
   turn(b,x,ledge,z,r,r,[[.79,0,shade],[.767,.084,sun],[.61,.12,honey],[.601,.216,shade],
    [.586,.25,honey],[.565,.692,sun],[.619,.71,shade],[.677,.81,honey],[0,.81,shade]]);
   crown(b,x,y+.103+r*.809,z,r*.697,r*.651,6);
   // Six Gothic niches, each with a small mother-of-pearl window.
   for(let j=0;j<6;j++){
     const lancet=(u,v,dr=0)=>{
       const a=j*PI/3+PI/2+.464*(u-.5);
       const h=.249+(.444-.214*(2*u-1)**2)*v;
       const w=r*(.609-.06*h+dr);
       return V(x+w*cos(a),ledge+r*h,z+w*sin(a));
     };
     gems.surface(1,()=>gems.sheet(10,5,(u,v)=>[lancet(u,v),
       C(0x3a2151).lerp(pastel,.833*v*(1-(2*u-1)**2))]));
     for(const side of [0,1])gems.wire(u=>lancet(u,side,.013),.009,foil,8,5);
     for(const side of [0,.5,1])gems.wire(v=>lancet(side,v,.012),.007,gilt,4,5);
   }
   const base=y+.093+r*.81;
   turn(b,x,base,z,r,r,[[.364,0,honey],[.338,.114,sun],[.196,.142,shade],[.103,.616,sun],[0,.671,honey]],24);
   finial(gems,x,y+.108+r*1.458,z,pastel,low);
 }
}
const span=.453;
export function arc(u){return .484+.442*Math.sqrt(max(0,1-u*u))}
export const pierY=sandY+.035;
function royalShells(root,low){
 const b=new Jeweller();
 const rose=C(0xff7393),ink=C(0x218c9b);
 // A gate crest like two small waves breaking around a golden sun.
 const center=V(0,1.51,.906);
 for(const side of [-1,1]){
   for(let j=0;j<4;j++){
     const at=t=>V(side*(.059+(.31-.045*j)*t),1.508+(.161-.058*j)*t-.034*sin(t*PI),.921-.086*t*t);
     b.surface(1,()=>b.tube(at,t=>.038*(.1+sin(t*PI)**.786),j%2?ink:rose,j%2?aqua:frost,7,13));
     b.wire(t=>at(t).add(V(0,.034*sin(PI*t),.016)),.008,foil,15,4);
   }
   const anchor=V(.623*side,1.156,.597);
   // Two pearl lanterns hang clear of Queenie's doorway.
   const bracket=u=>anchor.clone().add(V(0,.053*sin(PI*u),.113*u));
   b.wire(bracket,.014,gilt,12,6);
   const bulb=bracket(1);
   b.pearl(bulb.clone().sub(V(0,.096)),V(.069,.112,.068),aqua,16,10);
   for(let i=0;i<6;i++){
     const a=TAU*i/6;
     b.wire(t=>{
       const r=.073*sin(PI*t)**.615;
       return bulb.clone().add(V(cos(a)*r,.014-.22*t,sin(a)*r));
     },.006,foil,12,5);
   }
   b.pearl(bulb.clone().sub(V(0,.221)),.022,frost);
   for(const t of [0,.187])b.ellipse(bulb.clone().sub(V(0,t)),V(.057,.031,.057),gilt,12,7);
   const line=t=>{
     const a=PI*(.45*t+.04);
     return V(side*.815*sin(a),1.516-.109*sin(t*PI)**2,.893*cos(a));
   };
   b.wire(line,.012,foil,32);
   for(let j=0;j<17;j++)b.pearl(line((j+.5)/17),j%2?.021:.029,j%3?frost:aqua,8,5);
 }
 b.ellipse(center,V(.164,.159,.054),gilt,24,11);
 jewel(b,5,center.clone().add(V(0,.002,.056)),.143,C(0xff396d));
 for(let j=0;j<9;j++){
   const a=(j*.125-.5)*PI;
   b.pearl(center.clone().add(V(.136*sin(a),.149*cos(a),.024)),.017,frost,7,5);
 }
 const base=V(0,pierY+.477,-.47);
 // Starlit arch over a velvet scallop throne.
 for(let i=0;i<26;i++){
   const x=.79*((i*17%29)/29-.5),rise=.392*sin(i*17.2)*Math.sqrt(max(0,1-(x/.412)**2));
   const p=base.clone().add(V(x,rise,.031));
   const w=.014+.007*sin(i*13);
   b.pearl(p,V(.43*w,w,.006),i%2?foil:frost,6,4);
   b.pearl(p,V(.85*w,.36*w,.006),frost,6,4);
 }
 return b.build(root,'The Queen’s pearl lights',lustre());
}
function gate(b,rim,low){
 // The arch is a real tunnel, with room for the keeper and the bridge.
 const stone=.809;
 for(const side of [-1,1]){
   for(const k of [-1,1]){
     b.sheet(14,6,(u,v)=>{
       const x=span+(stone-span)*u,z=.5+.046*sin(u*PI)+.006*cos(v*6*PI);
       return [V(side*x,sandY-.092+1.06*v,k*z),honey.clone().lerp(sun,v),0,.25*u,v*.77];
     });
     b.sheet(3,5,(u,v)=>[V(side*span,sandY+v*.58,k*u*.51),shade,0,u*.453,v*.5]);
   }
   b.sheet(2,3,(u,v)=>[V(side*stone,sandY+v*.96,u-.5),honey,0,u,v*.74]);
   for(const x of [.528,.733])turn(b,x*side,sandY,.492,.066,1,[[1.4,-.04,shade],[1.4,.08,sun],[.96,.12,honey],[.84,.61,sun],[1.31,.69,honey],[1.2,.74,sun],[0,.741,honey]],10);
 }
 for(const k of [-1,1])b.sheet(32,6,(u,v)=>{
   const x=u*2-1;
   return [V(span*x,pierY+arc(x)+(1.022-arc(x))*v,k*.504),honey.clone().lerp(sun,v),0,.68*u,v*.45];
 });
 b.sheet(32,3,(u,v)=>[V((2*u-1)*span,pierY+arc(2*u-1),v*1.01-.505),shade,0,.71*u,v*.86]);
 const velvet=C(0x64154f),shell=C(0xff7c85);
 // A scallop seat inside the arch, with an inlaid string of pearls.
 rim.sheet(36,12,(u,v)=>[V(span*(2*u-1),sandY-.083+1.172*v,-.452),
   dark.clone().lerp(velvet,v).lerp(mahogany,1-s(v,0,.63))]);
 const chair=(u,v)=>{
   const a=(u-.5)*3.69,r=v*(.37+.014*cos(11*TAU*u));
   return V(r*sin(a),pierY+.14+.984*r*cos(a),-.323-.088*v+.013*cos(11*TAU*u));
 };
 rim.sheet(99,9,(u,v)=>[chair(u,v),cherry.clone().lerp(shell,v).multiplyScalar(.83+.16*cos(11*TAU*u))]);
 rim.tube(u=>chair(u,.979),.011,gold,butter,6,74);
 rim.ellipse(V(0,pierY+.071,-.274),V(.321,.05,.151),cherry,24,9);
 rim.ellipse(V(0,pierY+.01,-.274),V(.317,.043,.153),gold,25,8);
 for(let i=0;i<=11;i++)rim.ellipse(chair(i/11,1),V(.019,.021,.019),cream);
 rim.tube(u=>V(.398*cos(PI*u),pierY+.449+.397*sin(PI*u),-.428),.013,gold,butter,6,29);
 for(let j=0;j<10;j++){
   const a=(.5+j)*PI/10;
   rim.ellipse(V(.396*cos(a),pierY+.449+.392*sin(a),-.413),V(.025,.032,.024),j%2?aqua:cream);
 }
 for(let i=0;i<=14;i++){
   const a=PI*i/14;
   b.tube(u=>V((span+u*.13)*cos(a),pierY+.484+(.442+u*.142)*sin(a),.532),.024,i%2?honey:sun,cream,6,3);
   rim.ellipse(V(.541*cos(a),pierY+.484+.543*sin(a),.553),V(.035,.034,.029),i%2?cream:aqua,9,5);
 }
 turn(b,0,sandY+1.041,0,.871,.091,[[0,0,shade],[.878,0,honey],[1,.266,sun],[1,.57,honey],[.981,.93,sun],[0,.94,sun]],low?29:42);
 crown(b,0,sandY+1.085,0,.826,.188,17);
}
// Sand lips curve down to the terrain. The inner bank beneath the towers
// and the outer rim are continuous as you circle the moat.
function sandbanks(root,yAt,sand,metal,low,clock){
 const shore=new Bed(),wet=new Bed(),pearls=new Bed();
 const contour=[
   [0,0,.401,honey],[1.03,.75,.406,sun],[1.39,.877,.42,sun],[1.59,.931,.405,honey],
   [1.72,.989,.351,honey],[1.773,1.012,.29,shade],[1.78,1.06,.174,shade],
   [2.134,1.368,.176,shade],[2.202,1.392,.366,honey],[2.266,1.433,.411,sun],
   [2.336,1.521,.382,honey],[2.715,1.87,.028,honey],[2.894,2.047,-.151,honey]];
 const n=low?71:99;
 shore.sheet(n,contour.length-1,(u,v)=>{
   const [rx,rz,y,tint]=contour[Math.round(v*(contour.length-1))];
   const a=u*TAU,j=.039*sin(9*a)+.012*sin(22*a-.14);
   const x=(rx+j*v)*cos(a),z=(rz+j*v)*sin(a);
   const h=v<.89?y+j*v*.266:yAt(x,z)+y;
   return [V(x,h,z),tint,0,u*6.76,v*.887];
 },true);
 shore.build(root,'Damp moat banks',sand);
 const glint=C(0xbffdfd);
 const pool=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,clearcoat:1,roughness:.152,clearcoatRoughness:.11});
 pool.customProgramCacheKey=()=> 'sand palace lagoon';
 pool.onBeforeCompile=shader=>{
   shader.uniforms.timer=clock;
   shader.fragmentShader='uniform float timer;varying vec3 lagoonAt;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 p=lagoonAt.xz;
     vec2 u=vec2(p.x*1.54,p.y*1.2);
     float wave=.49*sin(u.x*23.+timer*1.66+1.24*cos(u.y*13.54-timer))+.37*sin(u.y*33.-timer*1.71+cos(12.8*u.x+timer));
     float sun=pow(1.-min(1.,abs(wave)),11.);
     float r=length(p/vec2(2.152,1.377));
     float depth=smoothstep(.73,.85,r)*(1.-smoothstep(.938,1.034,r));
     float rim=smoothstep(.98,1.017,r+.018*wave);
     float fleck=sun*pow(max(0.,sin(p.y*27.+timer+.76*sin(p.x*7.+timer))),9.);
     outgoingLight=mix(vec3(.014,.453,.49),vec3(.033,.841,.973),.52+.44*wave);
     outgoingLight+=vec3(.145,.326,.27)*sun+.122*(1.-depth)+vec3(.74,.83,.68)*rim;
     outgoingLight*=.78+.29*depth;
     outgoingLight+=vec3(2.35,2.13,1.68)*fleck;
     #include <opaque_fragment>`);
   shader.vertexShader='varying vec3 lagoonAt;uniform float timer;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     lagoonAt=position;
     transformed.y+=.012*sin(47.*position.x+timer*2.)*.5+.008*cos(12.*position.z+timer);
   `);
 };
 wet.sheet(n,12,(u,v)=>{
   const a=u*TAU,w=.31*(1+sin(a*15+v*1.08))+v**7*.35;
   return [V(cos(a)*(1.581+.687*v),.301,sin(a)*(.91+.511*v)),lagoon.clone().lerp(aqua,v).lerp(glint,w*.54)];
 },true);
 wet.build(root,'Little saltwater moat',pool);
 for(let i=0;i<(low?36:58);i++){
   const a=i*2.399963+.018;
   const r=.02+.024*cos(a*12)**2;
   const x=2.266*cos(a),z=1.433*sin(a);
   if(Math.abs(x)<.418&&z>0)continue;
   pearls.ellipse(V(x,.418, z),V(r,.81*r,1.061*r),i%3===1?coral:i%3?cream:aqua,low?9:14,low?6:9);
 }
 pearls.build(root,'A trail of sea glass',metal.shell);
}
function bridge(parent,mat){
 const root=group(parent,0,pierY,.55);
 root.name='Hinged drawbridge';
 const wood=new Bed(),rivets=new Jeweller();
 for(let i=0;i<16;i++){
   const x=(i-7.5)*.052,z=arc(x/span)-.01;
   // In the open position, the bevelled planks lie along +Z.
   const tint=i%3===1?C(0x8d3e35):C(0xb76234);
   const half=.02574;
   // Duplicate each corner at the bevel so the face stays planed and
   // the adjoining boards never fight for the same pixel underfoot.
   for(const side of [-1,1]){
     wood.sheet(3,5,(u,v)=>[V(x+half*1.78*(u-.5),side*.031,z*v),
       tint.clone().lerp(honey,.173+.066*sin(v*7+i+6*u))]);
     wood.sheet(4,2,(u,v)=>[V(x+side*half*(1-.114*(u*2-1)**4),.031*(2*u-1),z*v),
       tint.clone().lerp(mahogany,.46)]);
     wood.sheet(1,1,(u,v)=>[V(x+half*1.782*(u-.5),.031*(2*v-1),side>0?z:0),mahogany]);
   }
   for(const q of [.115,.431])if(i%2)rivets.ellipse(V(x,.043,q),V(.014,.011,.014),butter,7,4);
 }
 for(const z of [.115,.431]){
   for(const side of [-1,1])rivets.tube(t=>V(.811*(t-.5),side*.031,z),.016,gold,butter,6,6);
 }
 rivets.tube(t=>{const u=2*t-1;return V(.407*u,0,arc(u*.94))},.032,gold,butter,7,28);
 for(const side of [-1,1])rivets.tube(t=>V(side*.405,0,t*.63),.028,gold,butter,7,9);
 rivets.tube(t=>V(.102*cos(t*TAU),-.051,.505+.102*sin(t*TAU)),.029,gold,butter,8,24);
 rivets.tube(t=>V(.088*cos(t*TAU),.036,.566+.088*sin(t*TAU)),.013,gold,butter,7,26);
 rivets.ellipse(V(0,.039,.566),V(.075,.012,.075),gold,19,7);
 for(let i=0;i<6;i++){
   const a=i*PI/3;
   rivets.ellipse(V(.048*sin(a),.049,.566+.048*cos(a)),V(.019,.008,.019),cream,8,4);
 }
 // On the outer face a pierced scallop escutcheon surrounds the
 // knocker. These parts ride underneath, clear of her feet, when open.
 const rosette=(u,v)=>{
   const a=TAU*u,w=.142+v*(.124+.027*cos(a*12));
   return V(sin(a)*w,-.043-.012*v,.505+cos(a)*w*.979);
 };
 rivets.wire(u=>rosette(u,0),.009,gilt,55,6);
 rivets.wire(u=>rosette(u,1),.007,foil,97,5);
 for(let j=0;j<12;j++){
   rivets.wire(t=>rosette(j/12,t),t=>.004+.006*sin(t*PI),foil,9,5);
   rivets.pearl(rosette(j/12,.789),.022,j%3?cream:aqua,9,6);
 }
 rivets.pearl(V(0,-.054,.505),V(.059,.03,.059),aqua,15,7);
 for(const side of [-1,1]){
   const scroll=t=>{
     const a=2*PI*t,r=.079*(1-.942*t);
     return V(side*(.29-r*sin(a)),-.048,.193-r*cos(a));
   };
   rivets.wire(scroll,.008,foil,24,5);
   rivets.pearl(scroll(1),.017);
 }
 const teak=mat.wood.clone();
 teak.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 plank;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     plank=position;
   `);
   shader.fragmentShader='varying vec3 plank;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float board=floor(plank.x/.052);
     float wind=sin(19.*plank.z+board*1.64)+1.12*cos(11.1*plank.z+board*.826);
     float u=plank.x*971.+.962*wind;
     float bands=.81+.105*sin(u+1.31*sin(.46*u)+wind)+.129*cos(201.*plank.x+.41*wind);
     float threads=1.-smoothstep(1.32,6.28,fwidth(u));
     float cove=smoothstep(.006,.041,abs(plank.z-.115));
     diffuseColor.rgb*=mix(.841+.036*wind,bands,threads)*(.75+.251*cove);
   `);
 };
 wood.build(root,'Teak slats',teak);rivets.build(root,'Gilded hinges',lustre());
 const supports=[-1,1].map(side=>{
   const wire=new T.CylinderGeometry(.009,.009,1,7);
   const mesh=new T.Mesh(wire,new T.MeshStandardMaterial({color:0xf9b54a,metalness:.43,roughness:.28}));
   const loop=V(side*.444,pierY+.491,.554);
   mesh.name='Drawbridge cable';parent.add(mesh);
   const p=V(),d=V(),up=V(0,1,0);
   return ()=>{
     p.set(side*.412,0,.403).applyQuaternion(root.quaternion).add(root.position);
     d.copy(p).sub(loop);mesh.scale.y=d.length();
     mesh.position.copy(loop).lerp(p,.5);mesh.quaternion.setFromUnitVectors(up,d.normalize());
   };
 });
 return open=>{
   root.rotation.x=-(1-open)*PI*.5+open*.033;
   for(const set of supports)set();
 };
}
export function keep(stage,options,mat,yAt){
 const {low}=options;
 const clock={value:0},stone=grains(options,{value:4});
 sandbanks(stage,yAt,stone,mat,low,clock);
 const body=new Bed(),rim=new Bed();
 gate(body,rim,low);
 const sites=[[-1.013,.044,.448,.981],[1.013,.044,.448,.981],
   [-.681,-.489,.338,1.426],[.681,-.489,.338,1.426],[0,-.26,.459,1.61]];
 for(const [x,z,r,h] of sites){
   const offset=body.positions.length;
   tower(body,x,z,r,h,low);
   // The central keep rests on the lintel. Leave the passage below it empty.
   if(x===0)for(let j=offset+1;j<body.positions.length;j+=3){
     body.positions[j]=sandY+1.064+(body.positions[j]-sandY)*((h-1.064)/h);
   }
 }
 for(const side of [-1,1]){
   const arch=(u,v)=>V(side*(.61+u*.41),sandY+.449*v,.366+.052*sin(PI*u));
   body.sheet(8,3,(u,v)=>[arch(u,v),sun]);
 }
 const walls=body.build(stage,'Sandstone palace',stone);
 rim.build(stage,'Gate jewels',mat.shell);
 royalShells(stage,low);
 const slope={value:5},finish=lustre();
 const crownSand=grains(options,slope);
 const tops=Array.from({length:3},(_,type)=>{
   const peak=group(stage),b=new Bed(),gems=new Jeweller();
   peak.name=['Spiral spires','Pearl domes','Watchtowers'][type];
   for(const [x,z,r,h] of sites)roof(b,gems,type,x,z,r,h,low);
   const mesh=b.build(peak,peak.name+' · sand',crownSand);
   const trim=gems.build(peak,peak.name+' · shell',finish);
   return {peak,mesh,trim};
 });
 const draw=bridge(stage,mat);
 return {walls,tops,draw,update(t,type,height){
   clock.value=t;
   slope.value=height;
   for(const [i,q] of tops.entries()){
     q.peak.visible=i===type;
     q.trim.visible=height>3.121;
   }
 }};
}
