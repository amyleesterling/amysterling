// The dry bank and the water share this contour. Positive depth is wet.
import * as T from 'three';
import {add,batch,V,C,Garden,TAU,halo,smooth,texture} from '../cretaceous/field.js';
import {spill,skylights} from './cascade.js?v=horizon1';
import {tile,seed,economical} from './landscape.js?v=horizon1';

export const lake=-.2;
export const depth=(x,z)=>1-Math.hypot((x-2.6)/12.1,(z+37.6)/10.73)
 +.052*Math.sin(x*.94+z*.37)+.032*Math.cos(x*.58-z*.65);
const {cos,sin,abs,pow,sqrt,PI}=Math;
const vtx=`
 varying vec3 world;
 varying float bed;
 attribute float depth;
 void main(){
   bed=depth;
   world=position;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const fragment=`
 varying vec3 world;
 varying float bed;
 uniform sampler2D flow,bank,grit;
 uniform float time;
 // Eight overlapping views at the water line share an atlas. Trace
 // against the far bank so reflected trees move with the visitor's head.
 vec3 reflection(vec3 p,vec3 d){
   p-=vec3(2.6,-.2,-37.6);
   vec2 ray=normalize(d.xz);
   float t=dot(ray,p.xz);
   vec2 hit=p.xz+ray*(sqrt(max(.01,145.-dot(p.xz,p.xz)+t*t))-t);
   float a=atan(-hit.x,-hit.y);
   float panel=floor(a*1.273239545+.5);
   float delta=a-panel*.7853981634;
   float el=d.y/max(.04,length(d.xz));
   float id=mod(panel,8.);
   vec2 cell=vec2(mod(id,4.),1.-floor(id*.25));
   vec2 uv=vec2(.5-tan(delta)*1.123, .073+el*1.123/cos(delta));
   vec3 env=texture2D(bank,(cell+clamp(uv,.003,.997))*vec2(.25,.5)).rgb;
   return mix(env,vec3(.42,.68,.84),smoothstep(.81,1.26,uv.y));
 }
 vec2 wave(vec2 p,float k){
   float r=length(p),a=mod(time+k,5.85);
   float v=r-a*.55;
   return p/max(.008,r)*.018*sin(v*39.)*exp(-v*v*9.-a*.59)*smoothstep(.0,.45,a);
 }
 void main(){
   vec2 p=world.xz;
   vec2 a=texture2D(flow,p*.104+vec2(time*.008,time*.017)).xy-.5;
   vec2 b=texture2D(flow,p.yx*vec2(.313,.169)+vec2(-.026,.008)*time).yx-.5;
   vec2 n=a*.122+b*.073+wave(p-vec2(2.6,-33.1),1.4)+wave(p-vec2(1.16,-32.7),3.9);
   vec3 v=normalize(cameraPosition-world),normal=normalize(vec3(n.x,1.,n.y));
   vec3 r=reflect(-v,normal);
   float f=.105+.84*pow(1.-clamp(dot(v,normal),0.,1.),3.1);
   vec3 env=reflection(world,r);
   vec3 floorColor=texture2D(grit,p*.42+n*.64).rgb*vec3(.67,.89,.62);
   vec3 water=mix(floorColor,vec3(.012,.124,.112),smoothstep(-.01,.155,bed));
   water=mix(water,vec3(.004,.043,.045),smoothstep(.26,.86,bed));
   vec3 col=mix(water,env*vec3(.87,1.01,.95),f);
   vec2 foam=(p-vec2(1.05,-44.18))*vec2(.56,1.49);
   float q=length(foam);
   float bubble=texture2D(flow,p*.63-time*.12).x;
   float white=1.-smoothstep(.58,1.24,q+.27*a.x+.31*b.y);
   col=mix(col,vec3(.66,.88,.82),white*(.24+.68*bubble));
   vec3 sun=normalize(vec3(-.53,.32,-1.));
   float d=max(0.,dot(r,sun));
   col+=vec3(1.,.77,.38)*(.44*pow(d,88.)+2.15*pow(d,1584.));
   float air=length(cameraPosition-world);
   col=mix(col,vec3(.56,.71,.56),1.-exp(-.00115*air*air));
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;

// A network of branching veins, smaller cross veins and weathering on the
// waxy surface. The same one-off texture supplies a subtle relief map.
function cuticle(){
 const random=seed(640);
 return texture(512,512,c=>{
   c.translate(256,256);
   const base=c.createRadialGradient(0,0,0,0,0,254);
   for(const [r,col] of [[0,'#fffbba'],[.18,'#dfe3c3'],[.58,'#cee1c0'],[.96,'#acba9e'],[1,'#f0d0a1']])base.addColorStop(r,col);
   c.fillStyle=base;c.fillRect(-256,-256,512,512);
   for(let i=0;i<7100;i++){
     const x=random()*512-256,y=random()*512-256;
     const radius=.19+3.6*pow(random(),4);
     c.fillStyle=i%6?'#5c452117':'#c6edfb55';
     c.beginPath();c.arc(x,y,radius,0,TAU);c.fill();
   }
   const n=19;
   for(let j=0;j<n;j++){
     c.save();c.rotate(TAU*j/n);
     const branch=(x,y,w,level)=>{
       if(level>2)return;
       const bend=w*(random()-.5)*.094;
       c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.5,y+bend,x+w,y);
       c.lineCap='round';c.strokeStyle='#60503948';c.lineWidth=4.8/(1+level*1.71);c.stroke();
       c.strokeStyle=level?'#faffb499':'#feffb5da';c.lineWidth=2.19/(1+level);c.stroke();
       if(level===2)return;
       for(let i=0;i<(level?5:13);i++){
         const t=(.09+i*.064);
         c.save();c.translate(x+w*t,y+2*t*(1-t)*bend);
         c.rotate((i%2?-1:1)*(.55+random()*.39));
         branch(0,0,w*(level?.32:t*.24+.031),level+1);c.restore();
       }
     };
     branch(3,0,233+random()*13,0);
     c.restore();
   }
   for(let j=0;j<48;j++){
     const r=231+random()*28,a=TAU*random();
     c.fillStyle='#95473955';c.beginPath();
     c.arc(r*cos(a),r*sin(a),.35+random()*6,0,TAU);c.fill();
   }
 });
}
function pad(){
 const g=new Garden();
 // Both sides of the radial notch meet at the buried stalk.
 g.grid(economical?27:42,economical?5:7,(s,t)=>{
   const a=.125+s*(TAU-.25),r=.014+.986*t;
   const edge=pow(t,5),w=r+.013*edge*cos(13*a)+.026*t*sin(3*a);
   const p=V(sin(a)*w,.014+.01*t*t+(.034+.036*cos(5*a)+.017*sin(14*a))*edge,.96*w*cos(a));
   const f=.86+.124*cos(a*19)*t+.089*sin(4*a)+.064*cos(a*11);
   return [p,C('#c2bf56').lerp(C('#469050'),pow(t,.8)).multiplyScalar(f)];
 });
 return g;
}

