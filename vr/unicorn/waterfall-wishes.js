// Every window has a gift depicted in the glass. Its colour travels
// from the window into the bowl and lifts the keepsake out of the water.
import * as T from 'three';
import {V,half,tau,rosette,pearl,gold,champagne,rose,teal,sea,ink,alabaster} from './waterfall-stone.js?v=falls48';
import {hall} from './waterfall-plan.js?v=falls48';
import {playLines} from './play-lines.js?v=ripple52';
import {bloom} from './ornaments.js?v=opal5';
import {halo} from '../cretaceous/field.js';

const {sin,cos,PI,abs,exp}=Math;
const {smoothstep:s}=T.MathUtils;
const tints=[0x429eff,0xffc135,0xff429c],words=['wish-brook','wish-maribel','wish-vixen'];

function pool(b){
  const N=b.low?26:44;
  b.turn('stone',alabaster,0,0,0,[[1.313,.018],[1.402,.093],[1.076,.193],[.956,.25],[.709,.297],[.381,.647],[.451,.891],[.269,1.037],[.426,1.212],[1.047,1.43],[1.221,1.754],[1.105,1.774],[.901,1.529]],N);
  for(const [r,h] of [[1.34,.11],[.998,.237],[.466,.712],[.422,.954],[.43,1.161],[1.131,1.588],[1.211,1.737]]){
    b.turn('gilt',gold,0,h,0,[[r-.141,-.082],[r+.049,-.017],[r+.051,.047],[r-.049,.096]],N);
  }
  b.turn('pane',0x60dde2,0,1.759,0,[[1.092,0],[0,0]],N);
  for(let j=0;j<18;j++){
    const a=tau*j/18;
    const edge=(u,v)=>{
      const d=a+(u-.5)*.424*(.16+.84*sin(PI*v)**.565),r=.414+.93*v+.106*sin(PI*v);
      return V(r*sin(d),1.125+.857*v-.207*sin(PI*v),r*cos(d));
    };
    b.cloth('nacre',j%2?0xf7acc7:rose,edge,6,7);
    b.strand('gilt',champagne,.023,v=>edge(0,v),10,5);
    b.gem(j%2?teal:pearl,sin(a)*1.324,1.99,cos(a)*1.324,.067,.132,.066);
  }
  for(let j=0;j<8;j++){
    const a=tau*j/8;
    b.strand('gilt',gold,.052,u=>V((.593-.233*u)*cos(a),.305+.784*u,(.593-.233*u)*sin(a)),9,5);
  }
}

function feather(b){
  // Small notches divide the barbs along a tapered, curved shaft.
  const base=t=>V(-.54+.839*t+.35*t*t,-.816+t*1.89,.21*sin(t*PI));
  b.strand('gilt',champagne,.035,base,26,8);
  const root=new T.Color(0x192866),tip=new T.Color(0x37ffff),tint=new T.Color();
  for(const d of [-1,1])for(let k=0;k<22;k++){
    const n=(k+1)/23,h=.125+.851*n;
    const curve=(u,v)=>{
      const t=h-.058+v*.062;
      const a=sin(PI*t)**.76*(d<0?.417:.277)*u*(k%8===5?.778:1);
      return base(t+.099*a).add(V(d*a,.258*u*(1-t)-a*d*.393,.093*u*(1-u)));
    };
    b.cloth('enamel',(u,v)=>tint.copy(root).lerp(tip,.081+.654*u+.174*n+.087*v),curve,5,2);
  }
}
function blossom(b){
  for(let i=0;i<5;i++){
    const a=i*tau/5;
    const petal=(u,v)=>{
      const p=a+u*tau/2,r=.18+.813*v,w=.462*sin(PI*v)**.61*sin(PI*(u-.5));
      return V(r*sin(a)+w*cos(a),r*cos(a)-w*sin(a),.091*sin(PI*v)-.172*u*(1-u)+.138*v*v);
    };
    b.cloth('gilt',0xffbd4e,petal,10,10);
    for(const u of [0,.5,1])b.strand('gilt',champagne,.023,t=>petal(u,t),14,5);
  }
  b.ring('gilt',champagne,0,0,.12,.264,.052);
  b.gem(0x0accff,0,0,.126,.264,.25,.238);
}
function flower(b){
  bloom(b,0,-.204,0,1.284,0xf44c84,1.193);
  for(const d of [-1,1]){
    const path=(u,v)=>V(.972*d*v-.364*(u-.5)*sin(PI*v),-.433-v*.32+.215*sin(PI*v)*sin((u-.5)*PI),v*.11-.283*u);
    b.cloth('enamel',0x278568,path,7,8);
    b.strand('gilt',gold,.017,t=>path(.5,t),10,4);
  }
}

