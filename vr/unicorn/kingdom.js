import {softGrass} from './boughs.js?v=garden4';
import {meadowHeight} from './trails.js?v=silk8';
import {wide,hill,trail,canopyLight} from './ranges.js?v=fjord12';
import * as T from 'three';
import {V,Garden,rand,halo,TAU,texture,add,batch,C} from '../cretaceous/field.js';

const {sin,cos}=Math;
export function kingdom(scene,day,night,grass,place,low,reverse,custom=false){
 const shore=place==='shore',meadow=place==='meadow'||shore;
 const broad=wide(place),frost=place==='frost';
 const sea=place==='lagoon',cave=place==='grotto',skyland=place==='sky';
 const uniforms={reverseView:{value:reverse||day},day:{value:day},night:{value:night},blend:{value:0},time:{value:0}};
 function sky(lake){
   return new T.ShaderMaterial({side:lake?T.FrontSide:T.BackSide,depthWrite:lake,uniforms,defines:lake?{LAKE:1}:{},
     vertexShader:`varying vec3 point;
     void main(){point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
     fragmentShader:`varying vec3 point;uniform sampler2D day,reverseView,night;uniform float time,blend;
     ${frost?`
     // Stereographic cap above the photographed horizon, continuous
     // across north and overhead, even when looking up from the ridge.
     vec3 winterSky(vec3 d,float t){
       vec2 p=d.xz/(1.+max(0.,d.y));
       float c=sin(6.9*p.x+.21*t)+.33*sin(p.y*16.+p.x*13.-.27*t);
       float bend=p.y+.133*c-.04*sin(14.*p.y+.38*t)+.17;
       float fold=.53+.41*sin(p.x*94.+c*6.+.75*t)*cos(p.x*37.+p.y*19.-.61*t);
       float curtain=exp(-abs(bend)*10.3)*(.61+.34*fold);
       float glow=exp(-abs(bend-.18)*7.4);
       vec3 haze=mix(vec3(.008,.016,.09),vec3(.009,.067,.194),min(1.,length(p)*1.5));
       vec2 stars=p*113.,seed=floor(stars);
       vec3 h=fract(seed.xyx*vec3(.1031,.103,.0973));
       h+=dot(h,h.yzx+33.33);
       h=fract((h.xxy+h.yzz)*h.zyx);
       float radius=length(fract(stars)-(.14+.72*h.xy));
       float blur=max(.03,fwidth(stars.x));
       float gleam=(1.-smoothstep(.018,.049+blur,radius))*.52*step(.837,h.z)*min(1.,.11/blur);
       return haze+vec3(.41,.67,.97)*gleam*(.84+.13*cos(2.*t+7.*h.y))+
        vec3(.042,.51,.399)*curtain+vec3(.096,.018,.196)*glow;
     }` : ''}
     // A periodic overlap for moonrise. The daytime views use two distinct hemispheres.
     vec3 panel(sampler2D tex,float a,float v){
       float u=fract(a*.159154943+.5), x=u*.924+.038;
       vec2 dx=vec2(dFdx(u),dFdx(v)),dy=vec2(dFdy(u),dFdy(v));
       dx.x=.924*(dx.x-round(dx.x));dy.x=.924*(dy.x-round(dy.x));
       vec3 center=textureGrad(tex,vec2(x,v),dx,dy).rgb;
       if(u<.041)return mix(textureGrad(tex,vec2(x+.924,v),dx,dy).rgb,center,smoothstep(-.041,.041,u));
       if(u>.959)return mix(center,textureGrad(tex,vec2(x-.924,v),dx,dy).rgb,smoothstep(.959,1.041,u));
       return center;
     }
     void main(){
       vec3 d=normalize(point-cameraPosition);
       float a=atan(d.x,-d.z);
       float pitch=asin(clamp(d.y,-1.,1.));
       float horizon=${shore?'.255':meadow?'.338':sea?'.43':skyland?'.4':'.345'};
       float v=horizon+pitch*${shore?'1.38':meadow?'1.38':broad?'1.17':'.92'};
       #ifdef LAKE
       vec2 p=point.xz;
       float farFade=smoothstep(.022,.16,-d.y);
       float f=(sin(p.y*7.+p.x*2.+time)*sin(p.y*5.-time*1.3)+.5*sin(p.y*13.-time+.5*p.x))*farFade;
       v=horizon+pitch*.88+.015*f;a+=.005*f;
       #endif
       float h=clamp(v,.008,.993);
       ${frost?`
       float skyBand=smoothstep(.56,.9,v);
       a+=skyBand*(.04*sin(6.*a+time*.33)+.01*cos(18.*a-time*.42));
       h+=skyBand*.013*sin(a*14.+time*.47);` : ''}
       float side=abs(a);
       float opposite=a-(a<0.?-3.14159265:3.14159265);
       float spread=${meadow?'.054':'.082'};
       vec3 daylight=side>1.73?vec3(0.):texture2D(day,vec2(.5+a*.288+spread*sin(2.*a),h)).rgb;
       if(side>1.42){
         vec3 behind=texture2D(reverseView,vec2(.5+opposite*.288+.054*sin(2.*opposite),h-${shore?'(-.009)':meadow?'.033':'.0'})).rgb;
         daylight=mix(daylight,behind,smoothstep(1.42,1.73,side));
       }
       ${frost?'daylight.g+=skyBand*.16*(.55+.45*sin(time*.87+a*16.));':''}
       vec3 col=mix(daylight,${skyland?'panel(night,a,h)':meadow?'daylight*vec3(.095,.195,.43)+.21*panel(night,a,h)*smoothstep(.47,.82,h)':'daylight*vec3(.29,.44,.81)'},blend);
       col=mix(col,mix(${frost?'winterSky(d,time)':sea?'vec3(.03,.67,.73)':cave?'vec3(.02,.01,.12)':'vec3(.21,.60,1.)'},vec3(.01,.013,.074),blend),smoothstep(.85,1.,v));
       #ifdef LAKE
       col=mix(col,mix(vec3(.013,.24,.31),vec3(.006,.039,.10),blend),smoothstep(.02,.44,-d.y)*.73);
       col+=vec3(1.,.9,.72)*smoothstep(1.,1.45,f)*.22;
       #endif
       gl_FragColor=vec4(col,1.);
       #include <colorspace_fragment>
     }`});
 }
 const dome=add(scene,new T.SphereGeometry(110,48,24),sky(false),false,false);
 dome.renderOrder=-1000;
 const water=add(scene,new T.PlaneGeometry(680,680),sky(true),false,false);
 water.rotation.x=-Math.PI/2;water.position.y=skyland?-24:-.13;water.visible=!sea&&!shore&&!skyland&&!cave;
 if(sea)scene.fog=new T.FogExp2(0x159db7,.033);
 const sun=new T.DirectionalLight(0xffedce,2.7);
 sun.position.set(-7,10,1);sun.target.position.set(0,0,-5);
 sun.castShadow=true;sun.shadow.mapSize.set(low?1024:2048,low?1024:2048);sun.shadow.normalBias=.006;sun.shadow.bias=-.00025;
 Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.3,far:68});
 const ambient=new T.HemisphereLight(0xfffaff,0xffceb0,1.72);
 const rim=new T.DirectionalLight(0xffc6ee,2.1);rim.position.set(3,5,-12);
 scene.add(sun,sun.target,ambient,rim);
 const animateField=custom?null:lawnFlowers();
 function lawnFlowers(){
 // A turf island with a level central lawn for planted hooves.
 const height=broad?hill:(x,z)=>{
   const r=Math.hypot(x,(z+5)*1.22)+.54*sin(1.7*x+.54*z)+.36*sin(2*z);
   if(meadow)return meadowHeight(x,z);
   if(skyland&&r>6.35)return -.012-Math.pow(r-6.35,1.2)*1.65;
   return -.012+T.MathUtils.smoothstep(r,4.2,6.1)*(.25+.15*cos(3*x+z))-.95*T.MathUtils.smoothstep(r,6.25,8.2);
 };
 const land=broad?new T.PlaneGeometry(72,72,low?132:182,low?132:182):new T.PlaneGeometry(meadow?44:21,meadow?44:18,low?64:100,low?58:86);land.rotateX(-Math.PI/2);land.translate(0,0,-5);
 const p=land.attributes.position,colors=[];
 for(let j=0;j<p.count;j++){
   const x=p.getX(j),z=p.getZ(j);p.setY(j,height(x,z));
   const light=.92+.26*sin(x+cos(3*z))+.14*cos(4*x+2*z);
   if(broad){
     const path=trail(x,z),v=canopyLight(x,z,frost)*(.88+.12*sin(x*.8+cos(z))+.08*cos(x+.8*z));
     if(frost)colors.push(v-.26*path,v-.19*path,1);
     else colors.push(.76*v+1.8*path,1.05*v+.26*path,.87*v+.63*path);
   }else colors.push(.83*light,1.15*light,.93*light);
 }
 land.setAttribute('color',new T.Float32BufferAttribute(colors,3));land.computeVertexNormals();
 grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(broad?23:meadow?16:7,broad?23:meadow?16:6);grass.anisotropy=4;
 add(scene,land,new T.MeshStandardMaterial({color:cave?0x706ad9:skyland?0xb6f4ac:0xffffff,map:grass,vertexColors:true,bumpMap:grass,bumpScale:.035}));
 const flowers=new Garden(),leaves=new Garden(),dust=[],patches=[],hues=place==='hollow'?['#fff099','#ffc342','#ff8aa3','#fff9d9','#ffb941']:['#ff9dba','#fff4de','#f6bfff','#9c88ff','#ffcd59'];
 for(let i=0;i<(broad?(low?440:900):low?740:1450);i++){
   const near=!broad||i%3,rad=meadow?(i%3?8:15):near?7:24;
   const x=rand(-rad,rad),z=rand(-rad,rad)-5,y=height(x,z);
   if(broad&&trail(x,z)>.6)continue;
   if(frost){if(i%6===0)dust.push(x,y+.04,z);continue}
   if(y<-.06)continue;
   const edge=T.MathUtils.smoothstep(Math.hypot(x,(z+5)*1.18),3.45,4.8);
   const h=rand(.05,.14)+rand(.06,.33)*edge,base=V(x,y-.008,z);
   if(!cave)patches.push([x,y,z,h*(edge>.6?1.52:1.05)]);
   for(let j=0;j<(low?2:4);j++)leaves.blade(base,j*2.4,h*.73,h*rand(.34,.94),h*.21,h*.057,cave?'#136085':'#295631',cave?'#70eedb':'#9bce5a',3);
   if(i%2||(!edge&&i%5))continue;
   const top=V(x,y+h,z);leaves.stem(base,top,.006,.003,'#49846b','#aacd68',4);
   const color=hues[Math.floor(4.99*(.5+.5*sin(x*2+cos(z)+rand(-1,1))))];
   for(let j=0;j<6;j++)flowers.blade(top,j*TAU/6,.048+h*.11,h*.073,.026,.029,'#ffbe38',color,4);
   if(i%4===0)dust.push(x,y+h+.03,z);
 }
 const breeze=patches.length?softGrass(scene,patches,low):null;
 if(!frost){
   leaves.build(scene);
   flowers.build(scene,false,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,emissive:cave?0x984ebb:0x38152e}));
 }
 const points=new T.BufferGeometry();points.setAttribute('position',new T.Float32BufferAttribute(dust,3));
 const glow=new T.Points(points,new T.PointsMaterial({size:.39,map:halo([[0,1],[.28,.37],[1,0]]),color:0xffc8fd,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 scene.add(glow);
 const motes=new T.Points(points.clone(),new T.PointsMaterial({map:halo([[0,1],[.32,.87],[1,0]]),size:.053,transparent:true,depthWrite:false,color:0xffefaf}));
 scene.add(motes);
 const coords=motes.geometry.attributes.position;
 return (t,blend)=>{
   breeze?.(t);
   glow.material.opacity=.14+blend*.8;
   for(let j=0;j<coords.count;j++){
     const f=j*3;
     coords.setXYZ(j,dust[f]+.33*sin(t*.5+j),dust[f+1]+.24+.96*(1+sin(j*7+t*.63)),dust[f+2]+.24*cos(t*.48+j));
   }
   coords.needsUpdate=true;
 };
 }

 const color=new T.Color(),mix=(obj,a,b,u)=>obj.color.set(a).lerp(color.set(b),u);
 return (t,blend,eye)=>{
   dome.position.copy(eye);water.position.x=eye.x;water.position.z=eye.z;uniforms.time.value=t;uniforms.blend.value=blend;
   if(frost)uniforms.blend.value=0;
   mix(sun,0xffeaca,0xa2bdff,blend);mix(ambient,0xe9faff,0x859bec,blend);
   ambient.groundColor.set(0xffdbbf).lerp(color.set(0x8055b0),blend);
   sun.intensity=2.7-1.5*blend;ambient.intensity=1.56-.3*blend;rim.intensity=1.84+.57*blend;
   if(frost){ambient.intensity=1.72;rim.color.set(0x82e8ff)}
   // Snap the directional light to texels to keep penumbrae steady on long walks.
   const snap=v=>Math.round(v*sun.shadow.mapSize.x/24)*24/sun.shadow.mapSize.x;
   sun.target.position.set(snap(eye.x),snap(eye.y-1.6),snap(eye.z));
   sun.position.copy(sun.target.position);sun.position.x-=14;sun.position.y+=20;sun.position.z+=12;
   if(shore){rim.color.set(0x9ff6ff);ambient.groundColor.lerp(color.set(0xa4e6f9),.34)}
   animateField?.(t,blend);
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
