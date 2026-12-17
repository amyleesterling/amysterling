import * as T from 'three';
import {V,C,TAU,group} from '../cretaceous/field.js';
import {starChimes} from './starcave-layout.js?v=harp59';
import {picked} from './little-friends.js?v=forest45';
import {Jeweller,cuts,foil,gilt,frost,lustre,jewel} from './goldsmith.js?v=harp59';
import {echoHarp} from './echo-harp.js?v=harp59';
import {recital} from './echo-recital.js?v=harp59';

const {sin,cos,PI,max}=Math,{smoothstep:s}=T.MathUtils;
function pendant(root,i,low){
  const {x,z,y,height}=starChimes[i];
  const angle=Math.atan2(-33-x,-22-z);
  const p=V(x+.217*sin(angle),y+height+1.06,z+.217*cos(angle));
  const b=new Jeweller(),tint=C(cuts[i][1]),midnight=C(0x180d45),indigo=C(0x37348d);
  const ring=(u,r,d)=>V(r*sin(u*TAU),r*cos(u*TAU),d);
  b.surface(1,()=>b.ellipse(V(0,0,-.063),V(.79,.79,.169),
    (u,t)=>midnight.clone().lerp(indigo,.3+.28*sin(u*TAU)*sin(t*PI)),low?16:28,low?10:17));
  for(const [r,d,c] of [[.792,.049,gilt],[.715,.014,foil],[.838,.012,tint]]){
    b.wire(u=>ring(u,r,.031),d,c,low?32:51,low?5:7);
  }
  for(let j=0;j<12;j++){
    const u=j/12;
    b.pearl(ring(u,.79,.087),j%3?.037:.064,j%3?frost:tint,low?6:8,low?4:6);
  }
  // A high table and bright bezel keep the silhouettes legible at a
  // distance and leave the coloured facets visible right up close.
  jewel(b,i,V(0,0,.159),i===5?.579:.605,tint,low);
  const mat=lustre();
  const coin=b.build(root,cuts[i][0]+' chime',mat);
  coin.position.copy(p);coin.rotation.set(Math.atan2(p.y-2.87,Math.hypot(-33-x,-22-z)),angle,0,'YXZ');
  return {coin,mat,p,tint};
}

export function echoes(parent,{low,sound,reduced=false,book},play,stop){
  const root=group(parent);root.name='Crystal echoes';
  // Set the harp down on the rosette. Keep a slight clearance over the inlay.
  const harp=echoHarp(root,low),panels=cuts.map((_,i)=>pendant(root,i,low));
  const halo=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial(),low?29:51);
  halo.name='Crystal refrain';root.add(halo);halo.frustumCulled=false;
  const pad=V(-34,1.397,-31),matrix=new T.Matrix4();
  harp.body.position.copy(pad);harp.body.rotation.y=.111;
  const hit=Array(7).fill(-40);
  function ring(i,t){
    hit[i]=t;harp.pluck(i,t);
    // Blend plucked strings with the ringing quartz. The garden harp is
    // tuned to a major scale. Shift each string to the stone's pitch.
    sound?.instrument?.('harp',i,.717,[0,0,0,2,2,3,3][i]);
    return play(i,t);
  }
  const concert=recital(ring,stop,book);
  function note(i,t){
    const result=concert.note(i,t);
    if(result?.guide!==undefined)hit[result.guide]=t+.239;
    return result;
  }
  function tick(t,eye){
    root.visible=eye.distanceToSquared(pad)<(low?29:36)**2;
    if(!root.visible)return;
    concert.demonstrate(t,key=>sound?.sing?.(key.at.lerp(eye,.73),key.hz,key.notes,.11));
    harp.tick(t,reduced);
    const age=t-concert.bonus;
    for(const [i,{coin,mat,p,tint}] of panels.entries()){
      coin.visible=concert.keys.includes(i);
      if(!coin.visible)continue;
      const a=t-hit[i],pulse=a<0?0:1-s(a,.081,.614);
      const glow=max(pulse,age>=0?1-s(age,.144,1.83):0);
      coin.position.y=p.y+(reduced?0:.068*sin(t*1.36+i)+.135*glow);
      coin.scale.setScalar(1+(reduced?.04:.204)*glow);
      coin.rotation.z=reduced?0:.119*glow*sin(t*10.1);
      mat.color.setScalar(.74+1.181*glow);
      mat.emissive.copy(tint).multiplyScalar(.192*glow);
    }
    halo.visible=!reduced&&age>=0&&age<3.76;
    if(!halo.visible)return;
    for(let i=0;i<halo.count;i++){
      const u=(age*.91+i*.736)%1,a=2.4*i+age*.781;
      const r=.72+u*2.27,h=.009+.099*sin(PI*u)*(1-s(age,3.24,3.74));
      halo.setColorAt(i,C(starChimes[i%7].color));
      matrix.makeScale(h,h*2,h).setPosition(pad.x+r*sin(a),pad.y+3.16*u,pad.z+r*cos(a));
      halo.setMatrixAt(i,matrix);
    }
    halo.instanceMatrix.needsUpdate=true;halo.instanceColor.needsUpdate=true;
  }
  function touch(ray,t){
    if(!root.visible)return;
    const i=picked(ray,panels.map(({coin})=>[coin.position,coin.visible?.947:0]),26);
    if(i!==-1){stop();return note(i,t)}
    const index=harp.pick(ray);
    if(index===7)return concert.replay(t);
    if(index!==-1){stop();return note(index,t)}
  }
  return {tick,touch,note,ring,gamePlay:concert.gamePlay,cancel:concert.cancel};
}
