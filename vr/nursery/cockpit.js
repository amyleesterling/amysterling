import {drawPark,mapPick,artwork} from './reserve.js?v=deep1';
import * as T from 'three';
import {drawRecord,profile} from './fieldguide.js?v=glass1';
import {pane,tab,rule,project} from './holo-art.js?v=cove1';
import {surveyPost} from './survey-post.js?v=dash2';

// Coordinates shared by the printed labels, the raycaster and the dwell bar.
// At 1.5 m each action is at least 23 x 17 cm. Even while loading the
// session control stays fixed in the upper right of the console.
const W=1440,header=180,row=180,exitX=1200,exitTime=2000;
const depth=1.5,tilt=.507,top=.265,px=1.5/W;
const light=0xffe3a1;
const overlay={transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false};
const forward=new T.Vector3(0,0,-1);
export function cockpit(renderer,rig,selectAction,landing,visit,previewStation){
 const xr=renderer.xr,stand=new T.Group();
 rig.add(stand);
 function display(w,h,width,curved=false){
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
   tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
   const plane=new T.Mesh(new T.PlaneGeometry(width,width*h/w,curved?28:1,1),new T.MeshBasicMaterial({...overlay,map:tex}));
   plane.renderOrder=1010;plane.visible=false;stand.add(plane);
   return {plane,ctx:canvas.getContext('2d'),tex};
 }
 const {plane:panel,ctx,tex}=display(W,header+row*2,W*px,true);
 // Animate only the gold beach key. Updating the uniform avoids uploading
 // a whole dashboard canvas on every headset frame.
 const pulse={value:0},reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 panel.material.onBeforeCompile=shader=>{
   shader.uniforms.beachPulse=pulse;
   shader.fragmentShader='uniform float beachPulse;\n'+shader.fragmentShader.replace(
     '#include <map_fragment>',`#include <map_fragment>
       if (vMapUv.x < 0.2 && vMapUv.y < ${(row/(header+row)).toFixed(5)})
         diffuseColor.rgb += beachPulse * vec3(.17,.26,.14) * smoothstep(.18,.62,diffuseColor.r);`);
 };
 const halo=project(panel);
 panel.rotation.x=-tilt;
 // A DOM splash is invisible once the headset starts presenting. Reuse
 // the page's walk cycle above the real dashboard so its door, grips and
 // gaze exit still work even when the first habitat is slow to download.
 let welcome;
 function boarding(title,note,retry,still,now=performance.now()){
   if(!welcome){
     welcome=display(880,300,1.78);
     welcome.plane.name='Zoo entrance';
     welcome.plane.position.set(0,.06,-1.95);
     welcome.plane.visible=true;
     welcome.line=new Image();
     welcome.line.src=new URL('./assets/brand/march.webp',import.meta.url);
   }
   const {ctx:c,tex:map,line}=welcome;
   if(panel.name!==note||welcome.retry!==retry){
     layout(note,retry?[['retry','Try again']]:[]);
     welcome.retry=retry;
   }
   // In immersive mode the window animation clock can pause. Sample
   // the same artwork from the headset clock in that case.
   const art=window.zooLoad?.paint?.(now);
   const ready=line.naturalWidth>0;
   const frame=art?window.zooLoad.artFrame:still?0:Math.floor(now/65);
   if(welcome.frame===frame&&welcome.ready===ready&&welcome.art===!!art&&welcome.title===title)return;
   welcome.frame=frame;welcome.ready=ready;welcome.art=!!art;welcome.title=title;
   c.clearRect(0,0,880,300);
   if(art){
     const named=title!=='Baby Dinosaur Zoo';
     const h=named?244:300,w=h*art.width/art.height;
     c.drawImage(art,(880-w)/2,0,w,h);
     if(named){
       c.fillStyle='#fff5d5';c.textAlign='center';c.font='bold 43px Georgia,serif';
       c.fillText(title,440,284,840);
     }
     map.needsUpdate=true;
     return;
   }
   c.fillStyle='#fffae7';c.textAlign='center';c.font='bold 66px Georgia,serif';
   c.fillText(title,440,248,840);
   if(ready){
     const w=line.naturalWidth/16,h=line.naturalHeight;
     let x=(frame*2)%880-880;
     for(let j=0;j<10;j++){
       const width=[160,130,194,145,211][j%5],height=width*h/w;
       const step=Math.floor(frame*1040/[900,720,1060,790,1140][j%5]+[8,2,4,6,0][j%5])%16;
       c.drawImage(line,step*w,0,w,h,x,170-height,width,height);
       x+=width+8;
     }
     c.globalCompositeOperation='destination-in';
     const edge=c.createLinearGradient(0,0,880,0);
     for(const [p,a] of [[0,0],[.065,1],[.935,1],[1,0]])edge.addColorStop(p,'rgba(0,0,0,'+a+')');
     c.fillStyle=edge;c.fillRect(0,0,880,300);
     c.globalCompositeOperation='source-over';
   }
   map.needsUpdate=true;
 }
 function boarded(){
   if(!welcome)return;
   const {plane,tex}=welcome;
   plane.removeFromParent();plane.geometry.dispose();plane.material.dispose();tex.dispose();
   welcome=null;
 }
 const bar=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({...overlay,color:0x83ffea}));
 bar.renderOrder=1012;bar.visible=false;stand.add(bar);bar.rotation.x=-tilt;
 const post=surveyPost(stand,rig,panel,bar);
 const shelf=display(W,header+row,W*px,true);
 shelf.plane.name='Choices';shelf.plane.renderOrder=1011;
 const shelfGlow=project(shelf.plane,48,0x70ffcd);
 let socket=null,extra=null,manual=null,lastDock=false,caption='',selected='',stats=null;
 function choices(data){
   extra=data;selected=data?.key??'';
   shelf.plane.visible=!!data&&!socket;
   if(!extra)return;
   const w=W/extra.items.length;
   extra.buttons=extra.items.map(([key,label],k)=>({key,label,x:k*w,y:header,w,h:row}));
 }
 const closeX=()=>socket?exitX-180:W-180;
 function drawDoor(c,lit){
   c.save();c.translate((exitX+W)/2,header/2);
   c.strokeStyle=lit?'#83ffea':'#d3ece5';
   c.lineWidth=lit?9:7;c.lineCap='round';c.lineJoin='round';
   c.beginPath();
   c.moveTo(2,-19);c.lineTo(2,-35);c.lineTo(-34,-35);
   c.lineTo(-34,35);c.lineTo(2,35);c.lineTo(2,19);
   c.moveTo(-11,0);c.lineTo(36,0);
   c.moveTo(19,-17);c.lineTo(36,0);c.lineTo(19,17);
   c.stroke();c.restore();
 }
 function drawShelf(){
   if(!extra)return;
   const c=shelf.ctx;
   c.clearRect(0,0,W,header+row);pane(c,W,header+row,48,'#80ffd2');
   shelfGlow.focus.value=lights&&lights!=='|exit|'?1:0;
   const x=closeX();
   c.font='bold 53px Zoo,sans-serif';c.fillStyle='#80ffd2';c.fillText(extra.title,53,76,x-70);
   c.font='38px Zoo,sans-serif';c.fillStyle='#effdff';c.fillText(extra.hint,53,134,x-70);
   rule(c,53,165,x-75,'#80ffd2');
   tab(c,{key:'closeMenu',label:'Close',x,y:0,w:178,h:170},lights.includes('|closeMenu|'));
   if(socket)drawDoor(c,lights.includes('|exit|'));
   for(const b of extra.buttons)tab(c,b,lights.includes('|'+b.key+'|'),b.key===extra.primary);
   shelf.tex.needsUpdate=true;
 }
 const card=display(1100,1060,1.04,true);
 project(card.plane,53);
 card.plane.position.set(-.36,.107,-1.49);card.plane.rotation.y=.21;
 const atlas=new Image();
 let parkImage;
 let plan=null,station=-1,origin=-1,hoverPin=-1;
 function repaint(){
   if(!plan||station<0)return;
   drawPark(plan.ctx,parkImage,station,origin);
   plan.tex.needsUpdate=true;
 }
 function showMap(index,here){
   if(index>=0&&!plan){
     plan=display(1650,1100,1.56);
     plan.plane.position.set(0,.11,-1.64);
     plan.plane.name='Jeep route';
     parkImage=artwork(repaint);
   }
   if(!plan)return;
   station=index;origin=here;
   if(index<0)hoverPin=-1;
   plan.plane.visible=index>=0;
   card.plane.visible=!!info&&index<0;
   if(socket)align();
   repaint();
 }
 let buttons=[],info=null,H=header,lights='',ending=false,exitFailed=false;
 let lookStart=null,gripTimer=0,previous=0,active=false;
 function guide(data){
   if(info)dismiss();else updateGuide(data);
 }
 function updateGuide(data){
   if(info?.id===data.id)return;
   info=data;
   card.plane.visible=!!info&&station<0;
   if(socket)align();
   if(!info)return;
   if(!atlas.src)atlas.src='assets/profiles.webp?v=ruler1';
   drawRecord(card.ctx,info,atlas);card.tex.needsUpdate=true;
   if(info.image&&!info.image.complete)info.image.addEventListener('load',()=>{
     if(info===data){drawRecord(card.ctx,info,atlas);card.tex.needsUpdate=true}
   },{once:true});
 }
 atlas.onload=()=>{
   if(info){drawRecord(card.ctx,info,atlas);card.tex.needsUpdate=true}
   if(stats)draw();
 };
 function dismiss(){info=null;card.plane.visible=false;if(socket)align()}
 function slide(mesh,x,y){
   mesh.position.set(x*px,-depth*Math.sin(tilt)+y*Math.cos(tilt),-depth*Math.cos(tilt)-y*Math.sin(tilt));
 }
 // Project the whole menu on one piece of glass. Opening the map or
 // record folds it out over the dash, keeping its upper edge below the view.
 function onConsole(){
   const page=station>=0?plan.plane:info?card.plane:null;
   const width=page?.548:.656,angle=page?.966:.678;
   const scale=width/(W*px);
   function put(mesh,offset){
     mesh.rotation.set(-angle,0,0);
     mesh.position.set(0,(page?.229:.208)-offset*Math.cos(angle),
       (page?-.104:-.098)+offset*Math.sin(angle));
   }
   let offset=0;
   if(page){
     const {width:w,height:h}=page.geometry.parameters;
     const s=(station>=0?width:.38)/w;
     page.scale.setScalar(s);put(page,h*s/2);
     offset=h*s+.009;
   }
   panel.scale.set(scale,scale*H/(header+2*row),scale);
   put(panel,offset+H*width/(2*W));
   bar.rotation.copy(panel.rotation);
 }
 function align(){
   const dock=post.active;
   lastDock=dock;
   panel.material.map=socket&&extra?shelf.tex:tex;
   shelf.plane.visible=!!extra&&!socket;
   for(const mesh of [panel,card.plane,plan?.plane]){
     if(!mesh)continue;
     mesh.material.depthTest=!!socket;
     for(const light of mesh.children)light.material.depthTest=!!socket;
   }
   if(socket){onConsole();return}
   for(const mesh of [card.plane,plan?.plane]){
     if(mesh){mesh.scale.setScalar(1);mesh.rotation.set(0,0,0)}
   }
   const s=dock?.735:manual?.628:1;
   panel.rotation.x=bar.rotation.x=dock?-.105:-tilt;
   panel.scale.set(s,s*H/(header+2*row),1);
   shelf.plane.scale.setScalar(s);
   if(dock){
     panel.position.set(0,0,0);
     shelf.plane.rotation.x=0;
     shelf.plane.position.set(0,(H+header+row)*px*s/2+.025,.016);
     plan?.plane.position.set(0,.676,.025);
     card.plane.position.set(0,.686,.02);card.plane.rotation.y=0;
   }else{
     slide(panel,manual?-804:0,manual?.174:top-H*px/2);
     shelf.plane.rotation.x=-.207;shelf.plane.position.set(0,-.218,-1.506);
     plan?.plane.position.set(0,.11,-1.64);
     card.plane.position.set(-.36,.107,-1.49);card.plane.rotation.y=.21;
   }
 }
 function dock(next){
   if(socket===next)return;
   socket=next;
   active=turning=bar.visible=false;
   lookStart=null;lights='';
   for(const pad of pads)pad.last=null;
   align();draw();
 }
 function layout(title,list,options={}){
   panel.name=title;
   caption=options.note??'';
   stats=options.stats;
   if(stats&&!atlas.src)atlas.src='assets/profiles.webp?v=ruler1';
   manual=options.manual;
   choices(options.sheet);
   const rows=Math.ceil(list.length/6);
   const cols=Math.ceil(list.length/(rows||1));
   H=header+row*rows;
   // The upper edge stays in place when Explore expands or the Jeep moves.
   align();
   buttons=[{key:'exit',x:exitX,y:0,w:W-exitX,h:header}];
   list.forEach(([key,label],i)=>{
     const line=Math.floor(i/cols);
     const w=W/Math.min(cols,list.length-line*cols);
     buttons.push({key,label,x:w*(i%cols),y:header+line*row,w,h:row});
   });
   lights='';
   for(const pad of pads)pad.last=null;
   draw();
 }

 function draw(){
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,ctx.canvas.height);
   ctx.scale(1,ctx.canvas.height/H);
   pane(ctx,W,H);
   halo.aspect.value=H/W;
   halo.focus.value=lights?1:0;
   const scan=stats&&!(exitFailed||ending||lights.includes('|exit|')||station>=0);
   const space=scan?822:exitX-78;
   ctx.textAlign='left';ctx.fillStyle='#79f1ff';ctx.font='bold 56px Zoo,sans-serif';
   ctx.fillText(panel.name||'Baby Dinosaurs',54,79,space);
   ctx.font='37px Zoo,sans-serif';ctx.fillStyle='#f4fcff';
   const hint=exitFailed?'Try the door again or open the headset menu':
     ending?'Leaving the safari…':lights.includes('|exit|')?'Select the door or look at it for 2 seconds to leave':
     station>=0?'Point to preview. Press or pinch a dot to jump.':
     post.active?'Grab the panel or stake. Open your hand to plant it.':
     scan?stats.period+'   ·   '+stats.age+' million years ago':
     caption||'Point and pinch, or press the trigger';
   ctx.fillText(hint,54,137,space);
   if(scan){
     // Keep the scale visible when the passenger-side projector is
     // outside the visitor's field of view at an animal stop.
     profile(ctx,stats,atlas,914,19,244,101);
     ctx.textAlign='center';ctx.fillStyle='#80ffd2';ctx.font='bold 34px Zoo,sans-serif';
     ctx.fillText(stats.length?stats.measure+' ≈ '+stats.length:'Length uncertain',1035,155,324);
   }
   rule(ctx,51,171,W-102);
   ctx.textAlign='center';
   for(const {key,label,x,y,w,h} of buttons){
     const lit=lights.includes('|'+key+'|'),exit=key==='exit',gold=key==='next'||key==='follow';
     if(exit){
       // The outline is deliberately small. Keep the surrounding space
       // part of its hit area for a shaky controller or a hands-free exit.
       drawDoor(ctx,lit);
       continue;
     }
     tab(ctx,{key,label,x,y,w,h},lit,gold||key==='openNext',key===selected);
   }
   drawShelf();
   tex.needsUpdate=true;
 }
 async function leave(){
   const session=xr.getSession();
   if(!session||ending)return;
   ending=true;exitFailed=false;draw();
   try{await session.end()}
   catch{
     if(xr.getSession()===session){ending=false;exitFailed=true;lookStart=null;draw()}
   }
 }
 // The XR viewer pose is local to the vehicle. Before renderer.render()
 // the ArrayCamera still contains the first eye in reference-space units.
 // Share the actual head centre with the mixer, in this rig's world frame.
 const listener=new T.Object3D();
 rig.add(listener);
 const ray=new T.Raycaster(),pads=[],head=listener.position,orientation=listener.quaternion,look=new T.Vector3();
 // Only the portable controls recenter. The Jeep and planted stake stay put.
 function position(now){
   const frame=xr.getFrame?.(),pose=frame?.getViewerPose(xr.getReferenceSpace());
   if(pose){
     head.copy(pose.transform.position);orientation.copy(pose.transform.orientation);
   }else{
     const cam=xr.getCamera();head.copy(cam.position);orientation.copy(cam.quaternion);
   }
   look.copy(forward).applyQuaternion(orientation);
   if(post.place(listener,now,socket||rig)||socket){
     active=turning=false;
     if(lastDock!==post.active){align();draw()}
     stand.updateWorldMatrix(true,true);
     return;
   }
   if(lastDock){align();draw()}
   const yaw=Math.atan2(-look.x,-look.z);
   const delta=T.MathUtils.euclideanModulo(yaw-stand.rotation.y+Math.PI,Math.PI*2)-Math.PI;
   if(!active){stand.rotation.y=yaw;stand.position.copy(head);active=true}
   else{
     const ease=1-Math.exp(-Math.min(100,now-previous)*.012);
     if(Math.abs(delta)>.72&&Math.abs(look.y)<.94)turning=true;
     if(turning){
       stand.rotation.y+=delta*ease;
       if(Math.abs(delta)<.04)turning=false;
     }
     if(head.distanceToSquared(stand.position)>.015)stand.position.lerp(head,ease);
   }
   previous=now;
   stand.updateWorldMatrix(true,true);
 }
 let turning=false;
 function choiceAt(hit){
   const x=hit.uv.x*W,y=(1-hit.uv.y)*(header+row);
   const key=y>=header?extra.buttons.find(b=>x<=b.x+b.w)?.key:
     socket&&x>=exitX?'exit':x>=closeX()?'closeMenu':null;
   return {key,distance:hit.distance,post:post.active};
 }
 function readPanel(){
   const hit=ray.intersectObject(panel,false)[0];
   if(!hit)return;
   if(socket&&extra)return choiceAt(hit);
   const x=hit.uv.x*W,y=(1-hit.uv.y)*H;
   const button=buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
   return {key:button?.key,distance:hit.distance,post:post.active};
 }
 function gaze(now){
   ray.ray.origin.copy(head).applyMatrix4(rig.matrixWorld);
   ray.ray.direction.copy(look).transformDirection(rig.matrixWorld);
   if(readPanel()?.key!=='exit'||ending){
     lookStart=null;bar.visible=false;return false;
   }
   lookStart??=now;
   const amount=Math.min(1,(now-lookStart)/exitTime);
   const width=(W-exitX-46)*amount;
   bar.visible=true;bar.scale.set(width*px*panel.scale.x,.015,1);
   bar.position.set((exitX-W/2+23+width/2)*px*panel.scale.x,(H/2-155)*px*panel.scale.x,.003)
     .applyQuaternion(panel.quaternion).add(panel.position);
   if(amount===1)leave();
   return true;
 }
 function aim(c){
   c.updateWorldMatrix(true,false);
   ray.ray.origin.setFromMatrixPosition(c.matrixWorld);
   ray.ray.direction.copy(forward).transformDirection(c.matrixWorld);
   const hit=readPanel();
   if(hit)return hit;
   const handle=post.hit(ray);
   if(handle)return {post:true,distance:handle.distance};
   if(extra){
     if(socket)return {};
     const q=ray.intersectObject(shelf.plane,false)[0];
     return q?choiceAt(q):{};
   }
   if(station>=0){
     const hit=ray.intersectObject(plan.plane,false)[0];
     if(!hit)return {};
     const index=mapPick(1500*hit.uv.x,1000*(1-hit.uv.y));
     return {key:index!=null?'station'+index:null,pin:index,distance:hit.distance};
   }
   if(info){
     const close=ray.intersectObject(card.plane,false)[0];
     const voice=close&&!info.plant&&close.uv.x<.44&&close.uv.y<.151;
     return close?{key:voice?'sayName':'close',distance:close.distance}:{};
   }
   // A near miss on the dashboard mustn't move the visitor.
   const local=panel.worldToLocal(ray.ray.origin.clone());
   const direction=ray.ray.direction.clone().transformDirection(panel.matrixWorld.clone().invert());
   if(direction.z<0&&local.z>0){
     local.addScaledVector(direction,-local.z/direction.z);
     if(Math.abs(local.x)<.84&&Math.abs(local.y)<.399)return {};
   }
   const point=landing(ray.ray);
   return point?{point,distance:point.distanceTo(ray.ray.origin)}:{};
 }
 function focused(){
   const state=xr.getSession()?.visibilityState;
   return xr.isPresenting&&(!state||state==='visible');
 }
 function fire(pad){
   if(ending||!focused()||!pad.c.visible||!panel.visible||post.held||pad.consumed)return;
   const now=performance.now();
   if(now-pad.fired<280)return;
   stand.updateWorldMatrix(true,true);
   let hit=aim(pad.c);
   if(!hit.key&&manual?.grab(pad,'select'))return;
   // Use the last visible dot when pressing the trigger nudges the hand.
   // Only hold the same target within a small angular tolerance.
   if(pad.last&&now-pad.last.at<145&&pad.last.key!==hit.key&&
      pad.direction.dot(ray.ray.direction)>.9992&&
      ray.ray.origin.distanceToSquared(pad.origin)<.0036)hit=pad.last;
   if(!hit.key&&!hit.point)return;
   pad.fired=now;
   if(hit.key==='exit')leave();
   else if(hit.key==='close')dismiss();
   else if(hit.key)selectAction(hit.key);
   else visit(hit.point);
 }
 const beam=new T.CylinderGeometry(.0023,.0033,1,6).rotateX(-Math.PI/2).translate(0,0,-.5);
 const dot=new T.SphereGeometry(1,12,8);
 function marker(parent,geo,color,order,opacity=1){
   const o=new T.Mesh(geo,new T.MeshBasicMaterial({...overlay,color,opacity}));
   o.renderOrder=order;parent.add(o);return o;
 }
 for(let i=0;i<2;i++){
   const c=xr.getController(i),hand=xr.getHand(i);
   rig.add(c,hand);
   const laser=marker(c,beam,light,1013,.82);
   const rim=marker(c,dot,0x06231c,1014),tip=marker(c,dot,light,1015);
   const pad={c,laser,hand,rim,tip,last:null,fired:-Infinity,ended:-Infinity,origin:new T.Vector3(),direction:new T.Vector3()};
   pads.push(pad);
   // The native target ray is fresh on selectstart. Three's pinchstart
   // runs BEFORE its target-ray update, so defer that fallback to tick.
   c.addEventListener('selectstart',()=>{
     pad.native=true;pad.pending=false;
     if(!pad.used){
       if(post.active&&pad.armed){pad.deferred=performance.now();pad.pending=true}
       else fire(pad);
     }
   });
   c.addEventListener('select',()=>{
     if(!pad.native&&!pad.used&&performance.now()-pad.ended>100)fire(pad);
     pad.native=false;
   });
   c.addEventListener('selectend',()=>{
     manual?.drop(pad,'select');
     // Runtimes can send select after selectend. A long press must not
     // select again on the newly opened menu when the trigger is released.
     pad.native=false;pad.ended=performance.now();
   });
   hand.addEventListener('pinchstart',()=>{
     if(!pad.native&&focused()){
       pad.pending=true;
       if(post.active&&pad.armed)pad.deferred=performance.now();
     }
   });
   hand.addEventListener('pinchend',()=>{pad.deferred=null;pad.pending=pad.used=false;manual?.drop(pad,'select')});
   c.addEventListener('squeezestart',()=>{
     if(!focused())return;
     pad.grip=true;
     pad.consumed=!!(manual?.grab(pad,'grip')||post.squeeze(pad,aim));
     if(pads.every(p=>p.grip&&!p.consumed)){
       for(const p of pads)p.paired=true;
       clearTimeout(gripTimer);gripTimer=setTimeout(leave,1200);
     }
   });
   c.addEventListener('squeeze',()=>{
     if(focused()&&!pad.paired&&!ending&&!pad.consumed){
       if(station>=0)selectAction('closeMap');
       else if(info)dismiss();
       else if(extra)selectAction('closeMenu');
       else if(post.active)post.recall();
       else if(!manual)selectAction('cycle');
     }
   });
   c.addEventListener('squeezeend',()=>{
     post.clear(pad);manual?.drop(pad,'grip');pad.consumed=false;
     clearTimeout(gripTimer);pad.grip=pad.paired=false;
   });
   c.addEventListener('disconnected',()=>reset(pad));
 }
 function reset(pad){
   post.clear(pad);manual?.drop(pad);pad.consumed=false;pad.deferred=null;
   clearTimeout(gripTimer);pad.grip=pad.paired=pad.pending=pad.native=pad.used=false;
   pad.fired=pad.ended=-Infinity;pad.last=null;
   pad.laser.visible=pad.rim.visible=pad.tip.visible=false;
 }
 function resetConsole(){
   socket=null;post.set(null);post.place();choices(null);
   for(const pad of pads)reset(pad);
   active=turning=ending=exitFailed=panel.visible=bar.visible=false;
   lights='';lookStart=null;dismiss();showMap(-1);align();
 }
 xr.addEventListener('sessionend',resetConsole);
 xr.addEventListener('sessionstart',()=>{
   resetConsole();draw();
   xr.getSession()?.addEventListener('visibilitychange',()=>{
     lookStart=null;bar.visible=false;
     for(const pad of pads)reset(pad);
   });
 });
 return {
   guide,dismiss,updateGuide,showMap,leave,listener,get reading(){return !!info},
   set:layout,dock,boarding,boarded,anchor:post.set,recall:post.recall,
   tick(now=performance.now()){
     panel.visible=xr.isPresenting;
     if(!panel.visible)return;
     pulse.value=buttons[1]?.key==='follow'&&!reduceMotion.matches?.5-.5*Math.cos(now*Math.PI/1200):0;
     position(now);
     const visible=xr.getSession()?.visibilityState;
     if(visible&&visible!=='visible'){
       lookStart=null;bar.visible=false;
       for(const pad of pads)reset(pad);
       return;
     }
     let lit=gaze(now)?'|exit|':'',point,pin=-1;
     for(const pad of pads){
       const {c,hand,laser,tip,rim}=pad;
       const carrying=post.track(pad,now,aim);
       if(!c.visible||carrying||manual?.holding(pad)){
         laser.visible=tip.visible=rim.visible=false;
         pad.last=null;pad.pending=false;continue
       }
       if(pad.pending&&(pad.deferred==null||performance.now()-pad.deferred>=110)){
         pad.deferred=null;
         pad.pending=false;
         if(hand.joints['index-finger-tip']?.visible&&hand.joints['thumb-tip']?.visible){
           pad.used=true;fire(pad);
         }
       }
       const hit=aim(c);
       if(hit.pin!=null&&(pin<0||hit.pin===hoverPin))pin=hit.pin;
       pad.last=hit.key?{key:hit.key,at:now}:null;
       pad.direction.copy(ray.ray.direction);pad.origin.copy(ray.ray.origin);
       if(hit.key)lit+='|'+hit.key+'|';
       if(hit.point)point=hit.point;
       laser.visible=!socket||hit.distance!=null;
       laser.scale.z=hit.distance??1.13;
       laser.material.opacity=hit.key?.93:.5;
       rim.visible=tip.visible=!!hit.distance;
       if(hit.distance){
         rim.position.z=tip.position.z=-hit.distance;
         const r=Math.min(.047,Math.max(.011,hit.distance*.0115));
         rim.scale.setScalar(r*1.35);tip.scale.setScalar(r);
         tip.material.color.setHex(hit.key?0x52ffdf:light);
       }
     }
     if(station>=0&&hoverPin!==pin){
       hoverPin=pin;
       if(pin>=0&&pin!==station)previewStation?.(pin);
     }
     if(lit!==lights){lights=lit;draw()}
     if(!lit)return point;
   }
 };
}
