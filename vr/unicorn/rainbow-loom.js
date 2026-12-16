// A ribbon is drawn in visitor space but lives in the sky. It has a
// separate surface for each stroke, so the ends can cross and loop in VR.
import * as T from 'three';
import {V} from '../cretaceous/field.js';

export const stones=[
  ['Opal','ff488b ff9051 ffe453 68f796 46d7ff 7072fa d453ff'],
  ['Ruby','ff1575 ff507f fda7ab fff4cc ffc575 fd6ca7 b835ee'],
  ['Aqua','4f26c9 567afe 2ffffa d6ffff 55efde 00b5ff a175ff'],
  ['Amethyst','5d00bc 852aff e059ff ffbbe9 89ecff 408aff 6233ed'],
  ['Sunstone','ff5c8c fe774c ffb446 fffe8e fffadc ffc75a fa67b7']
].map(([name,list])=>({name,bands:list.split(' ').map(s=>'#'+s)}));
const {min,max,hypot,PI,sin,cos}=Math;
const {clamp,smoothstep}=T.MathUtils;
const lengthOf=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const limit=8,capacity=192;
const arc=(x,y,r,h)=>Array.from({length:68},(_,i)=>{
  const u=i/67;return [x-r*cos(PI*u),y+h*sin(PI*u)];
});
export function span(a,b){
 const d=lengthOf(a,b);
 if(d<.047)return arc(a[0],a[1],.255,.19);
 const p=a[0]<=b[0]?a:b,q=p===a?b:a;
 const h=clamp(d*.48,.1,.73);
 return Array.from({length:68},(_,i)=>{
   const v=i/67,u=.5-.5*cos(PI*v);
   return [p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u+h*sin(PI*v)];
 });
}

function silk(parent,time){
 const geometry=new T.BufferGeometry(),n=capacity*2;
 const p=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
 const uv=new T.BufferAttribute(new Float32Array(n*2),2).setUsage(T.DynamicDrawUsage);
 const indices=[];
 for(let i=0;i<n-2;i+=2)indices.push(i,i+1,i+2,i+2,i+1,i+3);
 geometry.setIndex(indices);geometry.setAttribute('position',p);geometry.setAttribute('uv',uv);
 const bands=Array.from({length:7},()=>new T.Color());
 const shader=new T.ShaderMaterial({
   uniforms:{time,bands:{value:bands},strength:{value:1}},
   transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
   vertexShader:`varying vec2 st;varying float tilt;
     void main(){
       st=uv;vec4 v=modelViewMatrix*vec4(position,1.);
       tilt=dot(normalize(-v.xyz),normalize(normalMatrix*vec3(1.,0.,0.)));
       gl_Position=projectionMatrix*v;
     }`,
   fragmentShader:`uniform vec3 bands[7];uniform float time,strength;
     varying vec2 st;varying float tilt;
     float bell(float x){return exp(-x*x);}
     float hash(vec2 p){return fract(sin(dot(p,vec2(13.52,79.13)))*713.31);}
     void main(){
       float y=st.y,u=st.x;
       float k=clamp((y+.735)*4.1,0.,6.);
       int band=int(floor(k));
       vec3 col=mix(bands[band],bands[min(6,band+1)],smoothstep(.14,.86,fract(k)));
       float ribbon=1.-smoothstep(.75,.96,abs(y));
       float halo=bell(y*.8)*(1.-smoothstep(1.25,1.84,abs(y)));
       float glint=bell(13.*sin(u*3.36-time*1.6+tilt*1.14+.12*y));
       float shine=.22*bell(11.*(y-.53))+.24*bell(19.*(abs(y)-.8));
       vec2 speck=vec2(u*16.,y*1.48),a=abs(fract(speck)-.5);
       float flicker=.5+.5*sin(time*4.4+18.*hash(floor(speck)));
       float star=max(bell(a.x*24.+a.y*3.),bell(a.y*31.+a.x*3.))*smoothstep(.42,.84,hash(floor(speck)));
       col+=vec3(.79,.86,1.)*(shine+.2*glint+star*flicker*2.);
       gl_FragColor=vec4(col,strength*min(.97,.81*ribbon+.32*halo));
       #include <colorspace_fragment>
     }`
 });
 const ribbon=new T.Mesh(geometry,shader);
 ribbon.frustumCulled=false;ribbon.name='Hand-painted spectrum';parent.add(ribbon);
 function shape(raw,style){
   const count=raw.length;
   for(const [k,c] of stones[style].bands.entries())bands[k].set(c);
   // Round off hand jitter while preserving the exact endpoints.
   const points=raw.map((a,i)=>i===0||i===count-1?a:[
     (raw[i-1][0]+2*a[0]+raw[i+1][0])*.25,
     (raw[i-1][1]+2*a[1]+raw[i+1][1])*.25
   ]);
   const dirs=[];
   let travelled=0,dx=1,dy=0;
   for(let i=0;i<count;i++){
     const a=points[max(0,i-1)],b=points[min(i+1,count-1)],d=lengthOf(a,b);
     if(d>.0001){dx=(b[0]-a[0])/d;dy=(b[1]-a[1])/d}
     dirs.push([-dy,dx]);
     travelled+=lengthOf(a,points[i]);
   }
   let u=0;
   for(const [i,[x,y]] of points.entries()){
     if(i)u+=lengthOf(points[i-1],points[i]);
     const [nx,ny]=dirs[i],width=.081*(.35+.65*smoothstep(min(u,travelled-u),0,.072));
     for(let j=0;j<2;j++){
       const side=j?1:-1;
       p.setXYZ(2*i+j,x+nx*width*side,y+ny*width*side,.009*sin(6*u)+.002*side);
       uv.setXY(2*i+j,u,1.84*side);
     }
   }
   p.needsUpdate=uv.needsUpdate=true;
   geometry.setDrawRange(0,max(0,count-1)*6);
 }
 return {ribbon,shape};
}

