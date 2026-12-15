import * as T from 'three';
import {drawRecord} from './fieldguide.js?v=wing1';

export function cockpit(renderer,rig,selectAction,landing,visit){
 function display(w,h,width,x,y,z){
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
   const plane=new T.Mesh(new T.PlaneGeometry(width,width*h/w),new T.MeshBasicMaterial({
     map:tex,depthTest:false,depthWrite:false,transparent:true,fog:false,toneMapped:false
   }));
   plane.position.set(x,y,z);plane.renderOrder=500;plane.visible=false;rig.add(plane);
   return {plane,ctx:canvas.getContext('2d'),tex};
 }
 const {plane:panel,ctx,tex}=display(1440,224,1.08,0,-.97,-1.15);
 panel.rotation.x=-.69;
 const card=display(1100,1060,1.04,-.38,-.06,-1.44);
 card.plane.rotation.y=.21;
 card.plane.renderOrder=501;
 const atlas=new Image();
 let keys=[],hover=-1,last=-Infinity,info=null,rows=1,cols=1;
 function guide(data){
   if(info)dismiss();else updateGuide(data);
 }
 function updateGuide(data){
   if(info?.id===data.id)return;
   info=data;
   card.plane.visible=!!info;
   if(!info)return;
   if(!atlas.src)atlas.src='assets/profiles.webp';
   drawRecord(card.ctx,info,atlas);card.tex.needsUpdate=true;
 }
 atlas.onload=()=>{if(info){drawRecord(card.ctx,info,atlas);card.tex.needsUpdate=true}};
 function dismiss(){info=null;card.plane.visible=false}
 renderer.xr.addEventListener('sessionend',dismiss);
 function draw(){
   ctx.fillStyle='#0a2722';ctx.fillRect(0,0,1440,224);
   ctx.textAlign='center';ctx.fillStyle='#ffe0a0';ctx.font='bold 44px sans-serif';
   ctx.fillText(panel.name,720,57);
   const w=1440/cols,h=136/rows;
   keys.forEach(([id,label],i)=>{
     const x=w*(i%cols),y=83+h*Math.floor(i/cols);
     const bright=id==='next'||id==='follow';
     ctx.fillStyle=hover===i?'#fff':bright?'#ffda81':'#23483e';
     ctx.fillRect(x+5,y,w-10,h-6);
     ctx.fillStyle=hover===i||bright?'#10231d':'white';
     ctx.font='bold '+(rows===1?38:32)+'px sans-serif';ctx.fillText(label,x+w*.5,y+h*.56+6,w-19);
   });
   tex.needsUpdate=true;
 }
 const ray=new T.Raycaster(),ctrl=[];
 for(let i=0;i<2;i++){
   const c=renderer.xr.getController(i),hand=renderer.xr.getHand(i);
   rig.add(c,hand);
   const laser=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-1)]),new T.LineBasicMaterial({color:0xffdc80}));
   c.add(laser);ctrl.push({c,laser});
   function select(){
     if(!c.visible||performance.now()-last<320)return;
     last=performance.now();
     const hit=aim(c,laser);
     if(hit.close)return dismiss();
     if(hit.key)selectAction(hit.key);
     else if(hit.point)visit(hit.point);
   }
   c.addEventListener('select',select);hand.addEventListener('pinchstart',select);
   c.addEventListener('squeeze',()=>info?dismiss():selectAction('cycle'));
 }
 function aim(c,laser){
   c.updateWorldMatrix(true,false);
   ray.ray.origin.setFromMatrixPosition(c.matrixWorld);
   ray.ray.direction.set(0,0,-1).transformDirection(c.matrixWorld);
   const close=info&&ray.intersectObject(card.plane)[0];
   if(close){laser.scale.z=close.distance;return {close:true}}
   const hit=ray.intersectObject(panel)[0],point=hit||info?null:landing(ray.ray);
   laser.scale.z=hit?.distance??(point?point.distanceTo(ray.ray.origin):.25);
   const y=hit?(1-hit.uv.y)*224:-1;
   const index=y>=83&&y<219?Math.floor((y-83)*rows/136)*cols+Math.floor(hit.uv.x*cols):-1;
   return {index,key:keys[index]?.[0],point};
 }
 return {
   guide,dismiss,updateGuide,get reading(){return !!info},
   set(title,list){
     keys=list;panel.name=title;
     rows=keys.length>6?2:1;cols=Math.max(1,Math.ceil(keys.length/rows));
     panel.scale.y=rows===1?1:1.44;
     draw();
   },
   tick(){
     panel.visible=renderer.xr.isPresenting;
     if(!panel.visible)return;
     panel.updateWorldMatrix(true,false);
     if(info)card.plane.updateWorldMatrix(true,false);
     let current=-1,point;
     for(const {c,laser} of ctrl)if(c.visible){
       const h=aim(c,laser);if(h.key)current=h.index;
       if(h.point)point=h.point;
     }
     if(current!==hover){hover=current;draw()}
     if(current<0)return point;
   }
 }
}
