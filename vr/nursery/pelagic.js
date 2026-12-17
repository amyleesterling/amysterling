import * as T from 'three';
import {V,C,TAU,add,batch,texture,group,smooth,mix,halo} from '../cretaceous/field.js';
import {tile,economical,seed} from './landscape.js?v=horizon1';

const {sin,cos,min,max,abs,pow,exp,sqrt}=Math;
// Focus sun rays from a set of overlapping, periodic wave slopes
// into a single repeating irradiance map. No GPU render passes.
function lens(){
 const n=256,rays=new Float32Array(n*n),data=new Uint8Array(n*n*4);
 const rand=seed(9851);
 const waves=Array.from({length:14},(_,k)=>{
   const theta=rand()*TAU,f=1.6+rand()*6;
   return [Math.round(f*sin(theta)),Math.round(f*cos(theta)),rand()*TAU,((k%3)+.31)*.107/f];
 });
 const off=new Float32Array(n),gain=new Float32Array(n);
 // Sample the bent light paths at twice the target resolution.
 for(let j=0;j<n*2;j++){
   off.fill(0);gain.fill(0);
   for(const [a,b,c,w] of waves){
     const y=TAU*(j*.5*b/n)+c;
     for(let i=0;i<n;i++){
       const v=w*sin(TAU*(i*a/n)+y);off[i]+=a*v;gain[i]+=b*v;
     }
   }
   // Retain the two signed slopes. The surface reflects the same waves
   // that project the lens pattern onto the skin and the reef below.
   if(!(j&1))for(let i=0;i<n;i++){
     const k=4*(j/2*n+i);
     data[k+1]=min(255,max(0,128+off[i]*139));
     data[k+2]=min(255,max(0,128+gain[i]*139));
   }
   for(let i=0;i<n*2;i++){
     const u=i*.5,k=u|0,l=(k+1)%n;
     const x=u+n+mix(off[k],off[l],u-k)*n*.047;
     const y=j*.5+n+mix(gain[k],gain[l],u-k)*n*.047;
     const a=x|0,b=y|0,dx=x-a,dy=y-b;
     rays[(b%n)*n+a%n]+=(1-dx)*(1-dy);
     rays[((b+1)%n)*n+a%n]+=(1-dx)*dy;
     rays[(b%n)*n+(a+1)%n]+=dx*(1-dy);
     rays[((b+1)%n)*n+(a+1)%n]+=dx*dy;
   }
 }
 for(let i=0;i<n*n;i++){
   const y=i/n|0,x=i%n;
   const sample=(a,b)=>rays[((y+b+n)%n)*n+(x+a+n)%n];
   data[4*i]=min(255,(2*rays[i]+sample(-1,0)+sample(1,0)+sample(0,-1)+sample(0,1))*3.7);
   data[4*i+3]=255;
 }
 const tex=new T.DataTexture(data,n,n,T.RGBAFormat,T.UnsignedByteType);
 tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;
 return tex;
}
const common=`
uniform float moment;
uniform sampler2D caustic;
uniform vec3 seaSun;
uniform float deep;
float beams(vec2 water){
 vec2 q=water*.116;
 float a=texture2D(caustic,q+vec2(.013,-.022)*moment).r;
 float b=texture2D(caustic,q.yx*1.15+vec2(.017,.011)*moment).r;
 return smoothstep(.29,.9,a*b+.27*(a+b));
}
vec3 mist(vec3 d){
 float view=clamp(.59+d.y*.77,0.,1.);
 vec3 from=mix(vec3(.0013,.019,.035),vec3(.0006,.005,.023),deep);
 vec3 to=mix(vec3(.016,.41,.524),vec3(.006,.287,.497),deep);
 vec3 tone=mix(from,to,view*view);
 float sun=max(0.,dot(d,seaSun));
 return tone+pow(sun,9.)*mix(vec3(.24,.41,.32),vec3(.104,.266,.267),deep);
}`;
export function waterLight(scene,time){
 const map=lens();
 const dir=V(-.487,1,-.37).normalize();
 const uniforms={moment:time,caustic:{value:map},deep:{value:0},seaSun:{value:dir}};
 const sky=add(scene,new T.SphereGeometry(92,34,18),new T.ShaderMaterial({
   uniforms,side:T.BackSide,depthWrite:false,
   vertexShader:`varying vec3 ray;void main(){
     ray=position;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:common+`
     varying vec3 ray;
     void main(){
       vec3 d=normalize(ray);
       vec2 water=cameraPosition.xz-d.xz*cameraPosition.y/max(.025,d.y);
       float ripple=beams(water*1.6);
       float dotSun=dot(d,seaSun);
       vec3 lens=texture2D(caustic,water*.046+moment*.01).rgb;
       vec2 swellTilt=lens.gb-.5;
       float w=lens.r-.4;
       float glare=pow(max(.0,dotSun+.015*w),52.);
       vec3 tone=mist(d);
       // Viewed from below, the sky sits in Snell's window.
       float tilted=d.y+dot(swellTilt,d.xz)*.56;
       float portal=smoothstep(.625,.742,tilted+.029*w);
       vec3 surface=mix(tone,vec3(.23,.69,.77),portal*.89);
       surface+=ripple*vec3(.16,.39,.39)*(.45+portal*.51);
       float swell=texture2D(caustic,water*.014+vec2(.012,.007)*moment).r;
       float ripples=texture2D(caustic,water*.069+vec2(-.017,.027)*moment+.06*swell).r;
       surface+=(swell+.6*ripples-.376)*vec3(.18,.32,.28);
       surface+=glare*vec3(1.74,1.74,1.53);
       surface*=1.+.46*w+.77*(tilted-d.y);
       vec3 col=mix(tone,surface,(1.-.63*deep)*smoothstep(.04,.46,d.y));
       // Project a fan of diffuse surface light through the water.
       // The source is above the viewer and the streaks converge there.
       vec2 sector=normalize(d.xz-seaSun.xz*d.y+vec2(.00002));
       vec2 fan=sector*.187+vec2(.002,-.002)*moment;
       float flash=texture2D(caustic,fan+.026*d.yx,1.4).r+
                   .73*texture2D(caustic,fan.yx*1.29-.041*d.yz,1.6).r;
       col+=vec3(.008,.026,.024)*flash*(.16+.84*max(.0,dotSun))*smoothstep(-.32,.44,d.y);
       gl_FragColor=vec4(col,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 }),false,false);
 sky.renderOrder=-20;
 const sun=new T.DirectionalLight(0xe4fffc,2.45);sun.position.copy(dir);
 scene.add(sun,new T.HemisphereLight(0x94ecff,0x398fa1,1.8));
 const fill=new T.DirectionalLight(0xffdfa1,1.81);fill.position.set(3.95,1.1,2.5);
 scene.add(fill);
 // Project the same caustic field onto the bottom, the reef and the
 // moving animals after skeletal skinning. Distance tints all three.
 function glaze(material,skin=false,bend=''){
   const prior=material.onBeforeCompile;
   material.userData.reef=true;
   material.onBeforeCompile=(s,r)=>{
     prior.call(material,s,r);
     Object.assign(s.uniforms,uniforms);
     s.vertexShader='varying vec3 marinePos;varying vec3 basePos;uniform float moment;\n'+s.vertexShader.replace('#include <project_vertex>',`
       ${bend}
       basePos=position;
       vec4 world=vec4(transformed,1.);
       #ifdef USE_INSTANCING
         world=instanceMatrix*world;
       #endif
       marinePos=(modelMatrix*world).xyz;
       #include <project_vertex>`);
     s.fragmentShader=common+'\nvarying vec3 marinePos;varying vec3 basePos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 v=marinePos-cameraPosition;
       float travel=length(v);
       float hit=beams(marinePos.xz-marinePos.y*seaSun.xz*1.2);
       float depth=clamp(-marinePos.y*.021,0.,1.);
       ${skin?`// Let the embossed skin pick up the moving silver ceiling.
       // Reflect in world space, including after a change of eye in XR.
       vec3 n=inverseTransformDirection(normal,viewMatrix);
       vec3 ray=normalize(v);
       vec3 reflected=reflect(ray,n);
       float facing=clamp(-dot(ray,n),0.,1.);
       float grazing=pow(1.-facing,3.5);
       float sky=smoothstep(-.22,.92,reflected.y);
       float cloud=texture2D(caustic,reflected.xz*.25+marinePos.xz*.029+vec2(.009,.005)*moment).r;
       float crest=max(0.,dot(n,seaSun));
       float bounce=pow(facing,2.);
       float sheen=(.017+.184*grazing)*(.59+.97*cloud)*sky;
       vec3 softbox=vec3(.36,.781,.9)*sheen;
       float wet=1.-smoothstep(.08,.49,roughnessFactor);
       outgoingLight*=1.59+.29*crest;
       outgoingLight+=diffuseColor.rgb*vec3(.98,.85,.71)*bounce*.56;
       outgoingLight+=softbox*(1.+.83*wet)+vec3(.038,.082,.092)*crest*crest*hit;
       #ifdef USE_MAP
         // The two inset atlas strips hold the palate and tongue. These
         // surfaces lie in the bill's shadow even with the mouth open.
         float inside=step(.625,vMapUv.x)*step(.85,vMapUv.y)*(1.-step(.982,vMapUv.y));
         outgoingLight=mix(outgoingLight,diffuseColor.rgb*.96+.063*outgoingLight,inside);
         hit*=1.-inside;
       #endif
       hit*=.16+.83*crest;`:''}
       outgoingLight*=(1.08+1.58*hit*(1.-depth))*mix(vec3(1.,1.,1.),vec3(.15,.63,.89),depth);
       vec3 tint=exp(-vec3(.08,.041,.029)*travel*${skin?'.45':'1.'});
       vec3 glow=mist(normalize(v));
       float haze=1.-exp(-travel*travel*${skin?'.00078':'.00251'});
       outgoingLight=mix(tint*outgoingLight+.44*glow*(1.-tint),glow,haze);
       #include <opaque_fragment>`);
   };
   material.customProgramCacheKey=()=>'tide.'+Number(skin)+bend;
   return material;
 }
 function update(eye){
   uniforms.deep.value=smooth(-eye.y,3,19);
   sky.position.copy(eye);
 }
 return {map,glaze,uniforms,update};
}

// Caustic shafts are projected into the water column. Each fan spans a
// different depth so the shafts cross and slide against the moving reef.
function sunshafts(scene,optics){
 const geometry=new T.PlaneGeometry(1,1,1,1);
 const material=new T.ShaderMaterial({
   uniforms:optics.uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   vertexShader:`
   varying vec2 v;varying vec3 worldP;
   uniform vec3 seaSun;
   void main(){
     v=uv;
     vec4 p=instanceMatrix*vec4(position,1.);
     p.xz+=seaSun.xz*(p.y+10.);
     worldP=p.xyz;
     gl_Position=projectionMatrix*viewMatrix*p;
   }`,
   fragmentShader:common+`
    varying vec2 v;varying vec3 worldP;
    void main(){
      float t=moment*.031;float w=v.x+.031*sin(8.*v.x+t)+.05*t;
      float dist=length(worldP-cameraPosition);
      float shape=pow(max(0.,sin(v.x*3.14159)),2.)*smoothstep(.03,.86,v.y);
      float r=texture2D(caustic,vec2(w*.44,worldP.z*.1+t*.02)).r;
      float a=smoothstep(1.,5.,dist)*(1.-smoothstep(16.,32.,dist));
      gl_FragColor=vec4(.24,.87,1.,shape*(r+.34)*a*.124*(1.-.25*deep));
    }`
 });
 const rand=seed(6320);
 const beams=batch(scene,geometry,material,Array.from({length:economical?29:51},()=>[
    rand()*94-47,-14,-24+rand()*39,[1+9*rand(),32,1],rand()*2.1-1.05
 ]));
 beams.renderOrder=3;
}
export const dive=x=>smooth(x,-14.6,15.4);
export function bed(x,z){
 // The unseen floor falls away before the sub descends. Both sides of
 // the ridge have room for the full tail stroke of the large swimmer.
 const d=smooth(x,-19.2,1.76),z0=abs(z+8.5);
 const shelf=1.25*smooth(z0,9,26)+1.86*smooth(z0,15,28)*sin(z*.18+x*.55);
 const r=.41*sin(.42*x+.94*cos(.43*z))+.38*sin(z*.59-x*.11)+.2*cos(z*1.2+x*.39);
 return -11.47-15.64*d+shelf+r+.056*cos(z*3.51+x*.68+2*sin(.53*x));
}

function stone(small=false){
 const geo=new T.SphereGeometry(1,small?(economical?8:11):(economical?13:17),small?(economical?5:7):(economical?9:12));
 const {position:p,uv}=geo.attributes,cols=[];
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),y=p.getY(i);
   const v=sin(8*y+.7*x)-.61*cos(5*z+2.3*x)+sin(12*x+6*z+3*y)*.34;
   const w=1+.136*v+.13*y;
   p.setXYZ(i,x*w+.18*y,y+.061*sin(6*x+z*3),z*w+.16*y);
   uv.setXY(i,uv.getX(i)*2,uv.getY(i));
   C(0x6f6765).lerp(C(0xafc387),smooth(y,.02,.86)).multiplyScalar(1.41+.28*v).toArray(cols,3*i);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 geo.computeVertexNormals();
 return geo;
}

function reef(scene,light){
 const rand=seed(847),r=(a,b)=>mix(a,b,rand());
 const bottom=new T.PlaneGeometry(148,84,economical?102:184,economical?76:116);
 bottom.rotateX(-Math.PI/2);bottom.translate(0,0,-5);
 const {position:p,uv}=bottom.attributes,colors=[];
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),y=bed(x,z);
   p.setY(i,y);uv.setXY(i,x*.075+sin(.7*z)*.005,z*.075);
   C(0xffecc3).lerp(C(0x70cdbc),.43+.27*sin(.23*x+z*.44)).multiplyScalar(3+.61*cos(x*2.14+z*3.11)).toArray(colors,3*i);
 }
 bottom.setAttribute('color',new T.Float32BufferAttribute(colors,3));bottom.computeVertexNormals();
 const sand=tile('assets/forest_ground_04_diff.webp');
 add(scene,bottom,light.glaze(new T.MeshLambertMaterial({map:sand,vertexColors:true})),false,false);
 const rocks=[],gravel=[],perches=[];
 function rock(x,z,radius,ySize,base=bed(x,z),col=0x9ba0a1){
   (radius<1.62?gravel:rocks).push([x,base,z,[radius,ySize,radius*r(.8,1.28)],r(0,TAU),col,r(-.18,.18)]);
   if(radius>.86)perches.push([x,base+.79*ySize,z]);
 }
 // Two separate basins. A wide, open-sided cut through a limestone
 // divide allows the submarine to pass between them.
 // The exposed ridge stays well below the approach and rises on
 // both sides of the passage, leaving the port open to the reef.
 for(let k=0;k<31;k++){
   const z=k%2?-r(20,37):r(8.4,26),x=r(-4.4,4.4);
   const h=bed(x,z);
   rock(x,z,r(1.9,3.96),r(4,10),h+3.16,k%2?0x737f7d:0x8d9d90);
 }
 for(let k=0;k<42;k++){
   const x=r(-7.28,8.69),z=-r(5.87,19.9);
   const h=r(.87,1.82);
   rock(x,z,r(1.12,2.42),h,bed(x,z)+h*.26,0xb2ae91);
 }
 for(const side of [-1,1]){
   const x=side*28;
   for(let k=0;k<(economical?21:33);k++){
     const X=x+r(-26,26),z=k%4===1?r(10,24):r(-41,-25);
     const radius=r(1.46,5.47),h=r(2.88,9.6);
     rock(X,z,radius,h,bed(X,z)+h*.19,k%3?0xbcccb9:0x828f9d);
   }
 }
 for(let k=0;k<(economical?116:181);k++){
   const x=r(-47,47),z=r(-23,7),s=r(.2,1.13);
   rock(x,z,s,s*r(.66,1.15),bed(x,z)-.06,0xc7b798);
 }
 for(const side of [-1,1]){
   for(let i=0;i<18;i++){
     const x=side*r(13,41),z=r(-5.81,-4.34);
     const h=r(.79,1.87);
     rock(x,z,r(.87,1.53),h,bed(x,z),0xc3b5a8);
   }
 }
 const moss=tile('assets/river_small_rocks.webp');
 const rockMat=light.glaze(new T.MeshLambertMaterial({map:moss,vertexColors:true}));
 batch(scene,stone(),rockMat,rocks).name='Sea stacks';
 batch(scene,stone(true),rockMat,gravel).name='Reef';
 gardens(scene,light,perches);
}

