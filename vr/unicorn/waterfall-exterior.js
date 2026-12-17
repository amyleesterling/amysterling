// Carved bays around the gatehouse, the high belfry, three sets of
// stairs and the long viaduct lifted above the lake.
import * as T from 'three';
import {V,half,tau,bay,arch,shaft,lamp,rail,rosette,pearl,gold,champagne,alabaster,
        rose,brass,sea,ink,teal,haze,swirl} from './waterfall-stone.js?v=falls48';
import {hall,terrace,summit,bridgeLevel,archEnd,front} from './waterfall-plan.js?v=falls48';
const {PI,abs,cos,sin,pow}=Math;

// The last couple of rows flare at the eave. In section the teal roofs
// have a slim, almost straight taper, like the spires in the painted view.
export function spire(b,x,y,z,r,h,dome=false,sides=8){
  const rot=PI/sides;
  const N=dome?24:sides;
  const point=(a,v)=>{
    const f=dome?Math.sqrt(1-v*v):.72*pow(1-v,1.46)+.285*(1-v)+.164*pow(1-v,15);
    return V(x+r*f*sin(a),y+v*h,z+r*f*cos(a));
  };
  const roof=new T.Color(0x09798a),sun=new T.Color(0x27c2c1),shadow=new T.Color(0x05283f),wash=new T.Color();
  b.cloth('slate',(u,v)=>wash.copy(shadow).lerp(roof,.46+.52*v).lerp(sun,dome?.28*v:.143*v),
    (u,v)=>point(u*tau+rot,v),N,dome?13:9,true);
  const radius=r*(dome?1:1.17);
  b.turn('gilt',gold,x,y,z,[[.01,-.11],[.97,-.11],[1,.011],[1,.064],[.98,.09]],N,V(radius,r*.61,radius),[0,rot,0]);
  for(let i=0;i<sides;i++){
    const a=rot+i*tau/sides;
    b.strand('gilt',gold,Math.max(.031,.0162*r),v=>point(a,v),dome?11:9,4);
    if(r>2.2){
      const p=point(a,.01);
      b.turn('gilt',gold,p.x,y,p.z,[[.088,.08],[.077,.21],[.122,.38],[.02,.79]],7);
    }
  }
  const k=Math.min(1.37,.36+.22*r);
  b.turn('gilt',gold,x,y+h,z,[[.265,-.44],[.21,-.06],[.26,.05],[.35,.38],[.107,.67],[.047,1.39],[.009,1.83]],10,V(k,k,k));
  if(r>1.38){
    b.rod('gilt',champagne,V(x-k*.43,y+h+k*1.19,z),V(x+k*.43,y+h+k*1.19,z),k*.047);
    b.gem(swirl,x,y+h+.33*k,z,.316*k,.37*k);
  }
}
function windowBay(b,pt,w,h,bright=false){
  const m=bright?'light':'pane',tint=bright?0xffc981:0x1f5870;
  const lip=u=>h-w*.67+w*.67*Math.sqrt(1-(2*u-1)**2);
  b.cloth(m,tint,(u,v)=>pt(w*(u-.5),lip(u)*v,.035),10,1);
  if(w>.73){
    b.strand('gilt',champagne,.049,u=>pt(w*(u-.5),lip(u),.061),11,4);
    for(const i of [-.5,0,.5])b.rod('gilt',gold,pt(i*w,0,.07),pt(i*w,lip(i+.5),.065),.034,.034,5);
    b.rod('gilt',gold,pt(-w/2,h*.57,.078),pt(w/2,h*.57,.078),.033,.033,5);
  }
}
function tower(b,x,y,z,r,h,roof,style=0,sides=8){
  const scale=V(r,1,r),rot=[0,PI/sides,0];
  const cornice=(mat,t,prof)=>b.turn(mat,t,x,y,z,prof,sides,scale,rot);
  cornice('stone',alabaster,[[1,0],[1,h*.52],[.956,h*.55],[.956,h-.66],[1.06,h-.15],[1.08,h]]);
  cornice('gilt',gold,[[1,h*.51],[1.012,h*.516],[1.025,h*.536],[.982,h*.55]]);
  cornice('gilt',gold,[[.97,h-.59],[1,h-.57],[1.116,h-.26],[1.12,h-.17],[1.075,h-.09]]);
  if(r>1.69){
    const face=cos(PI/sides),w=r*sin(PI/sides);
    for(let i=0;i<sides;i++){
      const a=tau*i/sides,c=cos(a),s=sin(a);
      const pt=bay(x+r*.957*face*s,y+h*.59,z+r*.957*face*c,a);
      windowBay(b,pt,w*1.13,h*.338,style===2&&i%3!==2);
      const p=pt(w,-h*.29,.015);
      b.rod('stone',pearl,p,pt(w,h*.317,-.01),r*.086,r*.061,6);
      if(i%2||r<=2.61)continue;
      b.rod('stone',pearl,pt(w,h*.306),pt(w,h*.42),r*.13,r*.123,7);
      b.rod('gilt',gold,pt(w,h*.424),pt(w,.42*h+r*.56),r*.152,.008,7);
    }
  }
  spire(b,x,y+h,z,r*(style===1?1.125:.997),roof,style===1,sides);
}

