import {stations} from './reserve.js?v=deep1';
// Exercise the real raycaster without requiring a headset or a WebGL context.
// From the safari page console, run await import('./check_cockpit.js?v=herb1').
import * as T from 'three';
import {cockpit} from './cockpit.js?v=dash2';

const V=(...v)=>new T.Vector3(...v);
const equal=(actual,want)=>{
 if(actual!==want)throw new Error('Received '+actual+' instead of '+want);
};
const main=['guide','sound','explore','follow','back','next'];
const extra=['jeep','baby','side','river','chirp','walk','call','rest','swim','visit','motion','explore'];
const session=new T.EventDispatcher();
let exits=0,turn=0;
session.end=async()=>{exits++};
session.visibilityState='visible';
const controller=[new T.Group(),new T.Group()],hands=[new T.Group(),new T.Group()];
const pose={position:V(.3,-.05,.2),quaternion:new T.Quaternion()};
const xr=Object.assign(new T.EventDispatcher(),{
 isPresenting:true,getSession:()=>session,getCamera:()=>pose,
 getController:i=>controller[i],getHand:i=>hands[i]
});
const rig=new T.Group();
rig.position.set(8,1.93,-78);rig.rotation.y=-.64;
const hits=[];
const dash=cockpit({xr},rig,k=>hits.push(k),()=>V(3,0,-77),()=>hits.push('teleport'));
const [consoleRoot]=rig.children,panel=consoleRoot.children[0];
for(const face of [panel,rig.getObjectByName('Choices')]){
 const glow=face.getObjectByName('Projected light');
 const pos=face.geometry.attributes.position;
 equal(glow.position.z<0,true);
 equal(pos.getZ(0)>pos.getZ(Math.floor(pos.count/4))+.01,true);
 // Extra optical surfaces may not steal presses from the reading plane.
 equal(new T.Raycaster(V(0,0,1),V(0,0,-1)).intersectObject(glow).length,0);
}
const tick=()=>dash.tick(turn+=500);
const menu=keys=>{
 xr.dispatchEvent({type:'sessionstart'});
 dash.set('Tyrannosaurus rex',keys.map(key=>[key,key]));
 tick();
};
function aim(x,y,i=0){
 const c=controller[i];
 c.position.copy(pose.position).add(V(i?.19:-.18,-.31,-.18));
 const q=V((x-.5)*1.5,(.5-y)*.5625,0);
 panel.localToWorld(q);rig.worldToLocal(q);
 c.quaternion.setFromUnitVectors(V(0,0,-1),q.sub(c.position).normalize());
 tick();
}
function trigger(i=0){
 for(const type of ['selectstart','select','selectend'])controller[i].dispatchEvent({type});
}
for(const keys of [main,extra]){
 const lines=keys===main?2:3;
 for(let i=0;i<keys.length;i++){
   const h=i%2;
   menu(keys);aim((i%6+.5)/6,(1.5+Math.floor(i/6))/lines,h);
   trigger(h);equal(hits.length,1);equal(hits.pop(),keys[i]);
 }
}
// Station numbers on the actual park canvas share the ray space of
// the dashboard, even while the Jeep is turned towards the animals.
for(const [index,[x,y]] of stations.entries()){
 const side=index%2,c=controller[side];
 menu(['prevPin','nextPin','goPin','closeMap']);
 dash.showMap(index,6);
 const plane=consoleRoot.getObjectByName('Jeep route');
 tick();
 const pin=plane.localToWorld(V((x/100-.5)*1.56,(.5-y/100)*1.04,0));
 c.position.copy(pose.position).add(V(side?.19:-.18,-.31,-.18));
 c.quaternion.setFromUnitVectors(V(0,0,-1),rig.worldToLocal(pin).sub(c.position).normalize());
 tick();trigger(side);equal(hits.pop(),'station'+index);
}
menu(main);
aim(.92,.75);
hands[0].joints={'index-finger-tip':{visible:true},'thumb-tip':{visible:true}};
hands[0].dispatchEvent({type:'pinchstart'});
aim(.041,.75);
trigger();hands[0].dispatchEvent({type:'pinchend'});
equal(hits.length,1);equal(hits.pop(),'guide');
menu(main);aim(.2,.49);trigger();equal(hits.length,0);
menu(main);aim(.4,1.02);trigger();equal(hits.length,0);
menu(main);aim(.744,.75);controller[0].quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),-.014));
trigger();equal(hits.pop(),'back');
for(const keys of [main,extra,[]]){
 menu(keys);
 if(keys===main)dash.guide({id:3,title:'Tyrannosaurus rex',place:'USA',period:'Late Cretaceous',date:'66 million years ago',diet:'Meat',movement:'Walked',fossil:'Jaw',age:66});
 aim(.92,keys===extra?.17:keys===main?.25:.5,1);trigger(1);
}
equal(exits,3);
menu([]);
dash.boarding('Baby Dinosaur Zoo','Finding Stegosaurus…',false,false);
tick();equal(!!consoleRoot.getObjectByName('Zoo entrance'),true);
dash.boarding('Baby Dinosaur Zoo','Check your connection',true,true);
aim(.42,.75);session.visibilityState='visible-blurred';trigger();
controller[0].dispatchEvent({type:'squeeze'});
equal(hits.length,0);session.visibilityState='visible';
tick();trigger();equal(hits.pop(),'retry');
dash.boarded();equal(!!consoleRoot.getObjectByName('Zoo entrance'),false);
menu([]);
const goal=panel.localToWorld(V(.56,0,0));
const direction=rig.worldToLocal(goal).sub(pose.position).normalize();
pose.quaternion.setFromUnitVectors(V(0,0,-1),direction);
for(let i=0;i<4;i++)tick();
equal(exits,3);
session.visibilityState='visible-blurred';tick();
session.visibilityState='visible';
for(let i=0;i<4;i++)tick();
equal(exits,3);tick();equal(exits,4);
menu(main);
for(const c of controller)c.dispatchEvent({type:'squeezestart'});
await new Promise(resolve=>setTimeout(resolve,1250));
equal(exits,5);
xr.isPresenting=false;xr.dispatchEvent({type:'sessionend'});tick();
equal(panel.visible,false);equal(dash.reading,false);
console.log('Passed all station markers, both hands, both menus, pinch, tile borders, guide, loading, gaze, grips and exit.');
