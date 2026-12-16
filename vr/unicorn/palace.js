import * as T from 'three';
import {sightlines} from './sightlines.js';
import {terraces} from './terraces.js?v=blossom3';
import {bells,wishes} from './palace-magic.js';
import {courtLight,candlelight} from './sunlight.js';
import {tours} from './tours.js?v=castle1';
import {V,TAU,group,add,texture,batch,halo} from '../cretaceous/field.js';
import {Inlay,bloom,pendant,gold,champagne,pearl,rose,teal,lake,repeat} from './ornaments.js';
import {trees,roses,wildflowers,butterflies,dice,driftingPetals} from './gardens.js?v=blossom3';

const {sin,cos,abs,hypot,sqrt,PI}=Math;
const peach=0xf5c2bb,blush=0xe492a2,biscuit=0xfad5a5,shadow=0x9d5970,opal=0xf5f1ff,
  blue=0x137299,brass=0xb46223,oak=0x883650,pink=0xdd4179;
const sides=[-1,1],towers=[[-6.58,0,-19,0,1],[6.58,0,-19,0,1],
 [-11.53,-1,-24,0,1.21],[11.53,-1,-24,0,1.21],
 [-9,0,-34,0,.91],[9,0,-34,0,.91],[0,9.83,-28,0,1.32]];
const gateZ=-18,exitZ=-36,fountainZ=-51;
export const arches=[[-9,-55,.64],[0,-61,0],[9,-55,-.64]];
const hedges=[[-8.7,-39.7,4.6],[8.7,-39.7,4.7],[-12.1,-48.7,4.14],[12.1,-48.7,4.35],
  [-6,-60,3.95],[6,-60,3.95],[-12.8,-56.3,4.05],[12.8,-56.3,4.3]];
const pillars=[-19.07,-23.05,-27,-30.95,-34.93];
export const gardenPortal=(x,z)=>arches.findIndex(([a,b])=>hypot(x-a,z-b)<1.55);

// Metres relative to the carriage stop. All the level surfaces use y=0.
// The same exclusions are used when walking, ray landing or teleporting.
export function palaceFloor(x,z,doors=0){
  const d=abs(x);
  if(!Number.isFinite(x+z)||z>13.27||z< -64.7)return null;
  if(z>gateZ+.62){
    if(d>5.27&&(d>11.19||z> -7.94))return null;
    if(z> -2&&z<2&&d<1.78)return null;
    if(z< -3.34&&z> -6.79&&abs(d-1.04)<.84)return null;
    if(d>3.83&&z< -16)return null;
    if(d>4.65&&z> -9.12)return null;
  }else if(z>=exitZ-.61){
    if(z>gateZ-.65&&(d>2.42||doors<.87))return null;
    if(z<exitZ+.63&&d>2.43)return null;
    if(d>4.13||z>gateZ-3.02&&d>2.43)return null;
  }else{
    // The straight apron bridges the gap to the circular garden.
    if(z> -40&&d<2.89)return 0;
    if(hypot(x,(z-fountainZ)*1.02)>14.14||hypot(x,z-fountainZ)<2.98)return null;
    for(const [a,b,h] of hedges)if(hypot(x-a,z-b)<h*.25)return null;
    for(const [a,b,yaw] of arches){
      const side=(x-a)*cos(yaw)-(z-b)*sin(yaw);
      const along=(x-a)*sin(yaw)+(z-b)*cos(yaw);
      if(abs(abs(side)-1.91)<.63&&abs(along)<.76)return null;
    }
  }
  return 0;
}

function tileMap(){
  const rnd=dice(929);
  const map=texture(768,768,(c,n)=>{
    c.fillStyle='#ebced2';c.fillRect(0,0,n,n);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      c.fillStyle=['#ffefdd','#f4ebdb','#f6eced','#ffeae5'][Math.floor(rnd(0,4))];
      c.fillRect(192*i+1,192*j+1,190,190);
    }
    for(let i=0;i<348;i++){
      const d=rnd(-100,n+100);
      c.beginPath();c.lineWidth=rnd(.3,4);c.strokeStyle=i%2?'#8753730b':'#ffffff44';
      for(let x=0;x<=n;x+=6)c.lineTo(x,d+24*sin(x*.014+i*.36)+5*cos(x*.061+i)+3*sin(x*.19+d));
      c.stroke();
    }
    c.translate(n*.5,n*.5);c.rotate(PI/4);
    for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++){
      const k=Math.SQRT2*192;
      c.beginPath();c.rect(x*k-7,y*k-7,14,14);c.fillStyle='#ae6238';c.fill();c.lineWidth=2;c.strokeStyle='#ffcd82';c.stroke();
    }
  });
  map.anisotropy=4;map.wrapS=map.wrapT=T.RepeatWrapping;return map;
}

