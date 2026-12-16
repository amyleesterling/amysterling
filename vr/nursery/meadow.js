import * as T from 'three';
import {add,batch,texture,V,C,TAU,smooth,mix} from '../cretaceous/field.js';
import {terrain,tile,seed,bloom,fernBank,treeLine,evergreen,economical,daylight} from './landscape.js?v=flight1';
import {nearRoad} from './meadow-path.js?v=flight1';

const {abs,sin,cos,sqrt,pow,min,max}=Math;
const river=(x,back)=>-6.92*(1-smooth(x,-48,-26))+(back?-37.19-.52*max(x,0)-5.28*smooth(x,3,18)-1.54*sin(.16*x+2)
  :-18.1+1.83*(1-smooth(abs(x+36),5,14))-.72*sin(.31*x-.62)-.4*cos(.53*x));
const width=(x,back)=>back?2.6+.53*sin(.55*x+3):2.18+.33*sin(.51*x+.4);
const edge=(x,z,back)=>abs(z-river(x,back))-width(x,back);
// Signed distance to the nearer water edge within the central run.
export const streamMargin=(x,z)=>min(z-river(x,true)-width(x,true),river(x,false)-width(x,false)-z);
const leftShelf=x=>smooth(x,-130,-123);
const hill=x=>.5+.24*cos(.45*x)+.26*cos(.81*x-.7);
// A gentle bend brings the Jeep to the pullout behind the clearing.
export const meadowRoad=x=>9.4*smooth(x,-48,-6);
export {level,river,width};
function level(x,z){
 const d=min(edge(x,z,true),edge(x,z,false));
 const distance=sqrt((x+18)**2+z*z);
 const bank=leftShelf(x)*(1-smooth(d,-.2,1.12));
 const apron=smooth(abs(z-meadowRoad(x)),1.2,2.3);
 const noise=.0065*sin(x*2.62+sin(z*2.46))+.006*sin(z*1.87);
 const knoll=sin(.123*x-.14*z)+.44*cos(.22*z+.08*x);
 const bypass=smooth(-z,1,6)*(1-smooth(-z,45,53));
 const hill=smooth(distance,75+bypass*34,105+bypass*26)*(.05*distance+knoll*2.53+2.7*cos(.125*x+2));
 const banks=(smooth(z,12.6,21)+smooth(-z,69,88))*(3.83+knoll*2.16);
 const valley=smooth(abs(x+16),62,100)*(1.45+1.38*cos(.14*x+.19*z));
 const cut=smooth(d,.2,10.8)*(1-smooth(x,64,79))*leftShelf(x);
 const gorge=max(cut,1-leftShelf(x),smooth(x,65,79));
 return (noise-.005)*apron+(max(0,hill)+banks+valley)*gorge-.82*bank;
}
// Allocate vertices along the two banks so their contours read from
// above. Spread the same mesh out under the distant mountain silhouettes.
const valleyGrid={
 x:u=>u+Math.sign(u)*.079*max(0,abs(u)-79)**2,
 z:(v,x)=>{
   const t=v/190+.5;
   const a=river(x,true),b=river(x,false),r=width(x,true),w=width(x,false);
   const edgeA=r+1.84,edgeB=w+1.84;
   if(t<.33){
     const gap=.33-t;
     return a-edgeA-140*gap-3040*gap**3;
   }
   if(t<.43)return a+edgeA*((t-.33)*20-1);
   if(t<.56)return mix(a+edgeA,b-edgeB,(t-.43)/.13);
   if(t<.66)return b+edgeB*((t-.56)*20-1);
   const gap=t-.66;
   return b+edgeB+119*gap+3300*gap**3;
 }
};
function surface(x,z,h){
 const q=hill(x*.52+cos(z*.3)),sand=C(0xffebbb);
 const spring=C(0x70dc95).lerp(C(0xe8ef9f),.5+.44*sin(.26*x+.16*z+q*3));
 spring.multiplyScalar(1.26+.32*cos(x*.2+z*.3)+.26*cos(z*.881+.35*x));
 spring.lerp(C(0x869b7b),.73*smooth(h,3,20));
 spring.lerp(sand,leftShelf(x)*(1-smooth(min(edge(x,z,false),edge(x,z,true)),-.5,.4))*.85);
 spring.lerp(sand,1-smooth(abs(z-meadowRoad(x)-.71+.14*cos(.83*x)),1.39,2.34));
 return spring;
}

