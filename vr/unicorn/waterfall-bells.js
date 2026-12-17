// The bell and its clapper have separate pivots. Only the impacts ring
// the bell. At the end of the decay a smaller bell answers from the bridge.
import * as T from 'three';
import {V,half,tau,arch,shaft,lamp,rail,rosette,pearl,gold,champagne,alabaster,
  rose,brass,sea,ink,teal,haze,swirl} from './waterfall-stone.js?v=falls48';
import {summit as y,towerFeet} from './waterfall-plan.js?v=falls48';
import {spire} from './waterfall-exterior.js?v=falls48';
import {playLines} from './play-lines.js?v=ripple52';
import {halo} from '../cretaceous/field.js';

const {sin,cos,PI,abs,exp}=Math;
const verdigris=0x267771,bronze=0x995634,red=0xcb384d,z=-54.16;
const pivot=4.145;

function belfry(b){
  const K=b.low?28:48;
  b.block('stone',alabaster,0,y-.577,-53.5,12.744,1.151,7.005);
  b.turn('stone',pearl,0,y,-53,[[4.716,-28],[4.731,-6.827],[5.246,-4.812],[5.499,-2.35],
    [6.335,-1.347],[6.72,-1.161],[6.723,-.974],[6.491,-.824],[6.51,-.076],[6.47,0],[0,0]],K);
  b.turn('gilt',gold,0,y,-53,[[6.27,-1.34],[6.78,-1.19],[6.77,-1.084],[6.55,-1.08]],K);
  b.turn('enamel',ink,0,y,-53,[[6.141,.004],[5.929,.005]],K);
  for(const r of [6.173,5.89,4.707])b.ring('gilt',gold,0,y+.013,-53,r,.025,[half,0,0],V(1,1,.5),K);
  rosette(b,V(0,y+.016,z),2.412,true,12,sea);
  for(const s of [-1,1]){
    for(const a of [[-50,-47.46],[-56.85,-58.5]]){
      const [z1,z2]=a;
      for(const [x0,q,x1,r] of [[6.39,z1,5.48,z1],[5.48,z1,2.5,z2],[2.5,z2,0,z2+(z1< -51?-.68:.63)]])
        rail(b,V(x0*s,y,q),V(x1*s,y,r),.931,1.612);
    }
  }
  const cap=y+7.347;
  for(const [x,q] of towerFeet){
    shaft(b,x,y,q,7.34,.384,true);
    const X=x*.91,Z=-53+(q+53)*.91;
    lamp(b,X,y+1.347,Z,1.014);
    b.block('gilt',gold,X,y+1.384,Z,.416,.122,.421);
    b.block('stone',alabaster,x,y+7.686,q,1.437,.718,1.383);
    for(const i of [-1,1]){
      b.strand('gilt',gold,.064,[V(x,y+5.874,q),V(x+i*.5,y+6.566,q),V(x+i*1.162,cap,q)],12,5);
    }
  }
  for(const side of [-1,1]){
    arch(b,0,y+5.963,side<0?-58.15:-47.788,2.51,1.247,2.021,.484);
    arch(b,side*5.34,y+5.181,-53.2,3.274,1.941,2.85,.498,half);
  }
  const c=y+8.14;
  b.turn('stone',pearl,0,c,-53,[[.001,-.39],[5.19,-.39],[5.63,-.698],[6.269,-.773],
    [6.419,-.685],[6.76,-.244],[6.778,.103],[6.888,.239]],24);
  b.turn('gilt',gold,0,c,-53,[[6.376,-.783],[6.555,-.604],[6.508,-.53]],24);
  b.turn('slate',ink,0,c,-53,[[.114,-.884],[5.646,-.88]],32);
  for(let k=0;k<12;k++){
    const a=k*tau/12;
    b.rod('gilt',gold,V(0,c-.94,-53),V(5.707*sin(a),c-.94,-53+5.707*cos(a)),.041,.11,5);
  }
  // A small open cupola above the deep blue canopy.
  spire(b,0,c,-53,6.862,6.13,true,16);
  shaft(b,0,c+5.54,-53,2.49,.714);
  spire(b,0,c+8.016,-53,1.14,3.57,false,8);
  b.block('wood',0x714032,0,y+pivot+.5,z,10.772,.342,.462);
  for(const x of [-3.86,-2.72,2.72,3.86]){
    b.rod('gilt',brass,V(x,y+pivot+.423,z),V(x,c-.604,z),.045,.049,8);
    b.block('gilt',gold,x,y+pivot+.51,z,.167,.396,.501);
  }
  for(const s of [-1,1]){
    b.rod('gilt',bronze,V(0,y+pivot,z+s*.316),V(0,y+pivot+.498,z+s*.316),.151,.141,10);
    b.rod('gilt',gold,V(0,y+pivot,z),V(0,y+pivot,z+s*.48),.136,.141,12);
    b.gem(teal,0,y+pivot,z+s*.493,.084,.084,.071);
  }
}

