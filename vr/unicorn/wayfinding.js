// The doorways and the garden are independent. Visitors taking the paths
// beside the arches stay in the garden until they choose another world.
import * as T from 'three';
import {V,group,add,texture} from '../cretaceous/field.js';
import {Inlay,champagne,pearl,teal,gold,iris} from './ornaments.js?v=opal5';
import {promenade,sites,wayposts,gardenWalks,gardenHeight} from './estate-plan.js?v=vista25';
const {cos,sin,hypot,PI}=Math;
const up=V(0,1,0);

export function branchWalks(parent,b,deck){
  const positions=[],uv=[],triangles=[];
  for(const [i,path] of gardenWalks.entries()){
    const curve=new T.CatmullRomCurve3(path.map(([x,z])=>V(x,0,z)));
    const length=curve.getLength(),n=Math.ceil(length*4);
    const edge=[[],[]];
    const foot=(p,k)=>{
      const r=hypot(p.x,p.z+51);
      const blend=T.MathUtils.smoothstep(r,15.12,17.34);
      return gardenHeight(p.x,p.z)+.009+((i%2)*.003)-.026*blend+.00014*k;
    };
    for(let j=0;j<=n;j++){
      const u=j/n;
      const v=curve.getPointAt(u),right=curve.getTangentAt(u).cross(up);
      const start=positions.length/3;
      for(let k=0;k<2;k++){
        const p=v.clone().addScaledVector(right,(k?1:-1)*1.015);
        p.y=foot(p,k);
        edge[k].push(p.clone());
        positions.push(p.x,p.y,p.z);
        uv.push(k*.21,u*length*.1034);
      }
      if(!j)continue;
      triangles.push(start-2,start-1,start,start,start-1,start+1);
    }
    for(const side of edge){
      const rim=new T.CatmullRomCurve3(side);
      const a=i%2?.22:.021;
      b.strand('gilt',gold,.023,u=>rim.getPoint(a+(.94-a)*u),48,5);
    }
    // Gilded trail of leaves in the stone, from the fountain to the fork.
    if(i%2===0)for(let j=0;j<6;j++){
      const u=.093+j*.137;
      const v=curve.getPointAt(u),d=curve.getTangentAt(u),yaw=Math.atan2(d.x,d.z);
      v.y=foot(v,1)+.004;
      for(const k of [-1,1]){
        b.bead('gilt',champagne,v.x+k*.072,v.y,v.z,.038,.009,.13,[0,yaw+k*.72,0]);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(triangles);g.computeVertexNormals();
  add(parent,g,deck);
}

const rows=wayposts.length,columns=6;
const level=i=>2.17-.461*i;
function lettering(low){
  const cell=low?280:464,h=low?50:83;
  const atlas=texture(columns*cell,rows*h,c=>{
    for(const [i,[x,z,yaw,front,back]] of wayposts.entries()){
      for(const [j,id] of [...front,...back].entries()){
        const site=sites[id];
        const dx=site.x-x,dz=site.z-z,k=j<3?1:-1;
        const u=k*(dx*cos(yaw)-dz*sin(yaw)),v=k*(dx*sin(yaw)+dz*cos(yaw));
        c.save();c.translate(cell*j,h*i);c.scale(cell/464,h/83);
        const paint=c.createLinearGradient(0,0,0,83);
        paint.addColorStop(0,'#533269');paint.addColorStop(.34,'#3f2557');paint.addColorStop(1,'#211542');
        c.fillStyle=paint;c.fillRect(0,0,464,83);
        c.strokeStyle='#d1995d';c.lineWidth=2;c.beginPath();c.roundRect(8,6,448,71,9);c.stroke();
        c.fillStyle='#ffe6ae';c.textAlign='center';c.textBaseline='middle';
        c.font='bold 42px Georgia,serif';
        c.fillText(site.title,233,43,320);
        c.beginPath();c.arc(44,41.5,24,0,Math.PI*2);
        c.fillStyle='#7ad5db';c.fill();
        c.strokeStyle='#ffdd92';c.stroke();
        c.fillStyle='#2c2253';c.font='bold 31px Georgia,serif';
        c.fillText(String(promenade.indexOf(id)+1),44,43);
        c.translate(420,41.5);c.rotate(Math.atan2(u,-v));
        c.beginPath();c.moveTo(0,-26);c.lineTo(17,4);c.lineTo(4,-1);
        c.lineTo(4,21);c.lineTo(-4,21);c.lineTo(-4,-1);c.lineTo(-17,4);c.closePath();
        c.fillStyle='#ffe9ae';c.fill();
        c.restore();
      }
    }
  });
  atlas.anisotropy=8;
  return new T.MeshBasicMaterial({map:atlas,toneMapped:false});
}

function frame(low){
  const base=new T.Group(),b=new Inlay(low);
  b.turn('stone',pearl,0,0,0,[[0,-.24],[.234,-.24],[.25,.114],[.21,.196],[.22,.295],
    [.14,.337],[.084,.619],[.058,1.015],[.058,2.393],[.093,2.46],[.114,2.52],[0,2.57]],12);
  for(const [y,r] of [[.17,.232],[.307,.216],[.6,.105],[.879,.092],[2.47,.093]]){
    b.ring('gilt',gold,0,y,0,r,.022,[PI/2,0,0],null,14);
  }
  for(const side of [-1,1]){
    b.strand('gilt',gold,.021,t=>V(side*(.06+.663*t),.743+.29*(2*t-t*t),0),10,5);
    for(const j of [0,1,2]){
      const y=level(j);
      b.bead('gilt',gold,side*1.159,y,0,.156,.198,.069);
      b.gem(j===1?iris:teal,side*1.244,y,0,.089,.127,.086);
    }
    b.strand('gilt',gold,.018,t=>V(side*.84*t,2.38+.18*sin(PI*t),0),12,5);
    b.bead('enamel',teal,side*.114,2.716,0,.114,.196,.059,[0,0,-side*.585]);
    b.bead('enamel',iris,side*.101,2.55,0,.109,.084,.056,[0,0,side*.433]);
  }
  b.bead('gilt',champagne,0,2.631,0,.054,.166,.057);
  for(let j=0;j<3;j++)b.block('gilt',gold,0,level(j),0,2.38,.432,.134);
  b.finish(base,false);
  return base;
}
function boards(i){
  const g=new T.BufferGeometry(),p=[],uv=[],ids=[];
  for(let j=0;j<columns;j++){
    const side=j<3?1:-1,start=p.length/3;
    for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]]){
      p.push(side*(u-.5)*2.31,level(j%3)+.388*(v-.5),side*.069);
      uv.push((j+.005+u*.99)/columns,1-(i+.98-.96*v)/rows);
    }
    ids.push(start,start+1,start+2,start+2,start+1,start+3);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(ids);
  return g;
}
export function directions(parent,low){
  const stand=frame(low),signs=[],names=lettering(low);
  for(const [i,[x,z,yaw,front,back]] of wayposts.entries()){
    const pole=group(parent,x,gardenHeight(x,z),z);
    pole.rotation.y=yaw;pole.add(stand.clone());
    const face=add(pole,boards(i),names,false,false);
    face.name='Garden waypost '+(i+1);
    face.userData.stops=[...front,...back];
    signs.push(face);
  }
  return {
    update(eye){
      for(const face of signs){
        const p=face.parent.position;
        face.parent.visible=p.distanceToSquared(eye)<(low?1296:3136);
      }
    },
    hit(ray){
      const touch=ray.intersectObjects(signs.filter(o=>o.parent.visible),false)[0];
      if(!touch||touch.distance>14)return null;
      touch.stop=touch.object.userData.stops[Math.floor(touch.faceIndex/2)];
      return touch;
    }
  };
}