function paving(parent){
  const map=tileMap();
  const stone=new T.MeshStandardMaterial({map,roughness:.33,bumpMap:map,bumpScale:.013,metalness:.08});
  stone.userData.pavement=true;
  function slab(x,z,w,h){
    const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)*w+x-.5*w)/4,(uv.getY(i)*h-z-.5*h)/4);
    const m=add(parent,g,stone);m.rotation.x=-PI/2;m.position.set(x,0,z);
  }
  slab(0,3.16,11.2,21.68);slab(0,-12.84,23.2,10.32);slab(0,-27,13.4,18);slab(0,-43.5,6.1,15.02);
  const b=new Inlay(true);
  b.block('stone',peach,0,-.573,3.16,11.2,1.142,21.68);
  b.block('stone',peach,0,-.82,-22.1,23.2,1.633,28.8);
  for(const k of sides){
    for(const x of [2.41,2.56,4.52,5.4])b.block('gilt',gold,x*k,.005,-2.12,.049,.012,32.22);
    b.block('stone',blush,2.486*k,.005,-2.12,.088,.01,32.22);
    b.block('gilt',gold,5.61*k,-.17,3.16,.08,.18,21.68);
    b.block('gilt',gold,0,-.29,13.99,11.2,.14,.12);
  }
  // Concentric marquetry at the bridge head and beneath the chandeliers.
  for(const z of [-12.7,-27]){
    const radius=z===-27?3.86:2.36;
    for(const [r,w,col] of [[radius,.044,gold],[radius-.16,.029,brass],[.89,.035,gold],[.66,.073,teal]])
      b.ring('gilt',col,0,.013,z,r,w,[PI/2,0,0],V(1,1,.21),64);
    for(let j=0;j<16;j++){
      const a=j*PI/8,f=j%2?.73:1;
      for(const k of sides)b.strand('gilt',gold,.017,t=>{
        const r=.83+(radius-.99)*t*f,theta=a+k*.134*sin(t*PI);
        return V(r*cos(theta),.014,z+r*sin(theta));
      },10,4);
      b.gem(j%2?rose:teal,(radius-.49)*cos(a),.015,z+(radius-.49)*sin(a),.154,.011,.076,[0,-a,0]);
    }
  }
  b.finish(parent,false);
  // A woven procession carpet patterned with small stars and openwork leaves.
  const carpet=texture(768,512,(c,w,h)=>{
    const bg=c.createLinearGradient(0,0,w,0);
    ['#612253','#af255c','#cd3e76','#e0567f','#ce3d74','#a5205a','#612253'].forEach((v,i)=>bg.addColorStop(i/6,v));
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    for(let j=0;j<3000;j++){c.fillStyle=j%2?'#f2a08f40':'#3506301e';c.fillRect((j*1057)%w,(j*313)%h,2.6,3.1)}
    for(let k of sides){
      c.save();c.translate(k===1?0:w,0);c.scale(k,1);c.fillStyle='#fec981';
      for(const x of [7,17,64,95])c.fillRect(x,0,x===64?7:3,h);
      for(let j=0;j<10;j++){
        c.save();c.translate(40,25.6+51.2*j);c.rotate(.7854);c.fillRect(-10,-10,20,20);c.restore();
      }
      c.strokeStyle='#ffdb97';c.lineWidth=3.4;
      for(let j=0;j<4;j++){
        c.beginPath();c.moveTo(96,j*128);c.bezierCurveTo(184,j*128+59,135,j*128+90,96,j*128+128);c.stroke();
      }
      c.restore();
    }
    c.translate(w/2,h/2);c.strokeStyle='#ffbb757a';c.lineWidth=3;
    for(let i=0;i<8;i++){
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(46,-62,0,-181);c.quadraticCurveTo(-46,-62,0,0);c.stroke();c.rotate(PI/4);
    }
  });
  carpet.wrapS=carpet.wrapT=T.RepeatWrapping;carpet.repeat.set(1,11);carpet.anisotropy=4;
  const runner=add(parent,new T.PlaneGeometry(3.34,24.44),new T.MeshStandardMaterial({map:carpet,bumpMap:carpet,bumpScale:.013,roughness:.75}));
  runner.material.userData.pavement=true;
  runner.rotation.x=-PI/2;runner.position.set(0,.037,-24);
}

