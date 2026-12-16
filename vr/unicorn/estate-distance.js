// Distant silhouettes for the royal garden. All surfaces of one stop share
// a single indexed mesh. The colours carry sun, shade and the metal glints
// so the vista can use its existing unlit material and aerial perspective.
import * as T from 'three';
import {sites,lakes,hedgerows,arches,fountainZ,gardenWalks,hedges} from './estate-plan.js?v=vista25';
import {ramp,plinth} from './garden-steps.js?v=silhouette28';

const {sin,cos,PI,hypot,ceil,max,min,abs}=Math;
const tau=2*PI,sides=[-1,1];
const pearl=0xffefe6,gold=0xf4ba58,cream=0xffeaaf,teal=0x28b5bc,rose=0xf18bae;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const radial=(a,r,y)=>V(sin(a)*r,y,cos(a)*r);
const tint=hex=>new T.Color(hex);
const palette=new Map();

function surface(){
  const xyz=[],rgb=[],index=[];
  function point(p,color,gain=1){
    let ink=color.isColor?color:palette.get(color);
    if(!ink){ink=tint(color);palette.set(color,ink)}
    xyz.push(p.x,p.y,p.z);
    rgb.push(gain*ink.r,gain*ink.g,gain*ink.b);
    return xyz.length/3-1;
  }
  // A profile may start or finish at a single pole.
  function join(a,b,closed=false){
    const n=max(a.length,b.length);
    for(let i=0;i<n-(closed?0:1);i++){
      const j=(i+1)%n;
      if(a.length>1)index.push(a[i],a[j],b[i]??b[0]);
      if(b.length>1)index.push(b[i],a[j]??a[0],b[j]);
    }
  }
  function patch(nx,ny,at){
    let last;
    for(let j=0;j<=ny;j++){
      const row=[];
      for(let i=0;i<=nx;i++)row.push(at(i/nx,j/ny,i,j));
      if(j)join(last,row);
      last=row;
    }
  }
  function turned(x,z,profile,n=8){
    let last;
    for(const [r,y,color,gain=1] of profile){
      const row=[];
      for(let i=0;i<(r?n:1);i++){
        const a=tau*i/n;
        const direct=r?.82+.246*cos(a-.77):1;
        row.push(point(V(x+r*sin(a),y,z+r*cos(a)),color,gain*direct));
      }
      if(last)join(last,row,true);
      last=row;
    }
  }
  function jewel(p,r,h,color,n=5){
    turned(p.x,p.z,[[0,p.y-h,color,.52],[r,p.y,color],[0,p.y+h,color,1.44]],n);
  }
  // Parallel transport the section along each rail, including vertical bows.
  function rail(path,n,r,pigment,facets=3){
    let last,axis;
    const tangent=V(),across=V(),p=V();
    let prev=path(0),here=prev;
    for(let i=0;i<=n;i++){
      const next=i===n?here:path((i+1)/n),row=[];
      tangent.subVectors(next,prev).normalize();
      if(!axis)axis=abs(tangent.y)>.95?V(1,0,0):V(0,1,0);
      axis.addScaledVector(tangent,-axis.dot(tangent)).normalize();
      across.crossVectors(axis,tangent);
      for(let k=0;k<facets;k++){
        const a=tau*k/facets;
        p.copy(here).addScaledVector(axis,r*cos(a)).addScaledVector(across,r*sin(a));
        row.push(point(p,pigment,.93+.3*cos(a)));
      }
      if(last)join(last,row,true);
      prev=here;here=next;last=row;
    }
  }
  function mesh(material){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(index);g.computeBoundingSphere();
    return new T.Mesh(g,material);
  }
  return {point,join,patch,turned,jewel,rail,mesh};
}

function column(b,x,z,h,r,n=6){
  b.turned(x,z,[[1.82*r,-.08,0xb49073],[1.8*r,.14,cream],[1.19*r,.39,pearl],
    [.93*r,.57,pearl],[.81*r,h-.39,pearl],[1.47*r,h-.16,pearl],[1.59*r,h,gold]],n);
}
function terrace(b,r,y,n,shadow){
  b.turned(0,0,[[r+plinth,-.24,0xb28973],[r+plinth,-.038,pearl,.74],
    [r,y,pearl],[r-.245,y,0xffe6c1],[r-.3,y,gold],[r-.39,y,pearl],
    [r*.72,y,shadow],[0,y,shadow,.89]],n);
}
function crown(b,r,y,n){
  b.turned(0,0,[[r-.03,y-.096,0xcb8b49],[r+.091,y-.036,gold],
    [r+.055,y+.085,cream],[r-.08,y+.085,cream]],n);
}

