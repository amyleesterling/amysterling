import {wide} from './ranges.js?v=rooted57';
import * as T from 'three';
import {rand,halo,TAU,texture,add} from '../cretaceous/field.js';

const {sin,cos}=Math;
export function kingdom(scene,day,night,place,low,reverse){
 const palace=place==='palace';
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
       float horizon=${palace?'.385':shore?'.255':meadow?'.338':sea?'.43':skyland?'.4':'.345'};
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
       ${palace?`
       // The distant lake is below eye level. Ease the panorama around
       // the side ridges rather than cutting the view at the corner.
       float u=.5+.286*asin(.986*d.x/max(.001,length(d.xz)))+.049*d.x;
       daylight=texture2D(day,vec2(u,h)).rgb;
       #ifdef LAKE
       vec2 q=point.xz+time*.9;
       float sparkle=sin(q.y*2.75+q.x*.62)*sin(q.y*4.56+sin(q.x*.3))+.25*sin(q.x+q.y*9.);
       daylight+=vec3(.034,.12,.16)*sparkle*farFade;
       #endif`:''}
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
 water.rotation.x=-Math.PI/2;water.position.y=palace?-41:skyland?-24:-.13;water.visible=!sea&&!shore&&!skyland&&!cave;
 if(sea)scene.fog=new T.FogExp2(0x159db7,.033);
 const sun=new T.DirectionalLight(0xffedce,2.7);
 sun.position.set(-7,10,1);sun.target.position.set(0,0,-5);
 sun.castShadow=true;sun.shadow.mapSize.set(low?1024:2048,low?1024:2048);sun.shadow.normalBias=.006;sun.shadow.bias=-.00025;
 Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.3,far:68});
 const ambient=new T.HemisphereLight(0xfffaff,0xffceb0,1.72);
 const rim=new T.DirectionalLight(0xffc6ee,2.1);rim.position.set(3,5,-12);
 scene.add(sun,sun.target,ambient,rim);
 const color=new T.Color(),mix=(obj,a,b,u)=>obj.color.set(a).lerp(color.set(b),u);
 return (t,blend,eye)=>{
   dome.position.copy(eye);water.position.x=eye.x;water.position.z=eye.z;uniforms.time.value=t;uniforms.blend.value=blend;
   if(frost)uniforms.blend.value=0;
   mix(sun,0xffeaca,0xa2bdff,blend);mix(ambient,0xe9faff,0x859bec,blend);
   ambient.groundColor.set(0xffdbbf).lerp(color.set(0x8055b0),blend);
   sun.intensity=2.7-1.5*blend;ambient.intensity=1.56-.3*blend;rim.intensity=1.84+.57*blend;
   if(palace){
     const room=T.MathUtils.smoothstep(-eye.z,17.4,23.5)*(1-T.MathUtils.smoothstep(-eye.z,37,44));
     ambient.intensity=1.21-.42*room-.63*blend;
     sun.intensity=2.84-2.16*blend;
     rim.intensity=(1.28-.56*room)*(1-.48*blend);
     ambient.groundColor.set(0xcda998).lerp(color.set(0x654d89),blend);
     rim.color.set(0xffdae1).lerp(color.set(0x85a5fd),blend);
   }
   if(place==='grove'){
     ambient.intensity=1.33-.27*blend;
     ambient.groundColor.lerp(color.set(0xc6c981),.43*(1-blend));
     sun.intensity=3.32-2.15*blend;
     rim.intensity=1.32+.51*blend;
   }
   if(frost){ambient.intensity=1.72;rim.color.set(0x82e8ff)}
   // Snap the directional light to texels to keep penumbrae steady on long walks.
   const snap=v=>Math.round(v*sun.shadow.mapSize.x/24)*24/sun.shadow.mapSize.x;
   sun.target.position.set(snap(eye.x),snap(eye.y-1.6),snap(eye.z));
   sun.position.copy(sun.target.position);sun.position.x-=14;sun.position.y+=20;sun.position.z+=12;
   if(shore){rim.color.set(0x9ff6ff);ambient.groundColor.lerp(color.set(0xa4e6f9),.34)}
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
