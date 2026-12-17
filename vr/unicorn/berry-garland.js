import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {flower,cuticle,blade} from './wildreal-botany.js';
import {Inlay} from './ornaments.js?v=opal5';
import {gingham,wicker,tiedBow} from './weavers.js?v=swan13';
import {s} from './upland-plan.js?v=swan13';
const {sin,cos,PI}=Math;
const ribbons=[0xe53262,0x158fa1,0xf9ad18];
const tint=[[0xce1744,0xffb8cb],[0xf48a14,0xffef71],[0x743ac8,0xc1acff]];
const stem=C(0x327043),tip=C(0x80ad4e);
function bud(b,p,size,kind,j){
  const normal=V(.183*sin(j*4.51),.311+.197*cos(j*7.24),1);
  const [base,high]=tint[kind];
  if(kind===0)flower(b,p,size*1.04,normal,
      {level:0,seed:j+.73,w:0,from:C(base),to:C(high)});
  flower(b,p,size*(kind===0?.813:.981),normal,
    {level:1,from:C(base),to:C(high),w:0,seed:j});
  if(kind!==1){
    for(let i=0;i<3;i++){
      const a=TAU*i/3+.37*j;
      b.ellipse(p.clone().add(V(size*.241*sin(a),size*.211*cos(a),size*.237)),
        V(.071,.081,.081).multiplyScalar(size),C(0xffdf63),5,3);
    }
  }
}
function bow(root,color,low){
  const b=new Inlay(low);
  tiedBow(b,0,0,0,.273,color);
  return b.finish(root,false);
}
function garland(root,low,mat,kind){
  const graft=[];
  const b=new Bed();
  const at=t=>V(-.831*cos(t*PI),.58+.861*sin(t*PI),.051+.027*sin(t*PI*19));
  b.tube(at,.017,stem,tip,5,39);
  // Let a garland grow around the handle from left to right. Every
  // leaf and blossom expands from its attachment on the same vine.
  const mark=(p,t)=>{
    while(graft.length<4*b.growth.length)graft.push(p.x,p.y,p.z,t);
  };
  mark(V(),-1);
  for(let i=0;i<26;i++){
    const t=.027+.037*i,p=at(t),a=t*PI;
    const sign=i%2?-1:1;
    blade(b,p,a+.471,.157*sign,.147*sin(a)*sign,.061,0,0);
    if(i%2||t>.287&&t<.489){mark(p,t);continue}
    bud(b,p.clone().add(V(0,0,.053)),.101+.019*cos(5.19*i),kind,i);
    if(!low){
      const q=p.clone().add(V(-.083*cos(a),.096*sin(a),.019));
      flower(b,q,.067,V(.17,.31,1),{level:0,w:0,from:C(0xf4b142),to:C(0xfffce5)});
    }
    mark(p,t);
  }
  const strand=b.build(root,'Basket garland '+kind,mat);
  strand.geometry.setAttribute('graft',new T.Float32BufferAttribute(graft,4));
  strand.visible=false;
  return strand;
}

export function hamper(holder,art){
  const {low}=art;
  const b=new Inlay(low);
  wicker(b,.82,.61,.58,12,32);
  gingham(b,.643,.826,.596);
  b.strand('wood',0xb3703d,.044,u=>V(-.821*cos(u*PI),.58+.858*sin(u*PI),0),32);
  for(const side of [-1,1]){
    b.strand('wood',0xedb96d,.014,u=>{
      const radius=.823+side*.039*cos(TAU*21*u);
      return V(-radius*cos(u*PI),.58+(radius+.037)*sin(u*PI),.047*side*sin(TAU*21*u));
    },112);
  }
  b.bead('silk',0xf09689,0,.513,0,.735,.048,.498);
  const body=b.finish(holder);body.name='Cloudberry hamper';
  const mat=cuticle(art,art.state.clock,0);
  const knotwork=cuticle(art,art.state.clock,0),bloom={value:1};
  const grow=knotwork.onBeforeCompile;
  knotwork.customProgramCacheKey=()=>'berry-garland';
  knotwork.onBeforeCompile=(shader,renderer)=>{
    grow(shader,renderer);
    shader.uniforms.bloom=bloom;
    shader.vertexShader='attribute vec4 graft; uniform float bloom;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`
        float delay=graft.w*.603;
        float growthFactor=smoothstep(delay,delay+.381,bloom);
        transformed=mix(graft.xyz,transformed,.001+.999*growthFactor);
        #include <project_vertex>`);
  };
  const knots=[],trims=[],samples=[[],[]];
  const slots=[V(-.461,.401,.493),V(0,.366,.631),V(.461,.401,.493)];
  for(let k=0;k<3;k++){
    const strand=garland(holder,low,knotwork,k);
    const knot=bow(holder,ribbons[k],low);
    knot.name='Silk ribbon '+k;knot.position.set(-.278,1.382,.163);
    knot.rotation.z=-.239;
    knots.push(knot);trims.push(strand);
    const button=new Bed();
    bud(button,V(),.167,k,k+3);
    const posy=button.build(holder,'Choose flowers '+k,mat);
    const bead=bow(holder,ribbons[k],true);
    bead.name='Choose ribbon '+k;bead.scale.setScalar(.593);
    for(const obj of [posy,bead]){
      obj.position.copy(slots[k]);obj.rotation.x=-.219;
      obj.rotation.y=.343*(k-1);obj.visible=false;
    }
    samples[0].push(posy);samples[1].push(bead);
  }
  let petals=-1,silk=0,knotted=-10,flowers=-10;
  function choose(stage,i,t){
    if(stage===1){petals=i;flowers=t}
    else {silk=i;knotted=t}
  }
  function reset(){petals=-1;silk=0;knotted=flowers=-10}
  function tick(t,mode){
    bloom.value=s(t-flowers,0,1.113);
    for(let j=0;j<3;j++){
      const g=s(t-knotted,0,.761);
      knots[j].visible=j===silk;
      knots[j].scale.setScalar(.911+.127*(petals!==-1)+.267*sin(g*PI));
      const strand=trims[j];
      strand.visible=j===petals;

      for(const [k,set] of samples.entries()){
        const obj=set[j];obj.visible=mode===k+1;
        obj.position.y=slots[j].y+.017*sin(t*2.41+j);
      }
    }
  }
  function touch(ray,stage){
    const row=samples[stage-1];
    if(!row)return -1;
    const at=V();
    for(let j=0;j<row.length;j++){
      const m=row[j];m.getWorldPosition(at);
      if(m.visible&&ray.ray.origin.distanceTo(at)<11&&ray.ray.distanceSqToPoint(at)<.187**2)return j;
    }
    return -1;
  }
  return {body,choose,reset,tick,touch};
}
