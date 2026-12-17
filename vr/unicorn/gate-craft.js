// Carved stone jambs, the arch soffit and two rebated oak doors.
import {V} from '../cretaceous/field.js';
import {Inlay,pearl,rose,gold,champagne,teal,lake} from './ornaments.js?v=opal5';
import {gateHalf,wallHalf,postX,profile,postDepth,archY,archLevel,archSteps,courses,hingeX,hingeDepth,doorSpan,leafHalf} from './gate-plan.js?v=gate63';

const {sin,cos,PI}=Math, sides=[-1,1],horizontal=[PI/2,0,0];
const honey=0xb56a2d, oak=0x883650,blue=0x1385a0;

// Sweep a single rolled edge around each pier. On the front the outside
// corner turns back along the wall and the profile ends inside the tower.
function rolledBand(b,x,d,side,sign,y,w,h,depth,across){
  const path=[],r=.106,half=w/2,round=b.low?4:7;
  const stop=(u,v,nx,nz)=>{
    // Even out the triangle lengths at the tangents. Otherwise the
    // broad planar faces pull the normals away from the rounded corners.
    const prev=path.at(-1);
    if(prev){
      const a=u-prev[0],c=v-prev[1],run=Math.hypot(a,c);
      if(run>.095){
        const ds=.023/run;
        path.push([prev[0]+a*ds,prev[1]+c*ds,nx,nz],[u-a*ds,v-c*ds,nx,nz]);
      }
    }
    path.push([u,v,nx,nz]);
  };
  const corner=(u,v,a,delta,rad)=>{
    for(let i=0;i<=round;i++){
      const theta=a+delta*i/round,s=sin(theta),c=cos(theta);
      stop(u+rad*s,v+rad*c,s,c);
    }
  };
  stop(-half,-.054,-1,0);
  corner(-half+r,depth-r,-PI/2,PI/2,r);
  corner(half-r,depth-r,0,PI/2,r);
  if(across){
    corner(half+.071,.156,PI/2,-PI/2,-.071);
    stop(6.94-Math.abs(x),.085,0,1);
  }else stop(half,-.054,1,0);
  const shape=[[-.094,-.671],[-.036,-.624],[-.006,-.493],[.004,-.27],
    [.004,.27],[-.006,.493],[-.036,.624],[-.094,.671]];
  b.cloth('gilt',gold,(u,v)=>{
    const [a,c,nx,nz]=path[Math.round(u*(path.length-1))];
    const [radius,lift]=shape[Math.round(v*(shape.length-1))];
    return V(x+side*(a+radius*nx),y+h*lift,d+sign*(c+radius*nz));
  },path.length-1,shape.length-1);
}

// Stone shoulders support the rolled gold trim at each change in width.
function buttress(b,side,z,sign){
  const x=side*(sign===1?5.338:5.978),d=z+sign*wallHalf;
  const slice=(mat,tint,y,h,w,depth)=>b.block(mat,tint,x,y,d+sign*(depth*.5-.035),w,h,depth+.07);
  slice('stone',pearl,5.45,10.9,.588,.237);
  slice('stone',pearl,.53,1.064,.96,.449);
  slice('stone',pearl,1.224,.41,.83,.366);
  for(const [y,w,h,depth] of [[.096,1.09,.113,.516],[.84,1.097,.122,.517],[1.057,1.081,.088,.511],
    [1.48,.952,.122,.429],[7.62,.902,.122,.409],[8.2,.906,.122,.41],[8.85,.906,.122,.41],
    [9.31,.899,.122,.41],[10.767,.76,.11,.31]]){
    slice('stone',pearl,y,h*1.19,w-.131,depth-.064);
    rolledBand(b,x,d,side,sign,y,w,h,depth,sign>0&&courses.some(([level])=>level===y));
  }
  for(const k of sides)b.rod('gilt',champagne,V(x+k*.243,1.497,d+sign*.236),V(x+k*.243,10.72,d+sign*.236),.033);
  // Narrow inset flutes alternate the colours of the hall's capitals.
  for(const [y,h] of [[4.515,2.833],[10.004,.557]]){
    b.bead('enamel',lake,x,y,d+sign*.239,.172,h,.049,null,18);
    for(const k of sides)b.strand('gilt',gold,.024,
      t=>V(x+k*.176*sin(PI*t),y+h*cos(PI*t),d+sign*.256),b.low?14:24);
    b.strand('gilt',champagne,.014,t=>V(x,y+h*cos(PI*t),d+sign*(.247+.049*sin(PI*t))),24);
    for(const k of h>1?[-1,0,1]:[0]){
      const H=y+k*.538*h;
      b.bead('gilt',gold,x,H,d+sign*.294,.142,.267,.071,null,12);
      b.gem(k===0?rose:teal,x,H,d+sign*.348,.105,.209,.055);
    }
  }
  slice('stone',pearl,8.464,1.657,.772,.346);
  for(const y of [7.913,8.556,9.093]){
    b.bead('gilt',champagne,x,y,d+sign*.345,.18,.166,.069,null,12);
    b.gem(y===8.556?teal:rose,x,y,d+sign*.416,.104,.118,.046);
  }
  if(sign<0){
    // The side of the rear gate is exposed to the garden. Wrap the
    // corner with matching stone and carry each return around the end.
    b.block('stone',pearl,x,5.45,z,.82,10.9,1.184);
    for(const [y] of courses)b.block('gilt',gold,x,y,z,.861,.122,1.225);
  }
}

