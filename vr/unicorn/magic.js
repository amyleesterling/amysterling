import * as T from 'three';
import {V,TAU,Garden,texture} from '../cretaceous/field.js';
const {sin,cos}=Math;
// Separate articulated fans of flight feathers extend from the folded wing coverts.
export function flightFeathers(root){
 const wings=[-1,1].map(side=>{
   const fan=new Garden();
   for(let row=0;row<3;row++)for(let j=0;j<15;j++){
     const u=j/14,span=(1-row*.24)*(.74+.15*sin(u*Math.PI));
     fan.grid(4,9,(s,v)=>{
       const breadth=(s-.5)*.17*Math.pow(sin(Math.PI*v),.64);
       const a=.95-u*1.16;
       const x=.021+.17*u+.19*v+span*v*cos(a)+breadth*sin(a);
       const z=-.29+.33*u-span*v*sin(a)+breadth*cos(a)-.25*v*v-.061*v*sin(j*5.6);
       const y=.022*row+.12*sin(v*Math.PI)+.024*sin(s*Math.PI)-.03*(1-u);
       return [V(x*side,y,z),new T.Color(0xffc678).lerp(new T.Color(0xfff9ed),s*.5+v*.5)];
     });
   }
   const wing=fan.build(root,false);wing.position.set(side*.045,.585,.103);return wing;
 });
 return (t,k)=>wings.forEach((wing,i)=>{
   wing.visible=k>.01;wing.scale.set(k,k,k);
   wing.rotation.z=(i?1:-1)*(.21+.59*sin(t*4.5));
 });
}

export function spell(group,id,spec){
 const rainbow=id==='sprout'||id==='lark'||id==='raspberry'||id==='sprinkles',stars=id==='vesper',bubbles=id==='nereid';
 const sprite=texture(64,64,c=>{
   c.fillStyle='white';c.strokeStyle='white';c.lineWidth=3;
   c.translate(32,32);c.beginPath();
   if(bubbles){c.arc(0,0,26,0,TAU);c.stroke();c.beginPath();c.arc(-10,-12,6,0,TAU)}
   else if(id==='sakurabloom'||id==='briar'||id==='mallow')c.ellipse(0,0,13,28,.65,0,TAU);
   else for(let j=0;j<8;j++){const a=j*TAU/8,r=j%2?8:31;c.lineTo(r*cos(a),r*sin(a))}
   c.fill();
 });
 const xyz=new Float32Array(90*3),colors=new Float32Array(xyz.length),g=new T.BufferGeometry();
 for(let j=0;j<90;j++){
   const col=new T.Color(spec.tint);
   if(rainbow)col.setHSL(j/90,.96,.62);else col.lerp(new T.Color(0xffffff),j%4*.19);
   col.toArray(colors,3*j);
 }
 g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('color',new T.BufferAttribute(colors,3));
 const fx=new T.Points(g,new T.PointsMaterial({size:bubbles?.14:.094,map:sprite,transparent:true,vertexColors:true,depthWrite:false}));
 group.add(fx);fx.frustumCulled=false;
 return (age,pos)=>{
   fx.visible=age>=0&&age<3;if(!fx.visible)return;
   fx.material.opacity=Math.min(1,age*5,3-age);fx.position.copy(pos);
   for(let i=0;i<90;i++){
     const u=i/90,ang=age*(bubbles?3:1)+i*2.4,r=.12+Math.min(age,1.6)*(.16+.54*(i%9)/9);
     let x=r*cos(ang),y=age*(.4+u),z=r*sin(ang);
     if(rainbow){x=3*(u-.5);y=sin(u*Math.PI)*1.23+.2*age;z=.14*sin(u*12+age)}
     if(id==='sprout'){const v=(i%45)/44;x=3*(v-.5);y=sin(v*Math.PI)*(i<45?1.12:1.36)+age*.2;z=.17*cos(7*v+age)}
     if(id==='cloudberry'){x=sin(ang)*u;y=.55*age+.42*sin(3*ang);z=cos(ang)*u}
     if(id==='honeybee'){x=cos(ang+3*age)*r;y=.35+.4*sin(2*ang+age)+u;z=r*sin(ang+3*age)}
     if(stars||id==='briar'||id==='sakurabloom'){y=2.55-((age*(stars?2:1)+u*3)%3);x=2.4*cos(ang*.52)-y*.4;z=sin(ang)}
     if(id==='prism'){x=cos(ang)*1.1;y=.55+.8*sin(ang*3+age*2);z=sin(ang)*1.1}
     if(id==='mallow'){x=r*cos(ang*3);z=r*sin(ang*3);y=u*age*.93}
     if(id==='solstice'){x=5*u-2.5;y=1+sin(8*u+age*2)+.19*(i%4);z=-1+cos(9*u+age)}
     if(id==='pip'){y=2.3-((i*.37+Math.min(age,.66)+Math.max(0,age-2)*1.8)%2.42);x=cos(i*7)*1.3;z=sin(i*11)}
     xyz.set([x,y,z],3*i);
   }
   g.attributes.position.needsUpdate=true;
 };
}
