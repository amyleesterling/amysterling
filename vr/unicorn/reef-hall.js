// One mesh per finish per landmark. The open arcades all have a clear
// centre, with the solids in reef-layout matching the supporting piers.
import * as T from 'three';
import {hall,gates,grotto,court,sandHeight} from './reef-layout.js?v=pearl7';
import {V,C,PI,TAU,sin,cos,abs,sunlit} from './reef-surfaces.js?v=ripple52';
import {Inlay,gold,champagne,pearl,teal} from './ornaments.js?v=opal5';

const jade=0x18879e,glass=0x84eced,foam=0x9fc9df,hyacinth=0xad87db;
const mineral=0x344b77,pink=0xffb3d4,cream=0xffedcf;
const sides=[-1,1];

function hallColumn(b,x,z,low){
  const y=.12;
  b.turn('stone',foam,x,y,z,[[0,-.25],[.929,-.25],[.923,.16],[.74,.25],[.75,.43],[.58,.55],[.39,1.25],
    [.309,4.67],[.458,5.14],[.72,5.41],[.73,5.6],[.52,5.68],[.53,6.15],[.12,6.25]],low?12:20);
  const bands=[[.175,.94],[.43,.756],[.627,.585],[4.9,.418],[5.44,.765],[5.61,.74]];
  for(const [h,r] of bands)b.ring('gilt',gold,x,y+h,z,r,.059,[PI/2,0,0],null,low?13:24);
  // The crown opens like a fan of shells, picking up the light on its lip.
  b.cloth('nacre',(u,v)=>C(glass).lerp(C(pink),v**3), (u,v)=>{
    const a=u*TAU;
    const r=.318+.284*(1-v)**3+.504*v**7+.061*cos(9*a);
    return V(x+r*cos(a),y+.57+4.93*v+.211*v**7*sin(a*9),z+r*sin(a));
  },low?18:36,12,true);
  for(let k=0;k<(low?3:6);k++){
    const a=k*PI/(low?1.5:3);
    b.strand('gilt',champagne,.021,u=>{
      const r=.38+.25*(1-u)**3+.438*u**7;
      return V(x+r*cos(a+.41*sin(PI*u)),y+.57+4.88*u,z+r*sin(a+.41*sin(PI*u)));
    },9,4);
    b.bead('nacre',pearl,x+.732*cos(a),y+5.34,z+.732*sin(a),.152,.257,.152,null,8);
  }
  // Turquoise spiral finials sit just above the vault.
  b.turn('nacre',glass,x,y,z,[[.52,5.89],[.626,6.08],[.57,6.83],[.344,7.13],[.29,7.94],[.01,9.01]],14);
  b.bead('nacre',pearl,x,y+8.11,z,.247,.379,.247);
  b.ring('gilt',gold,x,y+7.8,z,.292,.061,[PI/2,0,0]);
  b.gem(teal,x,y+9.05,z,.104,.374,.104);
}

