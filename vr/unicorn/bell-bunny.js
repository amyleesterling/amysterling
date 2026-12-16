// Dulcie listens from a little embroidered cushion just off the centre
// of the Music Lawn path. The same rabbit joins in with the orchestra.
import * as T from 'three';
import {V,TAU,shadow,group,halo} from '../cretaceous/field.js';
import {Inlay,gold,champagne} from './ornaments.js?v=opal5';
import {pocketPal} from './pocket-pals.js?v=forest45';

const {sin,cos,PI,hypot,atan2}=Math;
const {clamp,smoothstep:s}=T.MathUtils;
const choices=['Ring her bell','Bunny hop','Ear rub'];
const sounds=[[1,1.5,2,1.25],[1,1.25,1.5,2.5],[2,1.5,1.25,1]];
function basket(parent,low){
 const b=new Inlay(low),flat=[PI/2,0,0];
 b.turn('velvet',0x874299,0,0,0,[[0,.006],[.56,.005],[.69,.037],[.719,.103],[.705,.166],[.617,.214],[.364,.244],[0,.242]],low?36:64);
 b.bead('velvet',0xffbacb,0,.209,0,.596,.066,.596,null,low?16:30);
 for(const [r,y] of [[.651,.027],[.72,.103],[.696,.176],[.559,.227]]){
   b.ring('gilt',gold,0,y,0,r,.014,flat,null,low?36:72);
 }
 for(let i=0;i<24;i++){
   const a=i*TAU/24,x=sin(a),z=cos(a);
   const rose=i%2;
   b.gem(rose?0xe44b84:0x42d9cf,x*.716,.104,z*.716,.036,.049,.032,[0,a,.14]);
   b.ring('gilt',champagne,x*.715,.104,z*.715,.042,.006,[0,a,.13],V(1,1.34,1),15);
   for(const sign of [-1,1]){
     b.strand('gilt',champagne,.006,t=>V(.72*sin(a+t*PI/12),.105+sign*.052*cos(PI*t),.72*cos(a+t*PI/12)),8,4);
   }
 }
 b.finish(parent,false);
}
export function bellBunny(anchor,low){
 const root=group(anchor,-1.39,.036,8.33);
 root.name='Dulcie’s perch';
 const pal=pocketPal(root,'bunny',low);
 const size=.935;
 pal.mesh.scale.setScalar(size);pal.mesh.position.y=.258;
 basket(root,low);
 shadow(root,0,.002,0,1.86,1.67,.49);
 const shade=shadow(root,0,.284,.035,1.31,.95,.46);
 const chime=new Inlay(low);
 chime.bead('gilt',gold,-.046,0,0,.049,.033,.021,[0,0,.38]);
 chime.rod('gilt',champagne,V(-.017,0,0),V(-.017,.157,0),.012);
 chime.strand('gilt',champagne,.013,t=>V(-.017+.084*t,.157-.046*t-.01*sin(PI*t),0),8,5);
 const treble=chime.finish(new T.Group(),false);
 const music=Array.from({length:6},()=>{const n=treble.clone();root.add(n);return n});
 let hint='Dulcie has a bell on her bow. Can you make it sing?';
 let action='rest',last=-10,rings=0,notes=0,star=-10;
 const gamePlay={title:'Meet Dulcie',get prompt(){return hint},get choices(){return choices},choose,
   playNote(t,n){
     notes++;last=t;action=notes%4===0?'hop':n<3?'wave':n>5?'clap':'ring';
   }};
 function choose(i,t){
   if(i<0||i>2)return;
   action=['ring','hop','pet'][i];last=t;
   if(i===0){
     rings=(rings+1)%3;
     hint=rings===1?'One little chime. Ring twice more for a surprise!':
       rings===2?'Two! One more chime for Dulcie.':'Three bells! Dulcie is conducting the band.';
     if(!rings){action='clap';star=t}
   }else if(i===1)hint='Both ears in the air, Dulcie!';
   else hint='That’s her favorite spot, right behind her floppy ear.';
   return {text:hint,game:true,hz:[657,349,293][i],notes:t===star?[1,1.25,1.5,2,2.5,2,1.5,2]:sounds[i]};
 }
 const touch=(t,hit)=>{
   const p=pal.mesh.worldToLocal(hit.point.clone());
   return choose(p.y>1.028?2:p.y<.53?1:0,t);
 };
 pal.mesh.traverse(o=>{if(o.isMesh)o.userData.playToy=touch});
 const gleam=new T.Sprite(new T.SpriteMaterial({map:halo([[0,1],[.23,.72],[.6,.12],[1,0]]),
   color:0xffd898,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
 gleam.scale.set(.326,.326,1);
 const bell=pal.mesh.skeleton.bones.find(b=>b.name==='Jingle bell');
 bell.add(gleam);gleam.position.set(0,-.062,.067);
 function tick(t,eye,age){
   const d=hypot(eye.x-root.position.x,eye.z-root.position.z);
   root.visible=d<(low?14:24)&&eye.y<10;
   if(!root.visible)return;
   const dir=atan2(eye.x-root.position.x,eye.z-root.position.z);
   const played=t-last,show=t-star;
   const rhythm=played>2.26&&age>=0&&age<7.6;
   const move=rhythm?'clap':played>2.26&&d<7&&t%8.4<2.1?'wave':action;
   const time=rhythm?.5+age%1:move==='wave'&&action!=='wave'?t%8.4:played;
   pal.mesh.rotation.y=.32+clamp(dir-.32,-.47,.47)*.35;
   pal.pose(t,move,time,dir-pal.mesh.rotation.y);
   gleam.material.opacity=.28+.14*sin(4.27*t)+.49*(1-s(played,.17,.86));
   const amount=show<3.601?show:played;
   for(const [i,m] of music.entries()){
     const u=(amount-i*(show<3.601?.32:.08))/1.39;
     m.visible=u>0&&u<1&&(i<2||show<3.601);
     if(!m.visible)continue;
     m.scale.setScalar(s(u,0,.146)*(1-s(u,.68,1))*(show<3.601?1.32:1));
     m.position.set((i%2?1:-1)*(.32+.459*u),.91+.96*u,.28+.131*sin(u*5));
     m.rotation.z=.32*sin(6*u+i);
   }
   shade.material.opacity=.4-.76*pal.mesh.skeleton.bones[0].position.y;
 }
 return {tick,gamePlay};
}
