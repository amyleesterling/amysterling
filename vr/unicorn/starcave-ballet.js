// Conduct a three-move water ballet from three floating lilies.
// Taps made during an earlier movement are held for the next bar.
import {starglass,bezel} from './starcave-inlay.js?v=orbit53';
import * as T from 'three';
import {V,C,TAU,group} from '../cretaceous/field.js';
import {waterY} from './starcave-layout.js?v=harp59';
import {moonPup} from './starcave-lumina.js?v=forest45';
import {picked} from './little-friends.js?v=forest45';
import {Bed} from './hollow-botany.js?v=forest45';

const {PI,sin,cos,min,max}=Math,{smoothstep:s,clamp}=T.MathUtils;
const snow=C(0xfff4da),bloom=[C(0xf84f9f),C(0x56ffcf),C(0xffaa36)];
const blue=C(0x4fb5f9),sea=C(0x113787);
const moves=['Twirl','Leap','Splash'];
const pitches=[587,739.99,880],bar=2.29;

function lotus(b,x,z,j,low){
  const stalk=C(0x1e878e),green=C(0x65d1ae),blush=bloom[j];
  const pad=(a,v)=>{
    const d=(.779+.031*sin(5*a)+.018*cos(13*a))*v;
    return V(x+d*sin(a),.028+.034*v**3+.009*sin(7*a)*v,z+d*cos(a));
  };
  b.sheet(low?22:42,4,(u,v)=>{
    const a=.947+j+.29+u*(TAU-.217);
    const c=stalk.clone().lerp(green,.32+.349*v+.123*cos(12*a));
    return [pad(a,v),c];
  });
  if(!low)for(let i=0;i<13;i++){
    const a=1.238+j+i*.487;
    b.tube(t=>pad(a+.136*t,.094+.866*t),t=>.007-.004*t,green,snow,4,7);
  }
  for(let i=0;i<(low?14:19);i++){
    const a=i*2.39996;
    const tier=i/(low?14:19),width=.183-.041*tier;
    b.sheet(low?3:5,low?5:8,(u,v)=>{
      const w=u*2-1,curl=sin(PI*v);
      const l=width*w*curl**.657;
      const r=(.741-.204*tier)*v+.041*curl;
      const y=.049+.039*tier+(.071+.213*tier)*v-.039*curl+.061*w*w*curl+.021*cos(a*3)*v;
      const tip=.144+.673*v+.061*cos(w*11);
      const c=blush.clone().lerp(snow,tip).multiplyScalar(.793+.149*v+.151*w*w);
      return [V(x+r*cos(a)-l*sin(a),y,z+r*sin(a)+l*cos(a)),c];
    });
    if(i%3===1){
      const p=V(x+.257*sin(a),.168,z+.279*cos(a));
      b.ellipse(p,V(.031,.078,.034),C(0xffbe41),7,4);
    }
  }
}

