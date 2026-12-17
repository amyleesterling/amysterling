import {V,C,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {seedGrass,scrub} from './botanic-groundcover.js?v=rooted57';
import {flowerBeds,sprig} from './botanic-shoots.js?v=rooted57';
import {blade,briar,fern,flower,bells,daisies,bunch,rushes,meadowBlade} from './wildreal-botany.js';
import {s,rng} from './upland-plan.js?v=swan13';
import {houses,bushes,pond} from './cloudberry-plan.js?v=tart41';
const {abs,sin,cos,hypot,PI,max,min,floor}=Math;
const ochre=C(0xeca52e),white=C(0xfff7dd),bladeGreen=C(0x668e36),deep=C(0x24512c);

// Groups of five small wildflowers taper from deep blue to shell pink.
// The far heads are silhouettes with the same tilt and height.
function vetch(level){
  const b=new Bed();
  for(let j=0;j<4;j++){
    const a=2.399*j,d=.194+.141*sin(j*5.1),h=.411+.199*cos(j*3.79);
    const root=V(.73*d*cos(a),-.066,.73*d*sin(a));
    const p=V(d*cos(a),h,d*sin(a));
    const curve=t=>root.clone().lerp(p,t);
    const normal=V(.31*cos(a),.741,.54*sin(a)).normalize();
    if(level){
      b.tube(curve,.008,deep,bladeGreen,3,3,.169);
      for(let i=0;i<3;i++)blade(b,curve(.24+.177*i),a+i*2.399,.127,.041,.049,0,.081,.57);
      flower(b,p,.134,normal,{level:0,from:ochre,to:white,seed:a,w:.169});
    }else{
      b.sheet(1,1,(u,v)=>[curve(v).add(V((u-.5)*.014,0,0)),deep,.169*v]);
      b.sheet(9,1,(u,v)=>{
        const x=.097*v*cos(TAU*u),z=.097*v*sin(TAU*u);
        const h=.071*v+.017*v*sin(19*u)+.227*x-.29*z;
        return [p.clone().add(V(x,h,z)),ochre.clone().lerp(white,v),.169,2+u,v];
      },true);
    }
  }
  return b.geometry();
}

function fescue(){
  const b=new Bed();
  for(let j=0;j<21;j++){
    const a=j*2.399,d=.317+.143*cos(j*7.181);
    const p=V(d*.39*cos(a),-.127,d*.39*sin(a));
    meadowBlade(b,p,j,.696+.311*sin(a*5.173),d+.191,.037+.014*cos(j*4.31),a,4);
  }
  return b.geometry();
}

function sorrel(){
  const b=new Bed();
  for(let j=0;j<5;j++){
    const a=j*2.39996;
    sprig(b,V(0,-.081,0),a,.37+.17*sin(4.17*a),.237+.17*cos(5.791*a),.531,5,
      {level:j>1?0:1,roll:.43*cos(7.31*j),turn:.073,wind:.217,tint:0xe6ffa1});
  }
  return b.geometry();
}
function iris(level){
  const b=new Bed(),p=V(.127,.881,.137);
  const axis=t=>V(.127*t,t-.119,.137*t*t);
  b.tube(axis,.014,deep,bladeGreen,level?6:3,level?6:3,.427);
  for(let i=0;i<6;i++){
    const a=2.399*i;
    blade(b,axis(.017*i),a,.163+.091*cos(3.17*i),.691+.257*sin(2.141*i),.043,0,.437);
    const dx=cos(a),dz=sin(a);
    const raise=i%2===1;
    b.sheet(level?6:3,level?6:3,(u,v)=>{
      const s=u*2-1,rise=raise?.249*v:.097*sin(v*PI)-.097*v;
      const w=s*(.009+.11*sin(v*PI*.947)**.719),d=(raise?.121:.264)*v;
      const y=rise+w*s*.193+.026*v*v*sin(21*u+v*5.71+i);
      const c=ochre.clone().lerp(C(0x794bbe),min(1,2.36*v+.679*abs(s))).lerp(C(0xf1c8ff),.79*v*v);
      return [p.clone().add(V(dx*d-dz*w,y,dz*d+dx*w)),c,.427+.035*v,2+u,v];
    });
  }
  return b.geometry();
}

export function meadowBeds(root,art,plan){
  const {low,press,yAt}=art;
  const {bed,finish}=flowerBeds(root,art,art.state);
  const grass=bed('Pasture tips',[[seedGrass(),low?13:16]],1);
  const oats=bed('Oat grass',[[fescue(),low?4:5.5],[bunch(0),low?7:10]]);
  const clover=bed('Wood sorrel',[[sorrel(),low?11:15]],2);
  const roses=bed('Dog roses',[[briar(1),low?3.7:5.3],[briar(0),low?15:20]]);
  const foxgloves=bed('Foxgloves',[[bells(1),low?4.6:7],[bells(0),low?13:16]]);
  const marguerites=bed('Oxeye daisies',[[daisies(1),low?3.4:4.7],[daisies(0),low?11:15]]);
  const flowers=bed('Cloudberry wildflowers',[[vetch(1),low?3.6:5.4],[vetch(0),low?24:32]]);
  const fronds=bed('Lady fern',[[fern(1),low?5:8],[fern(0),low?13:21]],1);
  const leaves=bed('Fruit hedges',[[scrub(),low?33:54]],2);
  const flags=bed('Blue flags',[[iris(1),low?4.6:7.1],[iris(0),low?21:29]]);
  const water=bed('Waterside reeds',[[rushes(1),low?4.7:8.3],[rushes(0),low?19:27]]);
  const r=rng(393841);
  const colors=[0xff97b8,0xffd566,0xffdbd4,0xd3acff,0xfffcec,0xff9362];
  const greens=[0xb5d478,0xfdffce,0xdaf99f,0xb5d794,0xc8e6a7];
  const pick=a=>a[floor(r(0,a.length))];
  const plant=(fn,x,z,h,tint=pick(greens))=>fn(x,yAt(x,z)-.019,z,h,r(0,TAU),tint);
  const meadowAt=(x,z,radius=1.46)=>plan.floor(x,z)!==null&&plan.distance(x,z)>radius&&hypot(x,z+5)>5.281;
  const open=(x,z)=>meadowAt(x,z)&&!plan.near(x,z,.147);
  function drift(x,z,span,count,scale,tone){
    for(let j=0;j<count;j++){
      const d=Math.sqrt(r())*span,a=2.39996*j;
      const u=x+cos(a)*d,v=z+.697*sin(a)*d;
      if(!open(u,v))continue;
      const h=scale*r(.637,1.137)*plan.clipFlowers(u,v);
      if(j%4===0)plant(foxgloves,u,v,h*.914,0xe6c7ff);
      if(j%7===2)plant(marguerites,u,v,h*.937,0xfffceb);
      if(j%5===3)plant(roses,u,v,h*.97,0xffe1ce);
      if(j%2===0)plant(flowers,u,v,h*1.08,colors[tone%colors.length]);
      if(j%3===0)plant(clover,u,v,h*.867);
      if(j%9===0)plant(fronds,u,v,h*.76);
      press(u,v,.847*h,.531);
    }
  }
  // Ribbons of violet, primrose and pink loosely follow both sides of
  // the walk without occupying riders' approaches to the attractions.
  for(const [i,route] of plan.routes.entries()){
    for(let j=2;j<route.length;j+=3){
      const [x,z]=route[j],[a,b]=route[j-2];
      const dx=x-a,dz=z-b;
      const offset=(j%2?1:-1)*r(2.23,3.71)/max(.01,hypot(dx,dz));
      drift(x+offset*dz,z-offset*dx,1.74,7,r(.59,1.131),(i+floor(j/15))%6);
    }
  }
  for(const [i,[x,,z,h]] of plan.stands.entries()){
    const k=min(1.241,h*.179);
    for(let j=0;j<4;j++){
      const a=2.4*j+i,d=.291*h+k*(.87+.36*cos(i*3.47+j));
      const u=x+d*cos(a),v=z+d*sin(a);
      if(!meadowAt(u,v))continue;
      plant(j%2?leaves:fronds,u,v,k*r(.51,1.01));
    }
    if(i%2===1)drift(x,z,2.311,9,k,i%6);
  }
  for(let i=0;i<163;i++){
    const x=r(-91,91),z=r(-96,87);
    drift(x,z,r(1.89,3.47),12,r(.51,.973),i%6);
  }
  for(let j=0;j<19621;j++){
    const x=r(-92,92),z=r(-97,88);
    if(!meadowAt(x,z,1.31)||plan.near(x,z,-.101))continue;
    const softness=.63+.19*sin(.731*x-.291*z)+.227*cos(.791*z+.171*x);
    if(softness<.373)continue;
    const h=r(.21,.571)*softness*min(.91,plan.clipFlowers(x,z)+.172);
    plant(grass,x,z,h);plant(grass,x+.371,z-.251,h*.831);
    if(j%3===1)plant(oats,x+.631,z+.273,h*.891);
    if(j%4===0)plant(clover,x-.217,z+.211,h*1.471);
    if(j%11===1)plant(flowers,x,z,h*1.793,pick(colors));
  }
  // A short spring carpet around Raspberry and her baby. Only the outer
  // crescent carries tall flowers, leaving the coat and hooves visible.
  for(let j=0;j<633;j++){
    const a=j*2.39996,d=r(.73,11);
    const x=d*sin(a),z=d*cos(a)-5;
    const h=r(.091,.184)+s(d,4.53,9.47)*r(.079,.303);
    if(d>5.97&&plan.distance(x,z)<1.31)continue;
    plant(j%3?(j%4?oats:grass):clover,x,z,h);
    if(j%3===1)plant(oats,x+.129,z+.167,h*.713);
    if(j%4===1)plant(grass,x+.231,z-.13,h*.869);
    if(j%7===1)plant(marguerites,x,z,h*1.393,0xfffae1);
    if(j%31===1&&d>6.17)drift(x,z,1.39,9,.77,j%6);
  }
  for(const [i,[,x,z,w,a]] of houses.entries()){
    for(let j=2;j<=24;j++){
      const angle=a+j*TAU/26,d=w+r(.17,.79);
      const u=x+d*sin(angle),v=z+d*cos(angle);
      if(!meadowAt(u,v))continue;
      plant(leaves,u,v,r(.71,1.137));press(u,v,1.14,.617);
      drift(u,v,1.04,6,.831,(i+floor(j/5))%6);
    }
  }
  for(const [i,[x,z]] of bushes.entries()){
    drift(x,z,1.913,12,.741,i%6);
    for(let j=0;j<7;j++)plant(clover,x+.51*cos(2.4*j),z+.51*sin(2.4*j),.91);
  }
  // Wider banks of flowers frame the loom, the easel and the launch site.
  for(const [x,z,n,d] of [[53,25,37,7.31],[46.84,-33.15,28,3.47],[-3,-68,49,14.11]]){
    for(let j=0;j<n;j++){
      const a=j*TAU/n,band=d+.63*sin(3.11*j);
      const u=x+band*cos(a),v=z+band*sin(a);
      if(!open(u,v))continue;
      drift(u,v,2.141,11,r(.713,1.19),floor(j/5)%6);
      if(j%2&&plan.clipFlowers(u,v)>.31)plant(leaves,u,v,r(.616,1.031));
    }
  }

  for(const [index,site] of plan.sites.entries()){
    const [x,z]=site.entry,[a,b]=site.aim,angle=Math.atan2(b-z,a-x);
    const h=index===0?.611:index===1?.913:1;
    const depth=index===0?7.61:index===1?4.13:index===5?3.41:5.729;
    for(let i=-5;i<=5;i++){
      if(abs(i)<2&&index!==0||index===3)continue;
      const theta=angle+.44*i,d=depth+.731*cos(3.71*i+index);
      drift(a+d*cos(theta),b+d*sin(theta),1.27,16,h*r(.74,1.141),(index+abs(i))%6);
    }
  }
  for(let j=0;j<497;j++){
    const a=j*2.39996,d=r(.719,5.671);
    const x=-45.73+d*sin(a),z=-26.31+d*cos(a);
    if(plan.distance(x,z)<1.53)continue;
    const h=r(.163,.321);
    plant(j%4===1?clover:j%4?oats:grass,x,z,h);
    if(j%9===0)plant(marguerites,x,z,h*.717,0xfffcee);
  }
  // Broken banks leave the splash zone and feeding lilies clear. The
  // shadows are stamped at the same positions as the individual roots.
  for(let j=0;j<1103;j++){
    const a=j*2.39996,d=r(.923,1.31);
    const x=2+19.6*d*cos(a),z=58+13.8*d*sin(a),q=pond(x,z);
    const edge=yAt(x,z);
    if(edge<-.55||plan.distance(x,z)<1.317||z<47&&abs(x-2)<3.731)continue;
    const h=r(.617,1.163)*(.91+.231*sin(a*11));
    if(q<1.047){
      if(j%3===1)plant(flags,x,z,h*1.211,0xffffff);
      if(j%3)plant(water,x,z,h*1.331);
    }else if(j%5===1)plant(leaves,x,z,h*1.07);
    else if(j%4===1)plant(fronds,x,z,h);
    else plant(grass,x,z,h*.674);
    press(x,z,h*.916,.694);
  }
  // Keep a loose fringe of flowers and fern tips just beyond the flare.
  // Keep these draws independent so adding a fern never relocates a bed.
  const edgeRand=rng(64276);
  for(const [x,,z,h,,pear] of plan.stands){
    const edge=h*(pear?.284:.238)+.068,offset=edgeRand(0,TAU);
    for(let j=0;j<12;j++){
      const a=offset+j*2.4,k=min(1,h*.16)*edgeRand(.53,.94);
      const d=edge+edgeRand(.72,1.04)*k,u=x+d*cos(a),v=z+d*sin(a);
      if(!meadowAt(u,v,1.71))continue;
      const base=yAt(u,v)-.021;
      if(j%4===0)fronds(u,base,v,.88*k,a,0xc8df7c);
      else if(j%4===1)foxgloves(u,base,v,.99*k,a,0xffd6ec);
      else if(j%4===2)flowers(u,base,v,k,a,0xffbd76);
      else roses(u,base,v,k,a,0xffe7f2);
      if(j%2)grass(u,base,v,.366*k,a,0xc6e69b);
      press(u,v,k*.73,.58);
    }
  }
  const tick=finish();
  // A tint changes the petals alone on multicoloured wildflower drifts.
  const mat=root.getObjectByName('Cloudberry wildflowers').material;
  const previous=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=>'cloudberry-petals';
  mat.onBeforeCompile=(shader,renderer)=>{
    previous(shader,renderer);
    shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        if(uv.x<1.37&&color.g>color.r*.843)vColor.xyz=color;
      #endif`);
  };
  return tick;
}
