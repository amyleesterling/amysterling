import * as T from 'three';
import {V,C,TAU,rand,batch,add,Garden,halo,texture} from '../cretaceous/field.js';

const {sin,cos,PI}=Math;
export const islands=[V(0,0,-5),V(-8,3,-18),V(9,4,-24)];
export const flight=new T.CatmullRomCurve3([V(-1,0,-4),V(2,3,-8),V(-4,5,-14),islands[1],
 V(-7,5,-24),V(3,6,-26),islands[2],V(12,6,-16),V(5,4,-9),V(-1,0,-4)]);
flight.arcLengthDivisions=500;
function bridgeY(a,b,u){
 const t=T.MathUtils.clamp((u-(a.y===0?.21:.14))/(a.y===0?.64:.72),0,1);
 return a.y+(b.y-a.y)*t+1.35*sin(PI*t);
}
export function landing(x,z,sky){

 if(sky){
   for(const p of islands.slice(1))if(Math.hypot(x-p.x,z-p.z)<2.45)return p.y;
   for(let i=0;i<2;i++){
     const a=islands[i],b=islands[i+1],dx=b.x-a.x,dz=b.z-a.z;
     const u=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz);
     if(u>0&&u<1&&Math.hypot(x-a.x-dx*u,z-a.z-dz*u)<.94)return bridgeY(a,b,u);
   }
 }
 return Math.hypot(x,(z+5)*1.2)<4.25?0:null;
}
function stoneBatch(group,rocks,poses){
 const parts=[];rocks.scene.traverse(m=>{if(m.isMesh)parts.push(m)});
 const m=parts[2]||parts[0],g=m.geometry;
 g.computeBoundingBox();const size=g.boundingBox.getSize(V());g.center();g.scale(2/size.x,2/size.y,2/size.z);
 batch(group,g,m.material,poses);
}
function bridges(group,rocks,grass){
 const stones=[];
 for(const p of islands.slice(1)){
   for(let i=0;i<24;i++){
     const a=i*2.4,r=2.44-i*.083,h=rand(1.1,1.5)+i*.066;
     stones.push([p.x+sin(a)*r,p.y-h+.07,p.z+cos(a)*r,[1.17,h,1.21],a]);
   }
   const cap=add(group,new T.CylinderGeometry(2.85,3.24,.23,18),new T.MeshStandardMaterial({map:grass,color:0x9effa4}));
   cap.position.copy(p);cap.position.y-=.114;
 }
 stoneBatch(group,rocks,stones);
 const ribbons=new Garden();
 for(let i=0;i<2;i++){
   const a=islands[i],b=islands[i+1],side=V(b.z-a.z,0,a.x-b.x).normalize();
   for(let j=0;j<7;j++)ribbons.grid(1,32,(v,u)=>{
     const p=a.clone().lerp(b,u).addScaledVector(side,(j+v-3.5)*.282);
     p.y=bridgeY(a,b,u)+.023;
     return [p,new T.Color().setHSL((j+.15*v)/8,.98,.7)];
   });
 }
 ribbons.build(group,false,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.81}));
 const mist=halo([[0,.97],[.52,.64],[1,0]]);
 for(let i=0;i<27;i++){
   const m=new T.Sprite(new T.SpriteMaterial({map:mist,color:i%2?0xffeafa:0xd5eaff,transparent:true,depthWrite:false}));
   const p=islands[i%3];m.position.copy(p).add(V(rand(-5,5),rand(-2.5,-.6),rand(-3,3)));
   m.scale.set(rand(5,11),rand(2,5),1);group.add(m);
 }
}
function gems(group,sky,gem){
 const bed=new Garden(),glow=[];
 for(let j=0;j<21;j++){
   const a=TAU*j/21,x=sin(a)*6.4,z=-5+cos(a)*5.65;
   if(cos(a)>.53||Math.abs(x)<1.85)continue;
   const base=sky?islands[j%2+1].clone().add(V(2.47*sin(a),0,2.47*cos(a))):V(x,-.25,z);
   for(let k=-3;k<=3;k++){
     const h=rand(.61,sky?1.76:3.38),r=h*rand(.06,.14);
     const c=C([0xc6a5ff,0x55edff,0x5141d4,0x989aff,0xff9bf5][(k+3+j)%5]);
     const pos=(t)=>base.clone().add(V(k*.17+sin(a+1)*k*h*t*.16,h*t,k*.19+cos(a+1)*k*h*t*.16));
     for(let f=0;f<6;f++)bed.grid(1,2,(s,t)=>{
       const phi=(s+f)*TAU/6,rad=t===1?0:r;
       return [pos(t===.5?.79:t).add(V(rad*cos(phi),0,rad*sin(phi))),c.clone().multiplyScalar(.21+t*(1.2+.58*sin(f*17)))];
     });
     if(k%2===0)glow.push(...pos(.91).toArray());
   }
 }
 gem.colorSpace=T.SRGBColorSpace;
 const crystal=bed.build(group,false,new T.MeshStandardMaterial({map:gem,emissiveMap:gem,vertexColors:true,flatShading:true,side:T.DoubleSide,metalness:.13,roughness:.17,emissive:0x7766ac}));
 const uv=[];
 for(let i=0;i<bed.positions.length/3;i++)uv.push(i%2,Math.floor((i%6)/2)*.5);
 crystal.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(glow,3));
 group.add(new T.Points(geo,new T.PointsMaterial({map:halo([[0,.95],[.16,.4],[1,0]]),transparent:true,depthWrite:false,size:.98,color:0x82eaff,blending:T.AdditiveBlending})));
}
function underwater(group){
 const weed=new Garden(),bubbles=[];
 for(let i=0;i<97;i++){
   const a=rand(0,TAU),r=rand(4,6.2),p=V(sin(a)*r,-.095,-5+cos(a)*r*.8);
   const h=rand(.37,cos(a)>.51?.65:1.75);
   for(let j=0;j<7;j++)weed.blade(p,a+j*.91,h*rand(.08,.45),rand(.45,1.08)*h,.18*h,.052*h,
    '#104672',['#47e9ae','#ff9faf','#35fbee','#ae7bff'][i%4],6);
   bubbles.push(p.x,rand(0,6),p.z);
 }
 weed.build(group);
 const tex=texture(64,64,c=>{
   c.strokeStyle='white';c.lineWidth=2;c.beginPath();c.arc(32,32,28,0,TAU);c.stroke();
   c.fillStyle='white';c.beginPath();c.arc(21,16,5,0,TAU);c.fill();
 });
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(bubbles,3));
 const points=new T.Points(g,new T.PointsMaterial({map:tex,size:.094,color:0xbdffff,transparent:true,opacity:.65,depthWrite:false}));group.add(points);
 return t=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,bubbles[i*3]+.1*sin(i+t),(.37*t+bubbles[i*3+1])%6,bubbles[i*3+2]);p.needsUpdate=true};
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
export function habitat(group,place,tree,rocks,gem,grass){
 if(place==='sky')bridges(group,rocks,grass);
 if(place==='sky'||place==='grotto')gems(group,place==='sky',gem);
 if(place==='lagoon')return underwater(group);
 if(place==='grove')return falls(group,tree,rocks);
 return ()=>{};
}
