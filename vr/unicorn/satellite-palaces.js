// Five cloud courts along the carriage route. Each island has one opaque
// batch (including the fluttering pennants) and a moving waterfall.
import * as T from 'three';
import {V,TAU,group,texture,add} from '../cretaceous/field.js';

const {sin,cos,PI,abs,min,max}=Math;
const sides=[-1,1];
const ivory=0xfff3dc,cream=0xf4d8c5,butter=0xffc56e,peach=0xf2b691,gold=0xffb042,
  porcelain=0xffffff;
const plain=0,stonework=1,lancet=2,pair=3,blush=4,clock=5,rosette=6,doors=7,
  scale=8,flute=9,cliff=10,grass=11,silk=12,foliage=13,flowers=14,bronze=15;
const courts=[
  // Fronts face the approaching carriage. Leave room on the right for
  // the wider portrait tracking shot outside the coach.
  {name:'Rosewater',x:-26,y:37,z:-87,angle:1.05,size:.94,roof:0xb12d65,trim:0xe94c78,glass:pair},
  {name:'Moonrise',x:36,y:40,z:-125,angle:-.96,size:1.16,roof:0x047f9b,trim:0x11b7b2,glass:blush},
  {name:'Wisteria',x:-29,y:35,z:-165,angle:.93,size:.96,roof:0x6653b6,trim:0xc24486,glass:lancet},
  {name:'Sunspire',x:50.2,y:29.6,z:-225.35,angle:-1.24,size:1.105,roof:0x096899,trim:0xd52f64,glass:pair},
  {name:'Kingfisher',x:-49.5,y:29.7,z:-225.7,angle:1.215,size:1.176,roof:0x117c7b,trim:0x8d47cd,glass:lancet}
];
function dice(state){
  return (a=0,b=1)=>a+(b-a)*(state=state*16807%2147483647)/2147483647;
}

