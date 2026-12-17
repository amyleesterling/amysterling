import * as T from 'three';
import {seed} from './sward.js?v=ginkgo1';
import {riverMaps} from './wetland.js?v=zoo3';
import {roadZ} from './route.js?v=tidal1';
import {C,V,add,group} from '../cretaceous/field.js';
import {standalone} from './quality.js?v=zoo1';
import {shelves,sandstone} from './ledges.js?v=coast2';
const {cos,sin,PI,max}=Math;

// Build the canyon walls as eroded strata, the bluffs from fractured
// prisms and the valley from rounded, mossy ledges. Waterfalls share
// the geometry of the lip. The rocks and the veil stay put in stereo.
function bedrock(parent,type,places,r,material){
 const warm=type==='sandstone',basalt=type==='basalt',mud=type==='moss';
 const positions=[],colors=[],indices=[],uv=[];
 const stains=warm?['#ee8b52','#d36132','#ffc181','#a74528','#db5923']:
   basalt?['#4d5156','#474752','#645b53','#3b4143','#867d75']:
   ['#6a7251','#626145','#636443','#8c8b54','#747249'];
 for(const [x,y,z,w,h,d] of places){
   const segments=basalt?6:standalone?16:27;
   const refine=warm&&w>1.45?2:1,n=segments*refine;
   const shift=PI*r(),sections=basalt?[0,.73,.96,.994,1]:warm?
      [0,.22,.31,.325,.36,.61,.64,.657,.72,.79,.807,.905,.964,.993,1]:
      [0,.16,.39,.49,.55,.65,.77,.91,.97,1];
   const radius=basalt?[1,.94,.924,.815,0]:warm?
     [1.33,1.16,1,1.027,.933,.82,.843,.754,.706,.69,.725,.661,.605,.486,0]:
     [1.26,1.18,1.12,.97,.96,.79,.82,.66,.46,0];
   const sx=r()-.5,sz=r()-.5,cut=r()*.101-.05;
   const stone=C(stains[Math.floor(r()*stains.length)]),offset=r();
   const a=positions.length/3;
   for(let j=0;j<sections.length;j++){
     const q=sections[j];
     const strata=warm?C(stains[(j+Math.floor(shift*6))%5]):stone;
     for(let i=0;i<=n;i++){
       const t=2*PI*(i%n)/n+shift;
       // Interleave extra samples on large sandstone silhouettes. Keep
       // the random stream unchanged for the following exhibits.
       const joint=i%refine===0;
       const rough=joint?r()-.54:0;
       const g=warm?.072*sin(3*t+shift+q*.42)+.033*cos(5*t+offset)+.014*sin(7*t+q*2):
              sin(t*4.76+offset)*.086+.039*cos(12*t+q);
       const R=radius[j]*(1+g+rough*(warm?.009:basalt?.036:.127));
       const dx=w*(cos(t)*R+q*sx*.31),dz=d*(sin(t)*R+q*sz*.3);
       const wave=warm?.016*cos(2*t+.31)+.01*sin(t+4*q):.047*sin(3*t+q);
       const ripple=joint?r():.5;
       const dy=h*(q+(wave+cut*cos(t)+(warm?.0014:.008)*ripple)*radius[j]);
       positions.push(x+dx,y+dy,z+dz);
       const grain=joint?r():.5;
       const color=stone.clone().lerp(strata,warm?.29:.59).multiplyScalar((.83+grain*.27+.3*q)*(warm?1.37:2.19));
       if(mud&&q>.7)color.lerp(C('#64843e'),.33);
       colors.push(color.r,color.g,color.b);
       uv.push(offset+i/n*max(1,Math.round((w+d)*1.23)),.344*dy);
       if(i&&j){
         const b=a+j*(n+1)+i;
         indices.push(b-n-2,b-1,b,b-n-2,b,b-n-1);
       }
     }
     // Stitched seam with continuous UVs.
     const first=(a+j*(n+1))*3;
     positions.copyWithin(first+n*3,first,first+3);
   }
 }
 const mesh=new T.BufferGeometry();mesh.setIndex(indices);
 mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh.computeVertexNormals();
 const rocks=add(parent,mesh,warm?sandstone(material):material,false,true);rocks.name=type;
}