function gardens(scene,light,perches){
 const rand=seed(42222),r=(a,b)=>mix(a,b,rand());
 const grass=[],coral=[],fans=[];
 const kelp=[0x4e9449,0x779858,0x48a884,0xc9bd54];
 const reef=[0xffb28c,0xf57869,0xffbf26,0xc684e3,0xcf7754];
 for(let j=0;j<298;j++){
   const x=r(-43,42),z=r(-23,5),y=bed(x,z);
   if(z>-3&&z<2)continue;
   if(rand()<.51)perches.push([x,y,z]);
   const col=kelp[j%kelp.length];
   for(let k=0;k<(economical?5:11);k++){
     const a=x+r(-.74,.74),b=z+r(-.74,.74);
     const h=r(.36,1.66);
     grass.push([a,bed(a,b)-.24,b,[h*r(.67,1.19),h,h],r(0,TAU),col,r(-.44,.44)]);
   }
 }
 for(const [x,y,z] of perches){
   if(z<-20||z>8||y>-6&&abs(x)<6)continue;
   const color=reef[Math.floor(rand()*reef.length)];
   if(rand()<.46){
     const w=r(.91,1.85);
     fans.push([x,y-.21,z,[w,w,w],r(-1.18,1.18),color,r(-.53,.53)]);
   }else{
     const w=r(.6,1.16);
     for(let k=0;k<(economical?3:5);k++){
       const h=w*r(.58,1.22);
       coral.push([x+r(-.25,.25),y-.22,z+r(-.25,.25),[w,h,w],r(0,TAU),color,r(-.48,.48)]);
     }
   }
 }
 // Ribbon plants flex from the base. Funnel sponges are hollow
 // at the lip and shaded more heavily on the inside.
 const blade=new T.PlaneGeometry(1,1,1,6);
 const p=blade.attributes.position,uv=blade.attributes.uv,set=[];
 for(let i=0;i<p.count;i++){
   const t=uv.getY(i),w=(.013+.047*pow(max(0,sin(t*3.14159)),.63));
   p.setXYZ(i,(uv.getX(i)-.5)*w*2+.34*t*t,t,.066*sin(t*8));
   C(0x666a3f).lerp(C(0xfffd8e),t).toArray(set,3*i);
 }
 blade.setAttribute('color',new T.Float32BufferAttribute(set,3));blade.computeVertexNormals();
 const bend='transformed.x+=.185*uv.y*uv.y*sin(moment*1.48+instanceMatrix[3].x+instanceMatrix[3].z*.91+uv.y*1.21);';
 const green=light.glaze(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),false,bend);
 batch(scene,blade,green,grass);
 const shape=[[.071,0,.4],[.094,.71,.68],[.153,.975,.95],[.101,1,1.],[.079,.878,.48],[.035,.56,.16]];
 const sponge=new T.PlaneGeometry(1,1,8,shape.length-1);
 const d=sponge.attributes.position,col=[];
 for(let i=0;i<d.count;i++){
   const [w,t,c]=shape[Math.floor(i/9)],a=i%9*TAU/8;
   d.setXYZ(i,w*cos(a)+.076*t*t,.71*t+.018*t*cos(a*3),sin(a)*w);
   C(0xffedbf).multiplyScalar(c).toArray(col,3*i);
 }
 sponge.setAttribute('color',new T.Float32BufferAttribute(col,3));sponge.computeVertexNormals();
 batch(scene,sponge,light.glaze(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})),coral);
 const coralFan=texture(512,512,ctx=>{
   ctx.lineCap='round';
   function fork(x,y,a,h,w,n){
     const X=x+h*sin(a),Y=y-h*cos(a);
     ctx.strokeStyle=n>4?'#ffdeb1':'#fffdec';ctx.lineWidth=w;
     ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+.31*(X-x)+r(-4,4),y+.52*(Y-y),X,Y);ctx.stroke();
     if(n>0){
       for(const side of [-1,1])fork(X,Y,a*.74+side*r(.16,.71),h*r(.63,.93),w*.754,n-1);
     }else{ctx.fillStyle='#ffffb3';ctx.beginPath();ctx.arc(X,Y,3.22,0,TAU);ctx.fill()}
   }
   for(let k=-2;k<3;k++)fork(252,510,k*.39,86,18,7);
 });
 batch(scene,new T.PlaneGeometry(1.3,1.33).translate(0,.66,0),light.glaze(new T.MeshBasicMaterial({map:coralFan,alphaTest:.44,side:T.DoubleSide})),fans);
}

