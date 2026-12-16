// A slotted, branching pear tree. The texture stays on the leaf clusters,
// with a separate bark UV set and sculpted fruit only in the near stand.
import * as T from 'three';
import {V,C,Garden,TAU,texture} from '../cretaceous/field.js';
import {population} from './estate-plants.js?v=peacock15';
import {rng} from './upland-plan.js?v=swan13';
const {sin,cos,PI,sqrt}=Math;
function spray(){
 const r=rng(818);
 const map=texture(768,768,c=>{
   c.translate(384,384);
   for(let j=0;j<26;j++){
     c.rotate(2.4);
     const l=r(124,297);
     c.lineWidth=7;c.beginPath();c.moveTo(-23,0);c.quadraticCurveTo(30,-44,l,0);
     c.strokeStyle='#634438';c.stroke();
     for(let i=0;i<12;i++){
       const s=i%2?1:-1;
       c.save();c.translate(l*i/11,.001*l*(i-10));c.rotate(s*r(.47,1.41));
       const size=r(.57,1.07);c.scale(size,size);
       const g=c.createLinearGradient(0,-27,0,28);
       const pale=i>5;
       g.addColorStop(0,pale?'#f3ff98':'#9dcd51');
       g.addColorStop(.36,pale?'#b5d93a':'#6c9f42');
       g.addColorStop(.51,pale?'#98b935':'#62863c');
       g.addColorStop(.55,pale?'#779829':'#377c3f');
       g.addColorStop(1,pale?'#87bf46':'#337a59');
       c.beginPath();c.moveTo(0,0);c.bezierCurveTo(26,-34,56,-32,103,-2);
       c.bezierCurveTo(58,19,24,36,0,0);c.fillStyle=g;c.fill();
       c.strokeStyle='#32594e6b';c.lineWidth=1.8;c.stroke();
       c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(27,5,91,-1);
       c.strokeStyle='#deff9e98';c.lineWidth=1.7;c.stroke();
       c.restore();
     }
   }
 });
 map.anisotropy=4;
 return map;
}
function layout(){
 const r=rng(96775),branches=[],tips=[];
 const fork=(a,b,r)=>branches.push([a,b,r,.52*r]);
 for(let i=0;i<8;i++){
   const a=2.4*i;
   fork(V(0,.115,0),V(.17*sin(a),.014,.17*cos(a)),.041);
 }
 const trunk=V(.012,.402,-.012);
 fork(V(0,-.03,0),trunk,.074);
 fork(trunk,V(0,.803,0),.043);
 for(let i=0;i<12;i++){
   const a=i*2.401,radius=i<6?r(.16,.294):r(.026,.156);
   const y=i<6?r(.386,.526):r(.612,.761);
   const k=V(radius*.73*sin(a),y-.09,radius*.73*cos(a));
   fork(trunk.clone().setY(y*.689),k,.024);
   for(let j=-1;j<=1;j++){
     const b=a+j*.63,d=radius+r(.016,.096);
     const p=V(sin(b)*d,y+r(-.036,.173),d*cos(b));
     fork(k,p,.013);
     tips.push([p,r(.23,.382),r(0,TAU)]);
   }
 }
 return {branches,tips};
}
export function orchard(root,poses,low,bark){
 const {branches,tips}=layout(),wind={value:0};
 const foliage=new T.MeshLambertMaterial({map:spray(),alphaTest:.34,vertexColors:true,side:T.DoubleSide});
 foliage.onBeforeCompile=shader=>{
   shader.uniforms.breeze=wind;
   shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float sway=sin(1.65*breeze+instanceMatrix[3].x+8.*position.z);
     transformed.x+=.012*sway*position.y;
     transformed.y+=.009*cos(breeze*1.7+instanceMatrix[3].z+6.*position.y);
   `);
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(1.,1.04,.87),.33);
     #include <opaque_fragment>
   `);
 };
 const structure=population(root,(_,lod)=>{
   const g=new Garden(),uv=[];
   for(const [a,b,x,y] of branches){
     if(lod&&x<.019&&b.y>.64)continue;
     const sides=lod?6:x>.039?12:7;
     g.stem(a,b,x,y,0x9d8775,0xd7ceb6,sides);
     for(const t of [0,1])for(let i=0;i<=sides;i++)uv.push(i/sides,t*a.distanceTo(b)*3);
   }
   const model=g.build(new T.Group(),false,new T.MeshStandardMaterial({map:bark,vertexColors:true}));
   model.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return model;
 },poses,[22,113],low,8);
 const canopies=population(root,(_,lod)=>{
   const g=new Garden(),uv=[];
   const r=rng(51742);
   for(const [pt,w,a] of tips){
     for(let k=0;k<(lod?2:6);k++){
       const b=a+k*1.049,e=k%2?.9:-.272,scale=(lod?1.31:1.04)*w;
       const x=V(cos(b),0,-sin(b)),y=V(sin(b)*sin(e),cos(e),cos(b)*sin(e));
       const q=pt.clone().addScaledVector(x,r(-.047,.047));
       const tone=r(.7,1.19)*(.38+pt.y);
       g.grid(lod?1:2,2,(u,v)=>{
         const p=q.clone().addScaledVector(x,(u-.5)*scale).addScaledVector(y,(v-.5)*scale*.91);
         p.y+=.056*sin(PI*v)*sin(PI*u);
         uv.push(u,v);
         return [p,C(0xeeffeb).multiplyScalar((.41+.67*v)*tone)];
       });
     }
   }
   const m=g.build(new T.Group(),false,foliage);
   m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return m;
 },poses,[24,118],low,8);
 const pears=population(root,()=>{
   const g=new Garden();
   for(const [i,[p,,a]] of tips.entries()){
     if(i%3===1)continue;
     const at=p.clone().add(V(.062*sin(a),-.106,.062*cos(a)));
     g.stem(p,at,.002,.003,0x775936);
     g.grid(8,6,(u,v)=>{
       const b=u*TAU,q=v*PI,w=sin(q)*(.022-.008*cos(q));
       const offset=V(w*sin(b),.033*cos(q)-.031,w*cos(b));
       return [at.clone().add(offset),C(0xffba38).lerp(C(0xffed7e),.5+.38*sin(b)).multiplyScalar(1-.5*v)];
     });
   }
   return g.build(new T.Group());
 },poses,[21],low,8);
 return (t,eye,camera)=>{wind.value=t;structure(t,eye,camera);canopies(t,eye,camera);pears(t,eye,camera)};
}
