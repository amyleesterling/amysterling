import * as T from 'three';
import {V,TAU} from '../cretaceous/field.js';
import {gold,pearl,champagne,Inlay,pendant} from './ornaments.js?v=opal5';
import {cream,honey,petal,sides,embroidery} from './coach-detail.js?v=team6';

const {abs,sin,cos,PI,pow,exp,hypot,min,max,round}=Math;
const {smoothstep:s}=T.MathUtils;
const wine=0x7b153f,velvet=0xd04064,apricot=0xffad9a,strawberry=0xc54765;

function couch(b,cloth){
  b.turn('wood',wine,0,.69,.93,[[.91,0],[.913,.089],[.813,.117],[.883,.28],[.944,.294],[.932,.409],[0,.418]],
    36,V(1,1,.521));
  for(const y of [.805,.991,1.096])b.ring('gilt',gold,0,y,.93,.924,.022,[PI/2,0,0],V(1,.516,1));
  b.bead('velvet',velvet,0,1.119,.931,.949,.184,.546,undefined,36);
  b.ring('silk',apricot,0,1.125,.931,.946,.011,[PI/2,0,0],V(1,.571,1));
  const tuft=(u,v)=>{
    const x=u*2-1,a=3.42*x+2.51*v,c=3.42*x-2.51*v;
    const d=hypot(a-round(a),c-round(c));
    const seam=pow(abs(sin(a*PI)*sin(c*PI)),.55);
    const depth=.094*seam+.029*Math.sqrt(max(.001,d))-.049*exp(-d*d*64);
    return V(.883*x,1.206+v*(1.275-.276*x*x),1.131+.217*v-.209*x*x-depth);
  };
  // Offset the covers behind the raised tufting so the seams have depth.
  const quilt=(u,v)=>{
    const p=tuft(u,v),x=u*2-1;
    const d=p.z-1.131-.217*v+.209*x*x;
    return new T.Color(wine).lerp(new T.Color(0xe04f64),s(-d,-.07,.125));
  };
  b.cloth('velvet',quilt,tuft,b.low?44:92,b.low?28:68);
  for(let i=-3;i<=5;i++)for(let j=-5;j<=3;j++){
    const x=(i+j)/6.84,t=(i-j)/5.02;
    if(abs(x)>.961||t<.03||t>.94)continue;
    const p=tuft(.5+x*.5,t);
    b.bead('gilt',champagne,p.x,p.y,p.z-.039,.027,.027,.025,null,9);
  }
  const top=t=>{
    const x=2*t-1;
    return V(.913*x,2.481-.274*x*x,1.321-.207*x*x);
  };
  b.strand('wood',wine,.084,top,41,10);
  for(const q of [-1,1])b.strand('gilt',gold,.014,t=>top(t).add(V(0,.053*q,-.061)),34);
  for(const side of sides){
    const arm=t=>V(side*(.848+.03*sin(PI*t)),1.28+.309*t+.042*sin(PI*t),.527+.681*t);
    b.strand('velvet',velvet,.118,arm,18,12);
    b.strand('gilt',gold,.023,t=>arm(t).add(V(side*-.103,.054,0)),16);
    const pos=arm(0);
    b.bead('nacre',cream,...pos.toArray(),.106,.113,.067);
    b.gem(petal,...pos.clone().add(V(0,0,-.064)).toArray(),.052,.065,.034);
    b.strand('gilt',gold,.056,t=>V(side*(.894+.052*sin(t*PI)),1.311+.938*t,1.086-.036*sin(PI*t)),16);
    // A small rolled pillow on either side, with pink silk piping.
    const pillow=(u,v,j=1)=>{
      const x=u*2-1,h=2*v-1,round=(1-x*x)*(1-h*h);
      return V(side*(.531+.278*x+.043*h*x+.054*h),1.457+.224*h-.081*x+.033*x*h,
        .881+.077*h-.084*x-.128*j*pow(max(0,round),.497));
    };
    for(const j of sides)cloth.cloth('silk',j===1?0xffc5ae:0xf47d8a,(u,v)=>pillow(u,v,j),18,15);
    for(const k of [0,1]){
      b.strand('silk',champagne,.011,t=>pillow(k,t),17);
      b.strand('silk',champagne,.011,t=>pillow(t,k),17);
    }
  }
  b.cloth('silk',0xffcaad,(u,v)=>V(.916*(2*u-1),1.194+v*1.905,1.337+.257*sin(PI*u)),38,13);
  for(let j=0;j<7;j++){
    const x=(j-3)/3.4,y=2.649+.111*cos(x*7),z=1.32+.244*cos(1.57*x);
    b.bead('gilt',gold,x,y,z,.034,.041,.035,null,8);
    b.gem(petal,x,y,z-.029,.023,.031,.019);
  }
  b.strand('gilt',honey,.022,t=>V(.911*(2*t-1),2.683+.114*cos(11.8*t+.411),1.309+.246*sin(PI*t)),37);
}