// A shared set of miniature glass, dressed limestone, silk and slate.
// Leave a gutter on every tile for the distant mip levels.
function atlas(low,stone){
  const w=low?768:1408;
  return texture(w,w,c=>{
    c.scale(w/1024,w/1024);
    const random=dice(1381),cream='#fff2db',brass='#b36c28',rim='#efaf45',lit='#fff4c0';
    function tile(id,draw){
      c.save();c.translate(id%4*256,Math.floor(id/4)*256);
      c.beginPath();c.rect(0,0,256,256);c.clip();draw();c.restore();
    }
    function fill(color){
      c.fillStyle=color;c.fillRect(0,0,256,256);
    }
    function shade(...colors){
      const g=c.createLinearGradient(0,0,0,256);
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
    }
    function line(color,w){
      c.strokeStyle=color;c.lineWidth=w;c.stroke();
    }
    function dot(x,y,r,color){
      c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();
    }
    function ring(x,y,r,color,w){
      c.beginPath();c.arc(x,y,r,0,TAU);line(color,w);
    }
    function bars(pairs,color,w){
      c.beginPath();for(const [a,b,x,y] of pairs){c.moveTo(a,b);c.lineTo(x,y)}line(color,w);
    }
    function courses(){
      fill(shade('#cd9284',cream,'#fffcf1','#f9dac4'));
      for(let j=0;j<9;j++)for(let i=-1;i<4;i++){
        c.fillStyle=j%3?'#fff5db4f':'#eba08712';
        c.fillRect(i*73+36*(j%2),j*31,71,30);
      }
      c.fillStyle='#ba634216';c.fillRect(0,0,15,256);c.fillRect(241,0,15,256);
    }
    function arch(x,y,width,height,mode){
      c.save();c.translate(x,y);c.scale(width/152,height/202);
      c.beginPath();c.moveTo(-76,202);c.lineTo(-76,86);
      c.bezierCurveTo(-76,45,-51,27,0,0);
      c.bezierCurveTo(51,27,76,45,76,86);c.lineTo(76,202);c.closePath();
      line('#b56651',43);line('#fff7d5',33);line(brass,21);line(rim,15);line('#673943',7);
      c.fillStyle=mode===blush?shade('#311948','#67216c','#a54586','#ffe695'):
        mode===doors?shade('#58173b','#a42358','#761538'):shade('#161048','#163d84','#0fa4b7','#bff3d6');
      c.fill();c.clip();
      for(let i=-6;i<=6;i++){
        bars([[-80,i*32,80,i*32+118],[-80,i*32+118,80,i*32]],'#fffddd60',1.7);
      }
      bars([[0,42,0,216],[-77,106,77,106],[-77,179,77,179]],'#273257',7);
      bars([[0,42,0,216],[-77,106,77,106],[-77,179,77,179]],rim,3.6);
      for(const x of [-37,37]){
        c.beginPath();c.moveTo(x-35,145);c.quadraticCurveTo(x-35,88,x,76);c.quadraticCurveTo(x+35,88,x+35,145);
        line(lit,4);
        c.beginPath();c.moveTo(x,109);c.lineTo(x+13,142);c.lineTo(x,174);c.lineTo(x-13,142);c.closePath();
        c.fillStyle=mode===blush?'#ef9868':'#36c8c1';c.fill();line(lit,3);
      }
      dot(0,48,25,'#18366e');ring(0,48,26,rim,5);
      for(let i=0;i<6;i++)dot(12*sin(i*PI/3),48+12*cos(i*PI/3),6,i%2?lit:'#fb6881');
      c.restore();
    }
    tile(plain,()=>fill('white'));tile(stonework,courses);
    for(const id of [lancet,pair,blush,doors])tile(id,()=>{
      courses();
      if(id===pair)for(const x of [75,181])arch(x,31,75,189,id);
      else arch(128,27,id===doors?176:147,201,id);
      c.fillStyle=brass;c.fillRect(12,235,232,9);c.fillStyle=lit;c.fillRect(12,238,232,3);
    });
    for(const id of [rosette,clock])tile(id,()=>{
      courses();c.translate(128,128);
      dot(0,0,110,'#693551');ring(0,0,101,rim,12);ring(0,0,105,lit,2);
      dot(0,0,93,'#103567');ring(0,0,81,'#3fbec5',12);
      for(let j=0;j<12;j++){
        if(id===clock){
          bars([[0,68,0,89]],j%3?rim:lit,j%3?3:7);
          dot(0,57,2,lit);
        }else{
          c.beginPath();c.ellipse(0,49,12,34,0,0,TAU);
          c.fillStyle=j%2?'#f5679a':'#59e4d4';c.fill();line(lit,3);
          dot(0,58,5,'#edce59');
        }
        c.rotate(PI/6);
      }
      if(id===clock)bars([[-29,-33,0,0],[0,0,49,-28]],lit,8);
      dot(0,0,15,rim);dot(0,0,9,'#ef5573');
    });
    tile(scale,()=>{
      fill('#888');
      for(let j=8;j>=-1;j--)for(let i=-1;i<5;i++){
        const x=64*i+j%2*32,y=30*j;
        c.beginPath();c.arc(x,y,32,0,PI);c.lineTo(x-32,y-32);c.lineTo(x+32,y-32);c.closePath();
        const n=random(201,250);c.fillStyle='rgb('+n+','+n+','+n+')';c.fill();line('#505367',4);
        c.beginPath();c.arc(x,y,27,.4,2.4);line('#ffffffaa',2.7);
      }
    });
    tile(flute,()=>{
      const g=c.createLinearGradient(0,0,256,0);
      for(const [a,b] of [[0,'#626987'],[.3,'#fdfdff'],[.66,'#e0e3fc'],[1,'#8583aa']])g.addColorStop(a,b);
      fill(g);bars([[0,195,256,195],[0,204,256,204]],'#ffffff66',3);
    });
    tile(cliff,()=>{
      fill('#c3b4d8');
      if(stone?.image){
        c.drawImage(stone.image,0,0,256,256);
        c.globalCompositeOperation='color';fill('#b9a6c7');
      }
    });
    tile(silk,()=>{
      fill('#cb3573');bars([[0,16,256,16],[0,240,256,240]],'#fff2ba',14);
      c.translate(102,128);c.beginPath();
      for(let i=0;i<16;i++){
        const a=PI*i/8,r=i%2?21:64;c.lineTo(r*sin(a),r*cos(a));
      }
      c.fillStyle='#fffceb';c.closePath();c.fill();
    });
    for(const id of [grass,foliage,flowers])tile(id,()=>{
      fill(id===grass?'#629344':'#758070');
      for(let i=0;i<840;i++){
        const x=random(0,256),y=random(0,256),r=random(3,13);
        if(id===grass)dot(x,y,r,random()>.35?'#89bc466e':'#476f4366');
        else dot(x,y,r,i%4?'#f6f7ed88':'#84849372');
        if(id===flowers&&i%2)dot(x+4,y-3,r*.6,i%5?'#fffaf2':'#ffcedd');
      }
    });
    tile(bronze,()=>fill(shade('#cc7f3e','#ffeacf','#ffffe0','#df9c66','#ffefd9')));
  });
}

const rgb=new T.Color(),temp=new T.Color();
function tone(hex,shade){
  return temp.set(hex).multiplyScalar(shade);
}

