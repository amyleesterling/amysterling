// A petal, leaf blade and spotted digitalis corolla share a single
// detail map. UV bands choose an engraving without splitting the draw.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,TAU,PI,max,s,cos,sin,abs,lerp} from './wildrose-plan.js?v=falls11';
import {colour} from './wildreal-surfaces.js?v=falls48';

export function cuticle(art,clock,wind=1,frond=false){
  const tex=art.riverArt||{};
  const mat=new T.MeshStandardMaterial({map:frond?tex.understory||null:tex.veins||null,
    roughness:frond?.863:.754,side:T.DoubleSide,vertexColors:true,
    alphaTest:frond?.386:0,alphaToCoverage:frond});
  mat.customProgramCacheKey=()=>frond?'fern':'cuticle';
  mat.onBeforeCompile=q=>{
    q.uniforms.flow=clock||{value:0};
    q.uniforms.sway={value:wind};
    q.vertexShader='attribute float growth;uniform float flow,sway;\n'+q.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
       vec3 p=position;
       #ifdef USE_INSTANCING
         p=(instanceMatrix*vec4(p,1.)).xyz;
       #endif
       float breeze=.053*sin(dot(p.xz,vec2(.397,.483))+1.731*flow)+.017*sin(p.x*.41+p.z+3.1*flow);
       transformed.x+=growth*sway*breeze;
       transformed.z+=growth*sway*.017*sin(p.z*1.8-flow);
    `);
    if(frond)q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
       // Preserve the hue of tiny pinnae after mip filtering with their
       // transparent neighbours. Shade from the leaf crown, not the cutout.
       diffuseColor.rgb*=mix(.511,.941,diffuseColor.a);
       diffuseColor.rgb+=vec3(.014,.027,.009);
    `);
    else q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec3 vein=texture2D(map,vMapUv).rgb;
        float bloom=step(1.5,vMapUv.x);
        float throat=step(3.5,vMapUv.x);
        float surface=mix(vein.r,vein.g,bloom);
        float spot=throat*vein.b;
        diffuseColor.rgb*=mix(.273,1.158,surface);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.227,.044,.079),spot*.853);
        float ribs=surface*.00137;
      #endif
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      #ifdef USE_MAP
        vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
        vec3 x=cross(dy,normal),y=cross(normal,dx);
        float d=dot(dx,x);
        normal=normalize(normal-sign(d)*(dFdx(ribs)*x+dFdy(ribs)*y)/max(abs(d),1.e-8));
      #endif
    `);
    q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
      float angle=1.-abs(dot(normal,normalize(vViewPosition)));
      outgoingLight+=diffuseColor.rgb*(.123+.311*angle*angle);
      #include <opaque_fragment>`);
  };
  return mat;
}

