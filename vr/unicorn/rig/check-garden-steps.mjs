// Measure Maribel's actual skinned toecaps in every planted frame.
// Exercise both terrain grids, the bridge ramps and full pivots at stops.
import assert from 'node:assert/strict';
import {T,raspberry,loader,soleTips} from './walk-probe.mjs';
const {maribelSteps}=await import('../garden-steps.js');
const {strolls,strollAt}=await import('../garden-walk.js');
const {gardenStory}=await import('../garden-story.js');

// Include two mid-show departures and a full turn back to camera.
// Sample the same state transitions as the buttons on the garden walk.
function lookout(stop,aspect){
  const story=gardenStory('clouds',false);
  let advancing=false,last=0;
  return {seconds:stop+6,pose(t){
    if(t<=stop)return story.pose(aspect,false,{duet:true,age:t});
    if(!advancing){
      const {watch}=story.pose(aspect,false,{duet:true,age:stop});
      story.advance(false,watch);
      advancing=true;last=stop;
    }
    story.update(t-last);last=t;
    return story.pose(aspect);
  }};
}

const origin=new T.Vector3(0,34,-222),point=new T.Vector3();
const pony=await raspberry(loader,'maribel'),mesh=pony.meshes[0];
const tips=soleTips(mesh,'maribel');
const pivot=new T.Group();pivot.add(pony.root);
const touches=[],last=tips.map(()=>({down:false,pos:new T.Vector3()}));
const footprint=(i,phase,contact)=>{touches[i]=phase<=contact};
for(const [low,rate] of [[false,30],[true,13]]){
  const solver=maribelSteps(pony,pivot,origin,low);
  let contacts=0,frames=0,planted=0,clock=0;
  for(const h of last)h.down=false;
  const worst={};
  const aspect=low?.48:1.67;
  const cases=[...strolls,...[1.78,6.7,39.6].map(t=>lookout(t,aspect))];
  for(const [i,leg] of cases.entries()){
    if(leg.pose)for(const h of last)h.down=false;
    const check=(key,d,t)=>{
      if(!(worst[key]?.value>=d))worst[key]={value:d,leg:i,t};
    };
    for(let j=0;j<=Math.ceil(leg.seconds*rate);j++){
      const t=Math.min(j/rate,leg.seconds);
      const dt=j?t-(j-1)/rate:0;clock+=dt;
      const pose=leg.pose?leg.pose(t):strollAt(i,t,aspect);
      const state=solver.apply(pose,dt);
      pony.update(clock,{...state,footprint});
      pivot.updateMatrixWorld(true);
      frames++;
      for(const [k,vertex] of tips.entries()){
        mesh.getVertexPosition(vertex,point).applyMatrix4(mesh.matrixWorld);
        const floor=solver.terrain(point.x,point.z);
        assert(Number.isFinite(floor+point.y));
        const mm=(point.y-floor)*1000;
        const h=last[k];
        check('sink',-mm,t);
        if(touches[k]){
          planted++;
          check('float',mm,t);
          if(h.down){
            check('slip',h.pos.distanceTo(point)*1000,t);
            contacts++;
          }
          h.pos.copy(point);
        }
        h.down=touches[k];
      }
    }
  }
  for(const key of Object.keys(worst)){
    const v=worst[key];v.value=+v.value.toFixed(3);v.t=+v.t.toFixed(3);
  }
  console.log({low,rate,frames,planted,contacts,worst});
  assert(contacts>frames&&planted>frames*1.8);
  assert(worst.slip.value<.1,'planted hoof slip (mm)');
  assert(worst.sink.value<16&&worst.float.value<16,'sole clearance (mm)');
}
