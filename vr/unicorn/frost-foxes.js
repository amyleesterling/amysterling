// The arctic foxes of the lantern wood. Their whole family sits below
// the sightline to the reindeer and stays clear of the mounted trail.
import * as T from 'three';
import {V,TAU,group,shadow,halo} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {height} from './frost-plan.js?v=rooted57';
import {rig,velvet,picked,charm,C} from './little-friends.js?v=forest45';

const {PI,sin,cos,abs,max,min}=Math,{smoothstep:s,lerp}=T.MathUtils;
const ink=C(0x221629),night=C(0x302040),white=C(0xfff9f0),ice=C(0xdff5fb),blush=C(0xf58f94),
  iris=C(0x066484),pearl=C(0xfffef9),silver=C(0x879ac2),gold=C(0xffb544),red=C(0xce295b);
const sides=[-1,1];
const colors=[C(0xef3972),C(0xffae16),C(0x00b68b)];

function muzzle(head,baby,coat,low){
  head.sheet(low?27:47,low?16:27,(u,v)=>{
    const a=u*TAU,b=(v-.5)*PI*.999,h=sin(b);
    const r=cos(b)*(1+.104*cos(4*b+.41));
    const p=V(.411*sin(a)*r,.392*h,.369*cos(a)*cos(b));
    const mark=.21-.59*Math.exp(-p.x*p.x*34);
    const side=s(h,mark-.069,mark+.063);
    const snow=ice.clone().lerp(pearl,.71-.21*cos(4*a));
    const c=snow.lerp(coat,side*(.39+.61*s(h,-.46,.63)));
    return [p,c];
  },true);
  for(const sign of sides){
    head.ellipse(V(.239*sign,-.133,.163),V(.202,.146,.138),white,12,8);
    // A pair of fanning white cheeks, each tuft curling outwards.
    for(let i=0;i<4;i++){
      const p=V(.27*sign,-.173+.044*i,.112);
      head.tube(t=>p.clone().add(V(.208*t*sign,.044*t+.012*i*t,.021*t+.049*sin(PI*t))),
        t=>.089*(1-t**1.83)+.002,white,i%2?pearl:ice,6,5);
    }
    head.ellipse(V(sign*.077,-.117,.319),V(.144,.117,.121),white,13,8);
    head.ellipse(V(sign*.276,-.089,.302),V(.066,.032,.022),blush,10,5);
    head.tube(t=>V(sign*(.117+.104*t),.163+.031*sin(t*PI)-.023*t,.323-.056*t),
      t=>.004+.016*sin(PI*t),white,pearl,6,6);
    for(let i=0;i<3;i++){
      head.ellipse(V(sign*(.092+i*.03),-.119+(i%2)*.022,.437-i*.013),V(.007,.007,.008),silver,5,4);
    }
  }
  head.sheet(15,8,(u,v)=>{
    const a=u*TAU,b=(v-.5)*PI*.999;
    return [V(.084*sin(a)*cos(b)*(.91+.32*sin(b)),-.07+.053*sin(b),.44+.055*cos(a)*cos(b)),ink];
  },true);
  head.ellipse(V(-.023,-.05,.486),V(.019,.007,.009),ice,7,4);
  head.tube(t=>V(0,-.088-.073*t,.447-t*.016),.007,ink,night,5,2);
  for(const k of sides){
    head.tube(t=>V(k*.115*t,-.152-.025*sin(t*PI)+.013*t,.439-.011*t*t),
      .007,night,ink,5,7);
  }
  if(baby)head.ellipse(V(0,-.189,.426),V(.046,.042,.017),red,11,7);
  for(let i=-1;i<=1;i++){
    head.tube(t=>V(.023*i+(.091+.035*i)*t,.308+.121*t*t,.147-.147*t+.051*cos(PI*t)),
      t=>.061*(1.02-t),coat,ice,6,5);
  }
}
function ear(b,side,coat){
  // Cup the ear. The coral inset rolls back into the blue-grey tip.
  for(const inner of [false,true]){
    const h=inner?.257:.341;
    b.sheet(16,11,(u,v)=>{
      const a=TAU*u,r=(inner?.091:.138)*(1-v**1.47)**.51+.002;
      const p=V(.087*side*v+r*sin(a),h*v,.038*v+.621*r*cos(a)+(inner?.058:0));
      const color=inner?C(0xf06984).lerp(C(0xffdcc8),v):ice.clone().lerp(coat,v).lerp(silver,s(v,.62,.98));
      return [p,color];
    },true);
  }
}
function eyes(b,baby){
  for(const k of sides){
    const p=V(.175*k,0,.326),size=baby?1.096:1;
    const oval=(x,y,z,w,h,d,c)=>b.ellipse(p.clone().add(V(k*x,y,z)),V(w*size,h*size,d),c,13,9);
    oval(0,0,0,.091,.111,.059,ink);
    oval(-.001,-.004,.013,.079,.099,.054,(u,v)=>iris.clone().lerp(ink,s(v,.14,.81)));
    oval(-.002,.007,.024,.057,.073,.051,night);
    oval(-k*.029,.044,.063,.025,.026,.013,pearl);
    oval(k*.022,-.032,.067,.011,.013,.007,pearl);
    for(const d of [0,.022])b.tube(t=>p.clone().add(V(k*(.049+.057*t),.073-d+.03*t,.026-.018*t)),t=>.013-.011*t,ink,night,5,3);
  }
}
function fox(parent,baby,material,low){
  const {joint,shape,finish,trunk}=rig(baby?'Pipkin the fox kit':'Silver the snow fox',material);
  const coat=C(baby?0x9aa6db:0xb2d5ea);
  const body=shape();
  body.ellipse(V(0,.454,-.073),V(.366,.469,.416),(u,v)=>silver.clone().lerp(coat,.57+.41*v),16,11);
  body.ellipse(V(0,.492,.169),V(.261,.383,.21),ice,13,9);
  for(const side of sides){
    body.ellipse(V(.243*side,.258,-.181),V(.194,.235,.219),coat,10,9);
    body.ellipse(V(.264*side,.093,.012),V(.121,.091,.153),ice,10,7);
  }
  const paws=sides.map(side=>{
    const part=joint('Velvet paw',trunk,side*.153,.487,.201),b=shape(part);
    b.tube(t=>V(0,-.383*t,.098*t),t=>.079+.017*cos(t*PI),ice,pearl,10,5);
    b.ellipse(V(0,-.403,.158),V(.106,.083,.142),white,11,7);
    for(let j=-1;j<=1;j++)b.ellipse(V(.047*j,-.428,.246),V(.046,.042,.062),pearl,6,4);
    return part;
  });
  // The root of the brush follows the haunch while the tip waves freely.
  const side=baby?1:-1;
  const tail=joint('Feathered brush',trunk,side*.141,.223,-.286);
  const bush=shape(tail,(p,u,t)=>1-s(t,0,.47));
  const curve=new T.CatmullRomCurve3([V(),V(side*.29,.053,-.18),V(side*.563,-.012,-.022),
    V(side*.596,.043,.316),V(side*.439,.121,.514),V(side*.291,.201,.538)]);
  bush.tube(t=>curve.getPointAt(t),t=>.082*(1-t)+.196*sin(t*PI)**.66,coat,white,15,24);
  for(let i=-1;i<=1;i++){
    bush.tube(t=>V(side*(.452-.166*t),.13+.069*t+.042*i,.523+.066*sin(PI*t)+i*.021),t=>.095*(1.03-t),ice,white,6,5);
  }
  for(let i=0;i<11;i++){
    const a=i*TAU/11;
    body.tube(t=>V(.249*sin(a)*(1+.41*t),.803-.194*t+.021*cos(a),.056+.267*cos(a)*(1+.388*t)),
      t=>.136*(1.011-t*t),white,ice,6,5);
  }
  const scarf=baby?red:C(0x267e9c);
  for(let i=0;i<3;i++){
    body.tube(t=>V(.297*sin(TAU*t),.697+i*.038,.058+.288*cos(TAU*t)),.038,i===1?gold:scarf,i===1?gold:scarf,6,28);
  }
  body.ellipse(V(0,.662,.378),V(.076,.096,.05),gold,9,7);
  body.ellipse(V(0,.673,.419),V(.048,.067,.023),baby?C(0x019499):red,9,7);
  const skull=joint('Fox head',trunk,0,1.037,.133);
  muzzle(shape(skull),baby,coat,low);
  const lids=joint('Luminous eyes',skull,0,.029,0);
  eyes(shape(lids),baby);
  const ears=sides.map(k=>{
    const part=joint('Listening ear',skull,k*.238,.222,-.051);
    ear(shape(part),k,coat);return part;
  });
  const mesh=finish(parent);
  if(baby){mesh.scale.setScalar(.79);skull.scale.setScalar(1.091)}
  else mesh.scale.setScalar(1.16);
  const nose=V();
  function tick(t,yaw,pose,pet,joy){
    const phase=(baby?1.17:0)+t*(baby?2.03:1.49),breath=.5+.5*sin(phase*1.49);
    skull.rotation.set(.031*cos(phase*1.3)+pose-.16*pet,yaw+.079*sin(phase),.057*sin(phase*.71)+.25*pet,'YXZ');
    skull.position.y=1.036+.019*breath-.021*pet;
    const blink=s(abs(sin(.481*phase)),.015,.112);
    lids.scale.y=.047+.953*blink*(1-.94*pet);
    for(let i=0;i<2;i++){
      ears[i].rotation.set(-.063+.12*sin(phase+i*1.14)-.24*pet,0,sides[i]*(.079+.176*pet+.127*joy+.27*sin(14*phase)*(.5+.5*sin(.39*phase+2.83*i))**17));
      paws[i].rotation.x=-(i?.33:1.24)*joy-.32*pet;
    }
    tail.rotation.set(-.06-.13*joy,-side*(.12+.041*sin(phase)+.16*joy),side*(.131+.076*sin(phase*1.14)+.261*joy));
    nose.set(0,-.07,.448);skull.localToWorld(nose);
  }
  return {mesh,nose,tick};
}