// Match the two original pavilions, including the half-bay rotation,
// fluted roof profiles, brass ribs, thin hoop at the waist and finials.
function pavilion(b,glass,low){
  const r=glass?10.15:6.1,n=glass?16:10,y=glass?5.41:3.81,h=glass?9.06:5.44;
  const slices=low?3:4,tiers=low?7:10;
  terrace(b,r+.592,.019,n*3,glass?0xefcec8:0xd5aebe);
  for(let i=0;i<n;i++){
    const a=tau*(i+.5)/n;
    const roof=(u,v)=>radial(a+tau*u/n,
      r*(.113+.91*cos(PI*v*.5))+.196*sin(PI*u)*sin(PI*v),
      y+.72+h*(.84*sin(PI*.5*v)+.16*v**5));
    const panel=tint(glass?i%2?0x6ec2d3:0x82d8d0:i%2?0x13789d:0x124e83);
    const sky=tint(glass?0xd7fafa:0x6faade),shade=tint(0);
    b.patch(slices,tiers,(u,v)=>{
      const light=.5+.5*cos(a+tau*u/n-.77),reflection=max(0,cos(2*a+u*tau*2/n+v*4))**7;
      shade.copy(panel).lerp(sky,.19*v+.22*reflection*sin(PI*v)+.115*sin(PI*u));
      return b.point(roof(u,v),shade,.58+.49*light+.22*v);
    });
    b.rail(t=>roof(.005,t),tiers,.079,gold);
    // Carry the narrow middle hoop out over the flutes. A flat circle
    // cuts in and out of the round roof between neighbouring ribs.
    const belt=.465;
    b.rail(u=>roof(u,belt).add(radial(a+tau*u/n,.048,0)),slices,.102,cream,4);
    const foot=radial(a,r,0);
    column(b,foot.x,foot.z,y,glass?.205:.184);
    b.rail(t=>radial(a+tau*t/n,r,y-1.25+1.164*sin(PI*t)),low?5:7,.144,glass?0x196453:0x177191);
    b.jewel(radial(a+PI/n,r,y+.28),.29,.3,glass?pearl:rose);
    // Leave the conservatory bays open between the actual glazing bars.
    if(glass&&i%4!==3)for(let j=1;j<4;j++){
      const q=radial(a+tau*j/(4*n),r,0);
      b.rail(t=>V(q.x,.04+t*(y-.216),q.z),1,.046,0x307266);
    }
  }
  for(const [w,e]of [[r,y],[r,y+.66],[r*1.03,y+.81],[r*.141,y+h+.72]])
    crown(b,w,e,w<2?14:n*slices);
  const top=y+h;
  b.turned(0,0,[[1.24,top+.58,gold],[1.33,top+.81,cream],[.68,top+1.09,gold],
    [.46,top+1.25,cream],[.21,top+1.91,gold],[0,top+3.18,cream]],16);
  b.jewel(V(0,top+2.69,0),.218,.432,teal,10);
  if(glass){
    for(let j=0;j<48;j++){
      const angle=j*2.4;
      if(abs(sin(angle))<.31)continue;
      const p=radial(angle,7.36+1.4*sin(j*1.31),.74);
      b.jewel(p,.93,.74,0x398950);
      p.y=1.24+.38*cos(j*3.7);
      b.jewel(p,.62,.54,[0xff78ac,0xa588e9,0xffb542,0xffefce][j%4]);
    }
  }else for(let j=0;j<3;j++){
    const x=2.3*cos(j*2.4),z=2.3*sin(j*2.4);
    b.rail(t=>V(x+sin(PI*t),.45+t*2.96,z),6,.102,gold);
    b.rail(t=>V(x-.89*t,.45+2.96*t,z),1,.116,gold);
    b.rail(t=>V(x-.89+.89*t,3.41-.36*sin(PI*t),z),4,.131,cream);
    b.jewel(V(x,.398,z),.65,.32,gold);
  }
}

