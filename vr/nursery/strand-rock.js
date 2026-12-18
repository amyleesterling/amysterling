// Eroded volcanic benches. Use a solid base down to the seabed, a broken
// wet edge and a walking plane on top, all in beach-local coordinates.
import * as T from 'three';
import {add,TAU,smooth} from '../cretaceous/field.js';
const {abs,pow,sign,sin,cos,hypot}=Math;
const round=a=>sign(a)*pow(abs(a),.72);
export function basalt(parent,rocks,name,seed=10563,tile){
 let state=seed;
 const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const pos=[],idx=[],uv=[],shade=[];
 for(const [cx,cz,dx,dz,top,depth,yaw=0,flat=false] of rocks){
   const n=top>2?28:18,c=cos(yaw),s=sin(yaw);
   const hue=random()*.19+.83,chip=.7+random()*.61;
   const k1=TAU*random(),k2=TAU*random(),k3=TAU*random(),span=top+depth;
   const phase=Array.from({length:n},()=>random());
   const stride=pos.length/3;
   const profile=flat?[[0,.98],[.37,1],[.68,1.036],[.834,.987],[.96,.919],[1,.84],[1,.674],[1,.37],[1,.011]]:
     [[0,1.08],[.24,1],[.28,1.037],[.43,1.005],[.59,.902],[.74,.938],[.84,.871],[.925,.743],[.955,.703],[1,.51],[1,.246],[1,.011]];
   const scale=(dx+dz)*.63;
   for(let j=0;j<profile.length;j++){
     const [v,r]=profile[j];
     for(let i=0;i<=n;i++){
       const q=i%n,a=TAU*q/n;
       const grain=phase[q]-.5;
       const d=(.053*sin(3*a+k1)+.035*sin(6*a+k2)+.12*grain)*chip;
       const radius=r*(1+d*(flat?.47:1)+.026*sin(8*a+k3+v*2.8));
       const x=round(cos(a))*dx*radius;
       const z=round(sin(a))*dz*radius;
       const broken=.032*sin(a*3+k1)+.043*cos(a*4.1+k2)+grain*.063;
       const h=flat?(v<.955?Math.min(v+.51*broken,.95):v):v+broken*(.22+.78*r)+.09*v*cos(k3+a)*r;
       const y=h*span-depth;
       pos.push(cx+x*c+z*s,y,cz+z*c-x*s);
       const exposure=(.38+.53*smooth(y,-.18,.49)+.118*h)*hue*(1+grain*.147);
       const weather=flat?.98:.74+.42*h;
       shade.push(exposure*weather,.966*exposure*weather,.941*exposure*weather);
       // Pull the rim into the top in texture space without an extra draw.
       uv.push(i/n*TAU*scale*.413+cx*.7,.411*(y+(1-r)*scale)+cz*.14);
       const b=stride+j*(n+1)+i;
       if(i&&j)idx.push(b-n-2,b-1,b,b-n-2,b,b-n-1);
     }
   }
   const cap=stride+(profile.length-1)*(n+1);
   for(let i=1;i<n-1;i++)idx.push(cap,cap+i+1,cap+i);
 }
 const g=new T.BufferGeometry();
 for(const [key,values,k] of [['position',pos,3],['color',shade,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(values,k));
 g.setIndex(idx);g.computeVertexNormals();
 const loader=new T.TextureLoader();
 const get=tile??(url=>loader.load(url));
 const map=get('assets/mossy-rock.webp'),relief=get('assets/mossy-rock-normal.webp',false);
 map.colorSpace=T.SRGBColorSpace;
 for(const t of [map,relief]){t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping}
 const material=new T.MeshStandardMaterial({vertexColors:true,color:0xe3e3ed,map,normalMap:relief,roughness:.81,side:T.DoubleSide});
 material.normalScale.set(.78,.78);
 material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 ledge;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    ledge=position;
   `);
   shader.fragmentShader='varying vec3 ledge;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 plane=texture2D(map,ledge.xz*.33).rgb;
    float upward=smoothstep(.55,.94,abs(dot(normalize(vNormal),viewMatrix[1].xyz)));
    diffuseColor.rgb=mix(diffuseColor.rgb,plane*vColor.rgb*vec3(.91,.88,.869),upward);
    float spray=smoothstep(.09,.27,ledge.y+.078*plane.g);
    diffuseColor.rgb*=mix(vec3(.434,.52,.58),vec3(1.),spray);
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=mix(.24,roughnessFactor,spray);
   `)
 };
 const mesh=add(parent,g,material,true);mesh.name=name;return mesh;
}

export function bluff(parent){
 return basalt(parent,[
  [-33.8,4.7,6.76,4.53,6.42,1.42,.024],[-29.4,7.96,5.71,4.78,3.67,1.27,.31],
  [-37.61,9.43,7.31,5.77,5.42,1.3,.12],[-32.5,6.3,4.52,4.32,7.19,1.09,-.045],
  [-28.03,2.45,3.21,2.18,2.48,.49,.043],[-25.1,3.66,2.42,2.51,1.07,.41,-.15],
  [-31,1.64,2.7,1.48,3.63,.56,.048],[-23.4,4.15,.91,1.03,.49,.16,.28],
  [-27.6,1.68,1.49,1.35,2.02,.38,.21],[-28.4,2.44,2.67,2.07,1.69,.06,.037],
  [-46.17,16.16,9.4,4.32,5.13,1.05,.12],[-49.2,17.84,6.9,6.63,7.52,1.2,.17],
  [-45.8,-18.9,4.24,4.51,4.5,2.7,.39],[-43.8,-20.2,3.55,3.82,3.74,1.9,-.5],
  [-42.9,-21.1,4.77,4.19,1.6,2.6,.4],
  // Return ledges reveal the back edges of both one-sided cliff scans.
  // Continue the ridge down to the sand with a descending talus apron.
  [48.6,11.59,5.41,5.85,8.51,1.41,.14],[44.4,10.44,5.08,5.33,6.15,1.33,-.22],
  [39.66,11.73,3.28,5.84,3.86,1.27,-.17],[42.94,6.86,3.89,2.6,3.02,1.66,.18],
  [38.7,6.61,2.88,2.59,2.15,1.04,-.26],[35.83,8.07,1.77,2.03,.96,.81,.45],
  [40.95,4.27,2.23,1.79,1.02,1.6,.35],[46.34,5.78,2.42,1.58,1.4,1.35,.62],
  [58.85,8.33,6.18,6.25,5.04,2.33,-.31],[55.77,4.74,4.95,4.85,3.09,1.73,-.43]
 ].map(([x,z,w,d,h,base,yaw],i)=>{
   // Leave a continuous band of hard sand on both sides of the point.
   if(i<10)return [-24.75+.68*(x+32),6.28+.458*z,.68*w,.458*d,h*.91,base,yaw*.78];
   if(i<12)return [x-5.8,z,w*.77,d,h,base,yaw];
   return [x,z,w,d,h,base,yaw];
 }),'Cobalt Point')
}