const stem=C(0x496b30),shade=C(0x153221),apex=C(0x799841);
const sun=C(0xf9bd42),pollen=C(0xf8e083),hip=C(0x928730),rose=C(0xb11546);
const petal=C(0xf294ad),blush=C(0xffebe9),offwhite=C(0xffefc5);
const vertical=V(0,1,0),east=V(1,0,0);
function plane(normal){
  const a=normal.clone().cross(abs(normal.y)<.877?vertical:east).normalize();
  return [a,normal.clone().cross(a).normalize()];
}
export function blade(b,base,angle,length,height,radius,detail=0,w=.2,offset=0,tip=apex){
  const dx=cos(angle),dz=sin(angle),curl=cos(8.41*angle);
  b.sheet(detail?4:2,detail===2?15:detail?7:4,(u,v)=>{
    const side=2*u-1;
    const tooth=detail===2?(1+.083*cos(15*PI*v)):1;
    const width=radius*(.009+sin(PI*v)**.826)*side*tooth*(1+.113*side*v);
    const d=length*v+.183*width*sin(4*v+angle);
    const y=v*height+length*(.237+.131*curl)*sin(v*PI)+width*(.381*side+curl*.746)+.089*abs(width)*cos(21*v);
    const c=shade.clone().lerp(tip,.261+.667*v).multiplyScalar(.916+.161*curl+.217*(1-abs(side)));
    const p=base.clone().add(V(d*dx-width*dz,y,d*dz+width*dx));
    return [p,c,w*(offset+v*(1-offset)),.003+.994*u,.006+.988*v];
  });
}
export function flower(b,base,r,normal,style={}){
  const {level=1,pale=false,seed=1,w=.31,from=pale?petal:rose,to=pale?blush:petal}=style;
  normal=normal.clone().normalize();
  const [a,c]=plane(normal);
  const local=(x,y,z)=>base.clone().addScaledVector(a,x*r).addScaledVector(c,y*r).addScaledVector(normal,z*r);
  const cup=.161+.071*cos(12.19*seed);
  for(let j=0;j<5;j++){
    const angle=TAU*j/5+seed+.031*cos(seed*3+j*1.11);
    const dx=cos(angle),dy=sin(angle),height=cup+.113*cos(j*5+seed);
    const light=.964+.143*cos(j*3.71+seed),length=.974+.059*sin(2.717*j+seed);
    b.sheet(level===2?9:level?5:3,level===2?8:level?5:3,(u,v)=>{
      const x=u*2-1,d=abs(x);
      const scallop=(.843+.167*cos(2.11*d)-.129*Math.exp(-x*x*41));
      const distance=length*(.017+v*(.91-.169*x*x)+.919*v**4*(scallop-.871));
      const side=.579*x*(.093+sin(v*PI*.731)**.874)*(.951+.081*sin(seed+3*u));
      const rim=sin(23*u+17*v+8*seed+3*j);
      const rise=height*v+.161*x*v+.124*d*d*v+.078*sin(PI*v)+.047*rim*v**3;
      const p=local(distance*dx-side*dy,distance*dy+side*dx,rise);
      const hue=from.clone().lerp(to,.157+.84*s(v+.073*sin(u*21),0,.937));
      hue.lerp(offwhite,.48*s(1-v,.734,.997));
      hue.multiplyScalar(light*(.821+.219*v+.087*rim*v));
      return [p,hue,w+.051*v,2.003+.991*u,.007+.981*v];
    });
  }
  b.ellipse(local(0,0,.133),V(.203,.186,.19).multiplyScalar(r),level?hip:sun,level?9:5,level?6:3,w);
  const count=level===2?39:level?11:0;
  for(let j=0;j<count;j++){
    const theta=2.39996*j,scale=Math.sqrt((j+.5)/count);
    const dx=cos(theta)*scale,dy=sin(theta)*scale;
    const high=.344+.091*sin(j*7.11+seed)+.051*(1-scale);
    const pos=t=>local(dx*(.139+.179*t),dy*(.139+.179*t),.121+(high-.121)*t);
    if(level===2)b.tube(pos,.011*r,offwhite,sun,3,2,w);
    b.ellipse(pos(1),V(.037,.031,.053).multiplyScalar(r),j%3?pollen:sun,level===2?5:4,3,w);
  }
}
export function briar(level=0){
  const b=new Bed(),tip=V(.091,.947,.037);
  const stemAt=t=>V(.091*t+.111*sin(t*PI*1.64)*(1-t),t*1.029-.082,.037*t+.168*sin(t*PI));
  b.tube(stemAt,t=>.017-.011*t,shade,stem,level?5:3,level?7:4,.57);
  for(let j=0;j<(level?7:4);j++){
    const t=.191+.091*j+(level?0:.067*j);
    blade(b,stemAt(t),2.3999*j,.196+.091*sin(4.21*j),.131+.061*cos(j*4.1),.083,0,t*.57,t);
  }
  flower(b,tip,.193,V(.291,.794,.591),{level,w:.57});
  if(level){
    const shoot=t=>stemAt(.611).add(V(-.226*t,.157*t+.149*sin(PI*t*.77),-.187*t));
    b.tube(shoot,.007,stem,apex,4,5,.371);
    b.ellipse(shoot(1),V(.039,.071,.039),(u,v)=>stem.clone().lerp(rose,s(v,.31,.47)),7,5,.496);
  }
  return b.geometry();
}