// Each patch maps to a complete atlas cell. Build straight into the final
// buffers so the hundreds of individual bays and fins don't need objects.
class Court {
  constructor(low){
    this.low=low;
    this.position=[];this.color=[];this.uv=[];this.flutter=[];this.index=[];
  }
  sheet(nx,ny,point,pigment,tile=plain,wind=false){
    const start=this.position.length/3,constant=typeof pigment!=='function';
    if(constant)rgb.set(pigment);
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,p=point(u,v);
      this.position.push(p.x,p.y,p.z);
      if(!constant)rgb.set(pigment(u,v,p));
      this.color.push(rgb.r,rgb.g,rgb.b);
      this.uv.push((tile%4+.031+.938*u)*.25,1-(Math.floor(tile/4)+.969-.938*v)*.25);
      this.flutter.push(wind?u:0);
      if(!i||!j)continue;
      const a=start+(nx+1)*(j-1)+i-1,b=a+nx+1;
      this.index.push(a,a+1,b,b,a+1,b+1);
    }
  }
  band(x,z,r,y,top,high,n,color,tile=plain){
    for(let j=0;j<n;j++)this.sheet(1,1,(u,v)=>{
      const a=TAU*(j+u-.5)/n,rad=v?top:r;
      return V(x+rad*sin(a),v?high:y,z+rad*cos(a));
    },color,tile);
  }
  block(x,y,z,w,h,d,color,tile=plain,bays=1){
    for(const k of sides){
      for(let j=0;j<bays;j++)this.sheet(1,1,(u,v)=>V(x+k*w*((j+u)/bays-.5),y+v*h,z+k*d*.5),color,tile);
      this.sheet(1,1,(u,v)=>V(x+k*w*.5,y+v*h,z-k*(u-.5)*d),color,tile);
      this.sheet(1,1,(u,v)=>V(x+(u-.5)*w,y+(k+1)*h*.5,z-k*(v-.5)*d),color);
    }
  }
  finish(parent,mat){
    const g=new T.BufferGeometry();
    for(const [key,n] of [['position',3],['color',3],['uv',2],['flutter',1]]){
      g.setAttribute(key,new T.Float32BufferAttribute(this[key],n));
    }
    g.setIndex(this.index);g.computeVertexNormals();
    const mesh=add(parent,g,mat,false,false);mesh.name='Sky court';mesh.renderOrder=-8;
    return mesh;
  }
}

