// The shell bath sits on the near bank, outside the island's footpath.
// Wash Puff, rinse the froth, then dry those long ears and try on bows.
import * as T from 'three';
import {V,C,group,shadow,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {picked,charm} from './little-friends.js?v=forest45';
import {puff} from './ribbon-puff.js?v=forest45';

const {sin,cos,PI,max,atan2}=Math,{smoothstep:s}=T.MathUtils;
const pearl=C(0xfff2d1),gold=C(0xffb337),lilac=C(0xc296ff),tide=C(0x1783a6),foam=C(0xfaffff),rose=C(0xeb346d);
const aqua=C(0x59efdb);
export const shell=V(-47.68,4.77,12.44);

function bath(stage,low){
  const b=new Bed(),n=low?44:64;
  const profile=[[.013,.027,gold],[.718,.024,tide],[.762,.11,gold],[.677,.17,gold],[.812,.211,pearl],
    [.91,.331,pearl],[.979,.546,rose],[.978,.731,lilac],[1.04,.844,pearl],[1.053,.889,gold],
    [.999,.934,pearl],[.921,.843,lilac],[.766,.328,tide],[.039,.327,pearl]];
  const rim=(a,w,h)=>V(w*1.234*sin(a),h+.074*(1-cos(a))*w*w,w*.92*cos(a));
  b.sheet(n,profile.length-1,(u,v)=>{
    const [w,h,c]=profile[Math.round(v*(profile.length-1))];
    const a=u*TAU,q=cos(16*a);
    return [rim(a,w+.016*q,h),c.clone().multiplyScalar(.944+.079*q)];
  },true);
  for(const [w,h,r] of [[.751,.11,.047],[.982,.516,.024],[1.067,.872,.031]]){
    b.tube(t=>rim(t*TAU,w,h),r,gold,pearl,6,n);
  }
  for(let i=0;i<16;i++){
    const a=i*TAU/16;
    const p=rim(a,1.022,.761);
    b.ellipse(p,V(.067,.074,.062),i%2?pearl:aqua,7,5);
    b.tube(t=>rim(a+t*TAU/16,1.009,.737-.167*sin(PI*t)),.014,gold,gold,4,7);
  }
  b.sheet(36,5,(u,v)=>{
    const a=u*TAU;
    return [rim(a,v*.927,.869+.023*sin(7*a+11*v)*v),aqua.clone().lerp(foam,.71*v*v)];
  },true);
  b.build(stage,'A shell bath',new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.271,metalness:.121}));
  shadow(stage,0,.064,0,3.53,2.419,.53);
}

function tools(stage){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.36,metalness:.081});
  const stand=group(stage);stand.name='Bubble salon';
  const soap=new Bed();
  soap.ellipse(V(),V(.301,.393,.298),rose,18,14);
  soap.ellipse(V(0,.051,.111),V(.244,.201,.211),pearl,14,10);
  soap.tube(t=>V(0,.31+.231*t,0),.074,gold,pearl,11,3);
  soap.tube(t=>V(.33*t-.093,.543+.041*sin(PI*t),0),.047,pearl,gold,9,6);
  for(const k of [-1,1])soap.tube(t=>V(.277*sin(t*TAU),.149*k,.277*cos(t*TAU)),.024,gold,gold,6,17);
  const flask=soap.build(stand,'Rose soap',mat);flask.position.set(-1.257,1.177,.47);
  const seal=new Bed();charm(seal,0,.127,rose);
  seal.build(flask,'Soap heart',mat).position.set(0,.047,.331);
  const arms=new Bed();
  for(const side of [-1,1]){
    const path=t=>V(side*(.761+.556*sin(t*1.633)),.437+.421*t,.389+.111*t);
    arms.tube(path,.066,gold,gold,8,9);
    arms.ellipse(path(1),V(.411,.074,.392),pearl,14,6);
  }
  arms.build(stand,'Shell rests',mat);
  const tube=new Bed();
  tube.tube(t=>V(1.333+.471*sin(PI*t),.863+1.579*t,-.369*t),
    .056,gold,gold,9,17);
  tube.tube(t=>V(1.333-1.336*t,2.446+1.011*sin(PI*.57*t),-.37+.154*t),
    .056,gold,pearl,9,17);
  tube.tube(t=>V(0,3.44-.214*t,-.221),.077,gold,gold,9,4);
  tube.ellipse(V(0,3.216,-.221),V(.526,.147,.499),gold,16,9);
  tube.ellipse(V(0,3.15,-.221),V(.491,.096,.462),aqua,16,9);
  for(let i=0;i<17;i++){
    const a=i*TAU/17;
    tube.ellipse(V(.494*cos(a),3.166,-.221+.478*sin(a)),V(.037,.047,.037),pearl,7,5);
  }
  tube.build(stand,'Cloud shower',mat);
  const fan=new Bed();
  fan.tube(t=>V(.381*sin(TAU*t),.381*cos(TAU*t),-.061),.046,rose,gold,6,27);
  fan.tube(t=>V(0,-.366*t,-.079),.078,gold,pearl,7,4);
  const wind=fan.build(stand,'Drying fan',mat);wind.position.set(1.294,1.242,.497);
  const blade=new Bed();
  blade.ellipse(V(),V(.094,.094,.094),gold,12,7);
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    blade.sheet(6,9,(u,v)=>{
      const w=(u-.5)*.928*sin(PI*v)**.69;
      const angle=a+.937*v+w,r=.054+v*.274;
      return [V(r*cos(angle),r*sin(angle),w*.16),i%2?lilac:tide];
    });
  }
  const rotor=blade.build(wind,'Pinwheel',mat);
  const tap=new Bed();
  tap.ellipse(V(),V(.267,.264,.119),gold,15,9);
  tap.ellipse(V(0,0,.061),V(.231,.231,.122),tide,15,9);
  tap.sheet(12,9,(u,v)=>{
    const a=TAU*u,r=.119*(.019+sin(PI*v)**.681)*(1.514-v);
    return [V(r*cos(a),-.116+.291*v,.213+r*.476*sin(a)),foam];
  },true);
  const valve=tap.build(stand,'Rain tap',mat);valve.position.set(0,.573,.952);
  return {flask,valve,rotor,wind};
}

