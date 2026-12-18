// Browser console in the zoo: await import('./check_tracks.js')
import {build} from './families.js?v=cove1';
import {MathUtils,Matrix4,Vector3} from 'three';
import {walkSeat,walkSeconds,openSand} from './promenade.js?v=cove1';
const family=await build(3),{root}=family;
const batch=root.getObjectByName('Tracks in the sand');
const point=new Vector3(),matrix=new Matrix4();
function check(ok,what){if(!ok)throw Error(what)}
function checkBed(clear,inZone=()=>true){
 const sand=root.getObjectByName('Amber Coast sand').geometry;
 const {position,compression,recovery}=sand.attributes;
 check(sand.drawRange.count<=sand.index.count,'Sand surface exceeded the pool');
 let depth=0,rim=0,slopes=0;
 for(let i=0;i<compression.count;i++){
   const y=compression.getY(i);
   if(!Number.isFinite(y))throw Error('Invalid sand surface');
   if(!y||!inZone(position.getX(i),position.getZ(i),recovery.getX(i)))continue;
   depth=Math.min(depth,y);rim=Math.max(rim,y);
   if(Math.abs(compression.getX(i))+Math.abs(compression.getZ(i))>.01)slopes++;
   const decay=recovery.getY(i);
   check(decay>=1/36.01&&decay<1/6.99,'Sand recovery outside 7–36 seconds');
 }
 if(clear)check(depth===0&&rim===0,'Sand was still compressed on return');
 else check(depth<-.023&&depth>=-.059&&rim>.001&&slopes>14,'Missing foot depression or damp sand rim');
}
function test(mode,span,fps){
 const stamped=new Map(),feet=[];
 for(const name of ['Amber','Pepper','Cinnamon','Cobalt']){
   const actor=root.getObjectByName(name);
   for(const side of ['L','R']){
     const foot=actor.getObjectByName('Hind'+side+'Foot');
     feet.push({foot,actor,name,side,point:new Vector3()});
   }
 }
 family.coast(false);family.coast(true);family.arrive(0);
 if(mode!=='beach')family.excursion(mode,0);
 check(!batch.count,'Old tracks on a new visit');
 checkBed(true);
 const totals={},life=batch.geometry.attributes.life;
 const sand=root.getObjectByName('Amber Coast sand').geometry,base=sand.drawRange.count;
 const seat=new Vector3();
 for(let i=0;i<fps*span;i++){
   const time=i/fps;
   family.tick(time,1/fps,Infinity);
   if(mode==='walk'){
     check(openSand(walkSeat(time,seat)),'Cannot step off at '+time);
     check(sand.drawRange.count<sand.index.count,'Out of free patches at '+time);
     if(time%walkSeconds===34)checkBed(false,(x,z,t)=>x< -30&&t>time-10);
     if(time%walkSeconds===66)checkBed(false,(x,z,t)=>z>12&&x< -13&&t>time-10);
   }
   if(mode==='trail'&&time===8)checkBed(false,(x,z)=>z>9);
   for(const p of feet)if(p.actor.visible)root.worldToLocal(p.foot.getWorldPosition(p.point));
   for(let n=0;n<batch.count;n++){
     const recent=life.getX(n);
     batch.getMatrixAt(n,matrix);
     const prior=stamped.get(n);
     if(prior?.time===recent){
       check(prior.matrix.equals(matrix),'Sliding footprint');
       continue;
     }
     if(prior){
       const dry=MathUtils.smoothstep(prior.matrix.elements[14],-3.55,-1.52);
       check(recent-prior.time>=7+29*dry-.001,'Visible print replaced at '+time+'s in '+mode);
     }
     stamped.set(n,{time:recent,matrix:matrix.clone()});
     point.setFromMatrixPosition(matrix);
     check(point.z>=-3.5&&Math.abs(point.y-.001)<.0001,'Track off sand');
     const size=Math.hypot(matrix.elements[0],matrix.elements[2]);
     const f=feet.filter(p=>p.actor.visible&&(size>1)===(p.name==='Amber'||p.name==='Cobalt'))
       .sort((a,b)=>a.point.distanceToSquared(point)-b.point.distanceToSquared(point))[0];
     check(f&&f.point.distanceTo(point)<size*.49,'Floating or incorrectly scaled impression');
     const who=f.name+f.side;
     totals[who]=(totals[who]??0)+1;
   }
 }
 for(const name of ['Amber','Cinnamon','Pepper',...mode==='beach'?['Cobalt']:[]]){
   for(const side of ['L','R'])check(totals[name+side]>=4,'Missing steps for '+name+side+' in '+mode);
 }
 check(batch.count<=batch.instanceMatrix.count,'Unbounded tracks');
 checkBed(false);
 family.coast(false);
 check(sand.drawRange.count===base,'Sand triangles remained after exit');
 checkBed(true);
 console.log(mode,fps,JSON.stringify(totals));
}
try{
 await family.prepareCoast();
 test('trail',18.6,12);
 test('trail',18.6,60);
 test('walk',196,24); // Second pass exercises recycling after the sand has faded.
 test('beach',60,24);
 family.coast(false);
 checkBed(true);
 check(!batch.count,'Left sand on return to forest');
}finally{family.dispose()}
