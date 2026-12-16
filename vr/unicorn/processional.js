// Coordinates along the royal route. +Y is up, forward travel is -Z.
// Camera poses in the palace are relative to the stop, so we can enter the
// exact same space on a direct link or after the full approach.
import * as T from 'three';
import {lines} from './dialogue.js?v=lullaby22';
import {V} from '../cretaceous/field.js';
import {elevation,altitude,routeLength} from './horizon.js?v=blossom35';

const {smoothstep:s,clamp,lerp}=T.MathUtils;
const {sin,cos,PI}=Math;
export const dockOrigin=V(0,altitude,-routeLength);
export const seatedEye=V(0,2.152,.167);
export const watchingEye=V(7.26,1.51,-8.6);
export const greetingLength=1.48;
export const ascentStart=6.8;
export const sections={
  welcome: {title:'Cloudberry Vale',line:lines.welcome,action:'Call the carriage',next:'entrance'},
  entrance:{title:'The royal carriage',line:lines.entrance,duration:7.8,next:'coach'},
  coach:   {title:'The royal carriage',line:lines.coach,action:'Climb aboard',next:'board'},
  board:   {title:'The royal carriage',duration:10.8,next:'seated'},
  seated:  {title:'The royal carriage',line:lines.seated,action:'Take off',next:'flight'},
  flight:  {title:'Rainbow crossing',duration:39,next:'arrived'},
  arrived: {title:'The sky dock',line:lines.arrived,action:'Step down',next:'step'},
  step:    {title:'The sky dock',duration:3.64,next:'dock'},
  dock:    {title:'The sky dock',line:lines.dock,action:'Follow Maribel',next:'walk'},
  walk:    {title:'The sky dock',duration:8.3,next:'doors'},
  doors:   {title:'The castle gates',line:lines.doors,action:'Open the doors',next:'enter'},
  enter:   {title:'The hall of wishes',duration:9.9,next:'castle'},
  castle:  {title:'The hall of wishes',line:lines.castle,action:'To the garden',next:'stroll'},
  stroll:  {title:'The royal garden',duration:11.4,next:'garden'},
  garden:  {title:'The royal garden',line:lines.garden,action:'Choose a trail'}
};
export const stations=['dock','doors','castle','garden'];
export const shortcuts=['welcome','coach','seated','arrived',...stations];
export const journeyStart=key=>shortcuts.includes(key);
export const atPalace=phase=>['arrived','step','dock','walk','doors','enter','castle','stroll','garden'].includes(phase);

// Integral of a smooth cubic velocity ramp. There is a true constant-speed
// middle, flat contact at the two ends, and no deceleration snap.
export function travel(t,duration,start,end){
  const total=duration-(start+end)*.5;
  const integral=u=>u*u*u*(1-.5*u);
  if(t<=0)return 0;
  if(t>=duration)return 1;
  if(t<start)return start*integral(t/start)/total;
  if(t>duration-end)return 1-end*integral((duration-t)/end)/total;
  return (t-.5*start)/total;
}
export function coachAt(phase,t){
  const arriving=phase==='entrance',flying=phase==='flight',there=atPalace(phase);
  const duration=sections[phase].duration;
  const d=there?routeLength:flying?routeLength*travel(t,duration,6.5,8.5):0;
  const approach=phase==='welcome'?0:arriving?travel(t,duration,.76,1.68):1;
  // Dawn and Dusk move into separate lanes before the feathers open.
  // At touchdown the sequence runs in reverse. Yaw follows the lane tangent.
  const lanes=x=>s(x,.9,12.1)*(1-s(x,204,218));
  const formation=lanes(d);
  const steer=Math.atan2(2.1*(lanes(d+.1)-lanes(d-.1)),.2);
  // Begin reaching out while the hind legs still push against the grass.
  const spread=s(d,4.4,14.45)*(1-s(d,194,210));
  const air=s(d,6,14)*(1-s(d,194,208));
  const speed=arriving?10.8*s(t,0,.76)*(1-s(t,duration-1.68,duration))/(duration-1.22)
    :flying?routeLength*s(t,0,6.5)*(1-s(t,duration-8.5,duration))/(duration-7.5):0;
  const open=arriving?s(t,duration-.96,duration):phase==='board'?1-s(t,duration-1.15,duration):phase==='seated'?0:flying?s(t,duration-.94,duration):1;
  // The step comes down first. Leave the seal visible until boarding,
  // then keep the door out of the way until the guest is fully inside.
  const ajar=phase==='board'?s(t,3.71,5.88)*(1-s(t,duration-.92,duration)):
    phase==='step'?s(t,0,.84)*(1-s(t,2.28,3.64)):0;
  return {z:10.8*(1-approach)-d,y:elevation(d),distance:d+approach*10.8,speed,air,open,ajar,spread,formation,steer,d};
}

