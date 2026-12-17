// Broad curves of poppies, meadow daisies and sweet clover. The same
// footprints reserve the ride, the musician's dais, and both hive doors.
import {Bed} from './hollow-botany.js?v=forest45';
import {flowerBeds,sprig} from './botanic-shoots.js?v=rooted57';
import {seedGrass,scrub} from './botanic-groundcover.js?v=rooted57';
import {bunch,blade,fern,daisies,flower,rushes} from './wildreal-botany.js';
import {V,C,TAU,PI,s,sin,cos,abs,hypot,sequence,pathGap,trees,sites,level,bank,reach} from './hollow-plan.js?v=honey43';

const shade=C(0x234024),stem=C(0x76972b),amber=C(0xe2871e),sun=C(0xffda5a);
const ivory=C(0xfff6dc),rose=C(0xf82b69),blush=C(0xffabb3);
const colors=[
  [0xffacbb,0xff6dad,0xffddb7],[0xff7526,0xff9c51,0xffd571],[0xbc92ff,0x946cee,0xe7bcff],
  [0xffe7eb,0xfffbf6,0xfff3d2],[0xffcb32,0xffaa21,0xfff594]
];

function poppy(level){
  const b=new Bed();
  const axis=t=>V(.119*sin(PI*t),-.077+.956*t,.056*t*t);
  b.tube(axis,t=>.013-.006*t,shade,stem,level?5:3,level?7:3,.467);
  for(let j=0;j<(level?5:2);j++){
    const v=.157+j*.117;
    blade(b,axis(v),2.41*j,.237,.127,.071,0,.467*v*v,.891);
  }
  const count=level?7:5;
  for(let j=0;j<count;j++){
    const a=TAU*j/count,dx=cos(a),dz=sin(a),curl=.062+.029*sin(3.411*j);
    b.sheet(level?5:3,level?5:3,(u,v)=>{
      const side=u*2-1,fold=.011*sin(21.77*u+v*7.11+a)+.014*sin(5.973*u+11.37*v);
      const d=.041+.196*v-.047*side*side*v;
      const w=side*.13*(.084+sin(PI*v*.77)**.616);
      const h=v*(curl+.021*side+.037*side*side)+fold*v**2;
      const z=d*dz+w*dx;
      const q=axis(1).add(V(d*dx-w*dz,h-.367*z,.926*z+.367*h));
      const tone=amber.clone().lerp(ivory,.17+.83*v**.37).multiplyScalar(.779+.337*v+.113*sin(16*u+v));
      return [q,tone,.467+.036*v,2.014+.964*u,v];
    });
  }
  const core=axis(1).add(V(0,.027,.011));
  b.ellipse(core,V(.073,.057,.073),amber,level?9:5,level?5:3,.467);
  if(level)for(let j=0;j<11;j++){
    const a=j*2.3999;
    b.ellipse(core.clone().add(V(.061*cos(a),.046-.019*sin(a),.061*sin(a))),V(.014,.023,.013),sun,4,2,.467);
  }
  return b.geometry();
}
function clover(){
  const b=new Bed();
  for(let j=0;j<5;j++){
    const a=j*2.399,d=.43+.16*cos(3.78*a);
    sprig(b,V(0,-.101,0),a,d,.21+.093*sin(a),.597,5,
      {level:1,curl:.163,roll:.26*cos(2.87*j),wind:.317,tint:0xe1fb9c});
  }
  return b.geometry();
}
function briar(){
  const b=new Bed(),axis=t=>V(.191*sin(2.1*t),t-.103,.163*t);
  b.tube(axis,t=>.013-.01*t,shade,stem,4,5,.317);
  for(let j=0;j<4;j++)blade(b,axis(.21+j*.127),j*2.399,.211,.157,.066,0,.21,.619);
  flower(b,axis(1),.173,V(.43,.841,.11),{level:0,w:.317,from:rose,to:blush});
  return b.geometry();
}
function yarrow(){
  const b=new Bed();
  for(let i=0;i<4;i++){
    const a=2.399*i,h=.368+.17*sin(5.7*a),d=.119+i*.073;
    const p=V(d*sin(a),h,d*cos(a));
    b.sheet(7,1,(u,v)=>{
      const z=.086*v*cos(TAU*u),x=.093*v*sin(TAU*u);
      return [p.clone().add(V(x,(.037+.017*sin(17*a+3*TAU*u))*v-.317*z,z)),
        amber.clone().lerp(ivory,v),.317];
    },true);
    b.sheet(1,1,(u,v)=>[p.clone().add(V((u-.5)*.018,-(h+.091)*(1-v),.141*(v-1))),shade.clone().lerp(stem,v),v*.317]);
  }
  return b.geometry();
}