function bridge(root,low){
  const post=new Inlay(low);
  post.turn('stone',pearl,0,0,0,[[.206,0],[.21,.11],[.143,.14],[.093,.48],[.139,.815],[.18,.863],[.169,.948],[0,.95]],10);
  for(const y of [.133,.816,.94])post.ring('gilt',gold,0,y,0,.16,.024,[PI/2,0,0],null,12);
  post.bead('enamel',opal,0,1.083,0,.144);
  post.gem(teal,0,1.25,0,.062,.141);
  const rails=new Inlay(low);
  for(const z of [-1.35,1.35])rails.rod('gilt',gold,V(0,.68,0),V(0,.091,z),.022);
  for(const y of [.13,.81]){
    rails.block('stone',pearl,0,y,0,.149,.141,2.74);
    rails.block('gilt',gold,0,y+.077,0,.154,.039,2.74);
  }
  rails.ring('gilt',gold,0,.48,0,.246,.031,[0,PI/2,0],V(1.52,1,1),20);
  rails.gem(rose,0,.48,0,.104,.237);
  const posts=[],links=[],lamps=[];
  for(const side of sides)for(let i=0;i<9;i++){
    const z=13.82-2.7*i;
    posts.push([side*5.35,0,z]);
    if(i<8)links.push([side*5.35,0,z-1.35]);
    if(i%2===0)lamps.push([side*5.35,1,z]);
  }
  repeat(root,post.finish(root,false),posts);
  repeat(root,rails.finish(root,false),links);
  const b=new Inlay(low);
  b.turn('gilt',gold,0,0,0,[[.179,0],[.184,.19],[.077,.36],[.062,1.48],[.172,1.62],[.233,1.69]],10);
  b.bead('light',pearl,0,2.03,0,.209,.363,.209);
  for(let j=0;j<6;j++)
    b.strand('gilt',gold,.025,t=>V(.263*sin(j*PI/3)*sin(PI*t)**.55,1.68+t*.76,.263*cos(j*PI/3)*sin(PI*t)**.55),9);
  b.turn('enamel',lake,0,2.29,0,[[.05,0],[.284,.052],[.172,.106],[0,.361]],12);
  b.gem(champagne,0,2.635,0,.054,.148);
  repeat(root,b.finish(root,false),lamps);
}

// The trumpet roofs carry tapering ribs, with arched recesses all the way
// around. A single tower can therefore serve the approach and the garden.
function spires(root,low){
  const b=new Inlay(low);
  b.turn('stone',pearl,0,0,0,[[2.53,-2],[2.53,.64],[2.294,.94],[2.147,1.48],[2.07,7.68],[2.37,8.2],[2.52,8.52],[2.52,8.86],[2.21,9.13],[1.87,9.46],[1.87,11.57],[2.1,11.7],[2.14,12.14],[0,12.14]],32);
  for(const [y,r] of [[.84,2.38],[1.48,2.153],[7.62,2.08],[8.2,2.36],[8.85,2.51],[9.31,2.061],[11.78,2.12]])
    b.turn('gilt',gold,0,y,0,[[r-.12,-.082],[r+.08,-.061],[r+.08,.061],[r-.12,.082]],28);
  for(let j=0;j<10;j++){
    const a=j*PI/5;
    const face=(r,y,x=0)=>V(r*sin(a)+x*cos(a),y,r*cos(a)-x*sin(a));
    for(const [r,h,w] of [[2.13,5.02,.55],[1.88,10.36,.34]]){
      const high=h>9?.86:1.74;
      const panel=(theta,depth,size)=>face(r+depth,h+size*high*sin(theta),size*w*cos(theta));
      // Only the exterior of an inlaid window can be seen.
      b.cloth('enamel',j%3===2?teal:blue,(u,v)=>panel(u*TAU,.031+.09*(1-v*v),v),16,2,true);
      b.cloth('gilt',gold,(u,v)=>panel(u*TAU,.068,.94+.158*v),16,1,true);
      b.block('gilt',champagne,...face(r+.124,h).toArray(),.052,high*2,.029,[0,a,0]);
      b.block('gilt',champagne,...face(r+.124,h).toArray(),w*2,.053,.026,[0,a,0]);
    }
    const x=2.31*sin(a),z=2.31*cos(a);
    b.turn('stone',pearl,x,7.31,z,[[.155,0],[.28,.76],[.28,1.62],[.224,1.743],[.157,2.22],[0,2.71]],8);
    b.gem(gold,x,10.021,z,.127,.31);
  }
  const roofs=[[2.49,12],[2.546,12.255],[2.147,12.5],[1.651,13.11],[1.17,13.96],[.741,14.97],[.379,16.14],[.146,17.86],[.013,18.56]];
  b.turn('enamel',lake,0,0,0,roofs,32);
  for(let j=0;j<16;j++){
    const a=j*PI/8;
    b.strand('gilt',j%2?gold:champagne,.04,roofs.map(([r,h])=>V(r*sin(a),h,r*cos(a))),16,5);
    if(j%2===0)b.gem(champagne,2.48*sin(a),12.36,2.48*cos(a),.133,.48);
  }
  b.ring('gilt',gold,0,12.25,0,2.53,.098,[PI/2,0,0]);
  b.bead('gilt',gold,0,18.18,0,.284,.323,.284);
  b.rod('gilt',gold,V(0,18.26,0),V(0,20,0),.074,.034);
  b.cloth('silk',pink,(u,v)=>V(u*1.61,18.9+v*.83*(1-u*.65)+.134*sin(u*TAU),.18*sin(5*u)),12,2);
  repeat(root,b.finish(root,false),towers);
}