export function wishes(root,atelier,glass){
  const {make,finish,low}=atelier,dais=make();pool(dais);
  const stand=finish(root,dais,'The rose of the three wishes');
  stand.position.set(0,hall,-38.3);
  const prizes=[feather,blossom,flower].map((makeGift,i)=>{
    const b=make();makeGift(b);
    const p=finish(root,b,words[i],false);
    p.visible=false;
    return p;
  });
  const haloMap=halo([[0,1],[.192,.677],[.44,.27],[1,0]]);
  const light=new T.Sprite(new T.SpriteMaterial({color:gold,opacity:0,transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:haloMap}));
  light.scale.set(6,6,1);root.add(light);
  const N=low?73:136,d=new T.Object3D(),stars=new T.InstancedMesh(
    new T.OctahedronGeometry(1),new T.MeshBasicMaterial({toneMapped:false}),N);
  stars.frustumCulled=false;root.add(stars);stars.visible=false;
  let then=-90,which=0;
  const source=V(),centre=V(0,hall+2,-38.3);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function wish(t,i=(which+1)%3){
    which=i;then=t;source.set((i-1)*5.16,9.96,-43.03);
    light.material.color.set(tints[i]);
    const rgb=new T.Color();
    for(let n=0;n<N;n++)stars.setColorAt(n,rgb.set(n%3===0?tints[i]:n%3===1?0xffe19a:0xffffff));
    stars.instanceColor.needsUpdate=true;
    glass.invoke(i,t);
    return {text:playLines[words[i]],at:centre,hz:[440,523.25,392][i],notes:[[1,1.2,1.5,2,2.67,3],[1,1.25,1.5,2,2.5],[1.5,1,1.25,1.5,2,1.5]][i]};
  }
  const sparkle=V(),target=V();
  function tick(t){
    const a=t-then;
    if(a>10.64){
      for(const g of prizes)g.visible=false;
      light.visible=stars.visible=false;return;
    }
    const amount=s(a,.947,2.729)*(1-s(a,8.32,10.51)),held=reduced?0:1;
    target.copy(centre);target.y+=2.783*amount+held*.137*sin(a*1.54);target.z+=3.52*amount;
    for(const [i,g] of prizes.entries()){
      g.visible=i===which&&amount>.011;
      if(!g.visible)continue;
      g.position.copy(target);
      g.scale.setScalar(1.96*amount);
      g.rotation.set(.109*sin(a*1.92)*held,held*(.531*sin(a*.88)+tau*exp(-2.67*Math.max(a-1.03,0))),.12*sin(a*.642));
    }
    stars.visible=light.visible=true;
    light.position.copy(target);light.position.z-=.53;
    light.material.opacity=.67*amount;
    for(let k=0;k<N;k++){
      const seed=(k*.763129)%1,v=s(a-seed*.651,.01,1.29);
      const f=(a*.331*held+seed)%1,angle=k*2.4+held*a*.881,r=.313+1.809*sin(v*PI)+amount*(1.439+1.343*f);
      sparkle.lerpVectors(source,target,v);
      d.position.set(sparkle.x+r*cos(angle),sparkle.y+v*amount*(f-.5)*6.18+r*.46*sin(angle),sparkle.z+r*sin(angle));
      const size=(.016+.067*(1-f)*abs(cos(k+.917*a)))*s(a-seed*.563,0,.09)*(1-s(a,8.58,10.591));
      d.scale.set(size,size*(k%5?1.4:3.84),size);d.updateMatrix();
      stars.setMatrixAt(k,d.matrix);
    }
    stars.instanceMatrix.needsUpdate=true;
  }
  function touch(ray,t){
    const p=ray.ray.origin;
    if(abs(p.x)>9.947||p.z> -17.92||p.y>16.842)return;
    const hit=ray.intersectObjects(glass.windows,false)[0];
    if(hit)return wish(t,hit.object.userData.window);
    if(ray.intersectObject(stand,true).length)return wish(t);
  }
  return {tick,touch,wish};
}
