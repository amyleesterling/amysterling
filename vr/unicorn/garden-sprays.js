// Small botanical details survive the trip to the back of the garden.
// Stem lines, curved stalks and the tilt of each flower match the close
// geometry. The distant leaves and petals share one mipmapped atlas.
import * as T from 'three';
import {V,Garden,TAU,texture} from '../cretaceous/field.js';
import {gardenRandom} from './estate-plan.js?v=peacock15';

const {cos,sin,PI}=Math;
let painted;
export function sprayTexture(){
  if(painted)return painted;
  painted=texture(512,512,c=>{
    const ellipse=(x,y,a,b,color,spin=0)=>{
      c.beginPath();c.ellipse(x,y,a,b,spin,0,TAU);c.fillStyle=color;c.fill();
    };
    const gradient=(x,y,w,h,colors)=>{
      const g=c.createLinearGradient(x,y,w,h);
      colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g;
    };
    // Two sweeping sprays of alternating leaves with a pale central vein.
    c.save();c.translate(128,252);
    c.fillStyle=gradient(0,0,0,-242,['#134633','#437937','#6d9d3e','#709f48']);
    c.fillRect(-4,-250,8,250);
    for(let j=0;j<10;j++){
      const sign=j%2?1:-1,len=122-5.4*j,width=24-1.34*j;
      c.save();c.translate(0,-17-16.3*j);c.scale(sign,1);c.rotate(-.32-.055*j+.111*sin(j*4.2));
      c.beginPath();c.moveTo(-4,0);
      c.bezierCurveTo(.44*len,-width*1.79,.65*len,-width*.92,len,-width*.28);
      c.bezierCurveTo(.76*len,width*.18,.61*len,width*1.09,.32*len,width*.43);c.closePath();
      c.fillStyle=gradient(0,0,len,-width,['#12382c','#1e5b35','#3d8137','#8aae43']);c.fill();
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.49*len,-width*.62,len,-width*.28);
      c.strokeStyle='#a1bf65b0';c.lineWidth=1.7;c.stroke();c.restore();
    }
    c.restore();
    // Anemones and marigolds, concentric whorls around pollen.
    c.save();c.translate(384,128);
    for(let j=0;j<14;j++){
      c.rotate(2.4);
      const r=119+.7*sin(j*4.1)-.16*j*j;
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(-46,-.43*r,-51,-.99*r,0,-.97*r);
      c.bezierCurveTo(38,-1.04*r,48,-.57*r,0,0);
      c.fillStyle=gradient(0,0,0,-r,['#925542','#d58875','#ffdee3','#ffffff']);c.fill();
      for(let k=-2;k<=2;k++){
        c.beginPath();c.moveTo(0,-15);c.quadraticCurveTo(12*k,-.61*r,10*k,-.83*r);
        c.strokeStyle='#af546037';c.lineWidth=2;c.stroke();
      }
    }
    ellipse(0,0,24,24,'#ab461e');
    for(let j=0;j<49;j++){
      const r=3.39*Math.sqrt(j);
      ellipse(cos(j*2.4)*r,sin(j*2.4)*r,4,4,j%4?'#ffda59':'#fff8b4');
    }
    c.restore();
    // Drooping bells, with rolled rims and buds up the raceme.
    c.save();c.translate(128,256);
    c.fillStyle='#7b9550';c.fillRect(-3,22,6,228);
    for(let j=0;j<9;j++){
      const sign=j%2?-1:1;
      c.save();c.translate(0,24+j*20);c.scale(sign,1);c.rotate(.1-.28*cos(j*2.4));
      c.scale(.46+j*.071,.52+j*.056);
      c.beginPath();c.moveTo(-3,2);c.quadraticCurveTo(41,-51,57,-4);
      c.strokeStyle='#87b358';c.lineWidth=7;c.stroke();
      c.translate(57,-3);
      c.beginPath();c.moveTo(0,-8);
      c.bezierCurveTo(-38,-5,-17,30,-42,44);
      c.quadraticCurveTo(-24,61,-16,48);c.quadraticCurveTo(1,67,11,46);
      c.quadraticCurveTo(31,60,42,45);
      c.bezierCurveTo(22,27,35,0,0,-8);
      c.fillStyle=gradient(-32,8,34,38,['#753394','#eaa4ff','#fff8ff','#bcafff']);c.fill();
      ellipse(3,45,28,9,'#6b5094');ellipse(5,52,5,10,'#ffefc2');c.restore();
    }
    c.restore();
    // Rose petals curl over one another in a spiral of progressively
    // smaller cups. A cool shadow behind the turned edges gives them depth.
    c.save();c.translate(384,384);
    for(let j=0;j<25;j++){
      c.rotate(2.4);
      const r=115-j*4.15;
      c.beginPath();c.moveTo(-.73*r,.17*r);
      c.bezierCurveTo(-1.18*r,-.98*r,-.39*r,-1.18*r,.16*r,-.92*r);
      c.bezierCurveTo(.81*r,-.95*r,1.08*r,-.29*r,.72*r,.31*r);
      c.bezierCurveTo(.34*r,-.17*r,-.21*r,-.31*r,-.73*r,.17*r);
      c.fillStyle=gradient(0,-r,0,.19*r,['#fff5de','#ffceb4','#c58293','#773957']);c.fill();
      c.lineWidth=2;c.strokeStyle='#ffe3d875';c.stroke();
    }
    c.restore();
  });
  painted.anisotropy=4;
  return painted;
}