function arch(b,path,low){
  b.strand('nacre',foam,.276,path,low?14:25,low?7:10);
  for(const side of sides)
    b.strand('gilt',champagne,.049,u=>path(u).add(V(0,.256*side,0)),20,5);
  for(let j=1;j<8;j++){
    const p=path(j/8);
    b.bead('nacre',pearl,p.x,p.y-.276,p.z,.079,.089,.079,null,8);
  }
}
function palace(b,low){
  const x=12,z=-31;
  b.turn('stone',0x7ac1cb,x,.12,z,[[0,-.22],[6.23,-.22],[6.23,.021],[0,.021]],40);
  for(const r of [5.97,5.22,3.24,1.04])b.ring('gilt',champagne,x,.144,z,r,.032,[PI/2,0,0],null,54);
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    b.cloth('nacre',j%2?jade:hyacinth,(u,v)=>{
      const d=(u-.5)*.433*sin(PI*v)+a,r=1.062+4.16*v;
      return V(x+r*cos(d),.147,z+r*sin(d));
    },3,7);
  }
  for(const k of hall){
    for(const side of sides)hallColumn(b,x+4.47*side,z+k,low);
    arch(b,u=>V(x-4.47*cos(PI*u),5.77+3.72*sin(PI*u),z+k),low);
  }
  for(let i=0;i<3;i++){
    const offset=hall[i];
    for(const side of sides){
      arch(b,u=>V(x+side*4.47,5.67+2.01*sin(u*PI),z+offset+3-3*cos(PI*u)),low);
      const a=(u,v)=>u*(1-.36*sin(PI*v));
      const shell=(u,v)=>{
        const angle=a(u,v)*1.57;
        const dr=.109*cos(v*TAU*5)*sin(PI*u);
        return V(x+side*(4.47+dr)*cos(angle),5.77+(3.73+dr)*sin(angle)+.47*sin(PI*v),z+offset+6*v);
      };
      // Lobes leave oval skylights where the vaults meet.
      b.cloth('nacre',(u,v)=>C(jade).lerp(C(foam),u*.73+.12*cos(v*TAU*5)),shell,low?8:14,low?11:24);
      b.strand('gilt',gold,.071,v=>shell(1,v),20,6);
      for(let j=1;j<5;j++)b.strand('gilt',champagne,.031,u=>shell(u,j/5),14,4);
    }
    const y=8.98;
    b.strand('gilt',gold,.038,t=>V(x,9.48-.91*t,z+offset),5);
    b.bead('nacre',pearl,x,y-.61,z+offset,.323,.438,.323);
    b.gem(teal,x,y-1.14,z+offset,.19,.4,.19);
  }
  for(const side of sides){
    const front=z+9*side;
    for(let i=0;i<13;i++){
      const u=i/12,h=.58+.51*sin(PI*u);
      const px=x+4.43*cos(PI*u),y=6.03+3.78*sin(PI*u);
      b.turn('nacre',i%2?pink:glass,px,y,front,[[.21,-.09],[.231,.24],[.111,h*.6],[0,h]],8);
      b.bead('nacre',pearl,px,y+h,front,.098,.115,.098,null,8);
    }
    b.ring('gilt',gold,x,9.69,front,.687,.107);
    b.bead('nacre',pearl,x,9.69,front,.523,.523,.523);
    b.gem(teal,x,10.61,front,.221,.52,.221);
  }
}

function shell(b,low){
  const x=3,y=-.62,z=-59;
  b.turn('stone',mineral,x,y,z,[[0,-.231],[3.64,-.19],[3.58,.181],[2.84,.38],[1.71,.68],[.94,.86],[0,.87]],27);
  for(let i=0;i<20;i++){
    const a=i*TAU/20;
    b.bead('nacre',i%2?glass:hyacinth,x+1.81*cos(a),y+.46,z+1.81*sin(a),.43,.37,.43,null,10);
  }
  b.ring('gilt',gold,x,y+.23,z,3.32,.081,[PI/2,0,0]);
  for(const top of [false,true]){
    const shape=(u,t)=>{
      const a=(u-.5)*2.15;
      const scallop=cos(u*TAU*15);
      const radius=(.12+.88*t)*(4.13+.176*scallop+.044*cos(u*TAU*30));
      const px=sin(a)*radius;
      const span=cos(a)*radius;
      const fold=1.42*sin(t*PI)*cos(a)**2+.123*scallop*t;
      if(top)return V(x+px,y+.59+span+.31*fold,z-2.02-.57*span+fold);
      return V(x+px,y+1.01+.47*t-.59*fold,z-1.42+1.19*span);
    };
    b.cloth('nacre',(u,v)=>C(hyacinth).lerp(C(pink),v).lerp(C(pearl),.37+.26*cos(15*u*TAU)),shape,low?45:90,14);
    b.strand('gilt',champagne,.067,u=>shape(u,1),low?40:90,6);
    for(let k=1;k<15;k++){
      const a=k/15;
      b.strand('nacre',pearl,.049,t=>shape(a,t),11,5);
      const p=shape(a,.974);
      b.bead('nacre',pearl,p.x,p.y,p.z,.112,.14,.112,null,8);
    }
  }
  b.bead('nacre',0xffebf4,x,y+2.21,z,1.38,1.38,1.38,null,low?22:40);
  for(let i=0;i<11;i++){
    const a=i*TAU/11;
    b.gem(i%2?teal:hyacinth,x+1.319*cos(a),y+1.18,z+1.319*sin(a),.167,.362,.167,[.31,a,0]);
  }
  for(let i=0;i<5;i++){
    const a=(i-2)*.36;
    b.turn('nacre',glass,x+3.9*sin(a),y,z-3.32,
      [[.64,-.2],[.438,1.21],[.52,3.91],[.28,4.66],[.112,5.02],[.01,6.69-2.13*abs(a)]],12);
    b.bead('nacre',pearl,x+3.9*sin(a),y+6.32-2.13*abs(a),z-3.32,.177);
  }
}

