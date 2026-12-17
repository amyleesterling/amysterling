import * as T from 'three';
import {Inlay} from './ornaments.js?v=opal5';
import {Bed,softPetals} from './hollow-botany.js?v=forest45';
import {V,C,PI,TAU,sin,cos,abs,lerp,seed} from './wildrose-plan.js?v=falls11';
import {rose} from './wildrose-woods.js?v=rooted57';

const walnut=0x64372a,spruce=0x16706b,oak=0xae6942,flax=0xf3cf91;
const stone=0x9c9181,copper=0x8d4827,brass=0xf2ae49,tile=0x277d80,slate=0x394152;

function casement(b,x,y,z,wide){
  const w=wide?.89:.731,h=.93;
  b.block('wood',walnut,x,y,z,w+.19,h+.19,.186);
  b.block('light',0xffce75,x,y,z+.077,w,h,.087);
  for(const side of [-1,1]){
    const xo=x+side*(w*.5+.263);
    for(let k=0;k<6;k++)b.block('wood',spruce,xo,y-.451+k*.18,z,.317,.161,.107,[-.111,0,0]);
  }
  b.block('wood',walnut,x,y,z+.156,.077,h,.054);
  b.block('wood',walnut,x,y,z+.169,w,.064,.05);
  b.block('wood',oak,x,y-.599,z+.11,w+.461,.112,.339);
}
function cottage(group,low,state){
  const b=new Inlay(low),rand=seed(2334);
  for(let i=0;i<3;i++)for(let j=-3;j<=3;j++){
    b.block('stone',C(stone).multiplyScalar(rand(.68,1.241)),j*.929,-.527+i*.351,0,.913,.331,5.531);
  }
  b.block('stone',flax,0,2.11,0,6.27,3.83,5.21);
  for(const sign of [-1,1]){
    const z=2.611*sign;
    b.cloth('stone',flax,(u,v)=>V((u-.5)*6.221*(1-v),4.011+3.071*v,z),3,3);
    for(const x of [-3.11,-1.11,1.11,3.11])b.block('wood',walnut,x,2.111,z,.184,4.136,.204);
    for(const h of [.331,2.304,4.038])b.block('wood',oak,0,h,z,6.49,.177,.241);
    for(let j=0;j<3;j++){
      const h=.913*j+4.796,w=(7.08-h)*1.99;
      b.block('wood',walnut,0,h,z,w,.097,.096);
    }
    for(const x of [-2.21,-1.11,0,1.11,2.21]){
      const h=3.121-.919*abs(x);
      b.block('wood',walnut,x,4.071+h*.5,z,.123,h,.147);
    }
    b.block('wood',oak,3.141*sign,4.071,0,.156,.147,5.617);
    for(const at of [-2.53,-.219,2.53])b.block('wood',walnut,3.15*sign,2.064,at,.177,3.891,.183);
    for(const at of [-1.29,1.19]){
      b.block('wood',walnut,3.14*sign,2.89,at,.171,.97,1.08);
      b.block('light',0xffca6c,3.21*sign,2.89,at,.062,.861,.947);
      b.block('wood',walnut,3.24*sign,2.89,at,.062,.841,.071);
      b.block('wood',walnut,3.24*sign,2.89,at,.062,.047,.941);
    }
    // Each slope has a deep carved fascia and staggered cedar shakes.
    const pitch=PI/4;
    b.block('wood',walnut,sign*1.756,5.426,0,5.171,.216,6.581,[0,0,-sign*pitch]);
    for(let row=0;row<12;row++){
      const x=.156+.299*row,y=7.342-x;
      const tint=C(tile).lerp(C(slate),.57*row/12);
      for(let k=0;k<14;k++){
        const z=(k-6.5)*.476;
        const color=tint.clone().multiplyScalar(rand(.77,1.221));
        b.block('slate',color,sign*x,y,z,.516,.12,.472,[0,0,-sign*(pitch-.081)]);
      }
    }
    b.block('wood',oak,sign*1.756,5.426,3.37,5.172,.211,.216,[0,0,-sign*pitch]);
  }
  b.rod('wood',copper,V(0,7.318,-3.53),V(0,7.318,3.57),.176,.174,12);
  for(const x of [-2.11,2.11])for(const y of [1.374,3.186])casement(b,x,y,2.721,true);
  casement(b,0,3.177,2.721,false);
  b.block('wood',walnut,0,1.18,2.717,1.543,2.136,.252);
  for(let j=0;j<7;j++)b.block('wood',spruce,(j-3)*.186,1.149,2.859,.178,1.98,.081);
  b.ring('gilt',brass,0,1.657,2.956,.217,.043);
  b.bead('light',0xffbc58,0,1.656,2.928,.216,.216,.031);
  b.bead('gilt',brass,.467,.917,2.963,.083);
  for(let k=0;k<3;k++)b.block('stone',stone,0,.18-.143*k,3.12+.293*k,2.19+.131*k,.18,.401);
  b.ring('wood',oak,0,5.133,2.79,.674,.116);
  b.bead('light',0xffd776,0,5.134,2.724,.661,.661,.089);
  for(let j=0;j<8;j++){
    const a=j*PI*.25;
    b.rod('wood',walnut,V(0,5.134,2.854),V(.613*sin(a),5.134+.613*cos(a),2.854),.036);
  }
  b.block('stone',stone,-1.93,6.131,-1.31,.763,3.74,.81);
  for(let j=0;j<3;j++)b.block('stone',j===1?copper:stone,-1.93,7.721+.174*j,-1.31,.97,.163,.971);
  const bed=new Bed();
  for(const x of [-2.11,2.11])for(const y of [.797,2.617]){
    b.block('wood',oak,x,y-.093,3.033,1.47,.273,.41);
    for(let j=0;j<11;j++){
      const pos=V(x+(j-5)*.116,y+.071+rand(0,.09),3.177);
      bed.leaf(pos,j*2.4,.241,rand(-.21,.26),.076,C(0x286632),C(0x85bd51),.171,3);
      rose(bed,pos,.126,V(0,.614,.789),j%3===0,0);
    }
  }
  bed.build(group,'Window boxes',softPetals(state.clock));
  const facade=b.finish(group,false);facade.name='Willow Mill cottage';
}

