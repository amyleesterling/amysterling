import * as T from 'three';
import {V,TAU,group,add,halo} from '../cretaceous/field.js';
import {Inlay,pearl,champagne,gold,teal,lake,plum} from './ornaments.js?v=opal5';
import {tide} from './coast-plan.js?v=cove50';
const {sin,cos,PI,sqrt,abs,pow}=Math;
const palette=[0xff6496,0xff9d65,0xffd86a,0x42c9b9,0x598bee,0x946abf];
const timber=0x815047;

// A deep, curved hull and two bellied silk sails cut from different
// parts of the same rainbow. Spar, bolt ropes and seams share the cut.
function cutter(parent,low,i){
 const b=new Inlay(low);
 function hull(s,u,v){
   const l=2*u-1;
   const w=(1-.35*(1-v)**2)*pow(1-l*l,.74);
   return V(l*(2.68+v*.33),-.55+1.23*v+.39*l**4,(s*2-1)*.873*w);
 }
 for(const side of [0,1]){
   b.cloth('panel',(u,v)=>v<.27?timber:v<.86?lake:pearl,(u,v)=>hull(side,u,v),30,12);
   for(const v of [.76,.98])b.strand('gilt',gold,v<.9?.023:.057,t=>hull(side,t,v),31);
   for(let k=0;k<9;k++){
     const p=hull(side,.168+.083*k,.62);
     b.ring('gilt',champagne,p.x,p.y,p.z,.096,.016,null,null,16);
     b.bead('pane',0x263862,p.x,p.y,p.z,.09,.09,.021);
   }
   // Forestays and paired shrouds run to the two gunwales.
   b.rod('wood',timber,hull(side,.19,1),V(0,5.47,0),.013);
   b.rod('wood',timber,hull(side,.74,1),V(0,5.12,0),.011);
 }
 b.cloth('wood',0xd69b61,(v,u)=>hull(v,u,.948),6,34);
 b.rod('wood',timber,V(0,.19,0),V(0,5.89,0),.1,.05,12);
 b.rod('gilt',gold,V(-3.55,1,.17),V(-2.31,.76,.11),.029,.057);
 b.bead('gilt',gold,0,5.9,0,.111);
 for(const sign of [-1,1]){
   const w=sign<0?3.12:2.58;
   const sail=(u,v)=>{
     const x=(1-v)*u;
     const y=1.31+(sign<0?3.32:4.17)*v-.057*sin(u*PI)*(1-v)+.24*x;
     return V(sign*(.102+w*x),y,.103+sin(u*PI)*.741*(1-v)+sin(v*PI)*.13);
   };
   for(let n=0;n<6;n++)b.cloth('silk',(i+n)%2===0&&sign<0?pearl:palette[(n+i*2+(sign<0?1:0))%6],(u,v)=>sail(u,(n+v)/6),12,4);
   for(const edge of [t=>sail(0,t),t=>sail(1,t),t=>sail(t,0)])b.strand('gilt',champagne,.018,edge,21);
   b.rod('wood',timber,sail(0,0),sail(1,0),.041,.033);
 }
 b.cloth('silk',palette[(i+3)%6],(u,v)=>V(u*1.436,5.85-.55*v*(1-u)+.071*sin(u*6),.131*sin(u*6)),14,3);
 const boat=b.finish(parent,false);
 boat.name='Silk cutter';
 return boat;
}

