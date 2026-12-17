import {waterClear} from './basin.js?v=coast2';
import {standalone} from './quality.js?v=zoo1';
import {largeGlade} from './clearing.js?v=coast2';
import {lane} from './road.js?v=coast2';
import * as T from 'three';
import {texture,rand,batch,C,TAU,V,Garden} from '../cretaceous/field.js';
const {sin,cos,PI}=Math;

// Draw fine pinnae, veins and a tapered rachis once, then bend the textured
// surface along the length of every frond. All rotations stay in world space.
export function pinnae(randFn=rand){
 const tex=texture(256,512,c=>{
   c.lineCap='round';
   for(let j=0;j<29;j++){
     const t=j/29,y=468-450*t;
     c.lineWidth=4-3*t;c.strokeStyle='#bfc169';c.beginPath();c.moveTo(128,y+44);c.lineTo(128,y-19);c.stroke();
     for(const side of [-1,1]){
       const span=107*(.39+.61*sin(PI*(.15+.85*t))**.6)*(1-t**4)*randFn(.89,1.06);
       c.save();c.translate(128,y+side*4);c.scale(side,1);
       const slope=randFn(.22,.43)+t*.26;
       const g=c.createLinearGradient(0,0,span,-span*slope);
       g.addColorStop(0,'#56733c');g.addColorStop(.46,j%3?'#acc45a':'#98b64c');g.addColorStop(1,'#d6df80');
       c.fillStyle=g;c.beginPath();c.moveTo(-1,3);
       c.bezierCurveTo(span*.27,8,span*.91,-slope*span+13,span,-slope*span);
       c.bezierCurveTo(span*.84,-slope*span-5,span*.27,-16,-1,-3);c.fill();
       c.strokeStyle='#f2ed98ab';c.lineWidth=1.35;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.48*span,-span*slope*.26,span,-span*slope);c.stroke();
       c.restore();
     }
   }
 });
 tex.anisotropy=4;return tex;
}
function rosette(){
 const p=[],uv=[],idx=[],steps=standalone?3:5;
 for(let j=0;j<10;j++){
   const a=j*2.4,h=.19+j*.065,len=rand(.65,1.1)*(1-.055*j);
   for(let k=0;k<=steps;k++){
     const t=k/steps,r=t*len,y=t*h+sin(PI*t)*.27;
     for(const side of [-1,1]){
       const w=side*.205*len;
       p.push(cos(a)*r-sin(a)*w,y+side*.032*t,sin(a)*r+cos(a)*w);
       uv.push((side+1)/2,t);
     }
     const n=p.length/3-1;if(k)idx.push(n-3,n-2,n,n-3,n,n-1);
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
export function understory(time,floor,bank){
 const geo=rosette();
 const mat=new T.MeshPhongMaterial({side:T.DoubleSide,map:pinnae(),alphaTest:.35,shininess:48,specular:0x788877});
 mat.onBeforeCompile=s=>{
   s.uniforms.time=time;
   s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    // Stable per-plant variation in frond length, curl and spread.
    float seed=dot(instanceMatrix[3].xz,vec2(7.53,13.71));
    float frond=sin(seed+position.x*3.2+position.z*2.);
    transformed.xz*=1.+.19*frond;
    transformed.y*=1.+.27*cos(seed);
    transformed.y+=uv.y*uv.y*.034*sin(time*1.54+instanceMatrix[3].z+position.z*3.);
   `);
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     float edge=1.-smoothstep(.34,.93,diffuseColor.a);
     float light=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
     outgoingLight+=diffuseColor.rgb*(edge*.92+light*.29);
     #include <opaque_fragment>
   `);
 };
 return (near,close,z0,local,width,i)=>{
   const beds=[],leaf=new Garden();
   const bed=(x,z,s)=>{
     beds.push([x,floor(x,z)-.013,z,s,rand(0,TAU),C('#528465').lerp(C(['#cdd785','#ded99c','#b6dc92','#a7b791'][i]||'#a9c781'),rand())]);
   };
   for(let j=0;j<180;j++){
     const z=z0+rand(-18,8),x=j<70?rand(-8,-1.8):j<140?bank(z)-rand(.55,3.1):rand(2,14);
     bed(x,z,j<140?rand(.42,1.66):rand(.12,.31));
   }
   for(let j=0;j<94;j++){
     const [x,z]=local(rand(-width-2,width+2),rand(-6.3,-1.95));
     if(x>1.85&&x<14)bed(x,z,rand(.41,i===1?1.06:1.58));
   }
   for(const sign of [-1,1])for(let j=0;j<18;j++){
     const [x,z]=local(sign*(width+rand(.02,1.15)),rand(-1.7,1.4));
     if(x>1.7&&x<14)bed(x,z,rand(.32,.96));
   }
   // Ribbon of low ground cover on the far bank and alongside the track.
   for(let j=0;j<54;j++){
     const z=z0-18+j*.48,x=bank(z)+14.6+.48*sin(j*1.27);
     beds.push([x,floor(x,z)-.04,z,2.9+sin(j*3.17),j,'#74934b']);
     beds.push([-2.75+.56*sin(j*1.4),0,z,1+.64*cos(j*2.19),j,'#8eb067']);
   }
   for(let j=0;j<53;j++){
     const x=2.46+(j*7.41)%11,z=z0-16-7*(.5+.5*cos(2.43*j));
     beds.push([x,0,z,1.1+.84*cos(j*3.4),j,'#8daf62']);
   }
   batch(near,geo,mat,beds.filter(([x,,z,h],k)=>(!standalone||k%3!==0)&&
     (h<.41&&Math.abs(x-lane(z))>1.76&&!waterClear(x,z)||!largeGlade(x,z,h*.55))));
   // Scattered dry magnoliid leaves and twigs near the animals' feet.
   for(let j=0;j<86;j++){
     const [x,z]=local(rand(-width-1,width+1),rand(-2.9,3.1));
     const len=rand(.072,.21),a=rand(0,TAU);
     if(waterClear(x,z))continue;
     const base=V(x,floor(x,z)+.006,z);
     if(j%6===0){
       leaf.stem(base,base.clone().add(V(.32*sin(a),.012,.32*cos(a))),.013,.004,'#392b20','#735332',4);
     }else{
       const hue=C('#72462b').lerp(C('#c08742'),rand());
       leaf.blade(base,a,len,.007,rand(.006,.031),len*.21,'#4c3319',hue,4,.31);
     }
   }
   leaf.build(close);
 };
}
