// A spring-fed falls above the clearing. The pond, lip, dropping sheets
// and aerated surface are one strip. UVs below the brink measure time
// in free fall, so the foam trails lengthen as the water accelerates.
import * as T from 'three';
import {add,smooth,mix,TAU} from '../cretaceous/field.js';
import {seed,economical} from './landscape.js?v=ginkgo1';
import {lip,springX,springZ,drop,bed,pool} from './cascade-site.js?v=roost1';
import {escarpment} from './cascade-rock.js?v=ginkgo1';
import {waterY} from './meadow-basin.js?v=roost1';
const {sin,cos,max,min,abs,sqrt}=Math;
const flight=sqrt(2*(drop-waterY-.052)/9.81);

function curtains(){
 const pos=[],coord=[],indices=[];
 const cols=economical?38:84,rows=economical?19:32,above=16,below=6;
 for(let j=-above;j<=rows+below;j++){
   const b=max(0,-j/above)*35;
   for(let i=0;i<=cols;i++){
     const u=i/cols,s=u*2-1,k=pos.length/3;
     let x=bed(b)+(max(0,pool(b))+.59)*s;
     const t=mix(-b*.32,min(1,j/rows)*flight,smooth(j,-.5,0));
     const fall=max(0,t)/flight;
     const splash=max(0,(j-rows)/below);
     const drift=fall**2;
     const flow=2.97+.29*sin(s*7.31)+.177*sin(s*27.9)+.13*cos(s*76);
     const speed=flow*max(0,t);
     let z=lip(x)-b+speed;
     x+=(-.34+.65*s+.26*sin(25*s+fall*5))*drift;
     const y=drop-.5*9.81*max(0,t)**2+
       (.019*sin(49*s-t*4)+.052*cos(17*s+t*4))*(1-splash);
     pos.push(x+3.19*s*splash,y-.027*splash,z+splash*3.9);
     coord.push(s,t+splash*.67,splash);
     if(i&&j!==-above)indices.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('current',new T.Float32BufferAttribute(coord,3));
 geo.setIndex(indices);geo.computeBoundingSphere();
 return geo;
}
const noise=`
 uniform sampler2D grain;
 float n(vec2 p){return texture2D(grain,(p+.5)/256.).r;}
`;
const vertex=`
 attribute vec3 current;
 varying vec3 water,site;
 uniform float seconds;
 void main(){
   water=current;site=position;
   float t=max(current.y,0.);
   float a=smoothstep(0.,1.,t)*(1.-smoothstep(0.,.5,current.z));
   site.z+=a*(.11*sin(21.*current.x+7.*(t-seconds))+.076*sin(62.*current.x-5.1*t+5.1*seconds));
   gl_Position=projectionMatrix*viewMatrix*vec4(site,1.);
 }`;
const fragment=`
 varying vec3 water,site;
 uniform float seconds;
 ${noise}
 void main(){
   float s=water.x,t=water.y,life=t-seconds;
   float face=smoothstep(-.46,.31,t);
   float spray=smoothstep(.81,2.31,t);
   float base=water.z;
   float crossflow=n(vec2(s*22.,t*5.4-life*1.6))-.5;
   float u=s+.049*crossflow+.017*sin(t*7.+s*17.);
   float vein=n(vec2(37.*u,12.));
   float trail=n(vec2(72.*u+1.5*crossflow,life*3.4));
   float grit=n(vec2(175.*u,life*14.6));
   float core=.4+.51*vein+.24*trail;
   float curtain=smoothstep(-.039,.031,min(.926-abs(u),
            min(abs(u-.449)-.079,abs(u+.724)-.113))+.047*(trail-.5));
   float ends=mix(1.,curtain,smoothstep(-1.24,-.11,t));
   float foam=core+.33*spray+.28*grit-.39+.21*(vein-.5);
   vec3 v=cameraPosition-site;
   float dist=length(v);
   float chop=n(vec2(site.x*.69,site.z*2.1-seconds*.79)+.5*crossflow);
   vec3 pond=mix(vec3(.018,.127,.145),vec3(.46,.603,.649),
                .26*chop+.55*pow(1.-abs(v.y/dist),2.));
   vec3 waterlit=mix(vec3(.055,.202,.238),vec3(.892,.974,1.),
                     smoothstep(.12,.92,foam));
   vec3 color=mix(pond,waterlit,face);
   float boil=smoothstep(.19,.63,trail*.31+grit*.39+.38*chop+.36*spray-.63*base);
   color=mix(color,vec3(.84,.909,.881),boil*(.11+.69*base));
   float opacity=mix(.89,.31+.484*trail+.22*grit,face);
   opacity*=mix(ends,1.,smoothstep(0.,.27,base))*(1.-smoothstep(.06,.97,base));
   color=mix(color,vec3(.635,.716,.728),1.-exp(-dist*.0018));
   if(opacity<.03)discard;
   gl_FragColor=vec4(color,opacity);
   #include <colorspace_fragment>
 }`;
function clouds(){
 const geo=new T.BufferGeometry(),p=[],rand=[],idx=[],random=seed(95642);
 for(let j=0;j<(economical?29:63);j++){
   const x=(random()-.5)*11+springX;
   const y=random(),z=lip(x)+5.52+3.54*random();
   const rad=.86+4.34*random(),phase=random(),start=j*4;
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     p.push(x,y,z);rand.push(u,v,rad,phase);
   }
   idx.push(start,start+1,start+2,start,start+2,start+3);
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('puff',new T.Float32BufferAttribute(rand,4));geo.setIndex(idx);
 geo.computeBoundingSphere();geo.boundingSphere.radius+=10;
 return geo;
}
const lift=`
 attribute vec4 puff;uniform float seconds;
 varying vec2 plane;varying vec3 seed;
 void main(){
   float size=puff.z;
   float t=fract(puff.w+seconds*(.131+.086*position.y));
   vec3 center=vec3(position.x-1.57*t,position.y*.54+(2.42+position.y*1.46)*t,position.z+1.7*t);
   vec4 v=viewMatrix*vec4(center,1.);
   vec2 shape=puff.xy*size*(.48+t*.83);
   v.xy+=shape*vec2(1.22,.91);
   plane=puff.xy;seed=vec3(t,puff.w*195.,v.z);
   gl_Position=projectionMatrix*v;
 }`;
const spray=`
 ${noise}
 varying vec2 plane;varying vec3 seed;
 void main(){
   float r2=dot(plane,plane);
   if(r2>1.)discard;
   vec2 q=plane*3.9+vec2(seed.y,seed.y-seed.x*3.);
   float clump=n(q)*.59+n(q*3.)*.24+n(q*7.9)*.17;
   float a=(1.-r2)*sin(3.14159*seed.x);
   gl_FragColor=vec4(mix(vec3(.516,.735,.845),vec3(1.,.98,.874),clump),
     a*a*(.056+.28*clump)*smoothstep(1.,8.,-seed.z));
   #include <colorspace_fragment>
 }`;
export function sunbreak(scene,time){
 const random=seed(34184);
 const g=new T.DataTexture(Uint8Array.from({length:65536},()=>random()*256),256,256,T.RedFormat);
 g.minFilter=T.LinearMipmapLinearFilter;g.magFilter=T.LinearFilter;
 g.wrapS=g.wrapT=T.RepeatWrapping;g.generateMipmaps=true;g.needsUpdate=true;
 const wall=escarpment(scene,g);
 const uniforms={seconds:time,grain:{value:g}};
 function layer(geo,vertexShader,fragmentShader,order,name){
   const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
     transparent:true,side:T.DoubleSide,depthWrite:false});
   mat.forceSinglePass=true;
   const mesh=add(scene,geo,mat,false,false);mesh.name=name;mesh.renderOrder=order;
   return mesh;
 }
 const water=layer(curtains(),vertex,fragment,1,'Sunbreak Falls');
 const sprayCloud=layer(clouds(),lift,spray,2,'Windblown spray');
 return eye=>{
   const d=Math.hypot(eye.x-springX,eye.z-springZ);
   wall.visible=d<943;
   water.visible=d<715;
   sprayCloud.visible=d<(economical?184:389);
 };
}
