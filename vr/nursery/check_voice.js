// Verify the live rigs, the greeting and all three answering chicks.
// Browser console, from the safari, await import('./check_voice.js')
import {build} from './families.js?v=herd1';
import {Vector3} from 'three';
const scene=await build(3),members=['Amber','Cinnamon','Pepper','Honey','Cobalt'];
const heads=members.map(n=>scene.root.getObjectByName(n).getObjectByName('Skull'));
const jaws=[0,4].map(j=>scene.root.getObjectByName(members[j]).getObjectByName('Jaw'));
const where=new Vector3();
function check(v,s){if(!v)throw Error(s)}
function listen(mode,length,expected,reply=false){
 const shore=mode!=='nest';
 scene.coast(shore);scene.arrive(0);
 if(mode==='walk'||mode==='trail')scene.excursion(mode,0);
 let open=0;
 const count=new Map();
 for(let j=0;j<length*24;j++){
   const t=j/24;
   if(reply&&j===34)scene.chirp(t);
   scene.tick(t,1/24,t-.7);
   scene.root.updateMatrixWorld(true);
   for(const voice of scene.voices){
     const k=heads.indexOf(voice.key);
     check(k>=0&&voice.clip,'Unexpected voice');
     check(voice.pos.distanceTo(voice.key.getWorldPosition(where))<.05,'Source detached at '+t);
     check(!shore||k!==3,'Hatchling at sea');
     check(voice.age>=0&&voice.rate>0&&voice.gain>0,'Broken clock');
     count.set(voice.clip,(count.get(voice.clip)??0)+1);
   }
   for(const [i,b] of jaws.entries()){
     if(i===1&&!scene.root.getObjectByName('Cobalt').visible)continue;
     const angle=2*Math.acos(Math.min(1,Math.abs(b.quaternion.w)));
     if(angle<.004)continue;
     check(scene.voices.some(v=>v.key===heads[i?4:0]),members[i?4:0]+' is silent at '+mode+' '+t);
     open++;
   }
 }
 console.log(mode,open,'speaking frames',Object.fromEntries(count));
 check(expected.every(n=>count.has(n)),mode+' missed a call');
}
try{
 listen('nest',16,['cinnamon','pepper','honey','greet','croon']);
 listen('nest',6,['greet','pepper','cinnamon','honey'],true);
 listen('beach',61,['cinnamon','pepper','croon','amber','cobalt']);
 listen('walk',42,['cinnamon','pepper']);
 listen('trail',16,['cinnamon','pepper']);
}finally{scene.dispose()}
console.log('T. rex family voices passed.');
