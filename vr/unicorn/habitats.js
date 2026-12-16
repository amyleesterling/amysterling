import * as T from 'three';
import {V,TAU,rand,batch,add,Garden,halo} from '../cretaceous/field.js';

const {sin,cos}=Math;
export function landing(x,z){
 return Math.hypot(x,(z+5)*1.2)<4.25?0:null;
}
function stoneBatch(group,rocks,poses){
 const parts=[];rocks.scene.traverse(m=>{if(m.isMesh)parts.push(m)});
 const m=parts[2]||parts[0],g=m.geometry;
 g.computeBoundingBox();const size=g.boundingBox.getSize(V());g.center();g.scale(2/size.x,2/size.y,2/size.z);
 batch(group,g,m.material,poses);
}
function falls(group,tree,rocks){
 const m=tree.scene.getObjectByProperty('isMesh',true),g=m.geometry;
 g.computeBoundingBox();const box=g.boundingBox;g.translate(-box.getCenter(V()).x,-box.min.y,-box.getCenter(V()).z);
 const size=1/(box.max.y-box.min.y);g.scale(size,size,size);
 batch(group,g,m.material,[[-5.8,0,-6,5.6,1],[5.3,0,-7,5.1,0],[2.7,0,-9,3.2,-1],[-4.2,2.8,-12.4,3.1,2]]);
 const leaf=new Garden();
 for(let i=0;i<38;i++){
   const p=V(rand(1.85,3.65),.005,rand(-6.98,-6.25));
   const h=rand(.31,.8);
   for(let j=0;j<4;j++)leaf.blade(p,i+j*1.61,.26,h,.085,.048,'#18432a','#8ecb5b');
   p.y+=h;for(let k=0;k<6;k++)leaf.blade(p,k*TAU/6,.091,.06,.018,.036,'#ffc342',i%2?'#ff94d5':'#fff4fb',4);
 }
 leaf.build(group);
 const stones=[];
 for(let i=0;i<22;i++){
   const x=-6.5+(i%11)*.42,h=i<11?rand(1.65,2.24):rand(.66,1.26);
   stones.push([x,i<11?1.47:.34,i<11?-12.13:-11.25,[rand(.8,1.14),h,.96],rand(0,6),'#cde3d6']);
 }
 for(let j=0;j<16;j++)stones.push([-4.28+rand(-1.5,1.5),rand(-.45,-.18),rand(-10,-9.4),[.56,rand(.4,.77),.55],j]);
 stoneBatch(group,rocks,stones);
 const sheet=new T.PlaneGeometry(2.1,3.16,16,28),pos=sheet.attributes.position;
 for(let i=0;i<pos.count;i++){const y=pos.getY(i);pos.setZ(i,-.09*(y+1.58)**2+.075*sin(i*14))}
 const material=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{time:{value:0}},
  vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 st;uniform float time;
  void main(){float a=st.x*560.+sin(st.y*8.+time*3.)+sin(st.y*11.+st.x*115.+time*7.)*2.;
   float b=st.y*27.+time*12.;float v=.46+.2*sin(a+b*.2)+.24*sin(.27*a+sin(b*.4))+.09*sin(b);
   gl_FragColor=vec4(mix(vec3(.27,.64,.77),vec3(1.),v),(.47+.46*v)*smoothstep(0.,.13,min(st.x,1.-st.x))*smoothstep(0.,.12,1.-st.y));
   #include <colorspace_fragment>
  }`});
 const cascade=add(group,sheet,material);cascade.position.set(-4.23,1.46,-9.49);
 const foam=halo([[0,.9],[.38,.5],[1,0]]);
 for(let i=0;i<6;i++){
   const p=new T.Sprite(new T.SpriteMaterial({map:foam,transparent:true,depthWrite:false,opacity:.58}));
   p.position.set(-4.23+rand(-1.14,1.14),rand(.12,.5),-9.15);p.scale.set(1.67,1.05,1);group.add(p);
 }
 return t=>material.uniforms.time.value=t;
}
export function habitat(group,place,tree,rocks){
 if(place==='grove')return falls(group,tree,rocks);
 return ()=>{};
}
