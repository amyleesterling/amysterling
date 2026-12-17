// The same limestone continues into the hall. Project the stone across
// compound mouldings in metres, so it stays the same size on an arch,
// a stair tread and a column. The glass reflection is view-dependent and
// is evaluated for each eye without rendering an extra pair of cameras.
import * as T from 'three';
import {Inlay,gold,champagne,pearl,teal} from './ornaments.js?v=opal5';
import {V} from './waterfall-plan.js?v=falls48';
export {V,Inlay,gold,champagne,pearl,teal};
export const alabaster=0xfffafa,rose=0xe56291,haze=0xc8baba,brass=0xd49443,
  sea=0x087687,ink=0x10435b,blue=0x184f70,ivy=0x49662f,swirl=0x4cc1b8;
const {cos,sin,PI,abs,sqrt}=Math;
export const half=PI/2,tau=2*PI;

export async function stonework(textures){
  const maps={};
  await Promise.all(['stone','crag','relief','slate','oak','ballad','brook'].map(async key=>{
    const map=await textures.loadAsync('assets/falls/'+key+'.webp');
    if(key!=='ballad'&&key!=='brook')map.wrapS=map.wrapT=T.RepeatWrapping;
    if(key!=='relief')map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=8;
    maps[key]=map;
  }));
  return maps;
}

const projection=`
 vec3 P=facadePoint*.168;
 vec3 n=pow(abs(normalize(facadeNormal)),vec3(5.));
 n/=max(.001,dot(n,vec3(1.)));
 vec3 tile=texture2D(map,P.xy).rgb*n.z+texture2D(map,P.zy).rgb*n.x+texture2D(map,P.xz).rgb*n.y;
 tile*=vec3(1.91,2.37,3.88);
 diffuseColor.rgb*=vec3(.19)+tile*.76;
 // Cooler stone where the cornices shelter the wall.
 float edge=clamp(1.-abs(facadeNormal.y),0.,1.);
 float foot=max(0.,1.-abs(facadePoint.y-2.88)*1.12)*step(facadePoint.z,-18.7);
 diffuseColor.rgb*=1.-edge*(.068+.275*foot);`;

const reflection=`
 if(facadeNormal.y>.885 && abs(facadePoint.y-2.88)<.079
    && abs(facadePoint.x)<10. && facadePoint.z<-19.){
   vec3 R=reflect(normalize(facadePoint-cameraPosition),vec3(0.,1.,0.));
   float k=(-43.3-facadePoint.z)/min(-.001,R.z);
   vec2 p=facadePoint.xy+R.xy*k;
   float j=clamp(floor(p.x/5.16+1.5),0.,2.);
   float u=(p.x-5.16*(j-1.))/4.46+.5;
   float v=(p.y-4.28)/11.65;
   float curve=.79+.21*sqrt(max(0.,1.-4.*(u-.5)*(u-.5)));
   float a=smoothstep(-.02,.04,v)*(1.-smoothstep(curve-.03,curve+.044,v))*
     (1.-smoothstep(.458,.53,abs(u-.5)))*step(R.z,-.02);
   vec3 paint=texture2D(ballad,vec2((j+clamp(u,.01,.99))/3.,clamp(v,0.,1.)),1.4).rgb;
   outgoingLight=mix(outgoingLight,outgoingLight*.5+paint*1.4,a*(.48-.27*R.y));
 }`;

function decorate(mat,kind,maps){
  const custom=mat.onBeforeCompile;
  if(kind==='stone'){
    mat.map=maps.stone;mat.roughness=.39;
    mat.ballad=maps.ballad;
    mat.customProgramCacheKey=()=>'waterfall-palace-paving';
    mat.onBeforeCompile=shader=>{
      shader.uniforms.ballad={value:maps.ballad};
      const vary='varying vec3 facadePoint,facadeNormal;\n';
      shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nfacadePoint=position;facadeNormal=normal;');
      shader.fragmentShader=vary+'uniform sampler2D ballad;\n'+shader.fragmentShader
        .replace('#include <map_fragment>',projection)
        .replace('#include <opaque_fragment>',reflection+'\n#include <opaque_fragment>');
    };
  }else if(kind==='wood'||kind==='slate'){
    mat.map=kind==='wood'?maps.oak:maps.slate;
    mat.customProgramCacheKey=()=>'waterfall-'+kind;
    mat.onBeforeCompile=(shader,...args)=>{
      custom(shader,...args);
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
        'diffuseColor.rgb*=.54+texture2D(map,vMapUv*'+(kind==='wood'?'vec2(1.,1.)':'vec2(3.,2.)')+').rgb*'+(kind==='wood'?'1.52':'2.68')+';');
    };
  }
  return mat;
}