function channel(scene,back,time){
 const geo=new T.PlaneGeometry(1,1,253,2),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)*213-24;
   const across=pos.getY(i)*(2*width(x,back)+3.25);
   const z=river(x,back)+across;
   geo.attributes.uv.setXY(i,x,across/(width(x,back)+.78));
   pos.setXYZ(i,x,-.156,z);
 }
 geo.computeBoundingSphere();
 const mat=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{seconds:time},
   vertexShader:`varying vec3 point;varying vec2 stream;
   void main(){point=position;stream=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
   fragmentShader:`
   varying vec3 point;uniform float seconds;varying vec2 stream;
   float h(vec2 p){
     return fract(sin(dot(p,vec2(78.13,253.2)))*17635.94);
   }
   float swirls(vec2 p){
     vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
     return mix(mix(h(a),h(a+vec2(1.,0.)),b.x),mix(h(a+vec2(0.,1.)),h(a+1.),b.x),b.y);
   }
   void main(){
     vec2 q=point.xz;vec3 dir=normalize(cameraPosition-point);
     float t=seconds*.83;
     float dist=length(cameraPosition-point);
     float slow=swirls(vec2(stream.x*.23+t*.12,stream.y*2.8));
     float v=swirls(q*vec2(1.46,6.3)+vec2(t*.96,.2*t));
     float b=swirls(q*vec2(2.22,15.)+vec2(1.3*t,v*1.7));
     float shallow=smoothstep(.49,1.19,abs(stream.y)+.09*(v-.5));
     float shine=pow(max(dot(dir.xz,vec2(.435,.9)),0.),32.);
     vec3 c=mix(vec3(.017,.156,.176),vec3(.13,.39,.34),slow);
     c=mix(c,vec3(.345,.409,.228),shallow*.81);
     float sheen=pow(1.-abs(dir.y),3.);
     c=mix(c,vec3(.49,.65,.71),sheen*(.39+.46*v));
     c+=vec3(.2,.26,.23)*(v+b-.9)*mix(.42,.12,smoothstep(22.,77.,dist));
     c+=vec3(1.,.89,.66)*smoothstep(.76,1.15,v*.45+b*.61)*(.32+1.62*shine);
     c=mix(c,vec3(1.,.69,.34),shine*.56);
     gl_FragColor=vec4(mix(c,vec3(.89,.79,.66),smoothstep(15.,148.,dist)*.85),1.);
     #include <colorspace_fragment>
   }`
 });
 add(scene,geo,mat,false,false);
}

// Interleaved ridge lines create a long valley behind the last meadow.
function ridges(scene){
 const stone=tile('assets/forest_ground_04_diff.webp');
 for(const [k,range] of [118,148,173].entries()){
   const geo=new T.PlaneGeometry(1,1,economical?242:398,economical?8:21);
   const {position:p,uv}=geo.attributes,col=[];
   for(let i=0;i<p.count;i++){
     const f=uv.getX(i),a=(f-.5)*TAU,u=uv.getY(i);
     const freq=a+1.82*k;
     const fold=cos(29*a+u*1.6)*2.3+sin(55*a-u*5)+cos(108*a+u)+cos(17*freq+u*2)*3.8;
     const r=range-21+u*27+8*sin(a*13+k)+fold;
     const high=13+k*5+11*sin(6*freq+2)+6*cos(9*freq-.33)+9*cos(13*freq)+3.7*sin(39*a+k*2);
     const y=-6+u*(10+k*5+.68*abs(high)+fold+1.9*cos(a*46-u*2.19)+1.18*sin(153*a-4*u));
     p.setXYZ(i,r*sin(a)-24,y,-r*cos(a));
     uv.setXY(i,17*f,2*u);
     C(k===0?0x4e8175:0x6e7986).lerp(C(0xffcbac),.21+.14*sin(19*freq)+.28*u).multiplyScalar(1.28+fold*.071).toArray(col,3*i);
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();
   const material=new T.MeshLambertMaterial({side:T.DoubleSide,map:stone,fog:false,vertexColors:true});
   // Blue aerial perspective and a layer of warm mist trapped in the valley.
   material.onBeforeCompile=s=>{
     s.uniforms.layer={value:k};
     s.vertexShader='varying vec3 worldHill;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       worldHill=position;`);
     s.fragmentShader='varying vec3 worldHill;uniform float layer;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       float haze=.39+.11*layer+.33*(1.-smoothstep(1.,37.,worldHill.y));
       float sunlight=pow(max(dot(normalize(worldHill-cameraPosition),normalize(vec3(-.53,.32,-1.))),0.),7.);
       vec3 sky=mix(vec3(.39,.49,.62),vec3(.86,.64,.49),sunlight*.83);
       outgoingLight=mix(outgoingLight,sky,min(haze,.95));
       #include <opaque_fragment>`);
   };
   add(scene,geo,material,false,false);
 }
}
export function meadow(scene,time,rocks){
 const weather=daylight(scene);
 ridges(scene);
 terrain(scene,-16,0,228,190,economical?1.55:1.02,level,surface,6.83,undefined,valleyGrid);
 channel(scene,false,time);channel(scene,true,time);
 const rand=seed(732771),r=(a,b)=>mix(a,b,rand());
 const ferns=[],bushes=[],palms=[],petals=[],woods=[],horizon=[],stones=[];
 for(let k=0;k<(economical?416:640);k++){
   const a=r(0,TAU),radius=r(79,112),x=radius*sin(a)-19,z=radius*cos(a);
   if(z<0&&z>-77&&(x>-76&&x<35||z>-43))continue;
   horizon.push([x,level(x,z)-.55,z,r(4,17),Math.atan2(-x,-z),rand()<.5?'#dde4cc':'#9cab9c']);
 }
 // Beyond the lens of the Jeep there is a complete forest around the
 // valley. Smaller trees recede into the mist at the head of each creek.
 const rng=seed(322972),forest=(a,b)=>mix(a,b,rng());
 for(let j=0;j<(economical?660:1470);j++){
   const x=forest(-125,97),z=forest(-115,72);
   if((x>-78&&x<52&&z>-78&&z<26)||level(x,z)<-.084)continue;
   const h=forest(6,19)+3*sin(x*.4+z*.33);
   horizon.push([x,level(x,z)-.53,z,h,Math.atan2(-x-15,-z-27)+forest(-.47,.47),j%3?'#b9d3a4':'#759680']);
 }
 treeLine(scene,horizon.filter(([x,,z])=>level(x,z)>-.1));
 for(let k=0;k<(economical?51:88);k++){
   const x=r(-88,54),z=k<10?r(14,27):r(-90,-70);
   woods.push([x,level(x,z),z,r(7,25),r(0,TAU),k%2?'#70947b':'#9bbc87']);
 }
 for(const [x,z,h] of [[-80,-16,21],[-76,-37,16],[-63,-58,15],[-60,-60,13],[29,-23,11],[26,-24,13],[30,-25,15],[35,-23,16],[-57,-8,7],[-58,-9,10],[8,15.8,12]]){
   woods.push([x,level(x,z)-.4,z,h,x,'#aeae79']);
 }
 for(let k=0;k<(economical?50:125);k++){
   const x=k%2?forest(-92,-76):forest(50,83),z=forest(-78,20);
   if(z<-35&&x<0||x>0&&(z<-19||z>2)){
     woods.push([x,level(x,z)-.34,z,forest(6.4,21),forest(0,TAU),k%3?'#83a776':'#66876e']);
   }
 }
 evergreen(scene,woods.filter(([x,,z])=>!nearRoad(x,z,3.55)&&level(x,z)>-.05&&min(edge(x,z,false),edge(x,z,true))>1.36));
 for(let k=0;k<(economical?28:72);k++){
   const x=r(-34,58),back=k%3===0;
   const z=river(x,back)+(width(x,back)+r(.05,1.3))*(k%2?1:-1);
   const s=r(.075,.261);
   stones.push([x,level(x,z)-.18,z,[s,s*r(.78,1.36),s],r(0,TAU),k%3?'#d7d3bb':'#a9ae83']);
   for(let j=0;j<2;j++)ferns.push([x+r(-.47,.55),z+r(-.66,.68),r(.25,.65),r(0,TAU),'#98ab72']);
 }
 const stone=rocks.scene.getObjectByProperty('isMesh',true);
 stone.material.roughness=.92;stone.material.metalness=0;
 batch(scene,stone.geometry,stone.material,stones.filter(([x,,z])=>!nearRoad(x,z,2.79)),true);
 for(let j=0;j<(economical?1660:3400);j++){
   const x=r(-82,36),z=r(-68,-2.65);
   const l=level(x,z);
   if(l<-.08)continue;
   const t=sin(x*.43+z*.41+sin(z*.3))+.72*sin(z*.66);
   if(t>.08)ferns.push([x,z,r(.13,.46),rand()*TAU,j%4?'#9ca853':'#988048']);
   if(t>.2&&j%2)petals.push([x,z,r(.36,.68),rand()*TAU,t>1?'#da95e1':'#ffcd68']);
 }
 for(let j=0;j<(economical?550:1120);j++){
   const x=r(-70,8),z=r(-5.07,-2.15);
   if(x>-4&&x<4.5)continue;
   ferns.push([x,z,r(.12,.44),rand()*TAU,j%4?'#677d38':'#ae8b35']);
 }
 for(const [x,z,s] of [[4.03,-4.96,.82],[-4.1,-4.75,.91],[3.58,4.17,.76],[-3.87,4.96,.75],[-18,-2.8,.68],[-47,-5,.9],[-64,-2.6,.74],[11,-4,.97]]){
   bushes.push([x,z,s,x,'#9fa355']);
   for(let j=0;j<36;j++){
     const px=x+r(-1.42,1.42),pz=z+r(-.68,.68);
     ferns.push([px,pz,r(.24,.52),rand()*TAU,'#98a353']);
     petals.push([px,pz,r(.29,.49),rand()*TAU,j%4?'#ffc858':'#d6b5ef']);
   }
 }
 for(const x of [-40,-38,18,24,31])palms.push([x,river(x,false)+(x<0?-4.71:4.38),1.38,x,'#bfbd85']);
 // Drifts of small flowers fill the edges of the open run. The track
 // in the middle remains short so the hatchlings' feet stay visible.
 const groups=[[.1,-6.17,6,.5],[-4.55,-5.86,3,1.2],[4.7,-6.1,3,1.2]];
 for(let j=0;j<81;j++)groups.push([r(-76,32),r(-61,-3),r(1,5.7),r(.21,1.03)]);
 for(const [x,z,a,b] of groups){
   const col=rand()<.41?'#c09af1':rand()<.4?'#ffdf69':'#ffe4b6';
   for(let k=0;k<(economical?26:54);k++){
     const X=x+a*(rand()+rand()-1),Z=z+b*(rand()+rand()-1),Y=level(X,Z);
     if(Y<-.04||Z>-4.94&&abs(X)<2.95)continue;
     const h=r(.102,.314)*(Z<-15?.65+1.7*max(smooth(abs(X),11,18),smooth(-Z,38,45)):1);
     if(k%3===0)ferns.push([X,Z,h*1.61,rand()*TAU,k%2?'#7d963b':'#9f9f33']);
     else petals.push([X,Z,h*1.74,rand()*TAU,col]);
   }
 }
 // Loop behind the departing families, with a clear footpath from
 // the passenger side to the center. Leave a pocket for each youngster.
 for(let j=0;j<(economical?53:113);j++){
   const x=r(-66,44),z=meadowRoad(x)+(j%3?r(3.35,16):-r(2.26,7.35));
   if(z<-2.45||(abs(x)<4&&z<11.8)||(abs(x)<10&&z<5.76))continue;
   const col=j%3?'#fed98d':'#efb9fe';
   for(let k=0;k<17;k++){
     const px=x+r(-1.26,1.26),pz=z+r(-.69,.69);
     const h=r(.168,.562);
     if(k<5)ferns.push([px,pz,h,rand()*TAU,k%2?'#9fa341':'#7f9a42']);
     else petals.push([px,pz,h,rand()*TAU,col]);
   }
 }
 const verge=([x,z])=>!nearRoad(x,z);
 fernBank(scene,time,level,ferns.filter(verge),economical?bushes.slice(0,2):bushes,economical?[]:palms.filter(verge));
 bloom(scene,time,level,petals.filter(verge));
 return weather;
}