function body(b){
  const N=b.low?28:52;
  b.block('wood',0x894939,0,-.182,0,1.826,.417,.404);
  b.turn('gilt',bronze,0,0,0,[[0,-.732],[.38,-.754],[.48,-.913],[.52,-1.64],[.61,-2.042],
    [.89,-2.391],[1.075,-2.531],[1.154,-2.521],[1.14,-2.431],[.859,-2.12],
    [.778,-1.943],[.701,-1.632],[.622,-.882],[.66,-.846],[.65,-.754],[.497,-.641],[.368,-.574],[.14,-.564],[0,-.564]],N);
  for(const y of [-.816,-.941,-1.156,-1.939,-2.308,-2.452]){
    const R=y> -1.18?.634:y> -2?.77:y> -2.32?1.034:1.134;
    b.turn('gilt',gold,0,y,0,[[R-.041,-.089],[R+.041,-.035],[R+.052,.017],[R+.011,.044],[R-.046,.061]],N);
  }
  for(let i=0;i<3;i++)b.ring('gilt',brass,.316*(i-1),-.502,0,.231,.057,undefined,V(.88,1,1),16);
  b.turn('enamel',verdigris,0,0,0,[[.741,-1.83],[.695,-1.537],[.669,-1.174]],N);
  for(let j=0;j<12;j++){
    const a=j*tau/12;
    const v=(r,t,Y)=>V(r*sin(t),Y,r*cos(t));
    for(const s of [-1,1])b.strand('gilt',champagne,.014,
      u=>v(.775-u*.097,a+s*.231*sin(u*PI),-1.879+.69*u),b.low?8:16,5);
    const p=v(.737,a,-1.529);
    b.gem(j%2?rose:0xffcb50,p.x,p.y,p.z,.084,.142,.084,[0,a,0]);
    const g=v(.915,a,-2.154);
    b.bead('gilt',gold,g.x,g.y,g.z,.041,.058,.052,undefined,6);
    if(!b.low){
      for(const q of [-.21,.21]){
        const f=v(.752,a+q,-1.679);
        b.bead('gilt',brass,f.x,f.y,f.z,.074,.024,.014,[0,a+q,.8*Math.sign(q)],6);
      }
    }
  }
  for(const s of [-1,1]){
    b.rod('gilt',gold,V(s*.405,-.261,0),V(s*.407,-.67,0),.034,.038,6);
    for(const x of [.14,.58])b.block('gilt',brass,x*s,-.186,0,.113,.435,.417);
    const ribbon=(u,v)=>V(s*(.036+u*1.017),-.358+.161*sin(PI*u*1.33)+v*.213*sin(PI*u),
      .294+v*.22+.085*sin(u*PI));
    b.cloth('silk',red,ribbon,18,6);
    b.strand('gilt',champagne,.012,u=>ribbon(u,.989),20,4);
    const tail=(u,v)=>V(s*(.512+.43*sin(2.7*u)+.13*(v-.5)),-.35-.904*u+.075*abs(v-.5)*u,
      .302+.224*cos(PI*u*1.27)+.141*v);
    b.cloth('silk',red,tail,15,5);
    b.strand('gilt',gold,.008,u=>tail(u,.026),14,4);
  }
}

export function bellTower(root,atelier,sound){
  const {low,make,finish}=atelier,structure=make();belfry(structure);
  const deck=finish(root,structure,'The bell tower');
  const b=make();body(b);
  const bell=finish(root,b,'The waterfall bell');
  bell.position.set(0,y+pivot,z);
  const c=make();
  c.rod('gilt',0x7e4840,V(),V(0,-1.532,0),.061,.069,12);
  c.bead('gilt',gold,0,-1.644,0,.219,.248,.218,undefined,18);
  c.rod('gilt',brass,V(0,-1.693,0),V(0,-1.938,0),.082,.067,9);
  // Countertwisted strands around a solid rope, with a brass binding
  // above the tassel. The whole assembly hangs from the clapper.
  c.rod('silk',red,V(0,-1.858,0),V(0,-2.616,0),.039,.039,9);
  for(let j=0;j<3;j++)c.strand('silk',j===0?gold:rose,.013,u=>
    V(.035*sin(34*u+j*tau/3),-1.878-.735*u,.035*cos(34*u+j*tau/3)),48,5);
  c.turn('gilt',gold,0,-2.618,0,[[.041,-.129],[.13,-.103],[.122,-.014],[.079,.04],[.066,.113]],14);
  c.turn('velvet',red,0,-2.635,0,[[.128,-.423],[.126,-.376],[.081,-.087],[.06,-.01]],14);
  const tongue=finish(bell,c,'Bell rope and clapper');tongue.position.set(0,-.755,0);
  const light=new T.Sprite(new T.SpriteMaterial({map:halo([[0,1],[.21,.42],[1,0]]),
    color:0xffbe52,depthWrite:false,opacity:0,blending:T.AdditiveBlending}));
  root.add(light);light.position.set(0,y+1.747,z+1.06);light.scale.setScalar(5.11);
  const where=V(0,y+1.78,z),there=V(1.61,y+1.92,z-4.88);
  const events=[[.185,.86],[.807,.618],[1.48,.295],[2.69,.94],[3.054,.624]];
  let start=-20,next=events.length;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pull(t){
    if(t-start<1.918)return {};
    start=t;next=0;
    return {text:playLines['tower-note']};
  }
  function tick(t){
    const a=t-start,amt=reduced?.175:1;
    const swing=amt*.39*exp(-.62*a)*sin(4.85*a);
    bell.rotation.z=swing;
    tongue.rotation.z=-.438*Math.tanh(swing*9.35);
    light.material.opacity=.32*exp(-1.2*a)*abs(sin(4.85*a));
    while(next<events.length&&a>=events[next][0]){
      const [when,force]=events[next++];
      if(a-when<.26)sound?.bell?.(when>=2.6?there:where,when>=2.6,force);
    }
  }
  return {deck,bell,light,pull,tick,touch(ray,t){
    if(ray.ray.origin.y<y-1.7||ray.ray.origin.z> -44)return;
    if(ray.intersectObject(bell,true)[0]?.distance<12.7)return pull(t);
  }};
}
