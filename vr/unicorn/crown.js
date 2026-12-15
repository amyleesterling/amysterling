import * as T from 'three';
import {V,TAU,batch,add} from '../cretaceous/field.js';

const {sin,cos}=Math;
export function pastry(icing){
 const ring=new T.Group();
 const bread=add(ring,new T.TorusGeometry(.105,.051,16,40),new T.MeshStandardMaterial({color:0xf59a49}));
 bread.rotation.x=-Math.PI/2;
 const g=new T.TorusGeometry(.105,.054,20,48),p=g.attributes.position;
 // Wrap the glaze over the top, letting it drip past the outside edge.
 for(let j=0;j<p.count;j++){
   const a=Math.atan2(p.getY(j),p.getX(j)),v=g.attributes.uv.getY(j);
   const drop=.26+.7*Math.max(0,cos(a*9+.7*sin(a*3)))**6;
   const b=v*(Math.PI+.26+drop)-drop;
   const r=.105+.054*cos(b);
   p.setXYZ(j,r*cos(a),.003+.054*sin(b),-r*sin(a));
 }
 g.computeVertexNormals();
 add(ring,g,new T.MeshStandardMaterial({color:icing,roughness:.23,side:T.DoubleSide}));
 const bits=[];
 for(let i=0;i<39;i++){
   const a=i*2.4,r=.105+.035*sin(i*19.37);
   bits.push([r*cos(a),.006+Math.sqrt(.054**2-(r-.105)**2),r*sin(a),[.004,.004,.013],i*1.34,
     [0x33eaff,0xff3359,0xfffb92,0xffffff,0xc780fb][i%5]]);
 }
 batch(ring,new T.SphereGeometry(1,5,4),new T.MeshStandardMaterial(),bits);
 return ring;
}
export function crown(pony,duck){
 // Three pastries on the measured axis of the horn, in the poll bone's space.
 const stack=new T.Group();pony.head.add(stack);
 stack.position.set(.025,.084,.091);
 stack.quaternion.setFromUnitVectors(V(0,1,0),V(.18,1,.27).normalize());
 const rings=[0x35ebff,0x622034,0xff3789].map((color,i)=>{
   const d=pastry(color);d.scale.setScalar(.395-.021*i);stack.add(d);return d;
 });
 duck.scale.setScalar(.124);pony.head.add(duck);pony.meshes.push(duck);
 return (t,age)=>{
   const hop=Math.max(0,sin(Math.PI*Math.min(age/2.6,1)));
   for(const [i,d] of rings.entries()){
     d.position.y=.012+i*.042+hop**2*i*.058;
     d.rotation.set(.05*sin(t+i)+hop*.31,t*.22+hop*i*3,.06*cos(t+i));
   }
   duck.position.set(-.057+.093*hop,.133+.34*hop+.004*sin(6*t),.04+.076*hop);
   duck.rotation.set(.16*sin(4*t)-.35*hop,.96+.43*sin(t*2)+TAU*hop,.14*sin(t*3));
 };
}
