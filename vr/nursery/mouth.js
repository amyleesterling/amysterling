import * as T from 'three';

// Amber's snout curves sideways. Use the actual lip contours on either side
// for both the palate and the mandibular floor, in the jaw's bind frame.
export function mouth(skin){
 const jaw=skin.getObjectByName('Jaw'),skull=jaw.parent;
 const {seam,curve}=jaw.userData;
 const hinge=curve[0],back=hinge[0]-1.14;
 const points=seam.flat();
 const zmax=Math.max(...points.map(p=>p[2]));
 function section(z){
   const xs=points.filter(p=>Math.abs(p[2]-z)<.009).map(p=>p[0]);
   const a=Math.min(...xs),b=Math.max(...xs);
   const j=curve.findIndex(p=>p[0]>=z+1.14);
   const [x0,y0]=curve[Math.max(0,j-1)],[x1,y1]=curve[j];
   return [(a+b)*.5,y0+(y1-y0)*(z+1.14-x0)/(x1-x0||1)-hinge[1],(b-a)*.5];
 }
 // Thick, recurved crowns with rounded tips and buried roots.
 const enamel=new T.MeshStandardMaterial({color:0xd4bb91,roughness:.39});
 const profile=[[.86,-.18],[1,0],[.88,.31],[.65,.62],[.35,.87],[.14,.98],[0,1]];
 const tooth=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),12);
 const v=tooth.attributes.position;
 for(let i=0;i<v.count;i++)v.setZ(i,v.getZ(i)-.96*v.getY(i)**2);
 tooth.computeVertexNormals();
 const gums=new T.MeshStandardMaterial({color:0x803e37,roughness:.58});
 const parts=[];
 for(const sign of [-1,1]){
   const group=new T.Group();parts.push(group);
   (sign===1?jaw:skull).add(group);
   if(sign===-1)group.position.copy(jaw.position);
   const pos=[],colors=[];
   function vertex([x,y,z],u){
     const [mid,cy]=section(z);
     pos.push(x+(mid-x)*u,(y-hinge[1])*(1-u)+cy*u-sign*.004*u,z-back);
     colors.push(.25-.2*u,.052-.045*u,.04-.032*u);
   }
   for(const [a,b] of seam){
     vertex(a,0);vertex(b,0);vertex(a,1);
     vertex(a,1);vertex(b,0);vertex(b,1);
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   geo.computeVertexNormals();
   group.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.54})));
   const count=sign>0?13:12;
   const teeth=new T.InstancedMesh(tooth,enamel,2*count),dummy=new T.Object3D();
   let n=0;
   for(const side of [-1,1]){
     const ridge=[];
     for(let i=0;i<count;i++){
       const u=i/(count-1),z=back+.117+(zmax-back-.133)*u;
       const [x,y,w]=section(z);
       const root=new T.Vector3(x+side*w*(sign>0?.68:.81),y,z-back);
       ridge.push(root);
       const size=(.65+.36*Math.sin(Math.PI*(u**.79)))*(1+.086*Math.sin(21*i+side));
       const width=(sign>0?.0081:.0092)*size;
       dummy.position.copy(root);
       dummy.rotation.set(-.11*sign,0,sign<0?Math.PI:0);
       dummy.scale.set(width,(sign>0?.024:.036)*size,width*1.09);
       dummy.updateMatrix();teeth.setMatrixAt(n++,dummy.matrix);
     }
     group.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ridge),32,.0052,8,false),gums));
   }
   group.add(teeth);group.userData.crowns=teeth;
   if(sign===1){
     const path=[];
     for(let i=0;i<17;i++){
       const dz=.012+.016*i,[x,y]=section(back+dz);
       path.push(new T.Vector3(x,y-.001,dz));
     }
     const tongue=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),32,.016,14,false),
       new T.MeshStandardMaterial({color:0x843f39,roughness:.6}));
     tongue.scale.x=1.04;group.add(tongue);
   }
 }
 // Flexible cheek lining spans the two hinges and closes the throat.
 const walls=new T.BufferGeometry(),strip=[],faces=[];
 for(let i=-12;i<=12;i++){
   const dz=.009+.009*Math.abs(i),[x,y,w]=section(back+dz);
   const j=strip.length;
   strip.push(new T.Vector3(x+Math.sign(i)*w*.87,y,dz));
   if(j)faces.push(j*2-2,j*2-1,j*2,j*2,j*2-1,j*2+1);
 }
 const verts=new T.Float32BufferAttribute(new Float32Array(strip.length*6),3);
 walls.setAttribute('position',verts);walls.setIndex(faces);
 const lining=new T.Mesh(walls,new T.MeshStandardMaterial({color:0x552425,side:T.DoubleSide}));
 lining.position.copy(jaw.position);skull.add(lining);lining.frustumCulled=false;
 const tmp=new T.Vector3();
 return open=>{
   jaw.rotation.x=open*.34;
   for(const part of parts){part.visible=open>.003;part.userData.crowns.visible=open>.09}
   lining.visible=open>.003;
   if(!lining.visible)return;
   strip.forEach((v,i)=>{
     verts.setXYZ(i*2,v.x,v.y+.01,v.z);
     tmp.copy(v);tmp.y-=.013;tmp.applyQuaternion(jaw.quaternion);
     verts.setXYZ(i*2+1,tmp.x,tmp.y,tmp.z);
   });
   verts.needsUpdate=true;walls.computeVertexNormals();
 };
}
