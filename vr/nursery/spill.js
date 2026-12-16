import * as T from 'three';
import {line} from './basin.js?v=tidal1';
import {standalone} from './quality.js?v=zoo1';

const {sin,cos,hypot,min,max,sqrt}=Math;
const V=()=>new T.Vector3();

// All droplets share one draw. At birth they inherit the bill's forward
// velocity. After release gravity takes over, independent of the parent.
// Stop each at the surface and let the first of a shower send out a ring.
export function spray(world,pond){
 const capacity=standalone?116:252,up=new T.Vector3(0,1,0),v=V(),offset=V();
 const dot=new T.Object3D(),mesh=new T.InstancedMesh(
   new T.SphereGeometry(1,6,4),
   new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`
     varying vec3 outward;
     varying vec3 toEye;
     void main(){
       vec3 p=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
       outward=normalize(mat3(instanceMatrix)*normalize(normal/max(vec3(.002),vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)))));
       toEye=cameraPosition-p;
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     }`,
    fragmentShader:`
     varying vec3 outward;
     varying vec3 toEye;
     void main(){
       vec3 n=normalize(outward),ray=normalize(toEye);
       float edge=pow(1.-max(0.,dot(n,ray)),2.);
       float sky=reflect(-ray,n).y;
       float glint=pow(max(0.,dot(n,normalize(ray+vec3(-.6,1.,.34)))),10.);
       vec3 col=mix(vec3(.037,.106,.088),vec3(.69,.91,.97),smoothstep(-.8,.76,sky));
       col+=vec3(1.,.85,.58)*(1.9*glint+.54*edge);
       gl_FragColor=vec4(col,.49+.38*edge+.13*glint);
       #include <colorspace_fragment>
     }`
   }),capacity);
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 mesh.renderOrder=4;mesh.name='Falling water';world.add(mesh);
 const drops=Array.from({length:capacity},()=>({pos:V(),vel:V(),radius:0,alive:false}));
 let cursor=0,seed=1517,contact=-1,count=0;
 const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
 function start(p,x,y,z,radius){
   const d=drops[cursor];cursor=(cursor+1)%capacity;
   d.pos.copy(p);d.vel.set(x,y,z);d.radius=radius;d.alive=true;
 }
 function splash(p,size,n){
   v.copy(p);v.y=line+.03;
   for(let j=0;j<n;j++){
     const a=2.39996*j+rand(),r=(.52+rand())*size;
     start(v,r*cos(a),(.57+rand())*size*1.36,r*sin(a),(.009+.018*rand())*min(1.09,size));
   }
 }
 function track(actor,tip,boneName='Skull',scale=1){
   const bone=actor.getObjectByName(boneName);
   const source=V(),last=V(),velocity=V(),q=new T.Quaternion();
   let born=-10,carry=0;
   const h=actor.children[0].scale.y*actor.parent.scale.y;
   const call={sound:'spill',pos:V(),rate:min(1.65,4.7/h)};
   return (t,dt,voices)=>{
     source.set(...tip);
     bone.localToWorld(source);
     if(dt===0){last.copy(source);born=-10;carry=0;return}
     velocity.subVectors(source,last).divideScalar(dt).clampLength(0,4.6);
     if(last.y<line&&source.y>=line){
       born=t;carry=0;
       pond.push(source.x,source.z,.43*scale);
       splash(source,1.74*scale,Math.round((standalone?14:28)*scale));
       call.pos.set(source.x,line,source.z);voices.push(call);
     }else if(last.y>=line&&source.y<line){
       pond.push(source.x,source.z,.30*scale);splash(source,.92*scale,Math.round(12*scale));
     }
     const age=t-born;
     if(age>=0&&age<1.97&&source.y>=line){
       bone.getWorldQuaternion(q);
       const full=Math.exp(-1.55*age);
       const cadence=(standalone?110:236)*full+7;
       const amount=dt*cadence*scale+carry;
       carry=amount%1;
       for(let j=0;j<Math.floor(amount);j++){
         const fraction=rand();
         const across=cursor%4;
         const shift=across>1?.005*rand():across===1?.023:-.024;
         offset.set(shift+.007*(rand()-.5),.013*(rand()-.5),.004*(rand()-.5)).multiplyScalar(h).applyQuaternion(q);
         v.lerpVectors(last,source,fraction).add(offset);
         const lag=dt*(1-fraction);
         const vx=velocity.x*.48+.25*(rand()-.5);
         const vy=velocity.y*.11-.80-.44*rand();
         const vz=velocity.z*.48+.33*(rand()-.5);
         v.x+=lag*vx;v.z+=lag*vz;v.y+=lag*(vy-4.905*lag);
         start(v,vx,vy-9.81*lag,vz,(.007+.023*full)*(.64+rand()*.81)*scale);
       }
     }
     last.copy(source);
   };
 }
 function tick(t,dt){
   count=0;
   if(!dt)contact=-1;
   for(const d of drops){
     if(!dt)d.alive=false;
     if(!d.alive)continue;
     const {vel,pos,radius}=d;
     pos.addScaledVector(vel,dt);pos.y-=4.905*dt*dt;vel.y-=9.81*dt;
     if(pos.y<=line){
       d.alive=false;
       if(t>contact&&vel.y< -2.4){
         pond.push(pos.x,pos.z,.092);contact=t+.19;
       }
       continue;
     }
     const speed=max(.005,vel.length());
     dot.position.copy(pos);
     dot.quaternion.setFromUnitVectors(up,v.copy(vel).divideScalar(speed));
     dot.scale.set(radius,min(.184,radius+.023*speed),radius);
     dot.updateMatrix();mesh.setMatrixAt(count++,dot.matrix);
   }
   mesh.count=count;mesh.visible=count>0;mesh.instanceMatrix.needsUpdate=true;
 }
 return {splash,track,tick};
}
