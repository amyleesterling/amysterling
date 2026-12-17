// Run with the other nursery browser checks. No XR permissions or special device needed.
import * as T from 'three';
import {cockpit} from './cockpit.js?v=dash2';
import {dashboard} from './dashboard.js?v=dash2';
import {helm} from './helm.js?v=holo1';
import {recording} from './name-guide.js?v=holo1';
import {homeRow,fieldMenu} from './field-menu.js?v=holo1';
const v=(...p)=>new T.Vector3(...p),ok=(b,msg)=>{if(!b)throw Error(msg)};
const scene=new T.Scene(),rig=new T.Group(),car=new T.Group();
scene.add(rig,car);
rig.position.set(1,1.25,1);
const hand=new T.Group(),left=new T.Group(),right=new T.Group(),eye=new T.Group();
const xr=Object.assign(new T.EventDispatcher(),{
 isPresenting:true,getSession:()=>({visibilityState:'visible'}),getCamera:()=>eye,
 getController:i=>[left,right][i],getHand:i=>i?new T.Group():hand
});
const hits=[],panel=cockpit({xr},rig,key=>hits.push(key),()=>v(),()=>hits.push('teleport'));
const sheet=fieldMenu('openNext',{next:'Velociraptor'});
ok(homeRow.map(x=>x[1]).join()==='Next,Map,Guide,More'&&sheet.primary==='drive','menu order');
panel.set('Tyrannosaurus rex',homeRow,{sheet});panel.tick();
const stand=rig.children.find(s=>s.getObjectByName('Survey stake'));
const choose=stand.getObjectByName('Choices');
function point(c,target){c.quaternion.setFromUnitVectors(v(0,0,-1),rig.worldToLocal(target.clone()).sub(c.position).normalize());panel.tick()}
point(left,choose.localToWorld(v(-.5,-.095,0)));left.dispatchEvent({type:'selectstart'});
ok(hits.join()==='drive','manual Drive');
panel.set('Tyrannosaurus rex',homeRow);panel.anchor('sand');panel.tick();
const position=stand.position.clone();
rig.position.x+=1.64;eye.rotation.y=1;panel.tick();
ok(stand.parent===scene&&position.distanceTo(stand.position)<.0001,'panel followed the viewer');
hand.joints={};
function pose(fist,p){
 for(const k of ['wrist','middle-finger-phalanx-proximal','pinky-finger-tip','index-finger-tip','middle-finger-tip','ring-finger-tip']){
   const joint=hand.joints[k]??=new T.Group();hand.add(joint);
   joint.position.copy(rig.worldToLocal(p.clone().add(v(0,k==='wrist'?-.066:k==='middle-finger-phalanx-proximal'?.024:fist?.004:.113,0))));
 }
 panel.tick();
}
for(const grip of [false,true]){
 const target=grip?stand.getObjectByName('Stake handle').getWorldPosition(v()):position.clone();
 const from=stand.position.clone();pose(false,target);pose(true,target);
 target.z+=.21;pose(true,target);pose(false,target);panel.tick();
 ok(stand.position.distanceTo(from)>.1,'grab did not move post');
 const fixed=stand.position.clone();target.z+=.25;pose(false,target);
 ok(stand.position.distanceTo(fixed)<.001,'open hand moved a planted stake');
}
ok(hits.length===1,'grab triggered a choice');
panel.anchor(null);panel.tick();
ok(stand.parent===rig&&!stand.getObjectByName('Survey stake').visible,'left stake in Jeep');
rig.position.set(0,1.93,0);eye.rotation.y=0;
const drive=helm(car,xr),a={c:left},b={c:right};
drive.start(25);left.position.set(-.18,-.3,-.18);right.position.set(.34,-.33,-.15);
point(left,v(-.195,1.441,-.392));point(right,v(.341,1.39,-.22));
ok(drive.grab(a,'grip')&&drive.grab(b,'grip'),'two controls');
ok(drive.tick(.04).u===0,'throttle moved on grab');
right.position.z-=.143;left.position.y+=.14;
let pos;for(let j=0;j<46;j++)pos=drive.tick(.022);
ok(pos.drift>.04&&pos.u>.1,'steering or throttle');
drive.drop(a);drive.drop(b);
for(let j=0;j<70;j++)drive.tick(.02);
ok(drive.speed===0,'failed to brake');
console.log('Drive, Jump, wheel, throttle, grip, both hand targets and world lock passed.');
// A menu has to stay on the Jeep, even with a six degree-of-freedom headset.
const scanner=dashboard(car),screen=stand.children[0],mounted=scanner.tick(0,true,'passenger');
panel.dock(mounted);panel.set('Stegosaurus',homeRow);panel.tick();
ok(stand.parent===mounted&&mounted.parent===car,'detached console');
const home=screen.material.map,where=screen.getWorldPosition(v()),normal=screen.getWorldQuaternion(new T.Quaternion());
rig.position.set(.9,1.93,0);rig.rotation.y=-1;
eye.position.set(.28,-.29,-.18);eye.rotation.set(-.74,1.92,.11);panel.tick();
ok(screen.getWorldPosition(v()).distanceTo(where)<1e-6&&
  screen.getWorldQuaternion(new T.Quaternion()).angleTo(normal)<1e-6,'head turn moved the console');
car.position.z-=3;rig.position.z-=3;panel.tick();
ok(screen.getWorldPosition(v()).distanceTo(where.add(v(0,0,-3)))<1e-6,'left console behind on road');
panel.set('Stegosaurus',homeRow,{sheet});panel.tick();
ok(!choose.visible&&screen.material.map!==home&&screen.getWorldPosition(v()).distanceTo(where)<1e-6,'stacked Next');
point(right,screen.localToWorld(v(-.55,-.14,0)));right.dispatchEvent({type:'selectstart'});
ok(hits.at(-1)==='drive','Drive on mounted glass');
panel.set('Stegosaurus',homeRow);panel.showMap(0,0);panel.tick();
const plan=stand.getObjectByName('Jeep route');
for(const surface of [plan,screen]){
 const top=surface.geometry.parameters.height/2;
 ok(car.worldToLocal(surface.localToWorld(v(0,top,0))).y<1.56,'page blocked the windshield');
}
panel.showMap(-1);panel.tick();
ok(screen.material.map===home&&where.distanceTo(screen.getWorldPosition(v()))<1e-6,'map did not fold away');
panel.dock(null);panel.anchor('prairie');panel.tick();
ok(stand.parent===scene&&stand.getObjectByName('Survey stake').visible,'stake missing when leaving Jeep');
panel.anchor(null);panel.dock(mounted);panel.tick();
xr.dispatchEvent({type:'sessionend'});
ok(!screen.visible&&stand.parent===rig&&!scanner.tick(0,true),'stale XR panel');
console.log('Dashboard mount, side glance, backing out, map, driving, stake and XR exit passed.');
const ctx=new OfflineAudioContext(1,48000,24000);
const ids=[...Array.from({length:19},(_,j)=>j),'patago','argentino','dread','elasmo','mosa'];
ok(new Set(ids.map(recording)).size===24&&!recording(null),'name index');
for(const id of ids){
 const audio=await ctx.decodeAudioData(await (await fetch(recording(id))).arrayBuffer());
 const a=audio.getChannelData(0);
 ok(audio.duration>.48&&audio.duration<3&&a.some(x=>x>.03)&&!a.some(x=>Math.abs(x)>=1),'bad name '+id);
}
console.log('All 24 spoken names decoded with healthy audio.');
