import * as T from 'three';
import {Inlay} from './ornaments.js?v=opal5';
import {V,PI,TAU,sin,cos,s,seed} from './court-plan.js?v=rooted57';
import {canopy,column,pinnacle,red,gold,wine,teal,ink,linen,cedar,lantern} from './court-roofs.js?v=rooted57';

const cobalt=0x164787,porcelain=0xfffcf2,rose=0xf66888,tea=0x9c511d,leaf=0x398962;
const tabletop=1.173,seats=[.347,PI*.5,PI-.347];
function pavilion(group,low){
  const b=new Inlay(low);
  canopy(b,{x:0,z:0,y:6.323,r:9.513,inner:.73,high:3.106,n:4,shade:teal,low});
  pinnacle(b,0,9.426,0);
  b.turn('wood',cedar,0,0,0,[[7.62,-.351],[7.62,.041],[.001,.041]],4,undefined,[0,PI*.25,0]);
  b.ring('gilt',gold,0,.041,0,3.243,.019,[PI*.5,0,0]);
  for(let j=0;j<4;j++){
    const a=PI*.5*j;
    const wall=(x,y,z=4.91)=>V(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a));
    const p=wall(4.91,0);
    column(b,p.x,p.z,.041,6.659,.317);
    b.rod('wood',wine,wall(-4.91,5.641),wall(4.91,5.641),.194,.194,7);
    b.rod('wood',red,wall(-4.91,4.773),wall(4.91,4.773),.141,.141,7);
    b.rod('gilt',gold,wall(-4.91,4.593),wall(4.91,4.593),.044,.044,7);
    for(let i=0;i<13;i++){
      const x=-4.91+i*.757;
      b.rod('wood',red,wall(x,5.641),wall(x,4.773),.061);
      b.rod('wood',red,wall(x,5.231),wall(x+.377,5.641),.046);
      b.rod('wood',red,wall(x+.377,5.641),wall(x+.757,5.231),.046);
    }
    for(const k of [-1,1]){
      const pin=wall(k*3.281,4.713);
      b.rod('gilt',gold,pin,wall(k*3.281,3.457),.043);
      lantern(b,pin.x,3.411,pin.z,.513,low);
      for(const h of [.311,1.141]){
        b.rod('wood',red,wall(k*4.91,h),wall(k*2.711,h),.093);
      }
      for(let i=0;i<6;i++){
        const x=k*(2.711+.34*i);
        b.rod('wood',wine,wall(x,.044),wall(x,1.169),.066);
      }
    }
  }
  b.finish(group,false).name='Peony pavilion';
}
function motif(b,x,y,z,r,kind){
  for(let i=0;i<5;i++){
    const a=i*TAU/5;
    b.bead('enamel',kind,x+r*.71*cos(a),y+r*.71*sin(a),z,r*.611,r*.391,.014,[0,0,a],6);
  }
  b.bead('gilt',gold,x,y,z,r*.316,r*.31,.021,null,7);
}
function service(group,low){
  const b=new Inlay(low);
  b.turn('wood',wine,0,0,0,[[.867,.041],[.876,.166],[.671,.261],[.439,.491],[.536,.871],[.791,.981],
    [1.491,1.017],[1.531,1.137],[1.463,tabletop],[.001,tabletop]],24);
  for(const [y,r] of [[.211,.771],[.891,.597],[1.091,1.534],[tabletop,1.363]]){
    b.ring('gilt',gold,0,y,0,r,.029,[PI/2,0,0]);
  }
  // Three porcelain tea bowls and saucers face the guest.
  for(const [i,a] of seats.entries()){
    const x=1.061*cos(a),z=1.061*sin(a);
    const y=tabletop;
    b.turn('enamel',porcelain,x,y,z,[[.011,.003],[.311,.011],[.351,.066],[.271,.043],[.081,.043],
      [.116,.081],[.221,.161],[.276,.333],[.253,.334],[.191,.181],[.056,.131]],low?14:21);
    b.ring('gilt',gold,x,y+.334,z,.264,.019,[PI/2,0,0],undefined,21);
    b.ring('enamel',cobalt,x,y+.249,z,.253,.013,[PI/2,0,0],undefined,21);
    motif(b,x,y+.213,z+.247,.061,[rose,cobalt,teal][i]);
  }
  const pastry=seed(1323);
  for(const k of [-1,1]){
    const x=k*.72,z=-.711;
    b.turn('enamel',porcelain,x,tabletop,z,[[.116,.007],[.421,.073],[.421,.089],[.002,.06]],17);
    for(let j=0;j<2;j++){
      const y=tabletop+.169+j*.184;
      b.ring('velvet',0xe99839,x,y,z,.197,.104,[PI*.5,0,0],undefined,17);
      b.ring('enamel',j===0?rose:linen,x,y+.064,z,.197,.086,[PI*.5,0,0],undefined,17);
      for(let i=0;i<12;i++){
        const a=2.399*i,d=pastry(.14,.251);
        b.bead('enamel',[teal,rose,porcelain,gold][i%4],x+d*cos(a),y+.151,z+d*sin(a),.014,.013,.03,[0,a,0],5);
      }
    }
  }
  b.finish(group,false).name='Tea and doughnuts';
}
function pot(frame,low){
  const b=new Inlay(low);
  b.turn('enamel',porcelain,0,0,0,[[.146,0],[.281,.019],[.331,.089],[.457,.196],[.497,.371],
    [.436,.531],[.27,.619],[.246,.661],[.171,.681],[.071,.63]],low?18:31);
  for(const [r,h] of [[.296,.041],[.44,.171],[.438,.531],[.287,.661]]){
    b.ring('enamel',cobalt,0,h,0,r,.021,[PI/2,0,0],undefined,24);
  }
  b.bead('enamel',porcelain,0,.661,0,.303,.097,.303);
  b.bead('gilt',gold,0,.771,0,.09);
  for(const sign of [-1,1]){
    motif(b,0,.373,sign*.497,.111,cobalt);
    for(const k of [-1,1]){
      b.bead('enamel',leaf,k*.183,.337,sign*.461,.097,.033,.031,[0,k*.284,-k*.34],8);
    }
  }
  const handle=t=>V(-.379-.361*sin(PI*t),.131+.467*t,0);
  b.strand('gilt',gold,.063,handle,19,7);
  const spout=t=>V(.337+.514*t,.194+.333*(1-cos(t*PI))*.5+.084*t,0);
  b.strand('enamel',porcelain,.119,spout,21,10);
  const end=spout(1);
  b.ring('gilt',gold,end.x,end.y,0,.123,.021,[0,PI/2,-.161],undefined,16);
  b.bead('enamel',ink,end.x,end.y,0,.017,.106,.111);
  const lid=b.finish(frame,false);lid.name='Blue willow teapot';
  return {lid,end};
}

