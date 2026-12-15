import * as T from 'three';
import {V,smooth,mix,group} from '../cretaceous/field.js';

const {sin,cos,PI}=Math;
const pulse=(u,a,b,c,d)=>smooth(u,a,b)-smooth(u,c,d);

// Reuse the adult bind and texture set. The male has his own skeleton,
// a broader chest and brow, and a turquoise, copper and gold display pattern.
export function maleModel(amber){
 const scene=amber.scene.clone(true);
 scene.traverse(m=>{
   if(!m.isSkinnedMesh)return;
   const skeleton=m.skeleton.clone();
   skeleton.bones=skeleton.bones.map(b=>scene.getObjectByName(b.name));
   m.bind(skeleton,m.bindMatrix);
   const geo=m.geometry=m.geometry.clone(),p=geo.attributes.position;
   const colors=[],color=new T.Color();
   const copper=new T.Color(1.72,.61,.29),teal=new T.Color(.16,2.13,3.93),gold=new T.Color(2.04,1.51,.45);
   for(let j=0;j<p.count;j++){
     const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
     const chest=smooth(y,.39,.62)*(1-smooth(z,.48,.74));
     p.setX(j,x*(1+.11*chest+.054*smooth(y,.8,.95)));
     const band=sin(26*z+3.4*sin(7*y)+x*1.8);
     color.copy(copper).lerp(teal,smooth(band,-.52,.23)*smooth(y,.46,.77))
       .lerp(gold,smooth(y,.77,.9)*smooth(z,.52,.82))
       .lerp(teal,smooth(z,.71,.88)*(1-smooth(y,.77,.85)));
     colors.push(color.r,color.g,color.b);
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   m.material=m.material.clone();m.material.vertexColors=true;
 });
 return {scene};
}

// Carry the gaze between the viewer and the young. Body turns take part
// of the yaw so the neck never has to rotate through a half circle.
export function watch(mom,viewer,t,age,onBeach,rest=0){
 const u=onBeach?age%39:age%18;
 const focus=onBeach?pulse(u,2.4,4.5,12.13,14.8):pulse(u,1.2,3.25,14.4,17.64);
 if(!focus)return;
 const down=onBeach?pulse(u,6.1,7.34,8.96,10.35):pulse(u,5.6,7.52,9.68,11.69);
 const tilt=pulse(u,4.05,4.86,5.36,6.22)-.84*pulse(u,10.8,11.54,12.34,13.46);
 const yaw=mix(mom.root.rotation.y,-.56,focus);
 mom.root.rotation.y=yaw;
 const eye=mom.root.position.clone().add(V(2.35*sin(yaw),3.27-1.09*rest,2.35*cos(yaw)));
 const target=viewer.clone().lerp(V(.76,.72,1.55),down).sub(eye);
 const angle=Math.atan2(target.x,target.z)-yaw+.28;
 const look=T.MathUtils.clamp(Math.atan2(sin(angle),cos(angle)),-.96,1.03);
 const pitch=T.MathUtils.clamp(Math.atan2(-target.y,Math.hypot(target.x,target.z))-.36,-.4,.47);
 const bones=mom.gaze;
 for(let j=0;j<3;j++){
   const b=bones[j],f=[.29,.32,.39][j];
   b.rotation.set(mix(b.rotation.x,pitch*f+.009*sin(t*2),focus),mix(b.rotation.y,look*f,focus),
     mix(b.rotation.z,j===2?.237*tilt-.066:0,focus),'YXZ');
 }
}

export function beachPlay(root,red,dark,dad){
 const shells=group(root);
 const shell=new T.SphereGeometry(1,12,8,0,Math.PI*2,0,PI/2);
 const colors=[0xffbe88,0xfff1cf,0xc37e5b].map(color=>new T.MeshStandardMaterial({color,roughness:.58}));
 for(let i=0;i<36;i++){
   const m=new T.Mesh(shell,colors[i%3]);
   const r=.043+.026*sin(i*32);
   m.position.set(2.52+.72*sin(i*4.19),.009,1.28+.54*cos(i*13.5));
   m.rotation.y=i;m.scale.set(r,r*.47,r*1.47);shells.add(m);
 }
 const walk=(a,t,x,z,yaw,phase,weight,look,dip,tilt)=>{
   a.root.position.set(x,0,z);a.root.rotation.y=yaw;
   a.skin.position.y=0;a.shade.position.y=.009;a.shade.material.opacity=.56;
   a.tail.rotation.x=a.tip.rotation.x=0;
   a.pose(t,look,dip,tilt,phase,weight);
 };
 return (active,t,age)=>{
   shells.visible=active;
   dad.root.visible=false;
   if(!active)return;
   const u=age%39;
   // Cinnamon inspects the shell bed in short bursts, then checks on the nest.
   const f=age%12;
   const v=2*PI*(.45*smooth(f,.3,3.9)+.55*smooth(f,6.4,11.63));
   const run=pulse(f,.3,1,3.18,3.9)+pulse(f,6.4,7.3,10.91,11.63);
   const investigate=pulse(f,3.77,4.5,5.8,6.48);
   walk(red,t,1.88+.86*sin(v),1.29+.76*cos(v),v+PI/2,v*.81/(.98*.53),run,
     .33*sin(t*1.62),-.08+.5*investigate+.07*cos(t*3.25),.18*sin(t*2.1));
   // Pepper runs along the tide line, pauses, and turns in a tight half-circle.
   const w=age%15;
   const s=.5*smooth(w,0,5.4)+.5*smooth(w,7.72,14.45),a=2*PI*s;
   const trot=pulse(w,0,.68,4.81,5.4)+pulse(w,7.72,8.6,13.7,14.45);
   const stride=(1.05*a-.21*sin(2*a))/(1.06*.51);
   walk(dark,t,-2.58+.62*cos(a),.23+1.42*sin(a),Math.atan2(-.62*sin(a),1.42*cos(a)),stride,trot,
     .46*sin(t*.96),-.1+.22*cos(t*1.68),.15*cos(t*2.6));
   // A second adult enters from the left while Amber is offshore.
   if(u>15.6&&u<38.8){
     dad.root.visible=true;
     const enter=smooth(u,15.6,23.8),turn=smooth(u,26,30),exit=smooth(u,30,38.8);
     const weight=pulse(u,15.6,17,22.5,23.8)+.52*pulse(u,26,26.6,29.4,30)+pulse(u,30,31,37.5,38.8);
     walk(dad,t,-14.5+12.36*(enter-exit),-2.28-.16*cos(u),1.34-2.72*turn,
       12.36*(enter+exit)/(4.45*.65)+turn*2,weight,-.76*(1-2*turn),.086+.14*sin(t*.93),.099*sin(t*1.18));
   }
 };
}
