import * as T from 'three';
import {V,group,batch,texture,TAU,add} from '../cretaceous/field.js';

const {cos,sin}=Math;
// The transparent dome has an unobstructed central viewing area. A rolled
// lower sill, lateral braces and an analogue depth gauge anchor the view.
export function submersible(scene){
 const g=group(scene);
 const enamel=new T.MeshStandardMaterial({color:0x115461,roughness:.39,metalness:.24});
 const bronze=new T.MeshStandardMaterial({color:0xcf8035,roughness:.44,metalness:.39,emissive:0x401603});
 const rubber=new T.MeshStandardMaterial({color:0x08171e,roughness:.69});
 const steel=new T.MeshStandardMaterial({color:0x9baeb1,roughness:.37,metalness:.62});
 const base=new T.LatheGeometry([[1.36,-1.58],[1.91,-1.11],[1.97,-.83],[1.96,-.793],
   [1.89,-.80],[1.70,-.94],[1.59,-1.07],[1.55,-1.55]].map(p=>new T.Vector2(...p)),64);
 enamel.side=T.DoubleSide;
 add(g,base,enamel);
 const ring=(y,r,w,mat)=>{
   const mesh=add(g,new T.TorusGeometry(r,w,9,72),mat);
   mesh.rotation.x=Math.PI/2;mesh.position.y=y;
 };
 ring(-.79,1.928,.057,rubber);ring(-.858,1.83,.043,bronze);
 ring(-.941,1.68,.034,steel);ring(1.16,1.658,.057,enamel);
 ring(1.12,1.653,.022,bronze);
 const bolts=[];
 for(let j=0;j<50;j++)bolts.push([1.735*sin(TAU*j/50),-.9,1.735*cos(TAU*j/50),1,TAU*j/50]);
 batch(g,new T.SphereGeometry(.024,7,4),steel,bolts);
 for(const a of [-1.03,1.03,-2.41,2.41]){
   const curve=new T.CatmullRomCurve3([-.43,-.24,.0,.25,.43,.63].map(k=>V(2.065*cos(k)*sin(a),2.065*sin(k),-2.065*cos(k)*cos(a))));
   add(g,new T.TubeGeometry(curve,18,.055,9,false),enamel);
 }
 add(g,new T.CircleGeometry(1.64,48),rubber).rotation.x=-Math.PI/2;
 g.children.at(-1).position.y=-1.44;
 add(g,new T.CircleGeometry(1.67,48),enamel).rotation.x=Math.PI/2;
 g.children.at(-1).position.y=1.14;
 // One small instrument is useful when looking down in VR.
 const panel=group(g,.53,-.838,-1.62);
 panel.rotation.order='YXZ';panel.rotation.set(-.45,-.296,0);
 const dial=texture(512,512,c=>{
   c.fillStyle='#061d23';c.fillRect(0,0,512,512);
   c.lineWidth=3;c.fillStyle=c.strokeStyle='#a0eee9';
   c.font='bold 37px sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.fillText('DEPTH',256,319);c.fillText('m',256,365);
   for(let i=0;i<=30;i++){
     const a=-2.34+4.68*i/30;
     const spoke=q=>[256+q*sin(a),256-q*cos(a)];
     c.lineWidth=i%5?2:5;
     c.beginPath();c.moveTo(...spoke(220));c.lineTo(...spoke(i%5?207:189));c.stroke();
     if(i%5===0)c.fillText(String(i),...spoke(151));
   }
 });
 const shell=add(panel,new T.CylinderGeometry(.18,.203,.145,32),rubber);
 shell.rotation.x=Math.PI/2;shell.position.z=-.058;
 add(panel,new T.TorusGeometry(.178,.015,9,44),bronze).position.z=.015;
 add(panel,new T.CircleGeometry(.178,40),new T.MeshBasicMaterial({map:dial})).position.z=.019;
 const hand=add(panel,new T.BoxGeometry(.006,.141,.005).translate(0,.052,0),new T.MeshBasicMaterial({color:0xffb951}));
 hand.position.z=.023;
 return (eye,t,aspect,xr)=>{
   g.position.copy(eye);
   hand.rotation.z=2.34+4.68*eye.y/30;
   g.rotation.z=xr?0:.006*sin(t*.8);
 };
}
