import * as T from 'three';
import {Inlay} from './ornaments.js?v=opal5';
import {Bed,plots,softPetals} from './hollow-botany.js?v=forest45';
import {rose} from './wildrose-woods.js?v=forest45';
import {V,C,TAU,PI,sin,cos,abs,hypot,lerp,s,seed,arborPosts,ground} from './wildrose-plan.js?v=falls11';

const heartwood=C(0x4b2a22),branch=C(0x996239),fern=C(0x2c7348),bud=C(0x94bb47);
const shell=C(0xffabc8),rosewood=C(0xcb2656),cream=C(0xffeee3);
function opening([x,z],t){
  const a=t*PI,y=ground(x,z);
  return V(x+3.71*cos(a),y-.46+5.927*sin(a)**.762,z+.117*sin(7*a));
}
function garden(parent,{low,bark},state){
  const limbs=new Bed(),leaf=new Bed(),stones=new Inlay(low),rand=seed(26293);
  const blooms=plots(parent),locations=[[],[]];
  const group=new T.Group();group.name='The rose arbor';parent.add(group);
  function vine(path,count,w){
    leaf.tube(path,t=>w*(1-.46*t),fern,bud,5,count);
    for(let j=0;j<count;j++){
      const p=path(j/count),a=2.4*j;
      const d=rand(.19,.437);
      leaf.leaf(p,a,d,rand(-.124,.244),.126,fern,bud,.257,3);
      if(rand()>.34)continue;
      const k=rand()<.381?1:0;
      locations[k].push([p.x,p.y,p.z,rand(.129,.321),rand(-1.081,1.081),k?0xffeded:0xffe3fb,rand(-.573,.473)]);
    }
  }
  for(const q of arborPosts){
    const [x,z,j]=q;
    for(const side of [-1,1]){
      const cx=x+side*3.71,y=ground(cx,z);
      stones.turn('stone',0x97877a,cx,y,z,[[.624,-.51],[.561,.041],[.497,.183],[.512,.247],[.411,.419],[.299,.481]],9);
      stones.ring('gilt',0xb67d3f,cx,y+.311,z,.457,.043,[.5*PI,0,0],undefined,14);
    }
    const trunk=t=>opening(q,t);
    limbs.tube(trunk,t=>.169+.179*abs(cos(t*PI))**3,heartwood,branch,11,41);
    for(const sign of [-1,1]){
      const braid=t=>{
        const a=t*PI*8+j*.37+sign*1.571,r=.232+.091*cos(t*TAU);
        const p=trunk(t);
        return p.add(V(cos(t*PI)*r*cos(a),sin(t*PI)*r*cos(a),r*sin(a)));
      };
      limbs.tube(braid,.089,branch,heartwood,6,53);
      vine(t=>braid(t).add(V(.04*sin(7*t),0,.097)),low?33:56,.047);
    }
    const top=trunk(.5);
    stones.rod('wood',0x6f4224,top,top.clone().add(V(0,-.613,0)),.041);
    stones.bead('light',0xff9e58,top.x,top.y-.779,top.z,.139,.231,.139);
    stones.ring('gilt',0xe3a533,top.x,top.y-.731,top.z,.244,.026);
    if(j===0)continue;
    for(const u of [.126,.813,.39,.673]){
      const start=opening(arborPosts[j-1],u),end=trunk(u);
      const shape=t=>start.clone().lerp(end,t).add(V(.186*sin(t*TAU),-.171*sin(t*PI),0));
      limbs.tube(shape,.091,heartwood,branch,6,9);
      vine(shape,11,.029);
    }
  }
  const timber=new T.MeshStandardMaterial({map:bark||null,vertexColors:true,side:T.DoubleSide,roughness:.83});
  if(bark){
    timber.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        vec3 grain=texture2D(map,vMapUv*vec2(.94,6.84)).rgb;
        diffuseColor.rgb*=vec3(.63)+grain*3.17;`);
    };
  }
  limbs.build(group,'Braided boughs',timber);
  const petals=softPetals(state.clock);
  leaf.build(group,'Rose canes',petals);stones.finish(group,false);
  for(let i=0;i<2;i++){
    const blossom=new Bed();
    rose(blossom,V(),1,V(.153,.517,.841).normalize(),i,low?0:1);
    blooms.add(i?'Blush roses':'Briar roses',blossom.geometry(),petals,locations[i],low?21:31);
  }
  return function update(eye,camera){
    group.visible=(eye.x-38)**2+(eye.z+36)**2<(low?33:51)**2;
    if(group.visible)blooms.update(eye,camera);
  };
}

function petalRibbon(parent,low,state,spot){
  const b=new Bed(),glade=spot===0;
  b.sheet(4,4,(u,v)=>{
    const w=.093*(u*2-1)*sin(v*PI)**.613;
    return [V(w,.042*sin(v*PI)+abs(w)*.37,v*.19-.097),rosewood.clone().lerp(shell,v).lerp(cream,v**4)];
  });
  const count=glade?(low?51:93):(low?93:171);
  const fan=new T.InstancedMesh(b.geometry(),new T.MeshStandardMaterial({
    vertexColors:true,roughness:.62,side:T.DoubleSide,emissive:0x461631
  }),count);
  fan.name=glade?'Petals for Thistledown':'Whirl of roses';fan.frustumCulled=false;
  parent.add(fan);
  const m=new T.Matrix4(),euler=new T.Euler(),turn=new T.Quaternion(),size=V(),at=V();
  const trail=glade?null:new T.CatmullRomCurve3([
    V(37.26,6.69,-26.34),V(38.57,7.17,-31.16),V(37.73,7.43,-34.7),V(38.17,7.138,-40.24),V(38,6.939,-44.141)
  ]);
  return function update(t,eye){
    const active=state.pulses[spot].value;
    const near=glade?hypot(eye.x,eye.z+5):hypot(eye.x-38,eye.z+36);
    fan.visible=active>.014&&near<29;
    if(!fan.visible)return;
    for(let j=0;j<count;j++){
      const u=(j/count+t*(glade?.319:.197))%1;
      const a=j*2.399+u*TAU,r=.341+.526*sin(j*37.6);
      const k=(glade?.61:.93)*active*(.81+.271*sin(a*7))*s(u,0,.09)*(1-s(u,.841,1));
      if(glade){
        at.set(2.68-4.19*u+.431*sin(a),.233+1.69*sin(u*PI)+.49*r*sin(a),-6.629+2.671*u+r*cos(a));
      }else{
        trail.getPoint(u,at);
        at.x+=1.181*cos(a)+.217*sin(t*3+j);
        at.y+=.832*sin(a)+.23*r;
        at.z+=.097*r;
      }
      turn.setFromEuler(euler.set(a+t,t*2.7+j*1.15,1.431*abs(cos(a))));
      m.compose(at,turn,size.setScalar(Math.max(.0003,k)));
      fan.setMatrixAt(j,m);
    }
    fan.instanceMatrix.needsUpdate=true;
  };
}
export function arbor(parent,art,state){
  const plants=garden(parent,art,state);
  const breeze=petalRibbon(parent,art.low,state,5),dance=petalRibbon(parent,art.low,state,0);
  return (t,eye,camera)=>{plants(eye,camera);breeze(t,eye);dance(t,eye)};
}
