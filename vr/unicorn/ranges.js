import {blossomTrees,cherryBark} from './sakura.js?v=petals36';
import {roseBridge} from './rosebridge.js?v=castle1';
import * as T from 'three';
import {V,batch,add,halo,TAU,rand} from '../cretaceous/field.js';

const {cos,sin,hypot,abs}=Math,{smoothstep:s}=T.MathUtils;
export const wide=k=>k==='court'||k==='frost';
export const otherSide=k=>k==='court'?'frost':'court';
export const gateZ=-20;
export const inGate=p=>abs(p.x)<1.44&&abs(p.z-gateZ)<.93;
const loop=(x,z)=>hypot(x*15/17,z+5);
const stream=(x,z)=>hypot(x*.59,z+14);
const spine=(x,z)=>abs(x)<1.34&&abs(z+14)<=3.75;
function deck(z){return .202+.55*cos((z+14)*Math.PI/7.5)}
// Both the XR landing ray and the terrain use the same shoreline.
export function hill(x,z){
 const r=hypot(x,z+5),b=loop(x,z);
 const shore=r+2.45*sin(.28*z+.19*x)+1.7*cos(.45*x-.2*z);
 const roll=.77+.43*sin(.34*x+.16*z)+.36*cos(.48*z-.12*x);
 const outer=(.5+roll)*s(b,17,27);
 const lane=1-s(abs(x),1.55,5.5);
 const rise=T.MathUtils.lerp(roll+outer,.19,lane*(1-s(z,-9,-7)));
 return -.012+s(r,4.3,7)*rise-4*s(shore,26,32)-2*(1-s(stream(x,z),2,3.63));
}
export const orchards=[[-7,-10,4.45],[8,-9,4.1],[-9,1,5.2],[8,3,4.8],[-7,-16,3.7],[7,-16,3.7],
 [-10,-12,5.1],[12,3,4.6],[-5,14,6],[8,14,5.3],[-12,12,4.5],[19,6,5.6],[-21,-3,5.4],
 [20,-14,6],[-17,-19,4.7],[15,-21,4.8],[-10,-24,4],[9,-26,4.5],[-18,7,6.4]];