function frontWall(b){
  // Tall central gate. Its arch is open all the way through to the hall.
  const z=-19.21;
  for(const s of [-1,1]){
    b.block('stone',alabaster,s*7,hall+7.273,z,6.02,14.546,.65);
    b.block('stone',pearl,s*4.4,hall+3,z+.17,.8,6.3,1.14);
    for(const x of [4.28,5.27,9.15])shaft(b,s*x,hall,z+.636,6.56,.374,true);
    for(const [y,h,w,d,c] of [[hall+.38,.72,5.827,1.14,pearl],[hall+6.56,.43,6.54,1.43,pearl],[hall+6.73,.137,6.9,1.48,gold]]){
      b.block(c===gold?'gilt':'stone',c,s*7.21,y,z,w,h,d);
    }
    for(const x of [4.86,6.73,8.6])windowBay(b,bay(s*x,10.97,-18.871),1.27,4.37);
    // A double colonnade opens into each side room.
    for(const [x,w] of [[14.575,9.31],[28.99,4.06]])b.block('stone',alabaster,x*s,hall+5.795,z,w,11.59,.68);
    arch(b,23.03*s,hall+5.66,z,3.82,3.67,5.93,.68);
    for(const x of [19.63,26.45]){
      shaft(b,x*s,hall,z+.5,5.69,.44,true);
      lamp(b,x*s,hall+6.089,z+1.06,.97);
    }
    for(const [d,y,h,col] of [[1.33,13.61,.42,pearl],[1.61,13.946,.172,gold],[1.53,14.16,.248,pearl]]){
      b.block(col===gold?'gilt':'stone',col,20.52*s,y,z,21.5,h,d);
    }
  }
  arch(b,0,hall+6.58,z,4,4.08,7.966,.65,0,alabaster,false);
  for(const [r,h,d,radius,mat,col] of [
    [3.978,4.08,.28,.17,'gilt',gold],[4.28,4.425,.52,.33,'stone',pearl],
    [4.66,4.82,.694,.13,'gilt',gold],[4.84,4.955,.685,.135,'stone',alabaster]
  ])b.strand(mat,col,radius,v=>{
    const a=PI*(v-.5);
    return V(r*sin(a),hall+6.58+h*cos(a)*(1+.13*(1-abs(sin(a)))),z+d);
  },32,7);
  for(const [h,d,tint] of [[16.87,.924,pearl],[17.2,1.17,gold],[17.37,1.59,pearl]]){
    b.block(tint===gold?'gilt':'stone',tint,0,h,z,20.61,.264,d);
  }
  b.block('stone',pearl,0,18.41,-25.15,15,2.34,12.92);
  // The gable and its rose. The glass sits proud of the wall.
  for(const q of [-1,1]){
    b.cloth('stone',alabaster,(u,v)=>V(q*7.42*u,19.46+v*(1-u)*6.98,-18.69),1,1);
    for(const [add,rad,col] of [[0,.37,pearl],[.24,.134,gold]]){
      b.rod(col===gold?'gilt':'stone',col,V(q*7.57,19.33+add,-18.41),V(0,26.43+add,-18.41),rad,rad,8);
    }
  }
  b.bead('pane',ink,0,18.85,-18.67,3.52,3.52,.25,undefined,26);
  b.ring('stone',pearl,0,18.85,-18.41,3.654,.221,undefined,undefined,48);
  rosette(b,V(0,18.85,-18.358),3.41,false,12,0x139ea7);
  for(let j=0;j<12;j++){
    const a=tau*j/12;
    b.gem(j%3?teal:rose,3.4*sin(a),18.85+3.4*cos(a),-18.269,.152,.183,.194);
  }
}
function ridge(b,x,z,y,width,length,rise){
  for(const s of [-1,1]){
    b.cloth('slate',sea,(u,v)=>V(x+s*width*.5*(1-v),y+v*rise,z+(u-.5)*length),14,8);
    b.block('gilt',gold,x+s*width*.5,y,z,.19,.15,length+.14);
    for(const a of [-1,1]){
      b.cloth('slate',sea,(u,v)=>V(x+s*width*.5*(1-v)*u,y+v*rise,z+length*.5*a),3,6);
      b.rod('gilt',gold,V(x+s*width*.5,y,z+a*length*.5),V(x,y+rise,z+a*length*.5),.103);
    }
  }
  b.block('gilt',gold,x,y+rise,z,.168,.15,length);
}

