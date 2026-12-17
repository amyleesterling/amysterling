import * as T from 'three';
import {group,shadow,smooth,NEST} from '../cretaceous/field.js';
import {lineNest} from './nest-grass.js?v=glass1';

// Give the two outside faces exactly the same normal along the fracture.
// The bevels on the cut used to cast a tooth-shaped shadow on an unbroken egg.
function continuousSurface(part){
 const {position,normal,uv}=part.geometry.attributes;
 const n=new T.Vector3();
 for(let k=0;k<position.count;k++){
   const a=uv.getX(k)*2*Math.PI,h=(.5-uv.getY(k))*Math.PI;
   const z=Math.sin(h),r=Math.cos(h),rr=.137*r*(1-.088*z);
   if(Math.abs(position.getY(k)-.194*z)>.0001||
      Math.abs(Math.hypot(position.getX(k),position.getZ(k))-rr)>.0001)continue;
   const y=.137*(z*(1-.088*z)+.088*r*r);
   n.set(.194*r*Math.cos(a),y,.194*r*Math.sin(a)).normalize();
   normal.setXYZ(k,n.x,n.y,n.z);
 }
 normal.needsUpdate=true;
}

// Soft contact against the inside of the egg after the legs and tail fold.
// Evaluate in shell space so down and skin share the same boundary as it
// rocks. Above the highest point on the rim the bill is completely free.
function shellContact(little){
 const into=new T.Matrix4(),out=new T.Matrix4();
 function apply(mat){
   const prior=mat.onBeforeCompile,key=mat.customProgramCacheKey();
   mat.customProgramCacheKey=()=>key+'-nested';
   mat.onBeforeCompile=function(shader,renderer){
     prior.call(this,shader,renderer);
     shader.uniforms.shellInto={value:into};shader.uniforms.shellOut={value:out};
     shader.vertexShader='uniform mat4 shellInto,shellOut;\n'+shader.vertexShader.replace('#include <skinning_vertex>',`
       #include <skinning_vertex>
       vec3 localEgg=(shellInto*vec4(transformed,1.)).xyz;
       if(localEgg.y<.070){
         float d=length(vec3(localEgg.x,min(0.,localEgg.y),localEgg.z)/vec3(.124,.178,.124));
         if(d>.82){
           float fit=.82+.175*(1.-exp(-5.714*(d-.82)));
           localEgg*=mix(fit/d,1.,smoothstep(.045,.07,localEgg.y));
           transformed=(shellOut*vec4(localEgg,1.)).xyz;
         }
       }`);
   };
 }
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
 apply(depth);
 little.skin.traverse(o=>{
   if(!o.isSkinnedMesh)return;
   apply(o.material);
   if(o.castShadow)o.customDepthMaterial=depth;
 });
 little.skin.updateMatrix();
 return ()=>{
   little.root.updateMatrix();
   into.multiplyMatrices(little.root.matrix,little.skin.matrix);
   out.copy(into).invert();
 };
}

// The two halves in rookery.glb share their origin and the same uneven cut.
// Pull each away from the static clutch so they can rock as a single egg.
export function hatchery(parent,model,little){
 lineNest(model);
 const base=group(parent,NEST.x,0,NEST.z);
 const egg=group(base,-.018,.343,.086);
 const cap=model.getObjectByName('Shell_top'),shell=model.getObjectByName('Shell_bottom');
 model.traverse(m=>{if(m.isMesh)m.receiveShadow=m.castShadow=true});
 base.add(model);
 continuousSurface(cap);continuousSurface(shell);
 egg.add(cap,shell,little.root);
 shadow(base,0,.005,0,2.53,2.21,.83);
 shadow(base,0,.175,.014,1.21,1.03,.78);
 shadow(base,-.018,.174,.086,.51,.42,.62);
 const {PI,sin,cos,sqrt}=Math;
 const g=9.81/parent.parent.scale.y;
 const flakes=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),cap.material,10);
 flakes.name='Shell fragments';flakes.frustumCulled=false;base.add(flakes);
 const dummy=new T.Object3D();
 little.skin.position.y=-.354*little.skin.scale.y;little.shade.visible=false;
 little.tail.rotation.x=-1.68;little.tip.rotation.x=-1.49;
 const chick=little.root;
 chick.scale.setScalar(.198);
 const contain=shellContact(little);
 const legs=['HindL','HindR'].map(leg=>['Thigh','Shin','Hock','Foot'].map(s=>little.skin.getObjectByName(leg+s)));
 return (t,age)=>{
   const wobble=smooth(age,.02,.47)-smooth(age,1.78,2.09);
   const push=smooth(age,1.46,1.84)-smooth(age,1.86,2.13);
   egg.rotation.z=wobble*.14*sin(age*24)+.015*sin(t*3);
   egg.rotation.x=wobble*.097*sin(age*12);
   egg.position.y=.343+.023*push;
   // Solve the flight to the raised rim. The cap rolls and rocks to rest.
   const air=sqrt(8*.42/g);
   const u=Math.min(1,Math.max(0,(age-1.82)/air));
   const tap=.0038*(smooth(age,1.26,1.32)-smooth(age,1.33,1.44));
   const split=tap+.0015*smooth(age,1.26,1.46)+.011*smooth(age,1.63,1.82);
   const lift=split*(1-smooth(u,0,.2));
   const roll=smooth(age,1.82+air,2.24+air);
   cap.position.set(-.44*u-.14*roll,lift+.42*4*u*(1-u)+.055*u-.077*roll,.147*u+.11*roll);
   cap.rotation.set(.79*u-4.8*lift,1.28*u,2.7*lift+PI*(.75*u+.20*roll)+.077*roll*sin(20*age)*Math.exp(-Math.max(0,age-2.97)*5));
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
   const first=smooth(age,1.88,2.49),second=smooth(age,3.77,4.57);
   const settle=smooth(age,4.62,5.25);
   const cheep=smooth(age,4.23,4.54)-smooth(age,4.54,4.93);
   // The pelvis rides inside the rocking egg. The neck uncurls only
   // after the bill is clear of the front lip, then the chest comes up.
   chick.visible=age>=1.8;
   const reach=smooth(age,2.26,2.95);
   chick.position.set(.017,-.184+.099*first+.059*second-.016*settle+.003*sin(t*3.3),-.014);
   chick.rotation.set(-.53+.115*reach+.13*second,-.65+.17*sin(t*1.29),0,'YXZ');
   little.pose(t,.19*sin(t*1.54)+.61*(1-smooth(age,2.57,3.81)),.14*reach-.068*second-.14*cheep+.052*sin(2*t),.12*cos(t*1.43),
     0,0,null,{flight:0,compression:.021*(1-second)+.012*settle});
   for(const [thigh,shin,hock,foot] of legs){
     thigh.rotation.x=-.67;shin.rotation.x=1.82;
     hock.rotation.x=-1.14;foot.rotation.x=.58;
   }
   contain();
 };
}
