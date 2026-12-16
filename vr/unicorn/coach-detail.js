// Metal chasing for the cabin, windows and carriage wheels. All dimensions
// are metres. A flourish can be drawn in any plane, including a curved panel.
import * as T from 'three';
import {V,TAU,texture} from '../cretaceous/field.js';
import {gold,champagne,pearl} from './ornaments.js?v=opal5';

const {PI,sin,cos,pow,abs}=Math;
export const sapphire=0x04566c,petal=0xe84f7c,honey=0xeeae4c,cream=0xffeacd;
export const sides=[-1,1];

export function scroll(b,point,tube=.009,colour=gold,loops=.89){
  const at=t=>{
    const a=t*TAU*loops,r=(1-.93*t);
    return point(r*cos(a),r*sin(a),t);
  };
  b.strand('gilt',colour,tube,at,b.low?12:21,b.low?4:6);
  b.bead('gilt',champagne,...at(1).toArray(),tube*1.6,undefined,undefined,null,7);
}

// A relief leaf grows along its centre rib. Cup the leaf crosswise and
// indent the edge. Shadows here come from the relief, even close to the door.
export function acanthus(b,point,size=1,colour=gold){
  b.cloth('gilt',colour,(u,t)=>{
    const x=2*u-1;
    const w=sin(PI*pow(t,1.25))**.665;
    return point(x*size*w*(.863+.137*cos(t*PI*8)),t,(1-.88*abs(x))*w);
  },b.low?2:4,b.low?6:9);
}

export function glassLamp(b,x,y,z,h=.33){
  const foot=(r,k)=>[h*r,h*k];
  b.turn('gilt',gold,x,y,z,[
    foot(0,.91),foot(.082,.89),foot(.12,.77),foot(.194,.74),foot(.16,.665),
    foot(.344,.53),foot(.395,.451),foot(.399,.393),foot(.219,.415),foot(0,.51)
  ],b.low?12:24);
  b.turn('gilt',gold,x,y,z,[foot(.003,-.72),foot(.121,-.565),foot(.238,-.541),foot(.268,-.438),foot(.001,-.44)],16);
  b.bead('light',0xffdfa0,x,y,z,h*.161,h*.376,h*.161,null,10);
  for(let i=0;i<8;i++){
    const a=TAU*i/8;
    const line=(t,r)=>V(x+h*r*cos(a),y+h*t,z+h*r*sin(a));
    b.strand('gilt',i%2?gold:champagne,h*.024,
      [line(.722,.153),line(.455,.379),line(.179,.352),line(-.467,.219),line(-.546,.112)],9,5);
    const rad=t=>.345-.117*t+.039*sin(PI*t);
    const facet=(t,v)=>V(x+h*rad(t)*cos(a+v*PI*.25),y+h*(.405-t*.873),z+h*rad(t)*sin(a+v*PI*.25));
    // Eight diamond panes leave thin slits of warm candlelight between them.
    b.cloth('crystal',i%2?0x5bdbf0:0x90f3f3,(u,t)=>facet(t,.5+(u-.5)*(.6+.31*sin(t*PI))),2,4);
    b.bead('gilt',gold,...line(.425,.397).toArray(),h*.054,undefined,undefined,null,6);
  }
  b.gem(0xffc8af,x,y-.831*h,z,.079*h,.188*h,.079*h);
  b.bead('enamel',pearl,x,y-.991*h,z,h*.045);
}

// Jacquard-like five petal flowers and swirls. The fabric is applied to
// curved UVs along each pleat and receives the same lighting as the shell.
export function embroidery(){
  const map=texture(512,512,c=>{
    c.fillStyle='#fff5e5';c.fillRect(0,0,512,512);
    for(let row=0;row<512;row+=4){
      c.fillStyle='rgba(115,36,56,.07)';c.fillRect(0,row,512,1);
    }
    c.strokeStyle='#d38a82';c.lineWidth=4.4;
    c.fillStyle='#f3c8af';c.lineCap='round';
    for(let i=-1;i<=2;i++)for(let j=-1;j<=2;j++){
      c.save();c.translate(256*i+128*(j&1),256*j);c.rotate(PI*(i+j));
      for(let l=0;l<5;l++){
        c.beginPath();c.moveTo(0,-9);
        c.bezierCurveTo(-58,-48,-22,-97,0,-69);
        c.bezierCurveTo(22,-97,58,-48,0,-9);c.fill();c.stroke();c.rotate(TAU/5);
      }
      for(let k=0;k<2;k++){
        c.beginPath();c.moveTo(-7,172);c.bezierCurveTo(-21,92,141,109,103,4);
        c.bezierCurveTo(88,-25,69,13,88,18);c.stroke();
        c.beginPath();c.ellipse(35,96,10,21,.763,0,TAU);c.fill();c.stroke();c.rotate(PI);
      }
      c.beginPath();c.arc(0,0,14,0,TAU);c.fill();c.stroke();c.restore();
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(2,3);map.anisotropy=8;
  return map;
}