export function portico(b,z,sign){
  const dz=z+sign*postDepth,n=archSteps(b.low);
  for(const k of sides){
    buttress(b,k,z,sign);
    const x=postX*k;
    b.turn('stone',pearl,x,0,dz,profile,32);
    for(const [y,r,w] of [[.093,.513,.028],[.32,.512,.026],[.456,.403,.025],
      [1.014,.25,.035],[1.119,.249,.016],[3.659,.246,.019],[3.737,.241,.029],
      [4.031,.488,.034],[4.188,.511,.037],[4.237,.499,.024]]){
      b.ring('gilt',gold,x,y,dz,r,w,horizontal,null,b.low?24:40);
    }
    for(let i=0;i<11;i++){
      const a=(i-5)*PI/10;
      b.rod('nacre',pearl,V(x+.245*sin(a),1.031,dz+sign*.245*cos(a)),V(x+.235*sin(a),3.739,dz+sign*.235*cos(a)),.032,.031,8);
      b.bead('gilt',champagne,x+.365*sin(a),3.879,dz+sign*.365*cos(a),.069,.208,.048,[.643*sign*cos(a),0,-.643*sin(a)],10);
    }
    // The arch starts at the centre of the impost, on the same plane.
    for(const [r,y,mat,color] of [[.22,.222,'stone',pearl],[.074,.44,'gilt',gold],[.048,.048,'gilt',champagne]]){
      b.strand(mat,color,r,t=>{
        const a=t*PI/2,u=cos(a);
        return V(k*(gateHalf+y)*u,archY(u)+y*sin(a),dz);
      },n/2,10);
    }
    // Gem seats bite into the carved arch. Space along its full height,
    // avoiding the first stone buried in the capital and the keystone.
    for(let j=0;j<10;j++){
      const a=(j+1)*PI/22,u=cos(a),Y=archY(u)+.222*sin(a),X=k*3.022*u;
      b.bead('gilt',champagne,X,Y,dz+sign*.204,.113,.113,.053,null,12);
      b.gem(j%2?rose:teal,X,Y,dz+sign*.239,.088,.088,.061);
    }
    // Bronze edge, inset coloured line and leaf border continue down
    // both jambs from the curved reveal, passing behind the hinges.
    for(const [depth,width,tint] of [[-.417,.024,champagne],[-.319,.019,gold],[.307,.019,gold],[.426,.023,champagne]]){
      const Z=z+depth;
      b.rod('gilt',tint,V(k*gateHalf,.02,Z),V(k*gateHalf,archY(1),Z),width);
      b.strand('gilt',tint,width,t=>V(k*gateHalf*cos(t*PI/2),archY(cos(t*PI/2)),Z),n/2,6);
    }
  }
  // A single keystone covers the two mitres at the pointed apex.
  b.bead('gilt',champagne,0,7.685,dz+sign*.197,.189,.231,.074,null,18);
  b.gem(rose,0,7.685,dz+sign*.26,.123,.175,.063);
  const underline=(u,v)=>{
    const t=PI*(u-.5);
    return V((gateHalf-.014)*sin(t),archY(sin(t))-.014*cos(t),z+v);
  };
  b.cloth('enamel',0x115574,(u,v)=>underline(u,(v-.5)*.56),n,1);
  for(const k of sides){
    b.block('enamel',0x115574,k*(gateHalf-.007),2.005,z,.016,4.01,.56);
    const braid=u=>{
      const t=PI*(u-.5);
      return V((gateHalf-.038)*sin(t),archY(sin(t))-.038*cos(t),z+k*.197*cos(16*PI*u));
    };
    b.strand('gilt',champagne,.019,braid,b.low?82:144,5);
    if(k>0)for(let i=0;i<8;i++){
      const u=(i+.5)/8,t=PI*(u-.5),p=underline(u,0);
      b.bead('gilt',gold,p.x-.022*sin(t),p.y-.022*cos(t),z,.149,.073,.106,[0,0,-t],10);
      b.gem(i%2?rose:teal,p.x-.078*sin(t),p.y-.078*cos(t),z,.094,.073,.069,[0,0,-t]);
    }
    for(const m of sides)b.strand('gilt',champagne,.019,
      t=>V(k*(gateHalf-.038),4.01*t,z+m*.197*cos(6*PI*t)),b.low?34:56,5);
    for(let i=0;i<3;i++){
      const y=4.01*(i+.5)/3;
      b.bead('gilt',gold,k*(gateHalf-.033),y,z,.072,.157,.107,null,10);
      b.gem(i%2?teal:rose,k*(gateHalf-.084),y,z,.062,.107,.066);
    }
  }
}

