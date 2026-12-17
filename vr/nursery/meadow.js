import * as T from 'three';
import {fernTurn} from './fern-turn.js?v=coast2';
import {airlight,openings} from './meadow-airlight.js?v=ginkgo1';
import {ridges} from './highlands.js?v=coast2';
import {add,batch,V,C,TAU,smooth,mix} from '../cretaceous/field.js';
import {seed,bloom,fernBank,economical,daylight,tile} from './landscape.js?v=coast2';
import {nearRoad,ground as level} from './meadow-path.js?v=roost1';
import {river,width,meadowRoad,waterY} from './meadow-basin.js?v=roost1';
import {grassland} from './meadow-land.js?v=coast2';
import {plantValley} from './meadow-groves.js?v=coast2';
import {tide} from './island-sea.js?v=ginkgo1';
import {sunbreak} from './sunbreak.js?v=coast2';
import {sunHaze} from './meadow-sun.js?v=coast2';
import {roots,riverside} from './meadow-floor-plants.js?v=coast2';
import {springZ,tributary,span} from './cascade-site.js?v=roost1';
import {flowerBank} from './wildflowers.js?v=coast2';
export {level,river,width,meadowRoad};
export {streamMargin} from './meadow-basin.js?v=roost1';

const {abs,sin,cos,min,max}=Math;