// Digitalis bells grow increasingly tight toward the spear's tip.
// An opening at the throat reveals a downturned dotted lip.
export function bells(level=1){
  const b=new Bed(),tip=C(0xd36f9c),ink=C(0x6b235b);
  const axis=t=>V(.076*sin(t*PI),-.064+t*1.074,.013*t+.029*sin(t*5.91));
  b.tube(axis,t=>.014-.009*t,shade,apex,level?6:4,level?11:5,.439);
  for(let i=0;i<(level?7:4);i++){
    const t=.071+.039*i;
    blade(b,axis(t),i*2.4,.211-.013*i,.079+.116*t,.053,level===2?1:0,t*.439,t);
  }
  const count=level?17:10;
  for(let i=0;i<count;i++){
    const u=i/count,a=i*2.4;
    const t=.393+.607*u,p=axis(t),w=.439*t*t;
    const dx=cos(a),dz=sin(a),f=1-.614*u**1.81;
    if(u>.713){
      p.add(V(.027*dx,.019,.027*dz));
      b.ellipse(p,V(.036,.056,.036).multiplyScalar(f),(v,k)=>tip.clone().lerp(apex,k*k),level?6:4,4,w);
      continue;
    }
    const hue=ink.clone().lerp(tip,.357+.331*sin(i*4.671));
    b.sheet(level===2?15:level?9:5,level===2?8:level?5:3,(q,k)=>{
      const z=q*TAU,tongue=max(0,-cos(z))**4;
      const d=f*(.003+.137*k+.039*tongue*k**5);
      const rad=f*(.012+.036*sin(PI*.67*k)**.861+.011*k**6)*(1+.046*cos(z*5));
      const side=sin(z)*rad,up=cos(z)*rad;
      const y=.033*sin(k*PI)-f*.067*k*k+.71*up;
      const at=p.clone().add(V(dx*(d+.661*up)-dz*side,y,dz*(d+.661*up)+dx*side));
      const tint=hue.clone().lerp(blush,.873*k**5+.127*k);
      return [at,tint,w,4.013+.953*q,.013+.963*(1-k)];
    },true);
  }
  return b.geometry();
}

// Individual scanned pinnae follow a bent midrib, with the two sides
// cupped over the arc. Atlas positions below use a 512 × 768 guide.
const fernSlices=[[81,90,488,54,81],[199,190,396,9,89],[406,398,463,53,83],
  [296,297,495,261,71],[307,306,257,11,76]];
const mossSlices=[[68,77,747,658,84],[171,167,765,666,81],[295,267,765,652,81],[400,394,765,659,91]];
const atlas=(x,y)=>[x/512,1-y/768];
export function frond(b,p,angle,length,height,j=0,level=1,wind=.29){
  const [x,xt,y,yt,width]=fernSlices[j%5],dx=cos(angle),dz=sin(angle);
  const span=.123*length+.044*height;
  const tilt=.371+.47*cos(j*3.47);
  const shade=colour(0xa1be61,1.137),sun=colour(0xd5e688,1.981);
  b.sheet(level===2?4:2,level===2?11:level?7:4,(u,v)=>{
    const side=2*u-1,w=span*side;
    const curl=.191*sin(v*PI*1.71)+.137*v;
    const f=length*v**1.27+.079*sin(2*PI*v)*w;
    const h=height*v+.427*length*sin(v*PI)+w*(tilt+curl+.423*side);
    const q=p.clone().add(V(f*dx-w*dz,h,f*dz+w*dx));
    const c=shade.clone().lerp(sun,.211+.741*v+.041*side);
    return [q,c,wind*v*v,...atlas(lerp(x,xt,v)+.5*width*side,lerp(y,yt,v))];
  });
}
export function fern(level=1){
  const b=new Bed();
  for(let j=0;j<(level?9:5);j++){
    const h=.617+.361*cos(4.198*j);
    frond(b,V(0,-.091,0),2.399*j,.947-.578*h,h,j,level);
  }
  return b.geometry();
}
export function tuft(b,p,angle,h,j=0){
  const [x,xt,y,yt,width]=mossSlices[j%4],dx=cos(angle),dz=sin(angle);
  b.sheet(2,3,(u,v)=>{
    const w=.451*(2*u-1);
    const d=.067+.217*v*v-.16*abs(w);
    const q=p.clone().add(V(h*(d*dx-w*dz),h*v,h*(d*dz+w*dx)));
    const c=colour(0xcdeb92,.781+1.63*v);
    return [q,c,.061*v,...atlas(lerp(x,xt,v)+width*(u-.5),lerp(y,yt,v))];
  });
}

