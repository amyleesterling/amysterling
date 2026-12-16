// Plants close to the walk have three-dimensional foliage. Fine subdivisions
// on the tree fern are alpha-tested leaflets along curved, load-bearing ribs.
import * as T from 'three';
import {V,C,add,batch,mix,TAU,texture,Garden} from '../cretaceous/field.js';
import {economical,seed} from './landscape.js?v=horizon1';

const {sin,cos,pow,PI,abs,max,min,sqrt}=Math;
function repeat(scene,g,places,material,cast=true){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(g.positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(g.colors,3));
 geo.setIndex(g.indices);geo.computeVertexNormals();
 return batch(scene,geo,material,places,cast);
}
function foliage(time,scale){
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 m.onBeforeCompile=s=>{
   s.uniforms.breeze=time;
   s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float theta=instanceMatrix[3].x*.72+instanceMatrix[3].z*.21;
     transformed.x+=${scale.toFixed(5)}*position.y*position.y*sin(theta+1.21*breeze+position.z*.95);`);
 };
 m.customProgramCacheKey=()=>`fern-${scale}`;
 return m;
}
function frondMap(){
 return texture(384,1024,ctx=>{
   const rand=seed(69);
   const vein=(x,y,a,b,c,d,w,color)=>{
     ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(a,b,c,d);
     ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
   };
   // Pairs of pinnae, tapering to the tip. Each secondary midrib
   // bears two irregular rows of narrow, toothed pinnules.
   for(let i=0;i<29;i++){
     const u=(i+.24)/29;
     for(const sign of [-1,1]){
       const y=1007-u*984+sign*4;
       const reach=sign*(.9+.1*rand())*(36+143*pow(sin(PI*pow(u,1.23)),.65))*(1-.48*u);
       const rise=(.85+.32*rand())*min(y-4,34+39*u);
       const xy=t=>[192+reach*t,y-rise*(t*t*.62+.38*t)];
       for(let j=0;j<13;j++){
         const a=j/13;
         for(const side of [-1,1]){
           const [x,z]=xy(a),[end,h]=xy(a+.19);
           const width=side*(4+11*pow(sin(PI*(.08+.87*a)),.66));
           ctx.fillStyle=`rgb(${156+(rand()*74|0)},${202+(rand()*50|0)},${85+(rand()*67|0)})`;
           ctx.beginPath();ctx.moveTo(x,z);
           ctx.quadraticCurveTo(x-(side*sign)*6,z+.94*width,end,h+width);
           ctx.quadraticCurveTo(x+reach*.09,z+.42*width,x+reach*.047,z-2);
           ctx.fill();
         }
       }
       const [a,b]=xy(1);
       vein(192,y,192+.49*reach,y-.2*rise,a,b,2.2,'#bcc45c');
     }
   }
   vein(192,1024,192,530,192,2,6,'#d7df7a');
 });
}

export function ferns(scene,time,places){
 const bark=new Garden(),tips=new Garden(),g=new Garden(),uv=[];
 const random=seed(5428);
 const axis=t=>V(.11*t*t,t*2.77,.041*sin(t*6));
 // Tangled roots and scars on the false trunk.
 bark.grid(15,19,(s,t)=>{
   const a=s*TAU,r=.14+.13*pow(1-t,7)+.037*pow(t,8)+.014*cos(t*69+3*a);
   return [axis(t).add(V(sin(a)*r,0,cos(a)*r)),C('#60432b').multiplyScalar(.52+.72*random())];
 });
 const scales=economical?89:185;
 for(let j=0;j<scales;j++){
   const t=.024+.963*j/scales,a=j*2.4;
   const r=.104+.13*pow(1-t,7)+.037*pow(t,8);
   const base=axis(t).add(V(sin(a)*r,0,cos(a)*r));
   const end=base.clone().add(V(.078*sin(a),.117+.072*random(),.078*cos(a)));
   bark.stem(base,end,.043,.021,'#35271c',j%6?'#805030':'#584925',4);
 }
 // Older fronds bend below the crown. Young ones hold their tips up.
 for(let j=0;j<19;j++){
   const u=j/18,a=2.4*j+random()*.2,origin=axis(.94+.049*u);
   const along=V(sin(a),0,cos(a)),right=V(-cos(a),0,sin(a));
   const len=(1.41+.57*sin(u*PI)-u*u*.35)*(.94+.19*random());
   const bent=-.96+2.43*u;
   const p=t=>origin.clone().addScaledVector(along,len*t)
     .addScaledVector(right,.11*sin(PI*t)).add(V(0,t*bent+.7*sin(PI*t*.93),0));
   const base=C(u<.27?'#6f892f':'#45803a'),tip=C(u<.57?'#9fbd45':'#d2e778');
   const n=economical?8:14;
   for(let k=0;k<4;k++)bark.stem(p(k*.052),p((k+1)*.052),.019-.002*k,.017-.002*k,'#827b35','#acc75b',4);
   g.grid(2,n,(s,t)=>{
     const w=(2*s-1)*.37*len/1.85;
     const pt=p(.177+.823*t).addScaledVector(right,w);
     pt.y+=-.26*abs(w)*sin(t*PI)+w*.21*sin(4*t+j);
     uv.push(s,t);
     return [pt,base.clone().lerp(tip,.68*t+.32*u).multiplyScalar(.69+random()*.4)];
   });
 }
 // Fiddleheads unfurl in a plane, starting with a straight stalk.
 for(let j=0;j<3;j++){
   const p=axis(1),h=.61+.24*j;
   const hdir=V(sin(.1+2.4*j),0,cos(.1+2.4*j));
   const root=p.clone().addScaledVector(hdir,.17);
   root.y+=h;
   tips.stem(p,root,.024,.016,'#926936','#cadd71',7);
   let prior=root;
   for(let i=1;i<=29;i++){
     const s=i/29,t=s*10.4,r=.15*pow(1-s,.88);
     const q=root.clone().addScaledVector(hdir,.15-r*cos(t));
     q.y+=r*sin(t);
     tips.stem(prior,q,.017,.016,'#9ea747','#e2dc71',5);
     prior=q;
   }
 }
 repeat(scene,bark,places,foliage(time,0));
 repeat(scene,tips,places,foliage(time,.0018));
 const material=foliage(time,.0038);
 material.map=frondMap();material.alphaTest=.27;
 const mesh=repeat(scene,g,places,material);
 mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
}

export function horsetails(scene,time,places){
 const g=new Garden(),random=seed(815);
 for(let k=0;k<8;k++){
   const az=k*2.4,sz=.63+random()*.57;
   const root=V(.19*cos(az),-.04,.18*sin(az));
   const at=t=>root.clone().add(V(.084*t*cos(az),sz*t,.101*t*sin(az)));
   const n=10,top=k%4===0;
   for(let j=0;j<n;j++){
     const t=j/n,p=at(t),radius=.012-.005*t;
     g.stem(p,at(t+.1),radius,radius-.0006,'#729737','#aabe52');
     g.stem(p,at(t+.012),radius*1.31,radius,'#412b1b','#847d3e');
     if(j<2||top)continue;
     const len=(1-.8*t)*(.173+.064*random());
     for(let i=0;i<7;i++){
       const a=az+i*TAU/7+.23*j;
       const b=V(sin(a)*len,len*(.52+t),cos(a)*len);
       g.stem(p,p.clone().add(b),.005,.001,'#42823c','#bdcc54',3);
     }
   }
   if(top){
     g.stem(at(.99),at(1.06),.018,.016,'#906238','#c89448',7);
     g.stem(at(1.06),at(1.078),.016,.001,'#c89448','#e3b55d',7);
   }
 }
 return repeat(scene,g,places,foliage(time,.023));
}

// Pinwheel tiers on an araucarian conifer. The separate stem holds a
// dense seed cone where visitors can see how its scales overlap.
export function coneBranch(scene,time,x,y,z){
 const g=new Garden(),rand=seed(3124);
 const stem=t=>V(sin(1.62*t),.1+.66*t-.068*sin(t*PI),.68*t);
 for(let j=0;j<15;j++){
   const p=stem(j/15);
   g.stem(p,stem((j+1)/15),.047-j*.0024,.044-j*.0024,'#5c4731','#735c39',7);
   const a=j*2.41,q=p.clone().add(V(.39*cos(a),.16+.27*rand(),.44*sin(a)));
   g.stem(p,q,.013,.005,'#61562d','#b7be52',5);
   for(let k=0;k<52;k++){
     const t=k/52,b=k*2.4;
     const u=V(.051*cos(b),.053,.051*sin(b));
     const s=p.clone().lerp(q,t),tip=s.clone().lerp(q,.24).add(u);
     g.stem(s,tip,.016,.0015,k%3?'#2a693d':'#145548',t>.8?'#c1cd57':'#77a34c',3);
   }
 }
 const at=stem(1).add(V(0,.154,0));
 for(let i=0;i<126;i++){
   const u=(i+.5)/126,a=i*2.4,v=2*u-1;
   const r=.163*sqrt(1-v*v);
   const p=at.clone().add(V(r*.69*sin(a),.215*v,r*.69*cos(a)));
   g.stem(p,p.clone().add(V(r*.47*sin(a),.046+.023*u,r*.47*cos(a))),.038,.024,'#4f622c',i%3?'#b0aa51':'#ddc472',6);
 }
 return repeat(scene,g,[[x,y,z,1,0]],foliage(time,.0023));
}
