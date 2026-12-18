import * as T from 'three';
import {add,group,shadow,V,TAU,smooth} from '../cretaceous/field.js';
const {sin,cos,PI,pow}=Math;

// Sun-bleached, partly buried remains. One surface for all the vertebrae,
// ribs and loose bone ends. The little ones tug at the two upturned ribs.
export function boneBeach(parent,loader){
 const cove=group(parent);cove.name='Triceratops • fossil cove';
 const positions=[],colours=[],uv=[],faces=[];
 const chalk=new T.Color(0xf0ddbc),ochre=new T.Color(0xa47e52);
 const normal=V(),tip=V(),c=new T.Color();
 function bone(path,radius,squash=.78,ends=.66,count=14){
   const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)));
   const {normals,binormals}=curve.computeFrenetFrames(count,false);
   const n=9,first=positions.length/3,span=curve.getLength();
   for(let i=0;i<=count;i++){
     const u=i/count,centre=curve.getPointAt(u),neck=pow(Math.abs(u*2-1),4);
     const r=radius*(1+ends*neck)*(i&&i<count?1:.27);
     for(let k=0;k<=n;k++){
       const a=k/n*TAU,vary=1+.066*sin(3*a+i*.5)+.046*cos(a*5-u*2);
       normal.copy(normals[i]).multiplyScalar(cos(a)*squash).addScaledVector(binormals[i],sin(a));
       tip.copy(centre).addScaledVector(normal,r*vary*(1+.14*neck*cos(2*a)));
       const polish=smooth(tip.y,-.03,.24);
       c.copy(ochre).lerp(chalk,.41+.56*polish-.12*neck);
       c.multiplyScalar(.88+.11*normal.y+.035*sin(i+k*2));
       positions.push(...tip.toArray());colours.push(...c.toArray());uv.push(k/n,span*u*2.8);
       if(k&&i){
         const b=first+i*(n+1)+k;
         faces.push(b-n-2,b-n-1,b,b-n-2,b,b-1);
       }
     }
   }
 }
 for(let i=0;i<10;i++){
   const x=-38.72-i*.328,z=.94+.31*sin(i*.34),r=1-.035*i;
   const h=.47+.36*sin((i+.75)*PI/11);
   bone([[x+.14,h,z],[x,h-.032,z-.04],[x-.16,h,z+.018]],.128*r,.91,.77,6);
   bone([[x,h-.067,z],[x-.043,h+.09,z-.065],[x-.15,h+.25*r,z-.149]],.067*r,.83,.08,6);
   if(i===9)continue;
   for(const s of [-1,1]){
     if(i>6&&s>0)continue;
     const d=s*(1.05-.034*i);
     bone([[x,h,z],[x-.038,h-.04,z+.33*d],[x-.09,h-.18,z+.68*d],
       [x-.164,h*.49,z+.86*d],[x-.39,-.065,z+.96*d]],.058*r,.68,.53);
   }
 }
 bone([[-40.21,-.01,2.37],[-40.11,.152,2.52],[-40.31,.12,3.14],[-40.52,.072,3.55]],.103,.83,1.19);
 bone([[-37.68,.037,2.49],[-37.33,.096,2.32],[-36.83,.062,1.81],[-36.7,-.038,1.38]],.096,.75,1.32);
 // Positions measured on the two skinned mandibles at the close of a bite.
 bone([[-36.97,-.034,2.65],[-36.78,.065,2.77],[-36.56,.123,2.96],
       [-36.43,.162,3.15],[-36.48,.143,3.39],[-36.61,.038,3.66],[-36.78,-.03,3.71]],.037,.79,.84,24);
 bone([[-38.77,-.05,2.6],[-38.54,.042,2.75],[-38.33,.109,2.91],
       [-38.18,.162,3.16],[-38.02,.115,3.46],[-37.98,-.035,3.6]],.035,.81,.73,24);
 const geo=new T.BufferGeometry();
 for(const [k,data,s] of [['position',positions,3],['color',colours,3],['uv',uv,2]])
   geo.setAttribute(k,new T.Float32BufferAttribute(data,s));
 geo.setIndex(faces);geo.computeVertexNormals();
 const grain=new Uint8Array(128**2*4);
 for(let j=0;j<grain.length;j+=4){
   const x=j/4%128*TAU/128,y=Math.floor(j/512)*TAU/128;
   const grit=sin(78.233*j)*1357.9%1,g=223+12*sin(11*x+3*cos(y*7))+8*sin(x*4-5*y)+grit*11;
   grain.set([g,g-2,g-6,255],j);
 }
 const map=new T.DataTexture(grain,128,128);map.wrapS=map.wrapT=T.RepeatWrapping;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
 const ivory=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.88,side:T.DoubleSide});
 add(cove,geo,ivory,true).name='Weathered ribs & vertebrae';
 shadow(cove,-40,.003,1.19,5.08,2.92,.76);
 shadow(cove,-37.8,.003,1.67,2.8,2.44,.79);
 for(const x of [-36.52,-38.2])shadow(cove,x,.005,3.17,.39,1.25,.46);
 return loader.loadAsync('assets/tricranium.glb').then(({scene})=>{
   scene.name='Triceratops • three horns';
   scene.position.set(-37.87,.594,1.43);scene.scale.setScalar(1.22);
   scene.rotation.set(-.113,.46,-.13,'YXZ');
   scene.traverse(m=>{
     if(!m.isMesh)return;
     m.castShadow=m.receiveShadow=true;
     m.material.color.set(0xd9c8a9);m.material.roughness=.94;m.material.metalness=0;
     if(m.material.map)m.material.map.anisotropy=4;
   });
   cove.add(scene);
 });
}
