// Paint directly on the folding surface in its original loom coordinates.
// The mountain inks are translucent. The miniature illustrations are opaque
// and each gets its own pin-sized metallic highlights.
import {PI,TAU,sin,cos,seed} from './court-plan.js?v=petals36';

const mulberry='#6b163a',ink='#1a1435',gold='#ffbe40',gilt='#ffea8c',snow='#fff8d8';
const silks=[
  ['#cc3357','#ff9261','#ffdea2','#7d205173','#78134e5e'],
  ['#22204f','#3e529b','#68bece','#5b287653','#251c6566'],
  ['#084953','#21a99d','#b1e390','#31728e6f','#0f496d64']
];
function tools(c){
  function oval(x,y,w,h,a,col){
    c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=col;c.fill();
  }
  function path(col,w,x,y,...curve){
    c.beginPath();c.moveTo(x,y);
    for(let i=0;i<curve.length;i+=6)c.bezierCurveTo(...curve.slice(i,i+6));
    if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    else{c.closePath();c.fillStyle=col;c.fill()}
  }
  function shade(x,y,w,h,...cols){
    const t=c.createLinearGradient(x,y,w,h);
    cols.forEach((col,i)=>t.addColorStop(i/(cols.length-1),col));
    return t;
  }
  return {oval,path,shade};
}
function hills(c,hue,pen){
  const {oval,path,shade}=pen;
  const r=seed(7987),[sky,mist,river,far,near]=silks[hue];
  c.fillStyle=shade(0,0,0,384,sky,mist,river);c.fillRect(0,0,1024,384);
  c.lineCap='round';
  const x=hue===1?508:hue===2?836:191;
  const disk=c.createRadialGradient(x,121,13,x,121,109);
  disk.addColorStop(0,'#fff795cc');disk.addColorStop(1,'#fffde800');
  oval(x,121,108,108,0,disk);oval(x,121,37,51,0,hue?snow:gilt);
  for(let j=0;j<96;j++)oval(r(0,1024),r(28,245),r(.63,1.67),r(.74,2.41),0,'#fff7cab3');
  for(let j=0;j<2;j++){
    c.beginPath();c.moveTo(0,384);
    for(let i=0;i<=320;i++){
      const a=i*3.2,h=63*sin(.016*a-j*3.81)+25*cos(.041*a+j*5.8)+16*sin(.087*a+j*3);
      c.lineTo(a,186+j*74-h+r(-4,4));
    }
    c.lineTo(1024,384);c.closePath();c.fillStyle=j?near:far;c.fill();
    for(let k=0;k<11;k++)oval(r(0,1024),r(168,271)+j*72,r(37,141),r(.57,3.61),0,'#fff3b427');
  }
  for(let k=0;k<13;k++){
    c.save();c.translate(r(6,998),r(185,315));
    c.scale(r(.35,1.091),r(.51,1.213));
    path('#ffeba598',2,0,0,27,0,56,17,53,-7,50,-22,33,-9,26,-7,31,-49,74,-41,71,-20,77,-22,91,-26,97,-3,122,-3,141,-3,149,-3);
    c.restore();
  }
  for(const y of [0,359]){
    c.fillStyle=mulberry;c.fillRect(0,y,1024,25);
    c.fillStyle=gold;c.fillRect(0,y+1,1024,3);c.fillRect(0,y+22,1024,3);
    for(let j=0;j<64;j++){
      const x=j*16+8;
      oval(x,y+13,8,3,(j%2?1:-1)*.47,gold);
      oval(x,y+13,2,2,0,snow);
    }
  }
  for(let j=0;j<384;j+=2){c.fillStyle='#fee8b306';c.fillRect(0,j,1024,1)}
}
function peony(c,{oval,path,shade}){
  for(let i=0;i<6;i++){
    c.save();c.rotate(.91*i+.311);
    path(i%2?'#163246':'#144739',0,0,-13,58,-36,81,-7,128,-33,78,52,93,58,0,14);
    path('#aac762',1.87,21,4,57,-3,81,19,118,-26);
    c.restore();
  }
  for(let i=0;i<3;i++){
    const k=11-i*2,r=96-i*26;
    const pink=shade(0,5,0,-r,mulberry,i===2?'#b7164c':'#da114e','#ff6e91','#ffebdd');
    for(let j=0;j<k;j++){
      c.save();c.rotate(j*TAU/k+.36*i+.64);
      const a=r*(.957+.093*cos(j*3.217));
      path(pink,0,0,0,-.313*r,-16,-.726*a,-a,-.129*r,-a,-.038*r,-a,.043*r,-.893*a,.136*r,-a,
        .671*r,-1.146*a,.53*r,-25,0,0);
      for(let h=-1;h<=1;h++)path('#fff7dc50',1.36,h,-12,.24*r*h,-.214*a,.079*r*h,-.656*a,.231*r*h,-.821*a);
      c.restore();
    }
  }
  oval(0,0,17,14,0,mulberry);
  for(let j=0;j<27;j++){
    const a=j*2.399,r=6+j*.838,x=r*cos(a),y=r*sin(a);
    path(gold,1.453,0,0,0,y,x*.61,y,x,y);oval(x,y,3.6,2.123,a,gilt);
  }
}
function crane(c,{oval,path,shade}){
  for(const i of [-1,1])path(ink,4,-3,18,-48,16,-108,57+i*9,-128,63+i*13);
  function wing(d){
    c.save();c.translate(3,11);c.scale(d,d<0?1.079:.89);
    c.rotate(d===1?.47:-.197);
    const silk=shade(0,-11,0,-96,'#f0755c','#ffcf8e',snow);
    for(let j=0;j<8;j++){
      const f=j/7;
      c.save();c.rotate(.293+f*.983);
      const x=24+24*f,y=-121+f*41;
      path(ink,0,0,-12,31,-73,x+11,y+21,x,y,x-16,y+37,-9,-78,0,-12);
      path(silk,0,0,0,-21,-29,x-19,y+49,x-4,y+17,x+21,-47,14,-14,0,0);
      path('#c46737',1.77,0,-18,13,-39,x-7,y+32,x-4,y+26);
      c.restore();
    }
    oval(19,-24,47,29,-.436,snow);
    for(let j=0;j<7;j++)oval(13+j*6,-14-j*3,19,8,-1.021,j<4?'#fee3b5':'#f8ce84');
    c.restore();
  }
  wing(1);
  oval(0,13,64,24,-.13,snow);
  wing(-1);
  path(snow,23,13,13,51,17,53,-42,77,-43);
  path(ink,16,32,8,61,12,53,-45,78,-43);
  oval(83,-43,21,17,-.137,ink);oval(84,-54,14,6,0,'#d72034');
  path(gold,0,94,-47,99,-46,116,-46,144,-31,123,-33,102,-31,94,-37);
  oval(92,-44,4.314,4.59,0,gilt);oval(93,-44,2.177,2.69,0,ink);
  path(snow,4,33,6,71,6,54,-49,86,-52);
}
function koi(c,{oval,path,shade}){
  const vermilion='#c92a17';
  for(let j=0;j<2;j++){
    c.save();c.translate(-53,15);c.scale(1,j?-1:1);c.rotate(.671);
    path(shade(-13,0,-90,0,vermilion,gold,snow),0,0,0,-51,16,-79,0,-121,16,-66,-62,-21,-20,0,0);
    for(let k=0;k<3;k++)path('#cb452b',1.746,1,0,-43,-14,-61,k*8-20,-106,7+k*2);
    c.restore();
  }
  for(const j of [-1,1])oval(24,j*42,48,17,-j*.811,shade(0,0,0,j*78,vermilion,gold,snow));
  const body=shade(7,-43,17,48,vermilion,'#ff7014',gold,snow);
  path(body,0,-87,18,-11,-78,101,-47,118,0,78,92,-11,9,-87,18);
  for(let j=-3;j<=3;j++){
    for(let i=0;i<6;i++){
      const x=-53+i*17+Math.abs(j)*9,y=j*(i+7.91)+3.73;
      if(x>33||Math.abs(y)>22+.197*(x+29))continue;
      path(j<0?gilt:'#e48325',2.293,x,y-7,x-11,y-7,x-9,y+7,x,y+7);
    }
  }
  path(ink,2.997,59,-27,39,-8,42,27,61,28);
  oval(83,-7,14,16,0,gilt);oval(87,-6,10,12,0,ink);oval(88,-12,4,4,0,snow);
  path(vermilion,3.971,109,9,123,2,134,4,141,19);
  for(let j=0;j<3;j++){
    const x=120+j*11,y=-23-j*13;
    oval(x,y,7+j,7+j,0,snow);oval(x,y,5+j,5+j,0,'#82cece');
  }
}
const art=[peony,crane,koi];
export function decorate(canvas,silk,prints){
  const c=canvas.getContext('2d'),pen=tools(c);
  c.save();hills(c,silk,pen);
  for(const {x,y,type,angle,size} of prints){
    c.save();c.translate(x,y);
    c.scale(.561*size/(1-.475*y/384),size);c.rotate(angle);
    art[type](c,pen);
    c.restore();
  }
  c.restore();
}