const doorWidth=2.8;
function crest(b,z,y,r,front=1){
  b.rod('enamel',blue,V(0,y,z),V(0,y,z+front*.172),r,r,36);
  const depth=z+front*.207;
  for(const size of [r*.23,r*.79,r*.91,r])
    b.ring('gilt',gold,0,y,depth,size,.039,null,null,36);
  for(let i=0;i<12;i++){
    const a=TAU*i/12;
    b.bead('enamel',i%2?0xee7293:0x4de5d1,-.519*r*sin(a),y+.519*r*cos(a),depth,.149*r,.28*r,.05,[0,0,a]);
    for(const k of sides)b.strand('gilt',champagne,.026,t=>{
      const theta=a+k*.286*sin(PI*t),d=r*(.224+.67*t);
      return V(-d*sin(theta),y+d*cos(theta),depth+.052*front);
    },9,4);
    b.gem(pearl,-.94*r*sin(a),y+.94*r*cos(a),depth+front*.06,.055*r,.083*r,.043,[0,0,a]);
  }
  b.gem(0xff8aa2,0,y,depth+.038*front,r*.23,r*.246,r*.178);
}
function archY(u){return 4.68+2.85*sqrt(Math.max(0,1-u*u))-.67*abs(u)}
function threshold(b,z,sign){
  const dz=z+sign*.61;
  for(const side of sides){
    b.block('stone',pearl,side*4.59,5.62,z,3.58,11.24,1.17);
    b.block('gilt',gold,3.016*side,2.02,dz,.142,4.04,.14);
    b.turn('stone',pearl,3.29*side,0,dz,[[.51,0],[.52,.32],[.39,.47],[.247,1.02],[.236,3.74],[.49,4.03],[.51,4.22],[.401,4.325],[0,4.325]],16);
    for(const h of [.39,3.92,4.227])b.ring('gilt',gold,3.29*side,h,dz,.467,.054,[PI/2,0,0]);
    for(const [r,y,mat,color] of [[.24,.142,'stone',pearl],[.086,.44,'gilt',gold],[.051,.012,'gilt',champagne]]){
      b.strand(mat,color,r,t=>{
        const a=t*PI/2,u=cos(a);
        return V(side*(doorWidth+y)*u,archY(u)+y*sin(a),dz);
      },21,9);
    }
    for(let j=0;j<11;j++){
      const a=(j+.3)*PI/22,u=cos(a);
      b.bead('enamel',j%2?rose:teal,side*2.98*u,archY(u)+.18*sin(a),dz+sign*.227,.093);
    }
  }
  // Arched cutout through the thickness of the stone wall.
  const meridian=u=>sin((2*u-1)*PI*.5);
  for(const k of sides)b.cloth('stone',pearl,(u,v)=>{
    const x=meridian(u);
    return V(doorWidth*x,T.MathUtils.lerp(archY(x),11.237,v),z+k*.585);
  },38,1);
  b.cloth('stone',pearl,(u,v)=>V(doorWidth*meridian(u),archY(meridian(u)),z+(v-.5)*1.17),38,1);
  crest(b,dz,9.34,1.374,sign);
  // Fine gold tracery and small botanical scenes on the interior reveals.
  const inZ=z-sign*.627;
  for(const k of sides){
    for(const [r,w] of [[2.83,.061],[3.07,.043]]){
      b.rod('gilt',gold,V(k*r,.02,inZ),V(k*r,4.09,inZ),w);
      b.strand('gilt',gold,w,t=>V(k*r*cos(t*PI/2),archY(cos(t*PI/2))+(r-2.8)*sin(t*PI/2),inZ));
    }
    b.block('enamel',lake,k*3.94,2.98,inZ,.858,4.59,.065);
    for(const dx of [-.415,0,.415]){
      b.rod('gilt',gold,V(k*3.94+dx,.68,inZ-sign*.084),V(k*3.94+dx,5.27,inZ-sign*.084),dx?.035:.018);
    }
    for(let j=0;j<5;j++){
      const h=1.19+.79*j;
      for(const side of sides)b.bead('gilt',champagne,k*3.94+side*.17,h,inZ-sign*.09,.069,.213,.021,[0,0,-side*.74]);
      b.gem(rose,k*3.94,h+.26,inZ-sign*.108,.094,.168,.031);
    }
    for(const h of [.42,.56,5.6,5.78])b.block('gilt',gold,k*4.165,h,inZ,1.76,.064,.133);
  }
  for(const h of [10.92,11.35])b.block('gilt',gold,0,h,z,12.6,.148,1.54);
  b.block('stone',peach,0,11.18,z,12.6,.32,1.48);
  b.turn('enamel',blue,0,11.41,z,[[3.7,0],[2.338,.46],[1.37,1.48],[.644,2.61],[.053,4.32]],16,V(1,1,.62));
  b.bead('gilt',gold,0,15.44,z,.218);
  for(const side of sides){
    const x=4.083*side;
    // Long pennants with split tails around an enamel lozenge.
    b.rod('gilt',gold,V(x-.802,7.581,dz+sign*.34),V(x+.802,7.581,dz+sign*.34),.058);
    b.cloth('silk',u=>u<.072||u>.928?gold:pink,(u,v)=>V(x+(u-.5)*1.15,7.59-(1-v)*(3.67+.61*abs(2*u-1)),dz+sign*(.38+.043*cos(u*TAU*2))),20,3);
    b.gem(champagne,x,5.797,dz+sign*.44,.405,.886,.086);
    b.gem(teal,x,5.797,dz+sign*.54,.26,.563,.061);
  }
}