// Public layer for pointer, keyboard, laser and pinch input. No render
// targets or additional resource downloads. Geometry is reused on undo.
export function rainbowLoom(parent,sound,reduced=false){
 const group=new T.Group(),time={value:0},surface=new T.Group();
 group.name='Rainbow studio';group.visible=false;parent.add(group);group.add(surface);
 const panel=new T.Plane(V(0,0,1),1),inverse=new T.Matrix4(),ray=new T.Ray(),pt=V();
 const strokes=[],pool=[];
 const jewel=new T.OctahedronGeometry(.024);
 const cut=new T.MeshStandardMaterial({metalness:.24,roughness:.16,emissive:0xffffff,emissiveIntensity:.11});
 const ends=new T.InstancedMesh(jewel,cut,2*limit+1);
 ends.frustumCulled=false;ends.count=0;surface.add(ends);
 const pin=new T.Object3D(),ink=new T.Color();
 let id='',brush=0,active=false,points=null,first=null,fly=-1,seconds=0,bell=-1,bellIndex=-1,saved='';
 let halfWidth=.4,wand=[0,.1],keyboard=false,noteChanged=()=>{},depth=7.6;
 const here=V();
 function chime(sample,force=false){
   const note=clamp(Math.floor((sample[1]+.4)*7),0,8);
   if(!force&&(seconds-bell<.128||note===bellIndex))return;
   bellIndex=note;bell=seconds;
   const pitch=329.63*2**([0,2,4,7,9,12,14,16,19][note]/12);
   sound.sing(here,pitch,[1],.055);
 }
 function cursor(where,color,index){
   pin.position.set(where[0],where[1],.026);
   pin.rotation.set(.07,seconds*.993+index*.57,.06);
   pin.scale.set(1,1.39,1);
   pin.updateMatrix();
   ends.setMatrixAt(index,pin.matrix);ends.setColorAt(index,ink.set(stones[color].bands[1]));
 }
 function gems(){
   let i=0;
   for(const line of strokes){
     cursor(line.path[0],line.color,i++);cursor(line.path.at(-1),line.color,i++);
   }
   if(first)cursor(first,brush,i++);
   if(active&&keyboard&&!points&&i<2*limit+1)cursor(wand,brush,i++);
   ends.count=i;ends.instanceMatrix.needsUpdate=true;
   if(ends.instanceColor)ends.instanceColor.needsUpdate=true;
 }
 function paint(index,line){
   pool[index]??=silk(surface,time);
   const {ribbon,shape}=pool[index];
   shape(line.path,line.color);ribbon.visible=true;ribbon.renderOrder=25+index;
 }
 function rebuild(){
   for(const part of pool)part.ribbon.visible=false;
   strokes.forEach((line,i)=>paint(i,line));
   gems();
 }
 function save(){
   try{
     const state=strokes.map(({color,path})=>[color,path.map(([x,y])=>[Math.round(x*1e4),Math.round(y*1e4)])]);
     localStorage.setItem('vale.rainbows.'+id,JSON.stringify(state));
   }catch{/* A private browser can still keep the current sky. */}
 }
 function recall(){
   let lines;
   try{lines=JSON.parse(localStorage.getItem('vale.rainbows.'+id))}catch{}
   if(!Array.isArray(lines))return;
   for(const line of lines.slice(-limit)){
     if(!Array.isArray(line))continue;
     const [color,path]=line;
     if(!Number.isInteger(color)||!stones[color]||!Array.isArray(path)||path.length<2||path.length>capacity)continue;
     if(!path.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<50000)))continue;
     strokes.push({color,path:path.map(([x,y])=>[x/1e4,y/1e4])});
   }
 }
 function open(place,camera,notify){
   if(saved!==place){strokes.length=0;id=saved=place;recall()}
   noteChanged=notify;active=true;group.visible=true;fly=-1;points=null;first=null;
   wand=[0,.11];keyboard=false;
   halfWidth=camera.isPerspectiveCamera?clamp(.72*Math.tan(camera.fov*PI/360)*camera.aspect/camera.zoom,.112,.421):.411;
   camera.getWorldPosition(here);group.position.copy(here);
   const front=V(0,0,-1).transformDirection(camera.matrixWorld);
   group.rotation.set(clamp(Math.asin(front.y),-.32,.39),Math.atan2(-front.x,-front.z),0,'YXZ');
   depth=id==='clouds'?8.12:4.8;
   surface.position.set(0,0,-depth);surface.scale.setScalar(depth);
   group.updateWorldMatrix(true,true);
   inverse.copy(group.matrixWorld).invert();
   rebuild();noteChanged();
 }
 function project(r){
   ray.copy(r).applyMatrix4(inverse);
   if(!ray.intersectPlane(panel,pt)||ray.direction.z>-.21)return null;
   // Match the angle that a controller offset from the eye subtends at
   // the visible canvas, not at a small virtual screen near the face.
   const d=-(depth+ray.origin.z)/ray.direction.z;
   return [clamp((ray.origin.x+ray.direction.x*d)/depth,-2.7,2.7),
     clamp((ray.origin.y+ray.direction.y*d)/depth,-1.26,2.45)];
 }
 function down(r){
   if(!active||points)return false;
   const at=Array.isArray(r)?r:project(r);if(!at)return false;
   keyboard=Array.isArray(r);points=[at];chime(at,true);return true;
 }
 function move(r){
   if(!points||!active)return;
   const at=Array.isArray(r)?r:project(r);
   if(!at||lengthOf(points.at(-1),at)<.009)return;
   if(points.length===capacity)points=points.filter((_,i)=>!(i%2)||i===capacity-1);
   points.push(at);
   if(first&&lengthOf(points[0],at)<.048&&points.length<4)return;
   if(first){first=null;gems()}
   paint(strokes.length,{path:points,color:brush});chime(at);
 }
 function up(cancel=false){
   if(!points)return;
   let path=points;points=null;
   if(cancel){rebuild();return}
   if(path.length<4&&lengthOf(path[0],path.at(-1))<.038){
     if(!first){first=path[0];rebuild();noteChanged();return}
     path=span(first,path[0]);
   }
   first=null;
   if(strokes.length===limit)strokes.shift();
   strokes.push({path,color:brush});rebuild();save();noteChanged();
 }
 function tool(which){
   if(typeof which==='number'&&stones[which]){
     brush=which;sound.sing(here,330*2**(which/5),[1,1.5],.042);
   }else if(which==='undo'){
     if(!first)strokes.pop();
     first=points=null;save();rebuild();
   }else if(which==='clear'){
     strokes.length=0;first=points=null;save();rebuild();
   }else if(which==='arch'){
     const a=first||[-halfWidth,-.074];first=null;
     down(a);up();down([a[0]+(a[0]>0?-2:2)*halfWidth,a[1]]);up();keyboard=false;gems();return;
   }
   noteChanged();
 }
 function close(launch=false){
   active=false;points=first=null;rebuild();noteChanged=()=>{};
   fly=launch?seconds:-1;
   group.visible=!!(launch&&strokes.length);
 }
 function update(dt,site){
   if(!group.visible)return;
   if(site!==id){close();return}
   seconds+=dt;time.value=reduced?0:seconds;
   if(fly>=0){
     const u=reduced?1:smoothstep(seconds-fly,0,2.6);
     const scale=depth+(id==='clouds'?34:5)*u;
     surface.scale.setScalar(scale);surface.position.set(0,u*scale*.046,-scale);
     for(const {ribbon} of pool)ribbon.material.uniforms.strength.value=1-.18*u;
   }else for(const {ribbon} of pool)ribbon.material.uniforms.strength.value=1;
   if(!reduced&&dt)gems();
 }
 function key(k){
   if(/^[1-5]$/.test(k)){tool(Number(k)-1);return}
   if(k==='backspace'){tool('undo');return}
   if(k===' '||k==='enter'){if(points)up();else down(wand.slice());return}
   const dx=(k==='arrowright')-(k==='arrowleft'),dy=(k==='arrowup')-(k==='arrowdown');
   if(dx||dy){
     wand=[clamp(wand[0]+.042*dx,-.79,.79),clamp(wand[1]+.042*dy,-.38,.58)];
     if(points)move(wand);
     else{keyboard=true;gems()}
   }
 }
 return {open,down,move,up,update,tool,close,key,group,get active(){return active},get color(){return brush},
   get count(){return strokes.length},get seed(){return !!first},get points(){return !!points}};
}
