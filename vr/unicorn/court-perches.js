// A little orchard of three heights. The two front paws reach a real
// piece of fruit, then keep it at the chin as Pomelo chews.
import * as T from 'three';
import {V,C,PI,TAU,sin,cos,s,lerp,min,max,atan2,seed} from './court-plan.js?v=rooted57';
import {blade,flower as floret} from './wildreal-botany.js';
import {Bed} from './hollow-botany.js?v=honey43';
import {group,shadow} from '../cretaceous/field.js';
import {picked} from './little-friends.js?v=honey43';
import {panda} from './court-panda.js?v=rooted57';

const wood=C(0x733225),cedar=C(0xbc5b2f),caramel=C(0xf2a552),rice=C(0xffe0a4);
const gold=C(0xffc23e),orange=C(0xdc471c),blush=C(0xff8c94),pearl=C(0xfffbdb);
const dark=C(0x0e5640),jade=C(0x309855),leaf=C(0xb3d449),teal=C(0x116463);
const fruit=['Blue plum','Peach','Pear'],last=['Tail cuddle','Hop along','Pick again'];
const tones=[493.88,587.33,739.99];
const here=V(50.963,1.497,-26.637),facing=atan2(48-here.x,-22-here.z);
const pads=[V(-1.203,.671,-.107),V(0,.713,.077),V(1.203,.946,-.113)];
export const stools=pads.map(p=>p.clone().applyAxisAngle(V(0,1,0),facing).add(here));
const wave=(age,a,b,c,d)=>s(age,a,b)*(1-s(age,c,d));
const greeting='Pomelo has three treats to find. Which one should he try first?';
const size=1.241;
const placemat=V(.103,.153,.433);
const circle=(p,r,k=1)=>t=>p.clone().add(V(r*cos(TAU*t),0,r*sin(TAU*t)*k));

