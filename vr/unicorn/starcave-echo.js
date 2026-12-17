// Three engraved stones on the original seven-note instrument. The
// demonstration, direct crystal taps and keyboard use the same pitches.
import {starglass,bezel} from './starcave-inlay.js?v=orbit53';
import * as T from 'three';
import {V,C,TAU,group} from '../cretaceous/field.js';
import {starChimes} from './starcave-layout.js?v=pearl7';
import {Bed} from './hollow-botany.js?v=forest45';
import {charm,picked} from './little-friends.js?v=forest45';

const {sin,cos,PI,max}=Math,{smoothstep:s}=T.MathUtils;
const keys=[1,3,5],labels=['Star','Leaf','Heart'];
const melodies=[[0,1,2],[1,0,1,2],[2,1,0,2,1]];
const songs=['Lullaby','Little march','Star waltz'];
const duration=.849;
const gold=C(0xffb843),paper=C(0xfff5dd);
export function echoes(parent,{low,sound},play,stop){
  const root=group(parent);root.name='Crystal echoes';
  const panels=keys.map((k,i)=>{
    const {x,z,y,color,height}=starChimes[k];
    const angle=Math.atan2(-31-x,-23-z);
    const p=V(x+.217*sin(angle),y+height+.917,z+.217*cos(angle));
    const b=new Bed(),tint=C(color);
    b.ellipse(V(0,0,-.11),V(.764,.764,.143),C(0x241858),19,11);
    for(const [r,rim,c] of [[.764,.057,gold],[.669,.019,tint]]){
      b.tube(t=>V(r*sin(t*TAU),r*cos(t*TAU),0),rim,c,paper,7,33);
    }
    bezel(b,.764,.077,tint,low);
    const mat=starglass();
    const coin=b.build(root,labels[i]+' chime',mat);
    coin.position.copy(p);coin.rotation.set(-.252,angle,0,'YXZ');
    const sigil=new Bed();
    charm(sigil,[1,2,0][i],.534,tint);
    if(i===1)sigil.tube(t=>V(.185*t-.091,.962*t-.481,.166*sin(PI*t)+.029),.023,paper,paper,7,7);
    const mark=sigil.build(coin,'Light up '+labels[i],mat);mark.position.z=.091;
    return {coin,mark,mat,p};
  });
  const halo=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial(),low?29:51);
  halo.name='Crystal refrain';root.add(halo);halo.frustumCulled=false;
  const pad=V(-34,1.36,-31),matrix=new T.Matrix4();
  const hit=[-10,-10,-10];
  let track=null,start=-10,next=0,slot=0,bonus=-10;
  let hint='Pick a tune. Watch the three glowing shapes and play them back.';
  function ring(i,t){
    const index=keys.indexOf(i);
    if(index!==-1)hit[index]=t;
    return play(i,t);
  }
  const lock=t=>track&&t<start+duration*(track.length-.37);
  function replay(t){
    stop();next=slot=0;start=t+.367;
    hint='Watch and listen, then echo the shapes. There are '+track.length+' notes.';
    return {text:hint};
  }
  function note(i,t){
    if(!track)return ring(i,t);
    if(lock(t))return {text:'Listen to the last note before playing it back.'};
    const event=ring(i,t);
    if(i===keys[track[slot]]){
      slot++;
      if(slot===track.length){
        track=null;bonus=t;
        hint='A perfect echo! Choose another tune or play your own music.';
        event.notes=[1,1.25,1.5,2];
      }else hint=slot+' of '+track.length+' notes! What comes next?';
    }else{
      hint='Try '+labels[track[slot]]+' next. Tap the little harp to hear the whole tune again.';
      hit[track[slot]]=t+.213;
    }
    return {...event,text:hint};
  }
  function choose(i,t){
    if(i<0||i>2)return;
    if(track)return note(keys[i],t);
    track=melodies[i];return replay(t);
  }
  const harp=new Bed();
  const amethyst=C(0x6532cc),turquoise=C(0x6dfdfe);
  const arch=t=>V(-.62+1.173*t,1.242+.177*cos(TAU*t+.681)-t*.194,0);
  const bridge=t=>V(-.401+.72*t,.104+.072*cos(3.09*t),.009);
  for(let i=0;i<7;i++){
    const u=(i+.36)/7;
    harp.tube(t=>bridge(u).lerp(arch(u),t),.013,paper,paper,6,2);
    harp.ellipse(arch(u).add(V(0,.016,.057)),V(.042,.042,.057),C(starChimes[i].color),7,5);
  }
  harp.tube(arch,.071,gold,paper,7,31);
  harp.tube(t=>arch(t).add(V(0,.086,0)),.027,amethyst,turquoise,6,29);
  for(const i of [0,1]){
    const bow=t=>bridge(i).lerp(arch(i),t).add(V((i?1:-1)*.069*sin(PI*t),0,0));
    harp.tube(bow,t=>.085+.041*cos(t*TAU),gold,amethyst,9,18);
    harp.tube(t=>bow(t).add(V(.069*cos(TAU*3*t),.0,.081*sin(TAU*3*t))),.017,gold,paper,6,24);
    harp.ellipse(arch(i),V(.094,.127,.094),turquoise,12,7);
  }
  harp.tube(t=>bridge(t).add(V(0,-.043,.0)),.116,amethyst,gold,9,15);
  harp.tube(t=>bridge(t).add(V(0,.018,.094)),.028,paper,gold,6,15);
  harp.ellipse(V(0,-.029,0),V(.371,.154,.198),gold,17,10);
  harp.ellipse(V(0,-.029,.169),V(.143,.094,.076),turquoise,13,8);
  const cue=harp.build(root,'Echo harp',starglass());
  cue.rotation.y=.321;
  const center=V();
  function tick(t,eye){
    root.visible=eye.distanceToSquared(pad)<(low?29:36)**2;
    if(!root.visible){if(track)cancel();return}
    while(track&&next<track.length&&t>=start+duration*next){
      const when=start+duration*next,i=keys[track[next++]];
      if(t-when>.61)continue;
      const key=ring(i,t);
      sound?.sing?.(key.at.lerp(eye,.73),key.hz,key.notes,.223);
    }
    const age=t-bonus;
    cue.position.copy(pad);cue.position.y+=.413+.11*sin(2.571*t);
    cue.rotation.z=.14*sin(3.43*t);cue.rotation.y=.321+.243*cos(1.783*t)+TAU*s(age,0,1.78);
    center.copy(cue.position);center.y+=.614;
    for(const [i,{coin,mat,mark,p}] of panels.entries()){
      const a=t-hit[i],pulse=a<0?0:1-s(a,.033,.773);
      const glow=max(pulse,age>0?1-s(age,.144,1.83):0);
      coin.position.y=p.y+.101*sin(t*1.613+i)+.274*glow;
      coin.scale.setScalar(1+.227*glow);mark.rotation.z=.237*glow*sin(t*13.127);
      mat.color.setScalar(.83+1.81*glow);
    }
    halo.visible=age>=0&&age<3.76;
    if(!halo.visible)return;
    for(let i=0;i<halo.count;i++){
      const u=(age*.91+i*.736)%1,a=2.4*i+age*.781;
      const r=.531+u*2.27,h=.009+.11*sin(PI*u)*(1-s(age,3.24,3.74));
      halo.setColorAt(i,C(starChimes[i%7].color));
      matrix.makeScale(h,h*2,h).setPosition(pad.x+r*sin(a),pad.y+2.61*u,pad.z+r*cos(a));
      halo.setMatrixAt(i,matrix);
    }
    halo.instanceMatrix.needsUpdate=true;halo.instanceColor.needsUpdate=true;
  }
  function touch(ray,t){
    if(!root.visible)return;
    const i=picked(ray,panels.map(({coin})=>[coin.position,.913]),26);
    if(i!==-1){stop();return note(keys[i],t)}
    if(picked(ray,[[center,.777]],20)!==-1){
      if(track)return replay(t);
      track=melodies[0];return replay(t);
    }
  }
  const gamePlay={title:'Crystal echoes',musical:true,get prompt(){return hint},get choices(){return track?labels:songs},choose};
  function cancel(){track=null;hint='Pick a new tune to echo, or play the seven crystals freely.'}
  return {tick,touch,note,gamePlay,cancel};
}