export function doorsAt(root,low,z){
  return sides.map(side=>{
    const b=new Inlay(low), X=u=>-side*doorSpan*u;
    // Working thickness, continuous gilded edges and finished backs.
    // The hinge centre is behind the stone's inner arris. An open leaf
    // can never slice through the arch, regardless of its current angle.
    const path=u=>1-cos(u*PI/2),n=low?34:54;
    for(const k of sides)b.cloth('panel',oak,(u,v)=>{
      const q=path(u);
      return V(X(q),.048+v*(archLevel(q)-.048),k*leafHalf);
    },n,4);
    // Cut the damask from the physical panel. An even repeat across both
    // leaves keeps the petals round up to the curved shoulder of the door.
    const {p,uv}=b.piles.get('panel');
    for(let j=0;j<p.length/3;j++){
      uv[2*j]=(side*hingeX+p[3*j]) / doorSpan;
      uv[2*j+1]=p[3*j+1]*7/(4*doorSpan);
    }
    const edge=v=>leafHalf*(2*v-1);
    for(const u of [0,1])b.cloth('gilt',gold,(v,w)=>V(X(u),.048+w*(archLevel(u)-.048),edge(v)),1,1);
    for(const upper of [true,false])b.cloth('gilt',gold,(u,v)=>V(X(path(u)),upper?archLevel(path(u)):.048,edge(v)),n,1);
    // Back of the panel, stands and moving hinge barrels.
    for(const h of [.32,1.431,2.562,3.716]){
      b.turn('gilt',gold,0,h,0,[[0,-.165],[.082,-.142],[.07,-.106],[.07,.106],[.082,.142],[0,.165]],14);
      b.block('gilt',honey,X(.084),h,-.064,.45,.094,.049);
    }
    for(const k of sides){
      const relief=k*.072;
      for(const u of [.058,.923])b.rod('gilt',gold,V(X(u),.126,relief),V(X(u),archLevel(u,.213),relief),.054);
      for(const y of [.178,.723,4.161])b.block('gilt',gold,X(.5),y,relief,doorSpan*.936,.092,.062);
      // The short return over the outside stile is part of the same rail.
      b.strand('gilt',gold,.056,t=>V(X(.992*path(t)),archLevel(.992*path(t),.18),relief),n,8);
      b.rod('gilt',champagne,V(X(.987),.096,relief),V(X(.987),archLevel(.987,.161),relief),.023);
    }
    const x=X(.493);
    for(const y of [2.416,5.354]){
      const h=y<4?1.49:.79;
      b.bead('pane',y<4?blue:teal,x,y,.073,.925,h,.085,null,low?24:38);
      for(const [r,dr,depth,tint] of [[.949,.038,.072,honey],[.899,.055,.111,gold],[.812,.015,.129,champagne]]){
        b.ring('gilt',tint,x,y,depth,r,dr,null,V(1,h/.92,1),low?32:56);
      }
      // Follow the face of the lens so the fine tracery sits against glass.
      for(let j=0;j<6;j++){
        const a=j*PI/3;
        b.strand('gilt',champagne,.023,t=>{
          const R=.89*sin(t*PI),q=a+t*PI*1.61;
          return V(x+.923*R*cos(q),y+h*R*sin(q),.079+.085*Math.sqrt(1-R*R));
        },low?21:36,6);
      }
      b.bead('gilt',gold,x,y,.164,.129,.128,.046,null,12);
      b.gem(y<4?rose:pearl,x,y,.222,.085,.091,.047);
      // Flush bronze medallion on the back.
      b.bead('enamel',lake,x,y,-.052,.822,h*.89,.027,null,18);
      b.ring('gilt',gold,x,y,-.056,.833,.028,null,V(1,h/.92,1),low?24:36);
    }
    const latch=X(.855);
    b.bead('gilt',gold,latch,2.181,.113,.183,.235,.084,null,16);
    b.ring('gilt',gold,latch,1.927,.194,.193,.044,null,null,low?28:42);
    b.gem(0xffc4c2,latch,2.168,.192,.148,.165,.119);
    const door=b.finish(root,false);door.position.set(side*hingeX,0,z-hingeDepth);
    door.name=side<0?'West door':'East door';
    return door;
  });
}