export function sailBay(parent,low){
 const root=group(parent);
 const boats=[[-9,-64,.24,.74],[31,-44,.87,.61],[58,-15,-.41,1.11],[44,-31,.16,.72],[72,-30,.87,.68]].map(([x,z,a,h],i)=>{
   const boat=cutter(root,low,i);
   boat.scale.setScalar(h);
   return {x,z,a,h,boat,signal:-18};
 });
 const tick=t=>{
   for(const [i,p] of boats.entries()){
     const {x,z,a,boat}=p;
     const wave=t*.84+i*1.8,lift=Math.max(0,1-.18*(t-p.signal));
     boat.position.set(x+1.33*sin(t*.13+i*2.4)+lift*sin(t)*.52,tide+.091+.073*sin(wave),z+.49*sin(t*.34+i));
     boat.rotation.set(.055*cos(wave),a+.123*sin(t*.25+i),.019*sin(1.4*wave)+.048*lift*cos(t*3.9),'YXZ');
   }
 };
 tick.activate=t=>{for(const boat of boats)boat.signal=t};
 tick.touch=(ray,t)=>{
   const p=boats.find(p=>ray.intersectObject(p.boat,true)[0]);
   if(!p)return;
   p.signal=t;
   return {at:p.boat.position,text:'The skipper rocks the boat to say hello.',hz:292,notes:[1,1.25,1.5,2,1.5]};
 };
 return tick;
}

// The waterfall follows a parabola from the stone lip to a sheet of
// aerated mist. Measured in the same coordinates as the spring below.
export function falls(parent,cliff,low){
 const mesh=cliff.scene.getObjectByProperty('isMesh',true);
 const root=group(parent,47,0,65);root.rotation.y=.38;
 const spurs=[[0,-1.16,1,.36,1.25,.83,PI],[6,-1.74,-2.34,.241,.84,.73,.78],[-6,-1.57,-2.64,.247,.88,.87,2.41]];
 for(const [x,y,z,w,h,d,a] of spurs){
   const m=add(root,mesh.geometry,mesh.material);
   m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=a;
 }
 const clock={value:0},dark={value:0};
 const mat=new T.ShaderMaterial({
   uniforms:{clock,dark},side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
   vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`
    uniform float clock,dark;
    varying vec2 st;
    float fall(float u,float v,float d){
      return .5+.5*sin(u*1.43+sin(u*.341+d)+1.34*sin(u*1.92+v*1.41)+.59*sin(v*.94+u*3.1));
    }
    void main(){
      float distanceDown=sqrt(1.002-st.y);
      float v=distanceDown*32.-10.*clock,u=st.x*102.;
      float streak=.44*fall(u,v,.87*clock)+.34*fall(3.18*u,v*1.3,1.12*clock)+.22*fall(10.*u,v*1.84,clock);
      float foam=1.-smoothstep(.08,.36,st.y);
      vec3 col=mix(vec3(.045,.57,.61),vec3(1.08,1.34,1.27),streak+.27*foam);
      float mist=1.-smoothstep(.32,.53,abs(st.x-.5));
      gl_FragColor=vec4(col*mix(vec3(1.),vec3(.19,.38,.65),dark),(.36+.67*streak+.15*foam)*mist);
      #include <colorspace_fragment>
    }`
 });
 for(let k=0;k<6;k++){
   const g=new T.PlaneGeometry(1,1,low?18:36,32),p=g.attributes.position,uv=g.attributes.uv;
   for(let j=0;j<p.count;j++){
     const u=uv.getX(j),v=1-uv.getY(j);
     p.setXYZ(j,(k-2.5)*.9+(u-.5)*(1.1+v),8.12+.52*cos(k*1.8)-9.04*v*v,
       -.45-5.42*v+.17*sin(9*u+2*k));
   }
   const m=add(root,g,mat,false,false);m.renderOrder=3;
 }
 const mist=halo([[0,.77],[.5,.34],[1,0]]),foam=[];
 for(let i=0;i<19;i++){
   const particle=new T.Sprite(new T.SpriteMaterial({map:mist,depthWrite:false,transparent:true,color:0xd8ffff}));
   particle.renderOrder=4;foam.push(particle);root.add(particle);
 }
 return (t,night)=>{
   clock.value=t;dark.value=night;root.visible=true;
   for(const [i,p] of foam.entries()){
     const u=(t*.64+i*.27)%1;
     p.position.set(3.19*sin(i*2.4)+u*cos(6*i),1.71*u-.09,-5.6-1.458*u);
     p.scale.set(1.54+u,1.44+u,1);
     p.material.opacity=(1-u)*(.62-.44*night);
   }
 };
}