const blush=[0xfb759b,0xffc88e,0xffe5d5,0xef6692,0xffabbd];
function garland(b,at,n,r,palette){
  b.rail(at,ceil(n*.63),.154,0x307048,4);
  for(let j=0;j<n;j++){
    const t=(j+.5)/n,p=at(t);
    p.z+=.117*cos(j*2.71);p.y+=.074*sin(j*1.92);
    const s=r*(.76+.13*cos(3*j)+.19*sin(8*t));
    b.jewel(p,s,s*.97,palette[j%palette.length],4);
  }
}
function roses(b,low){
  for(let j=0;j<7;j++){
    const z=12-4*j;
    for(const k of sides){
      column(b,k*2.72,z,2.92,.19);
      for(let i=0;i<5;i++){
        const a=2.6*i+k;
        b.jewel(V(k*2.72+.21*cos(a),.6+.48*i,z+.21*sin(a)),.21,.25,blush[i],4);
      }
      if(j===6)continue;
      b.rail(t=>V(k*2.72,2.97,z-4*t),1,.058,0x4e7650);
      garland(b,t=>V(k*(2.67+.12*sin(5*t)),3.23-.73*sin(PI*t),z-4*t),low?7:11,.227,blush);
    }
    garland(b,t=>V(2.72*cos(PI*t),2.86+2.38*sin(t*PI),z),low?17:23,.31,blush);
  }
}

function maze(b,low){
  for(const [a,c,w,d] of hedgerows){
    const x=a-sites[6].x,z=c-sites[6].z,len=max(w,d),side=min(w,d)*.5;
    const steps=ceil(len/(low?2.05:1.35));
    // Rounded upper corners, with lavender just outside the trimmed wall.
    // The small offsets break up the otherwise perfectly straight borders.
    const profile=[[-side-.4,.025,0x28562f],[-side-.23,.62,0xa579db],
      [-side,.26,0x1d4a32],[-side,1.36,0x3c783d],[.17-side,1.53,0x599446],
      [0,1.549,0x6b9e4b],[side-.17,1.53,0x619648],[side,1.36,0x44833a],
      [side,.26,0x215537],[side+.23,.65,0x9878c6],[side+.4,.025,0x39682e]];
    let last;
    for(let j=0;j<=steps;j++){
      const along=len*(j/steps-.5),loc=(u,h)=>V(x+(w>d?along:u),h,z+(w>d?u:along));
      const edge=j===0||j===steps;
      const row=profile.map(([off,y,col],k)=>{
        const u=off+.029*sin(j*3.4+z+x);
        const v=y+(k===1||k===9?.207:.028)*sin(7.9*j+x+k+z)-(edge&&y>1?.105:0);
        return b.point(loc(u,v),col,.86+.155*sin(5.3*along+k*.17)+.068*sin(17*j+k));
      });
      if(last)b.join(last,row);
      if(edge)b.join([b.point(loc(0,.43),0x2e6535)],row.slice(2,9));
      last=row;
    }
  }
  for(const k of sides)column(b,k*2.24,16.8,2.26,.172);
  garland(b,t=>V(2.24*cos(t*PI),2.22+1.48*sin(t*PI),16.8),18,.252,[0xc2a9ff,0xb47edd,0xfff8ec]);
  b.jewel(V(0,3.01,16.8),.29,.35,0xd5a3ff);
  b.turned(0,0,[[1.25,-.19,pearl],[1.27,.26,pearl],[.71,.38,gold],[.31,1.77,pearl],
    [.81,1.94,pearl],[.818,2.1,gold],[0,2.12,cream]],12);
  for(let j=0;j<4;j++){
    const rotation=new T.Euler(.38,j*.74,.21);
    b.rail(t=>V(.959*sin(tau*t),.959*cos(tau*t),0).applyEuler(rotation).add(V(0,2.96,0)),14,.069,gold);
  }
  b.jewel(V(0,2.96,0),.49,.49,0xffed94,9);
}

function lookout(b,low){
  terrace(b,8.8,.012,48,0xeac3c3);
  const step=t=>PI*(.25+1.5*t);
  for(let j=0;j<28;j++){
    const p=radial(step(j/27),8.65,1.33);
    column(b,p.x,p.z,1.19,.117,5);
    b.jewel(p,.147,.219,j%2?rose:teal);
    if(j%4===0)b.jewel(V(p.x,1.68,p.z),.11,.194,cream);
  }
  for(const h of [.41,.78,1.157])b.rail(t=>radial(step(t),8.65,h),low?27:54,h>1?.094:.059,gold);
  for(let j=0;j<32;j++){
    const a=tau*j/32;
    b.patch(1,4,(u,v)=>{
      const t=.05+.95*v,f=a+.21*t;
      return b.point(V(8*t*cos(f)-.08*(u-.5)*sin(f),.029,8*t*sin(f)+.08*(u-.5)*cos(f)),gold);
    });
    b.jewel(radial(a,7.4,.035),.257,.027,j%2?rose:teal,4);
  }
}
function bells(b,low){
  for(let j=0;j<7;j++){
    const a=(j-3)*.491,h=2.56+.85*cos(1.16*a),x=4.7*sin(a),z=1.43-4.81*cos(a);
    b.rail(u=>V(x+.17*sin(u*tau),h*sin(PI*u*.675),z+1.03*u*u),9,.102,0x28694d);
    for(let j=0;j<4;j++){
      const t=2.4*j;
      b.jewel(V(x+.29*sin(t),.47+.29*j,z+.29*cos(t)),.216,.58,0x60a568);
    }
    b.jewel(V(x,.057,z),.327,.247,cream);
    const k=1.22-.47*j/7,y=h*sin(.675*PI);
    const color=tint(0xa88bff).lerp(tint(0x07bfde),j/7);
    b.turned(x,z+1.03,[[0,y,color],[.38*k,y-.255*k,color,1.25],[.43*k,y-.55*k,color],
      [.67*k,y-.86*k,color],[.655*k,y-.91*k,cream],[0,y-.77*k,color,.42]],low?6:9);
    b.jewel(V(x,y-.933*k,z+1.03),.124*k,.124*k,gold);
  }
}

