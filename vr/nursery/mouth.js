import {standalone} from './quality.js?v=zoo1';
import * as T from 'three';

const {sin,cos,PI,exp,sqrt}=Math;
const {lerp:mix,smoothstep:ramp}=T.MathUtils;
const bell=x=>exp(-x*x);
const along=new T.Vector3(1,0,0);

// Coordinates use the measured crease on the two cheeks in jaw.py. The
// roof, tongue and crown roots all follow the asymmetric bend of her snout.
function contours(seam){
 const points=seam.flat();
 const tip=points.reduce((p,q)=>p[2]>q[2]?p:q);
 function section(z){
   if(z>=tip[2]-1e-8)return {x:tip[0],y:tip[1],w:0,rise:0};
   let left=Infinity,right=-Infinity,l=0,r=0;
   for(const [p,q] of seam){
     const f=(z-p[2])/(q[2]-p[2]);
     if(!(f>=0&&f<=1))continue;
     const x=mix(p[0],q[0],f),y=mix(p[1],q[1],f);
     if(x<left){left=x;l=y}
     if(x>right){right=x;r=y}
   }
   return {x:(left+right)*.5,y:(l+r)*.5,w:(right-left)*.5,rise:(r-l)*.5};
 }
 // A row at every cut vertex prevents the lining from leaking daylight
 // through the irregular scanned edge during a call.
 const rows=[...new Set([.093,...points.map(p=>p[2]).filter(z=>z>.093),
   ...Array.from({length:78},(_,i)=>mix(.093,tip[2],i/78))])].sort((a,b)=>a-b);
 return {section,rows,tip:tip[2]};
}

// Make a continuous UV surface. The flexible band at the back of each cheek
// receives the same partial jaw rotation as its outer skin. All other
// vertices travel rigidly with their parent bone.
function patch(frame,material,name,n,m,sample,flex){
 const pos=[],colors=[],uv=[],indices=[],moving=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const k=i+j*(n+1),s=i/n,t=j/m;
   const [x,y,z,color,light,u=s,v=t,weight=0]=sample(s,t,i,j);
   const p=new T.Vector3(x,y,z).sub(frame.origin);
   pos.push(p.x,p.y,p.z);uv.push(u,v);
   const c=new T.Color(color).multiplyScalar(light);
   colors.push(c.r,c.g,c.b);
   if(weight)moving.push({k,p,weight});
   if(i&&j)indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
 }
 const g=new T.BufferGeometry(),v=new T.Float32BufferAttribute(pos,3);
 g.setAttribute('position',v);g.setIndex(indices);
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();
 const mesh=new T.Mesh(g,material);
 mesh.name=name;mesh.frustumCulled=false;frame.add(mesh);
 if(moving.length){
   const temp=new T.Vector3();
   // In a headset, rotate the bind normals with the lining. Avoid
   // recalculating tens of thousands of face normals on the main thread.
   const normal=g.attributes.normal;
   if(standalone)for(const item of moving)item.n=temp.fromBufferAttribute(normal,item.k).clone();
   flex.push(angle=>{
     for(const {k,p,weight,n} of moving){
       temp.copy(p).applyAxisAngle(along,angle).lerp(p,1-weight);
       v.setXYZ(k,temp.x,temp.y,temp.z);
       if(standalone){
         temp.copy(n).applyAxisAngle(along,angle*weight);
         normal.setXYZ(k,temp.x,temp.y,temp.z);
       }
     }
     v.needsUpdate=true;
     if(standalone)normal.needsUpdate=true;
     else g.computeVertexNormals();
   });
 }
 return mesh;
}