export function sprayBed(type,colors){
  const g=new Garden(),r=gardenRandom(type*331+99),coords=[];
  function grid(tile,m,n,point){
    g.grid(m,n,(u,v)=>{
      coords.push(((tile&1)+.015+u*.97)*.5,1-((tile>>1)+.985-v*.97)*.5);
      return point(u,v);
    });
  }
  const bells=type===1||type===4;
  for(let i=0;i<(type===0?3:5);i++){
    const a=i*2.4,h=(.47+.34*r())*(type===1?1.21:1);
    const d=i?.124+r()*.195:0,base=V(d*sin(a)*.74,-.045,d*cos(a)*.74);
    const top=V((d+.074)*sin(a),h,(d+.074)*cos(a)),tint=new T.Color(colors[i%3]);
    const radius=bells?.154:.112+r()*.054;
    const tilt=bells?0:.24+r()*.88;
    // Faces meet along the real stalk, so the spray has a profile from
    // every direction and remains stationary when you turn your head.
    for(const angle of [a,a+PI*.5]){
      const axis=V(cos(angle),0,-sin(angle)),normal=V(sin(angle),0,cos(angle));
      grid(0,2,2,(u,v)=>{
        const e=2*u-1,l=(.114+h*.205)*e;
        const p=base.clone().lerp(top,v).addScaledVector(axis,l).addScaledVector(normal,.078*e*e*sin(v*PI));
        p.y+=.063*e*e;
        return [p,new T.Color(.412+.77*v,.478+.73*v,.497+.58*v)];
      });
      if(bells)grid(2,2,2,(u,v)=>{
        const e=2*u-1;
        const p=top.clone().addScaledVector(axis,e*radius).addScaledVector(normal,.049*e*e);
        p.y+=.045-.38*(type===1?v:1-v);
        return [p,tint];
      });
    }
    if(!bells){
      const up=V(sin(a)*sin(tilt),cos(tilt),cos(a)*sin(tilt));
      const side=V(cos(a),0,-sin(a)),fore=side.clone().cross(up);
      grid(type===0?3:1,3,3,(u,v)=>{
        const x=2*u-1,y=2*v-1,d=x*x+y*y;
        const p=top.clone().addScaledVector(side,radius*x).addScaledVector(fore,radius*y)
          .addScaledVector(up,radius*(type===0?.68-.51*d:.13+.23*d));
        return [p,tint];
      });
    }
  }
  const mesh=g.build(new T.Group());
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  return mesh;
}