function doorsAt(root,low){
  return sides.map(side=>{
    const b=new Inlay(low);
    // Each leaf is built around its own outer hinge, clearing the carpet.
    const X=u=>-side*u*(doorWidth-.035);
    b.cloth('enamel',u=>u<.06||u>.94?brass:oak,(u,v)=>V(X(u),.069+v*(archY(1-u)-.128),0),30,6);
    for(const u of [.061,.905])b.rod('gilt',gold,V(X(u),.126,.05),V(X(u),archY(1-u)-.327,.05),.064);
    for(const y of [.237,.737,4.243])b.block('gilt',gold,X(.5),y,.045,2.55,.097,.062);
    b.strand('gilt',gold,.07,t=>V(X(t),archY(1-t)-.201,.06),25);
    const cx=X(.49);
    for(const y of [2.41,5.337]){
      const size=y<4?1.516:.781;
      b.bead('enamel',y<4?blue:teal,cx,y,.036,.918,size,.097);
      b.ring('gilt',gold,cx,y,.094,.875,.057,null,V(1,size/.875,1));
      for(let j=0;j<6;j++){
        const a=j*PI/3;
        b.strand('gilt',champagne,.025,t=>V(cx+.862*cos(a+t*PI*1.61)*sin(t*PI),y+size*sin(a+t*PI*1.61)*sin(t*PI),.14),20);
      }
    }
    if(side===1)b.block('gilt',gold,X(1),3.71,.034,.146,7.364,.087);
    b.ring('gilt',gold,X(.871),1.935,.165,.21,.05);
    b.gem(0xffc4c2,X(.871),2.171,.137,.187,.196,.14);
    const door=b.finish(root,false);door.position.set(side*doorWidth,0,gateZ+.042);
    return door;
  });
}