function drapes(b,cloth){
  for(const side of sides){
    for(const front of [false,true]){
      const a=front?-1:1;
      // The curtain is drawn into a narrow waist and flares into folds
      // again below the silk cord. Keep the inside step free of cloth.
      const pleat=(u,v)=>{
        const knot=abs(v-.396),dx=sin(u*TAU*4.5+.094*sin(v*PI));
        const breadth=(front?.57:.882)*(.148+1.491*pow(knot,1.03));
        const bend=(.014+.048*knot)*dx;
        const z=front?-1.361+u*breadth:.949-u*breadth;
        const dy=.062*sin(PI*u)-.038*cos(TAU*3*u)*(1-v)**5;
        return V(side*((front?.908:.88)+.053*sin(v*PI)+bend),1.367+v*1.701+dy,z+.024*dx);
      };
      const deep=new T.Color(front?0xb8275a:0xa8234c),bright=new T.Color(front?0xffbeb0:0xffb39a);
      cloth.cloth('silk',(u,v)=>deep.clone().lerp(bright,.56+.328*sin(u*TAU*4.5)+.061*v),pleat,b.low?28:48,16);
      for(const u of [.02,.943,1]){
        b.strand('gilt',u===1?gold:champagne,u===1?.01:.005,t=>pleat(u,t),24,5);
      }
      b.strand('gilt',champagne,.011,t=>pleat(t,.003),32,5);
      const tie=pleat(.52,.396);
      for(const h of [-.029,0,.029]){
        b.ring('gilt',h?gold:champagne,tie.x,tie.y+h,tie.z,.093,.014,[PI/2,0,0],V(.69,front?.812:1.112,1));
      }
      const x=side*(front?.861:.823);
      b.strand('gilt',gold,.009,[V(x,tie.y+.012,tie.z),V(x*.963,tie.y-.039,tie.z-a*.074),
        V(x,tie.y-.157,tie.z-a*.081)],12);
      pendant(b,x,tie.y-.164,tie.z-a*.081,.087,0xf27c81);
    }
    // Gathered valances on the inside of both side windows.
    for(const [z,w] of [[-.953,.841],[.029,1.056]]){
      const scallop=(u,v)=>V(side*(.928+.021*cos(TAU*7*u)),
        3.064+.066*sin(u*PI)-v*(.296+.231*sin(u*PI)**.672)+.034*sin(PI*v),z+w*(u-.5));
      cloth.cloth('silk',strawberry,scallop,32,5);
      for(const u of [.66,.97])b.strand('gilt',champagne,.009,t=>scallop(t,u),28,5);
    }
  }
}

export function salon(body,b,low){
  const cloth=new Inlay(low);
  couch(b,cloth);drapes(b,cloth);
  const damask=cloth.finish(body,false),map=embroidery();
  for(const {material} of damask.children){
    material.map=map;material.bumpMap=map;material.bumpScale=.0042;
  }
  // The inside of the canopy has its own cloth lining and a little
  // medallion which can be seen when looking up in VR.
  const ciel=(u,v)=>{
    const a=TAU*u,r=cos(v*PI*.5),ext=1+.201*sin(2*a)**2;
    return V(1.007*ext*sin(a)*r,2.984+.616*sin(v*PI*.5)+.038*sin(PI*v)*cos(a*16),1.751*ext*cos(a)*r);
  };
  b.cloth('silk',0xffbaac,ciel,96,12,true);
  for(let i=0;i<16;i++){
    const line=t=>ciel((i+.5)/16,t);
    b.strand('gilt',champagne,.012,line,18,5);
    b.bead('enamel',pearl,...line(.612).toArray(),.028);
  }
  b.turn('gilt',gold,0,3.54,0,[[0,-.082],[.132,-.034],[.226,-.018],[.28,.031],[.231,.064],[0,.059]],24);
  b.gem(0x45d8de,0,3.467,0,.117,.072,.117);
}