function towers(b,court,jewels){
  function tower(x,z,y,r,h,shape=0,flag=false){
    const small=r<1.35,n=small?7:b.low?9:12;
    const rows=small?1:h/r>5?3:2;
    const base=h*(shape===1?.72:shape===2?.58:.63);
    const roof=h-base;
    const band=(a,p,d,q,color,tile)=>b.band(x,z,a*r,y+p*base,d*r,y+q*base,n,color,tile);
    band(1.12,0,1.1,.062,cream,stonework);
    band(1.12,.062,rows===1?.921:1,.09,gold,bronze);
    for(let j=0;j<rows;j++){
      const bottom=.09+j*.86/rows,top=.09+(j+1)*.86/rows;
      const w=j===rows-1?.921:1;
      band(w,bottom,w,top-.064,porcelain,j%2?court.glass:lancet);
      band(w,top-.064,1.089,top-.032,peach);
      band(1.089,top-.032,j>=rows-2?.921:1,top,gold,bronze);
    }
    // Projecting brackets and slim pilasters catch the afternoon sun.
    if(!small)for(let i=0;i<n;i++){
      const a=(i+.5)*TAU/n,X=x+r*sin(a),Z=z+r*cos(a);
      b.band(X,Z,r*.07,y+.071*base,r*.093,y+.72*base,4,ivory);
      b.band(X,Z,r*.093,y+.72*base,.012,y+.82*base,4,gold);
    }
    band(.921,.95,1.21,1,ivory);
    band(1.21,1,1.23,1.018,gold,bronze);
    const rim=shape===1?
      [[1.23,0],[1.23,.14],[1.11,.35],[.92,.5],[.58,.65],[.27,.77],[.038,1]]:
      shape===2?[[1.23,0],[1.02,.11],[.77,.24],[.63,.37],[.64,.43],[.76,.49],[.44,.66],[.15,.86],[.04,1]]:
      [[1.23,0],[1.19,.06],[.97,.12],[.71,.24],[.47,.39],[.24,.61],[.038,1]];
    const m=rim.length-1;
    const pt=(a,j,w=0)=>{
      const [rad,t]=rim[Math.round(j*m)];
      const R=rad*r+w;
      return V(x+R*sin(a),y+base*1.018+t*roof,z+R*cos(a));
    };
    for(let i=0;i<n;i++){
      const a=i*TAU/n;
      b.sheet(b.low||small?1:2,m,(u,v)=>pt(a+u*TAU/n,v),
        (u,v)=>tone(court.roof,.76+.43*v+.14*sin(a*3)),shape===1?flute:scale);
      b.sheet(1,m,(u,v)=>pt(a+(u-.5)*.047,v,r*.009),butter,bronze);
    }
    const high=y+h+base*.018;
    if(!small){
      b.band(x,z,r*.925,y+base-.52,r*1.105,y+base-.29,n,cream);
      b.band(x,z,r*1.105,y+base-.29,r*1.15,y+base-.11,n,ivory);
      jewels.push([x,high+.16,z,.78,1]);
      // Gilded ogees at the eaves and jewels above each arch.
      for(let i=0;i<n;i++){
        const angle=TAU*i/n;
        b.sheet(4,1,(u,v)=>{
          const a=angle+(u-.5)*TAU/n;
          return V(x+1.117*r*sin(a),y+base-.16-.24*sin(PI*u)+.082*v,z+1.117*r*cos(a));
        },gold,bronze);
        const dx=x+1.1*r*sin(angle),dz=z+1.1*r*cos(angle);
        b.band(dx,dz,.031,y+base-.52,.128,y+base-.33,4,court.trim);
        b.band(dx,dz,.128,y+base-.33,.017,y+base-.187,4,0xffe7b3);
      }
    }
    b.band(x,z,.055*r,high-.31,.14*r,high,6,gold,bronze);
    b.band(x,z,.14*r,high,.014,high+.38*r,6,butter);
    if(flag){
      b.band(x,z,.055,high,.034,high+1.97,5,gold,bronze);
      b.sheet(9,4,(u,v)=>V(x+u*(2.23+.47*abs(v-.5)),high+.83+v*1.08+u*.21-.43*u*v+.09*sin(u*4),z+.11*sin(6*u)),
        court.trim,silk,true);
    }
  }
  function gallery(x,z,y,w,h,d,bays,glass){
    b.block(x,y,z,w,h,d,porcelain,glass,bays);
    b.block(x,y+h,z,w+.28,.21,d+.25,gold,bronze);
    const roofH=d*.58;
    for(const k of sides){
      for(let i=0;i<bays;i++)b.sheet(1,3,(u,v)=>V(x+((u+i)/bays-.5)*w,
        y+h+.21+roofH*v,z+k*(d*.5+.25)*(1-v)**1.52),court.roof,scale);
      b.sheet(5,1,(u,v)=>V(x+k*w*.5,y+h+.21+roofH*u,z+(2*v-1)*(d*.5+.25)*(.003+(1-u)**1.52)),ivory,stonework);
      for(let i=1;i<bays;i++)b.block(x+w*(i/bays-.5),y,z+k*d/2,.15,h,.19,ivory);
    }
    b.block(x,y+h+.18+roofH,z,w+.35,.13,.15,gold,bronze);
  }
  function bridge(z,width,h,n,depth){
    const bay=width/n,R=.43*bay,H=.53*h;
    for(let j=0;j<=n;j++){
      const x=j*bay-width/2;
      b.block(x,0,z,bay*.14,h,depth+.18,ivory,stonework);
      b.block(x,H-.24,z,bay*.21,.21,depth+.25,gold,bronze);
      if(j===n)break;
      const arc=(u,v,w)=>V(x+bay*.5-R*cos(PI*u),H+.356*h*sin(PI*u)+v,z+w*depth);
      for(const k of sides){
        b.sheet(8,1,(u,v)=>{const p=arc(u,0,k*.5);if(v)p.y=h;return p},ivory,stonework);
        b.sheet(8,1,(u,v)=>arc(u,v*.129,k*.513),gold,bronze);
      }
      b.sheet(8,1,(u,v)=>arc(u,0,v-.5),peach);
    }
    b.block(0,h,z,width+.36,.227,depth+.39,gold,bronze);
  }
  function pavilion(z,w,h,d,tile){
    b.block(0,0,z,w,h,d,porcelain,doors);
    const size=w*.92;
    b.block(0,h,z,w+.22,.22,d+.18,gold,bronze);
    b.block(0,h+.22,z,size,size,d,porcelain,tile);
    b.block(0,h+.22+size,z,w+.15,.22,d+.25,gold,bronze);
    for(const k of sides){
      b.sheet(1,1,(u,v)=>V((u-.5)*(w+.63)*(1-v*.89),h+.44+size+v*2.75,z+k*(d*.5+.32)*(1-v*.89)),court.roof,scale);
      b.sheet(1,1,(u,v)=>V(k*(w+.63)*.5*(1-v*.89),h+.44+size+v*2.75,z+(u-.5)*(d+.64)*(1-v*.89)),court.roof,scale);
    }
    b.band(0,z,.25,h+.44+size+2.72,.012,h+.44+size+3.97,7,gold);
  }
  // Each plan has a different roofline, floor count and garden terrace.
  switch(court.name){
    case 'Rosewater':
      gallery(0,-1,0,12,6.4,4,6,lancet);pavilion(2.13,4.12,4.3,3,rosette);
      tower(-1.85,-2.33,3,2.24,16.5,0,true);
      tower(3.22,-2.75,2,1.76,12.3,2,true);
      for(const k of sides){
        tower(k*5.88,.48,0,1.77,12.6,k>0?0:2,true);
        tower(k*3.21,3.44,0,.98,8.21);
      }
      bridge(5.62,9.14,2.18,5,1.07);
      break;
    case 'Moonrise':
      bridge(0,14,5.44,5,2.53);
      gallery(0,-1.21,5.65,10.4,3.63,3.18,5,pair);
      tower(0,-1.29,6,3.27,12.82,1,true);
      for(const k of sides){
        tower(k*6.55,0,0,1.92,14.31,1,true);
        tower(k*4.71,3.33,0,1.17,8.44,1);
        tower(k*4.38,-3.9,0,1.08,15.67,0);
      }
      tower(0,2.52,0,1.76,8.05,1);
      break;
    case 'Wisteria':
      bridge(3.82,9.13,5.21,3,2.03);
      gallery(0,3.82,5.42,10.67,3.1,2.26,6,blush);
      pavilion(-1.04,5.53,6.4,4.37,rosette);
      for(const k of sides){
        tower(k*4.78,2.41,0,1.51,16.24,2,true);
        tower(k*3.89,-2.82,0,1.83,k===1?19.7:12.15,0,true);
        tower(k*7.94,-.65,0,1.18,7.96,0);
      }
      break;
    case 'Sunspire':
      gallery(0,-.25,0,14.5,5.2,5,7,pair);
      pavilion(0,5.23,5.48,6.24,clock);
      tower(.41,-3.32,6.44,2.55,15.51,2,true);
      for(const k of sides){
        tower(k*3.99,-2.7,0,1.52,14.31,0);
        tower(k*6.42,.29,0,1.91,15.5,0,true);
        tower(k*4.29,3.05,0,1.17,9.34,1);
      }
      bridge(5.36,8.65,2.83,3,.91);
      break;
    case 'Kingfisher':
      gallery(0,-.39,0,12.71,6.02,4.53,6,lancet);
      tower(-3.11,-1.66,2,2.57,17.47,1,true);
      tower(2.64,-2,3.1,1.88,13.3,2,true);
      tower(0,1.51,0,2.28,10.29,1);
      for(const k of sides){
        tower(k*6.12,.63,0,1.6,k===1?14.8:10.4,0,true);
        tower(k*3.06,3.42,0,1.13,8.18,2);
      }
      bridge(5.68,9.69,2.91,5,1.29);break;
  }
}

