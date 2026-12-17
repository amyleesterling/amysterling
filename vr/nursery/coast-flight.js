// Small, distant pterosaur. Long fourth fingers support tapering membranes.
// Mostly soaring, with two recovery strokes on the turn into the wind.
import * as T from 'three';
import {add,smooth,C,TAU} from '../cretaceous/field.js';
const {cos,sin,atan2,abs}=Math;
export function seaFlight(parent){
 const xyz=[],shade=[],idx=[];
 function loft(rows,tint){
   for(let j=0;j<rows.length;j++)for(let i=0;i<7;i++){
     const [x,y,z,w,h]=rows[j],a=i/6*TAU,k=xyz.length/3;
     xyz.push(x+sin(a)*w,y+cos(a)*h,z);
     shade.push(...C(tint).multiplyScalar(.7+.29*cos(a)).toArray());
     if(i&&j)idx.push(k-8,k-7,k,k-8,k,k-1);
   }
 }
 loft([[0,.028,-.68,.017,.02],[0,0,-.219,.139,.142],[0,0,.11,.18,.17],[0,.061,.326,.103,.104],
   [0,.153,.633,.068,.082],[0,.218,.759,.098,.111],[0,.2,.92,.06,.062],[0,.131,1.744,.003,.005]],0x553e2c);
 loft([[0,.405,.263,.006,.015],[0,.3,.7,.061,.111],[0,.245,.835,.071,.06]],0xd06a2f);
 for(const s of [-1,1]){
   const wing=[[.066,.12,.185,-.523],[.63,.13,-.026,-.532],[1.09,.205,.198,-.254],
    [1.43,.23,.334,-.136],[1.84,.226,.27,-.101],[2.43,.179,.056,-.21],[3.08,.113,-.353,-.358]];
   for(let i=0;i<wing.length;i++){
     const [x,y,a,b]=wing[i];
     for(const u of [0,.124,.5,1]){
       const z=a+(b-a)*u;
       xyz.push(s*x,y+sin(Math.PI*u)*.039,z);
       shade.push(...C(u<.13||i>4?0x20343d:u===1?0x48382f:0x9e5833).toArray());
     }
     if(i)for(let q=0;q<3;q++){
       const k=xyz.length/3-4+q;idx.push(k-4,k-3,k,k,k-3,k+1);
     }
   }
 }
 const g=new T.BufferGeometry();
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('color',new T.Float32BufferAttribute(shade,3));g.computeBoundingSphere();g.boundingSphere.radius+=2;
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 const bird=add(parent,g,mat,false,false);bird.name='Pteranodon · fishing offshore';
 mat.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight=mix(outgoingLight,vec3(.57,.55,.49),.354);
    #include <opaque_fragment>
   `);
 };
 const p=g.attributes.position;
 return t=>{
   const a=t*.078-2.97;
   const x=51*sin(a),z=-54-22*cos(a);
   const rise=sin(a*2+.35);
   bird.position.set(x,10.4+3.97*rise+.63*sin(2*a+.251),z);
   bird.rotation.set(-.139*cos(a*2+.35),atan2(51*cos(a),22*sin(a)),.17+.41*abs(sin(a)),'YXZ');
   const stroke=smooth(abs(sin(a)),.87,1);
   for(let j=p.count-56;j<p.count;j++){
     const w=abs(xyz[3*j]),outer=Math.max(0,w-1.3);
     p.setY(j,xyz[3*j+1]+.021*cos(t*.93)*w*w+stroke*(.26*w*sin(5.11*t)+.34*outer*sin(5.11*t-.81)));
   }
   p.needsUpdate=true;
 };
}