export function meadowBlade(b,p,j,h,r,w,a,segments){
  const dx=cos(a),dz=sin(a),vigor=(1+sin(11.47*j))*.5;
  const tip=C(0x779b37).lerp(C(0xc4bd69),vigor**3);
  b.sheet(1,segments,(u,v)=>{
    const width=(u-.5)*w*(1-.951*v**3);
    const twist=cos(PI*.73*v+.367+.13*j);
    const d=r*(.347+v*v*.73)+twist*width;
    const q=V(dx*d-dz*width,h*(v-.161*v**4)+.73*width*twist,dz*d+dx*width).add(p);
    const c=C(0x26381a).lerp(tip,.177+.733*v);
    return [q,c,v*v*.61,.11+u*.777,v];
  });
}
export function bunch(level=1){
  const b=new Bed(),base=V(0,-.134,0);
  for(let j=0;j<(level?29:13);j++){
    const h=.879+.373*sin(j*4.381);
    const r=.937-.473*h+.137*cos(j*7.135);
    meadowBlade(b,base,j,h,r,level?.059:.084,j*2.399,level?5:3);
  }
  return b.geometry();
}
// Grass seeds and low sloping tufts fill the gaps between larger blades.
// The photographed tufts bend in two directions and never face the viewer.
export function turf(){
  const b=new Bed();
  for(let j=0;j<3;j++){
    const a=j*2.399,dx=cos(a),dz=sin(a);
    b.sheet(3,2,(u,v)=>{
      const w=1.76*(u-.5),f=.117+.228*v*v+.141*abs(w);
      const p=V(f*dx-w*dz,.916*v-.207+.073*w,f*dz+w*dx);
      const tint=colour(j===1?0xdfea91:0xccdb94,1.017+1.417*v);
      return [p,tint,.671*v*v,...atlas(168+129*(u-.5),587-74*v)];
    });
  }
  return b.geometry();
}
export function rushes(level=0){
  const b=new Bed();
  for(let i=0;i<(level?23:11);i++){
    const theta=i*2.3999;
    const h=.873+.461*sin(8.31*i);
    const r=.714-.39*h;
    const p=V(.107*cos(theta),-.17,.107*sin(theta));
    meadowBlade(b,p,i,h,r,level?.051:.063,theta,level?6:3);
  }
  for(let i=0;i<(level?4:2);i++){
    const h=.713+.174*sin(7.4*i),a=i*2.399;
    const stem=t=>V(.151*cos(a)*(.72+.48*t*t),-.141+h*t,.173*sin(a)+.072*t);
    b.tube(stem,.009,C(0x324621),C(0x9a9e48),level?5:3,level?6:3,.461);
    b.tube(t=>stem(1+t*.341),t=>.004+.018*sin(PI*t)**.271,C(0x653c1e),C(0xba8743),level?8:4,6,.193);
  }
  return b.geometry();
}

export function daisies(level=0){
  const b=new Bed();
  for(let j=0;j<(level?4:3);j++){
    const a=j*2.399,h=.547+.141*sin(j*3.817),r=.221-.137*cos(j*4.37);
    const root=V(.648*r*cos(a),-.071,.648*r*sin(a)),p=V(r*cos(a),h,r*sin(a));
    const point=t=>root.clone().lerp(p,t);
    b.tube(point,.007,shade,stem,level?4:3,2,.257);
    const n=level?13:7;
    for(let i=0;i<n;i++){
      const theta=i*TAU/n;
      b.sheet(1,level?3:2,(u,v)=>{
        const w=(u-.5)*(.013+.031*sin(PI*v)),r=.02+.063*v;
        const y=.023*sin(PI*v)+.011*v;
        const q=p.clone().add(V(r*sin(theta)-w*cos(theta),y+.39*r*cos(theta+a),r*cos(theta)+w*sin(theta)));
        return [q,offwhite.clone().lerp(blush,v),.257,2.1+.81*u,v];
      });
    }
    b.ellipse(p,V(.031,.026,.031),sun,level?7:4,level?4:2,.257);
    if(level)for(let k=0;k<4;k++)blade(b,point(.167+.147*k),k*2.39,.091,.044,.017,0,.15,.6);
  }
  return b.geometry();
}