export function masonry(maps,low){
  const palette=new Map();
  function finish(parent,b,name,cast=true){
    const root=b.finish(parent,cast);
    root.name=name;
    for(const mesh of root.children){
      const kind=mesh.material.userData.finish;
      if(palette.has(kind))mesh.material=palette.get(kind);
      else palette.set(kind,decorate(mesh.material,kind,maps));
    }
    return root;
  }
  return {maps,low,finish,make:()=>new Inlay(low)};
}

// A shallow pointed arch, its reveal and the spandrel that seals it to
// the wall above. Working in local bay coordinates also gives us the two
// orientations of the gallery and the crosswise viaducts.
export const bay=(x,y,z,angle=0)=>{
  const c=cos(angle),s=sin(angle);
  return (u,v,w=0)=>V(x+c*u+s*w,y+v,z-s*u+c*w);
};
export function arch(b,x,y,z,r,top,cap,depth,yaw=0,tint=alabaster,gilt=true){
  const pt=bay(x,y,z,yaw),n=b.low?14:22;
  const arc=(u,s=r)=>{
    const a=(u-.5)*PI;
    return [s*sin(a),top*cos(a)*(1+.13*(1-abs(sin(a))))];
  };
  for(const d of [-1,1]){
    b.cloth('stone',tint,(u,v)=>{
      const [a,h]=arc(d===1?u:1-u);
      return pt(a,h+(cap-h)*v,d*depth/2);
    },n,1);
    if(gilt)for(const [s,radius,mat,col] of [[0,.102,'stone',pearl],[.087,.04,'gilt',gold]]){
      b.strand(mat,col,radius,u=>{
        const [a,h]=arc(u,r+s);
        return pt(a,h+s,d*(depth*.5+.037));
      },n,5);
    }
  }
  b.cloth('stone',haze,(u,v)=>pt(...arc(u),(v-.5)*depth),n,1);
}
export function shaft(b,x,y,z,h,r=.46,flutes=false){
  const sc=V(r,r,r),N=b.low?12:18;
  const end=h/r;
  b.block('stone',pearl,x,y+r*.26,z,r*2.59,r*.52,r*2.59);
  b.turn('stone',alabaster,x,y,z,[[1.41,.5],[1.43,.76],[1.21,.91],[1.13,1.34],[.93,1.54],
    [.78,end-1.94],[.92,end-1.66],[1.28,end-1.23],[1.44,end-.75],[1.49,end-.43]],N,sc);
  b.block('stone',pearl,x,y+h-.26*r,z,r*2.84,.52*r,r*2.84);
  for(const [i,w,d] of [[.68,1.48,.17],[1.46,1.1,.23],[end-2.16,.844,.2],[end-.71,1.52,.24]]){
    b.turn('gilt',i>2?champagne:gold,x,y,z,[[w-.29,i-d],[w,i-d*.55],[w,i+d*.42],[w-.32,i+d]],N,sc);
  }
  if(!flutes)return;
  for(let i=0;i<(b.low?6:10);i++){
    const a=tau*i/(b.low?6:10),c=cos(a),s=sin(a);
    b.rod('stone',pearl,V(x+.93*r*c,y+1.5*r,z+.93*r*s),V(x+.77*c*r,y+h-2*r,z+.77*s*r),.105*r,.085*r,5);
    b.rod('gilt',gold,V(x+.82*c*r,y+h-1.72*r,z+.82*s*r),V(x+1.31*r*c,y+h-.93*r,z+1.31*s*r),.075*r,.181*r,5);
  }
}
// Flower-shaped led medallion. Also used flat as an opus sectile
// floor inlay, so its colour follows the stone under the same light.
export function rosette(b,centre,r,flat=false,count=8,shade=teal){
  const {x,y,z}=centre;
  const pos=(u,v,w)=>flat?V(x+u,y+w,z-v):V(x+u,y+v,z+w);
  const rot=flat?[half,0,0]:undefined;
  b.ring('gilt',gold,x,y,z,r,.024*r,rot,undefined,40);
  b.ring('gilt',champagne,x,y,z,.895*r,.013*r,rot,undefined,40);
  for(let j=0;j<count;j++){
    const angle=j*tau/count;
    const f=(u,v=.015)=>{
      const a=u*tau,d=.486+.367*cos(a),w=.145*sin(a);
      return pos(r*(d*cos(angle)+w*sin(angle)),r*(d*sin(angle)-w*cos(angle)),v*r);
    };
    b.strand('gilt',gold,.018*r,u=>f(u),14,4);
    b.cloth(flat?'enamel':'pane',j%2?shade:rose,(u,v)=>{
      const A=f(u*.5,.009),B=f(1-u*.5,.009);
      return A.lerp(B,v);
    },7,1);
  }
  b.ring('gilt',champagne,x,y,z,.157*r,.029*r,rot,undefined,22);
  b.bead('enamel',shade,x,y,z,.148*r,(flat?.027:.148)*r,(flat?.148:.046)*r,undefined,9);
}

