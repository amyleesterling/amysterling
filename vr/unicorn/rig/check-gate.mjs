// Inspect built geometry, including the trim and door furniture. Run on
// both mesh budgets and sample the actual arc used in the walk-in shot.
import assert from 'node:assert/strict';
import {T} from './walk-probe.mjs';
import {gateHalf,wallHalf,hingeX,archY,swing,urns,cherries,borders,lanterns,towers,courses} from '../gate-plan.js';
const c=new Proxy({},{get:()=>()=>c});
document.createElement=()=>({getContext:()=>c});
const {doorsAt,portico}=await import('../gate-craft.js');
const {gateZ}=await import('../estate-plan.js');
const {apronBeds,gateGarden}=await import('../palace-roses.js');
const {Inlay}=await import('../ornaments.js');
const {palaceFloor}=await import('../palace.js');
const {sin,cos,hypot,abs}=Math;

for(const low of [false,true]){
  const g=new T.Group(),cut=new Inlay(low);
  portico(cut,gateZ,1);cut.finish(g);
  const {stems,blossoms}=apronBeds(g,low);
  gateGarden(g,low);
  assert.equal(stems.length,4);
  for(const [x,y,z] of blossoms){
    assert.equal(palaceFloor(x,z,1),null,'walking through a flower bed');
    assert(y>.08&&y<.12,'stem misses soil');
  }
  let blades=0;
  g.traverse(m=>{
    if(!m.isMesh)return;
    const a=m.geometry.attributes;
    for(const key of ['position','normal'])assert(a[key].array.every(Number.isFinite),key+' in planted entrance');
    if(m.material.customProgramCacheKey().startsWith('rose-')){
      assert.equal(a.uv.count,a.position.count,'missing petal coordinates');
      assert(a.uv.array.every(x=>x>=-1&&x<=1),'bad petal coordinates');
      blades+=m.count;
    }
  });
  assert.equal(blades,2*(2*(22+31)+6*15),'lost flower or leaf spray');
  const doors=doorsAt(g,low,gateZ);
  let clearance=1,walk=8,meet=1,bottom=1,floorGap=1,stop=1,checks=0;
  for(const [j,door] of doors.entries()){
    const side=j?1:-1;
    const p=door.position;
    for(let step=0;step<=100;step++){
      const a=-side*step*swing*.01,cs=cos(a),sn=sin(a);
      for(const m of door.children){
        const pos=m.geometry.attributes.position;
        for(let i=0;i<pos.count;i++){
          const X=pos.getX(i),Y=pos.getY(i),Z=pos.getZ(i);
          const x=p.x+cs*X+sn*Z,z=p.z+cs*Z-sn*X;
          const depth=gateZ-z-wallHalf;
          // A sample that extends in front of the inner wall must fit
          // comfortably below the underside of its carved stone arch.
          const under=archY(Math.min(abs(x)/gateHalf,1))-Y;
          const fit=Math.min(gateHalf-abs(x),under);
          clearance=Math.min(clearance,Math.max(depth,fit));
          bottom=Math.min(bottom,Y);
          // Full runner height at the inner edge, inlay everywhere else.
          // Both strips continue below the moving door at the threshold.
          floorGap=Math.min(floorGap,Y-(abs(x)<1.673?.036:.011));
          // Use the outer edge of the widest gold ring on the stop.
          if(Y<.88)stop=Math.min(stop,hypot(abs(x)-3.035,z-gateZ+.68)-.201);
          meet=Math.min(meet,x*side);
          if(step===100&&Y<2.42)walk=Math.min(abs(x),walk);
          checks++;
        }
      }
    }
  }
  console.log({low,checks,clearance,walk,meet,bottom,stop,floorGap});
  assert(floorGap>.01,'leaf catches the carpet or the inlay');
  assert(stop>.012,'hinge or gilding strikes the stop');
  assert(clearance>.08,'panel hits the stone arch');
  assert(bottom>.03,'leaf drags on marble');
  assert(meet>=-.00001,'leaves cross the meeting line');
  assert(walk>2.39&&walk<hingeX,'handles obstruct a guest');
}
// Tapered tower lights used to be bisected at the intersection of the
// cylindrical turret with the rectangular portal. Test the full bezel.
for(const [X,,Z,yaw] of towers.slice(0,2)){
  // Six mouldings step around each pier. The end of every rail must
  // actually enter the tower, with at least 5 cm to spare.
  for(const [,radius] of courses){
    assert(hypot(abs(X)-6.94,Z-gateZ-wallHalf-.116)<radius-.05);
  }
  for(const [r,h,w] of lanterns){
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5+yaw;
      let near=100,far=-100;
      for(let i=0;i<=200;i++)for(const depth of [.031,.068,.118]){
        const x=w*1.098*(i/100-1),rad=r+depth;
        const x1=X+rad*sin(a)+x*cos(a),z1=Z+rad*cos(a)-x*sin(a);
        const gap=Math.max(abs(x1)-6.38,abs(z1-gateZ)-wallHalf);
        near=Math.min(near,gap);far=Math.max(far,gap);
      }
      assert(near>=0||far<=0,JSON.stringify({X,h,j,near,far}));
    }
  }
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5+yaw;
    const gaps=[];
    for(const u of [-.15,0,.15])for(const r of [2.437,2.635]){
      const x=abs(X+r*sin(a)+u*cos(a)),z=Z+r*cos(a)-u*sin(a);
      const wall=Math.max(x-6.38,abs(z-gateZ)-wallHalf);
      const pier=Math.max(abs(x-5.338)-.43,z-gateZ-wallHalf-.411,gateZ+wallHalf-.07-z);
      gaps.push(Math.min(wall,pier));
    }
    assert(Math.min(...gaps)>=0||Math.max(...gaps)<=0,'cropped jewel at '+X+' '+j);
  }
}
// Test the central avenue, both side paths to the edge and each clearance.
for(let z=-37;z< -7.9;z+=.047)for(let x=-2.28;x<=2.28;x+=.237)
  assert.equal(palaceFloor(x,z,1),0,'blocked passage');
for(const k of [-1,1]){
  // The turn off the carpet and the last few steps to the edge should
  // have at least a full metre of clear ground at the narrowest point.
  for(let v=-11.23;v<=-10.2;v+=.033)for(let u=0;u<11.1;u+=.027)
    assert.equal(palaceFloor(u*k,v,1),0,'blocked overlook');
  for(const [z] of urns)assert.equal(palaceFloor(3.835*k,z,1),null);
  for(const [x,z] of [...cherries,...borders])assert.equal(palaceFloor(x*k,z,1),null);
}
assert.equal(palaceFloor(0,gateZ-.63,.7),null);
assert.equal(palaceFloor(2.45,gateZ-3.19,1),null);
console.log('Both gate leaves clear, 40 front tower lights intact and both overlooks accessible.');
