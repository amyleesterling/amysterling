import * as T from 'three';
const clamp=T.MathUtils.clamp;
const V=(...v)=>new T.Vector3(...v);
const forward=V(0,0,-1);
// One hand on the rim, the other on the spring-loaded throttle. Either
// hand can take either control. The path always stops at the next bay.
export function helm(cabin,xr){
 const root=new T.Group();root.name='Driver controls';root.visible=false;cabin.add(root);
 const rubber=new T.MeshStandardMaterial({color:0x1d302d,roughness:.68});
 const brass=new T.MeshStandardMaterial({color:0xce9242,roughness:.35,metalness:.51});
 const chrome=new T.MeshStandardMaterial({color:0x82928e,roughness:.31,metalness:.68});
 const lit=new T.MeshBasicMaterial({color:0x83ffe4,toneMapped:false});
 const amber=new T.MeshBasicMaterial({color:0xffc759,toneMapped:false});
 function mesh(parent,geometry,mat,x=0,y=0,z=0){
   const m=new T.Mesh(geometry,mat);parent.add(m);m.position.set(x,y,z);return m;
 }
 const box=(p,w,h,d,mat,...v)=>mesh(p,new T.BoxGeometry(w,h,d),mat,...v);
 const axle=new T.Group();root.add(axle);axle.position.set(0,1.441,-.392);axle.rotation.x=-.68;
 const rotor=new T.Group();axle.add(rotor);
 const rim=mesh(rotor,new T.TorusGeometry(.195,.018,10,48),rubber);
 const line=mesh(rotor,new T.TorusGeometry(.195,.0187,10,9,.23),amber);
 line.rotation.z=Math.PI/2-.115;
 for(const angle of [-.21,Math.PI+.21,Math.PI*1.5]){
   const spoke=box(rotor,.19,.032,.022,chrome,.095*Math.cos(angle),.095*Math.sin(angle),-.012);
   spoke.rotation.z=angle;
 }
 const hub=mesh(rotor,new T.CylinderGeometry(.056,.064,.044,32),rubber);
 hub.rotation.x=Math.PI/2;mesh(rotor,new T.CircleGeometry(.038,24),brass,0,0,.024);
 mesh(rotor,new T.CylinderGeometry(.034,.045,.32,18),rubber,0,0,-.164).rotation.x=Math.PI/2;
 const throttle=new T.Group();root.add(throttle);throttle.position.set(.341,1.136,-.262);
 box(root,.15,.314,.327,rubber,.341,.98,-.297);
 box(root,.131,.012,.292,chrome,.341,1.141,-.3);
 box(root,.053,.014,.226,rubber,.341,1.147,-.3);
 mesh(throttle,new T.CylinderGeometry(.014,.019,.249,12),chrome,0,.123,0);
 const grip=mesh(throttle,new T.CapsuleGeometry(.036,.062,5,12),brass,0,.253,0);
 grip.rotation.z=Math.PI/2;
 const cap=mesh(throttle,new T.CylinderGeometry(.037,.037,.027,20),amber,0,.253,0);cap.rotation.z=Math.PI/2;
 const ticks=[];
 for(let j=0;j<6;j++)ticks.push(box(root,.019,.005,.017,chrome,.392,1.15,-.21-.033*j));
 let wheel,lever,travel=0,speed=0,rudder=0,offset=0,run=10;
 const point=V(),axis=V(),normal=V(),steerRay=new T.Ray(),contact=V(),flat=new T.Plane(),leverPos=V();
 function touch(pad){
   const c=pad.c;
   c.updateWorldMatrix(true,false);root.updateWorldMatrix(true,true);
   point.setFromMatrixPosition(c.matrixWorld);
   axis.copy(forward).transformDirection(c.matrixWorld);
   contact.copy(point).add(axis);root.worldToLocal(contact);root.worldToLocal(point);
   steerRay.set(point,contact.sub(point).normalize());
 }
 function grab(pad,kind){
   if(!root.visible)return false;
   if(holding(pad))return true;
   touch(pad);
   const local=point.clone().sub(axle.position).applyQuaternion(axle.quaternion.clone().invert());
   normal.set(0,0,1).applyQuaternion(axle.quaternion);
   flat.setFromNormalAndCoplanarPoint(normal,axle.position);
   const hit=steerRay.intersectPlane(flat,contact);
   const r=hit?contact.distanceTo(axle.position):Infinity;
   grip.getWorldPosition(leverPos);root.worldToLocal(leverPos);
   const stick=Math.min(leverPos.distanceTo(point),steerRay.distanceToPoint(leverPos));
   const bar=Math.abs(local.z)<.157&&Math.hypot(local.x,local.y)<.294||r<.244;
   const config={pad,kind,from:point.clone(),angle:rudder,side:local.x<0?-1:1};
   if(stick<.112&&!lever&&(!bar||stick<.08))lever=config;
   else if(bar&&!wheel)wheel=config;
   else return false;
   pad.pending=false;pad.last=null;return true;
 }
 function holding(pad){return wheel?.pad===pad||lever?.pad===pad}
 function drop(pad,kind){
   for(const current of [wheel,lever]){
     if(!current||pad&&current.pad!==pad||kind&&current.kind!==kind)continue;
     if(current===wheel)wheel=null;else lever=null;
   }
 }
 function start(distance){
   drop();travel=speed=rudder=offset=0;run=Math.max(1,distance);root.visible=true;tick(0);
 }
 function stop(){drop();root.visible=false;speed=0}
 function tick(dt){
   const response=1-Math.exp(-dt*9);
   let turn=0,gas=0;
   for(const src of xr.getSession()?.inputSources??[]){
     const axes=src.gamepad?.axes;
     if(!axes||axes.length<2)continue;
     const [x,y]=axes.length>=4?[axes[2],axes[3]]:axes;
     if(Math.abs(x)>.15&&Math.abs(x)>Math.abs(turn))turn=Math.sign(x)*(Math.abs(x)-.15)/.85;
     if(y<-.14)gas=Math.max(gas,(-y-.14)/.86);
   }
   for(const current of [wheel,lever]){
     if(!current)continue;
     if(!current.pad.c.visible){drop(current.pad);continue}
     touch(current.pad);point.sub(current.from);
     if(current===wheel)turn=clamp(current.angle-5.8*current.side*point.y+3.75*point.x,-1,1);
     else gas=clamp((-point.z-.012)/.128,0,1);
   }
   rudder+=(turn-rudder)*response;
   const v=gas*Math.min(6.8,run/3.9);
   speed+=(v-speed)*(1-Math.exp(-dt*(v>speed?2.28:9)));
   if(!gas&&speed<.035)speed=0;
   const u=travel/run;
   // Keep the tyres on the two-lane track and centre up before parking.
   offset+=(rudder*.29-offset)*Math.min(1,dt*2.56*Math.min(1,speed));
   const drift=offset*Math.sin(Math.PI*u);
   rotor.rotation.z=-rudder*1.06;
   throttle.rotation.x+=(.16-.79*gas-throttle.rotation.x)*response;
   cap.material=lever||gas>.02?lit:amber;line.material=wheel?lit:amber;
   ticks.forEach((m,j)=>m.material=gas*6>j+.1?lit:chrome);
   travel=Math.min(run,travel+speed*dt);
   return {u:travel/run,drift};
 }
 return {grab,drop,holding,start,stop,tick,get speed(){return speed}};
}