// An arcade runs around the rounded tip as well as along the sides.
// The dentary crowns sit inside the maxillary row when the jaw closes.
function arcade(parent,sign,{section,tip},enamel,male){
 const upper=sign===-1,perHalf=upper?15:13;
 const profile=[[1,-.22],[1,0],[.95,.27],[.76,.56],[.51,.79],[.22,.955],[.10,.991],[0,1]];
 const tooth=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),standalone?9:14);
 const v=tooth.attributes.position,color=[];
 for(let i=0;i<v.count;i++){
   const u=v.getY(i),a=Math.atan2(v.getX(i),v.getZ(i));
   const c=new T.Color('#71391f').lerp(new T.Color('#e3cfac'),ramp(u,-.19,.625));
   c.multiplyScalar((.89+.065*sin(a*8+u*.4)+.045*sin(a*15))*(1-.18*ramp(u,.78,1)));
   color.push(c.r,c.g,c.b);
   v.setZ(i,v.getZ(i)-.987*u*u);
 }
 tooth.setAttribute('color',new T.Float32BufferAttribute(color,3));
 tooth.computeVertexNormals();
 const teeth=new T.InstancedMesh(tooth,enamel,perHalf*2),dummy=new T.Object3D();
 let n=0;
 for(const side of [-1,1]){
   const arc=[];
   for(let j=0;j<=90;j++){
     const h=j/90,z=mix(.177,tip,1-(1-h)**1.78),{x,y,w,rise}=section(z);
     const offset=upper?(male?.813:.749):.639;
     arc.push(new T.Vector3(x+side*offset*w,y+rise*side*offset,z-(upper?.015:.021)*h*h));
   }
   const line=new T.CatmullRomCurve3(arc);
   for(let i=0;i<perHalf;i++){
     const u=(i+.45)/perHalf;
     const size=(.53+.49*bell((u-.5)/.34))*(1+.105*sin(21*i+side));
     const wear=male?1-.093*cos(i*7.34)+.056*sin(9.3*i+side):1;
     const width=(upper?.00723:.0068)*size*(male?.986:1);
     dummy.position.copy(line.getPointAt(u)).sub(parent.origin);
     dummy.position.y-=sign*.001;
     dummy.rotation.set(-sign*(.075+.18*u+.049*sin(i*7)),0,
       (upper?PI:0)+side*sign*(.06+.05*cos(i*11)));
     dummy.scale.set(width,(upper?.032:.021)*size*wear*(male?1.085:1),width*1.12);
     dummy.updateMatrix();teeth.setMatrixAt(n++,dummy.matrix);
   }
 }
 teeth.name=upper?'Maxillary teeth':'Dentary teeth';
 parent.add(teeth);
 return teeth;
}