function blossom(b,p,r,tint){
  floret(b,p,r,V(0,.134,1),{level:1,seed:1.31,from:blush,to:tint});
}
function branch(parent,low,art){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.639});
  const map=art.riverArt?.marble;
  if(map){
    mat.map=map;
    mat.onBeforeCompile=q=>{
      q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>',`
        vec3 pores=texture2D(map,vMapUv).rgb;
        diffuseColor.rgb*=.373+vec3(.889,1.04,1.173)*pores;
      `);
    };
  }
  const b=new Bed(),rand=seed(3691);
  for(const [j,p] of pads.entries()){
    const foot=p.clone().setY(-.691);
    for(let i=0;i<5;i++){
      const a=TAU*i/5,q=V(.213*cos(a),0,.229*sin(a));
      const tint=j%2?jade:C(0x81a54b);
      // Uneven bamboo internodes, with a pale ridge and dark hollow
      // beneath each joint. Keep the platforms at their measured heights.
      const lift=.077*sin(i*11+j*3);
      const nodes=[-.694,-.213+lift,p.y-.477+lift,p.y-.137];
      const shape=[[0,1.011,.77],[.081,.993,.91],[.613,.971,1.061],[.853,.997,.971],
        [.883,1.013,.461],[.939,1.091,1.11],[.971,1.086,1.54]];
      b.sheet(low?8:13,21,(u,v)=>{
        const n=Math.round(21*v),d=min(2,Math.floor(n/7));
        const [t,f,light]=n===21?[1,1.021,.571]:shape[n%7];
        const y=lerp(nodes[d],nodes[d+1],t),a=TAU*u;
        const rad=f*(.151+.0041*cos(9*a+.331*y));
        const at=V(p.x+q.x+rad*cos(a),y,p.z+q.z+rad*sin(a));
        const hue=dark.clone().lerp(tint,.37+.63*s(y,-.123,p.y));
        hue.multiplyScalar(light*(.813+.161*cos(3*a+i)+.127*cos(9*a+.127*y)));
        return [at,hue,0,u*.774,y*.371];
      },true);
      for(const h of [-.327,-.093]){
        const rim=p.clone().add(q).add(V(0,h,0));
        b.tube(circle(rim,.157),.022,teal,leaf,4,13);
      }
    }
    b.tube(t=>p.clone().add(V(.374*cos(t*9*PI),-.271+.131*t,.374*sin(t*9*PI))),
      .023,wood,caramel,5,73);
    b.sheet(40,6,(u,v)=>{
      const [r,y,color]=[[.111,-.117,wood],[.581,-.141,wood],[.614,-.126,orange],
        [.607,-.067,caramel],[.603,-.018,wood],[.583,0,cedar],[.003,0,rice]][Math.round(6*v)];
      return [p.clone().add(V(r*cos(TAU*u),y,1.174*r*sin(TAU*u))),color];
    },true);
    b.tube(circle(p.clone().add(V(0,-.037,0)),.602,1.174),.014,caramel,rice,6,41);
    for(let i=1;i<9;i++){
      const n=i*.061;
      b.tube(t=>p.clone().add(V(n*cos(TAU*t),.0031,n*(1.157+.026*sin(19*t))*sin(TAU*t))),
        .0023,cedar,caramel,4,31);
    }
    for(let i=0;i<7;i++){
      const a=.19+2.77*i/6;
      const q=p.clone().add(V(.584*cos(a),-.161,.703*sin(a)));
      b.ellipse(q,V(.043,.043,.044),gold,7,5);
    }
    const plate=p.clone().add(V(placemat.x*size,.033,placemat.z*size-.109));
    b.ellipse(plate,V(.196,.039,.169),teal,18,6);
    b.tube(circle(plate,.186,.83),.019,gold,rice,6,21);
    const mat=p.clone().add(V(.037,-.361,.427));
    for(let j=0;j<19;j++){
      const a=j*2.399;
      blade(b,mat,a,rand(.157,.396),.279*rand(.147,.867),.039,0,.079,.431,leaf);
    }
    for(let d of [-1,1]){
      const q=p.clone().add(V(d*.361,-.147,.556));
      b.tube(t=>q.clone().add(V(.047*sin(9*t),-.237*t,.031*t)),.012,teal,gold,4,9);
      blossom(b,q.clone().add(V(0,-.163,.049)),.128,j%2?pearl:blush);
    }
  }
  const stand=b.build(parent,'Mulberry tables',mat);
  return stand;
}
function treat(parent,low,i,mat){
  const b=new Bed(),rose=i===1,pear=i===2;
  const tint=[C(0x3f2093),C(0xe93362),C(0xabbb18)][i];
  const light=[C(0xf277be),C(0xffd088),C(0xffe385)][i];
  b.sheet(low?21:32,low?17:24,(u,v)=>{
    const a=TAU*u,h=PI*(v-.5)*.999,y=sin(h);
    const w=pear?.097-.029*y-.013*sin(3.4*h):rose?.121:.112;
    const k=cos(h)*w*(1-(rose?.109:.019)*cos(a)**16+.023*sin(5*a+3.7*h));
    const p=V(k*sin(a),(pear?.143:.119)*y-(pear?.014:.022)*y**13,k*cos(a));
    const q=s(y+.173*sin(a*3+h*2)+.117*sin(a*2+h*3),-1,.99);
    return [p,tint.clone().lerp(light,q*.881),0,u,v];
  },true,true);
  b.tube(t=>V(-.037*t,.081+.094*t,.021*t),t=>.014-.007*t,wood,dark,6,6);
  blade(b,V(-.029,.152,0),-.136,.166,.019,.054,1,0,0,leaf);
  blade(b,V(-.039,.151,.009),2.614,.122,.041,.043,1,0,0,jade);
  return b.build(parent,fruit[i],mat);
}
export function redPanda(parent,art,perform){
  const {low}=art;
  const arbor=group(parent,...here.toArray());arbor.rotation.y=facing;arbor.name='Pomelo’s playground';
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.544,metalness:.051});
  if(art.riverArt){
    mat.map=art.riverArt.current;
    mat.onBeforeCompile=q=>{
      q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>',`
        vec3 patina=texture2D(map,vMapUv*vec2(3.,1.)).rgb;
        float grain=texture2D(map,vMapUv*vec2(6.,3.)).b;
        float speckles=smoothstep(.831,.947,grain);
        diffuseColor.rgb*=.613+.433*patina.g+.379*grain;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.717,.381),.427*speckles);
      `);
    };
  }
  branch(arbor,low,art);
  const plates=pads.map((p,i)=>{
    const dish=p.clone().add(V(placemat.x*size,placemat.y*size,placemat.z*size-.109));
    const piece=treat(arbor,low,i,mat);
    const flower=new Bed();
    blossom(flower,V(),.149,pearl);
    const bloom=flower.build(arbor,'Thank you '+i,mat);
    bloom.position.copy(dish);
    return {dish,piece,bloom,at:V(),lit:-101};
  });
  const cub=panda(arbor,low);
  cub.mesh.scale.setScalar(size);
  const shade=shadow(arbor,0,0,0,1.037,1.094,.618);
  const collected=[],cheek=V(),world=V();
  let text=greeting,at=1,before=1,when=-100,busy=-1,nap=-100,tickle=-100,recap=-100;
  function tick(t,eye){
    arbor.visible=eye.distanceToSquared(here)<(low?23:36)**2;
    if(!arbor.visible)return;
    const age=t-when,tour=t-recap,doze=t-nap,pet=t-tickle;
    const animated=tour>=0&&tour<4.2;
    const turn=animated?Math.floor(tour/1.401):0;
    const from=animated?collected[(turn+2)%3]:before,to=animated?collected[turn]:at;
    const arc=animated?tour-1.401*turn:age;
    const u=s(arc,.251,.993),jump=from!==to?sin(PI*u):0;
    const dip=wave(arc,0,.178,.211,.357)+.77*wave(arc,.921,1.012,1.067,1.226);
    const tilt=(to-from)*.5*wave(arc,0,.416,.603,1.124);
    const gather=wave(age,1.113,1.721,3.319,3.851);
    const lift=wave(age,1.738,2.381,3.262,3.761);
    const munch=wave(age,2.313,2.461,3.231,3.447);
    const sparkle=wave(age,2.73,3.112,3.334,3.913);
    const sleep=wave(doze,.214,1.569,6.822,8.147);
    const scritch=wave(pet,0,.371,1.319,2.114);
    const play=wave(tour,0,.814,3.851,4.346);
    const eat=munch*(.5+.5*sin(age*18.227));
    const {mesh}=cub;
    mesh.position.copy(pads[from]).lerp(pads[to],u);
    mesh.position.y+=jump*(.568+.173*Math.abs(to-from));
    mesh.position.z-=.109+.126*jump;
    mesh.rotation.set(.044*jump,.413*tilt*(.093+.907*jump),.181*tilt*jump,'YXZ');
    shade.position.copy(u<.5?pads[from]:pads[to]);
    shade.position.y+=.014;shade.material.opacity=.551*(1-jump);
    const hold=cub.move(t,{sleep,play,hop:jump,dip,grasp:gather,lift,chew:eat,pleased:sparkle,
      tickle:scritch,tilt,food:placemat});
    cub.head.getWorldPosition(cheek);
    for(const [i,p] of plates.entries()){
      const {piece,bloom,lit}=p;
      const seconds=lit<0?-1:t-lit;
      const done=seconds>3.29;
      bloom.visible=done;
      bloom.scale.setScalar(s(seconds,3.286,3.79));
      piece.visible=!done;
      if(piece.visible){
        if(i===at&&seconds>1.737){
          world.copy(hold);mesh.localToWorld(world);
          piece.position.copy(arbor.worldToLocal(world));
        }else piece.position.copy(p.dish);
        piece.scale.setScalar(1.157*(1-s(seconds,2.484,3.314)));
        // Roll the stem outwards before it reaches the nose.
        const turn=i===at?lift:0;
        piece.rotation.set(.021+turn*(1.117+.117*eat),.117*sin(t*2.276+i),.34*turn+.061*sin(t*1.415+i*4));
      }
      p.piece.getWorldPosition(p.at);
    }
  }
  function reply(hz,notes=[1,1.25,1.5]){
    return {text,hz,notes,at:cheek.clone()};
  }
  function choose(i,t){
    if(!Number.isInteger(i)||i<0||i>=3)return;
    if(t<busy){
      if(t-nap<8.13)return {text:'Listen to Pomelo breathe.'};
      if(t-recap<4.43)return {text:'One more hop!'};
      if(t-tickle<2.2)return {text:'Pomelo likes a scratch.'};
      return {text:'Watch Pomelo catch his treat!'};
    }
    if(collected.length===3){
      if(i===0){
        nap=t;busy=t+8.174;text='His fluffy tail makes a lovely blanket.';
      }else if(i===1){
        recap=t;busy=t+4.427;perform('pagoda',t);
        text='Pomelo remembers your order! Three little hops.';
      }else{
        collected.length=0;when=recap=nap=-100;before=at;
        for(const p of plates)p.lit=-101;
        text=greeting;
      }
      return reply(tones[i]);
    }
    if(collected.includes(i))return {text:'That plate is empty. Try a different one.'};
    before=at;at=i;when=t;busy=t+3.954;
    plates[i].lit=t;collected.push(i);
    text=collected.length===3?'All three treats! Pomelo wants to show you a trick.':
      fruit[i]+'! '+(collected.length===1?'Two more to try.':'Just one more to find.');
    return reply(tones[i]);
  }
  function touch({ray},t){
    if(!arbor.visible)return;
    const i=picked(ray,plates.map(q=>[q.at,.214]));
    if(i>=0&&collected.length<3)return choose(i,t);
    if(picked(ray,[[cheek,.49],[cub.mesh.localToWorld(V(0,.447,0)),.344]])>=0){
      if(t<busy)return choose(0,t);
      tickle=t;busy=t+2.183;
      return {...reply(659,[1,1.5,1.25]),text:'A little scratch between Pomelo’s ears.'};
    }
  }
  return {tick,touch,gamePlay:{title:'Meet Pomelo',choose,get prompt(){return text},get choices(){return collected.length===3?last:fruit}}};
}
