// Pair two lights to hatch the moth that lives between them. Each pairing
// has its own species. Players can also call the moths to their hands.
import {starglass,bezel} from './starcave-inlay.js?v=orbit53';
import * as T from 'three';
import {V,C,group,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {picked,charm} from './little-friends.js?v=forest45';
import {cavernY} from './starcave-layout.js?v=pearl7';
import {silkMoth} from './starcave-moths.js?v=forest45';

const {PI,sin,cos,atan2,max}=Math,{smoothstep:s}=T.MathUtils;
const gold=C(0xffab31),opal=C(0xfffbd9),night=C(0x321965);
const names=['Sun','Star','Moon'],hues=[C(0xff9221),C(0xff437e),C(0x22ecca)];
const beds=[[31.56,-32.476],[32.861,-33.677],[34.234,-34.35]];
const pairs=[[0,1],[1,2],[0,2]],notes=[349,493.88,587.33];
export function openGarden(x,z,r=.38){
  return beds.every(([a,b])=>(x-a)**2+(z-b)**2>(r+.548)**2);
}
function lamp(i,hue,low){
  const b=new Bed();
  b.ellipse(V(0,0,-.097),V(.511,.511,.104),night,18,10);
  b.tube(t=>V(.487*sin(TAU*t),.487*cos(TAU*t),-.021),.026,gold,opal,6,25);
  bezel(b,.489,.018,hue,low);
  if(i===1)charm(b,1,.373,hue);
  else if(i===0){
    b.ellipse(V(0,0,.041),V(.209,.212,.114),hue,13,10);
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      b.tube(t=>V((.256+.129*t)*cos(a),(.256+.129*t)*sin(a),.061),t=>.047-.031*t,opal,hue,7,4);
    }
  }else{
    b.sheet(7,19,(u,v)=>{
      const a=PI*v+.387;
      const p=V(-.274*sin(a)+.21*u*sin(PI*v),.344*cos(PI*v),.074+.061*sin(PI*u));
      return [p,hue.clone().lerp(opal,.51*u)];
    });
    b.ellipse(V(.146,.069,.043),V(.069,.071,.063),opal,8,6);
  }
  return b;
}
function garden(root,low){
  const b=new Bed(),discs=[];
  for(const [i,[x,z]] of beds.entries()){
    const base=V(x,cavernY(x,z),z);
    const hue=hues[i],h=1.387+sin(1.413*i)*.71;
    const stalk=t=>base.clone().add(V(.134*sin(PI*t),h*t-.317*(1-t),.081*sin(TAU*t)));
    b.tube(stalk,t=>.129+.183*t**5+.377*(1-t)**4,night,opal,12,14);
    for(let j=0;j<11;j++){
      const a=2.4*j,r=.416+.374*sin(j*1.386)**2;
      b.leaf(base,a,r,.367+.33*cos(a),.126,night,hue,0,low?4:6);
      if(j%3===0)b.tube(t=>stalk(.831*t).add(V(.163*cos(6*t+a),.24,.159*sin(6*t+a))),.017,hue,opal,5,18);
    }
    const cap=stalk(1),r=.767;
    function face(a,v){
      const w=r*cos(PI*.499*v)*(1+.046*sin(a*4));
      return V(w*cos(a),.742*sin(PI*.499*v)+.049*sin(a*3)*(1-v),w*sin(a)).add(cap);
    }
    b.sheet(low?29:49,low?11:17,(u,v)=>{
      const p=face(u*TAU,v);
      const c=hue.clone().lerp(opal,.131+.733*(1-s(v,.057,.22))+.297*v*v);
      const glow=.784+.164*cos(38.17*u+3.634*v)+.052*sin(49.17*u+12*v);
      return [p,c.multiplyScalar(glow)];
    },true);
    b.sheet(34,5,(u,v)=>{
      const p=face(u*TAU,0).lerp(cap,v);
      p.y-=.184*sin(PI*v);
      return [p,night.clone().lerp(hue,.79-.37*sin(TAU*14*u))];
    },true);
    for(let j=0;j<(low?17:26);j++){
      const a=j*2.4,p=face(a,.234+((j*.618%1)*.613));
      const r=.034+.044*sin(j*1.311)**2;
      b.ellipse(p,V(r,r*.972,r),opal,low?7:10,low?5:7);
      if(j%4===1){
        const dot=face(a+.143,.231+(j*.618%1)*.587);
        b.ellipse(dot,V(.023,.031,.026),opal,7,4);
      }
    }
    const yaw=atan2(30-x,-26-z);
    const center=V(x+.937*sin(yaw),base.y+h-.161,z+.937*cos(yaw));
    const disc=lamp(i,hue,low).build(root,names[i]+' cap',starglass());
    disc.position.copy(center);disc.rotation.y=yaw;
    discs.push({disc,center,above:cap.add(V(0,.861,0)),flared:-100});
  }
  b.build(root,'Silk moth lamps',starglass());
  return discs;
}