function canyon(b,low){
  for(const [x,z,r,h] of gates){
    const path=u=>V(x-r*cos(u*PI),h*sin(PI*u)+.17*sin(u*PI*3),z+.51*sin(3*u*PI));
    b.strand('stone',mineral,1.31,path,24,10);
    for(let i=0;i<=16;i++){
      const t=i/16,p=path(t);
      const w=1.28+.53*sin(i*11.4)**2;
      b.bead('stone',i%2?0x426692:0x396f87,p.x,p.y,p.z,w*.92,1.41,w,[1.73*i,i,i*.73],9);
    }
  }
}

function chamber(b,low){
  const path=(u,v)=>{
    const x=19.3+17.3*u,a=v*PI;
    const r=5.03+.31*sin(u*TAU*3+v*4)+.187*sin(34*v+u*11);
    return V(x,-.47+6.96*sin(a)+.261*cos(u*19-v*4),28+r*cos(a));
  };
  for(const side of [0,1]){
    const angle=(u,v)=>side?1-v*(.56-.197*sin(u*TAU)**2):v*(.56-.197*sin(u*TAU)**2);
    b.cloth('stone',(u,v)=>C(mineral).lerp(C(jade),.35+.25*sin(17*u+v)),(u,v)=>path(u,angle(u,v)),38,low?11:24);
    b.strand('nacre',hyacinth,.11,u=>path(u,angle(u,1)),42,6);
  }
  for(const x of grotto){
    const k=(x-19.3)/17.3;
    b.strand('stone',0x426790,.69,v=>path(k,v),20,8);
    for(let j=0;j<=16;j++){
      const p=path(k,j/16);
      b.bead('stone',j%2?0x3d6c83:0x426692,p.x,p.y,p.z,1.29,1,1.05,[x,j,k],9);
    }
    // Upside-down bell colonies descending from the shell vault.
    for(let i=0;i<5;i++){
      const v=i*.159+.181,p=path(k,v);
      const h=.73+.47*sin(i*31+x*7)**2;
      b.turn('nacre',i%2?hyacinth:pink,p.x,p.y-1.21,p.z,[[.012,-.341*h],[.48,-.22*h],[.571,-.188*h],[.32,.201*h],[.121,.851*h]],12);
      b.bead('light',cream,p.x,p.y-1.66,p.z,.119,.141,.119,null,8);
      for(let j=0;j<5;j++){
        const a=j*TAU/5;
        const drop=.094+.29*cos(a+x*3)**2;
        b.rod('nacre',glass,V(p.x+.331*cos(a),p.y-1.29,p.z+.331*sin(a)),V(p.x+.387*cos(a),p.y-1.54-drop,p.z+.387*sin(a)),.031,.021,5);
        b.bead('nacre',pearl,p.x+.387*cos(a),p.y-1.54-drop,p.z+.387*sin(a),.087,.144,.087,null,6);
      }
    }
  }
}

function rayCourt(b,low){
  for(const [x,z,a] of court){
    const y=sandHeight(x,z),h=2.4+3.61*cos(a*3+.34)**2;
    b.turn('stone',foam,x,y,z,[[.78,-.42],[.89,.302],[.51,.69],[.32,h-.38],[.55,h],[.11,h+.084]],low?10:16);
    for(const [v,r] of [[.46,.66],[h-.37,.39]])b.ring('gilt',gold,x,y+v,z,r,.057,[PI/2,0,0],null,16);
    b.cloth('nacre',(u,v)=>C(jade).lerp(C(pink),v),(u,v)=>{
      const theta=u*TAU,r=.31+v*v*(1.2+.24*cos(6*theta));
      return V(x+r*cos(theta),y+h-.22+v+.131*cos(theta*6)*v,z+r*sin(theta));
    },low?18:30,6,true);
    b.bead('nacre',pearl,x,y+h+.58,z,.55);
  }
}

export function landmarks(parent,tide,low){
  const places=[];
  for(const [name,fn] of [['Nacre Hall',palace],['Pearl Crown',shell],['Coral Pass',canyon],
                            ['Moonbell Grotto',chamber],['Manta Gardens',rayCourt]]){
    const b=new Inlay(low);fn(b,low);
    const work=b.finish(parent,false);work.name=name;
    const sphere=new T.Box3().setFromObject(work).getBoundingSphere(new T.Sphere());
    for(const mesh of work.children){
      const mat=mesh.material;
      sunlit(mat,tide,'arcade-'+mat.userData.finish);
    }
    places.push({sphere,work});
  }
  return eye=>{
    for(const {sphere,work} of places)work.visible=sphere.distanceToPoint(eye)<(low?38:55);
  };
}