function pond(b,[,,rx,rz],dusk,low){
  // At this distance the near garden has already culled the lily pads
  // and ripples. Retain a few broad bands of reflected light on the water.
  const deep=tint(dusk?0x243b72:0x1b9e9e),sky=tint(dusk?0x8c9ed1:0x8ce7e1);
  const color=tint(0),count=low?10:16,steps=low?16:24;
  let last;
  // Follow horizontal slices of the ellipse. Long dashes of light then
  // read as ripples, without radial streaks converging on the centre.
  for(let j=0;j<=steps;j++){
    const angle=PI*(j/steps-.5),z=rz*sin(angle),row=[];
    const end=!j||j===steps;
    for(let i=0;i<=(end?0:count);i++){
      const x=end?0:rx*cos(angle)*(2*i/count-1);
      const r=(x/rx)**2+(z/rz)**2;
      const wave=.061*sin(1.57*z+.135*x)+.054*cos(.58*z-.41*x);
      const flash=.25*max(0,sin(2.52*z+.24*x+.77*sin(.53*x)))**12;
      color.copy(deep).lerp(sky,.119+.29*r+wave+flash);
      const shade=abs(x+.44)<2.31&&(!dusk||z>1.68)?.66:1;
      row.push(b.point(V(x,0,z),color,shade));
    }
    if(last)b.join(last,row);last=row;
  }
  const start=dusk?2:-20.25,end=dusk?18.08:20.25,w=dusk?2.29:2.01,spans=dusk?6:14;
  const width=(end-start)/spans;
  b.patch(2,spans*4,(u,v,i,j)=>b.point(V(w*(2*u-1),.172,start+(end-start)*v),
    j%2?0xe4a47c:0xd19279,i===1?1.02:.84));
  for(const s of dusk?[1]:sides){
    const lip=s<0?start:end;
    b.patch(1,1,(u,v)=>b.point(V(w*(2*u-1),.172-.138*v,lip+s*v*ramp),0xd38f71));
  }
  for(const k of sides){
    const x=k*w;
    b.rail(t=>V(x,.18,start+t*(end-start)),1,.107,cream,4);
    b.rail(t=>V(x,.982,start+t*(end-start)),1,.092,teal,4);
    for(let j=0;j<=spans;j++){
      const z=start+j*width;
      b.turned(x,z,[[.142,-.63,pearl,.49],[.09,.94,pearl],[.126,1.07,gold],
        [.092,1.22,dusk?0xcaffff:0xffe998],[0,1.39,cream]],5);
      if(j===spans)continue;
      for(const s of sides){
        b.patch(5,1,(u,v)=>b.point(V(x,.58+s*.337*sin(PI*u)+.081*(v-.5),z+width*u),gold));
      }
      b.jewel(V(x,.58,z+.5*width),.088,.157,dusk?0x8baaff:rose,4);
    }
  }
}

