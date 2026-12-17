// A ribbed lantern vault, two crossing galleries and the story in glass.
import * as T from 'three';
import {V,half,tau,bay,arch,shaft,lamp,rail,rosette,pearl,gold,champagne,alabaster,
        rose,brass,sea,ink,teal,haze,swirl} from './waterfall-stone.js?v=falls48';
import {hall,columns} from './waterfall-plan.js?v=falls48';
import {pendant,bloom} from './ornaments.js?v=opal5';
import {dice} from './gardens.js?v=petals36';
import {halo} from '../cretaceous/field.js';

const {sin,cos,pow,abs,PI,atan2,sqrt,hypot}=Math;
const midnight=0x164367,silk=0xb32e65;

export function storyWindow(i,u,v){
  const a=u*2-1,cap=.79+.21*Math.sqrt(Math.max(0,1-a*a));
  return V((i-1)*5.16+a*2.23,4.28+v*11.65*cap,-43.29);
}
function triptych(root,b,glass){
  const frames=[],selected=new T.Color(0xffffff);
  // Preserve the rectangle beneath each arch rather than stretching the
  // characters to a point. The arched cap crops the very top of the art.
  for(let i=0;i<3;i++){
    const g=new T.PlaneGeometry(1,1,36,4),{position,uv}=g.attributes;
    const X=(i-1)*5.16;
    for(let j=0;j<position.count;j++){
      const u=uv.getX(j),v=uv.getY(j),p=storyWindow(i,u,v);
      position.setXYZ(j,p.x,p.y,p.z);
      uv.setXY(j,(i+.007+.986*u)/3,.006+.988*(p.y-4.28)/11.65);
    }
    g.computeVertexNormals();g.computeBoundingSphere();
    const pane=new T.Mesh(g,new T.MeshBasicMaterial({map:glass,toneMapped:false}));
    pane.name=['Brook under the bridge','Maribel over the falls','The vixen in the lilies'][i];
    pane.userData.window=i;
    root.add(pane);frames.push(pane);
    for(const [margin,r,kind,tint] of [[.231,.137,'stone',pearl],[.091,.084,'gilt',champagne],[.007,.039,'gilt',gold]]){
      b.strand(kind,tint,r,u=>V(X+(2.23+margin)*sin(PI*(u-.5)),4.28+11.65*.79+(2.447+margin)*sin(PI*u),-43.187),27,7);
      for(const d of [-1,1])b.rod(kind,tint,V(X+d*(2.23+margin),4.249,-43.187),V(X+d*(2.23+margin),13.49,-43.187),r,r,9);
    }
    b.block('stone',pearl,X,4.056,-43.179,4.94,.392,.518);
    b.block('gilt',gold,X,4.24,-43.154,5.11,.093,.556);
    // Small pins of brass anchor the narrow lead cames.
    for(let j=1;j<=4;j++)for(const d of [-1,1]){
      b.gem(j%2?rose:teal,X+2.31*d,4.43+j*1.928,-43.094,.094,.136,.107);
    }
    b.block('pane',ink,X,3.537,-43.309,4.34,.551,.132);
    for(let j=0;j<7;j++){
      const x=X+(j-3)*.599;
      b.block('gilt',gold,x,3.54,-43.186,.333,.333,.025,[0,0,PI/4]);
      b.gem([0x46dce7,0xffd080,0xec8ba8][i],x,3.54,-43.146,.119,.164,.052);
    }
  }
  const colors=[0x7fcaff,0xffd28b,0xff96d0];
  const shimmer=new T.PointLight(0xffcee3,9,18,1.37);shimmer.position.set(0,6.08,-40.9);root.add(shimmer);
  let set=1,then=-31;
  return {windows:frames,invoke(which,t){
    set=which;then=t;shimmer.color.set(colors[set]);shimmer.position.x=(set-1)*5;
  },tick(t,night){
    const a=t-then,w=a>0&&a<5?sin(PI*a/5):0;
    shimmer.intensity=(9.3+night*4)+35*w;
    for(let i=0;i<3;i++)frames[i].material.color.copy(selected).multiplyScalar(.967-night*.24+(i===set?.64*w:0));
  }};
}
function chandelier(b,x,y,z,k){
  const dot=(a,r,h)=>V(x+r*k*sin(a),y+k*h,z+r*k*cos(a));
  b.rod('gilt',gold,dot(0,0,0),V(x,17.37,z),k*.071,k*.058,9);
  for(const [r,h] of [[1,0],[1.024,.24],[.601,1.37],[.58,-.37]]){
    b.ring('gilt',champagne,x,y+h*k,z,r*k,.044*k,[half,0,0],undefined,32);
  }
  b.turn('light',pearl,x,y,z,[[0,-.69],[.56,-.31],[.91,0],[.92,.154],[0,.2]],18,V(k,k,k));
  for(let i=0;i<9;i++){
    const a=tau*i/9;
    b.strand('gilt',gold,.037*k,[dot(a,0,2.61),dot(a,.606,1.38),dot(a,1,.2),dot(a,.57,-.37),dot(a,.072,-.84)],12,5);
    const p=dot(a,.997,-.019);
    b.gem(i%3?0x62faff:rose,p.x,p.y-.36*k,p.z,k*.087,k*.341,k*.087);
    b.bead('light',pearl,p.x,y+.378*k,p.z,.081*k,.22*k,.081*k,undefined,7);
  }
  pendant(b,x,y-k*.74,z,k*.51,0x6fdde5);
}