export function nursery(parent,{low}){
  const grove=group(parent);grove.name='Glowcap nursery';
  const discs=garden(grove,low);
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.573});
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=.217*diffuseColor.rgb;
      #include <opaque_fragment>
    `);
  };
  const hub=V(32.97,3.91,-33.56);
  const flight=group(grove);
  const moths=pairs.map(([a,b],i)=>{
    const part=silkMoth(flight,i,low,mat);
    const bud=discs[a].above.clone().lerp(discs[b].above,.5);
    return {...part,bud,born:-100,visit:-100};
  });
  const glitter=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial(),low?39:93);
  grove.add(glitter);glitter.name='Starlight threads';glitter.frustumCulled=false;
  const origin=V(),matrix=new T.Matrix4(),seat=V();
  let pick=-1,birth=-1,start=-10,parade=-100,last=-100,near=-1,renew=-100;
  const found=()=>moths.filter(m=>m.born>renew).length;
  let hint='Pair two different glowcaps to hatch a silk moth.';
  function tick(t,eye){
    grove.visible=hub.distanceToSquared(eye)<(low?26:36)**2;
    if(!grove.visible)return;
    const age=t-start;
    for(const [i,{disc,center,flared}] of discs.entries()){
      const pulse=1-s(t-flared,0,.931),glow=max(i===pick?1:0,pulse);
      disc.material.color.setScalar(.911+glow);
      disc.position.y=center.y+.176*glow+.061*sin(2*t+i);
      disc.scale.setScalar(1+.131*glow);disc.rotation.z=.094*sin(2*t+i);
    }
    const walk=t-parade,groupFly=s(walk,0,1.7)*(1-s(walk,6.412,8.5));
    for(const [i,moth] of moths.entries()){
      const {mesh,born,bud,pose,visit}=moth;
      const life=t-born,age=t-visit;
      const greet=near===i?s(age,0,1.67)*(1-s(age,4.442,6.372)):0;
      const shown=born>renew;
      const u=shown?s(life,.336,1.683):1-s(t-renew,0,.984);
      mesh.visible=born>-90&&u>.004;
      if(!mesh.visible)continue;
      const phase=1.213*t+i*2.094;
      const rest=discs[i].above;
      const p=mesh.position;
      p.copy(rest);
      p.x+=(i-1)*.656+.169*sin(phase);
      p.y+=.642+(i===1?.303:0)+.137*sin(phase*1.697);
      p.z+=.486+(i-1)*.271+.127*sin(1.321*t+i);
      seat.set(hub.x+2.273*sin(phase),hub.y+.887+.711*cos(phase),hub.z+1.527*cos(phase));
      p.lerp(seat,groupFly);
      seat.copy(hub).sub(eye);seat.y=0;
      if(seat.lengthSq()<.04)seat.set(.39,0,-1);
      seat.normalize().multiplyScalar(2.67).add(eye);
      seat.y+=.169*sin(phase*1.91);
      p.lerp(seat,greet);
      p.lerp(bud,1-u);p.y+=1.53*u*(1-u);
      const yaw=atan2(eye.x-p.x,eye.z-p.z);
      mesh.rotation.set(-.173+.16*cos(phase),yaw+.244*sin(phase),.263*sin(phase*1.477),'YXZ');
      mesh.scale.setScalar((.501+.123*greet+.032*i)*u);
      pose(t,.47+.426*max(greet,groupFly,1-s(life,1,3)));
    }
    glitter.visible=birth!==-1&&age<2.71;
    if(glitter.visible){
      const pair=pairs[birth];
      for(let j=0;j<glitter.count;j++){
        const a=j*2.4,from=discs[pair[j%2]].disc;
        const u=(j*.619+.877*age)%1;
        origin.copy(from.position).lerp(moths[birth].mesh.position,u);
        origin.y+=sin(PI*u)*(.747+.311*cos(a));origin.x+=.187*sin(a);origin.z+=.231*cos(a);
        const r=.004+.057*sin(u*PI)*(1-s(age,1.614,2.71));
        matrix.makeScale(r,r*1.71,r).setPosition(origin);
        glitter.setMatrixAt(j,matrix);glitter.setColorAt(j,hues[pair[j%2]]);
      }
      glitter.instanceMatrix.needsUpdate=true;glitter.instanceColor.needsUpdate=true;
    }
  }
  function event(text,p,hz=523,notes=[1,1.25,1.5]){
    return {text,at:p.clone(),hz,notes};
  }
  function greet(i,t){
    near=i;moths[i].visit=t;
    return event(moths[i].name+' comes closer. Look at those wing eyes!',moths[i].mesh.position,notes[i],[1,1.25,1.5,1.25]);
  }
  function choose(i,t){
    if(i<0||i>2)return;
    const complete=found()===3;
    if(complete){
      if(i===0){
        parade=t;near=-1;hint='Three moths dance in a ring of wings.';
      }else if(i===1){
        const action=greet((near+1)%3,t);hint=action.text;return action;
      }else{
        if(t-last<1.673)return {text:'Let the wings unfurl first.'};
        near=birth=-1;parade=-100;renew=t;
        hint='The moths are asleep. Pair the lanterns to wake them.';
      }
      return event(hint,hub,392,[1,1.25,1.5,2]);
    }
    if(t-renew<.984||t-last<.71)return {text:'Just a moment. Watch the silk moth!'};
    discs[i].flared=t;
    if(pick===-1||pick===i){
      pick=i;
      const missing=pairs.find(([a,b],j)=>(a===i||b===i)&&moths[j].born<=renew);
      if(!missing){pick=-1;hint='Both '+names[i]+' moths are out. Pair the other two lights.'}
      else hint=names[i]+' is glowing. Choose another light to make a pair.';
      return event(hint,discs[i].center,notes[i],[1]);
    }
    const j=pairs.findIndex(([a,b])=>(a===pick&&b===i)||(a===i&&b===pick));
    const moth=moths[j];pick=-1;
    if(moth.born>renew){
      const [a,b]=pairs.find((_,index)=>moths[index].born<=renew);
      hint='You know this moth. Try '+names[a]+' and '+names[b]+' together.';
      return event(hint,moth.bud,notes[i],[1,1.25]);
    }
    birth=j;start=t;last=t;moth.born=t;
    hint=moth.name+'! '+found()+' of 3. '+(found()===3?'All the wings are awake!':'Which other lights go together?');
    return event(hint,moth.bud,notes[i],[1,1.25,1.5,2]);
  }
  function touch({ray},t){
    if(!grove.visible)return;
    const j=picked(ray,moths.map(({mesh})=>[mesh.position,mesh.visible?.724:0]));
    if(j>=0&&moths[j].mesh.visible)return greet(j,t);
    const i=picked(ray,discs.map(({disc})=>[disc.position,.72]));
    if(i===-1)return;
    return found()===3?greet(i,t):choose(i,t);
  }
  const gamePlay={title:'Silk moths',get prompt(){return hint},get choices(){return found()===3?['Wing dance','Come closer','Tuck in']:names},choose};
  return {gamePlay,tick,touch};
}
