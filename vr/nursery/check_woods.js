// Browser smoke tests for the tree encounters using the real rigs.
import {Vector3,Box3,Raycaster} from 'three';
import {build} from './families.js?v=lagoon1';
import {roadZ} from './route.js?v=scale1';
import {seatHeight} from './seating.js?v=lagoon1';

const v=new Vector3(),assert=(ok,message)=>{if(!ok)throw Error(message)};
for(const id of [6,9]){
 const scene=await build(id),root=scene.root;
 const cast=root.children.filter(a=>a.getObjectByName('Skull'));
 const eye=new Vector3(0,seatHeight,roadZ(id));
 const pose=t=>{scene.tick(t,.025,t,eye);root.updateMatrixWorld(true)};
 scene.arrive(0);
 try{
   if(id===6){
     const tree=root.getObjectByName('Snag'),top=tree.getObjectByName('Fracture');
     const skin=cast[0].getObjectByProperty('isSkinnedMesh',true);
     const p=skin.geometry.attributes.position,club=[];
     for(let j=0;j<p.count;j++)if(p.getZ(j)<-1.28)club.push(j);
     function distance(){
       let d=Infinity;
       for(const j of club){
         tree.worldToLocal(skin.getVertexPosition(j,v).applyMatrix4(skin.matrixWorld));
         d=Math.min(d,Math.hypot(v.x,v.z)-.215);
       }
       return d;
     }
     const sounds=[];
     for(let k=0;k<=340;k++){
       pose(k/40);
       for(const v of scene.voices)if(v.sound)sounds.push(v.sound);
       if(k===197)assert(distance()>1,'short backswing');
       if(k===208)assert(Math.abs(distance())<.025&&sounds[0]==='crack','club misses bark');
       if(k===225)assert(distance()>.38,'no rebound');
     }
     assert(sounds.join('/')==='crack/fall','incorrect audio '+sounds.join('/'));
     const floor=new Box3().setFromObject(top,true).min.y;
     assert(Math.abs(floor)<.065,'tree landing '+floor);
     scene.arrive(9);pose(9.04);
     assert(top.rotation.x===0&&!tree.getObjectByName('Wood splinters').visible,'replay did not reset');
   }else{
     const tree=root.getObjectByName('Refuge'),ray=new Raycaster(),d=new Vector3();
     function visible(actor){
       actor.getObjectByName('Skull').getWorldPosition(v);
       d.copy(v).sub(eye);ray.far=d.length();
       ray.set(eye,d.normalize());
       return !ray.intersectObject(tree,true).length;
     }
     const count=()=>cast.filter(visible).length;
     pose(0);assert(count()===5,'family not in view');
     pose(6);assert(!count(),'someone still visible behind trunk');
     pose(7.8);assert(visible(cast[1])&&!visible(cast[2]),'wrong peek order');
     pose(9.5);assert(!visible(cast[1])&&visible(cast[2]),'no second peek');
     let nearest=Infinity;
     for(let j=0;j<600;j++){
       pose(j/25);
       for(let i=1;i<cast.length;i++)for(let k=i+1;k<cast.length;k++)
         nearest=Math.min(nearest,cast[i].position.distanceTo(cast[k].position));
     }
     assert(nearest>.235,'crowded chicks '+nearest);
   }
 }finally{scene.dispose?.()}
}