function lilies(pool,low){
  const base=new Bed(),sealed=starglass();
  const enamel=starglass();
  const discs=[];
  for(let j=0;j<3;j++){
    const x=(j-1)*1.823,z=j===1?3.32:3.129;
    lotus(base,x,z,j,low);
    const b=new Bed();
    b.ellipse(V(),V(.437,.439,.122),sea,20,12);
    b.tube(t=>V(.434*sin(t*TAU),.434*cos(t*TAU),.03),.039,bloom[j],snow,7,26);
    bezel(b,.441,.075,bloom[j],low);
    // Deliberately different emblems as well as colours.
    const mark=path=>b.tube(t=>path(t).setZ(.132),.036,snow,bloom[j],6,23);
    if(j===0)mark(t=>V((.041+.269*t)*sin(10*t),(.041+.269*t)*cos(10*t)));
    if(j===1){
      mark(t=>V(.534*t-.267,-.124+.337*sin(t*PI)));
      mark(t=>V(-.286+.239*t,-.186+.047*t));
      mark(t=>V(-.28+.036*t,-.17+.176*t));
    }
    if(j===2)for(const k of [-1,0,1]){
      mark(t=>V(k*(.113+.159*t),-.197+.373*t-.114*t*t*k*k));
      b.ellipse(V(.266*k,.241-.117*k*k,.138),V(.057,.073,.043),snow,8,6);
    }
    const mesh=b.build(pool,moves[j]+' lily',enamel);
    mesh.position.set(x,.432,z);mesh.rotation.x=-.34;
    discs.push({mesh,center:V()});
  }
  base.build(pool,'Moon lily rafts',sealed);
  return discs;
}
export function ballet(parent,{low,sound}){
  const pool=group(parent,-32,waterY,27.45);pool.rotation.y=PI;
  pool.name='Moonveil ballet';
  const {mesh,pose}=moonPup(pool,low);
  const discs=lilies(pool,low);
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,low?6:8,5),
    new T.MeshStandardMaterial({color:0xb2e9ff,emissive:0x4277cf,roughness:.19}),low?54:121);
  drops.name='Dancing droplets';drops.frustumCulled=false;pool.add(drops);
  const water=new T.InstancedMesh(new T.TorusGeometry(1,.014,6,40),
    new T.MeshBasicMaterial({color:0xb4f8ff,transparent:true,opacity:.553,depthWrite:false}),5);
  water.name='Lily ripples';water.frustumCulled=false;pool.add(water);
  const matrix=new T.Matrix4(),chest=V(),stage=V(-32,1,27);
  let score=[],hello=-20;
  let hint='Make up a dance for Lumina. Tap three lilies in any order.';
  const end=()=>score.length?score.at(-1).start+bar:-1;
  function tick(t,eye){
    pool.visible=pool.position.distanceToSquared(eye)<(low?27:38)**2;
    if(!pool.visible)return;
    let step=-1,u=0;
    for(const beat of score){
      const sec=t-beat.start;
      if(sec<0||sec>=bar)continue;
      step=beat.id;u=sec/bar;
      if(beat.queued){
        beat.queued=false;
        if(sec<.43&&eye.distanceToSquared(stage)<18**2)sound?.sing?.(stage.clone().lerp(eye,.71),pitches[step],[1,1.25,1.5],.167);
      }
    }
    const finish=score.length===3?s(t-end(),0,.63)*(1-s(t-end(),1.46,2.41)):0;
    const twirl=step===0?sin(PI*u)**2:0;
    const hop=step===1?s(u,.113,.21)*(1-s(u,.617,.762)):0;
    const rise=hop*max(0,sin(PI*(u-.126)/.599));
    const splash=step===2?s(u,0,.19)*(1-s(u,.48,.939)):0;
    const joy=max(finish,s(t-hello,0,.37)*(1-s(t-hello,.73,1.34)));
    mesh.position.set(.231*cos(t*.873)+1.13*twirl*sin(TAU*u),.119+.059*sin(3.117*t)+2.82*rise-.311*splash,
      .147*sin(.681*t)-.978*twirl);
    mesh.rotation.set(-.133-.174*rise*cos(PI*u),.116*sin(1.41*t)+(step===0?TAU*s(u,0,.978):0),
      .089*sin(1.749*t)+.391*rise-.317*twirl,'YXZ');
    pose(t,{twirl,leap:hop,splash,hello:joy});
    chest.set(0,.91,.066);mesh.localToWorld(chest);
    for(const [i,{mesh:m,center}] of discs.entries()){
      const active=i===step?sin(PI*u):0;
      m.position.y=.489+.053*sin(t*2.1+i)+.217*active;
      m.scale.setScalar(1+.17*active);
      m.getWorldPosition(center);
    }
    for(let i=0;i<5;i++){
      const a=(i*.2+.379*t)%1,r=.764+2.096*a;
      matrix.makeRotationX(-PI/2).scale(V(r,.746*r,.31+.81*sin(PI*a)));
      matrix.setPosition(mesh.position.x,.029+.02*sin(3*t+i),mesh.position.z);
      water.setMatrixAt(i,matrix);
    }
    water.instanceMatrix.needsUpdate=true;
    drops.visible=step>=0;
    if(drops.visible){
      const age=u*bar;
      for(let j=0;j<drops.count;j++){
        const a=j*2.4+1.1,branch=cos(a*1.173);
        const delay=step===1?1.35+.133*branch:.161+.61*(1+branch);
        const d=clamp((age-delay)/.913,0,1);
        const r=(step===2?1.13:.761)+d*(1.43+.474*sin(a*7));
        const h=(step===2?12:step===1?7:5)+1.461*sin(7*a);
        const scale=.003+.079*sin(PI*d)*sin(PI*u);
        matrix.makeScale(scale,scale*1.61,scale).setPosition(r*cos(a),h*d*(1-d),r*sin(a));
        drops.setMatrixAt(j,matrix);
      }
      drops.instanceMatrix.needsUpdate=true;
    }
  }
  function choose(i,t){
    if(i<0||i>2)return;
    if(score.length<3){
      const start=max(t,end());score.push({id:i,start,queued:start>t+.1});
      hint=score.map(q=>moves[q.id]).join(' · ')+(score.length<3?' — what comes next?':'! Watch Lumina finish your dance.');
      return {text:hint,at:discs[i].center.clone(),hz:pitches[i],notes:[1,1.25,1.5]};
    }
    if(t<end())return {text:'One moment. Lumina is still dancing!'};
    if(i===2){
      score=[];
      hint='Another dance! Choose three moves, or tap the lilies.';
    }else if(i===1){
      hello=t;hint='Take a bow, Lumina! Look at those feathery pink gills.';
    }else{
      score=score.map(({id},j)=>({id,start:t+j*bar,queued:true}));
      hint='From the top! '+score.map(q=>moves[q.id]).join(' · ');
    }
    return {text:hint,at:stage.clone(),hz:440,notes:i===1?[2,1.5,1.25,1,2]:[1,1.5,2]};
  }
  function touch({ray},t){
    if(!pool.visible)return;
    if(picked(ray,[[chest,1.28]])===0){
      hello=t;
      return {at:chest.clone(),text:'Lumina likes a little tickle under the chin!',hz:523,notes:[1,1.25,1.125,1.5]};
    }
    const i=picked(ray,discs.map(d=>[d.center,.656]));
    if(i<0)return;
    if(score.length===3&&t>=end())choose(2,t);
    return choose(i,t);
  }
  const gamePlay={title:'Moon ballet',musical:true,get prompt(){return hint},
    get choices(){return score.length<3?moves:['Encore','Take a bow','New dance']},choose};
  return {tick,touch,gamePlay};
}