function skyline(b){
  // Stepped massing on both sides of the central needle.
  ridge(b,0,-32.09,17.69,20.5,25,7.51);
  for(const s of [-1,1]){
    ridge(b,20.59*s,-28.65,14.47,21.63,19.64,4.3);
    tower(b,11.94*s,.02,-17,4.4,23.4,13.63,0,8);
    tower(b,28.9*s,0,-17,1.64,13.72,7.01,2);
    tower(b,24.6*s,14.26,-27.93,5.14,5.11,3.85,1,16);
    tower(b,20.48*s,13.5,-37.2,3.31,12.16,12.88);
    tower(b,7.73*s,16.7,-30.73,2.86,12.68,8.08,2);
    tower(b,32.33*s,-5,-37.8,2.82,18.51,10.46);
    tower(b,35.5*s,-8.4,-26.13,3.27,15.13,5.23,1,12);
  }
  tower(b,0,17.33,-34.27,6.93,18.82,20.81,0,8);
  for(const x of [-5.42,5.42])tower(b,x,22.91,-29.66,1.27,11.76,6.44);
}

function bridge(b){
  const intervals=6,w=(archEnd-front)/intervals;
  const road=(u,v,y=0)=>{
    const z=front+v*(archEnd-front);
    return V((u-.5)*8.8,bridgeLevel(z)+y,z);
  };
  b.cloth('stone',alabaster,(u,v)=>road(1-u,v),6,60);
  for(const s of [-1,1]){
    const x=s*4.23;
    b.cloth('stone',pearl,(u,v)=>V(s*4.4,bridgeLevel(front+u*54)-v*.98,front+u*54),60,1);
    for(const [dx,y,r,col] of [[.18,-.21,.102,gold],[.095,-.78,.23,pearl],[.14,-.97,.061,gold]]){
      b.strand(col===gold?'gilt':'stone',col,r,v=>V(x+dx*s,bridgeLevel(front+v*54)+y,front+v*54),42,6);
    }
    for(const [d,wid,y,tint] of [[3.12,.39,.004,sea],[2.87,.091,.01,gold],[3.4,.104,.01,gold],[2.64,.024,.01,brass],[.24,.023,.006,gold]]){
      b.cloth(tint===sea?'enamel':'gilt',tint,(u,v)=>V(s*d+wid*(.5-u),bridgeLevel(front+54*v)+y,front+54*v),1,60);
    }
    for(let j=0;j<intervals;j++){
      const z=front+j*w;
      rail(b,V(s*3.947,bridgeLevel(z),z),V(s*3.947,bridgeLevel(z+w),z+w),1.008,2.29);
      b.block('stone',pearl,s*3.95,bridgeLevel(z)+.709,z,.651,1.44,.649);
      b.block('gilt',gold,s*3.95,bridgeLevel(z)+1.438,z,.749,.092,.749);
      lamp(b,s*3.95,bridgeLevel(z)+1.478,z,1.39);
    }
  }
  for(let j=0;j<=intervals;j++){
    const z=front+j*w,y=bridgeLevel(z);
    b.block('stone',0xb5b1b1,0,(y-44)/2,z,8.14,44+y,1.71);
    if(j<intervals){
      const span=bridgeLevel(z+w/2);
      // All the way through the arch one can see the other side of the lake.
      arch(b,0,span-6.7,z+w/2,3.667,4.493,6.164,8.19,half,0xeadcda);
      for(const s of [-1,1]){
        b.block('stone',0xe6d2ca,s*4.13,(y-45)*.5,z,1,44+y,1.82);
        b.block('gilt',gold,s*4.13,y-6.41,z,1.14,.27,2.02);
      }
    }
  }
  for(let i=0;i<12;i++){
    const z=front+(i+.5)*4.5,h=bridgeLevel(z);
    const a=Math.atan((bridgeLevel(z-.28)-bridgeLevel(z+.28))/.56);
    for(const s of [-1,1]){
      const d=s*3.119;
      b.block('gilt',champagne,d,h+.024,z,.215,.031,.215,[a,PI/4,0]);
    }
    b.block('gilt',gold,0,h+.03,z,.72,.037,.72,[a,PI/4,0]);
    b.block('enamel',i%2?sea:rose,0,h+.048,z,.592,.018,.592,[a,PI/4,0]);
  }
}

