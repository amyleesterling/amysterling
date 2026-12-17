// The sand is modelled in metres. Coursing and grooves share a wet
// limestone colour ramp. The fine mineral grain comes from the shore.
import * as T from 'three';
import {Bed,V,C,group,s,PI,TAU,sin,cos,max,abs,gold,butter,cream,coral,cherry,lagoon,aqua,mahogany} from './coast-jewels.js?v=tide55';

const sun=C(0xffe8b2),honey=C(0xe6ab66),shade=C(0xb77042),dark=C(0x572938);
const sandY=.416;
function grains({sand,normal},height){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:sand,normalMap:normal,
   roughness:.79,normalScale:new T.Vector2(.584,.584)});
 m.customProgramCacheKey=()=> 'cast sand 1';
 m.onBeforeCompile=shader=>{
   shader.uniforms.pour=height;
   shader.vertexShader='varying vec3 mound;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     mound=position;
   `);
   shader.fragmentShader='varying vec3 mound;uniform float pour;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     vec3 grit=texture2D(map,vMapUv).rgb;
     float grade=dot(grit,vec3(.26,.57,.17));
     if(pour<mound.y-.09*grade)discard;
     vec2 fleck=floor(vMapUv*938.);
     float mica=fract(52.982*fract(dot(fleck,vec2(.06711,.005837))));
     float facing=1.-smoothstep(1.,4.6,length(fwidth(vMapUv*938.)));
     diffuseColor.rgb*=.49+.694*smoothstep(.025,.303,grade)+facing*(.23*mica-.063);
     diffuseColor.rgb+=vec3(.21,.172,.051)*facing*step(.964,mica);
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
 const rings=[[0,-.16,shade],[1.17,-.1,shade],[1.16,.019,shade],[1.131,.069,sun],[1.07,.074,honey],
   [1.06,.102,sun],[1,.114,honey],[.93,.385,honey],[.91,.405,sun],[.91,.423,honey],
   [.86,.466,honey],[.772,.857,sun],[.89,.88,honey],[.96,.933,sun],[.91,.965,shade],[.96,.991,sun],[0,1,sun]];
 turn(b,x,sandY,z,r,h,rings,low?30:48);
 const cap=sandY+h;
 for(let j=0;j<6;j++){
   const a=j*TAU/6+.169;
   const edge=(u,v,lift)=>{
     const t=a+u*.249,high=cap-h*(.511-.282*v-.048*Math.sqrt(max(0,1-u*u))*v);
     const w=r*(.895-.075*v+lift);
     return V(x+w*sin(t),high,z+w*cos(t));
   };
   b.sheet(6,2,(u,v)=>[edge(2*u-1,v,.011),dark.clone().lerp(shade,.76*(1-v))]);
   b.tube(u=>edge(2*u-1,1,.034),.021,honey,sun,5,8);
   b.tube(u=>edge(2*u-1,0,.031),.022,sun,honey,5,7);
   for(const side of [-1,1])b.tube(v=>edge(side,v,.024),.013,shade,sun,5,4);
 }
}
function roof(b,gems,i,x,z,r,h,low){
 const y=sandY+h-.014;
 crown(b,x,y,z,r,.165,8);
 if(i===0){
   // A conch spire with a helicoidal lip.
   const top=y+.083,peak=r*2.014;
   b.sheet(low?32:48,low?25:39,(u,v)=>{
     const a=u*TAU,bias=a+v*TAU*3.38;
     const w=r*(.82*(1-v)**1.27+.082*(1-v)+.016)*(.98+.068*cos(bias)+.037*sin(7*a+.1*v));
     return [V(x+w*cos(a),top+peak*v,z+w*sin(a)),honey.clone().lerp(sun,.45+.24*v+.26*cos(bias)),0,r*5.41*u,v*peak];
   },true);
   gems.tube(t=>{
     const a=-t*TAU*3.38,w=r*(.858*(1-t)**1.27+.08*(1-t)+.024);
     return V(x+w*cos(a),top+t*peak,z+w*sin(a));
   },t=>.009+.015*(1-t),gold,butter,6,low?51:77);
 }else if(i===1){
   turn(b,x,y+.096,z,r,r,[[.81,-.11,shade],[.832,.1,sun],[.9,.157,honey],[.789,.286,sun],[.612,.32,honey],[0,.32,shade]]);
   gems.ellipse(V(x,y+r*.876,z),V(r*.737,r*.798,r*.737),cream,low?16:28,low?9:16);
 }else{
   turn(b,x,y+.096,z,r,r,[[.79,0,shade],[.767,.084,sun],[.61,.12,honey],[.565,.71,sun],[.677,.81,honey],[0,.81,shade]]);
   crown(b,x,y+.103+r*.809,z,r*.697,r*.651,6);
 }
 gems.ellipse(V(x,y+(i===0?.085+r*2.037:i===1?r*1.668:.108+r*1.458),z),V(.062,.073,.062),gold,11,6);
}
const span=.453;
export function arc(u){return .484+.442*Math.sqrt(max(0,1-u*u))}
export const pierY=sandY+.035;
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
 pool.customProgramCacheKey=()=> 'shallow tide pool';
 pool.onBeforeCompile=shader=>{
   shader.uniforms.timer=clock;
   shader.vertexShader='uniform float timer;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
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
   const r=.022+.03*cos(a*12)**2;
   pearls.ellipse(V(2.26*cos(a),.412,1.433*sin(a)),V(r,.034,r),i%3===1?coral:i%3?cream:aqua,8,4);
 }
 pearls.build(root,'A trail of sea glass',metal.shell);
}
function bridge(parent,mat){
 const root=group(parent,0,pierY,.55);
 root.name='Hinged drawbridge';
 const wood=new Bed(),rivets=new Bed();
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
 wood.build(root,'Teak slats',mat.wood);rivets.build(root,'Gilded hinges',mat.gold);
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
 const slope={value:5};
 const crownSand=grains(options,slope);
 const tops=Array.from({length:3},(_,type)=>{
   const peak=group(stage),b=new Bed(),gems=new Bed();
   peak.name=['Spiral spires','Pearl domes','Watchtowers'][type];
   for(const [x,z,r,h] of sites)roof(b,gems,type,x,z,r,h,low);
   const mesh=b.build(peak,peak.name+' · sand',crownSand);
   const trim=gems.build(peak,peak.name+' · shell',mat.shell);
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
