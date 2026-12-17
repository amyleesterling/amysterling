// A continuous skinned river dragon. Every joint samples the same moving
// centreline by distance, so the neck can rise without pulling the tail or
// stretching the scales. In bind space the nose looks down positive Z.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=honey43';
import {V,C,TAU,PI,sin,cos,abs,min,max,s,clamp,lerp,seed} from './court-plan.js?v=petals36';

const jade=C(0x18ae95),deep=C(0x12656a),mint=C(0x85e7bc),gold=C(0xf5b947),cream=C(0xffe69c);
const ember=C(0xff513a),copper=C(0xc82e32),amber=C(0xff912c),charcoal=C(0x21162c),rose=C(0xf38983);
const ivory=C(0xfff5d5),coal=C(0x100d1c),white=C(0xffffff);
const count=41,spacing=.763,length=(count-1)*spacing;
const width=t=>(.677+.104*cos(6.61*t-.47))*(1-.84*t*t);

function scales(){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.327,metalness:.107,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 bodyUv;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbodyUv=uv;');
    shader.fragmentShader='varying vec2 bodyUv;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      if(bodyUv.y<1.01){
        vec2 grid=bodyUv*vec2(16.,96.);
        float belly=1.-smoothstep(-.71,-.641,sin(bodyUv.x*6.28318));
        float plate=fract(grid.y*.61);
        float a=floor(grid.y);
        float x=fract(grid.x+.5*mod(a,2.))-.5;
        float y=fract(grid.y);
        float ridge=y-.991+1.613*x*x;
        float edge=exp(-24.*abs(ridge));
        float sheen=exp(-8.*abs(ridge+.19));
        float tone=fract(sin(dot(floor(grid),vec2(43.16,86.21)))*318.11);
        float fine=1.-smoothstep(.19,.837,length(fwidth(grid)));
        vec3 scales=diffuseColor.rgb*(.71+.29*tone+.31*sheen);
        scales+=edge*vec3(.53,.49,.171);
        vec3 soft=vec3(1.,.737,.243)*(.713+.319*plate-.34*exp(-21.*plate));
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(scales,soft,belly),fine);
      }
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
      outgoingLight+=edge*vec3(.114,.347,.259);
      #include <opaque_fragment>`);
  };
  return mat;
}
function body(group,low){
  const b=new Bed();
  b.sheet(low?13:21,low?82:122,(u,t)=>{
    const a=u*TAU,w=width(t);
    const p=V(cos(a)*w,sin(a)*w*.956,-length*t);
    const color=jade.clone().lerp(deep,s(sin(a),.043,.911)).lerp(cream,1-s(sin(a),-.73,-.61));
    return [p,color];
  },true);
  const limit=b.growth.length;
  for(let j=0;j<53;j++){
    const t=j/53,w=width(t),p=V(0,w*.863,-length*t);
    b.sheet(7,5,(u,v)=>{
      const a=u*TAU,k=w*(.027+.61*(1-v)**.61);
      const offset=V(.47*k*sin(a),v*(w*.971+.11)+.127*sin(v*PI),k*cos(a)-.611*v);
      return [p.clone().add(offset),copper.clone().lerp(gold,v)];
    },true);
  }
  for(let j=0;j<7;j++){
    const a=j*TAU/7;
    b.tube(t=>V(.437*cos(a)*t,.437*sin(a)*t+.217*t*t,-length+.87*(1-t)-1.21*t),
      t=>.117*sin(PI*t)**.6+.013,ember,gold,7,8);
  }
  const g=b.geometry(),p=g.attributes.position;
  const indices=[],weights=[];
  for(let i=0;i<p.count;i++){
    const u=clamp(-p.getZ(i)/spacing,0,count-1),j=min(count-2,Math.floor(u));
    indices.push(j,j+1,0,0);weights.push(1+j-u,u-j,0,0);
    if(i>=limit)g.attributes.uv.setY(i,2);
  }
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const mesh=new T.SkinnedMesh(g,scales());mesh.frustumCulled=false;
  mesh.name='Jade dragon scales';group.add(mesh);
  const spine=Array.from({length:count},(_,i)=>{
    const bone=new T.Bone();bone.name='River joint '+i;
    bone.position.set(0,0,-spacing*i);
    mesh.add(bone);return bone;
  });
  mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(spine));
  return spine;
}
function antlers(b,k){
  const stem=t=>V(k*(.503+.371*t+.267*sin(t*3.71)),.494+1.571*t,-.16-.883*t+.103*sin(TAU*t));
  b.tube(stem,t=>.137-.109*t,gold,cream,9,14);
  for(let j=0;j<3;j++){
    const off=stem(.211+.229*j);
    b.tube(t=>off.clone().add(V(k*(j===1?.153:-.243)*t,.471*t*t,.316*t)),t=>.086-.079*t,gold,ivory,7,8);
  }
  for(const d of [-1,1]){
    b.tube(t=>V(k*(.71+.737*t),.31+.471*t-.213*t*d,-.27-.87*t),
      t=>.021+.176*sin(PI*t)**.76,jade,d<0?amber:mint,7,9);
  }
}
function muzzle(b,k){
  const p=V(.281*k,-.043,1.141);
  b.ellipse(p,V(.409,.314,.39),mint,15,11);
  const nose=V(.267*k,.141,1.391);
  b.ellipse(nose,V(.133,.091,.084),deep,11,7);
  b.ellipse(nose.clone().add(V(0,.011,.031)),V(.089,.067,.073),charcoal,11,7);
  b.ellipse(V(.69*k,-.039,.569),V(.193,.087,.119),rose,10,6);
  b.tube(t=>V(k*(.481+.367*t),-.241+.089*t+.047*sin(PI*t),1.087-.513*t),
    t=>.029-.021*t,charcoal,copper,5,8);
  // Long moustaches curl back from the corners of the nose.
  const curl=t=>V(k*(.514+1.991*t+.337*sin(4.71*t)),.013+.431*sin(5.331*t)+.751*t*t,1.31-1.693*t*t);
  b.tube(curl,t=>.071-.052*t,gold,ivory,6,21);
  const tip=curl(1);
  b.tube(t=>tip.clone().add(V(.179*sin(PI*t)*k,.331*t,.143*t)),t=>.023+.063*sin(PI*t),gold,amber,6,7);
}
function mane(b){
  const r=seed(3141);
  for(let j=0;j<32;j++){
    const a=j*TAU/32,k=r(1.13,1.57);
    const here=V(cos(a),sin(a),0);
    const v=V(-sin(a),cos(a),0);
    b.sheet(7,8,(u,t)=>{
      const w=.311*(.017+sin(PI*t)**.74);
      const x=.637+t*(k-.611)+w*.61*cos(TAU*u);
      const p=here.clone().multiplyScalar(x).addScaledVector(v,.191*sin(4*t)+w*sin(TAU*u));
      p.z=.161-t*(1.29+.44*sin(a*5));
      return [p,copper.clone().lerp(j%2?amber:gold,t)];
    },true);
  }
  for(let j=-3;j<=3;j++){
    b.tube(t=>V(.149*j*(1+t*.51),.617+.641*t+.143*sin(PI*t),.397-.913*t*t),
      t=>.154*(1-t)**.69+.007,ember,gold,7,8);
  }
}
function eyes(){
  const b=new Bed();
  for(const k of [-1,1]){
    const p=V(k*.527,0,.61);
    b.ellipse(p,V(.291,.297,.223),ivory,14,9);
    b.ellipse(p.clone().add(V(0,.041,.067)),V(.256,.271,.207),charcoal,14,10);
    b.ellipse(p.clone().add(V(0,.023,.089)),V(.231,.243,.207),(u,v)=>gold.clone().lerp(copper,v),14,9);
    b.ellipse(p.clone().add(V(.017*k,.037,.131)),V(.191,.207,.186),coal,14,9);
    b.ellipse(p.clone().add(V(-.057,.146,.291)),V(.067,.071,.036),white,9,6);
    b.ellipse(p.clone().add(V(.087,.012,.313)),V(.031,.031,.029),white,7,4);
  }
  return b;
}
function head(group,mat,gloss){
  const b=new Bed(),jaw=new Bed();
  b.ellipse(V(),V(.981,.847,.883),(u,v)=>mint.clone().lerp(jade,v*.841),24,17);
  b.ellipse(V(0,-.041,.616),V(.617,.433,.719),jade,18,12);
  b.ellipse(V(0,-.167,1.387),V(.33,.217,.139),mint,14,9);
  b.ellipse(V(0,-.334,1.041),V(.514,.094,.437),charcoal,14,8);
  jaw.ellipse(V(0,-.141,.637),V(.571,.186,.677),cream,17,10);
  jaw.ellipse(V(0,-.047,.911),V(.403,.091,.357),rose,13,8);
  for(const k of [-1,1]){
    antlers(b,k);muzzle(b,k);
    b.tube(t=>V(k*(.279+.694*t),.493+.187*sin(PI*t)+.173*t,.689-.463*t*t),
      t=>.107*(1.21-t),gold,ember,8,9);
    b.tube(t=>V(k*.397,-.21-.231*t,1.349-.043*t),t=>.093-.086*t,cream,white,7,6);
    for(let j=0;j<3;j++){
      jaw.tube(t=>V(k*(.121+.071*j+.316*t),-.157-t*.586,.341+j*.053-.439*t*t),
        t=>.077-.07*t,gold,cream,6,7);
    }
  }
  mane(b);
  const crown=b.build(group,'River dragon',mat);
  const gaze=eyes().build(crown,'Dragon eyes',gloss);gaze.position.y=.199;
  const chin=jaw.build(crown,'Laughing jaw',mat);chin.position.set(0,-.347,.137);
  return {crown,gaze,chin};
}
function paw(k){
  const b=new Bed();
  const elbow=t=>V(k*(.491*t+.431*sin(PI*t)),-.816*t,.411*t*t-.329*sin(t*PI));
  b.tube(elbow,t=>.26-.101*t,jade,mint,10,11);
  const p=elbow(1);
  b.ellipse(p,V(.211,.184,.243),mint,9,6);
  for(let j=-1;j<=1;j++){
    const line=t=>p.clone().add(V(.214*j*t,-.139*t*t,.33*t));
    b.tube(line,t=>.103-.043*t,mint,jade,7,7);
    b.tube(t=>line(1).add(V(.061*j*t,-.141*t*t,.113*t)),t=>.056-.049*t,gold,ivory,6,5);
  }
  return b;
}
export function dragon(parent,art,state){
  const group=new T.Group();group.name='Lady of the Jade River';parent.add(group);
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.467});
  const gloss=new T.MeshStandardMaterial({vertexColors:true,roughness:.183,side:T.DoubleSide});
  const joints=body(group,art.low),face=head(group,mat,gloss);
  const paws=[];
  for(const i of [5,21])for(const k of [-1,1]){
    const m=paw(k).build(joints[i],'Dragon paw',mat);m.position.x=k*width(i/count)*.817;paws.push(m);
  }
  const pearl=new T.Mesh(new T.SphereGeometry(.394,20,12),new T.MeshStandardMaterial({
    color:0xffd882,emissive:0xf5a32a,emissiveIntensity:.376,metalness:.39,roughness:.169
  }));
  // A cloud of opal and a narrow gleam stay readable against the bright
  // sky when the pearl leaps out of the dragon's paws.
  pearl.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float pearlRim=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);
      float fire=smoothstep(.923,.991,dot(normal,normalize(vec3(-.38,.41,.804))));
      float swirl=.5+.5*sin(17.*normal.y+2.13*cos(normal.x*7.));
      outgoingLight*=.83+.083*swirl;
      outgoingLight+=vec3(.384,.224,.323)*smoothstep(.41,.81,pearlRim);
      outgoingLight+=vec3(.83,.989,1.)*fire;
      #include <opaque_fragment>`);
  };
  pearl.name='Sun pearl';group.add(pearl);
  const base=V(-54,0,-39);
  group.position.copy(base);
  const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshBasicMaterial(),23);
  dust.name='Stardust arc';group.add(dust);dust.frustumCulled=false;
  const trail=new T.Matrix4();
  for(let j=0;j<23;j++)dust.setColorAt(j,j%3===2?gold:j%3?mint:ivory);
  const pool=[V(),V(),V(),V(),V(),V(),V(),V(),V(),V(),V()];
  const curve=new T.CatmullRomCurve3(pool);curve.arcLengthDivisions=243;
  const sample=Array.from({length:count+1},()=>V());
  const up=V(0,1,0),pose=new T.Matrix4(),nose=V();
  // The drum game steers the actual sun pearl and the leading control
  // points of the swimming path. The existing arc-length solver seats
  // all 41 vertebrae on that path before any claws or whiskers move.
  const cue={lift:0,lean:0,bow:0,grin:0,hand:0,target:V(),tint:C(0xffd882)};
  const amber=C(0xffd882),lamp=C(0xf5a32a);
  let tapped=-100;
  function tick(t,eye){
    group.visible=base.distanceToSquared(eye)<(art.low?39:61)**2;
    if(!group.visible)return;
    const light=state.pulses[2].value;
    const hello=s(t-tapped,0,.413)*(1-s(t-tapped,2.18,3.916));
    const a=.81*t,b=1.423*t;
    const rise=.793*(1-light)+light*(2.313+.744*sin(b))+.673*hello+1.071*cue.lift-.673*cue.bow;
    pool[0].set(7.314+.861*sin(a)+1.11*hello,2.731+rise+.281*cos(b),.53+1.573*sin(a*.697));
    pool[1].set(5.269,2.573+rise*.761,.83+1.212*sin(a*.697-.47));
    pool[2].set(3.073,1.631+rise*.347,-1.473+1.11*sin(a-.45));
    pool[3].set(3.716,.164+.517*sin(b-.66),-4.737);
    pool[4].set(2.119,1.377+.791*cos(a),-7.311+.99*cos(a));
    pool[5].set(-1.461,2.847+1.776*light+.697*sin(a),-8.227);
    pool[6].set(-4.771,1.213+.941*sin(a-.76),-6.971);
    pool[7].set(-6.477,.141+.677*sin(b-.113),-2.947);
    pool[8].set(-5.327,1.37+1.31*sin(a),1.623);
    pool[9].set(-2.741,3.417+1.3*sin(b),5.541+.811*cos(a));
    pool[10].set(2.447,2.31+.891*cos(a),8.261+.829*sin(b));
    pool[0].x+=.763*cue.bow;
    pool[0].z+=1.493*cue.lean;
    pool[1].z+=.911*cue.lean;
    pool[2].z+=.378*cue.lean;
    pool[5].y+=cue.lift*.598;
    pool[8].y+=cue.bow*.461;
    curve.updateArcLengths();
    const span=curve.getLength();
    // Arc length alone is slightly too short at a tight bend. Correct
    // the chord at each joint before measuring the next section.
    let distance=0;sample[0].copy(pool[0]);
    for(let i=1;i<=count;i++){
      distance+=spacing;
      for(let pass=0;pass<9;pass++){
        curve.getPointAt(min(1,distance/span),sample[i]);
        const error=spacing-sample[i].distanceTo(sample[i-1]);
        if(abs(error)<.0007)break;
        distance+=error;
      }
    }
    for(let j=0;j<count;j++){
      const joint=joints[j];
      joint.position.copy(sample[j]);
      pose.lookAt(sample[max(0,j-1)],sample[j+1],up);joint.quaternion.setFromRotationMatrix(pose);
    }
    const {crown,gaze,chin}=face;
    crown.position.copy(sample[0]);
    crown.rotation.set(.097+.093*cos(b)+.187*light+.31*hello*sin(4.74*t),
      PI*.5+.314*sin(a*.697),.106*sin(b)+.174*hello,'YXZ');
    gaze.scale.y=.061+.939*s(abs(sin(t*.733+.161)),.047,.18);
    chin.rotation.x=.097+.019*sin(a)+(.21*light+.27*hello)*(.5+.5*sin(t*4.161));
    for(let j=0;j<4;j++)paws[j].rotation.x=.317*sin(b+j)+.631*light*sin(t*2.41+j);
    pearl.position.set(11.231+.371*sin(a),3.964+rise*.531+.571*sin(a*.891),3.711*cos(a*.697));
    pearl.scale.setScalar(.543+.631*light+.27*hello);
    crown.rotation.x+=.341*cue.bow-.091*cue.lift;
    crown.rotation.y-=.331*cue.lean;
    crown.rotation.z+=.169*cue.lean;
    chin.rotation.x+=.311*cue.grin;
    for(let j=0;j<2;j++)paws[j].rotation.x+=.487*cue.lift+.278*cue.grin;
    const hand=cue.hand;
    const p=pearl.position;
    dust.visible=hand>.023&&hand<.997;
    if(dust.visible){
      const fade=sin(hand*PI);
      for(let j=0;j<23;j++){
        const f=j/22,k=hand+(cue.back?1:-1)*f*.467;
        const v=clamp(k,0,1),a=t*8.31+j*2.399;
        const r=.213*f*fade;
        const size=.001+.047*fade*(1-f);
        trail.makeScale(size,size*1.43,size).setPosition(
          lerp(p.x,cue.target.x-base.x,v)+r*cos(a),
          lerp(p.y,cue.target.y-base.y,v)+4.793*v*(1-v)+r*sin(a),
          lerp(p.z,cue.target.z-base.z,v)+r*cos(a*.311));
        dust.setMatrixAt(j,trail);
      }
      dust.instanceMatrix.needsUpdate=true;
    }
    p.x=lerp(p.x,cue.target.x-base.x,hand);
    p.y=lerp(p.y,cue.target.y-base.y,hand)+4.793*hand*(1-hand);
    p.z=lerp(p.z,cue.target.z-base.z,hand);
    pearl.scale.setScalar(lerp(pearl.scale.x,.526,hand));
    pearl.material.color.copy(amber).lerp(cue.tint,hand);
    pearl.material.emissive.copy(lamp).lerp(cue.tint,hand);
    nose.set(0,-.017,1.29).applyQuaternion(crown.quaternion).add(crown.position).add(base);
  }
  function touch(ray,t){
    if(!group.visible)return;
    const p=pearl.position.clone().add(base);
    if(ray.ray.origin.distanceTo(nose)>23)return;
    if(ray.ray.distanceSqToPoint(nose)>1.713**2&&ray.ray.distanceSqToPoint(p)>.917**2)return;
    tapped=t;
    return {at:nose.clone(),hz:329.63,notes:[1,1.5,1.25,2],text:'The dragon bows to you.'};
  }
  return {tick,touch,cue};
}