// Bake soft canopy shadows into the terrain colors once, even without shadow maps.
export function canopyLight(x,z,frost){
 let shade=1;
 for(const [tx,tz,h] of orchards){
   const r2=((x-tx-.23*h)**2+(z-tz+.09*h)**2)/(h*h);
   shade=Math.min(shade,.46+.54*s(r2,0,frost?.29:.71));
 }
 return shade;
}
export function landAt(x,z,terrain=hill){
 if(spine(x,z))return deck(z);
 if(abs(z+14)<=3.75&&abs(x)<1.66)return null;
 const y=terrain(x,z);
 if(y<-.035||abs(z-gateZ)<.6&&abs(abs(x)-2.03)<.53)return null;
 for(const [tx,tz,h] of orchards)if((x-tx)**2+(z-tz)**2<(.145*h)**2)return null;
 return y+.012;
}
export function trail(x,z){
 const d=Math.min(abs(loop(x,z)-15),z<-7&&z>gateZ?abs(x):99);
 return (1-s(d,.44,1.52))*(1-s(hypot(x,z-gateZ),30,38));
}
export async function loadRange(loader,key){
 if(!wide(key)&&key!=='sky')return null;
 const names=key==='sky'?['palace']:key==='court'?['palace','gate','sakura','duckling']:['gate','fir'];
 const props=await Promise.all(names.map(async name=>{
   if(name==='sakura')return [name,await cherryBark()];
   const m=(await loader.loadAsync('assets/'+name+'.glb')).scene.getObjectByProperty('isMesh',true);
   const g=m.geometry;g.computeBoundingBox();
   const box=g.boundingBox,center=box.getCenter(V()),scale=1/(box.max.y-box.min.y);
   g.translate(-center.x,-box.min.y,-center.z);g.scale(scale,scale,scale);
   return [name,m];
 }));
 return Object.fromEntries(props);
}
export function range(group,key,props,low,terrain=hill){
 const frost=key==='frost',sky=key==='sky';
 const {gate}=props,tree=props.fir||props.sakura;
 // A GLTFLoader result already has a parent. Only Ribbon Isles
 // uses this skyline. The Court places its own temple in court-land.js.
 if(sky){
   const palace=props.palace;
   palace.scale.setScalar(18);palace.position.set(19,1,-43);
   palace.material.emissiveMap=palace.material.map;palace.material.emissive.setScalar(.24);group.add(palace);
   return t=>palace.position.y=1+.5*sin(.37*t);
 }
 const trees=[],light=[];
 for(const [x,z,h] of orchards){
   const y=terrain(x,z);
   trees.push([x,y-.27,z,h*(frost?1.34:1),rand(-.85,.85)]);
   if(frost&&!low)trees.push([x+1.32,terrain(x+1.32,z)-.19,z,h*.76,rand(0,TAU)]);
   for(let j=0;j<28;j++){
     const a=j*2.4,r=h*(frost?.24*(1-j/38):.6);
     light.push(x+r*sin(a),y+h*(frost?.14+j/32:.51+.07*cos(a*4)),z+r*cos(a));
   }
 }
 // Repack only trees within view into one instanced draw, retaining the
 // original transforms. Let the XR renderer use both eyes' full view.
 const grove=frost?batch(group,tree.geometry,tree.material,trees):null;
 if(grove)grove.frustumCulled=false;
 const blossoms=frost?null:blossomTrees(group,tree,trees,low);
 const frustum=new T.Frustum(),vp=new T.Matrix4();
 if(frost)tree.geometry.computeBoundingSphere();
 const canopy=frost&&trees.map((_,i)=>{
   const m=new T.Matrix4();grove.getMatrixAt(i,m);
   return {m,bounds:tree.geometry.boundingSphere.clone().applyMatrix4(m)};
 });
 function cull(eye,rider,camera){
   if(camera)frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   let count=0;
   for(let i=0;i<trees.length;i++){
     const {bounds,m}=canopy[i];
     if(camera&&!frustum.intersectsSphere(bounds))continue;
     if(rider){
       const [x,,z,h]=trees[i],dx=rider.x-eye.x,dz=rider.z-eye.z;
       const f=T.MathUtils.clamp(((x-eye.x)*dx+(z-eye.z)*dz)/(dx*dx+dz*dz),0,1);
       if(hypot(x-eye.x-f*dx,z-eye.z-f*dz)<h*(frost?.24:.62))continue;
     }
     grove.setMatrixAt(count++,m);
   }
   grove.count=count;grove.instanceMatrix.needsUpdate=true;
 }
 gate.scale.setScalar(5.65);gate.position.set(0,.105,gateZ);group.add(gate);
 const stars=new T.BufferGeometry();
 stars.setAttribute('position',new T.Float32BufferAttribute(light,3));
 const dots=new T.Points(stars,new T.PointsMaterial({size:.27,transparent:true,depthWrite:false,
  color:frost?0xffe39a:0xffceb2,blending:T.AdditiveBlending,map:halo([[0,1],[.24,.79],[.51,.18],[1,0]])}));
 group.add(dots);
 // A window into the climate across the arch.
 const curtain=add(group,new T.PlaneGeometry(3.28,3.97),new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{time:{value:0},tint:{value:new T.Color(frost?0xff8fce:0x49fdff)}},
   vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 st;uniform vec3 tint;uniform float time;
    void main(){
      vec2 p=st*2.-1.;float d=length(vec2(p.x,max(0.,p.y*1.6-.6)));
      float f=sin(st.x*32.+sin(st.y*8.-time)*2.+time)*.23+.5;
      gl_FragColor=vec4(tint+vec3(.4)*f,(1.-smoothstep(.86,1.,d))*(.13+.51*f));
      #include <colorspace_fragment>
    }`
 }));curtain.position.set(0,2.13,gateZ);
 const gleam=roseBridge(group,deck,frost,low);
 // Falling petals and flakes occupy a bounded volume round the visitor.
 const count=low?380:990,drift=new T.BufferGeometry(),v=new Float32Array(count*3);
 drift.setAttribute('position',new T.BufferAttribute(v,3));
 const snow=new T.Points(drift,new T.PointsMaterial({size:frost?.057:.082,color:frost?0xdeffff:0xff96c0,
   transparent:true,depthWrite:false,map:halo([[0,1],[.61,.96],[1,0]])}));
 snow.frustumCulled=false;group.add(snow);
 return (t,eye,rider,camera)=>{
   if(frost)cull(eye,rider,camera);else blossoms(t,eye,camera,rider);
   gleam(t);
   dots.material.opacity=.76+.22*sin(2*t);curtain.material.uniforms.time.value=t;
   snow.position.set(Math.round(eye.x/22)*22,0,Math.round(eye.z/22)*22);
   for(let j=0;j<count;j++){
     v[j*3]=((j*11.7+t*.37)%36)-18+.8*sin(t+j);
     v[j*3+1]=8-((j*1.63+t*(.58+.06*(j%7)))%8);
     v[j*3+2]=((j*9.157)%36)-18+.64*cos(t+j);
   }
   drift.attributes.position.needsUpdate=true;
 };
}
