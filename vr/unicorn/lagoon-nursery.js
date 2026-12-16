// A nursery in the lee of Coral Pass. Sea horses are vertical swimmers.
// They grip thin branches with their tails and flutter their dorsal fins.
import * as T from 'three';
import {V,C,group,shadow,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {charm,picked} from './little-friends.js?v=forest45';
import {horse,curl} from './lagoon-seahorse.js?v=forest45';

const {cos,sin,PI,min,max,atan2}=Math,{lerp,smoothstep:s}=T.MathUtils;
const sand=C(0xffd2b5),stem=C(0x13546b),mint=C(0x33e097),gold=C(0xffba33),pink=C(0xfb4e7c);
const pose=[[-1.634,1.582,.22],[-1.212,.531,.832],[-.527,1.046,-.14]].map(a=>V(...a));
const labels=[['Peach','Mint','Lilac'],['Nose kiss','Tiny shrimp','Lullaby'],['Parade','Cuddles','Play again']];
const pickName='Tap a baby seahorse. Can you look after all three?';
export const nurseryAt=V(-29.41,.091,-31.38);
const yaw=atan2(-33-nurseryAt.x,-37-nurseryAt.z);
const size=.447;
function nest(nursery,mat,low){
  const b=new Bed();
  // Warm red sea fans, perches and anemones.
  for(const [i,p] of pose.entries()){
    const base=V(p.x-.17,-.039,p.z-.281);
    const fork=p.clone().add(V(-.218,0,.304));
    const path=t=>base.clone().lerp(fork,t).add(V(.111*sin(2*t*PI),0,-.14*sin(t*PI)));
    b.tube(path,t=>.092-.047*t,stem,mint,9,19);
    b.tube(t=>fork.clone().lerp(p,1.693*t),t=>.051-.032*t,mint,sand,7,9);
    for(let j=0;j<5;j++){
      const at=path((j+.87)/6);
      const angle=j*2.71+i*1.31;
      const tip=at.clone().add(V(.224*cos(angle),.277,.217*sin(angle)));
      b.tube(t=>at.clone().lerp(tip,t),q=>.036-.021*q,mint,sand,5,4);
      b.ellipse(tip,V(.048,.047,.048),pink,7,4);
      b.leaf(at,angle,.33,.16,.109,stem,mint);
    }
  }
  for(let j=0;j<27;j++){
    const a=TAU*j/27;
    const r=.816+.167*cos(j*4.78);
    const p=V(1.878*r*cos(a)-.312,-.061,.831*r*sin(a));
    const k=.234+.153*sin(a*2.391)**2;
    b.ellipse(p,V(k*1.58,k,k),(_,t)=>stem.clone().lerp(C(0x2ca9aa),t),9,5);
    for(let f=0;f<(low?3:6);f++){
      const h=.233+.278*sin(31*f+j)**2;
      b.leaf(p,f*2.411+j,.261,h+(.571-.46*sin(a))*max(0,-sin(a)),.076,stem,mint);
    }
    if(j%3!==1)continue;
    const q=p.clone().add(V(0,k*.66,.049));
    b.ellipse(q,V(.158,.121,.159),gold,9,6);
    for(let f=0;f<10;f++){
      const angle=TAU*f/10,r=.181+.014*cos(f*2.49);
      b.leaf(q,angle,r,.107+.059*cos(f*3.13),.066,pink,sand,0,4);
    }
  }
  b.build(nursery,'Rocking kelp perches',mat);
  shadow(nursery,-.314,.012,0,5.221,2.908,.533);
}
function shrimp(parent,mat){
  const b=new Bed();
  const path=t=>V(.204*sin(PI*(t-.2)),.153*cos(t*PI),.067*sin(PI*t));
  b.tube(path,t=>.074-.067*t,C(0xed4751),sand,10,12);
  b.ellipse(path(0),V(.11,.093,.098),pink,12,8);
  for(const d of [-1,1]){
    const eye=V(-.191,.183,d*.077);
    b.ellipse(eye,V(.026,.026,.024),C(0x111127),8,5);
    b.ellipse(eye.clone().add(V(-.01,.012,d*.015)),V(.009,.01,.009),C(0xffffff),6,4);
    b.tube(t=>V(-.174-.257*t,.171+.136*sin(t*PI),d*.073),.007,gold,sand,5,10);
    for(let j=0;j<4;j++){
      b.tube(t=>path(.137+j*.11).add(V(-.043*t,-.161*t,.081*t*d)),.009,pink,sand,4,4);
    }
    b.leaf(path(1),d*.49,.141,.063,.066,gold,sand);
  }
  return b.build(parent,'Pink shrimp',mat);
}
export function nursery(parent,{low}){
  const stage=group(parent,...nurseryAt.toArray());stage.rotation.y=yaw;stage.name='Seahorse nursery';
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.431,metalness:.031});
  nest(stage,mat,low);
  const dad=horse(stage,mat,0,low);dad.mesh.scale.setScalar(.934);
  const family=pose.map((p,i)=>{
    const q=horse(stage,mat,i+1,low);
    q.mesh.scale.setScalar(size);
    q.mesh.rotation.y=.977+.055*i;
    q.home=p.clone().sub(curl.clone().applyQuaternion(q.mesh.quaternion).multiplyScalar(size));
    q.called=q.cared=-100;q.mode=-1;
    const b=new Bed();charm(b,0,.171,[pink,mint,C(0xd75dfb)][i]);
    q.heart=b.build(stage,q.name+' heart',mat);
    q.food=shrimp(stage,mat);
    return q;
  });
  const wake=new T.InstancedMesh(new T.SphereGeometry(1,9,7),new T.MeshStandardMaterial({
    color:0xbcfaff,roughness:.193,transparent:true,opacity:.451,depthWrite:false
  }),36);
  wake.name='Tiny bubbles';wake.frustumCulled=false;stage.add(wake);
  const bubble=new T.Matrix4(),target=V(),kiss=V(),sum=V();
  let selected=-1,hint=pickName,show=-100,type=0,huddle=-100,playAgain=-100,next=-100;
  const full=()=>family.every(q=>q.mode>=0);
  function tick(t,eye){
    stage.visible=eye.distanceToSquared(nurseryAt)<(low?20:29)**2;
    if(!stage.visible)return;
    const parade=t-show;
    const end=min(1-s(parade,7.11,9.27),show>playAgain?1:1-s(t-playAgain,0,1.213));
    const together=s(parade,0,2.164)*end;
    const roam=type===0?together:0;
    const snuggle=together-roam;
    const kissing=family.reduce((a,q)=>q.mode!==0?a:max(a,s(t-q.cared,.61,1.614)*(1-s(t-q.cared,3,4.18))),0);
    const happy=s(t-huddle,0,.686)*(1-s(t-huddle,1.21,2.216));
    dad.mesh.position.set(1.014+.062*cos(1.244*t)-roam*.332,1.791+.089*sin(1.775*t)-.16*kissing,.29+.203*roam);
    dad.mesh.rotation.set(.119*kissing,-1.026+.087*sin(.961*t)+roam*.467*cos(parade*1.513),.093*sin(1.611*t),'YXZ');
    dad.tick(t,.12+.613*roam,.781*snuggle,0,0,-.19*happy,.067+.12*happy+.16*kissing+.13*snuggle);
    let n=0;
    for(const [i,q] of family.entries()){
      const age=t-q.cared,depart=t-q.called;
      const move=q.called<0?0:s(depart,0,1.847)*(q.mode===-1?1:1-s(age,4.46,6.268));
      const act=q.mode===-1?0:move*s(age,.057,1.686)*(1-s(age,3.323,4.654));
      const action=i*2.63,phase=t*1.75+action;
      const a=parade*1.133+i*TAU/3;
      const eat=q.mode===1?s(age,2.191,2.624)*(1-s(age,2.924,3.231)):0;
      const sleep=q.mode===2?act:0;
      const peck=q.mode===0?act:0;
      const open=max(move,together);
      const {mesh}=q;
      const approach=V(-.181+.114*cos(phase),1.651+.089*sin(phase),1.85+.139*cos(phase*.775));
      const angle=lerp(.977+.055*i,.874+.172*cos(phase)+.231*peck+.331*sleep,move);
      mesh.rotation.set(.131*sin(phase)*open-.343*peck,
        lerp(angle,1.112*cos(a+.421),roam),.212*sin(phase)*open+.377*sleep,'YXZ');
      mesh.position.copy(q.home);
      mesh.position.y+=.024*sin(phase);
      mesh.position.lerp(approach,move);
      mesh.position.lerp(target.set(.484,1.594,1.021),sleep);
      mesh.position.lerp(target.set(-.371+1.22*sin(a),1.924+.416*cos(2*a+.63),1.754+.919*cos(a)),roam);
      mesh.position.lerp(target.set(-.307+.579*i,1.457+.216*cos(PI*i),1.004+.134*i),snuggle);
      q.tick(t,open,sleep+snuggle,peck,eat,-.134*move,.075-.144*eat);
      if(peck>0){
        // Bring the lips into contact using this frame's full joint transforms.
        kiss.copy(dad.mouth);stage.worldToLocal(kiss);
        stage.worldToLocal(target.copy(q.mouth));
        mesh.position.addScaledVector(kiss.sub(target),peck);
        q.tick(t,open,sleep,peck,eat,-.134*move,.075);
      }
      q.food.visible=q.mode===1&&age>=.111&&age<2.981;
      if(q.food.visible){
        sum.copy(q.mouth);stage.worldToLocal(sum);
        q.food.position.copy(sum).add(V(.471,.263,.413).multiplyScalar(1-s(age,.351,2.437)));
        q.food.rotation.set(.361*cos(age*6.44),-.371,.267*sin(age*9.32));
        q.food.scale.setScalar(s(age,.111,.482)*(1-s(age,2.327,2.954)));
      }
      q.heart.visible=q.mode>=0&&age>0;
      q.heart.position.copy(pose[i]).add(V(.034,.13+.05*sin(3.196*t+i),.286));
      q.heart.rotation.y=.579*sin(2.141*t+i);
      q.heart.scale.setScalar(.767+.423*sin(age*PI)*max(0,1-age*.326));
      for(let j=0;j<(open>.06?10:3);j++){
        const u=((t*.377+.754*j+.413*i)%1);
        const scale=(.018+.047*(j%4)/3)*sin(PI*u);
        bubble.makeScale(scale,scale,scale);
        bubble.setPosition(mesh.position.x-.183-.163*j/10+.131*cos(4.612*u+i),
          mesh.position.y+.281+1.897*u,mesh.position.z+.224*sin(2.77*j+t));
        wake.setMatrixAt(n++,bubble);
      }
    }
    wake.count=n;wake.instanceMatrix.needsUpdate=true;
  }
  const tone=(q,hz,text=hint)=>({at:q.face.clone(),text,hz,notes:[1,1.26,1.5,1.89]});
  function choose(i,t){
    if(!Number.isInteger(i)||i<0||i>2)return;
    if(full()){
      if(i===2){
        if(t<next)return {text:'One last cuddle! Give the babies a moment.'};
        for(const q of family){q.mode=-1;q.called=q.cared=-100}
        playAgain=t;hint=pickName;
      }else{
        if(t-show<9.27)return {text:'Watch their tiny fins! The little ones are still dancing.'};
        show=max(t,next);type=i;
        hint=i?'Time for a cuddle with Dad.':'Three little seahorses in a circle. Can you spot Lilac?';
      }
      return tone(dad,i===1?392:523);
    }
    if(selected<0){
      if(t<next-1.886)return {text:'Watch the tiny fins! The little one will be back in a moment.'};
      selected=i;
      const q=family[i];
      q.called=max(t,next);q.cared=-100;q.mode=-1;
      hint='What would '+q.name+' like?';
      return tone(q,523+i*96);
    }
    const q=family[selected];
    q.mode=i;q.cared=max(t,q.called+1.132);next=q.cared+4.773;selected=-1;
    const count=family.filter(q=>q.mode>=0).length;
    hint=full()?'Three happy babies! Lead a parade or cuddle up with Dad.':
      q.name+[' kisses Dad',' found a little shrimp',' is getting sleepy'][i]+'. '+count+' of 3. Who’s next?';
    return tone(q,[659,730,392][i]);
  }
  function touch({ray},t){
    if(!stage.visible)return;
    const all=[...family,dad];
    const j=picked(ray,all.flatMap((q,i)=>{
      const r=i===3?.462:.287;
      return [[q.face,r],[q.mouth,r*.621],[q.mesh.getWorldPosition(V()),r]];
    }));
    if(j<0)return;
    const i=Math.floor(j/3);
    if(full())return choose(i===3?1:0,t);
    if(selected!==-1)return choose(i===3?0:i,t);
    if(i===3){
      huddle=t;
      return tone(dad,392,'Sol has three babies. Tap the peach, mint or lilac one!');
    }
    return choose(i,t);
  }
  return {tick,touch,gamePlay:{title:'Seahorse nursery',get choices(){return labels[full()?2:selected===-1?0:1]},
    get prompt(){return hint},choose}};
}