function drifts(parent,grass){
  const b=new Bed(),glass=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:.28,metalness:.113});
  const markers=[];
  for(let j=0;j<3;j++){
    const x=(j-1)*1.793,z=j===1?.53:0;
    const base=V(x,0,z);
    b.sheet(34,9,(u,v)=>{
      const a=u*TAU,r=v*(.902+.116*sin(4*a+.9*j));
      const y=.031+.186*Math.exp(-((v-.627)**2)*21)-.067*v**6;
      const col=C(0x434469).lerp(ice,s(v,.314,.611)).lerp(white,.88*s(v,.57,.713));
      return [V(x+r*sin(a),y,z+.929*r*cos(a)),col];
    },true);
    const patch=group(parent,x,.286,z+.723);patch.scale.setScalar(.844);
    const motif=new Bed();
    charm(motif,j,.247,colors[j]);
    if(j===2)motif.tube(t=>V(.051*(2*t-1),.247*(2*t-1),.078*sin(PI*t)),.012,white,ice,4,8);
    motif.tube(t=>V(.282*sin(TAU*t),.282*cos(TAU*t),0),.026,gold,C(0xffeec8),5,22);
    motif.build(patch,['Rose heart','Golden star','Spring leaf'][j],glass);
    const location=V();
    markers.push({base,patch,location});
    for(const k of sides)for(let i=0;i<4;i++){
      const a=k*(.56+.351*i),d=.553+.03*(i%2);
      const p=V(x+d*sin(a),.204,z+d*cos(a));
      b.ellipse(p,V(.065,.061,.064),colors[j].clone().lerp(white,.21),7,4);
    }
  }
  b.build(parent,'Powder pockets',new T.MeshStandardMaterial({map:grass,vertexColors:true,roughness:.83,side:T.DoubleSide}));
  return markers;
}
export function foxes(parent,{low,grass}){
  const center=V(8.568,height(8.568,50.273),50.273);
  const den=group(parent,...center.toArray());den.name='Foxglove drifts';
  den.rotation.y=Math.atan2(-3,-12);
  const markers=drifts(den,grass);
  const material=velvet(),mother=fox(den,false,material,low),kit=fox(den,true,material,low);
  mother.mesh.position.set(-2.397,0,-1.417);
  mother.mesh.rotation.y=.211;
  const momShade=shadow(den,-2.397,.027,-1.417,1.99,1.033,.61);
  const powder=group(den),n=low?39:73,matrix=new T.Matrix4();
  const snow=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xfffdea}),n);
  snow.name='A flurry of snow';snow.frustumCulled=false;powder.add(snow);
  const tones=[C(0xff6289),C(0xffe698),C(0xaeffe1)];
  const glow=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({size:1.34,transparent:true,opacity:.64,
    depthWrite:false,blending:T.AdditiveBlending,map:halo([[0,1],[.21,.33],[1,0]])}));
  const point=new T.BufferAttribute(new Float32Array(3),3);
  glow.geometry.setAttribute('position',point);glow.frustumCulled=false;den.add(glow);
  const sequence=[1,0,2,0,2,1,2,1,0],labels=['Heart','Star','Leaf'];
  let game=0,score=0,spot=1,moved=1,last=-20,hit=-1,pet=-20,catchAt=-20;
  let hint='Pipkin is hiding. Can you spot two furry ears in the snow?';
  const star=new Bed();charm(star,1,.192,gold);
  const toy=star.build(den,'Catch a star',new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x482401}));
  function resolve(t){
    const age=t-last;
    if(hit===spot&&score<3&&age>3.32){
      spot=sequence[game*3+score];moved=spot;hit=-1;
    }
  }
  function tick(t,eye){
    den.visible=eye.distanceToSquared(center)<(low?29:39)**2;
    if(!den.visible)return;
    resolve(t);
    const age=t-last;
    const found=hit===moved||score>=3;
    const leap=found?s(age,0,.421)*(1-s(age,2.87,3.297)):0;
    const rest=score===3,near=s(t-pet,0,.43)*(1-s(t-pet,1.523,2.19));
    const gameAge=t-catchAt;
    const lift=s(gameAge,.53,.94)*(1-s(gameAge,1.38,1.89));
    const joy=lift+.61*leap*(.5+.5*sin(7.13*age));
    const alert=.5+.5*sin(2.03*t+.54);
    const base=markers[moved].base;
    const y=lerp(-.742+.214*alert,.016,rest?s(age,0,.421):leap);
    kit.mesh.position.copy(base);
    kit.mesh.position.y=y+.372*lift+(found?.276*sin(PI*min(1,age/.94)):0);
    kit.mesh.rotation.y=-(moved-1)*.32;
    kit.tick(t,.136*sin(t*.81),-.068-.27*lift,near,joy);
    mother.tick(t,.206*(moved-1),.051+.077*sin(.94*t),near*.731,leap*.791);
    momShade.material.opacity=.53+.021*sin(t*2.13);
    const popped=hit>=0&&age<.967;
    snow.visible=popped;
    if(popped){
      powder.position.copy(markers[hit].base);
      for(let j=0;j<n;j++){
        const a=2.4*j,d=.113+(.77+.478*sin(j*1.347))*age;
        const h=(1.91+.94*sin(j))*age-3.46*age*age;
        matrix.makeScale(.052,.049,.051).setPosition(d*sin(a),.38+h,.79*d*cos(a));
        snow.setMatrixAt(j,matrix);
      }
      snow.instanceMatrix.needsUpdate=true;
    }
    for(const [j,{patch,location}] of markers.entries()){
      patch.position.y=.281+.031*sin(t*2.81+j)+.281*(hit===j?1-s(age,.012,.537):0);
      patch.rotation.set(-.21,.16*sin(1.423*t+j),.07*sin(1.62*t+j));
      patch.getWorldPosition(location);
      if(j===hit){
        point.setXYZ(0,patch.position.x,patch.position.y,patch.position.z+.07);point.needsUpdate=true;
        glow.material.color.copy(tones[j]);glow.material.opacity=(1-s(age,.21,1.21))*.89;
      }
    }
    glow.visible=hit>=0&&age<1.219;
    toy.visible=gameAge>=0&&gameAge<2.04;
    if(toy.visible){
      const u=gameAge/2.04;
      toy.position.copy(base).add(V(.29*sin(u*TAU),.45+1.62*sin(PI*u),.84));
      toy.rotation.set(.271*sin(t*4),.421*cos(t*5),t*3.21);
    }
  }
  function response(text,at,hz=494,notes=[1,1.25,1.5]){
    return {game:true,at:at.clone(),hz,notes,text};
  }
  function choose(i,t){
    if(i<0||i>2)return;
    resolve(t);
    const pos=markers[i].location;
    if(score===3){
      if(i===0){
        pet=t;hint='Both foxes close their eyes. Can Pipkin catch a star?';
        return response(hint,mother.nose,392,[1,1.25,1.125,1]);
      }
      if(i===1){
        catchAt=t;hint='Pipkin jumps for the golden star!';
        return response(hint,kit.nose,587,[1,1.25,1.5,2]);
      }
      score=0;game=(game+1)%3;hit=moved;last=t-2.846;pet=catchAt=-20;
      hint='Find Pipkin three times. Which little snow pocket has ears?';
      return response(hint,kit.nose,392,[1,.75,1]);
    }
    if(hit===moved&&t-last<3.32)return {game:true,text:'Wait for Pipkin to hide again.'};
    hit=i;last=t;
    if(spot!==i){
      hint='Just snow! Watch the other pockets for two twitching ears.';
      return response(hint,pos,329,[1,1.125,1]);
    }
    score++;
    hint=score===3?'You found Pipkin three times! Now the foxes want to play.':
      'You found Pipkin! '+score+' of 3. Watch where those ears pop up next.';
    return response(hint,pos,score===3?523:440,score===3?[1,1.25,1.5,2,2.5]:[1,1.25,1.5,1.25]);
  }
  function touch({ray},t){
    if(!den.visible)return;
    if(ray.origin.distanceTo(mother.nose)<12&&ray.distanceSqToPoint(mother.nose)<.49**2){
      pet=t;
      return response('Silver lifts her ears to listen for Pipkin.',mother.nose,392,[1,1.5,1.25]);
    }
    if(ray.origin.distanceTo(kit.nose)<12&&ray.distanceSqToPoint(kit.nose)<.461**2)return choose(score===3?0:spot,t);
    const i=picked(ray,markers.map(m=>[m.location,.607]),12);
    return choose(i,t);
  }
  const gamePlay={title:'Find Pipkin',get prompt(){return hint},
    get choices(){return score===3?['Ear rubs','Catch a star','Hide again']:labels},choose};
  return {tick,touch,gamePlay};
}