// Distant view of the circular court and three trailheads. Keep the
// small duotone inlays visible from the far end of the main avenue.
export function distantCourt(parent,material){
  const b=surface();
  b.turned(0,fountainZ,[[.02,-11,0x93608a],[8,-7,0xcf9395],[14.76,-1.05,pearl],
    [15,-.12,gold],[14.94,-.02,0x789f3e],[0,-.02,0x5a9c2d]],44);
  b.turned(0,fountainZ,[[4.95,.045,gold],[4.79,.045,pearl],[2.35,.045,pearl],[2.23,.082,rose],
    [2.23,.61,pearl],[2.28,.69,gold],[2.11,.69,pearl],[2,.62,teal],[0,.62,teal]],32);
  b.turned(0,fountainZ,[[.82,.58,rose],[.37,1.26,cream],[.95,1.59,pearl],[.9,1.73,gold],[0,1.73,teal]],20);
  b.jewel(V(0,2.41,fountainZ),.37,.75,rose,8);
  for(let i=0;i<10;i++){
    const a=i*tau/10;
    b.rail(u=>radial(a,.48+u*1.48,1.65+2.76*u-3.79*u*u).add(V(0,0,fountainZ)),9,.059,0xb8f8ff);
  }
  for(const [i,[x,z,yaw]] of arches.entries()){
    const d=hypot(x,z-fountainZ),a=Math.atan2(x,fountainZ-z);
    b.patch(1,1,(u,v)=>{
      const r=4.81+v*(d-4.51),w=(u-.5)*2.6;
      return b.point(V(r*sin(a)+w*cos(a),.021,fountainZ-r*cos(a)+w*sin(a)),pearl);
    });
    const at=(u,h)=>V(x+u*cos(yaw),h,z-u*sin(yaw));
    for(const k of sides){
      const p=at(k*1.69,0);
      column(b,p.x,p.z,3.09,.241);
      b.jewel(at(k*1.69,3.44),.244,.56,cream);
    }
    const arch=u=>3.02+1.44*sin(PI*u);
    b.rail(u=>at(3.33*(u-.5),arch(u)),14,.21,pearl,5);
    b.jewel(at(0,4.57),.42,.51,gold);
    b.patch(9,1,(u,v)=>b.point(at(3.32*(u-.5),arch(u)*v),[0x56afb8,0x86c0ec,0x5869cd][i],.62+u*v));
  }
  for(const [j,walk] of gardenWalks.entries()){
    const path=new T.CatmullRomCurve3(walk.map(([x,z])=>V(x,.024+j*.001,z)));
    b.patch(1,19,(u,v)=>{
      const n=path.getTangent(v).cross(V(0,1,0));
      return b.point(path.getPoint(v).addScaledVector(n,2.03*u-1.015),pearl);
    });
  }
  for(const [x,z,h,yaw=0] of hedges){
    b.turned(x,z,[[.29,-.08,0x6d3c43],[.17,h*.75,0x804755]],5);
    for(let j=0;j<8;j++){
      const a=j*2.4+yaw,r=.24*h*Math.sqrt(j),top=h*(.92-.043*j);
      const w=h*(.38+.071*sin(j*1.79)),tint=j%3?0xff94aa:0xffbcc9;
      b.turned(x+r*sin(a),z+r*cos(a),[[0,top-h*.31,0xa94464],[w,top-.06*h,tint,.91],
        [.83*w,top+.059*h,tint],[0,top+.17*h,0xffdfdd]],6);
    }
  }
  const mesh=b.mesh(material);mesh.name='Distant fountain and garden gates';
  parent.add(mesh);
  return (eye,reach=Infinity)=>{
    const d=hypot(eye.x,eye.z+40,eye.y>75?eye.y:0);
    mesh.visible=d>=110&&d<=reach+28;
  };
}

export function distantLandmarks(root,low,material){
  const groups=[];
  function build(i,draw,water=false){
    const site=sites[i],b=surface();
    draw(b);
    const mesh=b.mesh(material);
    mesh.name='Distant '+site.title;
    mesh.position.set(site.x,water?-.072:0,site.z);
    mesh.visible=false;
    root.add(mesh);
    const distance=i===1?(low?52:70):water?(low?72:103):(low?72:105);
    // The near test uses the base of the landmark, but the last
    // visible point can be a whole pond radius closer to the guest.
    const {center,radius}=mesh.geometry.boundingSphere;
    groups.push({mesh,water,distance,extent:center.length()+radius});
  }
  build(1,b=>roses(b,low));
  build(3,b=>pond(b,lakes[0],false,low),true);
  build(4,b=>pavilion(b,true,low));
  build(5,b=>bells(b,low));
  build(6,b=>maze(b,low));
  build(7,b=>pavilion(b,false,low));
  build(8,b=>pond(b,lakes[1],true,low),true);
  build(9,b=>lookout(b,low));
  // Water uses horizontal distance in estate-water. The other thresholds
  // include eye height, as in estate-features, even in an overhead view.
  return (eye,reach=Infinity)=>{
    for(const {mesh,water,distance,extent} of groups){
      const {x,z}=mesh.position;
      const d=water?hypot(eye.x-x,eye.z-z):mesh.position.distanceTo(eye);
      mesh.visible=d>=distance&&d<=reach+extent;
    }
  };
}
