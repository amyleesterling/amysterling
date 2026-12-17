import {bridgeZ,creek} from './road.js?v=coast2';
import * as T from 'three';
import {standalone} from './quality.js?v=zoo1';
import {riverMaps,silhouettes} from './wetland.js?v=zoo3';
import {depth,sea,line,oceanDepth} from './basin.js?v=coast2';
import {roadZ,inletZ} from './route.js?v=tidal1';

let tile;
export function spectrum(){
 if(!tile){
   tile=new T.TextureLoader().load('assets/currents.webp');
   tile.wrapS=tile.wrapT=T.RepeatWrapping;
   tile.anisotropy=standalone?1:4;
 }
 return tile;
}

// A world-space layer, still owned and released by its encounter.
export function metres(root){
 root.updateWorldMatrix(true,false);
 const system=new T.Group();
 system.matrixAutoUpdate=false;
 system.matrix.copy(root.matrixWorld).invert();
 root.add(system);
 return system;
}

const vertex=`
 uniform float time;
 attribute float bed;
 varying vec3 point;
 varying vec4 clip;
 varying float waterDepth;
 varying vec2 swell;
 void main(){
   point=(modelMatrix*vec4(position,1.)).xyz;
   vec2 p=point.xz;
   waterDepth=bed;
   #ifdef SEA
     float f=smoothstep(-.46,1.04,bed);
     vec3 phase=vec3(dot(p,vec2(.93,.24))+1.72*time+.52*sin(p.y*.63),
         dot(p,vec2(1.52,-.49))+2.14*time,dot(p,vec2(.55,.45))+1.51*time);
     vec3 a=vec3(.096,.046,.07)*f;
     point.y+=dot(sin(phase),a);
     swell=-mat3x2(.93,.24,1.52,-.49,.55,.45)*(a*cos(phase));
   #else
     float f=smoothstep(.012,.38,bed);
     #ifdef CHANNEL
       f*=smoothstep(.0,.91,abs(p.x-.56));
     #endif
     vec2 phase=vec2(dot(p,vec2(2.73,1.8))+time*1.65,dot(p,vec2(-2.2,4.51))+time*2.2);
     point.y+=f*dot(sin(phase),vec2(.009,.005));
     swell=-f*mat2(2.73,1.8,-2.2,4.51)*(vec2(.009,.005)*cos(phase));
   #endif
   clip=projectionMatrix*viewMatrix*vec4(point,1.);
   gl_Position=clip;
 }`;
const fragment=`
 uniform sampler2D sky,grit,spectrum,image;
 uniform bool reflecting;
 uniform float time;
 uniform vec4 rings[COUNT];
 varying vec3 point;
 varying float waterDepth;
 varying vec4 clip;
 varying vec2 swell;
 void main(){
   vec3 ray=normalize(point-cameraPosition);
   vec2 p=point.xz;
   vec3 a=texture2D(spectrum,p*vec2(.135,.22)+time*vec2(.017,-.052)).rgb-.5;
   vec3 b=texture2D(spectrum,mat2(.32,-.09,.15,.49)*p+time*vec2(-.052,.08)).rgb-.5;
   vec3 c=texture2D(spectrum,p.yx*vec2(.044,.031)+time*vec2(.012,.008)).rgb-.5;
   vec2 n=swell+(a.xy*.135+b.xy*.064+c.yx*.105)*smoothstep(-.046,.24,waterDepth);
   float foam=0.;
   #ifdef SEA
     n+=a.yx*.21+b.xy*.15+c.yx*.29;
     float beach=waterDepth+.38*c.b+.29*b.b;
     float curl=beach*3.7+1.72*time+a.z*.72;
     float shoal=1.-smoothstep(.33,1.59,beach);
     foam+=shoal*smoothstep(.0,.5,cos(curl)+c.b*.49)*(.36+a.z)*1.5;
     foam+=smoothstep(.147,.201,point.y+.08+.23*b.z)*.8;
   #endif
   for(int j=0;j<COUNT;j++){
     vec4 r=rings[j];
     if(r.z>2.1)continue;
     vec2 delta=p-r.xy;
     float d=length(delta);
     float t=r.z;
     float x=d-r.w-(1.02+.68*r.w)*t+.069*a.z+.055*c.z;
     float power=(1.-smoothstep(.07,2.1,t))*min(1.,.31+1.12*r.w);
     float crest=sin(39.*x+.8*a.z);
     float envelope=power*(1.-smoothstep(.025,.205+.158*t,abs(x)));
     n+=delta/max(.03,d)*crest*envelope*.31;
     foam+=envelope*smoothstep(.32,.97,crest+1.24*b.z)*.47;
     foam+=power*(1.-smoothstep(.01,.21+r.w,d))*(1.-smoothstep(.022,.46,t))*max(0.,.43+1.3*b.z);
   }
   vec3 normal=normalize(vec3(n.x,1.,n.y));
   vec3 reflected=reflect(ray,normal);
   float u=atan(reflected.x,-reflected.z);
   vec2 env=vec2(1.-abs(mod(.5+u*.318309886,2.)-1.),
      clamp(.337+asin(clamp(reflected.y,-1.,1.))*.96,.01,.985));
   vec3 horizon=vec3(.37,.575,.62);
   vec3 light=texture2D(sky,env).rgb;
   float view=clamp(-dot(normal,ray),0.,1.);
   float fresnel=.023+.955*pow(1.-view,4.6);
   vec3 refracted=refract(ray,normal,1./1.333);
   float distanceInWater=max(.0,waterDepth)/max(.13,-refracted.y);
   vec2 bed=p+distanceInWater*refracted.xz;
   vec3 gravel=texture2D(grit,bed*.38).rgb;
   vec3 absorption=exp(-vec3(3.2,1.9,2.15)*distanceInWater);
   float caustic=1.-smoothstep(.01,.094,abs(a.z+b.z+.32*c.z));
   vec3 sand=vec3(.095,.078,.044)+vec3(1.08,.86,.56)*gravel*(1.4+.45*caustic);
   #ifdef SEA
     vec3 body=mix(vec3(.036,.33,.32),vec3(.012,.092,.155),smoothstep(.22,2.8,waterDepth));
     light=mix(horizon,light,.68);
   #else
     vec3 body=mix(vec3(.052,.176,.127),vec3(.017,.070,.060),smoothstep(.08,1.84,waterDepth));
     light=mix(vec3(.127,.214,.159),light,.70);
     light*=mix(vec3(.48,.59,.47),vec3(1.),smoothstep(.1,.57,reflected.y+.13*c.z));
   #endif
   vec3 col=mix(body,sand,absorption);
   float mirror=0.;
   #ifndef MOBILE
     if(reflecting){
       vec2 st=.5+.5*(clip.xy/clip.w)*vec2(1.,-1.)+n*vec2(.135,.38);
       vec4 reflectedBody=texture2D(image,st);
       float border=min(min(st.x,st.y),1.-max(st.x,st.y));
       mirror=reflectedBody.a*smoothstep(.0,.041,border);
       light=mix(light,reflectedBody.rgb*vec3(.75,.84,.86),mirror);
     }
   #endif
   col=mix(col,light,.185+.805*fresnel);
   float sun=dot(reflected,normalize(vec3(.34,.243,-1.)));
   col+=vec3(1.,.77,.39)*(.49*smoothstep(.985,1.,sun)+1.7*smoothstep(.99935,1.,sun))*(1.-mirror);
   col+=vec3(.57,.71,.67)*min(1.,foam);
   float coverage=mix(.28,.98,smoothstep(.0,.28,distanceInWater+.33*fresnel));
   coverage=max(coverage,min(1.,mirror+foam));
   #ifdef SEA
     col=mix(col,mix(horizon,vec3(.69,.75,.67),.69),1.-exp(-.00032*dot(point-cameraPosition,point-cameraPosition)));
   #endif
   gl_FragColor=vec4(col,coverage);
   #include <colorspace_fragment>
 }`;

