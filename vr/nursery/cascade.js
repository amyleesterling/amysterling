// A shallow stream breaks into ribbons over two shelves before reaching
// the lily pond. The water accelerates away from each lip under gravity.
import * as T from 'three';
import {V,TAU,add,halo} from '../cretaceous/field.js';
import {seed,economical} from './landscape.js?v=horizon1';

const {cos,sin,sqrt,max}=Math;
const top=2.37,middle=.72,foot=-.20;
const ridge=-46.27,step=-44.82;
const width=2.36;
function profile(r,z,w){
 return .98+r*w+.19*sin(.88*z-.68)+.037*cos(7*r+.55*z);
}

export function spill(scene,time,flow){
 const geometry=new T.BufferGeometry(),positions=[],indices=[],uv=[],breaks=[];
 const cols=economical?27:57;
 let first=0;
 function pour(y,next,z,distance,lip,lead,radius,shift){
   const rows=24;
   const duration=sqrt(2*(y-next+.05)/9.81);
   const row=positions.length/3;
   for(let j=0;j<=rows;j++){
     const t=(j-6)/(rows-6),u=max(t,0);
     for(let i=0;i<=cols;i++){
       const v=i/cols,r=v-.5;
       const current=1+.056*sin(22*r+shift)+.04*sin(47*r);
       const run=t<0?3*t*lip:distance*t*current;
       const x=profile(r,z+max(0,run),width*radius*(1+.19*u*u));
       const height=y-.5*9.81*(u*duration)**2+.053*sin(r*23+shift)+.031*cos(66*r+run*2);
       positions.push(x,height,z+run+.048*sin(33*r));
       uv.push(v,first+(t<0?3*t*lip*duration/distance:u*duration)+.013*cos(17*r));
       breaks.push(u);
       if(i&&j){
         const a=row+j*(cols+1)+i;
         indices.push(a-1,a,a-cols-2,a-cols-2,a,a-cols-1);
       }
     }
   }
   first+=duration+lead;
 }
 pour(top,middle,ridge,.824,2.9,.27,.93,1.58);
 pour(middle,foot,step,.69,.99,.21,1.14,.9);
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.setAttribute('fall',new T.Float32BufferAttribute(breaks,1));
 geometry.setIndex(indices);
 geometry.computeVertexNormals();
 const sheet=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
   uniforms:{flow:{value:flow},clock:time},
   vertexShader:`
     varying vec2 point;
     attribute float fall;
     varying float falling;
     varying vec3 n;
     varying float distanceToEye;
     void main(){
       point=uv;falling=fall;n=normal;
       distanceToEye=length(cameraPosition-position);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     uniform sampler2D flow;
     uniform float clock;
     varying vec2 point;
     varying float falling;
     varying vec3 n;
     varying float distanceToEye;
     void main(){
       float t=point.y-clock;
       vec2 stream=vec2(point.x,t);
       float micro=texture2D(flow,stream*vec2(2.84,.76)).r;
       float wake=texture2D(flow,stream*vec2(.75,.26)).g;
       float sheet=texture2D(flow,vec2(point.x*.53,.41)).r;
       float edge=smoothstep(.0,.094,min(point.x,1.-point.x));
       float fade=.12+.88*smoothstep(.11,.89,falling);
       float strands=.5+.27*sin(313.*point.x+3.*wake)+.23*sin(77.*point.x+2.*micro);
       float foam=smoothstep(.19,.84,.54*micro+.42*wake+.23*fade+.16*strands-.19);
       float broken=smoothstep(.14,.62,sheet+.23*micro-.25*fade);
       float glitter=smoothstep(.64,.92,micro*.7+.4*strands);
       vec3 col=mix(vec3(.029,.165,.141),vec3(.71,.92,.81),foam+.25*strands);
       col+=vec3(.84,.79,.55)*(.34*glitter+.19*abs(n.y)*wake);
       float haze=1.-exp(-.0013*distanceToEye*distanceToEye);
       col=mix(col,vec3(.55,.71,.55),haze);
       gl_FragColor=vec4(col,edge*min(1.,.14+.66*broken+.31*foam));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 });
 const water=add(scene,geometry,sheet,false,false);water.renderOrder=1;water.name='Fern falls';
 // Droplets leave both spray pools on short ballistic arcs.
 const n=economical?144:295,points=[],random=seed(824);
 for(let i=0;i<n;i++){
   const lower=i%3,r=random()-.5;
   const z=lower?step+.69:ridge+.824;
   points.push(profile(r,z,lower?2.39:1.94),lower?foot:middle,z+.018);
 }
 const ge=new T.BufferGeometry();
 ge.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const spray=new T.PointsMaterial({color:0xe0f6f0,map:halo([[0,1],[.53,.6],[1,0]]),
   transparent:true,opacity:.6,size:.085,depthWrite:false});
 spray.onBeforeCompile=s=>{
   s.uniforms.clock=time;
   s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float rand=fract(sin(62.41*position.x+13.*position.y)*732.19);
     float spin=fract(sin(145.99*position.x)*51.97);
     float up=.46+rand*1.6;
     float t=fract(spin+clock*4.905/up)*up/4.905;
     transformed+=vec3((spin-.5)*t, .04+(up-4.905*t)*t, (.88-.68*rand)*t);
   `);
 };
 const drops=new T.Points(ge,spray);
 drops.renderOrder=2;scene.add(drops);
}

// Soft slanting pools of light, strongest high in the canopy. The
// foreground and the ground fade out to avoid a veil over the plants.
export function skylights(scene){
 const rays=[],random=seed(8754);
 const direction=V(-.53,.84,-.67).normalize();
 const aim=new T.Quaternion().setFromUnitVectors(V(0,1,0),direction);
 const cone=new T.CylinderGeometry(.27,1.4,1,economical?8:13,1,true);
 const shafts=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
     varying vec3 n,v;
     varying float h;
     void main(){
       vec4 p=viewMatrix*instanceMatrix*vec4(position,1.);
       n=mat3(viewMatrix)*mat3(instanceMatrix)*vec3(normal.x,0.,normal.z);
       v=-p.xyz;h=uv.y;
       gl_Position=projectionMatrix*p;
     }`,
   fragmentShader:`
     varying vec3 n,v;
     varying float h;
     void main(){
       float rim=max(0.,dot(normalize(v),normalize(n)));
       float mask=smoothstep(.055,.43,h)*(1.-smoothstep(.66,1.,h));
       mask*=smoothstep(2.1,7.,length(v))*(1.-smoothstep(20.,35.,length(v)));
       gl_FragColor=vec4(.99,.87,.54,.112*rim*rim*mask);
     }`
 });
 for(const [x,d] of [[1.9,7.2],[-.3,16],[2.2,23.3],[-2.7,39.1],[6.4,41.4]]){
   for(let i=0;i<(economical?3:5);i++){
     const r=i?.15+.44*random():1.38;
     const mid=V(x+(random()-.5)*3.6,0,-d+.94*sin(TAU*random())).addScaledVector(direction,5.8);
     rays.push(new T.Matrix4().compose(mid,aim,V(r,16,r)));
   }
 }
 const all=new T.InstancedMesh(cone,shafts,rays.length);
 rays.forEach((m,i)=>all.setMatrixAt(i,m));
 all.renderOrder=4;
 scene.add(all);
}
