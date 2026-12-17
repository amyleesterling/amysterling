// Brook and Skipper. The elbow brings the flight feathers alongside
// the body. The long primaries lag slightly behind each change of stroke.
import * as T from 'three';
import {animal} from './fur-light.js?v=brook46';

const {lerp}=T.MathUtils;
const {sin,cos}=Math;
const joints=['Shoulder','Elbow','Wrist','Primary','Tip'];
const angle=new T.Euler(),frame=new T.Quaternion(),previous=new T.Quaternion();
// At rest, the small bird holds the first fan a little higher.
const brook=[
  [.786,-.377,-.373,.483],[1.714,-.37,-.56,.848],[1.871,-.472,-.49,1.09],
  [1.886,-.751,-.432,1.094],[1.913,-.891,-.362,1.174]
];
const skipper=[
  [.612,-.276,-.112,.469],[1.486,-.214,-.239,.804],[1.842,-.343,-.316,1.03],
  [1.846,-.632,-.311,1.09],[1.918,-.76,-.27,1.16]
];
function wings(b,chick){
  const rests=chick?skipper:brook;
  const chains=[['L',1],['R',-1]].map(([side,d])=>[joints.map(k=>b[k+side]),d]);
  return (t,spread,flap)=>{
    const folded=1-spread;
    for(const [bones,d] of chains){
      previous.identity();
      for(let j=0;j<bones.length;j++){
        const [turn,lift,twist,beat]=rests[j];
        const stroke=flap*beat;
        const bend=spread*(.019*d*cos(t*4.73)+.123*sin((chick?21.623:18.941)*t-j*.474)*Math.abs(flap));
        frame.setFromEuler(angle.set(
          folded*twist+spread*(-.16*stroke+.063*j)+bend,
          d*(folded*turn+spread*(.029*j+.152*stroke)),
          d*(folded*(lift+.021*sin(t*3.183))+(stroke+bend)*spread),'YZX'));
        // Local turns are differences between adjacent feather frames.
        bones[j].quaternion.copy(previous).invert().multiply(frame);
        previous.copy(frame);
      }
    }
  };
}
export function fisher(parent,name,chick,source){
  const {mesh,b}=animal(parent,source,name);
  const stroke=wings(b,chick),sign=chick?-1:1;
  function pose(t,{flap=0,spread=0,chirp=0,look=0,dip=0,kiss=0,lean=0,tuck=0}={}){
    const lively=1-kiss;
    b.Spine.rotation.set(tuck*.714+.046*chirp+sign*kiss*.106,.039*lively*sin(t),-sign*kiss*(chick?.523:.47),'YXZ');
    b.Breast.rotation.set(.044*lively*sin(t*2.106)-.051*chirp,sign*kiss*(chick?.147:.212),0);
    b.Throat.rotation.set(-.097*tuck+.06*chirp,look*.46-(chick?.252:.141)+kiss*(chick?-.072:.267),.5*lean,'YXZ');
    b.Head.rotation.set(dip*.793+.062-.52*tuck,look*.54-(chick?.216:.161),lean-.057*sign-.081*chirp,'YXZ');
    b.Crest.rotation.x=.112*lively*sin(t*5.14)-.234*chirp;
    b.Bill.rotation.x=.069*chirp;
    for(const side of ['L','R']){
      b['Thigh'+side].rotation.x=1.145*tuck;
      b['Ankle'+side].rotation.x=-.147*tuck;
      b['Claw'+side].rotation.x=-.529*tuck;
    }
    b.Tail.rotation.y=.19*lively*sin(t*2.051);
    b.Tail.rotation.x=.384+.113*sin(t*3.712)-.36*tuck;
    b.Fan.rotation.x=.072*cos(t*4.514)-.107*flap;
    b.Quill.rotation.y=.086*sin(t*3.947);
    stroke(t,spread,flap);
  }
  return {mesh,head:b.Head,tip:b.Tip,pose};
}
const goal=new T.Vector3(),tip=new T.Vector3(),offset=new T.Vector3();
const home=new T.Quaternion(),face=new T.Quaternion();
// A point between the two heads follows the branch. This avoids a
// camera-dependent alignment or changing the size of either bird.
export function nuzzle(birds,amount){
  if(amount<.0001)return;
  const [a,b]=birds;
  goal.lerpVectors(a.cheek,b.cheek,.679);
  for(const q of birds){
    const {head,cheek}=q;
    head.getWorldQuaternion(home);
    q.tip.getWorldPosition(tip).sub(cheek).normalize();
    offset.subVectors(goal,cheek).normalize();
    face.setFromUnitVectors(tip,offset).multiply(home);
    head.parent.getWorldQuaternion(home);
    face.premultiply(home.invert());
    head.quaternion.slerp(face,amount);
  }
}
