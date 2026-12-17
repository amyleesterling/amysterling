import * as T from 'three';
import {texture} from '../cretaceous/field.js';
import {dice} from './gardens.js?v=rose62';

const {sin,cos,PI}=Math;

export function marble(low){
  const r=dice(60272);
  const edge=low?1024:2048;
  const map=texture(edge,edge,(c,n)=>{
    c.scale(n/2048,n/2048);
    c.fillStyle='#ac908e';c.fillRect(0,0,2048,2048);
    // Four by four one-metre stones. Stop each hairline vein inside its
    // own chamfer, including at the four texture boundaries.
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      c.save();c.translate(i*512,j*512);
      const tint=['#fff3ea','#fae5d9','#fdf3df','#f9e8ea','#f2e4e0','#fff4ea'][Math.floor(r(0,6))];
      c.fillStyle='#f9d3bc';c.fillRect(1,1,510,510);
      c.fillStyle='#fff9f7';c.fillRect(2,2,507,507);
      c.fillStyle=tint;c.fillRect(5,5,502,502);
      c.translate(256,256);
      c.beginPath();c.rect(-251,-251,502,502);c.clip();
      c.rotate(PI*r(.1,1.9));
      for(let k=0;k<16;k++){
        const x=r(-280,280),y=r(-280,280),a=r(18,147);
        const bloom=c.createRadialGradient(x,y,0,x,y,a);
        bloom.addColorStop(0,k%3?'#fffdfa90':'#d09aa65e');bloom.addColorStop(1,'#ffffff00');
        c.fillStyle=bloom;c.fillRect(x-a,y-a,2*a,2*a);
      }
      for(let k=0;k<7;k++){
        const y=r(-343,343),angle=r(-.14,.16),phase=r(0,50);
        const vein=x=>y+angle*x+34*sin(.013*x+phase)+8*cos(.051*x+phase)+3*sin(.146*x)+.98*cos(x*.392);
        for(const [size,tone] of [[30,'#d7afa313'],[12,'#af7a8a11'],[3,'#a96e7e25'],[1.3,'#8d667d37'],[.74,'#fdfcfbba']]){
          c.beginPath();c.lineWidth=size;c.strokeStyle=tone;
          for(let x=-377;x<=377;x+=3)c.lineTo(x,vein(x)+.43*size+r(-1.6,1.6));
          c.stroke();
        }
        for(let p=0;p<4;p++){
          const x=r(-290,220),bend=r(.3,1.1);
          c.beginPath();c.lineWidth=r(.8,2.36);c.strokeStyle=p%2?'#a957632b':'#ffffffce';
          for(let l=0;l<147;l+=3)c.lineTo(x+l,vein(x+l)+l*bend+4*sin(l*.1)+r(-1,1));
          c.stroke();
        }
      }
      c.restore();
    }
    for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
      c.save();c.translate(i*512,j*512);c.rotate(PI/4);
      for(const [r,color] of [[19,'#a96935'],[17,'#fff4c7'],[14,'#bd8b45'],[12,'#358798'],[8,'#8bcac3']]){
        c.fillStyle=color;c.fillRect(-r,-r,r*2,r*2);
      }
      c.restore();
    }
  });
  map.anisotropy=8;map.wrapS=map.wrapT=T.RepeatWrapping;return map;
}

// Bind a woven strip down onto its stone bed. The oval piping forms part
// of the same mesh as the velour, also along both door thresholds.
export function runner(parent,map){
  map.wrapT=T.RepeatWrapping;map.repeat.set(1,11);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=12;
  const mat=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.005,roughness:.81});
  mat.userData.pavement=true;mat.userData.runner=true;
  const shape=[[-1.672,.001],[-1.671,.014],[-1.667,.024],[-1.658,.032],
    [-1.648,.035],[-1.637,.034],[-1.632,.032],[-1.626,.034],[-1.617,.036]];
  const pts=shape.concat(shape.map(([x,y])=>[-x,y]).reverse());
  const ends=[[-12.22,.012],[-12.218,.35],[-12.214,.67],[-12.202,.933],[-12.19,1]];
  const rows=ends.concat(ends.map(([x,y])=>[-x,y]).reverse());
  const g=new T.PlaneGeometry(1,1,pts.length-1,rows.length-1);
  const {attributes:{position,uv}}=g;
  for(const [j,[z,h]] of rows.entries())for(const [i,[x,y]] of pts.entries()){
    const k=j*pts.length+i;
    position.setXYZ(k,x,h*y,z);uv.setXY(k,.5+x/3.344,.5-z/24.44);
  }
  g.computeVertexNormals();
  const strip=new T.Mesh(g,mat);
  strip.position.z=-24;strip.name='The two unicorns • woven runner';
  strip.receiveShadow=true;parent.add(strip);
}