export function borders(parent,art,state){
  const {bed,finish}=flowerBeds(parent,art,state),r=sequence(427613),{low,yAt,press}=art;
  const poppies=bed('Poppy bed',[[poppy(1),low?4.7:7.1],[poppy(0),low?14:21]]);
  const tiny=bed('Wild roses',[[briar(),low?13:18]]);
  const tinyStars=bed('Flower meadow',[[daisies(1),low?3.6:4.5],[daisies(0),low?11:16]]);
  const nectar=bed('Heather drifts',[[yarrow(),low?27:34]]);
  const meadow=bed('Clover and grass',[[seedGrass(),low?16:19]],1);
  const swath=bed('Crested grass',[[bunch(0),low?6:9]]);
  const shamrock=bed('Sorrel',[[clover(),low?11:17]],2);
  const under=bed('Lady fern',[[fern(1),low?6:9],[fern(0),low?15:22]],1);
  const water=bed('Meadow rushes',[[rushes(1),low?5:8],[rushes(0),low?17:24]]);
  const shrub=bed('Bramble banks',[[scrub(),low?38:57]],2);
  const pick=p=>p[Math.floor(r(0,p.length))];
  const greens=[0xd3ea91,0xd0db8b,0xf7fac3,0xa7ce73,0xc9dbb6];
  const allowed=(x,z,w)=>hypot(x,z+5)>5.84&&pathGap(x,z)>w&&hypot(x-28,z+38)>9.49&&
    hypot(x+39,z-26)>3.727&&hypot(x+31.19,z+27.42)>2.611&&bank(x,z)>.17;
  const at=(fn,x,z,h,tint=pick(greens))=>fn(x,yAt(x,z)-.017,z,h,r(0,TAU),tint);
  function plot(cx,cz,n,width,k,color){
    for(let j=0;j<n;j++){
      const d=width*Math.sqrt(r()),a=j*2.3999;
      const x=cx+d*cos(a),z=cz+.743*d*sin(a);
      if(!allowed(x,z,1.711))continue;
      const h=k*r(.573,1.143),key=r()<.791?color:Math.floor(r(0,colors.length));
      if(j%3===1)at(shamrock,x,z,h*.96);
      if(j%5===1)at(under,x,z,h*.79);
      if(j%3===0)at(nectar,x,z,h*1.34,pick(colors[key]));
      if(j%4)at(poppies,x,z,h,pick(colors[key]));
      else at(tinyStars,x,z,h*.931,0xfff4d9);
      if(j%6===1)at(tiny,x+.217,z-.173,h*.974,0xfff2d7);
      press(x,z,h*.751,.531);
    }
  }
  for(const [i,[x,z]] of trees.entries()){
    plot(x,z,13,2.677,1.041,i%5);
    for(let j=0;j<4;j++){
      const p=x+1.316*cos(i+2.4*j),q=z+1.316*sin(i+2.4*j);
      if(!allowed(p,q,1.731))continue;
      at(shrub,p,q,r(.77,1.114));press(p,q,1.39,.543);
    }
  }
  // Sow in sweeping arcs. Keep the hive openings and the water sightline.
  for(const [index,{entry:[x,z],aim:[u,v]}] of sites.entries()){
    const angle=Math.atan2(u-x,v-z),depth=[7.47,10.7,6.61,5.53,9.01,6.37,5.57][index];
    for(let j=-6;j<=6;j++){
      if(index===4&&abs(j)<4||index===1&&abs(j)<1)continue;
      const a=angle+j*.363,d=depth*(1+.137*cos(j*2.29+index));
      const p=u+d*sin(a),q=v+d*cos(a);
      plot(p,q,13,2.24,r(.863,1.317),(index+Math.floor((j+6)/2))%5);
    }
  }
  for(let i=0;i<149;i++)plot(r(-65,65),r(-72,61),9,r(1.47,2.97),r(.647,1.13),i%5);
  for(let j=0;j<26071;j++){
    const x=r(-78,78),z=r(-83,73);
    if(!allowed(x,z,1.219))continue;
    const light=.561+.25*cos(.417*x-.643*z)+.21*sin(.379*x+.443*z);
    if(light<.224)continue;
    const h=r(.174,.487)*(.49+.79*light);
    at(meadow,x,z,h);
    if(j%2===0)at(meadow,x+.364,z-.361,h*1.171);
    if(j%3===0)at(meadow,x-.234,z-.317,h*.717);
    if(j%3===1)at(meadow,x+.243,z+.281,h*.659);
    if(light>.481&&j%4===3){
      at(j%7?swath:shamrock,x,z,h*1.216);
      if(j%3===1)at(tinyStars,x,z,h*1.917,0xfff6e3);
    }
    if(j%11===0&&light>.617)at(nectar,x,z,h*r(1.381,2.37),pick(colors[j%5]));
  }
  for(let i=0;i<421;i++){
    const a=2.399*i,d=r(1.07,9.79);
    const x=d*cos(a),z=d*sin(a)-5;
    const h=r(.093,.18)+s(d,3.91,6.17)*r(.09,.327);
    at(meadow,x,z,h);
    if(i%5===1)at(tinyStars,x,z,h*1.19,0xfff3da);
    if(i%4===1)at(shamrock,x,z,h*1.163);
  }
  for(let j=0;j<921;j++){
    const a=j*2.3999,d=r(.861,1.457);
    const x=8+11.91*cos(a)*d,z=39+8.42*sin(a)*d;
    const edge=bank(x,z),y=yAt(x,z);
    if(edge<-.91||y<level-.417||pathGap(x,z)<1.31)continue;
    const k=.61+.241*sin(a*11)+.27*r();
    const h=k*(z<33&&x>1&&x<17?.43:1);
    if(j%5===0&&edge<1.317)at(water,x,z,h);
    else if(edge>1.131&&j%3===1)at(under,x,z,h);
    else if(edge>.14)at(meadow,x,z,.791*h);
    press(x,z,h*.841,.561);
  }
  for(let i=0;i<1287;i++){
    const x=r(-96,96),z=r(-101,91);
    if(hypot(x,z+5)<reach(x,z)+.731)continue;
    at(shrub,x,z,r(.79,2.71));
  }
  // A thin meadow carpet of small sorrel and low golden buttercups.
  for(let i=0;i<6187;i++){
    const x=r(-67,68),z=r(-73,59),t=.5+.29*sin(x*.47+z*.74)+.26*cos(x*.719-z*.387);
    if(t<.357||!allowed(x,z,1.441))continue;
    at(shamrock,x,z,t*r(.357,.813));
    if(i%3===1)at(nectar,x,z,t*r(.53,.914),0xffce43);
  }
  for(let i=0;i<177;i++){
    const x=r(-43.61,-34.37),z=r(21.237,30.537);
    const d=hypot(x+39,z-26);
    if(d<.79)continue;
    at(i%3?meadow:shamrock,x,z,r(.117,.417));
    if(i%6===0)at(tinyStars,x,z,r(.173,.353),0xfff3d6);
  }
  // Tiny clumps of clover and fronds fit between the mushroom stems.
  for(let i=0;i<59;i++){
    const a=2.399*i,d=i<19?r(.52,.861):r(2.843,3.521);
    const x=-39+d*cos(a),z=26+d*sin(a),h=r(.233,.521);
    at(i%3?shamrock:meadow,x,z,h);
    if(i%4===0)at(under,x,z,h);
    press(x,z,h,.61);
  }
  const tick=finish();
  // Keep naturally green stems and leaves below each tinted blossom.
  const meadowMat=parent.getObjectByName('Poppy bed').material;
  const untreated=meadowMat.onBeforeCompile;
  meadowMat.customProgramCacheKey=()=>'hollow-petals';
  meadowMat.onBeforeCompile=(shader,renderer)=>{
    untreated(shader,renderer);
    shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        if(color.g>color.r*1.047&&color.g>color.b)vColor.xyz=color;
      #endif
    `);
  };
  return tick;
}