// A continuous rock core behind broken ledges. Turf rolls over the edge
// into flowering vines. Separate shapes keep the silhouettes irregular.
function gardens(b,court,seed,jets,jewels){
  const rnd=dice(seed),n=b.low?36:62;
  const ring=(u,t)=>{
    const a=TAU*u;
    const ripple=.055*sin(7*a+seed)+.023*cos(13*a)+.012*sin(19*a);
    const layer=[1,1.015,.98,.914,.956,.889,.77,.71,.526,.39,.275,.119,.002][Math.round(t*12)];
    const ridge=.073*sin(17*a+t*2+seed)-.068*cos(8*a+.4*seed)+.04*sin(28*a+t*4);
    const r=layer*(1+ripple+min(1,4*t)*ridge+.029*sin(t*18+a));
    return V(11.14*r*sin(a)+2.85*t*cos(seed+t),-.63-16.9*t+(.28+1.12*t)*sin(9*a+3*t)-.36*t*cos(6*a),
      9.29*r*cos(a)-t);
  };
  for(let j=0;j<4;j++)b.sheet(Math.round(n/4),12,(u,t)=>ring((u+j)*.25,t),(u,t)=>{
    const a=TAU*(u+j)*.25;
    const f=1+.29*cos(13*a)+.31*sin(23*t+sin(7*a))+.21*sin(28*a)-.23*abs(sin(19*a+2*t));
    return new T.Color(0xe1d5e6).lerp(new T.Color(0x9293ce),.93*t).multiplyScalar(f);
  },cliff);
  b.sheet(n,5,(u,v)=>{
    const p=ring(u,0),r=1-.999*v;
    return V(p.x*r,.028+(p.y-.21)*r**18,p.z*r);
  },(u,v)=>tone(0xffffff,.54+.46*min(v*5,1)),grass);
  for(let i=0;i<(b.low?25:41);i++){
    const u=rnd(),t=rnd(.06,.81),p=ring(u,t),height=rnd(3.16,8.13),r=rnd(.73,2.08);
    const profile=[.058,.78,1,.73,.56,.036];
    b.sheet(6,5,(u,v)=>{
      const a=TAU*u,radius=r*profile[Math.round(v*5)]*(.89+.12*sin(i+a*2));
      return V(.97*p.x+radius*cos(a)+.51*v,min(-.73,p.y+height*.36)-height*v,
        .96*p.z+radius*sin(a));
    },(u,v)=>tone(i%3?0xc5aac7:0xf1cdb3,1.07-.35*v+.31*sin(TAU*u)),cliff);
  }
  function clump(x,y,z,r,h,color,petals=false){
    const seed=rnd(0,6);
    b.sheet(b.low?5:7,b.low?3:5,(u,v)=>{
      const a=u*TAU,extent=(.031+sin(PI*v)**.59)*r*(1+.237*sin(a*3+v*4+seed)+.17*cos(a*5+seed));
      return V(x+extent*cos(a),y+(v-.5)*h+.15*r*cos(4*a+seed)+.11*r*sin(PI*v+seed),z+extent*sin(a));
    },(u,v)=>tone(color,.43+1.08*v+.23*sin(TAU*u+seed)),petals?flowers:foliage);
  }
  function cherry(x,z,h){
    const bark=0x754040;
    b.band(x,z,.084*h,0,.036*h,h*.73,5,bark);
    for(let i=0;i<4;i++){
      const a=2.4*i,x1=x+sin(a)*.216*h,z1=z+cos(a)*.216*h;
      b.sheet(4,1,(u,v)=>V(x+(x1-x)*v+.041*h*cos(u*TAU),h*(.29+v*.53),z+(z1-z)*v+.041*h*sin(u*TAU)),bark);
      clump(x1,h*(.68+.086*i),z1,.29*h,h*.42,i%2?0xff6993:0xffb3bf,true);
      if(!b.low)clump(x1+.39*cos(a),h*(.62+.092*i),z1+.38*sin(a),.149*h,.268*h,i%2?0xff83ab:0xf69990,true);
    }
    clump(x,h,z,h*.35,h*.41,0xffc9d3,true);
  }
  for(const k of sides){
    cherry(7.31*k,2.79,rnd(2.9,3.7));
    cherry(4.87*k,-5,3.87);
    cherry(3.12*k,6.56,2.39);
    for(let j=0;j<4;j++){
      const a=j*.26+.96;
      clump(9.18*k*sin(a),1.27,7.77*cos(a),.69,rnd(2.8,4.23),j%2?0x16705d:0x458942);
    }
  }
  // Small lianas wind around each other, with alternating leaflets
  // and drops of blossom. Keep the curling ends attached to the vine.
  function wisteria(p,a,h,pigment){
    const steps=b.low?5:7,r=rnd();
    function stem(t){
      const k=1+.114*Math.sin(PI*t*.87)+.026*cos(8*t+a);
      return V(p.x*k+.237*sin(8*t+r),.35-t*h,p.z*k+.256*cos(6*t+a));
    }
    b.sheet(1,steps,(u,t)=>{
      const w=(u-.5)*.12;
      return stem(t).add(V(w*cos(a),0,-w*sin(a)));
    },0x256033);
    for(let k=1;k<=steps;k++){
      const t=k/steps,pt=stem(t),vines=k%2===0?1:-1;
      const direction=a+1.17*vines,ca=cos(direction),sa=sin(direction),size=(1.18-.71*t)*rnd(.71,1.25);
      // Two folded triangles meet at the vein.
      b.sheet(1,1,(u,v)=>{
        const w=(u-v)*.32,d=(u+v)*.5;
        return V(pt.x+size*(sa*.74*d+ca*w),pt.y-size*(.49*d-w*w),pt.z+size*(ca*.74*d-sa*w));
      },k%3?0x76ac42:0x1e8c52,foliage);
      if(k%3===2||t===1){
        const R=t===1?.129:.211;
        b.sheet(3,2,(u,v)=>{
          const r=R*(.21+.86*sin(PI*v));
          return V(pt.x+r*cos(TAU*u),pt.y+(.24-v)*R*2.04,pt.z+r*sin(TAU*u));
        },(u,v)=>tone(pigment,1.33-.54*v),flowers);
      }
    }
  }
  const loops=b.low?36:57;
  for(let i=0;i<loops;i++){
    const u=i/loops,p=ring(u,0),r=rnd(.54,1.24);
    if(p.z>4&&jets.some(([x,w])=>abs(x-p.x)<w*.59+.83))continue;
    clump(p.x*.951,-.08,p.z*.95,r,1.34,0x589340);
    if(i%2)clump(p.x*.92,.47,p.z*.927,r*.86,.81,i%3?0xf95176:0xffb2b5,true);
    const h=rnd(1.03,4.21);
    if(i%2===0)clump(p.x*1.05,-.95,p.z*1.06,.53,1.35,0x357153);
    if(i%3||!b.low)wisteria(p,u*TAU,h+1.4,i%2?0xffb986:0xff599b);
    const rad=rnd(.74,1.13);
    b.sheet(4,4,(a,t)=>{
      const radius=.75*(1.07-t)*(.79+.31*sin(19*t));
      const r=1.012+.046*sin(t*PI);
      return V(p.x*r+radius*cos(TAU*a)+t*.51+.174*cos(11*t),-.09-h*t*rad,p.z*r+radius*sin(TAU*a));
    },(u,v)=>tone(i%3?0x398c45:0x82ac31,.94-.53*v),foliage);
  }
  for(let j=0;j<(b.low?12:22);j++){
    const x=rnd(-7.9,7.9),z=rnd(4.38,6.69);
    if(abs(x)<2.1||jets.some(([cx,w])=>abs(cx-x)<w*.63))continue;
    clump(x,.27,z,.69,.83,j%4?0x457945:0xec7395,j%4===0);
  }
  // Floating points of pollen in the orchard, lower than the windows.
  for(let j=0;j<(b.low?18:32);j++){
    const a=rnd(-2.12,2.12);
    jewels.push([10.83*sin(a),rnd(.57,4.51),9*cos(a),rnd(.32,.61),2]);
  }
  for(const [x,w] of jets){
    for(const k of sides){
      const side=x+k*(w*.5+.31);
      clump(side,.184,7.31,.68,1.07,0xe34169,true);
      b.band(side,7.97,.29,0,.19,.652,7,ivory);
      b.band(side,7.97,.27,.617,.03,1.08,7,gold,bronze);
      b.band(side,7.97,.086,.91,.263,1.17,6,0x52e1e9);
      b.band(side,7.97,.263,1.17,.021,1.59,6,0x9cfaff);
      jewels.push([side,1.27,7.97,1.05,3]);
    }
  }
}