function palaceHall(outer,root,low){
  const b=new Inlay(low);
  threshold(b,gateZ,1);threshold(b,exitZ,-1);
  // A continuous barrel vault with open clerestories. Transverse ribs run
  // between the matching capitals rather than hovering above the floor.
  b.cloth('stone',0x89bce7,(u,v)=>V(5.1*cos(PI*u),4.98+5.67*sin(PI*u),-18-18*v),38,8);
  for(const k of sides){
    b.block('stone',pearl,k*5.15,.39,-27,.46,.79,18);
    for(const y of [.78,5.21])b.block('gilt',gold,k*5.11,y,-27,.57,.124,18);
  }
  for(let j=1;j<10;j++){
    const a=PI*j/10;
    b.rod('gilt',j%2?champagne:gold,V(5.076*cos(a),4.952+5.663*sin(a),-18.29),V(5.076*cos(a),4.952+5.663*sin(a),-35.77),.045);
  }
  for(const z of pillars){
    for(const [w,mat,color] of [[.198,'stone',pearl],[.096,'gilt',gold]])
      b.strand(mat,color,w,t=>V(4.902*cos(t*PI),4.92+(mat==='gilt'?5.36:5.52)*sin(PI*t),z),34);
    for(let i=1;i<10;i++)b.gem(i%2?teal:rose,4.9*cos(i*PI/10),4.88+5.172*sin(i*PI/10),z,.118,.263,.127);
  }
  b.finish(outer,false);
  const column=new Inlay(true);
  column.turn('stone',pearl,0,0,0,[[.55,0],[.569,.127],[.427,.242],[.397,.525],[.382,.706],[.267,.873],[.281,4.24],[.436,4.38],[.525,4.721],[.603,4.848],[.602,5.054],[0,5.064]],16);
  for(const [h,r] of [[.19,.491],[.62,.391],[.864,.316],[4.33,.417],[4.75,.553],[5.04,.598]])
    column.ring('gilt',gold,0,h,0,r,.045,[PI/2,0,0],null,16);
  for(let j=0;j<8;j++){
    const a=j*PI/4;
    column.bead('enamel',j%2?rose:teal,.442*sin(a),4.568,.442*cos(a),.101,.282,.107,[-.27,a,0]);
    column.rod('gilt',champagne,V(.269*sin(a),.91,.269*cos(a)),V(.273*sin(a),4.291,.273*cos(a)),.019,.019,5);
  }
  repeat(root,column.finish(root,false),pillars.flatMap(z=>sides.map(k=>[4.907*k,0,z])));
  const windowFrame=new Inlay(true);
  windowFrame.strand('stone',pearl,.247,t=>V(0,3.04+1.91*sin(t*PI),1.985*cos(t*PI)),24);
  windowFrame.strand('gilt',gold,.07,t=>V(0,3.042+1.638*sin(t*PI),1.68*cos(t*PI)),24);
  for(const k of sides)windowFrame.rod('gilt',gold,V(0,.82,.81*k),V(0,4.48,.81*k),.053);
  windowFrame.ring('gilt',gold,0,3.787,0,.68,.049,[0,PI/2,0]);
  windowFrame.gem(rose,0,3.787,0,.128,.713,.419);
  for(let j=-3;j<=3;j++){
    windowFrame.gem(j%2?teal:rose,0,1.223,j*.442,.066,.45,.214);
  }
  repeat(root,windowFrame.finish(root,false),[-21,-25,-29,-33].flatMap(z=>sides.map(k=>[4.98*k,0,z])));
  const light=new Inlay(true);
  light.rod('gilt',gold,V(0,1.72,0),V(0,5.99,0),.043);
  light.turn('gilt',gold,0,0,0,[[0,0],[.22,.26],[.19,.46],[.81,.67],[.46,.83],[.234,.926],[.19,1.33],[.42,1.438],[.077,1.78],[0,2.21]],18);
  light.ring('gilt',gold,0,.873,0,1.496,.076,[PI/2,0,0]);
  for(let i=0;i<12;i++){
    const a=i*TAU/12,x=1.485*sin(a),z=1.485*cos(a);
    light.strand('gilt',champagne,.032,t=>V(x*t,2.08-1.224*t-.42*sin(t*PI),z*t),10);
    pendant(light,x,.847,z,.209,i%2?teal:rose);
    light.rod('gilt',gold,V(x,.91,z),V(x,1.316,z),.078);
    light.bead('light',pearl,x,1.466,z,.111,.234,.111);
  }
  pendant(light,0,.11,0,.49,rose);
  repeat(root,light.finish(root,false),[[0,4.87,-23.02],[0,4.87,-30.95]]);
  const stars=[];
  for(let i=0;i<290;i++){
    const a=PI*((i*7.198)%1);
    stars.push(4.965*cos(a),4.93+5.44*sin(a),-18.64-(i*3.43)%16.8);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(stars,3));
  root.add(new T.Points(g,new T.PointsMaterial({map:halo([[0,1],[.22,.76],[.6,.21],[1,0]]),
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xfffac5,size:.183})));
  return doorsAt(outer,low);
}

function fountain(root,low,prizes){
  const font=group(root,0,0,fountainZ);
  const b=new Inlay(low);
  b.turn('stone',pearl,0,0,0,[[2.78,-.08],[2.81,.147],[2.53,.292],[2.52,.51],[2.72,.57],[2.713,.72],[2.45,.729],[2.311,.383],[0,.32]],48);
  b.turn('stone',pearl,0,0,0,[[.817,.35],[.565,.894],[.22,1.079],[.246,1.317],[.409,1.534],[1.099,1.699],[1.226,1.86],[1.141,1.968],[.34,1.941],[.17,2.311],[0,2.514]],32);
  for(const [y,r] of [[.195,2.746],[.62,2.72],[.714,2.59],[1.467,.364],[1.842,1.238],[1.964,1.132],[2.172,.231]])
    b.ring('gilt',gold,0,y,0,r,.037,[PI/2,0,0],null,48);
  for(let j=0;j<18;j++){
    const a=j*PI/9;
    b.gem([rose,teal,champagne][j%3],2.546*sin(a),.422,2.546*cos(a),.146,.213,.146);
    b.bead('enamel',j%2?rose:pearl,.795*sin(a),1.649,.795*cos(a),.133,.126,.43,[-.31,a,0]);
  }
  b.finish(font,false);
  const water=new T.MeshStandardMaterial({color:0x35c4df,metalness:.32,roughness:.16,emissive:0x126277});
  for(const [y,r] of [[.594,2.492],[1.942,1.143]]){
    const pool=add(font,new T.CircleGeometry(r,56),water);pool.rotation.x=-PI/2;pool.position.y=y;
  }
  const heart=new Inlay(low);
  heart.gem(0xff7aaa,0,0,0,.29,.651,.314);
  for(let i=0;i<3;i++)heart.ring('gilt',gold,0,0,0,.702,.022,[.163,i*PI/3,0],V(.66,1.09,1));
  const crystal=heart.finish(font,false);
  const spouts=new Inlay(low);
  const arc=(j,t,lift)=>{
    const a=j*TAU/18,r=.78+1.54*t;
    return V(r*sin(a),1.961+4*t*(1-t)*(.51+lift*.33+.38*(j%2))-1.37*t*t,r*cos(a));
  };
  for(let j=0;j<18;j++)spouts.strand('enamel',0xc7fcff,.031,t=>arc(j,t,0),16,5);
  const jets=spouts.finish(font,false);
  for(const {material} of jets.children){
    material.transparent=true;material.opacity=.47;material.depthWrite=false;material.forceSinglePass=true;
  }
  const positions=new T.BufferAttribute(new Float32Array(18*28*3),3),g=new T.BufferGeometry();
  g.setAttribute('position',positions);
  const spray=new T.Points(g,new T.PointsMaterial({map:halo([[0,1],[.5,.81],[1,0]]),size:.086,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xcdf6ff}));
  spray.frustumCulled=false;font.add(spray);
  const dazzle=wishes(font,prizes);
  const targets=[];
  font.traverse(o=>{if(o.isMesh)targets.push(o)});
  function update(t,wish){
    dazzle(t,wish);
    crystal.rotation.y=t*.59+wish*1.81;crystal.position.y=3.08+.18*sin(t*1.68)+wish;
    water.emissiveIntensity=.68+.18*sin(t*3)+wish*.72;
    for(let i=0;i<positions.count;i++){
      const phase=(t*(.96+.19*sin(71*i))+.717*i)%1;
      const p=arc(i%18,phase,wish*6+.16*sin(i));
      positions.setXYZ(i,p.x+.034*cos(i*69),p.y+.04*sin(i*11),p.z+.044*sin(i*21));
    }
    positions.needsUpdate=true;
  }
  return {targets,update};
}

