// Browser console in the zoo: await import('./check_tracks.js')
import {build} from './families.js?v=sand1';
import {MathUtils,Matrix4,Vector3} from 'three';
const family=await build(3),{root}=family;
const batch=root.getObjectByName('Tracks in the sand');
const point=new Vector3(),matrix=new Matrix4();
function check(ok,what){if(!ok)throw Error(what)}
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
 const totals={},life=batch.geometry.attributes.life;
 for(let i=0;i<fps*span;i++){
   const time=i/fps;
   family.tick(time,1/fps,Infinity);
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
 console.log(mode,fps,JSON.stringify(totals));
}
try{
 await family.prepareCoast();
 test('trail',18.6,12);
 test('trail',18.6,60);
 test('walk',82,24); // Second pass exercises recycling after the sand has faded.
 test('beach',60,24);
 family.coast(false);
 check(!batch.count,'Left sand on return to forest');
}finally{family.dispose()}
