// Test both tessellation levels with the actual carriage geometry.
// Rotating the stairs about Z makes their height depend only on X and Y.
import assert from 'node:assert/strict';
import {T} from './walk-probe.mjs';
const canvas=new Proxy({},{get:()=>()=>canvas});
document.createElement=()=>({getContext:()=>canvas});
const {carriage}=await import('../opal-coach.js');

function extremes(object,axis){
  let lo=Infinity,hi=-Infinity;
  object.traverse(child=>{
    if(!child.isMesh)return;
    const p=child.geometry.getAttribute('position'),m=child.matrixWorld.elements;
    for(let i=0;i<p.count;i++){
      const a=m[axis]*p.getX(i)+m[axis+4]*p.getY(i)+m[axis+8]*p.getZ(i)+m[axis+12];
      lo=Math.min(lo,a);hi=Math.max(hi,a);
    }
  });
  return [lo,hi];
}

for(const low of [false,true]){
  const root=new T.Group(),pose=carriage(root,low);
  const stairs=root.getObjectByName('Retractable steps');
  const door=root.getObjectByName('Royal door hinge');
  root.updateMatrixWorld(true);
  const [sill]=extremes(door,1); // The door swings on a vertical hinge.
  let clearance=Infinity,gap=Infinity;
  for(let i=0;i<=180;i++){
    pose(0,0,0,i/180,0);
    stairs.updateMatrixWorld(true);
    const [bottom,top]=extremes(stairs,1);
    clearance=Math.min(clearance,bottom);
    gap=Math.min(gap,sill-top);
    if(i===0){
      const [left,right]=extremes(stairs,0);
      assert.ok(left>-.81&&right<.81&&top<.41,`Stowed stairs outside the undercarriage at ${left}, ${right}, ${top}`);
    }
  }
  assert.ok(gap>.045,'The door touches a stair fitting');
  assert.ok(clearance>.01,'A tread or a fitting sinks into the ground');
  console.log(low?'Compact':'Full', 'ground and door clearances in mm',
    Math.floor(clearance*1000),Math.floor(gap*1000));
}
