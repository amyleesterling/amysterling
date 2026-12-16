// Browser console in the zoo: await import('./check_triceratops.js')
import {build} from './families.js?v=sand1';
import {duration} from './chorus.js?v=herd1';
import {Vector3} from 'three';
const family=await build(2),p=new Vector3();
function check(ok,why){if(!ok)throw Error(why)}
function hear(time,expected){
 family.tick(time,.05,Infinity);
 const clips=[];
 for(const v of family.voices){
   if(v.sound)continue;
   clips.push(v.clip);
   check(v.gain>0&&v.rate>0&&v.age>=0&&v.age<duration[v.clip],'Bad clock or mix');
   check(v.key.name==='Skull'&&v.pos.distanceTo(v.key.getWorldPosition(p))<.001,'Detached call');
 }
 check(clips.join(',')===expected,'At '+time+' expected '+expected+' heard '+clips);
}
try{
 family.arrive(0);
 hear(.55,'coo');hear(1.51,'frill');hear(3.61,'coo');hear(4.85,'');
 hear(5.76,'frill');hear(7.25,'coo');
 family.chirp(8);hear(8.44,'coo');hear(9.37,'frill');
 hear(15.64,'coo');hear(19.94,'frill');
 family.settle(30);hear(30.97,'coo');hear(33.21,'frill');
 family.arrive(41);hear(41.55,'coo');
 console.log('Triceratops greeting, nose rub, grazing, chirp, close-up and replay passed.');
}finally{family.dispose?.()}
