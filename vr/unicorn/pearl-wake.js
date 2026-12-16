import * as T from 'three';

// Each ribbon remembers the actual skinned tip in metres. Travelling
// samples stay in the water while the dancer moves on. Adjacent samples
// are resampled at fixed time intervals, independent of display refresh.
const V=(...a)=>new T.Vector3(...a);
const {sin,cos,PI,min,max}=Math;
const {smoothstep:s,lerp}=T.MathUtils;
const attribute=(n,k)=>new T.BufferAttribute(new Float32Array(n*k),k);
const tau=2*PI;
const dustVertex=`
 attribute vec4 shade;
 attribute vec2 profile;
 varying vec4 vTint;
 varying vec2 vDisk;
 varying float vKind;
 void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   vDisk=uv*2.-1.;
   vTint=shade;
   vKind=profile.y;
   p.xy+=vDisk*profile.x;
   gl_Position=projectionMatrix*p;
 }
`;
const dustFragment=`
 varying vec4 vTint;
 varying vec2 vDisk;
 varying float vKind;
 void main(){
   float r=length(vDisk);
   if (r>=1.)discard;
   float fall=1.-smoothstep(.35,1.,r);
   vec3 c=vTint.rgb;
   float a;
   if(vKind<.5){
     vec2 q=abs(vDisk);
     float light=exp(-37.*r*r);
     float crossBeam=exp(-24.*q.x/(1.025-q.y))*max(0.,1.-q.y)+exp(-24.*q.y/(1.025-q.x))*max(0.,1.-q.x);
     a=fall*(light+.63*crossBeam+.23*exp(-4.*r*r));
     c+=vec3(.77,.79,.97)*light;
   }else{
     vec3 n=vec3(vDisk.x,vDisk.y,sqrt(max(0.,1.-r*r)));
     vec3 key=normalize(vec3(-.37,.54,.73));
     float light=dot(n,key);
     float sheen=pow(max(0.,light),34.);
     float rim=pow(1.-n.z,1.26);
     c=mix(c,vec3(.37,.86,1.3),rim*.73);
     c=c*(.58+.46*max(0.,light))+vec3(1.56,1.64,1.6)*sheen;
     c+=vec3(.41,.16,.23)*exp(-19.*(light-.12)*(light-.12));
     a=(1.-smoothstep(.94,1.,r))*(.9+.1*fall);
   }
   gl_FragColor=vec4(c,clamp(a*vTint.a,0.,1.));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }
`;

// A single dynamic mesh for all pearls, reflected points and glints.
function sparkles(root,capacity){
 const geo=new T.BufferGeometry();
 const pos=attribute(capacity*4,3),uv=attribute(capacity*4,2);
 const colour=attribute(capacity*4,4),profile=attribute(capacity*4,2);
 const indices=[];
 for(let i=0;i<capacity;i++){
   const j=i*4;
   indices.push(j,j+1,j+2,j,j+2,j+3);
   uv.setXY(j,0,0);uv.setXY(j+1,1,0);uv.setXY(j+2,1,1);uv.setXY(j+3,0,1);
 }
 for(const channel of [pos,colour,profile])channel.setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',pos);geo.setAttribute('uv',uv);
 geo.setAttribute('shade',colour);geo.setAttribute('profile',profile);geo.setIndex(indices);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:dustVertex,fragmentShader:dustFragment});
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;
 mesh.name='Pearls and glints';mesh.renderOrder=6;root.add(mesh);
 let count=0;
 return {
   dot(p,c,r,a,kind=0){
     if(a<.008||r<.001||count>=capacity)return;
     for(let j=count*4;j<count*4+4;j++){
       pos.setXYZ(j,p.x,p.y,p.z);profile.setXY(j,r,kind);colour.setXYZW(j,c.r,c.g,c.b,a);
     }
     count++;
   },
   flush(){
     geo.setDrawRange(0,count*6);count=0;
     pos.needsUpdate=profile.needsUpdate=colour.needsUpdate=true;
   }
 };
}