function blossom(){
 const g=new Garden();
 for(let j=0;j<20;j++){
   const a=j*2.4,tip=1-.48*j/20;
   const head=V(sin(a),0,cos(a)),side=V(cos(a),0,-sin(a));
   const ivory=C('#fff9de'),blush=C('#f089aa');
   g.grid(economical?4:6,economical?5:8,(s,t)=>{
     const w=(2*s-1)*.248*pow(sin(t*PI),.65)*(.77+.26*tip);
     const p=head.clone().multiplyScalar((.087+tip*t)*tip).addScaledVector(side,w);
     p.y=.03+.113*j/20+t*(.78-.56*tip)+.113*t*t+.43*abs(w)+.021*sin(7*a+5*t);
     const color=C('#efa33e').lerp(ivory,smooth(t,0,.38)).lerp(blush,pow(t,2)*(.49+.4*cos(a)));
     return [p,color.multiplyScalar(.75+.38*t-.71*abs(w))];
   });
 }
 for(let j=0;j<29;j++){
   const a=j*2.4,r=sqrt(j/29)*.19;
   const p=V(sin(a)*r,.48-r*r*.6,cos(a)*r),q=p.clone().add(V(.014*sin(a),.185-.35*r,.014*cos(a)));
   g.stem(p,q,.023,.012,'#ea641d','#ffc43c',4);
 }
 return g;
}
function cluster(scene,g,list,time,leaf=false){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(g.positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(g.colors,3));
 geo.setIndex(g.indices);geo.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.59,side:T.DoubleSide});
 if(leaf){
   const uv=[];
   for(let j=0;j<g.positions.length;j+=3)uv.push(.5+.487*g.positions[j],.5-.487*g.positions[j+2]);
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   mat.map=cuticle();mat.roughness=.44;
   if(!economical){mat.bumpMap=mat.map;mat.bumpScale=.008}
 }
 mat.onBeforeCompile=s=>{
   s.uniforms.tide=time;
   s.vertexShader='uniform float tide;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     transformed.y+=.038*sin(tide*1.62+2.*instanceMatrix[3].x+instanceMatrix[3].z*.8)
       +position.z*.05*sin(tide*.8+instanceMatrix[3].z);`);
 };
 const layer=batch(scene,geo,mat,list);
 layer.name=leaf?'Lily pads':'Water lilies';
 return layer;
}
export function lilies(scene,time,leaves,flowers){
 cluster(scene,pad(),leaves,time,true);
 cluster(scene,blossom(),flowers,time);
}
export function pondGarden(scene,time){
 const mesh=new T.PlaneGeometry(28,25,64,49).rotateX(-PI/2).translate(2.6,lake,-37.6);
 const pos=mesh.attributes.position;
 mesh.setAttribute('depth',new T.Float32BufferAttribute(Array.from({length:pos.count},(_,i)=>depth(pos.getX(i),pos.getZ(i))),1));
 const shader=new T.ShaderMaterial({vertexShader:vtx,fragmentShader:fragment,uniforms:{
   flow:{value:tile('assets/currents.webp',false)},bank:{value:tile('assets/garden/pond.webp?v=herb1')},
   grit:{value:tile('assets/river_small_rocks.webp')},time
 }});
 const pond=add(scene,mesh,shader,false,false);pond.name='Pond';
 spill(scene,time,shader.uniforms.flow.value);
 skylights(scene);
 const rand=seed(4097),leaves=[],flowers=[],shade=[];
 const patches=[[.75,-32.62,.375],[2.67,-33.49,.354],[3.48,-32.23,.27],[-.94,-34.34,.32],
   [5.31,-34.84,.39],[-3.2,-35.18,.36],[1.37,-36.1,.36],[-4.52,-32.56,.30],
   [8.82,-37.34,.36],[-1.15,-30.78,.32],[-5.47,-36.41,.29],[6.23,-31.36,.27]];
 const clear=(x,z,r)=>depth(x,z)>.054&&leaves.every(([a,,b,s])=>Math.hypot(x-a,z-b)>s+r+.018);
 for(const [x,z,s] of patches){
   for(let j=0;j<(economical?23:38);j++){
     const a=rand()*TAU,r=j?.49+rand()*.94:0;
     const X=x+r*sin(a),Z=z+r*cos(a),w=s*(j?.49+.56*rand():1);
     if(!clear(X,Z,w))continue;
     const paint=rand()<.5?'#c7edce':j?'#c6c286':'#cfdeb7';
     leaves.push([X,lake+.016,Z,w,a,paint]);
     shade.push([X,lake+.006,Z,2.87*w,0]);
     if(!j||(j>3&&rand()<.085&&flowers.length<22)){
       flowers.push([X+.077*w,lake+.035,Z,w*.67,a,j?'#f388c8':'#fff5db']);
     }
   }
 }
 lilies(scene,time,leaves,flowers);
 const soft=new T.MeshBasicMaterial({map:halo([[0,.72],[.54,.42],[1,0]]),color:0x122710,transparent:true,depthWrite:false});
 batch(scene,new T.PlaneGeometry().rotateX(-PI/2),soft,shade).name='Pad shadows';
}