function vault(b,low){
  // Midnight blue soffit with tiny stars and raised ribs, open aisles
  // beneath. Each rib meets a pair of columns on the ground.
  const point=(u,z,drop=0)=>{
    const a=(u-.5)*PI;
    return V(7.91*sin(a),11.48+5.98*cos(a)-drop,z);
  };
  b.cloth('slate',midnight,(u,v)=>point(u,-43.3+24.2*v),40,12);
  b.block('stone',alabaster,0,17.705,-31.47,20,.39,24.96);
  for(const s of [-1,1]){
    b.block('stone',pearl,s*8.91,11.787,-31.5,2.222,.639,24.91);
    b.block('gilt',champagne,s*7.784,11.321,-31.5,.392,.186,24.92);
    for(const x of [7.72,5.811,3.301]){
      const y=11.39+5.97*sqrt(1-(x/7.91)**2);
      b.rod('gilt',gold,V(s*x,y,-19.46),V(s*x,y,-43.44),.046);
    }
  }
  for(const [x,z] of columns){
    if(abs(x)!==7.85||z===-19)continue;
    shaft(b,x,hall,z,8.656,.53,true);
  }
  const rnd=dice(142);
  for(let j=0;j<=4;j++){
    const z=-19.7-5.846*j;
    for(const k of [-.21,.21])b.strand('gilt',gold,.061,u=>point(u,z+k,.127),32,6);
    b.strand('stone',pearl,.208,u=>point(u,z,.071),32,8);
    if(j===4)continue;
    for(const d of [-1,1])
      b.strand('gilt',champagne,.079,u=>point(u,z-(1+d*(2*u-1))*2.924,.16),36,6);
    for(let i=0;i<(low?29:66);i++){
      const u=rnd(.026,.974),h=rnd(.023,.069),q=point(u,z-rnd(.28,5.55),.053);
      b.bead('light',pearl,q.x,q.y,q.z,h,h,h,undefined,5);
    }
    if(j===1||j===2)chandelier(b,0,j===1?12.13:12.72,z-2.99,1.37);
  }
}
function wings(b){
  // Cross aisles open both into the hall and onto the high stair.
  for(const d of [-1,1]){
    b.block('stone',alabaster,10.04*d,9.64,-21.97,.55,13.52,5.94);
    b.block('stone',alabaster,10.04*d,9.64,-38.39,.55,13.52,11.15);
    arch(b,10.04*d,hall+5.02,-28.906,3.922,4.15,8.5,.55,half*d);
    b.block('stone',pearl,30.66*d,8.62,-28.5,.75,11.48,19.32);
    b.block('stone',alabaster,11.12*d,8.62,-37.81,3.16,11.48,.72);
    b.block('stone',alabaster,25.2*d,8.62,-37.81,11.69,11.48,.72);
    arch(b,16*d,hall+4.34,-37.81,3.42,3.25,7.14,.72);
    b.block('stone',pearl,20.53*d,14.51,-28.52,21.07,.44,19.32);
    for(const z of [-24.05,-33.88]){
      for(const x of [10.1,30.3])shaft(b,x*d,hall,z,9.29,.492,true);
      b.block('gilt',gold,20.54*d,12.164,z,21.37,.122,.56);
      b.block('stone',pearl,20.54*d,12.83,z,21.37,1.32,.473);
    }
    for(const z of [-19.7,-37.32]){
      for(const x of [14.6,27.99])shaft(b,x*d,hall,z,11.49,.563,true);
      for(const [y,h,m,c] of [[3.24,.59,'stone',pearl],[3.575,.091,'gilt',gold],[11.57,.27,'stone',pearl],[11.732,.065,'gilt',champagne],[13.44,.09,'gilt',gold]]){
        b.block(m,c,23.214*d,y,z,7.41,h,.27);
      }
    }
    const wall=10.04*d;
    for(const [z,l] of [[-22.13,5.529],[-38.38,10.961]]){
      for(const [h,w,c] of [[.258,.41,pearl],[.51,.142,gold],[2.287,.17,pearl],[2.433,.075,gold]]){
        b.block(c===gold?'gilt':'stone',c,wall,hall+h,z,.848,w,l);
      }
      for(let i=0;i<(l>7?6:3);i++){
        const Z=z-l*.5+.91+i*1.808;
        b.block('pane',ink,d*9.762,hall+1.421,Z,.08,1.41,1.553);
        b.gem(swirl,d*9.662,hall+1.44,Z,.139,.53,.231);
        for(const dir of [-1,1]){
          b.rod('gilt',gold,V(d*9.644,hall+1.427,Z+dir*.514),V(d*9.644,hall+.831,Z),.024);
          b.rod('gilt',gold,V(d*9.644,hall+1.427,Z+dir*.514),V(d*9.644,hall+2.012,Z),.024);
        }
      }
    }
    // A barrel ceiling over each wing, ribbed in lapis and gold.
    const f=(u,x,drop=0)=>V(d*x,10.18+4.01*sin(u*PI)-drop,-28.51+8.94*cos(u*PI));
    b.cloth('slate',d<0?0x64365e:0x12626b,(u,v)=>f(u,10.06+20.35*v),26,7);
    for(const x of [12.58,17.42,22.46,27.12]){
      b.strand('gilt',gold,.145,u=>f(u,x,.064),26,6);
    }
    chandelier(b,d*22.46,10.88,-29,1.48);
    const x=22.46*d;
    for(const [r,c,w] of [[5.52,sea,.083],[5.33,gold,.041],[4.11,champagne,.069],[4,sea,.088],[2.07,gold,.069]]){
      b.ring(c===sea?'enamel':'gilt',c,x,hall+.013,-29,r,w,[half,0,0],V(1,1,.32),64);
    }
    rosette(b,V(x,hall+.029,-29),3.94,true,14,d<0?0xd47788:sea);
    for(const x of [7.85,19.13]){
      for(const z of [-31,-25]){
        if(x!==7.85)continue;
        lamp(b,x*d,hall+1.55,z+.559,1.14);
      }
    }
  }
}
function marbleFloor(b){
  b.block('stone',alabaster,0,hall-1.186,-28.5,62,2.372,19);
  b.block('stone',alabaster,0,hall-1.183,-41,20,2.366,6);
  b.block('stone',pearl,0,10.203,-43.73,20,14.73,.65);
  for(const s of [-1,1]){
    for(const [x,w,c] of [[5.64,.027,brass],[5.727,.061,gold],[5.949,.321,sea],[6.171,.072,gold],[7.507,.053,brass]]){
      for(const [z,l] of [[-22.12,6.212],[-37.99,10.439]]){
        b.block(c===sea?'enamel':'gilt',c,x*s,hall+.009,z,w,.017,l);
      }
      for(const side of [-1,1]){
        b.block(c===sea?'enamel':'gilt',c,17.628*s,hall+.011,-29+side*(x-1.86),23.81,.014,w);
      }
    }
    for(let j=0;j<14;j++){
      const z=-20.6-j*1.625;
      b.block('gilt',gold,s*4.91,hall+.013,z,.34,.014,.34,[0,PI/4,0]);
      b.block('enamel',j%2?rose:sea,s*4.91,hall+.02,z,.25,.01,.25,[0,PI/4,0]);
    }
    // An inlaid runner in the entry bay. The stone is left open in
    // front of the windows so they reflect all the way to the crossing.
    const z=-22.19;
    if(s<0)b.block('velvet',silk,0,hall+.013,z,4.846,.026,6.38);
    for(const [x,w] of [[2.38,.046],[2.221,.114],[1.898,.043]]){
      b.block('silk',gold,s*x,hall+.034,z,w,.018,6.394);
    }
    for(let i=0;i<18;i++)b.block('silk',champagne,s*2.062,hall+.029,-19.22-i*.341,.124,.012,.124,[0,PI/4,0]);
  }
  for(let j=0;j<8;j++){
    const x=(j-3.5)*1.568;
    b.block('gilt',gold,x,hall+.018,-33.18,.184,.011,.184,[0,PI/4,0]);
  }
  rosette(b,V(0,hall+.034,-29),3.383,true,12);
}

