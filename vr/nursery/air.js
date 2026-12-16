import * as T from 'three';
import {slot,stopZ,inletZ} from './route.js?v=atlas1';
import {dragonfly} from './darner.js';
import {V,texture,halo,rand} from '../cretaceous/field.js';

export function air(scene,time){
 const mist=texture(512,128,c=>{
   for(let i=0;i<120;i++){
     const x=rand(58,454),y=rand(49,79),r=rand(21,49);
     const g=c.createRadialGradient(x,y,0,x,y,r);
     g.addColorStop(0,'#fffceb42');g.addColorStop(1,'#fffceb00');
     c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
   }
 });
 const haze=[],shafts=[];
 // Soft tapered shells aligned with the directional light. Their edges
 // disappear at grazing angles and close to the viewer, including in stereo.
 const sunbeam=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{time},vertexShader:`varying vec3 n,v;varying float y;
  void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    v=-p.xyz;n=normalMatrix*normal;y=uv.y;
    gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`varying vec3 n,v;varying float y;uniform float time;
  void main(){
    float rim=max(0.,dot(normalize(v),normalize(n)));
    float fade=smoothstep(.01,.37,y)*(1.-smoothstep(.71,1.,y));
    float light=smoothstep(1.,4.,length(v))*(1.-smoothstep(16.,39.,length(v)));
    gl_FragColor=vec4(1.,.89,.55,.195*rim*rim*fade*light*(.9+.1*sin(time*.6+y*9.)));
  }`});
 const beam=new T.CylinderGeometry(.22,1,16,14,1,true);
 const axis=V(-11,14,6).normalize();
 for(let k=0;k<18;k++){
   const z=stopZ(k);
   for(let j=0;j<10;j++){
     if(k<2||k===4||k===5||k===11&&j%3!==0)continue;
     const m=new T.Mesh(beam,sunbeam),w=rand(.27,1.21);
     m.position.set(2+j*1.59,0,z-6-5*Math.sin(j*3.69+k));if(j<3)m.position.set(5.3+j*.87,0,z-4.85-(k%5)*1.6);
     // Put shafts beyond the two tallest silhouettes. At the Jeep
     // these clearings open to the sky, with shade near the far bank.
     if(k===slot(7)||k===slot(14)){
       m.position.x-=9;
     }else if(k===slot(11)||k===slot(15)){
       m.position.z-=13;
     }
     m.position.addScaledVector(axis,7.1);
     m.quaternion.setFromUnitVectors(V(0,1,0),axis);m.scale.set(w,1,w);
     scene.add(m);shafts.push(m);
   }
   for(let j=0;j<5;j++){
     const m=new T.Sprite(new T.SpriteMaterial({map:mist,transparent:true,opacity:.28,depthWrite:false}));
     m.scale.set(rand(12,24),rand(1.7,4.1),1);
     m.position.set(j*6-7,rand(.38,1.25),z-11-rand(-6,6));
     scene.add(m);haze.push({m,x:m.position.x});
   }
 }
 const coords=new Float32Array(1150*3);
 for(let i=0;i<coords.length;i+=3)coords.set([rand(-7,19),rand(.17,5),rand(-36,36)],i);
 const dust=new T.BufferGeometry();dust.setAttribute('position',new T.BufferAttribute(coords,3));
 const pollen=new T.Points(dust,new T.PointsMaterial({size:.037,map:halo([[0,1],[.25,.85],[1,0]]),
  color:0xffdf86,opacity:.78,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 scene.add(pollen);
 const flies=[dragonfly(scene,1),dragonfly(scene,1.18)];
 return (t,x,z)=>{
   for(const m of shafts)m.visible=Math.abs(m.position.z-z)<34;
   for(const [i,f] of haze.entries()){
     const d=Math.hypot(f.m.position.z-z,f.m.position.x-x);
     f.m.position.x=f.x+2.4*Math.sin(t*.117+i);
     f.m.material.opacity=.26*T.MathUtils.smoothstep(d,9,17);f.m.visible=d<48;
   }
   pollen.visible=Math.abs(z-inletZ)>10;
   pollen.position.set(1.2*Math.sin(t*.27),.23*Math.sin(t*.86),z+1.4*Math.cos(t*.32));
   for(const [i,fly] of flies.entries()){
     const a=t*(.67+i*.14)+i*2.1,base=-26*Math.round((-z-4)/26);
     const dx=(i?16:4)+2.5*Math.sin(a),dz=base-3.9+1.4*Math.sin(2*a);
     const d=Math.hypot(dx-x,dz-z);
     // Keep passing insects out of the near clip plane in both eyes.
     if(d<.83||d>12){fly(t,null);continue}
     fly(t+i,dx,1.04+.26*Math.cos(a*3),dz,
       Math.atan2(2.5*Math.cos(a),2.8*Math.cos(2*a)),0,.26*Math.sin(2*a));
   }
 };
}
