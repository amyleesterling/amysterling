import * as T from 'three';
import {Inlay} from './ornaments.js?v=opal5';
import {V,TAU,PI,sin,cos,max,min,s,pagoda as q,climb} from './court-plan.js?v=rooted57';
import {canopy,column,lantern,pinnacle,red,blue,teal,gold,stone,wine,cedar} from './court-roofs.js?v=rooted57';

function walk(group,low){
  const b=new Inlay(low);
  const stairs=(u,d=0,y=0)=>{
    const p=climb(u,d);p.y+=y;
    return p;
  };
  b.turn('stone',stone,q.x,0,q.z,[[4.39,q.h+2*q.tier-.411],[4.237,q.h+2*q.tier],[.001,q.h+2*q.tier]],48);
  b.rod('wood',wine,V(q.x,q.h-.174,q.z),V(q.x,q.h+2*q.tier-.21,q.z),2.24,2.167,18);
  b.ring('gilt',gold,q.x,q.h+2*q.tier+.014,q.z,3.61,.043,[PI/2,0,0]);
  b.cloth('wood',cedar,(u,v)=>stairs(2*v,(2*u-1)*q.half,-.216),1,167);
  b.cloth('stone',stone,(u,v)=>stairs(2*v,(2*u-1)*q.half),1,167);
  for(const k of [-1,1]){
    const d=k*q.half;
    b.cloth('wood',red,(u,v)=>stairs(2*v,d,-.317*u),1,167);
    const left=k===1?.029:0,right=k===1?2:1.831;
    const path=(t,h)=>stairs(left+t*(right-left),d,h);
    for(const h of [.29,.931]){
      b.strand('wood',red,h>.5?.096:.056,t=>path(t,h),147,6);
    }
    b.strand('gilt',gold,.041,t=>path(t,1.031),147,5);
    b.strand('gilt',gold,.031,t=>stairs(2*t,d*.91,.017),144,5);
    for(let j=0;j<=61;j++){
      const t=j/61,p=path(t,1.067);
      b.rod('wood',red,path(t,-.27),p,.104,.081,6);
      b.bead('gilt',gold,p.x,p.y,p.z,.136,.161,.136,null,6);
      if(j%5===0){
        b.rod('wood',wine,path(t,-.167),V(p.x,q.h-.094,p.z),.127,.184,8);
      }
    }
  }
  for(let j=0;j<=67;j++){
    const u=j/33.5;
    b.rod('wood',0x77513a,stairs(u,-q.half,.003),stairs(u,q.half,.003),.021,.021,4);
  }
  b.finish(group,false).name='Spiral gallery';
}
function structure(group,low){
  const b=new Inlay(low);
  for(let tier=0;tier<=2;tier++){
    const r=19.413-tier*q.run,inner=tier===2?.361:r-8.161;
    const y=q.h+8.67+tier*q.tier,top=tier===2;
    canopy(b,{x:q.x,z:q.z,y,r,inner,high:top?5.61:2.911,shade:tier===1?blue:teal,low});
    for(let j=0;j<8;j++){
      const a=TAU*(j+.5)/8;
      const at=(d,h)=>V(q.x+d*sin(a),h,q.z+d*cos(a));
      const col=at(r-2.353,0);
      const start=tier===0?q.h-.161:y-q.tier+2.619;
      column(b,col.x,col.z,start,y+.32,tier===0?.413:.359);
      const arm=at(r-.36,y+.631),support=at(r-2.353,y-1.343);
      b.rod('wood',red,support,arm,.131,.19,6);
      b.rod('gilt',gold,support.clone().add(V(0,-.17,0)),arm.clone().add(V(0,-.17,0)),.043,.064,6);
      const next=a+TAU/8;
      const rail=V(q.x+(r-2.353)*sin(next),y-.147,q.z+(r-2.353)*cos(next));
      b.rod('wood',wine,at(r-2.353,y-.147),rail,.28,.28,8);
    }
    if(top)pinnacle(b,q.x,y+5.69,q.z);
  }
  b.finish(group,false).name='Three jade roofs';
}
function chime(group,low){
  const top=q.h+2*q.tier,beam=top+5.261;
  const frame=new Inlay(low);
  for(const k of [-1,1]){
    column(frame,q.x+k*2.34,q.z,top,beam,.241);
    lantern(frame,q.x+k*1.751,beam-1.24,q.z,.277,true);
  }
  frame.block('wood',wine,q.x,beam,q.z,6.13,.377,.57);
  frame.block('gilt',gold,q.x,beam+.26,q.z,6.28,.121,.64);
  frame.finish(group,false);
  const bell=new Inlay(low);
  bell.ring('gilt',gold,0,-.316,0,.323,.083);
  bell.turn('gilt',0xa48242,0,0,0,[[1.177,-3.73],[1.174,-3.49],[.967,-3.247],[.813,-1.13],
    [.741,-.817],[.457,-.616],[.001,-.576]],low?20:36);
  for(const [y,r] of [[-3.713,1.16],[-3.417,1.113],[-3.164,.961],[-1.613,.861],[-1.11,.813]]){
    bell.ring('gilt',gold,0,y,0,r,.063,[PI/2,0,0]);
  }
  for(let j=0;j<12;j++){
    const a=TAU*j/12;
    bell.gem(teal,.922*sin(a),-2.374,.922*cos(a),.187,.471,.121,[0,a,0]);
  }
  bell.rod('wood',cedar,V(0,-1.316,0),V(0,-3.74,0),.094);
  bell.bead('gilt',gold,0,-3.843,0,.339);
  const m=bell.finish(group,false);m.position.set(q.x,beam,q.z);m.name='Temple bell';return m;
}

export function pagoda(root,art,state){
  const group=new T.Group();group.name='Vermilion Pagoda';root.add(group);
  structure(group,art.low);walk(group,art.low);
  const bell=chime(group,art.low),p=bell.position.clone().add(V(0,-2.37,0));
  const pulse=new T.InstancedMesh(new T.TorusGeometry(1,.006,5,72),new T.MeshBasicMaterial({
    color:0xffe299,transparent:true,opacity:.76,depthWrite:false
  }),5);
  pulse.name='Echo of the bell';pulse.frustumCulled=false;group.add(pulse);
  const matrix=new T.Matrix4(),scale=V();
  let tapped=-100;
  function tick(t,eye){
    group.visible=(eye.x-q.x)**2+(eye.z-q.z)**2<(art.low?76:98)**2;
    if(!group.visible)return;
    const age=min(t-tapped,state.ages[1]);
    const light=max(1-s(t-tapped,3,6),state.pulses[1].value);
    bell.rotation.z=.019*sin(t*.61)+.311*light*sin(age*2.81);
    pulse.visible=light>.003;
    if(pulse.visible){
      for(let j=0;j<5;j++){
        const u=(age*.26+.2*j)%1,d=1.341+18.11*u;
        matrix.makeRotationX(PI/2).scale(scale.set(d,d,d*.53)).setPosition(q.x,p.y+7*u,q.z);
        pulse.setMatrixAt(j,matrix);
      }
      pulse.material.opacity=.43*light;pulse.instanceMatrix.needsUpdate=true;
    }
  }
  function touch(ray,t){
    if(!group.visible||ray.ray.origin.distanceTo(p)>8||ray.ray.distanceSqToPoint(p)>1.261**2)return;
    tapped=t;
    return {at:p.clone(),hz:220,notes:[1,1.5,2],text:'The tower bell echoes across the garden.'};
  }
  return {tick,touch};
}
