import {V,TAU,group,halo} from '../cretaceous/field.js';
import * as T from 'three';
import {Inlay,gold,champagne,rose,teal,pearl,lake,repeat} from './ornaments.js?v=opal5';
import {garlands} from './rosettes.js?v=peacock15';
import {gateZ,gardenRandom} from './estate-plan.js?v=peacock15';
const {sin,cos,PI,abs}=Math;
const sides=[-1,1];

function urn(parent,low){
  const b=new Inlay(low);
  b.turn('stone',pearl,0,0,0,[[.442,-.012],[.458,.13],[.392,.19],[.287,.232],
    [.171,.331],[.168,.394],[.297,.475],[.472,.559],[.565,.787],[.618,.906],[.607,1.01],[.491,1.012],[0,.762]],36);
  b.turn('panel',lake,0,0,0,[[.422,.55],[.561,.697],[.611,.886]],32);
  for(const [r,h] of [[.456,.126],[.284,.231],[.279,.456],[.464,.544],[.62,.871],[.61,1.008]]){
    b.ring('gilt',gold,0,h,0,r,.027,[PI/2,0,0],null,low?23:36);
  }
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    b.strand('gilt',champagne,.018,u=>{
      const r=.446+.189*sin(u*1.54);
      return V(r*sin(a+.15*sin(PI*u)),.556+.311*u,r*cos(a+.15*sin(PI*u)));
    },9,4);
    b.bead('gilt',champagne,.56*sin(a),.691,.56*cos(a),.04,.091,.036,[.54,a,.56],8);
  }
  for(const k of sides){
    b.strand('gilt',champagne,.04,t=>V(k*(.404+.347*sin(PI*t)),.56+.431*t,0),21);
  }
  return b.finish(parent,false);
}

function gaslight(parent,low){
  const b=new Inlay(low);
  b.strand('gilt',gold,.054,[V(0,1.861,0),V(0,2.292,.521),V(0,2.746,.276),V(0,2.94,.517),V(0,2.96,.817),V(0,2.81,.924)]);
  b.strand('gilt',champagne,.022,t=>V(.021,2.29+.302*t+.091*cos(9*t),.491+.134*sin(PI*2*t)),24);
  b.bead('gilt',gold,0,2.176,.015,.152,.372,.062);
  b.turn('gilt',gold,0,1.76,.924,[[.013,0],[.047,.113],[.153,.162],[.166,.219],[.099,.238],
    [.139,.728],[.242,.756],[.108,.897],[.107,.948],[.032,.986],[.043,1.091],[0,1.1]],24);
  b.bead('light',0xffebb7,0,2.271,.924,.211,.323,.211,null,18);
  for(let i=0;i<6;i++){
    const a=i*TAU/6;
    b.strand('gilt',champagne,.021,t=>{
      const r=.122+.121*sin(PI*.86*t);
      return V(r*sin(a),1.95+t*.571,.924+r*cos(a));
    },12);
    b.gem(0x4db7d1,.162*sin(a),1.967,.924+.162*cos(a),.04,.087);
  }
  b.gem(0xff8ca8,0,1.713,.924,.087,.129);
  return b.finish(parent,false);
}

export function gateGarden(parent,low){
  const outer=group(parent,0,0,gateZ+.66),posts=new Inlay(low),r=gardenRandom(4317);
  const flowers=garlands(outer,true);
  const pots=[],lights=[];
  for(const k of sides){
    const x=3.29*k;
    for(let j=0;j<8;j++){
      const a=TAU*j/8;
      posts.rod('nacre',pearl,V(x+.251*sin(a),.958,.255*cos(a)),V(x+.238*sin(a),3.674,.242*cos(a)),.033,.031,7);
      posts.bead('gilt',champagne,x+.358*sin(a),3.782,.358*cos(a),.09,.229,.054,[.45,a,0],10);
    }
    for(const [h,w] of [[.72,.313],[.867,.296],[3.553,.288],[3.712,.33]]){
      posts.ring('gilt',champagne,x,h,0,w,.034,[PI/2,0,0]);
    }
    const stem=t=>V(x+.353*cos(12.84*t+.5*k),.44+3.613*t,.397*sin(12.84*t+.5*k));
    posts.strand('enamel',0x316341,.034,stem,48);
    flowers.strand(34,stem,t=>V(cos(12.84*t+.5*k),.271,sin(12.84*t+.5*k)),u=>.164+.049*sin(7*u));
    const arch=t=>{
      const a=t*PI*.5,u=cos(a);
      return V(k*3.185*u,4.68+3.27*sin(a)-.67*u,.216);
    };
    flowers.strand(36,arch,t=>V(.33*k*cos(2*t),.27,1),u=>.15+.104*cos(6*u)**2);
    const urnX=k*3.835;
    lights.push([k*4.096,0,0]);
    for(const [z,size] of [[1.15,1.16],[5.07,.922],[8.01,.827]]){
      pots.push([urnX,0,z,0,size]);
      for(let j=0;j<19;j++){
        const a=j*2.4,w=size*(.37+.29*sin(j*7.11)),p=V(urnX+w*cos(a),(.994+.46*(1-w)+r(-.046,.116))*size,z+w*sin(a));
        flowers.blossom(p,V(cos(a),.64+.61*r(),sin(a)),size*r(.127,.281),j%4===0?2:0);
      }
    }
    for(const y of [.17,.27,.541]){
      posts.block('gilt',gold,k*4.346,y,0,1.11,.055,.148);
    }
    for(const h of [1.026,3.002,3.204]){
      posts.ring('gilt',gold,k*4.076,h,.084,.23,.024,null,V(1,1.46,1),19);
      posts.gem(rose,k*4.076,h,.086,.097,.161,.073);
    }
  }
  posts.finish(outer,false);flowers.finish();
  repeat(outer,urn(outer,low),pots);repeat(outer,gaslight(outer,low),lights);
  const glow=new T.SpriteMaterial({map:halo([[0,.971],[.23,.27],[.61,.09],[1,0]]),
    color:0xffba6b,blending:T.AdditiveBlending,depthWrite:false,opacity:.67});
  for(const side of sides){
    const orb=new T.Sprite(glow);
    orb.position.set(side*4.096,2.273,1.09);orb.scale.setScalar(2.47);outer.add(orb);
  }
}
