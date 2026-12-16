// Low clipped borders and ribbon planting. Each continuous bed contributes
// to the landscape texture as well, so its pattern survives a long view.
import * as T from 'three';
import {V,Garden,C,texture,TAU} from '../cretaceous/field.js';
import {gardenHeight,gardenRandom} from './estate-plan.js?v=peacock15';
import {leafTile} from './estate-plants.js?v=peacock15';
const {sin,cos,floor,PI,max}=Math;
const plots=[
  // Centre, outer radius, number of scallops, rotation, flower colour.
  [-23.5,-87,14.9,5,.17,0],[21.5,-82,12.6,5,-.17,2],
  [-81.5,-88,11.2,6,0,5],[80,-88.5,12,6,0,3],
  [-42,-129,10.3,4,.76,4],[54.5,-132,12.9,4,-.76,1],
  [-17.5,-144,9.4,5,.43,2],[-16,-178.5,11.3,5,-.43,0],
  [62,-189,15.7,7,0,4],[-17.5,-210,9.6,5,.27,1],
  [30.5,-195,9.1,4,.78,5],[-17.5,-255,11.2,6,.54,3],
  [-94,-288,12.4,7,.18,4],[56,-310.5,14.7,6,.1,2],
  [-26.5,-316,9.6,5,.27,0],[125,-195,9.4,6,.24,1]
];

export function parterres(root,poses,low){
  const r=gardenRandom(501),tile=leafTile(true);
  const hedge=new T.MeshLambertMaterial({map:tile,vertexColors:true,side:T.DoubleSide});
  const borders=[];
  for(const [cx,cz,radius,leaves,angle,tint] of plots){
    const g=new Garden(),coords=[];
    const zeta=u=>angle+TAU*u;
    const outline=u=>radius*(.764+.193*cos(leaves*u*TAU)+.032*cos(2*leaves*u*TAU));
    function loop(radiusAt,width){
      const divisions=low?125:190;
      const point=u=>{
        const w=radiusAt(u);
        return V(cx+sin(zeta(u))*w,0,cz+cos(zeta(u))*w);
      };
      let travelled=0,last=point(0);
      const course=[];
      for(let i=0;i<=divisions;i++){
        const u=i/divisions,p=point(u);
        travelled+=last.distanceTo(p);last=p;
        const b=point(u+.001).sub(point(u-.001)).normalize();
        course.push([p,b,travelled]);
      }
      g.grid(divisions,5,(u,v)=>{
        const [p,b,dist]=course[Math.round(u*divisions)];
        const a=(v-.5)*PI*1.26,d=sin(a)*width*.5;
        const x=p.x-d*b.z,z=p.z+d*b.x;
        const y=gardenHeight(x,z)-.026+.26*cos(a)+.035*sin(u*271)+.026*sin(u*701+v*37);
        coords.push(dist*.79,v*.88);
        return [V(x,y,z),C(0x408355).lerp(C(0xd5efa1),max(0,cos(a))**2)];
      });
    }
    loop(outline,.76);loop(()=>radius*.225,.49);
    function plant(a,d,tone,scale){
      const x=cx+d*sin(a),z=cz+d*cos(a);
      poses.push([x,gardenHeight(x,z)-.041,z,scale,r(0,TAU),tone]);
    }
    const n=floor(radius*8.35);
    for(let j=0;j<n;j++){
      const u=j/n,a=zeta(u),d=outline(u)-r(.83,1.37);
      plant(a,d,tint,r(.85,1.24));
      if(j%2===0)plant(a,d-.71,tint===3?4:3,r(.76,1.04));
    }
    for(let v=0;v<leaves;v++){
      const a=zeta(v/leaves);
      for(let j=0;j<19;j++){
        const b=j*2.4,d=.328+.238*sin(b)**2;
        plant(a+.199*cos(b),radius*d,v%2?2:tint,r(.61,.95));
      }
    }
    for(let j=0;j<35;j++)plant(j*2.4,Math.sqrt(j/35)*radius*.157,tint===2?0:2,r(.94,1.42));
    const mesh=g.build(root,false,hedge);
    mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
    borders.push({cx,cz,mesh});
  }
  return eye=>{
    for(const {cx,cz,mesh} of borders)mesh.visible=(eye.x-cx)**2+(eye.z-cz)**2<(low?84:116)**2;
  };
}

// Paint the shadow of the foliage and a hint of the bloom colour under a
// planting. In the distance these dots merge where petals would be subpixel.
export function coverMap(poses,low){
  const size=low?1536:2048;
  const ink=['#ff618d','#bc85ff','#ffb742','#fffbeb','#7cbfff','#ffaf91'];
  const map=texture(size,size,c=>{
    c.translate(size/2,size/2);c.scale(size/348,size/348);c.translate(0,200);
    c.fillStyle='#1a411ed6';
    for(const [x,,z,h] of poses){
      c.beginPath();c.ellipse(x-.127*h,z-.15*h,.53*h,.396*h,-.43,0,TAU);c.fill();
    }
    const r=gardenRandom(2239);
    for(const [x,,z,h,,kind] of poses){
      c.fillStyle=ink[kind];
      for(let i=0;i<5;i++){
        const u=2.4*i+h,d=r(.09,.41)*h;
        c.beginPath();c.arc(x+d*sin(u),z+d*cos(u),h*r(.097,.167),0,TAU);c.fill();
      }
    }
  });
  map.anisotropy=4;
  return map;
}
