// A family of red foxes. The masks, brows, whiskers, stockings, ear
// linings and white brush tips all follow the same articulated parts.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,sin,cos,PI,TAU,sqrt,s,abs,lerp,max,seed} from './wildrose-plan.js?v=falls11';

const ember=C(0xe76a20),russet=C(0xb34218),mask=C(0xffe7c5),white=C(0xfff8df);
const dark=C(0x3b2020),black=C(0x20151a),blush=C(0xec8d7f),brown=C(0x8c4417),gold=C(0xd57f2c);
const leaf=C(0x71a437),moss=C(0x346037);
function groom(){
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.71});
  mat.onBeforeCompile=shader=>{
    const prefix='varying vec3 coat;\n';
    shader.vertexShader=prefix+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncoat=position;');
    shader.fragmentShader=prefix+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float edge=1.-abs(dot(normal,normalize(vViewPosition)));
      float shaft=sin(317.*coat.x+217.*coat.z+6.*sin(43.*coat.y));
      float velvet=sin(318.*coat.z+130.*coat.x+11.*sin(17.*coat.y));
      float taper=1.-smoothstep(.41,2.8,length(fwidth(coat))*311.);
      outgoingLight*=.925+taper*(.031*shaft+.024*velvet);
      outgoingLight+=vec3(.431,.18,.071)*edge*edge*edge;
      #include <opaque_fragment>`);
  };
  return mat;
}
function face(low,coat,cub){
  const b=new Bed();
  const auburn=coat.clone().lerp(russet,.34),cheek=coat.clone().lerp(mask,.689);
  // Wider cheeks sharpen to the muzzle. The mask rises towards each ear.
  b.sheet(low?17:28,low?11:19,(u,v)=>{
    const a=u*TAU,y=(2*v-1)*.999,d=sqrt(1-y*y);
    const x=cos(a)*d*(.353-.052*y+.037*(1-s(abs(y+.17),.03,.49)));
    const z=sin(a)*d*.314;
    const y0=.32*y,curve=-.124+.617*abs(x)**1.47;
    const split=1-s(y0-curve,-.039,.011);
    const hue=auburn.clone().lerp(coat,s(z,-.21,.14)).lerp(mask,split*s(z,-.144,.137));
    return [V(x,y0,z),hue];
  },true);
  // Paired cheek tufts, lower jaw and tapered upper muzzle.
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const begin=V(side*.219,-.074-j*.037,.014);
      const end=V(side*(.411-.015*j),-.047-.067*j,-.011);
      b.tube(t=>begin.clone().lerp(end,t),t=>.106*(1.01-t),j?mask:coat,j?mask:cheek,7,3);
    }
  }
  b.ellipse(V(0,-.162,.262),V(.161,.086,.118),mask,13,7);
  b.sheet(low?10:18,10,(u,t)=>{
    const a=u*TAU,r=.171-.093*t;
    const p=V(r*cos(a),-.114+.054*t+.77*r*sin(a),.201+.229*t);
    return [p,mask.clone().lerp(coat,s(sin(a),-.042,.22))];
  },true);
  for(const side of [-1,1]){
    b.ellipse(V(side*.053,-.116,.373),V(.092,.068,.079),white,10,7);
    b.tube(t=>V(side*(.043+.093*t),-.161-.018*sin(PI*t)+.011*t,.436-.082*t),.008,dark,brown,4,6);
    const brow=t=>V(side*(.103+.122*t),.135+.031*sin(t*PI)-.043*t,.259-.054*t);
    b.tube(brow,t=>.008+.007*sin(t*PI),russet,dark,6,5);
    if(!low)for(let j=0;j<3;j++){
      b.tube(t=>V(side*(.103+.137*t),-.107-.021*j+.017*sin(t*PI),.408-.026*t),t=>.0037-.0021*t,brown,mask,3,4);
    }
  }
  b.ellipse(V(0,-.046,.441),V(.083,.058,.058),black,12,8);
  b.ellipse(V(-.021,-.021,.488),V(.023,.011,.006),mask,6,4);
  return b;
}
function ear(sign,coat){
  const b=new Bed();
  b.sheet(13,8,(u,t)=>{
    const a=u*TAU,w=.151*(1-.96*t**1.19);
    const x=sign*(.092*t+.021*sin(t*PI))+w*cos(a);
    const p=V(x,.394*t-.061,.76*w*sin(a)-.027*t);
    const color=coat.clone().lerp(dark,s(t,.463,.82));
    return [p,color];
  },true);
  b.sheet(5,7,(u,t)=>{
    const w=.103*(1-.93*t),middle=1-abs(2*u-1);
    const x=sign*(.091*t+.022*sin(t*PI))+(2*u-1)*w;
    const p=V(x,.312*t+.017,.121-.118*t+.013*middle);
    return [p,mask.clone().lerp(blush,.73*middle+.15)];
  });
  return b;
}
function eyes(cub){
  const b=new Bed();
  for(const k of [-1,1]){
    const p=V(.141*k,0,.243);
    const r=cub?.083:.073;
    b.ellipse(p,V(r,.087,.068),black,13,8);
    b.ellipse(p.clone().add(V(.004*k,-.004,.023)),V(.061,.064,.057),(u,v)=>gold.clone().lerp(dark,v),12,7);
    b.ellipse(p.clone().add(V(.004*k,.004,.039)),V(.046,.061,.052),black,11,7);
    b.ellipse(p.clone().add(V(-.017,.036,.083)),V(.021,.024,.016),white,7,4);
    b.ellipse(p.clone().add(V(.021,-.019,.089)),V(.009,.009,.006),white,6,4);
  }
  return b;
}
function body(low,coat){
  const b=new Bed();
  b.ellipse(V(0,.491,-.021),V(.256,.277,.497),(u,v)=>mask.clone().lerp(coat,s(v,.183,.487)),16,11);
  b.ellipse(V(0,.591,.239),V(.237,.318,.246),coat,14,9);
  b.ellipse(V(0,.569,.327),V(.181,.249,.17),mask,13,9);
  for(let i=0;i<5;i++){
    const a=(i-2)*.284;
    b.tube(t=>V(.211*sin(a)*t,.71-.186*t-.077*t*cos(a),.423+.079*sin(PI*t)),
      t=>.071*(1.01-t),mask,white,6,4);
  }
  return b;
}
function leg(sign,front,coat){
  const b=new Bed();
  const knee=t=>V(sign*.014*sin(PI*t),-.411*t,(front?-.061:.134)*sin(PI*t));
  b.tube(knee,t=>.061+.059*(1-s(t,.11,.53)),coat,dark,8,7);
  b.ellipse(V(0,-.401,.027),V(.083,.061,.104),dark,8,5);
  for(let j=-1;j<=1;j++)b.ellipse(V(.037*j,-.421,.092),V(.034,.034,.051),dark,5,4);
  return b.geometry();
}
function tail(coat){
  const b=new Bed();
  const curve=t=>V(.17*sin(t*PI),.041+.536*t*t-.307*sin(PI*t),-1.051*t);
  const width=t=>.081*(1-t)+.184*sin(t*PI)**.71;
  b.tube(t=>curve(.674*t),t=>width(.674*t),coat,coat,14,12);
  b.tube(t=>curve(.674+.326*t),t=>width(.674+.326*t),mask,white,14,7);
  return b;
}
function cub(parent,index,low,material){
  const young=index!==0,sign=index===1?-1:1;
  const coat=[ember,C(0xee8935),C(0xca5926)][index];
  const root=new T.Group();root.name=young?'Fox kit '+index:'Vixen';parent.add(root);
  const torso=body(low,coat).build(root,'Fox body',material);
  const skull=new T.Group();skull.position.set(0,.844,.387);root.add(skull);
  skull.scale.setScalar(young?1.196:1);
  face(low,coat,young).build(skull,'Fox mask',material);
  const gaze=eyes(young).build(skull,'Bright eyes',material);gaze.position.y=.047;
  const ears=[-1,1].map(k=>{
    const m=ear(k,coat).build(skull,'Ear',material);m.position.set(k*.19,.183,-.039);
    m.rotation.z=-k*.121;return m;
  });
  const paws=[];
  for(const k of [-1,1])for(const fore of [false,true]){
    const p=new T.Mesh(leg(k,fore,coat),material);
    p.name='Fox paw';p.position.set(k*.136,.462,fore?.259:-.271);root.add(p);
    paws.push({p,phase:k*(fore?1:-1)});
  }
  const brush=tail(coat).build(root,'White-tipped brush',material);
  brush.position.set(0,.498,-.419);
  const shadow=new T.Mesh(new T.CircleGeometry(1,29),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;void main(){gl_FragColor=vec4(.04,.016,.007,.54*(1.-smoothstep(.16,.99,length(p))));}`
  }));
  shadow.position.y=.019;shadow.scale.set(.562,.843,1);shadow.rotation.x=-PI/2;root.add(shadow);
  root.scale.setScalar([1.19,.791,.731][index]);
  const center=V();
  let heard=-121;
  function animate(t,age){
    const waiting=t-heard,focus=s(waiting,0,.34)*(1-s(waiting,2.41,3.51));
    const p=age-(index===2?.81:.147);
    const visit=s(p,0,2.03)*(1-s(p,14,17.31));
    const move=young?sin(PI*visit):0;
    const side=young?sign*(.914+.47*visit):0;
    const z=young?.476+2.124*visit:1.31;
    root.position.set(side,.013,z);
    const tilt=young?sign*(.213-.639*visit):-.24;
    root.rotation.y=tilt+.079*sin(t*.63+index);
    const step=visit*PI*8;
    for(const {p,phase} of paws){
      p.rotation.x=.433*move*phase*sin(step);
      p.position.y=.462+.074*move*max(0,phase*cos(step));
    }
    const hop=.063*move*abs(sin(step));
    skull.position.y=.837+hop+.021*sin(2.43*t+index);
    torso.position.y=hop+.009*sin(2.43*t+index);
    const watch=visit+focus;
    skull.rotation.set(.037*sin(1.73*t)-.092*watch,-.47*tilt+.115*sin(t+index),
      .067*sin(1.88*t+index)+.227*focus+.061*visit);
    gaze.scale.y=.049+.951*s(abs(sin(t*(.711+.121*index)+.67+1.27*index)),.017,.124);
    for(let j=0;j<ears.length;j++){
      const k=j*2-1;
      ears[j].rotation.z=-k*(.114+.074*sin(t*2.6+j+index)+.21*focus);
      ears[j].rotation.x=.209*sin(t*.89+j)+.13*sin(t*4.67+index)*watch;
    }
    brush.rotation.y=-sign*(.746+.31*sin(t*2.59+index)+.281*watch*cos(t*5.37));
    brush.rotation.x=.13+.091*sin(t*1.93);
    center.copy(root.position);center.y+=root.scale.y*.73;
    center.applyMatrix4(parent.matrixWorld);
  }
  return {animate,center,touch:t=>{heard=t}};
}

function oak(group,{bark,low}){
  const trunk=new Bed(),leaves=new Bed(),r=seed(39848);
  function rim(a,scale,z){
    return V(scale*2.754*cos(a),.161+scale*2.933*sin(a),z);
  }
  // Split trunk, cut end and shaded hollow inside the log.
  trunk.sheet(61,24,(u,v)=>{
    const a=PI*u;
    const radius=1+.071*sin(a*11+.61*v)+.123*cos(a*6+7*v)+.041*sin(17*a+v);
    return [rim(a,radius,1.177-4.81*v),C(0xa87342),0,u*4,v*2];
  });
  trunk.sheet(61,7,(u,v)=>{
    const a=PI*u,r=1+.071*sin(a*11)+.123*cos(a*6)+.041*sin(17*a);
    const dist=lerp(.76,r,v);
    return [rim(a,dist,1.177+.127*sin(v*PI)),C(0xcca36b).multiplyScalar(.863+.143*cos(v*19)),0,u*2,v];
  });
  trunk.sheet(43,9,(u,v)=>[rim(PI*u,.761-.289*v,1.177-4*v),C(0x6a4230).multiplyScalar(.5-.451*v),0,u*3,v]);
  trunk.ellipse(V(0,.4,-2.8),V(2.97,2.49,.33),C(0x230f0a),16,7);
  for(let k=0;k<15;k++){
    const a=PI*(k+.4)/15,sign=k%2?1:-1;
    const root=t=>rim(a,1+.069*sin(5*t+k)+.273*t*t,1.261-4.817*t);
    trunk.tube(root,t=>.073+.143*t,wood,C(0x825131),7,12);
    for(let j=0;j<12;j++){
      const p=root(r());p.y+=.116;
      leaves.leaf(p,k+j*2.399,.661,r(-.311,.517),.134,moss,leaf,.19,4);
    }
  }
  for(const k of [-1,1]){
    for(let j=0;j<4;j++){
      const path=t=>V(k*(2.417+j*.363+.371*sin(PI*t)),.037+1.31*(1-t)**3,-1.4+t*(3.61+.371*j));
      trunk.tube(path,t=>.391*(1.013-t),C(0x896236),C(0x624934),8,7);
    }
  }
  // Ferns tuck the roots into the bank, with a russet bed of leaves
  // behind the cubs at the mouth of the log.
  for(let j=0;j<179;j++){
    const p=V(r(-2.17,2.17),.026,r(-1.28,1.099));
    const tint=C(0xcd6832).lerp(C(0xe5a347),r());
    leaves.leaf(p,r(0,TAU),r(.111,.491),r(-.021,.051),r(.037,.114),C(0x6e3818),tint,0,3);
  }
  for(const k of [-1,1])for(let i=0;i<11;i++){
    const p=V(k*r(2.481,3.817),.019,r(.19,2.661));
    for(let j=0;j<10;j++)leaves.leaf(p,j*2.41,r(.383,.791),r(.211,.794),.118,moss,leaf,0,4);
  }
  trunk.build(group,'Old oak den',new T.MeshStandardMaterial({map:bark||null,vertexColors:true,side:T.DoubleSide,roughness:.94}));
  leaves.build(group,'Fern canopy',new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
}
const wood=C(0x835c3d);
export function den(parent,art,state){
  const group=new T.Group();group.name='Foxglove Hollow';group.position.set(-46.7,2.73,33);
  group.rotation.y=Math.atan2(2.7,-8);parent.add(group);
  oak(group,art);
  const material=groom();
  const family=[0,1,2].map(i=>cub(group,i,art.low,material));
  function tick(t,eye){
    group.visible=(eye.x+46.7)**2+(eye.z-33)**2<(art.low?17:28)**2;
    if(!group.visible)return;
    group.updateWorldMatrix(true,false);
    for(const actor of family)actor.animate(t,state.ages[4]);
  }
  function touch(ray,t){
    if(!group.visible)return;
    for(const [index,actor] of family.entries()){
      if(ray.ray.origin.distanceTo(actor.center)>13||ray.ray.distanceSqToPoint(actor.center)>.697**2)continue;
      actor.touch(t);
      return {at:actor.center.clone(),hz:494+index*83,notes:[1,1.25],text:'Look at those ears! A little fox is listening.'};
    }
  }
  return {tick,touch};
}