// Both arms are cut into the same ground as the Jeep. Continue the
// channel past the forest so its end can't be seen from high up.
function channel(scene,back,time,branch=false){
 const geo=new T.PlaneGeometry(1,1,branch?97:economical?1056:2000,economical?1:2),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
   if(branch){
     const z=(pos.getX(i)+.5)*59+springZ-4;
     const w=max(1,span(z)),across=pos.getY(i)*(2*w+4.4);
     geo.attributes.uv.setXY(i,z,across/(w+.78));
     pos.setXYZ(i,tributary(z)+across,waterY-.014,z);
     continue;
   }
   const x=pos.getX(i)*1500,w=width(x,back);
   const across=pos.getY(i)*(2*w+9.5);
   const z=river(x,back)+across;
   geo.attributes.uv.setXY(i,x,across/(w+.78));
   pos.setXYZ(i,x,waterY,z);
 }
 geo.computeBoundingSphere();
 const mat=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{seconds:time,haze:{value:scene.fog.density}},
   vertexShader:`varying vec3 point;varying vec2 stream;
   void main(){point=position;stream=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
   fragmentShader:airlight+`
   varying vec3 point;uniform float seconds,haze;varying vec2 stream;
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
     float slow=swirls(vec2(stream.x*.064+t*.067,stream.y*2.68));
     float ripple=swirls(q*vec2(.31,1.19)+vec2(t*.44+slow,.29*t));
     float v=swirls(q*vec2(1.46,6.3)+vec2(t*.96,.2*t));
     float b=swirls(q*vec2(2.22,15.)+vec2(1.3*t,v*1.7));
     float nearness=1.-smoothstep(14.,154.,dist);
     float wave=(ripple-.5)*.31+(v+b-1.)*nearness;
     float shallow=smoothstep(.56,1.1,abs(stream.y)+.075*wave+.13*(slow-.5));
     float shine=pow(max(dot(dir.xz,vec2(.465,.885)),0.),32.);
     vec3 c=mix(vec3(.009,.131,.157),vec3(.046,.341,.34),slow);
     c=mix(c,vec3(.316,.409,.218),shallow*.85);
     float sheen=pow(max(0.,1.-abs(dir.y)+.16*wave),3.);
     c=mix(c,vec3(.49,.65,.71),clamp(sheen*(.5+.23*ripple),0.,.9));
     c+=vec3(.187,.25,.24)*wave*.41;
     c+=vec3(1.,.89,.66)*smoothstep(.69,1.12,.49+wave*.61)*(.36+1.73*shine);
     c=mix(c,vec3(1.,.69,.34),shine*.56);
     gl_FragColor=vec4(throughAir(c,dist,facingDawn(-dir),point.y),1.);
     #include <colorspace_fragment>
   }`
 });
 add(scene,geo,mat,false,false).name=branch?'Spring run':back?'North fork':'South fork';
}

// In the headset the river pebbles are usually only a few pixels wide.
// Keep their scale, rough outline, stone colour and ground contact without
// multiplying the whole 3D scan by every pebble in the valley.
function riverStone(){
 const g=new T.IcosahedronGeometry(1,1);
 const {position:p,normal:n}=g.attributes;
 const dir=V();
 for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
   const k=1+.12*cos(5.1*x+2*z)*sin(5*y-1.7*z);
   p.setXYZ(j,1.11*x*k,.726*y*k+.04,1.63*z*k);
   dir.set(.9*x,1.38*y,.61*z).normalize();
   n.setXYZ(j,dir.x,dir.y,dir.z);
 }
 g.computeBoundingSphere();
 return {geometry:g,material:new T.MeshLambertMaterial({map:tile('assets/mossy-rock.webp')})};
}

export function meadow(scene,time,rocks,wide=true){
 const weather=daylight(scene,false,wide);
 if(wide){scene.fog.color.setHex(0xc8c3b8);scene.fog.density=.00192}
 const landscape=plantValley(scene,time);
 const falls=sunbreak(scene,time);
 const mist=sunHaze(scene,time);
 const horizon=ridges(scene,wide);
 channel(scene,false,time);channel(scene,true,time);channel(scene,true,time,true);
 // Keep the foreground of the farewell walk hand-planted.
 const rand=seed(732771),r=(a,b)=>mix(a,b,rand());
 const ferns=[],bushes=[],palms=[],petals=[],stones=[];
 for(let k=0;k<(economical?28:72);k++){
   const x=r(-34,58),back=k%3===0;
   const z=river(x,back)+(width(x,back)+r(.05,1.3))*(k%2?1:-1);
   const s=r(.075,.261);
   stones.push([x,level(x,z)-.18,z,[s,s*r(.78,1.36),s],r(0,TAU),k%3?'#d7d3bb':'#a9ae83']);
   for(let j=0;j<2;j++)ferns.push([x+r(-.47,.55),z+r(-.66,.68),r(.25,.65),r(0,TAU),'#98ab72']);
 }
 const bank=wide?flowerBank(scene,time):null;
 const detail=riverside(scene,time,stones,bank?.margin);
 const stone=rocks?rocks.scene.getObjectByProperty('isMesh',true):riverStone();
 if(rocks){stone.material.roughness=.92;stone.material.metalness=0}
 batch(scene,stone.geometry,stone.material,stones.filter(([x,,z])=>!nearRoad(x,z,2.79)),true).name='River pebbles';
 const boulders=batch(scene,stone.geometry,stone.material,detail.far);
 boulders.name='Tumbled basalt';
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
 for(const x of [-70.2,-68.1,18,24,31])palms.push([x,river(x,false)+(x<0?-4.71:4.38),x<0?1.07:1.38,x,'#bfbd85']);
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
 // Tall tufts use the same moving clearance as the flowers. Remove the
 // old crossed flower sprays here, including their baked ground shadows.
 const verge=([x,z])=>!nearRoad(x,z)&&!(wide&&abs(x)<12.5&&z> -9.4&&z<6.33);
 const vergeFerns=ferns.filter(verge),vergePetals=petals.filter(verge);
 const bend=wide?fernTurn(scene,time):null;
 const shade=roots(bank?vergeFerns.concat(bank.roots):vergeFerns,vergePetals,stones,palms,detail.cover,bend);
 const land=grassland(scene,landscape.shadows,shade);
 fernBank(scene,time,level,vergeFerns,(economical?bushes.slice(0,2):bushes).filter(verge),economical?[]:palms.filter(verge),openings);
 bloom(scene,time,level,vergePetals,openings);
 function update(eye,xr,renderer){
   weather(eye,xr,renderer);landscape.update(eye);land.update(eye);horizon(eye);falls(eye);
   detail.update(eye);mist(eye);bend?.update(eye);
   if(bank)bank.mesh.visible=eye.x*eye.x+eye.z*eye.z<(economical?24*24:45*45);
   boulders.visible=abs(eye.z+96)<163&&abs(eye.x-39)<151;
 }
 if(bank)update.brush=bank.follow;
 let island=false;
 update.expand=()=>{
   if(island)return;
   land.extend();landscape.extend();tide(scene,time);
   island=true;
 };
 return update;
}