export function lamp(b,x,y,z,k=1){
  const size=V(k,k,k);
  b.turn('gilt',gold,x,y,z,[[.145,0],[.107,.087],[.058,.12],[.042,.55],[.12,.597],[.13,.66],[.047,.708]],9,size);
  b.turn('light',pearl,x,y,z,[[.083,.64],[.143,.74],[.12,.91],[.043,1.007]],9,size);
  b.turn('gilt',gold,x,y,z,[[.18,.91],[.13,1.014],[.052,1.09],[.017,1.18]],9,size);
  for(const dir of [-1,1])b.rod('gilt',brass,V(x+dir*.13*k,y+.68*k,z),V(x+dir*.12*k,y+.947*k,z),k*.015,k*.017,4);
}

export function rail(b,a,c,height=1.04,spacing=1.78,lamps=false){
  const d=c.clone().sub(a),n=Math.ceil(Math.hypot(d.x,d.z)/spacing);
  const at=(i,t)=>a.clone().addScaledVector(d,i/n).add(V(0,t,0));
  for(const [h,r,m,col] of [[.145,.076,'stone',pearl],[.226,.021,'gilt',gold],[height-.055,.067,'stone',alabaster],[height,.037,'gilt',gold]]){
    b.rod(m,col,at(0,h),at(n,h),r,r,8);
  }
  for(let i=0;i<=n;i++){
    const p=at(i,0);
    b.block('stone',pearl,p.x,p.y+height*.5,p.z,.219,height,.219);
    b.block('gilt',gold,p.x,p.y+height,p.z,.29,.076,.29);
    b.block('stone',alabaster,p.x,p.y+.145,p.z,.32,.29,.32);
    if(lamps&&i%3===0)lamp(b,p.x,p.y+height,p.z,.695);
    else b.bead('stone',pearl,p.x,p.y+height+.127,p.z,.121,.152,.121,undefined,7);
    if(i===n)continue;
    for(const k of [-1,1])b.rod('gilt',champagne,at(i+.5,k===-1?.239:height-.066),at(i+.5+k*.5,.58*height),.026,.026,6);
    b.rod('gilt',gold,at(i,.58*height),at(i+.5,height-.066),.026,.026,5);
    b.rod('gilt',gold,at(i+.5,.239),at(i+1,.58*height),.026,.026,5);
    const q=at(i+.5,.57*height);
    b.gem(i%2?rose:teal,q.x,q.y,q.z,.095,.175,.104);
  }
}