// The hostess turns first, walks to her next mark and waits for the visitor.
// Her step clock is driven by actual travelled metres in journey.js.
const faces=[
  [2.79,-3.68,.253],[3.02,1.773,1.96],[2.71,-4.18,.61],
  [1.18,-14.9,.56],[1.09,-27.88,.52],[3.45,-47.12,.692]
];
const route={
  welcome:[0],entrance:[0,1],coach:[1],board:[1],seated:[1],flight:[1],
  arrived:[2],step:[2],dock:[2],walk:[2,3],doors:[3],enter:[3,4],castle:[4],stroll:[4,5],garden:[5]
};
function face(a,b,t){return a+Math.atan2(sin(b-a),cos(b-a))*t}
export function guideAt(phase,t){
  const [start,to]=route[phase],a=faces[start],b=faces[to]||a;
  const duration=sections[phase].duration||1;
  // A half-turn needs several hoof placements. Give the guide time to
  // turn before walking, and to turn back while the visitor catches up.
  const yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
  const swivel=h=>.24+Math.abs(Math.atan2(sin(yaw-h),cos(yaw-h)))/1.52;
  const from=swivel(a[2]),back=swivel(b[2]);
  const delay=Math.max(phase==='enter'?1.63:phase==='entrance'?1.76:.62,from-.39);
  const end=duration-Math.max(.93,back-.44);
  const u=to?travel(t-delay,end-delay,.74,.94):0;
  const walk=to?s(t,delay,delay+.74)*(1-s(t,end-.94,end)):0;
  const heading=to?face(face(a[2],yaw,travel(t-delay-.41+from,from,.24,.24)),b[2],
    travel(t-end+.44,back,.24,.24)):a[2];
  const p=V(lerp(a[0],b[0],u),0,lerp(a[1],b[1],u));
  if(phase==='welcome'){
    const remaining=.81*(1-travel(t,greetingLength,.35,.5));
    p.x-=sin(heading)*remaining;p.z-=cos(heading)*remaining;
    return {p,heading,walk:s(t,0,.35)*(1-s(t,greetingLength-.5,greetingLength))};
  }
  if(phase==='stroll'){
    // Wait until the archway is clear before stepping to the path's edge.
    p.x=lerp(a[0],b[0],s(u,.39,.933));
  }
  if(atPalace(phase))p.add(dockOrigin);
  return {p,heading,walk};
}

