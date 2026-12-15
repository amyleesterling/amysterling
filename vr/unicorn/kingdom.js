import {wide,hill,trail,canopyLight} from './ranges.js?v=royal1';
import * as T from 'three';
import {V,Garden,rand,halo,TAU,texture,add,batch,C} from '../cretaceous/field.js';

const {sin,cos}=Math;
export function kingdom(scene,day,night,grass,place,low){
 const broad=wide(place),frost=place==='frost';
 const sea=place==='lagoon',cave=place==='grotto',skyland=place==='sky';
 const uniforms={day:{value:day},night:{value:night},blend:{value:0},time:{value:0}};
 function sky(lake){
   return new T.ShaderMaterial({side:lake?T.FrontSide:T.BackSide,depthWrite:lake,uniforms,defines:lake?{LAKE:1}:{},
     vertexShader:`varying vec3 point;
     void main(){point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
     fragmentShader:`varying vec3 point;uniform sampler2D day,night;uniform float time,blend;
     void main(){
       vec3 d=normalize(point-cameraPosition);
       float a=atan(d.x,-d.z);
       float u=.5+.492*sin(a*1.18);
       u=mix(u,.28,smoothstep(2.26,3.14,abs(a)));
       ${broad?'u=.5+.312*asin(sin(a));':''}
       float v=.373+asin(clamp(d.y,-1.,1.))*${broad?'1.36':'1.23'};
       if(v<.06)v=.06+.18*(1.-exp((v-.06)*4.));
       #ifdef LAKE
       vec2 p=point.xz;
       float f=sin(p.y*23.+p.x*2.+time)*sin(p.y*16.-time*1.3)+.5*sin(p.y*33.-time+.5*p.x);
       v=clamp(.301+d.y*.83+.019*f,.004,.302);u+=.003*f;
       #endif
       ${frost?`
       float skyBand=smoothstep(.58,.92,v);
       u+=skyBand*(.011*sin(14.*u+time*.33)+.004*cos(36.*u-time*.42));
       v+=skyBand*.013*sin(u*31.+time*.47);` : ''}
       vec3 daylight=texture2D(day,vec2(u,clamp(v,.003,.998))).rgb;
       ${frost?'daylight.g+=skyBand*.16*(.55+.45*sin(time*.87+u*43.));':''}
       vec3 col=mix(daylight,${sea||cave||place==='grove'||place==='court'?'daylight*vec3(.29,.44,.81)':'texture2D(night,vec2(u,clamp(v+.04,.003,.998))).rgb'},blend);
       col=mix(col,mix(${sea?'vec3(.03,.67,.73)':cave?'vec3(.02,.01,.12)':'vec3(.21,.60,1.)'},vec3(.01,.013,.074),blend),smoothstep(.88,1.2,v));
       #ifdef LAKE
       col=mix(col,vec3(.013,.24,.31),.18*(1.-blend));
       col+=vec3(1.,.9,.72)*smoothstep(1.,1.45,f)*.3;
       #endif
       gl_FragColor=vec4(col,1.);
       #include <colorspace_fragment>
     }`});
 }
 const dome=add(scene,new T.SphereGeometry(110,48,24),sky(false),false,false);
 const water=add(scene,new T.PlaneGeometry(170,170),sky(true),false,false);
 water.rotation.x=-Math.PI/2;water.position.y=skyland?-24:-.13;water.visible=!sea&&!skyland;
 if(sea)scene.fog=new T.FogExp2(0x18b3c5,.054);
 const sun=new T.DirectionalLight(0xffedce,2.7);
 sun.position.set(-7,10,1);sun.target.position.set(0,0,-5);
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.012;sun.shadow.bias=-.00025;
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.2,far:32});
 const ambient=new T.HemisphereLight(0xfffaff,0xffceb0,1.72);
 const rim=new T.DirectionalLight(0xffc6ee,2.1);rim.position.set(3,5,-12);
 scene.add(sun,sun.target,ambient,rim);
 // A turf island with a level central circuit for planted hooves.
 const height=broad?hill:(x,z)=>{
   const r=Math.hypot(x,(z+5)*1.22)+.54*sin(1.7*x+.54*z)+.36*sin(2*z);
   if(skyland&&r>6.35)return -.012-Math.pow(r-6.35,1.2)*1.65;
   return -.012+T.MathUtils.smoothstep(r,4.2,6.1)*(.25+.15*cos(3*x+z))-.95*T.MathUtils.smoothstep(r,6.25,8.2);
 };
 const land=broad?new T.PlaneGeometry(72,72,low?132:182,low?132:182):new T.PlaneGeometry(sea?54:21,sea?48:18,low?64:100,low?58:86);land.rotateX(-Math.PI/2);land.translate(0,0,-5);
 const p=land.attributes.position,colors=[];
 for(let j=0;j<p.count;j++){
   const x=p.getX(j),z=p.getZ(j);p.setY(j,sea?-.06+.045*sin(.6*x+z):height(x,z));
   const light=sea?.73:.92+.26*sin(x+cos(3*z))+.14*cos(4*x+2*z);
   if(broad){
     const path=trail(x,z),v=canopyLight(x,z,frost)*(.88+.12*sin(x*.8+cos(z))+.08*cos(x+.8*z));
     if(frost)colors.push(v-.26*path,v-.19*path,1);
     else colors.push(.76*v+1.8*path,1.05*v+.26*path,.87*v+.63*path);
   }else colors.push(.83*light,1.15*light,.93*light);
 }
 land.setAttribute('color',new T.Float32BufferAttribute(colors,3));land.computeVertexNormals();
 grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(broad?23:sea?17:7,broad?23:sea?15:6);grass.anisotropy=4;
 add(scene,land,new T.MeshStandardMaterial({color:sea?0x77dbe8:cave?0x9483f7:0xffffff,map:grass,vertexColors:true,bumpMap:grass,bumpScale:.035}));
 const flowers=new Garden(),leaves=new Garden(),dust=[],hues=['#ff9dba','#fff4de','#f6bfff','#9c88ff','#ffcd59'];
 for(let i=0;i<(broad?(low?440:900):low?740:1450);i++){
   const near=!broad||i%3,rad=near?7:24;
   const x=rand(-rad,rad),z=rand(-rad,rad)-5,y=height(x,z);
   if(broad&&trail(x,z)>.6)continue;
   if(frost){if(i%6===0)dust.push(x,y+.04,z);continue}
   if(y<-.06)continue;
   const edge=T.MathUtils.smoothstep(Math.hypot(x,(z+5)*1.18),3.45,4.8);
   const h=rand(.05,.14)+rand(.06,.33)*edge,base=V(x,y-.008,z);
   for(let j=0;j<(low?3:5);j++)leaves.blade(base,j*2.4,h*.73,h*rand(.34,.94),h*.21,h*.057,'#295631','#9bce5a',3);
   if(i%2||(!edge&&i%5))continue;
   const top=V(x,y+h,z);leaves.stem(base,top,.006,.003,'#49846b','#aacd68',4);
   const color=hues[Math.floor(4.99*(.5+.5*sin(x*2+cos(z)+rand(-1,1))))];
   for(let j=0;j<6;j++)flowers.blade(top,j*TAU/6,.048+h*.11,h*.073,.026,.029,'#ffbe38',color,4);
   if(i%4===0)dust.push(x,y+h+.03,z);
 }
 if(!frost){leaves.build(scene).visible=!sea;flowers.build(scene,false,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x38152e})).visible=!sea;}
 const points=new T.BufferGeometry();points.setAttribute('position',new T.Float32BufferAttribute(dust,3));
 const glow=new T.Points(points,new T.PointsMaterial({size:.39,map:halo([[0,1],[.28,.37],[1,0]]),color:0xffc8fd,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 scene.add(glow);
 const motes=new T.Points(points.clone(),new T.PointsMaterial({map:halo([[0,1],[.32,.87],[1,0]]),size:.053,transparent:true,depthWrite:false,color:0xffefaf}));
 scene.add(motes);
 const coords=motes.geometry.attributes.position;
 const color=new T.Color(),mix=(obj,a,b,u)=>obj.color.set(a).lerp(color.set(b),u);
 return (t,blend,eye)=>{
   dome.position.copy(eye);uniforms.time.value=t;uniforms.blend.value=blend;
   if(frost)uniforms.blend.value=0;
   mix(sun,0xffeaca,0xa2bdff,blend);mix(ambient,0xe9faff,0x859bec,blend);
   ambient.groundColor.set(0xffdbbf).lerp(color.set(0x8055b0),blend);
   sun.intensity=2.7-1.5*blend;ambient.intensity=1.56-.3*blend;rim.intensity=1.84+.57*blend;
   if(frost){ambient.intensity=1.72;rim.color.set(0x82e8ff)}
   glow.material.opacity=sea?0:.14+blend*.8;
   for(let j=0;j<coords.count;j++){
     const f=j*3;
     coords.setXYZ(j,dust[f]+.33*sin(t*.5+j),dust[f+1]+.24+.96*(1+sin(j*7+t*.63)),dust[f+2]+.24*cos(t*.48+j));
   }
   coords.needsUpdate=true;
 };
}

// Volumetric placement of soft, shaded cloudlets. The billows expand away
// from the hooves as a unicorn breaks through the bank.
export function cloud(scene){
 const map=texture(256,256,c=>{
   for(let j=0;j<58;j++){
     const a=rand(0,TAU),r=rand(0,69),x=128+r*sin(a),y=128+r*cos(a);
     const g=c.createRadialGradient(x,y,1,x,y,rand(28,58));
     const hue=y<120?'255,253,255':'202,188,255';
     g.addColorStop(0,'rgba('+hue+',.75)');g.addColorStop(.65,'rgba('+hue+',.37)');g.addColorStop(1,'rgba('+hue+',0)');
     c.fillStyle=g;c.fillRect(0,0,256,256);
   }
 });
 const stars=new T.BufferGeometry(),p=new Float32Array(96*3);
 stars.setAttribute('position',new T.BufferAttribute(p,3));
 const sparkle=new T.Points(stars,new T.PointsMaterial({map:halo([[0,1],[.43,.91],[1,0]]),color:0xffeaa0,transparent:true,depthWrite:false,size:.057,blending:T.AdditiveBlending}));
 sparkle.frustumCulled=false;scene.add(sparkle);
 const bits=Array.from({length:13},(_,j)=>{
   const m=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));
   scene.add(m);return {m,x:sin(j*2.4),z:cos(j*2.4),r:rand(.47,1.24),h:rand(.14,.85)};
 });
 return (pos,age,night)=>{
   const u=T.MathUtils.smoothstep(age,0,.52),fade=1-T.MathUtils.smoothstep(age,.88,2.15);
   sparkle.visible=u*fade>.005;
   if(sparkle.visible){
     sparkle.material.opacity=u*fade;
     for(let j=0;j<96;j++){
       const r=(.46+.63*age)*(.48+.7*(j%7)/7);
       p[3*j]=pos.x+r*sin(j*2.4);p[3*j+2]=pos.z+r*cos(j*2.4);
       p[3*j+1]=.16+age*(1.8+.7*sin(j*17))-.68*age*age;
     }
     stars.attributes.position.needsUpdate=true;
   }
   for(const {m,x,z,r,h} of bits){
     m.visible=u*fade>.002;if(!m.visible)continue;
     m.position.set(pos.x+x*r*(.62+.42*age),h*u+.15*age,pos.z+z*r*(.52+.39*age));
     m.scale.setScalar((.81+r*.76)*(.41+.59*u));
     m.material.opacity=.74*u*fade;m.material.color.setScalar(1-.42*night);
   }
 };
}