// A veined sheet breaks into windblown mist below each garden rim.
// Fade unresolved silver threads along the far side of the crossing.
function cascadeMaterial(time,fade){
  const mat=new T.ShaderMaterial({
    uniforms:{time,fade},transparent:true,side:T.DoubleSide,depthWrite:false,
    vertexShader:`
      varying vec2 fall;
      attribute vec2 sprite;
      varying float fleck;
      varying float pulse;
      uniform float time;
      void main(){
        fall=uv;
        fleck=sprite.y;
        vec3 p=position;
        pulse=sin(1.83*time+2.41*p.z+3.04*p.x);
        if(fleck>0.){
          if(fleck==2.){
            p.x+=.64*sin(1.18*time+p.z);
            p.y+=.26*sin(time+p.x);
          }
          vec4 anchor=modelViewMatrix*vec4(p,1.);
          anchor.xy+=(uv-.5)*sprite.x;
          anchor.z+=.27;
          gl_Position=projectionMatrix*anchor;
          return;
        }
        p.x+=.39*pow(fall.y,3.)*sin(.65*time+fall.y*7.+p.z);
        p.z+=.097*fall.y*sin(.74*time+fall.x*11.-fall.y*12.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 fall;
      varying float fleck;
      varying float pulse;
      uniform float time,fade;
      void main(){
        if(fleck>0.){
          vec2 p=abs(fall*2.-1.);
          float glow=max(0.,1.-length(p));
          float glint=max(0.,1.-max(p.x,p.y)-min(p.x,p.y)*7.);
          float a=glow*glow+.65*glint;
          vec3 light=fleck>2.5?vec3(.29,1.71,1.9):vec3(1.88,1.64,.711);
          gl_FragColor=vec4(light,clamp(a*(pulse*.42+.62),0.,1.)*fade);
        }else{
        float x=fall.x,t=fall.y;
        float turn=sin(8.*t-2.6*time+x*4.);
        float phase=70.*x+turn+sin(t*49.-time*8.1);
        float detail=sin(phase)*exp2(-.12*pow(fwidth(phase),2.));
        float veil=.51+.23*sin(x*17.+1.8*turn)+.2*detail;
        float lip=1.-smoothstep(.009,.13,abs(t-.24));
        float foam=.52*lip+.71*smoothstep(.56,1.,t);
        vec3 col=mix(vec3(.033,.43,.68),vec3(.85,1.,.97),clamp(foam+veil*.62,0.,1.));
        float alpha=1.-smoothstep(.62,1.,t-.04*turn);
        alpha*=smoothstep(.002,.127,min(x,1.-x)+.03*veil);
        gl_FragColor=vec4(col,alpha*(.74+.23*veil)*fade);
        }
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  mat.forceSinglePass=true;
  return mat;
}
function falls(root,jets,mat,jewels){
  const g=new T.BufferGeometry(),positions=[],uv=[],index=[];
  for(const [x,w] of jets){
    const base=positions.length/3;
    for(let i=0;i<=20;i++)for(let j=0;j<=8;j++){
      const t=i/20,u=j/8,v=max(0,(t-.2)/.8);
      const ahead=10.34-.031*x*x;
      const z=t<.2?ahead-5.8*(1-t/.2):ahead+v*3.01;
      const r=w*(1+.55*v*v+.058*cos(t*8));
      positions.push(x+(u-.5)*r+.21*v*sin(v*7+x),.08-v*v*(x?16.7:20.16),z+.08*sin(24*u)*v);
      uv.push(u,t);
      const k=base+i*9+j;
      if(i&&j)index.push(k-10,k-9,k,k-10,k,k-1);
    }
  }
  const sprite=new Array(uv.length).fill(0);
  for(const [x,y,z,width,type] of jewels){
    const s=positions.length/3;
    for(const u of [0,1])for(const v of [0,1]){
      positions.push(x,y,z);uv.push(u,v);sprite.push(width,type);
    }
    index.push(s,s+1,s+3,s,s+3,s+2);
  }
  g.setAttribute('sprite',new T.Float32BufferAttribute(sprite,2));
  g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const water=add(root,g,mat,false,false);
  water.renderOrder=-6;water.name='Hanging springs';
}
function sunlit(map,time){
  map.anisotropy=4;
  const mat=new T.MeshStandardMaterial({map,roughness:.81,vertexColors:true,side:T.DoubleSide});
  mat.transparent=true;mat.forceSinglePass=true;
  mat.onBeforeCompile=shader=>{
    shader.uniforms.breeze=time;
    // Light through the leaded panes and a soft moving glint on the
    // gilded bands. Both eyes use the same clock and the same glass.
    shader.fragmentShader='uniform float breeze;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 cell=vec2(vMapUv.x,1.-vMapUv.y)*4.;
      float tile=floor(cell.x)+4.*floor(cell.y);
      vec2 pane=fract(cell);
      if(tile>=2.&&tile<=7.){
        float jewel=1.-smoothstep(.13,.36,length((pane-.5)*vec2(1.,.68)));
        float color=max(diffuseColor.b,diffuseColor.r)-diffuseColor.g*.48;
        vec3 light=diffuseColor.rgb+vec3(.092,.11,.071);
        float sweep=sin(5.18*pane.x+7.*pane.y+cos(.71*breeze)+3.6*normal.x);
        outgoingLight+=light*(.19+.18*color+.18*sweep)*jewel;
      }else if(tile==12.){
        float embroidery=smoothstep(.24,.69,texture2D(map,vMapUv).g);
        outgoingLight=mix(vColor.rgb*1.12,vec3(1.7,1.12,.31),embroidery);
      }else if(tile==15.){
        float glint=pow(max(0.,dot(normalize(vViewPosition),normal)),8.);
        outgoingLight+=vec3(.89,.51,.13)*(.14+.42*glint);
      }
      #include <opaque_fragment>
    `);
    shader.vertexShader='attribute float flutter; uniform float breeze;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      if(flutter>0.){
        float wind=breeze*3.23-7.*flutter+position.x;
        transformed.z+=.36*flutter*sin(wind);
        transformed.y+=.17*flutter*cos(wind+.8);
      }
    `);
  };
  return mat;
}

export function satellitePalaces(parent,{stone},low=false){
  const time={value:0},fade={value:1},mat=sunlit(atlas(low,stone),time),fall=cascadeMaterial(time,fade);
  const isles=courts.map((court,i)=>{
    const root=group(parent,court.x,court.y,court.z);
    root.name=court.name;root.rotation.y=court.angle;root.scale.setScalar(court.size);
    const b=new Court(low),jets=i===1||i===3?[[-3.01,1.67],[3.01,1.93]]:[[0,2.64]];
    const jewels=[];
    gardens(b,court,721+i*145,jets,jewels);
    towers(b,court,jewels);
    b.finish(root,mat);
    falls(root,jets,fall,jewels);
    return root;
  });
  return (t,visitor,distance=-visitor.z)=>{
    time.value=t;
    // Come into view gradually through the cloud deck. The two passes
    // share the reveal, so no fragments of the stream precede its rim.
    fade.value=mat.opacity=T.MathUtils.smoothstep(distance,41,61)**2;
    for(let i=0;i<isles.length;i++){
      const root=isles[i];
      root.position.y=courts[i].y+.47*sin(i*4.3+t*.41);
      root.visible=fade.value>0&&root.position.distanceToSquared(visitor)<257**2;
    }
  };
}