const view=(x,y,z,X,Y,Z,fov)=>({pos:V(x,y,z),aim:V(X,Y,Z),fov});
const blend=(a,b,u)=>({pos:a.pos.lerp(b.pos,u),aim:a.aim.lerp(b.aim,u),fov:lerp(a.fov,b.fov,u)});
// Interpolate angles along the short arc. Blending two targets at very
// different distances made the view whip round near the carriage window.
function turn(a,b,u){
  const look=v=>{
    const f=v.aim.clone().sub(v.pos);
    return [Math.atan2(f.x,-f.z),Math.atan2(f.y,Math.hypot(f.x,f.z))];
  };
  const [ha,va]=look(a),[hb,vb]=look(b);
  const h=face(ha,hb,u),v=lerp(va,vb,u);
  const pos=a.pos.lerp(b.pos,u);
  return {pos,aim:pos.clone().add(V(sin(h)*cos(v),sin(v),-cos(h)*cos(v))),fov:lerp(a.fov,b.fov,u)};
}
// Curve around the right wheel to the foot of the stairs. The last
// metre follows the middle of the four velvet treads at z=0.
export function boardWalk(t,from=watchingEye,screen=false){
  const u=travel(t,ascentStart,.67,.91),v=1-u;
  const climb=travel(t-ascentStart,3.35,.45,.52);
  const x=from.x*v**3+(from.x*.74+1.2)*3*u*v*v+4.52*3*u*u*v+2.28*u**3-2.28*climb;
  const z=from.z*(v**3+2.09*u*v*v)+seatedEye.z*s(climb,.68,1);
  let y=lerp(from.y,1.51,s(u,0,.67));
  // The headset glides up the stair pitch. Use a little weight transfer
  // only on a flat screen so it never competes with tracked head motion.
  const stairs=screen?[1.82,1.607,1.394,1.181]:null;
  if(stairs){
    for(const edge of stairs)y+=.15*(1-s(x,edge-.077,edge+.19));
  }else y+=.6*(1-s(x,1.02,2.13));
  y+=.042*s(climb,.67,1);
  const step=u*14*PI,bob=screen?.021*sin(PI*u)*sin(step):0;
  return V(x+bob,y+(screen?.026*sin(PI*u)*cos(2*step):0),z+.46*bob);
}
export function framing(phase,t,aspect,cart,outside){
  const narrow=clamp((1.54-aspect)/1.09,0,1);
  const portrait=s(narrow,.45,1);
  const wideFov=2*Math.atan(Math.tan(PI*32/180)/aspect)*180/PI;
  const seated=()=>view(0,seatedEye.y,seatedEye.z,0,2.086,-8,clamp(wideFov,48,94));
  const welcome=()=>view(5.58+narrow*.27,1.28,.55+narrow*.46,2.79,1.16,-3.68,49+portrait*6);
  const coach=()=>{
    // On a portrait screen the team moves into the foreground, so its
    // horizontal silhouette narrows. Frame the entire party in either view.
    const half=.599-.251*narrow**1.392;
    const aim=.607-.662*s(narrow,0,.612)+.11*s(narrow,.69,1);
    return view(8.86-4.17*narrow,2.51+1.57*narrow,-7.563-6.45*narrow,aim,1.614,-2.31,
      Math.max(36.5,2*Math.atan(half/aspect)*180/PI));
  };
  const dock=()=>view(2.826,1.64,1.18,1.13+portrait*.54,1.26,-6.25,59+narrow*14);
  const doors=()=>view(.38,1.61,-9.41,.09+portrait*.57,1.59,-17.05,59+narrow*15);
  const hall=()=>view(-.24,1.62,-22.22,.33+portrait*.5,1.49,-29.66,62+narrow*12);
  const garden=()=>view(3.29,1.73,-41.46+narrow*.92,1.98+.32*narrow,1.49,-50.29,clamp(2*Math.atan(.96/aspect)*180/PI,53,80));
  const seat=seated();
  const cabinSide=()=>view(2.28,1.51,0,0,1.212,.056,66+portrait*15);
  let v;
  switch(phase){
    case 'welcome':return welcome();
    case 'entrance':{
      const u=s(t,0,6.93),crane=sin(PI*u);
      v=blend(welcome(),coach(),u);
      v.pos.x+=(2.13+3.11*narrow)*crane;
      v.pos.y+=.94*crane;
      v.aim.x-=.86*crane;
      v.aim.z+=3.27*crane;
      v.fov+=5*crane;
      return v;
    }
    case 'coach':return coach();
    case 'board':{
      const start=coach(),at=boardWalk(t,start.pos,true);
      if(t<ascentStart){
        v=turn(start,cabinSide(),s(t,.08,ascentStart));
      }else{
        v=turn(cabinSide(),seat,s(t,8.52,10.78));
      }
      const look=v.aim.sub(v.pos);
      look.y-=.31*s(t,4.33,6.61)*(1-s(t,6.61,8.55));
      return {pos:at,aim:at.clone().add(look),fov:v.fov};
    }
    case 'seated':return seat;
    case 'flight':{
      const above=cart.air;
      if(outside){
        // Pass from a view of their faces to a view over their shoulders.
        // Orbit only in the optional flat-screen camera, keeping the horizon level.
        const arc=lerp(-.808,.615,s(t,6.37,23)),radius=15.13+8.29*narrow;
        const centre=-2.86-1.37*above;
        v=view(radius*cos(arc),3.32+2.16*above,centre+radius*sin(arc),0,1.754,centre,38+narrow*36);
      }else{
        v=seat;
        // A gentle lean opens up the inner arch for the spread wings.
        v.pos.z-=.168*cart.formation;
        const slope=(elevation(cart.d+5)-elevation(cart.d))/5;
        v.aim.y+=clamp(slope*2.56,-.54,1.15)+.34*s(cart.d,150,194)*(1-s(cart.d,203,220));
      }
      const offset=V(0,cart.y,cart.z);
      v.pos.add(offset);v.aim.add(offset);return v;
    }
    case 'arrived':v=seat;break;
    case 'step':{
      const outside=view(2.592,1.934,-.032,5,1.48,-1.34,63+portrait*6);
      v=t<2.04?turn(seat,outside,s(t,0,2.04)):turn(outside,dock(),s(t,2.04,3.64));
      break;
    }
    case 'dock':v=dock();break;
    case 'walk':{
      const u=travel(t-.49,7.8,1.7,2.26);
      v=blend(dock(),doors(),u);
      // Stay outside the right wing and let the team clear the foreground.
      v.pos.x=lerp(2.826,.38,s(u,.55,1))+.27*sin(PI*u);
      break;
    }
    case 'doors':v=doors();break;
    case 'enter':v=blend(doors(),hall(),travel(t-1.98,7.92,2.1,1.93));break;
    case 'castle':v=hall();break;
    case 'stroll':{
      const u=travel(t-.61,10.79,1.88,2.12);
      v=blend(hall(),garden(),u);
      const curve=lerp(-.24,3.29,s(u,.49,1))-v.pos.x;
      v.pos.x+=curve;v.aim.x+=.73*curve;break;
    }
    case 'garden':v=garden();break;
  }
  v.pos.add(dockOrigin);v.aim.add(dockOrigin);return v;
}