function consoleFlowers(b){
  for(const s of [-1,1])for(const z of [-42.7,-23.86]){
    const x=9.08*s,d=hall;
    b.turn('stone',alabaster,x,d,z,[[1,0],[1,.16],[.78,.24],[.48,.72],[.48,1],[.71,1.04],[1.16,1.55],[1.16,1.73]],20);
    b.turn('gilt',gold,x,d,z,[[.72,.07],[1.02,.092],[1.02,.192],[.58,.303],[.509,.81],[.653,.939],[.73,1.05]],18);
    for(let i=0;i<(b.low?8:16);i++){
      const a=2.4*i,r=sqrt(i/16);
      const p=V(x+.982*r*sin(a),d+2.016+.37*(1-r*r),z+r*.964*cos(a));
      bloom(b,p.x,p.y,p.z,.337,i%4?0xf0528a:0xffaeac,cos(a)*r);
      const q=V(x+1.38*r*sin(a+.26),p.y-.209,z+1.27*r*cos(a+.26));
      b.bead('enamel',0x427450,q.x,q.y,q.z,.188,.074,.311,[.48*cos(a),a,0],6);
    }
  }
}

export function hallOfWishes(root,atelier){
  const {make,finish,maps,low}=atelier;
  const structure=make();marbleFloor(structure);wings(structure);
  finish(root,structure,'The cross galleries');
  const high=make();vault(high,low);consoleFlowers(high);
  const glass=triptych(root,high,maps.ballad);
  finish(root,high,'Ribs of the lantern vault');
  const haloMap=halo([[0,.73],[.39,.26],[1,0]]),glow=[];
  for(const [x,y,z] of [[0,12.13,-25.55],[0,12.72,-31.39],[-22.46,10.88,-29],[22.46,10.88,-29]]){
    const m=new T.Sprite(new T.SpriteMaterial({color:0xffbd65,transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:haloMap,opacity:.4}));
    m.position.set(x,y-.6,z);m.scale.set(8.9,8.9,1);
    root.add(m);glow.push(m);
  }
  return glass;
}