function wheel(group,low){
  const b=new Inlay(low);
  const radial=(a,r,z)=>V(r*cos(a),r*sin(a),z);
  for(const z of [-.627,.627]){
    for(const r of [2.406,2.696])b.ring('wood',walnut,0,0,z,r,.127,undefined,undefined,48);
    b.ring('wood',slate,0,0,z,.53,.109);
    for(let j=0;j<12;j++){
      const a=TAU*j/12;
      b.block('wood',oak,1.32*cos(a),1.32*sin(a),z,2.33,.19,.178,[0,0,a]);
      const p=radial(a,2.406,z+.087);
      b.bead('gilt',brass,p.x,p.y,p.z,.082,.082,.096,null,7);
    }
  }
  b.rod('wood',copper,V(0,0,-.911),V(0,0,.991),.293,.293,13);
  b.bead('gilt',brass,0,0,1.01,.251,.251,.13);
  for(let j=0;j<28;j++){
    const a=j*TAU/28;
    b.block('wood',j%2?oak:0x8c5235,2.532*cos(a),2.532*sin(a),0,.67,.122,1.473,[0,0,a+.119]);
  }
  const assembly=b.finish(group,false);
  assembly.name='Willow waterwheel';assembly.position.set(4.85,1.181,3.82);
  return assembly;
}

function millrace(group,low,state){
  const b=new Inlay(low),water=new Bed();
  for(const side of [-1,1]){
    const z=3.82+side*.381;
    b.block('wood',oak,8.824,4.721,z,7.09,.417,.137,[0,0,.054]);
    for(const x of [7.917,10.741]){
      b.rod('wood',walnut,V(x,-2.719,z),V(x,4.87,z),.123,.103);
      for(const direction of [-1,1])b.rod('wood',oak,V(x,3.017,z),V(x+direction*1.14,4.521,z),.083);
    }
    b.rod('wood',walnut,V(7.917,1.317,z),V(10.741,3.027,z),.076);
    b.rod('wood',walnut,V(10.741,1.317,z),V(7.917,3.027,z),.076);
  }
  b.block('wood',walnut,8.824,4.521,3.82,7.23,.111,.947,[0,0,.054]);
  b.rod('wood',walnut,V(4.85,1.181,-1.717),V(4.85,1.181,3.82),.219,.212);
  b.block('wood',oak,4.85,.32,2.72,.471,3.914,.413);
  b.finish(group,false);
  water.sheet(9,31,(u,v)=>{
    const d=v*8.119;
    const y=4.91-.054*d-.494*(Math.max(0,d-6.86))**2;
    const p=V(12.29-d,y+.013*sin(42*u),3.82+.631*(u-.5));
    return [p,C(0x8bdce2)];
  });
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:state.clock,pulse:state.pulses[6]},
    vertexShader:`varying vec2 st;void main(){
      st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`uniform float pulse,time;varying vec2 st;
      void main(){
        float f=.5+.26*cos(st.y*82.-time*16.)+.21*sin(st.x*38.+st.y*173.-time*21.);
        gl_FragColor=vec4(.43+.49*f,.79+.18*f,1.,pulse*.76);
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;water.build(group,'Sluice',material);
}

export function mill(parent,art,state){
  const group=new T.Group();group.position.set(44,1.851,19.91);
  group.name='Willow Mill';group.rotation.y=-.5*PI;parent.add(group);
  cottage(group,art.low,state);millrace(group,art.low,state);
  const spin=wheel(group,art.low);
  const droplets=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshStandardMaterial({
    color:0xe2fcff,roughness:.21,emissive:0x335b6a
  }),art.low?35:81);
  droplets.frustumCulled=false;droplets.name='Sluice spray';group.add(droplets);
  const m=new T.Matrix4();
  let last=0;
  return function tick(t,eye){
    const amount=state.pulses[6].value;
    group.visible=eye.distanceToSquared(group.position)<(art.low?37:58)**2;
    droplets.visible=amount>.011;
    if(droplets.visible&&group.visible){
      for(let j=0;j<droplets.count;j++){
        const u=(j*.631+t*(1.16+.31*sin(j)))%1,r=.033*amount*(1-u);
        const x=3.86-u*.673+.161*cos(j);
        m.makeScale(r,1.61*r,r).setPosition(x,3.69+.411*u-1.39*u*u,4.541+.491*sin(j*19.61)*u);
        droplets.setMatrixAt(j,m);
      }
      droplets.instanceMatrix.needsUpdate=true;
    }
    spin.rotation.z-=Math.min(.092,Math.max(0,t-last))*(.027+.891*amount);last=t;
  };
}
