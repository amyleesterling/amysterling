import {standalone} from './quality.js?v=atlas1';
import * as T from 'three';

const {sin,cos,pow,PI}=Math;
// Small fluted bivalve valves with a narrow hinge and flared, scalloped lip.
// Build the whole wrack line in one draw. The growth lines cross the ribs.
export function shellBank(parent){
 const positions=[],colors=[],indices=[];
 const color=new T.Color();
 let seed=31639;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function valve(x,z,yaw,r,buried,broken){
   const start=positions.length/3;
   const cols=standalone?24:r>.15?58:34,rows=standalone?4:r>.15?11:6,tilt=(random()-.5)*.32;
   const base=[0xe1c497,0xbb7952,0xe4d4b3,0x9d6553,0xbf9a7f,0xcca878][Math.floor(random()*6)];
   const ribs=11+Math.floor(random()*5);
   const scar=random()-.5;
   for(let j=0;j<=rows;j++){
     const u=.01+.99*j/rows;
     for(let i=0;i<=cols;i++){
       const a=-1+2*i/cols;
       const ridge=cos(ribs*PI*a);
       const chip=broken&&Math.abs(a-scar)<.21?.15+.16*random():0;
       const v=u*(1+.021*ridge-.12*Math.abs(a)**4-chip);
       const w=Math.max(0,1-a*a);
       const X=r*sin(1.12*a)*v*.87,Z=r*(cos(1.12*a)*v-.42);
       const Y=r*(.17*pow(Math.max(0,w*sin(PI*u)),.72)+.034*ridge*w*v+.024+tilt*X/r-buried);
       positions.push(x+X*cos(yaw)+Z*sin(yaw),Y,z+Z*cos(yaw)-X*sin(yaw));
       color.setHex(base).multiplyScalar((.64+.19*ridge+.07*sin(42*v)+.21*(u>.91))*T.MathUtils.smoothstep(Y,-.034,.005));
       colors.push(color.r,color.g,color.b);
       if(i&&j){
         const b=start+(cols+1)*j+i;
         indices.push(b-cols-2,b-1,b,b-cols-2,b,b-cols-1);
       }
     }
   }
 }
 valve(2.64,1.27,.37,.196,.012,false);
 valve(2.46,1.14,2.3,.111,.019,true);
 for(let i=0;i<34;i++){
   const bank=i<8?2.83:i<20?-4.1:5.3;
   const x=bank+(random()-.5)*(i<8?1.15:4.7);
   const z=i<8?.75+random()*.94:-1.25+random()*3.24;
   valve(x,z,random()*2*PI,.052+.115*random(),.06*random(),random()<.4);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setIndex(indices);geo.computeVertexNormals();
 const shells=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.46}));
 shells.name='Tide line · bivalve shells';shells.receiveShadow=true;
 parent.add(shells);
 return shells;
}
