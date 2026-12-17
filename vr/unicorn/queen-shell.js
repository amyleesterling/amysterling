// A single melon-shaped carapace with a continuous smiling aperture. The
// pink face, lower apron and scalloped mantle meet on this same profile.
import {V,C,PI,TAU,cos,sin,abs,max,sqrt,hypot,s,clamp,lerp,sides,finish,
  ruby,wine,orange,peach,ivory,milk,pink,rose} from './queen-form.js?v=queen60';
const {enamel,iris,mouth,lip}=finish;
const R=434,H=322,Y=478,D=353;
const axial=y=>sqrt(max(0,1-((y-Y)/H)**2));
const rise=(x,y)=>max(0,1-(x/R)**2-((y-Y)/H)**2);
const bell=(x,y)=>Math.exp(-x*x-y*y);
const smileLine=x=>306+124*(x/383)**4+19*bell((abs(x)-132)/57,0)-24*bell((abs(x)-221)/83,0);
const faceLine=(x,y)=>y-smileLine(x);
function ripple(x,y){
  // Three rounded apron segments. The curve of each plate is continuous
  // with the breast and fades into the flanks at both corners.
  if(y>374||abs(x)>265)return 0;
  let ring=0;
  for(let j=0;j<3;j++){
    const w=92+29*j,u=x/w,edge=1-s(abs(u),.689,1.257);
    const h=y-166-45*j-21*u*u;
    ring+=edge*(s(h,-3,22)-s(h,22,49)-.39*bell(h/13,0));
  }
  return ring;
}
function front(x,y){
  const r=rise(x,y);
  const cheek=bell((abs(x)-211)/126,(y-393)/94);
  const fold=faceLine(x,y);
  const lobe=46*s(fold,-21,32)*(1-s(fold,61,152));
  return D*r**.454+s(r,0,.17)*(72*cheek+36*bell(x/357,(y-491)/198)+lobe+17*ripple(x,y));
}
const shell=(x,y,near=true)=>{
  const face=near?s(415-abs(x),-27,176):0;
  const u=y-11*sin(x*.009)**2;
  const fold=faceLine(x,y);
  const c=peach.clone().lerp(ivory,.343+.378*face);
  if(near)c.lerp(C(0xff533f),.867*bell((abs(x)-208)/74,(y-401)/52));
  c.lerp(orange,s(u,443,543)*(.942-.13*face))
   .lerp(rose,s(u,475,593)).lerp(ruby,s(u,542,649))
   .lerp(wine,.22*s(u,714,805));
  const seam=near?.937+.156*ripple(x,y)-.391*bell(fold/21,0)*(1-s(abs(x),291,391)):1;
  return c.multiplyScalar((.664+.352*s(y,222,483))*seam*(near?1:.916));
};
const lipCurve=a=>{
  const k=cos(a);
  const x=73.8*sin(a)*(1-.101*max(0,-k)**.917);
  const y=481-16*abs(k)**1.638-107*max(0,-k)**1.198;
  return V(x,y,front(x,y)+.87);
};
const jawBlend=(x,y)=>s(179-abs(x),33,108)*s(y,277,371)*(1-s(y,451,526));
function apron(b,jaw){
  const n=b.low?84:128,m=b.low?34:49;
  b.sheet(jaw,enamel,n,m+Math.ceil(n*.125),(u,v)=>{
    const a=TAU*u;
    const seam=m/(m+Math.ceil(n*.125));
    if(v<=seam+1e-6){
      const f=v/seam,t=sin(f*PI*.5);
      const p=lipCurve(a).lerp(V(R*sin(a),Y+H*cos(a),0),t);
      const {x,y}=p;
      p.z=front(x,y)+(.87+3.14*sin(21*f))*(1-s(f,.002,.081));
      const c=shell(x,y).lerp(orange,.249*(1-s(f,0,.041)));
      return [p,c,[x*.003,y*.003],jawBlend(x,y)];
    }
    const f=(v-seam)/(1-seam),t=cos(f*PI*.5);
    const x=R*sin(a)*t,y=Y+H*cos(a)*t;
    const ridge=(4.41*cos(9*a)+2.17*cos(18*a))*sin(f*PI);
    const z=-D*1.044*(1-t*t)**.491+ridge;
    return [V(x,y,z),shell(x,y,false).multiplyScalar(.94+.013*ridge),[x*.003,y*.003],0];
  },true);
  // Set the throat behind the lower lip and tuck the tongue inside it.
  b.sheet(jaw,mouth,n,6,(u,v)=>{
    const p=lipCurve(u*TAU).lerp(V(0,422,315),v);
    p.z-=31*sin(PI*v);
    const c=C(0x42091a).lerp(C(0xa61a22),s(481-p.y,0,173));
    return [p,c,[u,v],jawBlend(p.x,p.y)];
  },true,true);
  b.sheet(jaw,lip,b.low?28:44,9,(u,v)=>{
    const ray=PI+(1-2*u)*.828;
    const p=lipCurve(ray);
    const w=sin(PI*u);
    p.y=lerp(p.y,407+18*w**.57-6.7*w**8,v);
    p.x*=1-.078*v;
    p.z=front(p.x,p.y)-1-31*v+8*sin(PI*v)*w;
    const c=C(0xbd2344).lerp(pink,.131+.71*w**.59*sin(PI*v)**.843);
    return [p,c,[u,v],jawBlend(p.x,p.y)];
  },false);
}
function mantle(b){
  // Double rolled edge wrapping continuously from eye to eye around the
  // back. A short bright lip catches the light above a shaded recess.
  const profile=[[677,-12],[617,4],[576,11],[543,22],[530,33],[523,41],[517,43],
    [512,32],[501,14],[488,14],[481,29],[473,36],[462,33],[447,27],[427,13],[393,-12]];
  const span=.791;
  const point=(a,y,d)=>{
    const r=axial(y);
    const x=sin(a)*R*r;
    const z=cos(a)>0?front(x,y):-D*1.044*abs(cos(a)*r)**.982;
    return V(x+d*sin(a),y,z+d*cos(a));
  };
  const at=(u,i)=>{
    const a=span+u*(TAU-2*span);
    const f=s(Math.min(u,1-u),0,.051);
    const [h,d]=profile[i];
    const amp=s(h,407,477)*(1-s(h,531,656));
    const y=h+amp*(11.4*cos(19*a)+4.1*cos(31*a))-44*amp*(1-s(Math.min(u,1-u),0,.037));
    return point(a,y,d*f-5*(1-f));
  };
  b.sheet(b.body,enamel,b.low?91:145,profile.length-1,(u,t)=>{
    const i=Math.round(t*(profile.length-1)),p=at(u,i);
    const c=shell(p.x,p.y,p.z>0);
    const rim=s(t,.094,.31)*(1-s(t,.759,.931))*s(Math.min(u,1-u),0,.043);
    c.lerp(orange,.724*rim).lerp(peach,.56*s(t,.29,.393)*rim);
    return [p,c.multiplyScalar(1-.647*bell((t-.547)/.106,0)*rim),[u*5,t]];
  },false,true);
  // A strand of seed pearls along the back of the carapace.
  for(let i=0;i<37;i++){
    const a=1.198+(TAU-2.396)*i/36;
    b.pearl(b.body,point(a,635+17*cos(a*6),5),i%3?6:11.3);
  }
}
function face(b,side){
  const o=b.body,cx=side*192,cy=534;
  const rx=104,ry=101;
  const plane=(x,y,bias=0)=>{
    const X=cx+rx*x,Y=cy+ry*y;
    const r=1-x*x-y*y;
    const bare=front(X,Y);
    const seat=lerp(bare,336-21*x*side-18*y,s(r,0,.783));
    return V(X,Y,seat+3+max(0,r)*67+Math.min(0,r)*11+bias);
  };
  // The iris chart is independent of tessellation. The rim shares
  // positions with both lids from the outer corner to the inner one.
  const a=b.low?36:51,m=b.low?11:15;
  b.sheet(o,iris,a,m,(u,v)=>{
    const t=TAU*u,r=sin(v*PI*.5),x=sin(t)*r,y=cos(t)*r;
    const p=plane(x,y);
    return [p,milk,[.5+.5*(x+side*.044),.5-.5*(y+.031)]];
  },true);
  for(const sign of sides){
    b.sheet(o,enamel,b.low?21:36,7,(u,v)=>{
      const a=PI*(u-.5);
      const pose=k=>{
        const edge=sign*(1.121-.187*v);
        const h=lerp(edge,.016+.128*cos(a),v*k);
        const x=sin(a)*(1.042-.043*v),y=h*cos(a);
        // Allow for the varying radius of the cheek as the lid slides.
        // Even the half-closed pose clears the sapphire dome.
        const depth=2.13+1.74*v+cos(a)*(1.81*sin(PI*v)+36*k*(1-k));
        return plane(x,y,depth);
      };
      const p=pose(0),c=sign===1?orange.clone().lerp(ruby,.481):peach.clone().lerp(ivory,.64);
      c.lerp(C(0x451121),s(v,.664,.965));
      return [p,c,[u,v],1,pose(1),pose(.5)];
    },false,sign>0);
  }
  b.sheet(o,enamel,b.low?32:48,9,(u,v)=>{
    const a=-.449+(PI+.898)*u;
    const edge=s(Math.min(u,1-u),0,.128);
    const d=.991+(.117+.324*edge)*v;
    const x=-cos(a)*d,y=sin(a)*d;
    const c=orange.clone().lerp(ruby,.736).lerp(shell(cx+rx*x,cy+ry*y),s(v,.194,.967)).lerp(wine,.654*(1-s(v,0,.21)));
    const p=plane(x,y);
    p.z=front(p.x,p.y)+edge*(4+23*sin(PI*v)**.706*(1-v**.824)-7*v)-1.86*(1-edge);
    return [p,c,[u*2,v]];
  });
}
// The central lacework and the tiny curved pearl trails between the
// eyes are laid against the actual double-curved shell.
function embroidery(b){
  const p=(x,y,z=1)=>V(x,y,front(x,y)+z);
  const pearl=(x,y,r)=>b.pearl(b.body,p(x,y),r);
  const {body:o}=b;
  for(const [x,y,r] of [[0,560,10],[0,623,5],[0,641,7],[0,661,9],[0,687,13],[0,719,17],[0,753,22]])pearl(x,y,r);
  for(const side of sides){
    b.sheet(o,enamel,7,b.low?11:18,(u,v)=>{
      const w=(u-.5)*48*sin(PI*v)**.591;
      const x=(7+133*v+w)*side;
      const y=578+164*v-38*v*v-.481*w+11*sin(v*PI);
      const pt=p(x,y,.74+4*sin(PI*u)*sin(PI*v));
      return [pt,shell(x,y).lerp(peach,.423+.423*sin(PI*u)*sin(PI*v))];
    },false,side<0);
    for(let i=0;i<6;i++){
      const v=.27+.111*i;
      b.pearl(b.body,p((7+133*v)*side,578+164*v-38*v*v+11*sin(v*PI),6.94),5.8+13.67*v*v);
    }
    for(let i=0;i<5;i++)pearl((26+i*16)*side,568+14*i-1.6*i*i,4+i*.72);
    for(let i=0;i<10;i++){
      const t=i/9;
      pearl((49+295*t)*side,747-104*t**1.32+11*cos(t*9.9),i%4===0?11.6:5.97+4.87*cos(i*2.3)**2);
    }
    for(let i=0;i<8;i++){
      const t=i/7;
      pearl(side*(196+154*t),697-56*t*t+8*sin(t*4.51),5+t**4*9.71);
    }
    for(let i=0;i<6;i++)pearl((331+i*11)*side,628-14*i,6.63-2.31*sin(i*2.47));
  }
}
export function carapace(b){
  const jaw=b.joint('Smile',b.body,0,465,0);
  apron(b,jaw);
  mantle(b);
  for(const side of sides)face(b,side);
  embroidery(b);
  return jaw;
}