function satin(root,bone,anchor,colour,width,duration,stars,low){
 const length=low?21:37,interval=duration/(length-1);
 const path=Array.from({length:length+2},()=>V());
 const previous=V(),source=V(),tangent=V(),lateral=V(),normal=V(),point=V(),temp=V();
 const y=V(0,1,0),side=V(1,0,0);
 const geo=new T.BufferGeometry();
 const pos=attribute(3*length,3),rgba=attribute(3*length,4),indices=[];
 for(let i=0;i<length-1;i++){
   const a=i*3;
   for(let j=a;j<a+2;j++)indices.push(j,j+3,j+1,j+1,j+3,j+4);
 }
 pos.setUsage(T.DynamicDrawUsage);rgba.setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',pos);geo.setAttribute('color',rgba);geo.setIndex(indices);
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending});
 material.forceSinglePass=true;
 const band=new T.Mesh(geo,material);band.name='Wake · '+bone.name;
 band.frustumCulled=false;band.renderOrder=5;root.add(band);
 let last=-4,sample=0;
 return function paint(t,opacity){
   source.copy(anchor).applyMatrix4(bone.matrixWorld);
   if(last<0||t<last||t-last>.35){
     for(const p of path)p.copy(source);
     previous.copy(source);sample=t;
   }
   while(t-sample>=interval){
     const next=path.pop();sample+=interval;
     next.lerpVectors(previous,source,(sample-last)/max(.00001,t-last));path.unshift(next);
   }
   previous.copy(source);last=t;
   let u=(t-sample)/interval;
   for(let i=0;i<length;i++){
     const age=i/(length-1),fade=(1-age)**1.21*opacity;
     if(i===0)point.copy(source);
     else point.lerpVectors(path[i],path[i-1],u);
     tangent.copy(i?path[i-1]:source).sub(path[i+1]).normalize();
     lateral.crossVectors(tangent,Math.abs(tangent.y)>.91?side:y).normalize();
     normal.crossVectors(lateral,tangent);
     point.y+=age*age*.407;
     const turn=.54*sin(4.2*age-2.1*t)+.37;
     const r=width*(.46+.54*sin(PI*age)**.64);
     normal.multiplyScalar(cos(turn)).addScaledVector(lateral,sin(turn)).multiplyScalar(r);
     for(let j=0;j<3;j++){
       const k=i*3+j;
       temp.copy(point).addScaledVector(normal,j-1);pos.setXYZ(k,temp.x,temp.y,temp.z);
       rgba.setXYZW(k,colour.r,colour.g,colour.b,j===1?.96*fade:.064*fade);
     }
     if(i%2===0){
       const phase=2.7*i+3.5*t;
       temp.copy(point).addScaledVector(lateral,.112*sin(phase)*age);
       temp.y+=.11*age*cos(phase);
       stars.dot(temp,colour,.038+.116*(.5+.5*sin(phase))**3,fade*1.18);
     }
   }
   pos.needsUpdate=rgba.needsUpdate=true;
   return source;
 };
}

export function wake(parent,f,low,reduced){
 const root=new T.Group();root.name='Ondine’s ribbons';parent.add(root);
 const C=n=>new T.Color(n);
 const glow=C(0xffecba),pink=C(0xff8aca),blue=C(0x65ebff),violet=C(0xe3beff);
 const stars=sparkles(root,low?134:232);
 const ribbon=(name,xyz,c,w,d)=>satin(root,f.pony.root.getObjectByName(name),V(...xyz),c,w,d,stars,low);
 const horn=ribbon('Poll',[.078,.182,.302],glow,.094,1.269);
 const fan=ribbon('FlukeHigh5',[.008,-.016,-.091],pink,.165,1.572);
 const silk=ribbon('FlukeLow5',[.002,-.063,-.043],blue,.159,1.483);
 const temp=V(),arc=V(),bead=V(),impact=V();
 const pearls=low?21:36;
 let start=-50,side=1;
 function send(t){
   start=t;side*=-1;
 }
 function draw(t){
   f.pivot.updateWorldMatrix(true,true);
   const opacity=s(t,0,.91)*(1-.81*s(t,29.67,32));
   const ink=reduced?0:opacity;
   const tip=horn(t,ink);
   fan(t,ink);silk(t,ink);
   const pulse=.5+.5*cos(t*PI*3);
   stars.dot(tip,glow,.264+.108*pulse,.93);
   stars.dot(tip,glow,.037+.008*pulse,1,1);
   // A pair of loose spirals opens like the lip of a shell. Their
   // pearls are spread through the volume behind the dancer.
   const open=s(t,3,9)*(1-s(t,26.3,31));
   if(!reduced)for(let i=0;i<pearls;i++){
     const h=i/pearls,a=(i%2?.42:-.42)+h*tau*2.11-.66*t;
     const w=.67+.17*sin(a+t);
     const x=2.73*sin(a),y=.56+h*4.21+.389*cos(a*1.69);
     temp.set(12+x,y,-30.98+w*2.12*cos(a));
     const glitter=(.5+.5*cos(t*4.86+i))**7;
     stars.dot(temp,i%3?blue:glow,.043+.027*sin(i+.72*t),open*.88,1);
     stars.dot(temp,violet,.136+.281*glitter,open*(.68+.32*glitter));
   }
   const elapsed=t-start,u=s(elapsed,0,1.37);
   if(elapsed<2.86){
     if(elapsed<=1.37){
       arc.set(12+.46*side,1.29,-19.73);bead.lerpVectors(arc,tip,u);
       bead.x+=side*1.18*sin(u*PI);bead.y+=1.24*sin(u*PI);
       stars.dot(bead,glow,.069+.077*u,1,1);
       stars.dot(bead,pink,.39,.56);
       impact.copy(bead);
     }
     if(elapsed>1.32){
       const v=s(elapsed,1.32,2.86);
       for(let i=0;i<31;i++){
         const a=i*2.4,r=v*(.64+.57*sin(i)**2);
         temp.set(r*cos(a),r*sin(a)+.52*v,.4*v*cos(7*a)).add(impact);
         stars.dot(temp,i%2?glow:pink,.132*(1-.65*v),1-v);
       }
     }
   }
   stars.flush();
 }
 return {send,draw,root};
}
