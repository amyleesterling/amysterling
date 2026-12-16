// Run with Node 24. Follow the actual soles, harness and heads through
// the approach, boarding, launch and landing, including long waits.
import assert from 'node:assert/strict';
import {T,loader,raspberry,soleTips} from './walk-probe.mjs';
const canvas=new Proxy({},{get:()=>()=>canvas});
document.createElement=()=>({getContext:()=>canvas});
const {hostess}=await import('../journey.js');
const {procession}=await import('../carriage.js');
const {pegasus}=await import('../pegasus.js');
const {sections,coachAt,framing}=await import('../processional.js');
const {PI}=Math;
const v=()=>new T.Vector3();
const flightLoader={async loadAsync(uri){
  const result=await loader.loadAsync(uri);
  result.scene.traverse(n=>{if(n.isSkinnedMesh){
    n.material.map={};n.material.normalMap={};
  }});
  return result;
}};

function monitor(pony,id){
  const mesh=pony.meshes[0],tips=soleTips(mesh,id);
  const contact=[],old=[],head=new T.Quaternion(),last=new T.Quaternion();
  const update=pony.update;
  pony.update=(t,state)=>update(t,{...state,footprint:(i,u,end)=>{contact[i]={u,on:u<=end}}});
  let start=true,slip=0,turn=0,held=0,frame,peak;
  function record(name,t,dt,down=true){
    pony.root.parent.updateWorldMatrix(true,false);
    pony.root.parent.updateMatrixWorld(true);
    pony.head.getWorldQuaternion(head);
    if(!start&&dt>0){
      const angular=last.angleTo(head)*180/(PI*dt);
      if(angular>turn){turn=angular;peak=[name,+t.toFixed(3)]}
    }
    last.copy(head);start=false;
    for(let j=0;j<4;j++){
      const p=mesh.getVertexPosition(tips[j],v()).applyMatrix4(mesh.matrixWorld);
      const {u,on}=contact[j],previous=old[j];
      // Maribel occasionally taps one forefoot when idle.
      const stance=on&&down&&Math.abs(p.y-pony.root.parent.getWorldPosition(v()).y)<.0001;
      const hold=stance&&previous?.stance&&u>=previous.u;
      const plant=hold?previous.plant:p;
      if(hold){
        held++;
        const d=plant.distanceTo(p);
        if(d>slip){slip=d;frame=[name,+t.toFixed(3),j]}
      }
      old[j]={u,stance,plant};
    }
  }
  function reset(){start=true;old.length=0}
  const report=()=>({id,held,mm:+(slip*1000).toFixed(3),frame,turn:Math.ceil(turn),peak});
  return {record,reset,report};
}

for(const hz of [9,24,60]){
  const scene=new T.Scene();
  const guide=await raspberry(loader,'maribel'),host=hostess(scene,guide,{jaw:()=>0},true);
  const maribel=monitor(guide,'Maribel');
  const ids=['dawn','dusk'],crew=await Promise.all(ids.map(id=>pegasus(flightLoader,id)));
  const pair=crew.map((p,i)=>monitor(p,ids[i]));
  const {team,pose,coach}=procession(scene,crew,true);
  const harness=team.map(({pony,collar,side})=>{
    const spine=pony.root.getObjectByName('Spine');
    assert.equal(collar.parent,spine);
    assert.equal(pony.root.getObjectByName('Coronet').parent,pony.head);
    assert.equal(pony.root.getObjectByName('Tail bow').parent.name,'Dock');
    return [-1,1].map((edge,i)=>{
      const trace=coach.getObjectByName('Trace '+side+' '+edge);
      const p=trace.geometry.attributes.position,ring=collar.children[1+i];
      return ()=>{
        const end=v().fromBufferAttribute(p,p.count-1).lerp(v().fromBufferAttribute(p,p.count-6),.5);
        return coach.localToWorld(end).distanceTo(ring.getWorldPosition(v()));
      };
    });
  }).flat();
  let clock=hz===9?103:hz===24?25:0,gap=0;
  for(const name of ['welcome','entrance','coach','board','seated','flight','arrived','step','dock','walk','doors','enter','castle','stroll','garden']){
    const length=sections[name].duration||(hz===9?1.14:hz===24?2.55:3.14),steps=Math.ceil(length*hz);
    for(let i=0;i<=steps;i++){
      const t=length*i/steps,dt=length/steps,cart=coachAt(name,t);
      clock+=dt;
      if(['entrance','coach','board','seated','flight','arrived','step','dock'].includes(name)){
        if(name==='flight'&&i>hz*6&&i<steps-hz*7){for(const f of pair)f.reset();continue}
        pose(clock,cart);
        for(const horse of pair)horse.record(name,t,dt,cart.air===0);
        for(const error of harness)gap=Math.max(gap,error());
      }
      if(['seated','flight','arrived'].includes(name)){maribel.reset();continue}
      host.update(clock,dt,name,t,framing(name,t,1.62,cart).pos);
      maribel.record(name,t,dt);
    }
  }
  const measurements=[maribel,...pair].map(m=>m.report());
  console.log(JSON.stringify({hz,gap,measurements}));
  for(const {id,held,mm,turn} of measurements){
    assert(held>=400,id+' too few planted samples');
    assert(mm<.1,id+' sliding during procession '+mm+' mm');
    assert(turn<158,id+' head turned too fast '+turn);
  }
  assert(gap<.00001,'traces slipped off their rings');
}