// Use a denser grid in the shoals, where the shallow wave rolls up the sand.
// The edge is the intersection with the actual bed, not a translucent decal.
function bed(id){
 const seaView=id===-1;
 const w=id===-2?46:seaView?(standalone?72:132):(standalone?40:73),h=seaView?w:Math.round(w*1.35);
 const geo=new T.PlaneGeometry(1,1,w,h);
 geo.rotateX(-Math.PI/2);
 const pos=geo.attributes.position,levels=[];
 for(let i=0;i<pos.count;i++){
   const u=pos.getX(i)+.5,v=pos.getZ(i);
   let x,z,m;
   if(id===-2){
     // Share the first column of the lagoon. Both meshes have the
     // same height here and join under the arch without double drawing.
     x=-22.9+23.46*u;z=bridgeZ+9.68*v;
     m=creek(x,z)*.68;
     // Let the lagoon carry the stream past the right-hand bank.
     m= Math.min(m,.339);
   }else if(seaView){
     x=1.1+u*(29+102*u*u*u);
     z=inletZ+v*(34+x*.99);
     m=oceanDepth(sea(x,z));
   }else{
     x=.56+15.1*u;z=roadZ(id)-9.3+v*24;
     m=depth(x,z,id);
   }
   pos.setXYZ(i,x,0,z);levels.push(m);
 }
 geo.setAttribute('bed',new T.Float32BufferAttribute(levels,1));
 const old=geo.index.array,index=[];
 for(let i=0;i<old.length;i+=3){
   if(Math.max(levels[old[i]],levels[old[i+1]],levels[old[i+2]])<-.077)continue;
   index.push(old[i],old[i+1],old[i+2]);
 }
 geo.setIndex(index);
 return geo;
}

export function water(root,world,id,actors,stalks=null){
 const {panorama,pebbles}=riverMaps();
 const mobile=standalone||matchMedia('(pointer:coarse)').matches;
 const rings=Array.from({length:mobile||id===15?6:10},()=>new T.Vector4(0,0,8,0));
 const time={value:0},uniforms={time,rings:{value:rings},sky:{value:panorama},grit:{value:pebbles},
    spectrum:{value:spectrum()},image:{value:null},reflecting:{value:false}};
 const sheet=new T.Mesh(bed(id),new T.ShaderMaterial({
   uniforms,defines:{COUNT:rings.length,...(id===-1?{SEA:1}:{}),...(id===-2||id===15?{CHANNEL:1}:{}),...(mobile?{MOBILE:1}:{})},
   vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false
 }));
 sheet.position.y=line+.009;sheet.renderOrder=2;
 sheet.name=id===-1?'Surf':'Reed pond';world.add(sheet);
 const mirror=actors.length?silhouettes(root,actors,sheet,uniforms,stalks):null;
 let next=0,last=-99;
 return {
   sheet,reflect:mirror?.draw,
   tick(t){
     for(const wave of rings)wave.z=t<last||t-last>.6?8:wave.z+t-last;
     last=t;time.value=t;
   },
   push(x,z,r){rings[next].set(x,z,0,r);next=(next+1)%rings.length},
   dispose(){mirror?.dispose()}
 };
}
