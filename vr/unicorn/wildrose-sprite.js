// Rill, a little freshwater dragon. The membrane is shared across
// the shoulder and wrist and rolls up alongside the tail on a dive.
import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
import {rig} from './little-friends.js?v=forest45';
import {envelope,iris,eye} from './wildrose-eyes.js?v=fawn44';

const {PI,cos,sin,max,abs}=Math;
const {smoothstep:s}=T.MathUtils;
const indigo=C(0x193873),blue=C(0x087bd4),mint=C(0x09c7af),foam=C(0x88f8f3);
const gold=C(0xffb53c),light=C(0xffed97),ivory=C(0xfff5db),irisPink=C(0xffa6b2),ink=C(0x281637);
export const tints=[0xdc2466,0x008f86,0x7731d7];
const bell=(x,w)=>Math.exp(-(x*x)/(w*w));
function opal(shade){
  const mat=new T.MeshStandardMaterial({roughness:.487,metalness:.089,vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.gemTone=shade;
    shader.vertexShader='varying vec3 scales;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      scales=position*vec3(64.,52.,64.);
    `);
    shader.fragmentShader='uniform vec3 gemTone;varying vec3 scales;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`
        #include <color_fragment>
        float cool=smoothstep(.021,.172,max(diffuseColor.g,diffuseColor.b)-diffuseColor.r);
        float high=max(diffuseColor.g,diffuseColor.b);
        vec3 tint=mix(gemTone,vec3(1.),pow(diffuseColor.r,1.29));
        float gleam=.5+.5*cos(1.41*scales.z+sin(scales.y+scales.x));
        float detail=1.-smoothstep(.78,4.1,length(fwidth(scales)));
        diffuseColor.rgb=mix(diffuseColor.rgb,tint*(high+.23*detail*gleam),cool*.895);
      `).replace('#include <opaque_fragment>',`
        float rim=1.-abs(dot(normalize(vViewPosition),normal));
        outgoingLight+=rim*rim*(.28*diffuseColor.rgb+cool*vec3(.08,.154,.216));
        #include <opaque_fragment>
      `);
  };
  return mat;
}

function wing(kin,d,low){
  const shoulder=kin.joint('Shoulder '+d,kin.trunk,.163*d,.246,.053);
  const elbow=V(.451*d,.127,-.137);
  const wrist=kin.joint('Wrist '+d,shoulder,...elbow.toArray());
  const inner=kin.shape(shoulder),outer=kin.shape(wrist,(_p,_u,v)=>1-s(v,0,.61));
  const root=u=>V(.012*d,.042-.221*u,-.311*u);
  const hinge=u=>elbow.clone().add(V(d*(-.114*u+.057*sin(PI*u)),-.359*u,-.387*u));
  const edge=u=>{
    const a=PI*.538*u;
    const k=.69-.087*u+.171*cos(TAU*u*4);
    return V(d*(.427+k*cos(a)),.148-.557*u+.241*cos(a)-.079*sin(PI*u)+.084*cos(TAU*4*u),
      -.078-.887*u-.083*sin(a)+.096*cos(TAU*4*u));
  };
  const section=(u,v)=>hinge(u).lerp(edge(u),v).sub(elbow);
  inner.sheet(12,6,(u,v)=>{
    const p=root(u).lerp(hinge(u),v);
    p.y+=.052*sin(v*PI)*sin(TAU*u*4);
    return [p,indigo.clone().lerp(mint,.25+.41*v+.15*cos(TAU*u*4))];
  });
  outer.sheet(low?24:40,9,(u,v)=>{
    const p=section(u,v);
    p.y+=.071*sin(v*PI)*sin(TAU*u*4);
    const c=blue.clone().lerp(foam,.163+.347*v+.177*cos(4*TAU*u));
    return [p,c.lerp(ivory,s(v,.83,1)*.674)];
  });
  for(let j=0;j<=4;j++){
    const v=j/4;
    inner.tube(t=>root(v).lerp(hinge(v),t),t=>j===0?.044-.016*t:.017-.008*t,blue,foam,6,6);
    outer.tube(t=>section(v,t),t=>j===0?.027-.016*t:.016-.009*t,foam,gold,6,7);
    const edgeDot=kin.shape(wrist);
    edgeDot.ellipse(section(v,1),V(.021,.03,.027),light,7,5);
    if(j<4){
      for(const k of [.676,.811]){
        const q=section(v+.087,k);
        q.y+=.071*sin(k*PI)*sin(TAU*(v+.087)*4);
        edgeDot.ellipse(q,V(.029,.016,.03),ivory,7,4);
      }
    }
  }
  return (flap,fold)=>{
    shoulder.rotation.set(.054*flap,d*(.119+.762*fold),d*(.041+.634*flap)*(1-.784*fold),'YZX');
    wrist.rotation.set(.18*flap,d*(.014+.394*fold),-d*(.064+.331*flap+.363*fold),'YZX');
  };
}
function face(kin,head,low){
  const skin=kin.shape(head),lids=[],fins=[];
  const lens=iris('#029099','#b5ffbd',.814);
  const crown=(a,b)=>{
    const x=sin(a)*cos(b),y=sin(b),z=cos(a)*cos(b);
    return V(x*(.342+.031*bell(y+.29,.341)),.301*y,
      .277*z+.069*bell(y+.426,.231)*s(z,.117,.812));
  };
  skin.sheet(low?42:59,low?29:39,(u,v)=>{
    const p=crown(TAU*u,(v-.5)*PI*.9999),x=abs(p.x);
    const c=blue.clone().lerp(mint,.84-.517*s(p.y,.061,.292));
    c.lerp(foam,.337*bell(x-.153,.149)*s(p.z,.071,.222));
    c.lerp(ivory,1-s(p.y,-.217,-.031-.293*x));
    c.lerp(irisPink,1.11*bell(x-.244,.059)*bell(p.y+.064,.049)*s(p.z,.076,.187));
    return [p,c];
  },true,true);
  const jaw=kin.joint('Chin',head,0,-.167,.197),lips=kin.shape(jaw);
  lips.ellipse(V(0,-.027,.067),V(.146,.064,.147),ivory,15,8);
  lips.ellipse(V(0,-.014,.147),V(.091,.031,.066),ink,12,7);
  lips.ellipse(V(0,-.017,.167),V(.063,.018,.051),irisPink,11,6);
  skin.ellipse(V(0,-.116,.286),V(.164,.082,.133),(_,v)=>ivory.clone().lerp(foam,.636*v),15,9);
  skin.tube(t=>V(.231*(t-.5),-.196+.052*(2*t-1)**2,.397-.031*(2*t-1)**2),
    t=>.006*sin(t*PI)+.002,ink,ink,6,13);
  for(const d of [-1,1]){
    skin.ellipse(V(.066*d,-.086,.399),V(.018,.021,.01),indigo,7,4);
    lids.push(eye(kin,head,d,lens,low,{x:.171,y:.036,z:.245,yaw:.453,scale:.968,gaze:.119,shade:mint,liner:indigo,lowerShade:foam}));
    skin.tube(t=>V(d*(.131+.109*t),.162+.042*sin(t*PI),.221-.086*t),
      t=>.004+.012*sin(PI*t),blue,indigo,6,8);
    const horn=t=>V(d*(.149+.027*t+.059*sin(PI*t)),.221+.293*t,.011-.253*t*t);
    skin.tube(horn,t=>.067-.058*t,gold,light,10,13);
    for(let j=1;j<4;j++){
      const p=horn(j/5),r=.065-.0114*j;
      const cross=horn(j/5+.01).sub(p).normalize();
      const side=V(1,0,0).cross(cross).normalize(),up=cross.clone().cross(side);
      skin.tube(t=>p.clone().addScaledVector(up,r*cos(TAU*t)).addScaledVector(side,r*sin(TAU*t)),.011,ivory,gold,5,12);
    }
    const pin=kin.joint('Gills '+d,head,d*.236,.01,-.059),ear=kin.shape(pin);
    const edge=(u,v)=>{
      const h=.337+.081*cos(3*TAU*u);
      return V(d*h*v*(.83+.121*sin(u*PI)),v*(.257-.391*u),-.279*v+.027*sin(TAU*u*3));
    };
    ear.sheet(21,8,(u,v)=>[edge(u,v),blue.clone().lerp(foam,.329+.529*v)]);
    for(let j=0;j<=3;j++){
      ear.tube(t=>edge(j/3,t),t=>.021-.011*t,indigo,mint,6,5);
      ear.ellipse(edge(j/3,1),V(.027,.034,.029),light,6,4);
    }
    fins.push(pin);
    for(let j=0;j<4;j++){
      const p=crown(d*(.31+.279*j),.713+.066*sin(j*5));
      p.z+=.007;
      skin.ellipse(p,V(.017,.015,.016),ivory,6,4);
    }
  }
  for(let j=0;j<3;j++){
    const y=.141-j*.083;
    skin.tube(t=>V(.024*sin(PI*t),.233+.194*t,y-.213*t*t),t=>.067-.061*t,blue,mint,9,9);
  }
  return (t,blink,purr)=>{
    for(const move of lids)move(blink);
    jaw.rotation.x=.216*purr;
    for(const [i,f] of fins.entries())f.rotation.y=(i===1?1:-1)*(.149+.251*sin(t*5.128)+.19*purr);
  };
}
function tail(kin,low){
  const list=[];
  const length=1.109;
  let parent=kin.trunk;
  const n=6;
  for(let i=0;i<n;i++){
    const q=kin.joint('Tail '+(1+i),parent,0,i===0?.051:0,i===0?-.311:-length/n);
    const b=kin.shape(q,(_,u,v)=>1-s(v,0,1));
    b.sheet(low?11:15,6,(u,v)=>{
      const r=.018+.169*(1-(i+v)/n)**1.263;
      const c=blue.clone().lerp(mint,.493+.17*sin(v*TAU*3));
      return [V(r*cos(TAU*u),r*sin(TAU*u),-v*length/n),
        c.lerp(ivory,.86*s(-sin(TAU*u),.46,.944))];
    },true);
    const spur=kin.shape(q);
    const h=.018+.138*(1-i/n);
    spur.tube(t=>V(0,h*(.854+.918*t),-.104*t),t=>.043*(1-.92*t),mint,light,6,5);
    list.push(q);parent=q;
  }
  const last=kin.shape(parent);
  for(const d of [-1,1]){
    last.sheet(6,8,(u,v)=>{
      const w=.097*sin(PI*v)**.76;
      return [V(.066*sin(PI*u),d*(.154*v+w*(2*u-1)),-.123-.271*v),blue.clone().lerp(foam,.173+.76*v)];
    });
  }
  return (time,tuck)=>{
    for(const [i,q] of list.entries()){
      q.rotation.x=.102+.131*sin(time*2.876-i*.526)+.137*tuck;
      q.rotation.y=.248*cos(time*2.623-i*.727)+.146*tuck;
    }
  };
}
export function sprite(parent,low){
  const shade={value:C(tints[1])},kin=rig('Rill',opal(shade));
  const trunk=kin.shape();
  trunk.sheet(low?21:30,low?21:31,(u,v)=>{
    const a=TAU*u,b=(v-.5)*PI*.999;
    const z=sin(b),r=cos(b)*(.266+.059*z);
    const p=V(r*cos(a),.063+.119*z+r*1.177*sin(a),.539*z);
    const c=blue.clone().lerp(mint,.431+.357*cos(a)*cos(a));
    c.lerp(foam,.453*cos(9*TAU*v)**4);
    c.lerp(ivory,s(-sin(a),.267,.793));
    return [p,c];
  },true);
  const neck=kin.joint('Neck',kin.trunk,0,.168,.284);
  const n=kin.shape(neck,p=>1-s(p.y,-.087,.134));
  n.ellipse(V(0,.179,.037),V(.203,.251,.223),(_,v)=>foam.clone().lerp(blue,v),16,10);
  const head=kin.joint('Head',neck,0,.306,.213);
  const eyes=face(kin,head,low);
  const wings=[-1,1].map(d=>wing(kin,d,low));
  const bend=tail(kin,low),feet=[];
  for(const d of [-1,1])for(const front of [true,false]){
    const foot=kin.joint((front?'Hand ':'Paw ')+d,kin.trunk,d*.17,front?.104:.036,front?.264:-.136);
    const arm=kin.shape(foot);
    arm.tube(t=>V(d*.083*sin(PI*t),-.327*t,-.069*t),t=>.079+.031*cos(t*PI),mint,foam,8,8);
    arm.ellipse(V(0,-.301,-.04),V(.081,.094,.092),foam,11,7);
    for(let j=-1;j<=1;j++){
      const p=V(.052*j,-.337,.034-.026*j*j);
      arm.ellipse(p,V(.041,.052,.064),ivory,7,5);
    }
    feet.push({d,front,foot});
  }
  const mesh=kin.finish(parent);
  envelope(mesh,0,1.977);
  const muzzle=V();
  function tick(t,{tint,fold,peek,bank,affection,smile}){
    shade.value.set(tints[tint]);
    const beat=t*9.486;
    for(const flap of wings)flap(sin(beat),fold);
    for(const {d,front,foot} of feet){
      foot.rotation.x=(front?-.107:.651)+.169*sin(beat*.456+d*.733)+.763*fold;
      foot.rotation.z=d*(.139+.231*sin(beat*.6)+.533*affection);
    }
    neck.rotation.x=.059*cos(t*2.211)+.231*peek+.073*fold;
    head.rotation.set(.062+.061*sin(t*3.776)-.134*peek-.173*affection,.194*cos(2.281*t)-.198*(1-fold)*(1-affection),.147*sin(t*1.627)-.53*bank);
    bend(t,fold);
    eyes(t,max(affection,s(cos(t*2.047+.173*sin(t)),.975,.999)),smile);
    head.updateWorldMatrix(true,false);
    muzzle.set(0,-.11,.41).applyMatrix4(head.matrixWorld);
  }
  return {mesh,head,muzzle,tick};
}
