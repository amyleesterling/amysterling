import * as T from 'three';
import {group,shadow,smooth,NEST} from '../cretaceous/field.js';

// The two halves in rookery.glb share their origin and the same uneven cut.
// Pull each away from the static clutch so they can rock as a single egg.
export function hatchery(parent,model,little){
 const base=group(parent,NEST.x,0,NEST.z);
 const egg=group(base,-.018,.343,.086);
 const cap=model.getObjectByName('Shell_top'),shell=model.getObjectByName('Shell_bottom');
 model.traverse(m=>{if(m.isMesh)m.receiveShadow=m.castShadow=true});
 base.add(model,little.root);
 egg.add(cap,shell);
 shadow(base,0,.005,0,2.53,2.21,.83);
 shadow(base,0,.175,.014,1.21,1.03,.78);
 shadow(base,-.018,.174,.086,.51,.42,.62);
 const {PI,sin,cos,sqrt}=Math;
 const g=9.81/parent.parent.scale.y;
 const flakes=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),cap.material,10);
 flakes.name='Shell fragments';flakes.frustumCulled=false;base.add(flakes);
 const dummy=new T.Object3D();
 little.skin.position.y=-.716;little.shade.visible=false;
 little.tail.rotation.x=-.92;little.tip.rotation.x=-.83;
 const chick=little.root;
 chick.scale.setScalar(.216);
 return (t,age)=>{
   const wobble=smooth(age,.02,.47)-smooth(age,1.78,2.09);
   const push=smooth(age,1.46,1.84)-smooth(age,1.86,2.13);
   egg.rotation.z=wobble*.14*sin(age*24)+.015*sin(t*3);
   egg.rotation.x=wobble*.097*sin(age*12);
   egg.position.y=.343+.023*push;
   // Solve the flight to the raised rim. The cap rolls and rocks to rest.
   const air=sqrt(8*.42/g);
   const u=Math.min(1,Math.max(0,(age-1.82)/air));
   const roll=smooth(age,1.82+air,2.24+air);
   cap.position.set(-.44*u-.14*roll,.42*4*u*(1-u)+.055*u-.077*roll,.147*u+.11*roll);
   cap.rotation.set(.79*u,1.28*u,PI*(.75*u+.20*roll)+.077*roll*sin(20*age)*Math.exp(-Math.max(0,age-2.97)*5));
   flakes.visible=age>1.83;
   if(flakes.visible&&(age<3.2||!flakes.userData.final)){
     const dt=Math.min(1.2,age-1.83);
     for(let i=0;i<flakes.count;i++){
       const a=i*2.4,speed=.41+.22*cos(i*4),launch=1.57+.61*sin(i);
       const f=Math.min(dt,(launch+sqrt(launch*launch+.36*g))/g);
       dummy.position.set(-.018+cos(a)*(.102+speed*f),.39+(launch-.5*g*f)*f,.086+sin(a)*(.102+speed*f));
       dummy.rotation.set(a+9*f,4*f,17*f);
       dummy.scale.set(.009+.006*sin(a),.019,.0027);
       dummy.updateMatrix();flakes.setMatrixAt(i,dummy.matrix);
     }
     flakes.instanceMatrix.needsUpdate=true;flakes.userData.final=age>=3.2;
   }
   const first=smooth(age,1.94,2.85),second=smooth(age,3.83,4.61);
   const settle=smooth(age,4.62,5.25);
   const cheep=smooth(age,4.23,4.54)-smooth(age,4.54,4.93);
   chick.visible=first>0;
   chick.position.set(-.018,.222+.078*first+.066*second-.016*settle+.004*sin(t*3.3),.046);
   chick.rotation.y=-.23+.25*sin(t*1.29);
   little.pose(t,.36*sin(t*1.54),-.22*cheep+.11*sin(2*t),.15*cos(t*1.43),
     0,0,null,{flight:0,compression:.042*(1-second)+.018*settle});
 };
}
