import * as T from 'three';

// Amber's snout curves sideways. Use the actual lip contours on either side
// for both the palate and the mandibular floor, in the jaw's bind frame.
export function mouth(skin){
 const jaw=skin.getObjectByName('Jaw'),skull=jaw.parent;
 const {seam,yaw,roll}=jaw.userData;
 const basis=new T.Quaternion().setFromEuler(new T.Euler(0,yaw,roll,'YXZ'));
 const axis=new T.Vector3(1,0,0).applyQuaternion(basis);
 const back=0;
 const points=seam.flat();
 const zmax=Math.max(...points.map(p=>p[2]));
 function section(z){
   const xs=[];
   for(const [p,q] of seam){
     const f=(z-p[2])/(q[2]-p[2]);
     if(f>=0&&f<=1)xs.push([p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1])]);
   }
   if(!xs.length)for(const p of points)if(Math.abs(p[2]-z)<.012)xs.push(p);
   xs.sort((a,b)=>a[0]-b[0]);
   const [a,lo]=xs[0],[b,hi]=xs.at(-1);
   return [(a+b)*.5,(lo+hi)*.5,(b-a)*.5,(hi-lo)*.5];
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
   const group=new T.Group();group.quaternion.copy(basis);parts.push(group);
   (sign===1?jaw:skull).add(group);
   if(sign===-1)group.position.copy(jaw.position);
   const pos=[],colors=[];
   function vertex([x,y,z],u){
     const [mid,cy]=section(z);
     pos.push(x+(mid-x)*u,y*(1-u)+cy*u-sign*.004*u,z-back);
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
   const count=sign>0?10:9;
   const teeth=new T.InstancedMesh(tooth,enamel,2*count),dummy=new T.Object3D();
   let n=0;
   for(const side of [-1,1]){
     const ridge=[];
     for(let i=0;i<count;i++){
       const u=i/(count-1),z=back+.151+(zmax-back-.163)*u;
       const [x,y,w,tilt]=section(z);
       const inset=sign>0?.66:.82;
       const root=new T.Vector3(x+side*w*inset,y+side*tilt*inset,z-back);
       ridge.push(root);
       const size=(.65+.36*Math.sin(Math.PI*(u**.79)))*(1+.086*Math.sin(21*i+side));
       const width=(sign>0?.0065:.0073)*size;
       dummy.position.copy(root);
       dummy.rotation.set(-.035*sign,0,sign<0?Math.PI:0);
       dummy.scale.set(width,(sign>0?.021:.030)*size,width*1.09);
       dummy.updateMatrix();teeth.setMatrixAt(n++,dummy.matrix);
     }
     group.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ridge),32,.0052,8,false),gums));
   }
   group.add(teeth);group.userData.crowns=teeth;
   if(sign===1){
     const path=[];
     for(let i=0;i<17;i++){
       const dz=.025+.0158*i,[x,y]=section(back+dz);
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
   const dz=.016+.0101*Math.abs(i),[x,y,w,tilt]=section(back+dz);
   const j=strip.length;
   strip.push(new T.Vector3(x+Math.sign(i)*w*.93,y+Math.sign(i)*tilt,dz));
   if(j)faces.push(j*2-2,j*2-1,j*2,j*2,j*2-1,j*2+1);
 }
 const verts=new T.Float32BufferAttribute(new Float32Array(strip.length*6),3);
 walls.setAttribute('position',verts);walls.setIndex(faces);
 const lining=new T.Mesh(walls,new T.MeshStandardMaterial({color:0x552425,side:T.DoubleSide}));
 lining.quaternion.copy(basis);lining.position.copy(jaw.position);skull.add(lining);lining.frustumCulled=false;
 const tmp=new T.Vector3(),localX=new T.Vector3(1,0,0);
 return open=>{
   jaw.quaternion.setFromAxisAngle(axis,open*.31);
   for(const part of parts){part.visible=open>.003;part.userData.crowns.visible=open>.09}
   lining.visible=open>.003;
   if(!lining.visible)return;
   strip.forEach((v,i)=>{
     verts.setXYZ(i*2,v.x,v.y+.01,v.z);
     tmp.copy(v);tmp.y-=.013;tmp.applyAxisAngle(localX,open*.31);
     verts.setXYZ(i*2+1,tmp.x,tmp.y,tmp.z);
   });
   verts.needsUpdate=true;walls.computeVertexNormals();
 };
}
