import * as T from 'three';

export function cockpit(renderer,rig,actions,landing,visit){
 const pad=document.createElement('canvas');
 pad.width=1440;pad.height=224;
 const ctx=pad.getContext('2d'),tex=new T.CanvasTexture(pad);
 tex.colorSpace=T.SRGBColorSpace;
 const panel=new T.Mesh(new T.PlaneGeometry(1.08,.168),new T.MeshBasicMaterial({map:tex,depthTest:false,transparent:true}));
 panel.renderOrder=500;
 rig.add(panel);
 let keys=[],hover=-1,last=0;
 function draw(){
   ctx.fillStyle='#0a2722';ctx.fillRect(0,0,1440,224);
   ctx.textAlign='center';ctx.fillStyle='#ffe0a0';ctx.font='bold 44px sans-serif';
   ctx.fillText(panel.name,720,57);
   const w=1440/keys.length;
   keys.forEach(([id,label],i)=>{
     ctx.fillStyle=hover===i?'#fff':id==='next'?'#ffda81':'#23483e';
     ctx.fillRect(w*i+6,84,w-12,128);
     ctx.fillStyle=hover===i||id==='next'?'#10231d':'white';
     ctx.font='bold 38px sans-serif';ctx.fillText(label,w*(i+.5),160,w-20);
   });
   tex.needsUpdate=true;
 }
 const ray=new T.Raycaster(),ctrl=[];
 for(let i=0;i<2;i++){
   const c=renderer.xr.getController(i),hand=renderer.xr.getHand(i);
   rig.add(c,hand);
   const laser=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-1)]),new T.LineBasicMaterial({color:0xffdc80}));
   c.add(laser);ctrl.push(c);
   function select(){
     if(!c.visible||performance.now()-last<320)return;
     last=performance.now();
     const hit=aim(c);
     if(hit.key)actions[hit.key]();
     else if(hit.point)visit(hit.point);
   }
   c.addEventListener('select',select);hand.addEventListener('pinchstart',select);
   c.addEventListener('squeeze',actions.cycle);
 }
 function aim(c){
   c.updateWorldMatrix(true,false);
   ray.ray.origin.setFromMatrixPosition(c.matrixWorld);
   ray.ray.direction.set(0,0,-1).transformDirection(c.matrixWorld);
   const hit=ray.intersectObject(panel)[0],point=hit?null:landing(ray.ray);
   c.children[0].scale.z=hit?.distance??(point?point.distanceTo(ray.ray.origin):.25);
   const index=hit&&hit.uv.y<.67?Math.floor(hit.uv.x*keys.length):-1;
   return {index,key:keys[index]?.[0],point};
 }
 return {
   set(title,list){keys=list;panel.name=title;draw()},
   tick(){
     panel.visible=renderer.xr.isPresenting;
     if(!panel.visible)return;
     panel.position.set(0,-.97,-1.15);panel.rotation.x=-.69;
     panel.updateWorldMatrix(true,false);
     let current=-1,point;
     for(const c of ctrl)if(c.visible){
       const h=aim(c);if(h.key)current=h.index;
       if(h.point)point=h.point;
     }
     if(current!==hover){hover=current;draw()}
     if(current<0)return point;
   }
 }
}