function suds(stage,low){
  const mat=new T.MeshStandardMaterial({side:T.FrontSide,vertexColors:true,roughness:.42});
  const b=new Bed(),n=low?35:73;
  for(let i=0;i<n;i++){
    const a=i*2.399,r=.79+.22*sin(13*a);
    const w=.066+.19*(.5+.5*sin(3.213*a));
    b.ellipse(V(r*sin(a),1.021+.102*cos(7*a),r*.71*cos(a)),V(w,w*.94,w),i%3===1?C(0xd8f5ff):foam,low?6:9,low?4:6);
  }
  const collar=b.build(stage,'Piles of suds',mat);
  const mist=new T.InstancedMesh(new T.SphereGeometry(1,8,5),
    new T.MeshStandardMaterial({color:0xdfedff,emissive:0x375e67,roughness:.13,transparent:true,opacity:.62,depthWrite:false}),low?46:103);
  stage.add(mist);mist.name='Shower rain';mist.frustumCulled=false;
  const film=new T.MeshStandardMaterial({transparent:true,opacity:.443,depthWrite:false,roughness:.111,metalness:.236,color:0xffeffe});
  film.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float edge=1.-max(0.,dot(normal,normalize(vViewPosition)));
      vec3 rainbow=.52+.45*cos(16.*edge+vec3(.1,2.12,4.12));
      outgoingLight=outgoingLight*.51+.31*rainbow;
      diffuseColor.a=.178+.68*sqrt(max(0.,edge));
      #include <opaque_fragment>
    `);
  };
  const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,low?10:14,low?7:11),film,low?24:43);
  stage.add(bubbles);bubbles.name='Rainbow bubbles';bubbles.frustumCulled=false;
  const matrix=new T.Matrix4();
  function tick(t,lather,spray,dry){
    collar.visible=lather>.01;
    collar.scale.y=.324+.673*lather;
    mist.visible=spray>.01;
    if(mist.visible){
      for(let i=0;i<mist.count;i++){
        const a=i*2.4,u=(i*.613+t*1.63)%1;
        const d=(.249+.161*cos(a*3))*(1+u);
        const r=.024*spray+.003;
        matrix.makeScale(r,r*3.31,r).setPosition(d*sin(a),3.073-2.132*u,d*cos(a)-.22);
        mist.setMatrixAt(i,matrix);
      }
      mist.instanceMatrix.needsUpdate=true;
    }
    const activity=max(lather,dry*.767);
    bubbles.visible=activity>.01;
    if(bubbles.visible){
      for(let i=0;i<bubbles.count;i++){
        const a=i*2.4,u=(.472*t+.619*i)%1,d=.83+.57*absCos(a*5)+.33*u;
        const r=.004+(.153+.116*cos(a*2))*sin(PI*u)*activity;
        matrix.makeScale(r,r,r).setPosition(d*sin(a)+dry*.67*u,1+2.476*u,d*cos(a)-.31);
        bubbles.setMatrixAt(i,matrix);
      }
      bubbles.instanceMatrix.needsUpdate=true;
    }
  }
  return tick;
}
const absCos=x=>.5+.5*cos(x);

export function soapCloud(parent,{low}){
  const stage=group(parent,...shell.toArray());stage.name='Cloudberry Baths';
  stage.rotation.y=atan2(-46-shell.x,6-shell.z);
  bath(stage,low);
  const bun=puff(stage,low);bun.mesh.position.set(0,.486,-.073);bun.mesh.scale.setScalar(.881);
  const {flask,valve,wind,rotor}=tools(stage);
  const bubbles=suds(stage,low);
  const targets=[V(),V(),V()],face=V(),shower=V();
  let soaped=-100,washed=-100,dried=-100,pet=-100,style=-1;
  let hint='Puff needs a bath. Start with the bottle of rose soap.';
  const ready=()=>dried>washed&&washed>soaped;
  function tick(t,eye){
    stage.visible=shell.distanceToSquared(eye)<(low?24:34)**2;
    if(!stage.visible)return;
    const a=t-soaped,b=t-washed,c=t-dried;
    const foam=s(a,0,.83)*(washed>soaped?1-s(b,.21,1.91):1)*(soaped>-99?1:0);
    const rinse=s(b,0,.49)*(1-s(b,1.81,2.61));
    const dry=s(c,0,.421)*(1-s(c,2.781,3.73));
    const joy=s(t-pet,0,.361)*(1-s(t-pet,1.191,1.873));
    bun.animate(t,{foam,rinse,dry,pet:joy,style});
    bubbles(t,foam,rinse,dry);
    rotor.rotation.z=.596*t+24.66*s(c,0,3.62);
    flask.rotation.z=-.787*s(a,0,.32)*(1-s(a,.61,1.36));
    flask.position.y=1.177+.226*sin(PI*s(a,0,1.361));
    valve.rotation.z=TAU*s(b,0,1.61);
    bun.head.getWorldPosition(face);
    shower.set(0,3.167,-.226);stage.localToWorld(shower);
    [flask,valve,wind].forEach((m,i)=>m.getWorldPosition(targets[i]));
  }
  const event=(text,at,hz=587,notes=[1,1.25,1.5])=>({text,at:at.clone(),hz,notes});
  function choose(i,t){
    if(i<0||i>2)return;
    if(ready()){
      if(style!==-1&&i===2){
        soaped=washed=dried=-100;style=-1;hint='Bath time again. Find the rose soap.';
      }else if(style!==-1&&i===1){
        pet=t;hint='What a soft, twitchy little nose!';
      }else{
        style=style===-1?i:(style+1)%3;pet=t;
        hint=['A little wild rose for Puff.','Puff has a bow the color of the sky!','A crown for the cleanest bunny in the clouds!'][style];
      }
      return event(hint,face,698,[1,1.25,1.5,2]);
    }
    if(i===0){
      soaped=t;hint='Bubbles all over! Turn the blue tap to rinse Puff.';
    }else if(i===1){
      if(soaped<=washed)return event('A little rose soap first. Look for the pink bottle.',targets[0],330);
      if(t-soaped<.71)return {text:'Let the bubbles grow for a moment.'};
      washed=t;hint='Off go the suds! Can you blow those long ears dry?';
    }else{
      if(washed<=soaped)return event('Use the soap and the shower before the fan.',targets[2],330);
      if(t-washed<1.91)return {text:'Just a moment. The shower is still running.'};
      dried=t;hint='All fluffy! What should Puff wear?';
    }
    return event(hint,targets[i],[392,494,587][i],[1,1.25,1.5,2]);
  }
  function touch({ray},t){
    if(!stage.visible)return;
    const j=picked(ray,[[targets[0],.422],[targets[1],.361],[targets[2],.452],[shower,.556]]);
    if(j!==-1){
      if(ready()){
        if(j!==0)return event('Tap the rose soap to start a fresh bath.',targets[0],523);
        style=-1;soaped=washed=dried=-100;
      }
      return choose(j===3?1:j,t);
    }
    if(picked(ray,[[face,.781]])===0){
      pet=t;return event('Puff twitches that little pink nose!',face,523,[1,1.125,1.25,1]);
    }
  }
  const gamePlay={title:'Puff’s bath',get prompt(){return hint},
    get choices(){
      if(!ready())return ['Rose soap','Rain shower','Blow dry'];
      return style===-1?['Wild rose','Sky bow','Tiny crown']:['Next look','Nose rub','Wash again'];
    },choose};
  return {gamePlay,tick,touch};
}