// Treads at the midpoint of the smooth walkable elevation field keep
// the sole of a virtual shoe within half a riser at every point.
function stairs(b,p,q,w,n){
  const dx=q.x-p.x,dz=q.z-p.z,h=(q.y-p.y)/n,d=Math.hypot(dx,dz)/n;
  const yaw=Math.atan2(-dx,-dz),off=V(cos(yaw),0,-sin(yaw));
  const point=t=>p.clone().lerp(q,t/n);
  for(let j=0;j<n;j++){
    const c=point(j+.5);
    b.block('stone',alabaster,c.x,(c.y+p.y-1)*.5,c.z,w,c.y-p.y+1,d+.002,[0,yaw,0]);
    for(const [u,col,rad] of [[.01,gold,.017],[.13,haze,.014]]){
      const edge=point(j+u);
      b.block(col===gold?'gilt':'stone',col,edge.x,c.y-(u<.1?.024:h*.46),edge.z,w+.018,rad*2,.065,[0,yaw,0]);
    }
    if(w>10){
      b.block('velvet',0xbe305c,c.x,c.y-h*.465,c.z,4.85,h+.049,d+.08);
      for(const s of [-1,1]){
        b.block('silk',gold,c.x+s*2.148,c.y+.019,c.z,.121,.03,d+.086);
        b.block('silk',gold,c.x+s*2.316,c.y+.018,c.z,.035,.03,d+.086);
      }
    }
  }
  for(const s of [-1,1]){
    const a=p.clone().addScaledVector(off,s*(w*.5-.15)),c=q.clone().addScaledVector(off,s*(w*.5-.15));
    rail(b,a,c,1.036,1.47,true);
    b.rod('stone',pearl,a,c,.174,.174,8);
  }
}
function walks(b){
  stairs(b,V(0,0,-12),V(0,hall,-19),14.88,16);
  for(const s of [-1,1]){
    stairs(b,V(23*s,0,-12),V(23*s,hall,-19),8,16);
    stairs(b,V(16*s,hall,-38),V(16*s,terrace,-50),7.46,36);
    stairs(b,V(12.27*s,terrace,-53.5),V(6.36*s,summit,-53.5),7.02,26);
    b.block('stone',alabaster,16*s,terrace-1,-53.5,7.46,2,7);
    b.block('stone',haze,16*s,terrace*.5-5,-53.5,6.69,terrace+6,6.32);
    rail(b,V(s*19.72,terrace,-50),V(s*19.72,terrace,-56.89),1.04,1.75);
    rail(b,V(s*19.72,terrace,-56.89),V(s*12.24,terrace,-56.89),1.04,1.75);
    // The inner quarter-turn overlooks the lake.
    b.block('stone',alabaster,16*s,terrace+2.41,-55.69,5.43,4.82,.51);
    rosette(b,V(16*s,terrace+2.61,-55.33),1.785,false,7);
    lamp(b,16*s,terrace+4.81,-55.69,1.63);
    for(const x of [20.25,29.75])for(const z of [-12,6.38]){
      shaft(b,x*s,0,z,2.12,.427);lamp(b,x*s,2.12,z,1.22);
    }
    for(const [x,z,w,d] of [[17.7,-15.5,2.62,7],[29,-15.5,4,7],[12.61,-15.61,9.65,6.87]])
      b.block('stone',pearl,x*s,.592,z,w,4.16,d);
  }
}

export function exterior(parent,atelier){
  const {make,finish}=atelier;
  const approach=make();bridge(approach);const crossing=finish(parent,approach,'The six arches of Waterfall Bridge');
  const towers=make();skyline(towers);const spires=finish(parent,towers,'The copper spires of Wildrose');
  const gate=make();frontWall(gate);const doors=finish(parent,gate,'The rose above the gate');
  const steps=make();walks(steps);finish(parent,steps,'Rose steps and belfry stair');
  return {crossing,spires,doors};
}