export function mouth(skin,map,relief){
 const jaw=skin.getObjectByName('Jaw'),skull=jaw.parent;
 const {seam,yaw,roll,hinge,cobalt:male,flex:[start,end]}=jaw.userData;
 const basis=new T.Quaternion().setFromEuler(new T.Euler(0,yaw,roll,'YXZ'));
 const axis=along.clone().applyQuaternion(basis);
 if(male){
   // Replace the pale baked tooth row with the adjoining pebbled lip
   // surface. Sample in bind space to avoid sliding during the roar.
   const mesh=skin.getObjectByProperty('isSkinnedMesh',true);
   const material=mesh.material,eyes=material.onBeforeCompile;
   material.onBeforeCompile=(s,renderer)=>{
     eyes(s,renderer);
     s.vertexShader='attribute float _lip; varying float mouthLine;\n'+s.vertexShader.replace(
       '#include <begin_vertex>', '#include <begin_vertex>\n mouthLine=_lip;');
     s.fragmentShader='varying float mouthLine;\n'+s.fragmentShader.replace('#include <map_fragment>', `
       #include <map_fragment>
       if(mouthLine>.002){
         vec3 p=lensPoint*331.;
         vec3 q=p+.52*sin(p.yzx*.54)+.29*sin(p.zxy*1.9);
         float grain=.71+.11*cos(q.x*2.9)+.13*sin(q.y*2.5+q.z)+.09*cos(q.z*2.2+q.x);
         float intensity=clamp(dot(diffuseColor.rgb,vec3(.24,.58,.18)),0.,.19);
         vec3 lip=vec3(.134,.083,.059)*(grain+intensity);
         diffuseColor.rgb=mix(diffuseColor.rgb,lip, smoothstep(.01,.87,mouthLine));
       }
     `);
   };
   material.customProgramCacheKey=()=> 'cobalt-mouth-1';
 }
 const contour=contours(seam),{tip,section,rows}=contour;
 const sections=rows.map(section),flex=[],crowns=[];
 map.colorSpace=T.SRGBColorSpace;
 for(const texture of [map,relief])texture.wrapS=texture.wrapT=T.RepeatWrapping;
 const tissue=new T.MeshStandardMaterial({vertexColors:true,map,normalMap:relief,
   normalScale:new T.Vector2(.83,.83),side:T.DoubleSide,roughness:.445});
 const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.31});
 function mount(node){
   const g=new T.Group();g.origin=new T.Vector3(...hinge);g.quaternion.copy(basis);
   if(node===skull)g.position.copy(jaw.position);
   node.add(g);return g;
 }
 const upper=mount(skull),lower=mount(jaw);
 for(const sign of [-1,1]){
   const bottom=sign===1;
   patch(upper,tissue,bottom?'Mouth floor':'Ridged palate',standalone?16:32,rows.length-1,(s,t,i,j)=>{
     const z=rows[j],{x,y,w,rise}=sections[j];
     const a=s*2-1,b=Math.abs(a),f=1-a*a;
     const fossa=f*ramp(z,.119,.186)*(1-ramp(z,tip-.044,tip));
     const rugae=.0016*(.5+.5*cos(578*z-7*b))*fossa;
     const edge=Math.min((1-b)*w,tip-z);
     const lip=sin(PI*Math.min(1,edge/.009))*.0018;
     const rim=bell((b-(bottom?.66:male?.79:.77))/.15)*(male?.0078:.0046)*ramp(z,.15,.19)*ramp(w,0,.023)*ramp(edge,0,.005);
     const offset=rim+lip-(bottom?.005:.012)*fossa+rugae;
     const ambient=(.073+.74*ramp(z,.179,.316))*(.48+.5*b);
     return [x+a*w,y+a*rise+sign*offset,z,edge<.005?'#8d5031':b>.59?'#9b4944':'#703437',ambient,
       .5+(x+a*w)*5,z*5,bottom?ramp(z,start,end):0];
   },flex);
   const row=arcade(bottom?lower:upper,sign,contour,enamel,male);
   const positions=row.geometry.attributes.position;
   const enamelY=Float32Array.from({length:positions.count},(_,i)=>positions.getY(i));
   const enamelZ=Float32Array.from({length:positions.count},(_,i)=>positions.getZ(i));
   crowns.push({positions,enamelY,enamelZ,row});
 }
 // A wide tongue with a low central furrow, anchored to the floor and
 // tapering into a rounded tip just inside the front teeth.
 patch(lower,tissue,'Tongue',30,48,(s,t)=>{
   const a=2*s-1,z=mix(.151,.297,t),{x,y,w,rise}=section(z);
   const span=sqrt(Math.max(.0001,1-t**6))*(.61-.093*t);
   const u=a*span,round=sqrt((1-a*a)*(1-t**8));
   const groove=.0032*bell(a/.116)*sin(t*PI);
   const lift=round*(.031-.021*t+.00047*cos(z*640-3*a*a))-groove;
   return [x+w*u,y+u*rise+lift-.003,z,'#a55653',(.085+.74*ramp(t,.1,.87))*(.73+.27*round),
     u*.5+.5,t];
 },flex);
 // The stretchy fold between the lips curls inwards. A shaded back wall
 // sits behind it, closing the cavity even from a low, head-on viewpoint.
 for(const side of [-1,1]){
   patch(upper,tissue,'Lip fold',24,12,(s,t)=>{
     const crease=sin(t*PI),z=mix(.093,.169-.005*crease,s);
     const {x,y,w,rise}=section(z);
     const inset=crease*s*(.081+.016*sin(25*t));
     const shade=(.12+.36*s)*(.72+.28*cos(16*t+3*s));
     return [x+w*side*(1-inset),y+side*rise,z,'#88433b',shade,s*.75,t*.48,
       t*ramp(z,start,end)];
   },flex);
 }
 patch(upper,tissue,'Pharynx',30,14,(s,t)=>{
   // The outside column shares its position and jaw weight with the
   // trailing edge of each lip fold. Otherwise the dark throat cuts
   // through the cheek as a straight seam in a profile view.
   const a=s*2-1,crease=sin(PI*t),z=.126+(.043-.005*crease)*a*a;
   const {x,y,w,rise}=section(z);
   const inset=crease*a*a*(.081+.016*sin(25*t));
   return [x+w*a*(1-inset),y+rise*a+.006*(1-2*t)*(1-a*a),z,'#56232a',.082+.21*a*a,s,t*.35,
     t*ramp(z,start,end)];
 },flex);
 let last=-1;
 return open=>{
   // A gait update can restore the skeleton between two identical gape
   // values. Reapply the hinge every frame, even on a sustained note.
   const angle=open*(male?.607:.398);
   jaw.quaternion.setFromAxisAngle(axis,angle);
   if(last===open)return;
   last=open;
   lower.visible=upper.visible=open>.002;
   if(!upper.visible)return;
   // Light falls away behind the outer lip as the aperture narrows.
   const exposure=.09+.91*ramp(open,0,.6);
   tissue.color.setScalar(exposure);enamel.color.setScalar(exposure);
   // Keep the sky from reflecting between nearly closed lips.
   tissue.roughness=1-.555*ramp(open,.18,.63);
   enamel.roughness=1-.69*ramp(open,.12,.48);
   for(const update of flex)update(angle);
   // The sealed scan has no space inside the lips for overlapping tooth
   // rows. Mask the buried portion of each crown as the lips come together.
   for(const {positions,enamelY,enamelZ,row} of crowns){
     const limit=ramp(open,.05,male?.414:.32);
     row.visible=limit>.016;
     for(let i=0;i<positions.count;i++){
       const y=Math.min(limit,enamelY[i]);
       positions.setY(i,y);
       positions.setZ(i,enamelZ[i]+.987*(enamelY[i]**2-y*y));
     }
     positions.needsUpdate=true;
   }
 };
}