function motes(scene,light){
 const n=economical?1510:4210,rand=seed(212);
 const g=new T.BufferGeometry(),p=[];
 for(let k=0;k<n;k++)p.push(rand()*40,rand()*21,rand()*32);
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 const m=new T.ShaderMaterial({
   uniforms:light.uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`uniform float moment;varying float veil;
     void main(){
       vec3 e=cameraPosition,span=vec3(40.,21.,32.);
       vec3 p=position+vec3(.16*sin(.5*moment+position.y),moment*.097,.047*moment);
       p=mod(p-e+.5*span,span)-.5*span;
       float dist=length(p);
       float size=.56+.61*fract(position.x*2.82);
       veil=smoothstep(.41,1.75,dist)*(1.-smoothstep(5.,14.,dist))*.42*size;
       gl_PointSize=clamp(18.*size/dist,1.,6.);
       gl_Position=projectionMatrix*viewMatrix*vec4(p+e,1.);
     }`,
   fragmentShader:`varying float veil;
     void main(){
       float a=1.-smoothstep(.09,.51,length(gl_PointCoord-.5));
       gl_FragColor=vec4(.61,.98,.89,a*veil);
     }`
 });
 const cloud=new T.Points(g,m);cloud.frustumCulled=false;
 scene.add(cloud);
}

