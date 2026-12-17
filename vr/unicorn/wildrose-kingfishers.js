import {perches} from './wildreal-perch.js?v=falls48';
// A little flight lesson by the bridge. The kingfishers live outside
// the railing, leaving both the crossing and the trout run open.
import * as T from 'three';
import {V,group,TAU} from '../cretaceous/field.js';
import {picked} from './little-friends.js?v=forest45';
import {detailRange} from './fur-light.js?v=brook46';
import {fisher,nuzzle} from './wildrose-feathers.js?v=brook46';

const {sin,cos,PI,max}=Math;
const {smoothstep:s,lerp}=T.MathUtils;
const home=V(1.027,0,.044),mum=V(-1.074,0,.046),nest=V(-.338,-.047,-.163);
const lessons=['Stretch','Flap twice','Hop'];
const praise=['Out go two tiny wings!','One, two! Both feet are almost off the branch.','A little hop above the rail!'];
const end=['River swoop','Snuggle','Practice again'];
const ready='Can Skipper stretch, flap and hop? Pick a move.';
const wave=(age,a,b,c,d)=>s(age,a,b)*(1-s(age,c,d));

function route(start,side){
  const p=(x,y,z)=>V(start.x+x*side,start.y+y,start.z+z);
  return new T.CatmullRomCurve3([
    start,p(.345,.656,-.537),p(.977,1.083,-1.879),p(1.443,.844,-3.332),
    p(1.891,-.922,-5.461),p(1.713,-1.084,-6.931),p(.77,-.311,-7.884),
    p(-.711,.717,-7.767),p(-1.179,1.294,-6.211),p(-.967,1.577,-4.32),
    p(-.411,1.167,-2.433),p(-.091,.521,-.73),start
  ]);
}
export function flightSchool(parent,art,state,perform){
  const {low,fauna}=art;
  const root=group(parent,-11.461,4.607,10.654);
  root.rotation.y=PI;root.name='Kingfisher roost';
  perches(root,art,state);
  const birds=['Brook','Skipper'].map((name,i)=>{
    const chick=i===1,scale=chick?.889:1.081;
    const q=fisher(root,name,chick,fauna[chick?'skipper':'brook']);
    q.mesh.scale.setScalar(scale);
    const pos=(chick?home:mum).clone();
    const path=route(chick?nest:mum,i===0?-1:1);
    const v=V(),bearing=new T.Quaternion(),orient=new T.Euler();
    const point=V(),cheek=V();
    return {...q,scale,pos,path,v,bearing,orient,point,cheek};
  });
  const lesson=[false,false,false];
  let solved=0,move=-1,action=-100,from=-100,to=-100,curl=-100,dive=-100,readyAt=-1;
  let text=ready;
  function tick(t,eye){
    root.visible=root.position.distanceToSquared(eye)<(low?21:33)**2;
    if(!root.visible)return;
    const landing=from>to;
    const fly=t-max(from,to);
    const progress=s(fly,.32,2.174);
    const perched=landing?progress:1-progress;
    const arc=sin(PI*progress);
    for(const [i,q] of birds.entries()){
      const {mesh,head,pos,v,scale,path,bearing,orient,cheek,point}=q;
      const age=t-action-(i===1?.523:0),a=t*(1+.037*i)+2.639*i;
      const strength=wave(age,.063,.684,1.649,2.213);
      const stretch=move===0?strength:0,flaps=move===1?strength:0;
      const hop=move===2?sin(PI*s(age,.512,1.411)):0;
      const praise=wave(fly,2.148,2.516,2.97,3.417);
      const air=t-dive-.514*i;
      const travel=s(air,.32,6.647);
      const soar=wave(air,.183,.911,6.082,6.829);
      const swim=wave(air,.314,.693,5.982,6.696);
      const jump=i?arc:0;
      const takeoff=i?wave(fly,.147,.679,1.621,2.201):0;
      const flap=cos(TAU*2*s(age,.436,1.883));
      const pulse=sin(t*(i?21.623:18.941));
      const chirp=max(wave(age,1.617,1.741,1.824,2.01),praise,s(cos(a*1.17+.61),.906,.999)*.513);
      const awake=1-soar;
      const core=wave(t-curl,.317,1.437,2.51,3.448);
      const snuggle=i?-1:1;
      pos.copy(i?home:mum);
      if(i)pos.lerp(nest,perched);
      const lift=.303*scale;
      pos.y+=lift+hop*(i?.321:.219)+.563*jump;
      if(travel>0&&travel<1){
        path.getPointAt(travel,pos);
        pos.y+=lift;
        path.getTangentAt(travel,v);
      }
      const spread=max(stretch,flaps,hop*.83,takeoff,wave(air,.547,1.169,5.728,6.361));
      const stroke=.674*stretch+.827*flap*flaps+.853*hop*sin(22*a)+pulse*(.711*takeoff+.813*soar);
      mesh.position.copy(pos);
      const angle=i?-.203-.515*perched:.194;
      mesh.rotation.set(-.063*strength+.039*arc,angle+(landing?-.934:.941)*jump,0,'YXZ');
      if(swim>0){
        const pitch=-Math.asin(v.y),yaw=Math.atan2(v.x,v.z);
        bearing.setFromEuler(orient.set(pitch,yaw,.419*sin(travel*TAU*1.72)*snuggle,'YXZ'));
        mesh.quaternion.slerp(bearing,swim);
      }
      q.pose(a,{flap:stroke,spread,chirp:chirp*(1-core),
        look:lerp(awake*(.237*sin(1.91*a)+.083*snuggle+.237*snuggle*praise),i?-.206:.344,core),
        dip:lerp(awake*(-.127+.096*cos(2.897*a)-.143*chirp)-.091*swim,i?-.213:.157,core),
        kiss:core,lean:awake*(1-core)*.073*sin(a*1.71),tuck:max(soar,takeoff,hop)});
      head.getWorldPosition(cheek);
      mesh.getWorldPosition(point);
      detailRange(mesh.geometry,point.distanceToSquared(eye)>9.5**2);
    }
    nuzzle(birds,wave(t-curl,.317,1.437,2.51,3.448));
  }
  const reply=(hz,notes=[1,1.259,1.498])=>({at:birds[1].point.clone(),text,hz,notes});
  function choose(i,t){
    if(!Number.isInteger(i)||i<0||i>2)return;
    if(t<readyAt)return {text:'Watch those little blue wings!'};
    if(from>to){
      if(i===0){
        perform('rapids',t);dive=t;readyAt=t+7.524;
        text='Two kingfishers just above the river. Look for the jumping trout!';
      }else if(i===1){
        curl=t;readyAt=t+3.788;text='A little cuddle after that big adventure.';
      }else{
        lesson.fill(false);to=t;solved=0;move=-1;readyAt=t+3.417;text=ready;
      }
      return reply([587,494,523][i],[1,1.5,2,1.5,1]);
    }
    if(solved===3){
      from=t;readyAt=t+3.417;move=-1;
      text='A first flight! Now Skipper and Mum can swoop together.';
      return reply(494,[1,1.259,1.498,2,1.498]);
    }
    const fresh=!lesson[i];
    if(fresh){lesson[i]=true;solved++}
    move=i;action=t;readyAt=t+2.789;
    const rest=lessons.filter((_,k)=>!lesson[k]).map(word=>word.toLowerCase());
    text=solved===3?'Three moves! Help Skipper make the short flight to Mum.':
      (fresh?praise[i]:'A little more practice.')+' Now '+rest.join(' or ')+'.';
    return reply([659,784,880][i]);
  }
  function touch({ray},t){
    if(!root.visible)return;
    const selected=picked(ray,birds.flatMap(q=>[[q.cheek,.219*q.scale],[q.point,.234*q.scale]]));
    if(selected===-1)return;
    if(from>to)return choose(selected<2?1:0,t);
    if(solved===3)return choose(0,t);
    return choose(lesson.indexOf(false),t);
  }
  return {tick,touch,gamePlay:{title:'First flight',choose,get prompt(){return text},
    get choices(){return from>to?end:solved===3?['Fly to Mum']:lessons}}};
}