function garden(root,assets,low){
  const cap=add(root,new T.CylinderGeometry(15.03,14.33,.63,72),new T.MeshStandardMaterial({map:assets.grass,color:0x97d77b}));
  cap.position.set(0,-.33,fountainZ);
  const deck=new T.MeshStandardMaterial({map:tileMap(),roughness:.38});
  deck.userData.pavement=true;deck.map.repeat.set(6,6);
  const round=add(root,new T.RingGeometry(2.24,4.982,64),deck);round.rotation.x=-PI/2;round.position.set(0,.005,fountainZ);
  const plots=[],lilacs=[],b=new Inlay(low),rnd=dice(37);
  b.turn('stone',peach,0,-.43,fountainZ,[[.12,-12],[4.2,-8],[10.1,-5.91],[14.55,-1.31],[14.87,0],[0,.02]],52);
  b.ring('gilt',gold,0,-.412,fountainZ,14.96,.147,[PI/2,0,0],null,72);
  const tiles=[];
  for(const [i,[x,z,yaw]] of arches.entries()){
    const d=hypot(x,z-fountainZ);
    const theta=Math.atan2(x,-(z-fountainZ));
    for(let j=0;j<10;j++){
      const r=4.818+(d-4.86)*j/9;
      tiles.push([sin(theta)*r,.002+(j%2)*.002,fountainZ-cos(theta)*r,[2.621,.024,.642],-theta,j%2?0xffe4db:0xf5e9de]);
    }
    for(const k of sides){
      const a=V(4.72*sin(theta)+k*1.363*cos(theta),.016,fountainZ-4.72*cos(theta)+k*1.363*sin(theta));
      const end=V(x+k*1.363*cos(theta),.016,z+k*1.363*sin(theta));
      b.rod('gilt',gold,a,end,.036);
      for(let j=0;j<6;j++)lilacs.push([...a.clone().lerp(end,j/6).add(V(k*.395*cos(theta),0,k*.395*sin(theta))).toArray(),.83+rnd()*.48,rnd(0,TAU)]);
    }
  }
  batch(root,new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.45}),tiles);
  for(const r of [4.88,4.57,3.06])b.ring('gilt',gold,0,.011,fountainZ,r,.035,[PI/2,0,0],V(1,1,.36),66);
  b.finish(root,false);
  // A flowered island, with three open sightlines to the travel arches.
  for(let i=0;i<(low?467:864);i++){
    const a=rnd(0,TAU),r=rnd(5.11,14.33),x=sin(a)*r,z=fountainZ+cos(a)*r;
    if(z>fountainZ&&abs(x)<3.27||z<fountainZ&&(abs(x)<1.61||abs(abs(x)*.406+(z-fountainZ)*.914)<1.64))continue;
    plots.push([x,-.026,z,rnd(.14,.634)]);
    if(i%23===1&&r>7)lilacs.push([x,0,z,rnd(.82,1.38),a]);
  }
  const turf=wildflowers(root,plots,low);roses(root,lilacs,low);
  const breeze=trees(root,assets.tree,hedges.map(([x,z,h])=>[x,-.096,z,h,rnd(0,TAU)]));
  const portals=[],glimmers=[];
  for(const [index,[x,z,yaw]] of arches.entries()){
    const arch=group(root,x,0,z);
    arch.rotation.y=yaw;
    if(assets.gate){
      const gate=assets.gate.clone();gate.scale.setScalar(5.1);arch.add(gate);
    }
    // Color and image correspond to the first stop of the route.
    const p=add(arch,new T.PlaneGeometry(3.364,3.71),new T.MeshBasicMaterial({
      map:assets.views?.[index]||assets.sky,side:T.DoubleSide,toneMapped:false
    }));
    p.position.set(0,1.838,-.034);
    p.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 v=vMapUv;
        if(length(vec2(v.x-.5,max(0.,v.y-.59)*1.09))>.496)discard;
        vec3 view=texture2D(map,vec2(.5+.36*(v.x-.5),v.y*.82+.11)).rgb;
        diffuseColor.rgb=mix(view,vec3(.97,.84,.93),.15+.49*smoothstep(.28,.5,abs(v.x-.5)));
      `);
    };
    p.material.customProgramCacheKey=()=>'archway';
    const tag=texture(640,124,(c,w,h)=>{
      c.fillStyle='#302040';c.beginPath();c.roundRect(4,4,w-8,h-8,54);c.fill();
      c.lineWidth=6;c.strokeStyle='#ffdb86';c.stroke();
      c.fillStyle=tours[index].color;c.textAlign='center';c.textBaseline='middle';
      c.font='bold 53px Georgia, serif';c.fillText(tours[index].name,320,64,547);
    });
    const plaque=add(arch,new T.PlaneGeometry(3.613,.704),new T.MeshBasicMaterial({map:tag,transparent:true,alphaTest:.5,toneMapped:false}));
    plaque.position.set(0,3.55,.31);plaque.userData.route=index;
    p.userData.route=index;
    portals.push(p,plaque);
    for(let j=0;j<45;j++)glimmers.push([x+rnd(-1.56,1.56),rnd(0,3.989),z+.26+rnd(-1,1)]);
  }
  const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(glimmers.length*3),3);g.setAttribute('position',pos);
  const sparkle=new T.Points(g,new T.PointsMaterial({color:0xffed9e,size:.142,transparent:true,
    map:halo([[0,1],[.32,.91],[1,0]]),depthWrite:false,blending:T.AdditiveBlending}));
  sparkle.frustumCulled=false;root.add(sparkle);
  const flutter=butterflies(root,6,V(0,1.264,-46.02),2.52),petals=driftingPetals(root,low?113:225,12,V(0,0,-50));
  const spray=fountain(root,low,assets.prizes||[]);
  return {targets:[...portals,...spray.targets],update(t,wish){
    flutter(t);petals(t);spray.update(t,wish);breeze(t);turf(t);
    glimmers.forEach(([x,y,z],i)=>pos.setXYZ(i,x+.14*sin(t+i),(.33*t+y)%3.97,z));
    pos.needsUpdate=true;
  }};
}

export function palace(parent,assets,low){
  const dock=group(parent),hall=group(parent),court=group(parent),turrets=group(parent);
  paving(parent);bridge(dock,low);spires(turrets,low);
  const interior=group(hall);
  const doors=palaceHall(hall,interior,low),ring=bells(interior);
  const gardens=garden(court,assets,low);
  const shrubs=[],rnd=dice(123);
  for(const k of sides){
    for(let j=0;j<11;j++)shrubs.push([k*4.19,.017,-7.9-j*.67,rnd(.89,1.36),rnd(0,TAU)]);
    for(let j=0;j<6;j++)shrubs.push([k*(4.638+j),.017,-9.046,rnd(1.1,1.89),rnd(0,TAU)]);
  }
  roses(dock,shrubs,low);
  const sway=trees(dock,assets.tree,sides.flatMap(k=>[[k*7.925,.013,-11.4,4.582,.37],[k*9.18,.016,-16.75,3.66,.8]]));
  const petals=driftingPetals(dock,98,9,V(0,0,-10));
  const glow=candlelight(parent);
  const island=assets.cliff?terraces(parent,assets):null;
  if(assets.stone)courtLight(parent,assets.stone);
  const trim=sightlines(parent);
  function update(t,open,wish,local,camera){
    trim(camera);
    island?.(t,local);
    dock.visible=local.z> -38;
    court.visible=local.z< -10&&open>.015;
    // The tower crowns remain above the skyline throughout the approach.
    // The closed facade hides the arcade and chandeliers from the bridge.
    interior.visible=open>.001||local.z< -16||abs(local.x)>6;
    turrets.visible=true;
    if(dock.visible){petals(t);sway(t)}
    if(interior.visible)ring(t,local.z> -36?wish:0);
    glow(t,wish);
    if(court.visible)gardens.update(t,wish);
    doors.forEach((o,j)=>o.rotation.y=-sides[j]*open*PI*.487);
  }
  return {update,targets:gardens.targets,doors};
}