export function teaHouse(parent,art,state){
  const group=new T.Group();group.name='Peony Tea House';parent.add(group);
  group.position.set(52,2.187,32);group.rotation.y=-.75*PI;
  pavilion(group,art.low);service(group,art.low);
  const turn=new T.Group();turn.position.y=tabletop+.019;group.add(turn);
  const {lid,end}=pot(turn,art.low);
  const teaMat=new T.MeshStandardMaterial({color:tea,roughness:.141,metalness:.13});
  const target=V(1.061,.317,0),spout=V(),up=V(0,1,0),delta=V();
  const stream=new T.Mesh(new T.CylinderGeometry(.037,.043,1,9),teaMat);
  stream.name='Pouring tea';turn.add(stream);
  const cups=seats.map((a,i)=>{
    const bowl=new T.Mesh(new T.CylinderGeometry(.237,.133,.157,19),teaMat);
    bowl.position.set(1.061*cos(a),tabletop+.171,1.061*sin(a));group.add(bowl);
    bowl.name='Tea bowl '+(i+1);
    const at=group.localToWorld(bowl.position.clone());
    return {at,bowl};
  });
  const steam=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({
    color:0xfff5e4,transparent:true,opacity:.16,depthWrite:false
  }),27);
  steam.name='Jasmine steam';steam.frustumCulled=false;group.add(steam);
  const stars=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffcd52}),29);
  stars.name='Floating gold leaves';stars.frustumCulled=false;turn.add(stars);
  const matrix=new T.Matrix4();
  let picked=-100,choice=0;
  function tick(t,eye){
    group.visible=eye.distanceToSquared(group.position)<(art.low?36:57)**2;
    if(!group.visible)return;
    const manual=t-picked<5.61;
    const age=manual?t-picked:state.ages[5];
    const i=manual?choice:Math.floor(age/5.413)%3;
    const time=age%5.413;
    const power=manual?1:state.pulses[5].value;
    const lift=power*s(time,0,.73)*(1-s(time,4.356,5.401));
    const pour=lift*s(time,1.19,2.136)*(1-s(time,3.614,4.36));
    turn.rotation.y=-seats[i]*lift;
    lid.position.set(.031*pour,.971*lift+.019*sin(2*t)*lift,0);
    lid.rotation.z=-.827*pour;
    stream.visible=pour>.713;
    if(stream.visible){
      spout.copy(end).applyQuaternion(lid.quaternion).add(lid.position);
      delta.copy(spout).sub(target);
      stream.position.copy(spout).lerp(target,.5);
      stream.scale.y=delta.length();
      stream.quaternion.setFromUnitVectors(up,delta.normalize());
    }
    for(const [j,{bowl}] of cups.entries()){
      const filled=manual&&i!==j?0:age>16.24?0:j<i?1:j>i?0:s(time,1.8,3.417);
      bowl.position.y=tabletop+.173+.069*filled;
      bowl.scale.setScalar(.673+.321*filled);
    }
    stars.visible=lift>.01;
    if(stars.visible){
      for(let j=0;j<29;j++){
        const a=j*2.399+t*2.21,u=(t*.761+.31*j)%1,d=.354+.114*cos(a);
        const width=.034*lift*(.391+.41*sin(PI*u));
        matrix.makeScale(width,width*2.21,width).setPosition(d*cos(a),u*lid.position.y,d*sin(a));
        stars.setMatrixAt(j,matrix);
      }
      stars.instanceMatrix.needsUpdate=true;
    }
    steam.visible=power>.021;
    if(steam.visible){
      const p=cups[i].bowl.position;
      for(let j=0;j<27;j++){
        const u=(t*.671+j*.319)%1;
        const r=(.019+.061*sin(PI*u))*power;
        matrix.makeScale(r,r*1.461,r).setPosition(p.x+.117*sin(2.411*j+u),p.y+.141+.911*u,p.z+.061*cos(j+u));
        steam.setMatrixAt(j,matrix);
      }
      steam.instanceMatrix.needsUpdate=true;
    }
  }
  function touch(ray,t){
    if(!group.visible||ray.ray.origin.distanceTo(group.position)>19)return;
    let nearest=.557**2,selected=-1;
    for(const [i,q] of cups.entries()){
      const d=ray.ray.distanceSqToPoint(q.at);
      if(d<nearest){nearest=d;selected=i}
    }
    if(selected<0)return;
    choice=selected;picked=t;
    return {at:cups[choice].at.clone(),hz:392,notes:[1,1.25,1.5],text:'A cup of jasmine tea for you.'};
  }
  return {tick,touch};
}
