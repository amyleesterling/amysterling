import * as T from 'three';
import {V,Garden,meshes,shadow} from '../cretaceous/field.js';
import {roadZ} from './route.js?v=tidal1';

const {cos,sin,PI}=Math;
const {smoothstep:s}=T.MathUtils;
// Metres relative to the centreline at the final pullout. Each pair
// defines the actual rock shelf and the exact top of its landing limb.
export const ledges=[
 [V(2.12,3.43,-4.36),V(-7.29,2.96,-4.86)],
 [V(.92,3.21,-6.72),V(-6.47,2.74,-7.23)]
];
function crag(scene,rocks,where,radius,k,seat=false){
 const stone=rocks[k%rocks.length].clone();
 const g=stone.geometry=stone.geometry.clone(),p=g.attributes.position;
 g.computeBoundingBox();
 const center=g.boundingBox.getCenter(V()),span=g.boundingBox.getSize(V());
 const top=g.boundingBox.max.y;
 let dx=0,dz=0,n=0;
 for(let i=0;i<p.count;i++)if(p.getY(i)>top-.065*span.y){
   dx+=p.getX(i);dz+=p.getZ(i);n++;
 }
 const x0=seat?dx/n:center.x,z0=seat?dz/n:center.z;
 for(let i=0;i<p.count;i++){
   const x=radius*(p.getX(i)-x0)/span.x,z=radius*(p.getZ(i)-z0)/span.z;
   const depth=(top-p.getY(i))/span.y;
   // Flatten a small pad under both feet. Keep all the weathering,
   // cracks and moss on the sides of the scanned stone.
   const relief=seat?(1-s(depth,.28,.55))*(1-s(Math.hypot(x,z),.45,.88)):0;
   p.setXYZ(i,x,-(where.y+.16)*depth*(1-relief),z);
 }
 g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
 stone.position.copy(where);stone.rotation.set(0,1.1*k,0);stone.scale.setScalar(1);
 stone.castShadow=stone.receiveShadow=true;stone.name=seat?'Launch rock':'Mossy scree';scene.add(stone);
}