function cascade(parent,x,z,width,height,time){
 const veil=new T.PlaneGeometry(width,height,24,20);
 const p=veil.attributes.position;
 for(let i=0;i<p.count;i++){
   const u=p.getX(i)/width,t=max(0,.5-p.getY(i)/height);
   p.setX(i,p.getX(i)*(1+t*.22));
   p.setZ(i,2.5*Math.sqrt(t)+.19*sin(u*14)+.13*cos(u*6+2*t));
 }
 const mat=new T.ShaderMaterial({
   transparent:true,side:T.DoubleSide,depthWrite:false,
   uniforms:{time,stone:{value:riverMaps().pebbles}},
   vertexShader:`varying vec2 v;
     void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;
     uniform sampler2D stone;
     uniform float time;
     void main(){
       float t=1.-v.y;
       float u=v.x+.017*sin(v.x*32.+t*6.);
       vec2 uv=vec2(u*.436,sqrt(t+.015)*.065-time*.1);
       float foam=smoothstep(.035,.31,texture2D(stone,uv).r);
       float jet=.48+.35*sin(31.*u+sin(u*19.))+.22*sin(u*89.);
       float mist=smoothstep(.55,1.,t)*.62;
       vec3 hue=mix(vec3(.35,.52,.54),vec3(.88,.97,1.),foam+.35*jet+mist);
       float across=smoothstep(0.,.13,min(v.x,1.-v.x)+.024*foam);
       gl_FragColor=vec4(hue,clamp((.14+jet*.69+.26*foam+mist)*across,0.,.95));
       #include <colorspace_fragment>
     }`
 });
 const flow=add(parent,veil,mat);
 flow.rotation.y=-.92;flow.position.set(x,height*.5-.23,z);
 const r=seed(1153);
 const xyz=new Float32Array((standalone?124:290)*3);
 for(let i=0;i<xyz.length;i++)xyz[i]=r();
 const cloud=new T.BufferGeometry();cloud.setAttribute('position',new T.BufferAttribute(xyz,3));
 const mist=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time,width:{value:width}},
   vertexShader:`uniform float width,time;varying float alpha;
    void main(){
     float age=fract(position.y+time*(.41+.2*position.z));
     vec3 p=vec3((position.x-.5)*(width+2.7*age),age*(1.+position.z*2.41),2.+age*position.z*3.);
     vec4 q=modelViewMatrix*vec4(p,1.);
     gl_PointSize=clamp(680.*(.38+age)/(-q.z),1.,48.);
     gl_Position=projectionMatrix*q;alpha=.25*(1.-age);
    }`,
   fragmentShader:`varying float alpha;
     void main(){gl_FragColor=vec4(.84,.94,.96,alpha*(1.-smoothstep(.0,.5,distance(gl_PointCoord,vec2(.5)))));}`});
 const spray=new T.Points(cloud,mist);spray.frustumCulled=false;
 spray.rotation.y=-.92;spray.position.set(x,0,z);parent.add(spray);
}

export function geology(scene,time){
 const r=seed(6521),sites=[];
 const stone=new T.MeshLambertMaterial({map:riverMaps().pebbles,vertexColors:true});
 const cliff=stone.clone();cliff.flatShading=true;
 function area(z,distance){
   const root=group(scene);sites.push({root,z,distance});
   return root;
 }
 shelves(area(roadZ(4)-13,standalone?39:54),stone);
 for(const id of [4,0,8,9,10,11,12]){
   const z=roadZ(id),root=area(z-10,standalone?48:69);
   const walls=[],canyon=id===4||id===0;
   if(id===11||id===12){
     const x=id===11?23.5:19.85;
     const at=z-(id===11?12.6:15.79);
     const h=id===11?11.5:8.1,w=id===11?5.49:4.03;
     for(let j=-6;j<7;j++){
       const shift=j*1.61,s=2.3+r()*2;
       const middle=Math.abs(shift)<w*.58;
       const rr=middle?4.55:2.44+r()*2.7;
       walls.push([x+shift*.606+rr*.796,-1.98,at+shift*.796-rr*.606,s,middle?h+1.97:h*(.62+r()*.73),s*1.2]);
     }
     bedrock(root,'moss',walls,r,stone);
     cascade(root,x,at,w,h,time);
     continue;
   }
   if(canyon){
     for(let j=0;j<22;j++){
       const w=1.6+4.78*r(),h=5+10*r();
       const x=j<10?27+r()*9:-14-r()*8;
       const dz=j%10*3.26;
       walls.push([x,-2,z+6-dz,w,h,w*(.6+r())]);
     }
     // Leave the river visible from the bank and leave a passage
     // between the two shoulders of the road.
     for(let j=0;j<9;j++){
       const w=.74+1.81*r(),x=5.56+j*1.59;
       walls.push([x,-.86,z-18-r()*2.9,w,1.9+r()*7.81,w*.96]);
     }
     for(let j=0;j<14;j++){
       const w=.4+.64*r();
       walls.push([4.73+r()*8,-.24,z-15.88-r()*2.6,w,.61+r()*2.73,w]);
     }
     bedrock(root,'sandstone',walls,r,stone);
   }else{
     for(let j=0;j<6;j++){
       const x=[10.4,14.3,26,31,-11,28][j];
       const at=z+[ -18,-12,-5,-17,-14,4 ][j];
       const n=standalone?21:42;
       const high=4.2+5.3*r();
       for(let k=0;k<n;k++){
         const col=k%7,row=Math.floor(k/7);
         const edge=Math.hypot(col-3,row-2.7);
         const height=high*max(.16,1.21-.22*edge)*(.8+.3*r());
         walls.push([x+(col-3+.5*(row%2))*.79,-1,at+row*.71-2.2,.55+r()*.25,height,.61+r()*.16]);
       }
     }
     bedrock(root,'basalt',walls,r,cliff);
   }
 }
 return (x,z)=>{
   for(const site of sites)site.root.visible=x<100&&Math.abs(site.z-z)<site.distance;
 };
}
