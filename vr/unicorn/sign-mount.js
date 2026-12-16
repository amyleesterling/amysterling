import * as T from 'three';
import {gripArt} from './sign.js?v=nacre42';

// A movable easel in tracking space. Only a deliberate grab moves the sign.
// The visitor can look away, teleport and change pages without losing it.
export function signMount(board){
 // A restrained diffraction glint follows the eye across the inlay.
 board.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying float incidence;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     incidence=dot(normalize(-mvPosition.xyz),normalize(normalMatrix*vec3(1.,0.,0.)));
   `);
   shader.fragmentShader='varying float incidence;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 edge=min(vMapUv,1.-vMapUv)*vec2(1.,.5);
     float rim=1.-smoothstep(.019,.031,min(edge.x,edge.y));
     vec3 holo=.5+.5*cos(31.*incidence+vMapUv.y*6.+vec3(0.,2.09,4.18));
     diffuseColor.rgb+=.25*rim*holo*diffuseColor.rgb;
   `);
 };
 const tab=new T.Mesh(new T.PlaneGeometry(.68,.10625),new T.MeshBasicMaterial({
   transparent:true,toneMapped:false,depthTest:false,depthWrite:false
 }));
 tab.position.set(0,.302,0);tab.renderOrder=1001;board.add(tab);
 const cursor=new T.Mesh(new T.RingGeometry(.008,.013,24),new T.MeshBasicMaterial({
   color:0x60ffff,transparent:true,toneMapped:false,depthTest:false,depthWrite:false
 }));
 cursor.renderOrder=1002;cursor.visible=false;board.add(cursor);
 const maps=new Map(),anchor=new T.Vector3(),local=new T.Ray(),inv=new T.Matrix4();
 const shell=new T.Sphere(new T.Vector3()),p=new T.Vector3();
 let grab=null,folded=false,yaw,pitch,radius=1.54;
 function pose(){
   const reach=radius*Math.cos(pitch);
   board.position.set(reach*Math.sin(yaw),radius*Math.sin(pitch),-reach*Math.cos(yaw));
   board.rotation.set(pitch,-yaw,0,'YXZ');
   board.scale.setScalar(radius*.5);
   board.updateWorldMatrix(true,true);
 }
 function decorate(){
   const key=(folded?2:0)+(grab?1:0);
   if(!maps.has(key))maps.set(key,gripArt(folded,!!grab));
   tab.material.map=maps.get(key);
   board.material.visible=!folded;
 }
 function reset(){
   yaw=-.59;pitch=-.356;grab=null;folded=false;cursor.visible=false;
   pose();if(board.visible)decorate();
 }
 reset();
 function position(riding){
   radius=riding?1.12:1.54;
   pose();if(!tab.material.map)decorate();
 }
 function hit(ray){
   if(!board.visible)return;
   board.updateWorldMatrix(true,true);
   return ray.intersectObject(tab,false)[0]||(!folded&&ray.intersectObject(board,false)[0]);
 }
 function press(c,mode,target,choose){
   if(grab)return true;
   if(!target)return false;
   if(mode!=='grip'&&mode!=='fist'){
     if(target.object===tab&&target.uv.x>=.63){
       folded=!folded;decorate();cursor.visible=false;return true;
     }
     if(target.object===board&&choose(target.uv))return true;
   }
   grab={c,mode};anchor.copy(target.point);board.worldToLocal(anchor);
   decorate();return true;
 }
 function release(c,mode){
   if(grab&&(!c||c===grab.c)&&(!mode||mode===grab.mode)){
     grab=null;decorate();cursor.visible=false;
   }
 }
 function move(c,ray){
   if(grab?.c!==c)return;
   // Solve for the tangent plane whose original grab point is still
   // under the ray, including off-centre grabs and a translated controller.
   local.copy(ray).applyMatrix4(inv.copy(board.parent.matrixWorld).invert());
   const u=anchor.x*board.scale.x,v=anchor.y*board.scale.y;
   shell.radius=Math.hypot(radius,u,v);
   if(!local.intersectSphere(shell,p))return;
   const clamp=T.MathUtils.clamp;
   pitch=clamp(Math.asin(clamp(p.y/Math.hypot(radius,v),-1,1))-Math.atan2(v,radius),-.85,.61);
   const angle=Math.atan2(p.x,-p.z)-Math.atan2(u,radius*Math.cos(pitch)-v*Math.sin(pitch));
   // Don't wrap from the far left to the far right behind the player.
   yaw=clamp(yaw+Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw)),-1.78,1.78);
   pose();
 }
 function aim(target){
   if(cursor.visible||!target)return;
   board.worldToLocal(cursor.position.copy(target.point));cursor.position.z=.003;
   cursor.material.color.setHex(target.object===tab?0x72fffa:0x52dcff);
   cursor.visible=true;
 }
 return {position,reset,hit,press,move,release,aim,refresh(){
   for(const map of maps.values())map.dispose();
   maps.clear();tab.material.map=null;if(board.visible)decorate();
 },clearAim(){cursor.visible=false},
   get grab(){return grab},get folded(){return folded},show(){folded=false;decorate()},tab};
}