// Bark follows the grain of each bough. The final sections run across
// the bird's stance so both sets of toes catch the same rounded surface.
function branch(scene,material,path,widths,perch){
 const line=new T.CatmullRomCurve3(path),steps=(path.length-1)*(perch?13:7),sides=perch?24:12;
 const g=new T.TubeGeometry(line,steps,1,sides,false);
 const {position:p,uv}=g.attributes;
 const q=V(),center=V(),radial=V();
 for(let j=0;j<=steps;j++){
   const t=line.getUtoTmapping(j/steps),f=Math.min(widths.length-1.00001,t*(widths.length-1));
   const k=Math.floor(f),radius=T.MathUtils.lerp(widths[k],widths[k+1],f-k);
   line.getPoint(t,center);
   for(let u=0;u<=sides;u++){
     const i=j*(sides+1)+u;
     radial.fromBufferAttribute(p,i).sub(center);
     const a=u*2*PI/sides;
     q.copy(center).addScaledVector(radial,radius*(1+.043*sin(5*a+2*t)+.024*cos(3*a-5*t)));
     // A worn fork widens into a saddle. This patch remains under the
     // toes even during the two short hops to turn around on the limb.
     if(perch){
       const shoulder=1-s(Math.abs(q.z-perch.z),.33,.75);
       const wear=shoulder*s(q.y-perch.y,-.238,-.13);
       q.y+=wear*(perch.y-q.y-.008*((q.x-perch.x)/.23)**2);
     }
     p.setXYZ(i,q.x,q.y,q.z);uv.setXY(i,2*u/sides,j/steps*line.getLength()*.58);
   }
 }
 g.computeVertexNormals();g.computeBoundingSphere();
 const m=new T.Mesh(g,material);
 m.name='Glider bough';m.castShadow=m.receiveShadow=true;
 scene.add(m);
}
function tree(scene,bark){
 bark.wrapS=bark.wrapT=T.RepeatWrapping;bark.colorSpace=T.SRGBColorSpace;
 const wood=new T.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.064,roughness:.86,color:0xd1bc98});
 const leaf=new Garden();
 branch(scene,wood,[V(-9.4,-.9,-6.5),V(-9.7,1.13,-6.4),V(-9.4,2.8,-6.1),V(-9.79,5,-6.33),
   V(-9.31,9.44,-6.59),V(-10.12,13.3,-7.1),V(-9.57,16,-6.63)],[1.35,.8,.71,.67,.44,.23,.045]);
 for(const [k,[,tip]] of ledges.entries()){
   const d=k?-1:1,y=tip.y-.304;
   branch(scene,wood,[V(-9.52,1.68,-6.23),V(-8.57,2.07,-6.18+.29*d),
     V(tip.x-.18,y-.06,tip.z-d*.74),V(tip.x,y,tip.z-d*.28),V(tip.x,y,tip.z+d*.34),
     V(tip.x-.07,y+.11,tip.z+d*.95),V(tip.x-.54,y+.83,tip.z+1.47*d)],
     [.464,.375,.308,.33,.32,.134,.006],tip);
 }
 for(let j=0;j<10;j++){
   const a=j*2.4;
   branch(scene,wood,[V(-9.59,1.47,-6.42),V(-9.59+.89*cos(a),.27,-6.42+.89*sin(a)),
     V(-9.5+1.73*cos(a),-.063,-6.35+1.73*sin(a))],[.39,.224,.018]);
 }
 // Short sprays of waxy leaves, concentrated on new growth at branch
 // tips to leave the silhouettes of both landing animals unobstructed.
 function spray(root,a,size){
   const tip=root.clone().add(V(.54*cos(a),.52+.24*sin(a),.54*sin(a)).multiplyScalar(size));
   leaf.stem(root,tip,.039*size,.006,0x3a2b19,0x87754a);
   for(let j=0;j<18;j++){
     const u=j/19,p=root.clone().lerp(tip,u);
     leaf.blade(p,PI/2-a+(j%2?1:-1)*(1.34-.98*u),(.39-.18*u)*size,
       (.03+.05*cos(j))*size,.073*size,.045*size,0x254e2a,0x87ab3f,4);
   }
 }
 for(let j=0;j<27;j++){
   const a=j*2.39,h=6.41+.34*j;
   const root=V(-9.61,h,-6.56),len=2.33-.045*j;
   const end=V(-9.61+cos(a)*len,h+.48,-6.56+sin(a)*len);
   leaf.stem(root,end,.13,.033,0x48342a,0x75603c);
   for(let k=0;k<4;k++)spray(end,a+.91*k,1.65);
 }
 for(const [i,[,tip]] of ledges.entries()){
   for(let j=0;j<5;j++){
     spray(V(tip.x-.46,tip.y+.45,tip.z+(i?-1:1)*1.41),j*2.1,.68);
     spray(V(tip.x-.07,tip.y-.054,tip.z+(i?-1:1)*.94),j*2.53,.56);
   }
 }
 leaf.build(scene);
}
export async function roost(root,load,resources){
 const [rocks,bark]=await Promise.all([load('assets/rock_moss_set_01'),
   new T.TextureLoader().loadAsync('../cretaceous/assets/bark_brown_02.jpg')]);
 const forms=meshes(rocks.scene);
 resources.push(rocks);
 const scene=new T.Group();
 scene.name='Glider Grove · the crossing';
 root.updateWorldMatrix(true,false);
 scene.matrix.copy(root.matrixWorld).invert().multiply(new T.Matrix4().makeTranslation(0,0,roadZ(17)));
 scene.matrixAutoUpdate=false;root.add(scene);
 tree(scene,bark);
 crag(scene,forms,ledges[0][0],3.94,2,true);
 crag(scene,forms,ledges[1][0],3.41,0,true);
 for(const [i,[x,y,z,r]] of [[2.4,2.27,-5.95,4.38],[2.84,1.48,-7.52,3.88],
   [1.4,1.15,-2.66,2.47],[.17,.43,-4.57,1.4],[.59,.72,-6.24,1.78],
   [1.36,.39,-8.64,1.46],[3.63,1.42,-3.54,2.54]].entries())crag(scene,forms,V(x,y,z),r,i);
 const shadows=ledges.map((seats,i)=>seats.map((p,j)=>{
   const width=i?.52:.66;
   return shadow(scene,p.x,p.y+.005,p.z,width,j?.43:.48,.68);
 }));
 return (i,flight,atBranch)=>{
   shadows[i][0].material.opacity=atBranch?0:.63*(1-flight);
   shadows[i][1].material.opacity=atBranch?.61*(1-flight):0;
 };
}
