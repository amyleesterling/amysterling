import * as T from 'three';
import {V,smooth,mix,group} from '../cretaceous/field.js';

const {sin,cos,PI}=Math;
const pulse=(u,a,b,c,d)=>smooth(u,a,b)-smooth(u,c,d);

// Carry the gaze between the viewer and the young. Body turns take part
// of the yaw so the neck never has to rotate through a half circle.
export function watch(mom,viewer,t,age,onBeach,rest=0){
 const u=onBeach?age%60:age%18;
 const focus=onBeach?pulse(u,2.4,4.5,12.13,14.8):pulse(u,1.2,3.25,14.4,17.64);
 if(!focus)return;
 const down=onBeach?pulse(u,6.1,7.34,8.96,10.35):pulse(u,5.6,7.52,9.68,11.69);
 const tilt=pulse(u,4.05,4.86,5.36,6.22)-.84*pulse(u,10.8,11.54,12.34,13.46);
 const yaw=onBeach?mix(mom.root.rotation.y,-.56,focus):mom.root.rotation.y;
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
   const u=age%60;
   // Cinnamon investigates the shells in short bursts.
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
   // Amber has come ashore on the right. Leave room for Cobalt on the left.
   if(u<=28||u>=56)return;
   dad.root.visible=true;
   const enter=smooth(u,28,35.7),turn=smooth(u,47,50.5),exit=smooth(u,50.5,56);
   const weight=pulse(u,28,29.5,34.4,35.7)+.48*pulse(u,47,47.6,49.9,50.5)+pulse(u,50.5,51.5,55,56);
   const pepper=pulse(u,37,39.1,40.7,42.35);
   const cinnamon=pulse(u,41.2,43.1,44.8,46.8);
   const bow=pepper+cinnamon;
   const phase=10.2*(enter+exit)/(dad.skin.scale.y*.65)+turn*2;
   dad.root.position.set(-14.7+10.2*(enter-exit),0,-1.45);
   dad.root.rotation.y=1.13-2.56*turn;
   dad.pose(t,-.39*(1-2*turn),.14+.06*sin(t*.93),.074*sin(t),phase,weight,null,{compression:.042*bow});
   // Lead from the base of the neck, rest the lower jaw on the down, then
   // slide a few centimetres along the crown before lifting to change sides.
   const sweep=.029*sin((u-39.2)*3.7);
   const yaw=-.22*pepper+.24*cinnamon+sweep*bow;
   const dip=.714*pepper+.751*cinnamon-.004*bow*(1+cos((u-39)*4));
   dad.gaze.forEach((b,j)=>{
     b.rotation.x=mix(b.rotation.x,[dip-.24,.29,-.05][j],bow);
     b.rotation.y=mix(b.rotation.y,[yaw,.012*sin(u*3),0][j],bow);
     b.rotation.z+=bow*(j===2?sweep:0);
   });
   // Blend out of the tide-line and shell paths before the short runs.
   function greet(a,start,end,fromX,fromZ,x,z,facing,stride,nudge){
     const blend=pulse(u,start-1.2,start,end+2.5,end+3.7);
     if(!blend)return;
     const out=smooth(u,start,start+2.25),back=smooth(u,end+.55,end+2.5);
     const walkWeight=pulse(u,start,start+.37,start+1.88,start+2.25)+pulse(u,end+.55,end+.91,end+2.14,end+2.5);
     const path=Math.hypot(x-fromX,z-fromZ);
     const angle=facing+PI*smooth(u,end-.35,end+.55);
     const pos=a.root.position,old=a.root.rotation.y;
     const heading=old+blend*Math.atan2(sin(angle-old),cos(angle-old));
     walk(a,t,mix(pos.x,mix(fromX,x,out-back),blend),mix(pos.z,mix(fromZ,z,out-back),blend),
       heading,path*(out+back)/stride,walkWeight,.07*sin(t*3)*(1-nudge),
       -.15-.13*nudge+.03*sin(t*4),.10*sin(u*3)*nudge);
   }
   greet(dark,34.4,46.8,-3.65,.83,-1.48,.97,PI/2,1.06*.51,pepper);
   greet(red,35.6,47.5,2.54,.33,.075,-.33,-PI/2,.98*.53,cinnamon);
 };
}