// A school stays in the shallow channel. A travelling wave down the
// body, a flashing lateral stripe and a forked tail share one draw.
function shoal(scene,light){
 const rand=seed(1833),r=(a,b)=>mix(a,b,rand());
 const p=[],colors=[],faces=[];
 function point(x,y,z,color){
   p.push(x,y,z);C(color).toArray(colors,colors.length);
   return p.length/3-1;
 }
 const rings=[
   [-.31,.024,.014,0],[-.175,.064,.031,0],[-.06,.098,.052,.01],
   [.06,.113,.056,.006],[.16,.076,.045,.014],[.22,.02,.01,.018],[.227,.003,.002,.018]
 ];
 const stripe=[0x285685,0x2b76a7,0x78e4fb,0x1f546d,0xffdf7a,0xfffbdc,0xffebc1,0xfffbdc,0xffdf7a,0x1f546d,0x78e4fb,0x2b76a7];
 rings.forEach(([x,h,w,y],i)=>{
   stripe.forEach((c,j)=>{
     const a=j*TAU/12;
     const k=point(x,y+h*cos(a),w*sin(a),i===5?0xffc052:c);
     if(i>0){
       const u=(j===11?k-11:k+1);
       faces.push(k-12,k,u,u,u-12,k-12);
     }
   });
 });
 const fin=(a,b,c,col)=>faces.push(point(...a,col),point(...b,col),point(...c,col));
 for(const side of [-1,1]){
   const y=side*.117;
   fin([-.278,0,0],[-.425,y,0],[-.372,.004,0],0xffa424);
   fin([-.31,0,0],[-.278,0,0],[-.37,0,0],0xf69325);
   fin([.08,0,side*.054],[-.079,-.053,side*.118],[-.06,-.01,side*.049],0xe9a02a);
   for(const [col,a,z] of [[0xffdfa3,.022,.05],[0x0c1423,.015,.051]]){
     const base=point(.149,.035,side*z,col);
     for(let k=0;k<8;k++){
       const t=k*TAU/8;
       faces.push(base,point(.149+a*cos(t),.035+a*sin(t),side*z,col),
         point(.149+a*cos(t+TAU/8),.035+a*sin(t+TAU/8),side*z,col));
     }
   }
 }
 fin([.045,.102,0],[-.115,.184,0],[-.174,.044,0],0xffb638);
 fin([-.01,-.08,0],[-.115,-.125,0],[-.169,-.043,0],0xbcb686);
 const geo=new T.BufferGeometry();
 geo.setIndex(faces);
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();
 const wave=`
   float delay=instanceMatrix[3].y+instanceMatrix[3].x*1.63;
   float wave=moment*13.6+delay+position.x*6.;
   transformed.z+=sin(wave)*.127*pow(max(0.,.138-position.x)*1.75,2.);
   transformed.y+=sin(delay+.91*moment)*.117;
 `;
 const mat=light.glaze(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x133341}),false,wave);
 const poses=[];
 // Staggered ribbons leave clear space around the front window.
 for(let i=0;i<(economical?56:92);i++){
   const x=r(-9.24,9.6),z=r(-6.34,-3.21);
   const y=.7*sin(x*.85)+r(-.89,.89)+.36*(z+4.5);
   poses.push([x,y,z,r(.41,.97),r(-.32,.34),i%6===0?0xffc57e:0xfffcef,r(-.17,.17)]);
 }
 const school=batch(scene,geo,mat,poses);school.name='Silver shoal';
 return t=>{
   // Move roughly parallel to the descent before peeling away.
   const a=(t-22.26)*.177;
   school.position.set(-6.62+7.3*sin(a),-7.76-3.5*smooth(t,22.36,26.41),0);
   school.rotation.z=-.055-.289*smooth(t,22.3,25.9);
   school.visible=t>17.36&&t<29.88;
 };
}

export function basin(scene,time){
 const light=waterLight(scene,time);
 reef(scene,light);
 sunshafts(scene,light);
 motes(scene,light);
 const fish=shoal(scene,light);
 return {...light,update(eye){light.update(eye);fish(time.value)}};
}
