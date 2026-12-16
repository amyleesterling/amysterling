import * as T from 'three';
import {Inlay} from './ornaments.js?v=opal5';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,PI,TAU,sin,cos,abs,s,lerp,seed,timber,spans,waterline,course} from './wildrose-plan.js?v=falls11';

const bark=0x613a29,cedar=0x9e5935,maple=0xc58655,cord=0xcba16d,metal=0x41445b;
function bridge(parent,q,index,low){
  const b=new Inlay(low),rand=seed(4336+index),stone=index===0||index===2;
  const block=stone?'stone':'wood',fill=stone?0x7d8584:cedar,trim=stone?0xd9c7a7:maple;
  const n=stone?30:47,delta=2/n;
  const up=V(0,1,0);
  for(let j=0;j<n;j++){
    const u=(j+.5)*delta-1,p=timber(q,u),angle=Math.atan2(-2*u*q.arch,q.len);
    const tint=C(fill).lerp(C(trim),rand(.13,.81));
    const depth=stone?.412:.163;
    // Rotate about the tread surface, keeping every joint on the
    // analytic arch, including the thicker stone slabs.
    if(q.axis)p.z+=.5*depth*sin(angle);else p.x+=.5*depth*sin(angle);
    b.block(block,tint,p.x,p.y+.009-.5*depth*cos(angle),p.z,q.len*delta/cos(angle)+.009,depth,
      2*q.half+rand(.089,.17),[0,q.axis?-PI*.5:0,angle,'YXZ']);
  }
  for(const sign of [-1,1]){
    const at=(u,y)=>{
      const vantage=index===1&&sign===1&&y>0?.21*(1-s(abs(u),.171,.43)):0;
      return timber(q,u,sign*(q.half-.071)).addScaledVector(up,y*(1-vantage));
    };
    b.strand(block,stone?0x5a6062:bark,.164,t=>at(t*2-1,-.23),36);
    const posts=stone?12:8;
    for(let j=0;j<=posts;j++){
      const u=2*j/posts-1,p=at(u,-.11),end=j===0||j===posts;
      const h=end?1.464:1.061;
      if(stone){
        b.block(block,fill,p.x,p.y+h*.49,p.z,.246,h,.246);
        b.block(block,trim,p.x,p.y+h,p.z,.343,.161,.343);
        if(end)b.bead(block,fill,p.x,p.y+h+.207,p.z,.197,.21,.197,null,9);
      }else{
        b.rod(block,bark,p,at(u,h),.146,.113,9);
        for(const k of [.338,.896])b.rod(block,cord,at(u,k-.066),at(u,k+.056),.153,.153,9);
        b.rod(block,metal,at(u,h-.041),at(u,h+.041),.143,.143,9);
        if(end){
          const p=at(u,h+.19);
          b.block('light',0xffcf68,p.x,p.y,p.z,.236,.277,.236,[0,PI*.25,0]);
          b.rod(block,metal,at(u,h+.336),at(u,h+.532),.269,.037,5);
          b.ring(block,bark,p.x,p.y+.423,p.z,.094,.023,undefined,undefined,10);
        }
      }
    }
    if(stone){
      for(const y of [.26,.92])b.strand(block,trim,.116,t=>at(t*2-1,y),32);
      for(const u of [-.68,.68]){
        const p=at(u,-.286);
        b.block('stone',0x80858a,p.x,p.y-1.27,p.z,.941,2.63,.691);
      }
    }else{
      for(const y of [.367,.941])b.strand(block,cord,.046,t=>at(t*2-1,y-.089*sin(PI*posts*t)**2),48);
      for(let j=0;j<posts;j++){
        const a=2*j/posts-1,z=2*(j+1)/posts-1;
        b.rod(block,cedar,at(a,-.174),at(z,.761),.033,.032,6);
        b.rod(block,cedar,at(z,-.174),at(a,.761),.033,.032,6);
      }
      for(const k of [-.69,.69])b.rod(block,bark,at(k,-3.431),at(k,-.231),.19,.19);
    }
  }
  const group=b.finish(parent,false);group.name='Crossing '+(index+1);
  return eye=>{group.visible=(eye.x-q.x)**2+(eye.z-q.z)**2<(low?34:54)**2};
}
const salmon=C(0xdb537e),sapphire=C(0x1c6a78),cream=C(0xffe9d2),ink=C(0x17364b),fin=C(0xda734d);
function trout(low){
  const b=new Bed(),rand=seed(6632);
  function point(t,a){
    const h=.197*(.056+sin(PI*t)**.58)*(.547+.73*t);
    return V(.721*h*cos(a),h*sin(a),t*1.127-.41);
  }
  b.sheet(low?10:16,low?11:19,(u,t)=>{
    const a=u*TAU,y=sin(a);
    const stripe=1-s(abs(y+.019),.061,.344);
    const hue=cream.clone().lerp(sapphire,s(y,-.61,.44)).lerp(salmon,stripe*.81);
    return [point(t,a),hue,s(1-t,.14,1)];
  },true);
  for(const side of [-1,1]){
    const eye=point(.876,.313);eye.x*=side;
    b.ellipse(eye,V(.053,.051,.053),cream,8,5);
    b.ellipse(eye.clone().add(V(.021*side,0,.016)),V(.046,.044,.044),ink,7,4);
    b.ellipse(eye.clone().add(V(.058*side,.016,.031)),V(.014,.014,.012),cream,5,3);
    for(let i=0;i<(low?12:27);i++){
      const t=rand(.083,.736),a=rand(.146,1.494);
      const p=point(t,a);p.x*=side;
      b.ellipse(p,V(.009,.011,.014),ink,4,3);
    }
    b.sheet(6,4,(u,v)=>{
      const edge=.222+.141*abs(2*u-1);
      const p=V(.043*side*sin(v*PI),(.041+.236*v)*(2*u-1),-.353-v*edge);
      return [p,fin.clone().lerp(salmon,v),.75+.25*v];
    });
    b.sheet(5,4,(u,v)=>{
      const p=V(side*(.089+v*.216),-.041-.092*v+.059*sin(u*PI),.351-v*.219-.159*u);
      return [p,fin.clone().lerp(cream,v*.44),.061];
    });
  }
  b.sheet(7,4,(u,v)=>[V(.006,.141+.163*v*sin(u*PI),.221-u*.47-.1*v),salmon,.14]);
  return b.geometry();
}
function migration(parent,{low},state){
  const n=low?5:9;
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.23,metalness:.12});
  material.onBeforeCompile=shader=>{
    shader.uniforms.current=state.clock;
    shader.vertexShader='attribute float growth;uniform float current;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
        transformed.x+=growth*growth*.141*sin(current*15.3+position.z*2.27);
      `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
        outgoingLight+=rim*vec3(.17,.56,.73);
        #include <opaque_fragment>`);
  };
  const swimmers=new T.InstancedMesh(trout(low),material,n);
  swimmers.name='Rainbow trout';swimmers.frustumCulled=false;parent.add(swimmers);
  const pose=new T.Matrix4(),angles=new T.Euler(),turn=new T.Quaternion(),scale=V(),p=V(),dir=V();
  function jump(i,t,show){
    const phase=t*(.482+.092*sin(i*2.4))+i*.514,frac=phase-Math.floor(phase);
    const a=i*2.399,dist=2.17+.537*sin(a);
    const u=2*frac-1,z=16.17+3.261*cos(a)-u*dist;
    const x=course(z)+1.861*sin(a)+.871*u*cos(a*3);
    const height=.723+show*(1.96+.91*sin(a*11));
    const y=waterline(z)-.673+height*(1-u*u);
    p.set(x,y,z);
    dir.set(.871*cos(a*3)-dist*(course(z+.1)-course(z-.1))*5,-2*u*height,-dist).normalize();
    turn.setFromEuler(angles.set(-Math.asin(dir.y),Math.atan2(dir.x,dir.z),.131*cos(i+t),'YXZ'));
  }
  return function tick(t,eye){
    if((eye.x+12)**2+(eye.z-15)**2>31**2){swimmers.visible=false;return}
    let count=0;
    for(let i=0;i<n;i++){
      jump(i,t,state.pulses[2].value);
      if(p.y<waterline(p.z)-.47)continue;
      pose.compose(p,turn,scale.setScalar(.849+.179*sin(2.41*i)));
      swimmers.setMatrixAt(count++,pose);
    }
    swimmers.count=count;swimmers.visible=count>0;swimmers.instanceMatrix.needsUpdate=true;
  };
}
export function crossings(parent,art,state){
  const paths=spans.map((q,i)=>bridge(parent,q,i,art.low));
  const shoal=migration(parent,art,state);
  return function tick(t,eye){
    for(const refresh of paths)refresh(eye);
    shoal(t,eye);
  };
}
