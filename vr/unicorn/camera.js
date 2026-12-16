// Capture the live geometry directly from a separate camera. The game
// camera, animation clock and saved destination stay put during a photo.
import {PerspectiveCamera,Vector2,Euler,MathUtils} from 'three';

const {min,max,tan,atan,PI}=Math,{clamp}=MathUtils;

// Keep the same maximum drawing-buffer budgets as exploration. A small
// window can still export a detailed picture. No scaling of a screenshot.
export function photoScale(width,height,mobile,maxAxis){
  const long=min(maxAxis,mobile?2560:3840);
  return min(long/max(width,height),Math.sqrt((mobile?3500000:9000000)/(width*height)));
}

export function photoCamera({renderer,eye,scene,low,allowed,canRise,prepare,freeze,resume}){
  const $=id=>document.getElementById(id);
  const dialog=$('snapshot'),zoom=$('photo-zoom'),surface=$('photo-surface');
  const preview=$('photo-image'),status=$('photo-status'),save=$('photo-save');
  const release=$('photo-take'),adjust=$('photo-adjust'),retake=$('photo-retake');
  const canvas=renderer.domElement,view=new PerspectiveCamera(),size=new Vector2();
  const aerial=$('photo-high'),point=view.position.clone();
  const origin=view.quaternion.clone(),pose=new Euler(0,0,0,'YXZ');
  const touches=new Map();
  let turn=0,tilt=0,angle=0,startZoom=1,lastAspect=1,uid=0,url,busy=false,drag;
  let high=false,shiftX=0,shiftY=0;
  let dirty=true,drawWidth=0,drawHeight=0;
  function stopped(){
    return busy||url||!dialog.open;
  }
  function update(){
    const w=max(1,canvas.clientWidth),h=max(1,canvas.clientHeight);
    view.clearViewOffset();
    view.near=eye.near;view.far=eye.far;
    view.position.copy(point);
    view.aspect=w/h;
    const k=clamp(Math.sqrt(lastAspect/view.aspect),.65,1.55);
    view.fov=360/PI*atan(tan(angle*PI/360)*k);
    view.zoom=(high?1:startZoom)*Number(zoom.value);
    if(high)view.setViewOffset(w,h,shiftX*w,shiftY*h,w,h);
    view.quaternion.setFromEuler(pose.set(tilt,turn,0)).premultiply(origin);
    view.updateProjectionMatrix();view.updateMatrixWorld(true);
    prepare(view,high,turn,tilt);
  }
  function cropping(){return high&&+zoom.value>1}
  // At 1x drag orbits the entire island. At a longer focal length,
  // drag crops the same projection, all the way to each corner.
  function crop(x,y){
    const limit=(+zoom.value-1)*.5;
    shiftX=clamp(x,-limit,limit);
    shiftY=clamp(y,-limit,limit);
    dirty=true;
  }
  function setLens(value){
    dirty=true;
    zoom.value=clamp(value,1,4);
    const power=Number(zoom.value);
    const text=power.toFixed(high&&power>1&&power<1.05?2:1).replace(/\.0$/,'')+'×';
    $('photo-power').textContent=text;
    zoom.setAttribute('aria-valuetext',text);
    crop(shiftX,shiftY);
    $('photo-help').textContent=high?(cropping()?'Drag to frame · 1× to orbit':'Drag to orbit the garden'):'Drag to frame your photo';
  }
  function clear(){
    drag=null;touches.clear();turn=tilt=0;setLens(1);
    aerial.textContent=high?'My view':'Whole garden';
    aerial.setAttribute('aria-pressed',String(high));
    zoom.blur();
  }
  function restore(){
    if(url)URL.revokeObjectURL(url);
    url=null;busy=false;drag=null;dirty=true;
    preview.hidden=true;preview.removeAttribute('src');
    save.hidden=retake.hidden=true;save.removeAttribute('href');
    surface.hidden=adjust.hidden=$('photo-reset').hidden=release.hidden=false;
    aerial.hidden=!canRise();
    status.textContent='';touches.clear();
  }
  function open(fromSky=false){
    if(dialog.open||!allowed())return;
    freeze();
    high=fromSky===true&&canRise();
    eye.getWorldPosition(point);eye.getWorldQuaternion(origin);
    lastAspect=eye.aspect;angle=eye.fov;startZoom=eye.zoom;
    view.layers.mask=eye.layers.mask;
    restore();clear();
    dialog.showModal();
    release.focus({preventScroll:true});
  }
  function leave(){
    if(!dialog.open)return;
    ++uid;restore();
    dialog.close();resume();
  }
  function failed(){
    restore();status.textContent='The photo didn’t develop. Try again.';
    release.focus({preventScroll:true});
  }
  function take(){
    if(stopped())return;
    const id=++uid;
    busy=true;touches.clear();drag=null;
    status.textContent='Developing…';adjust.hidden=surface.hidden=release.hidden=aerial.hidden=$('photo-reset').hidden=true;
    renderer.getSize(size);
    const previous=renderer.getPixelRatio();
    const scale=photoScale(size.x,size.y,low,renderer.capabilities.maxTextureSize);
    try{
      update();
      renderer.setDrawingBufferSize(size.x,size.y,scale);
      const gl=renderer.getContext();
      if(gl.isContextLost()||gl.drawingBufferWidth!==canvas.width||gl.drawingBufferHeight!==canvas.height)throw Error();
      renderer.render(scene,view);
      const {width,height}=canvas;
      // toBlob snapshots the current pixels before the normal viewport
      // returns. Ignore late callbacks if a guest has left the camera.
      canvas.toBlob(blob=>{
        if(!dialog.open||id!==uid)return;
        if(!blob){failed();return}
        url=URL.createObjectURL(blob);
        preview.src=save.href=url;
        const place=high?'The-Royal-Garden':$('heading').querySelector('h1').textContent.trim().replace(/[^A-Za-z0-9]+/g,'-').replace(/-+$/,'');
        save.download='Cloudberry-Vale'+(place&&place!=='Cloudberry-Vale'?'-'+place:'')+'.png';
        preview.hidden=retake.hidden=save.hidden=false;
        status.textContent=width+' × '+height;
        busy=false;save.focus({preventScroll:true});
      },'image/png');
    }catch{failed()}
    finally{
      if(!renderer.getContext().isContextLost()){
        renderer.setDrawingBufferSize(size.x,size.y,previous);
        renderer.render(scene,view);
      }
    }
  }
  function draw(){
    if(stopped())return;
    // Leave the GPU idle while the guest studies a still frame.
    if(!dirty&&drawWidth===canvas.width&&drawHeight===canvas.height)return;
    drawWidth=canvas.width;drawHeight=canvas.height;dirty=false;
    update();renderer.render(scene,view);
  }
  function pan(x,y){
    dirty=true;
    turn=clamp(x,-1.16,1.16);
    tilt=clamp(y,high?-1.16:-.78,high?.28:.78);
  }
  function begin(){
    const [a,b]=touches.values();
    drag=b?{span:max(1,Math.hypot(b.x-a.x,b.y-a.y)),zoom:+zoom.value}:a?{x:a.x,y:a.y,turn,tilt,shiftX,shiftY}:null;
  }
  surface.onpointerdown=e=>{
    if(stopped())return;
    surface.setPointerCapture(e.pointerId);touches.set(e.pointerId,e);begin();
  };
  surface.onpointermove=e=>{
    if(!drag||!touches.has(e.pointerId))return;
    touches.set(e.pointerId,e);
    if(drag.span){
      const [a,b]=touches.values();
      setLens(drag.zoom*Math.hypot(a.x-b.x,a.y-b.y)/drag.span);
    }else if(cropping()){
      crop(drag.shiftX-(e.x-drag.x)/max(1,canvas.clientWidth),drag.shiftY-(e.y-drag.y)/max(1,canvas.clientHeight));
    }else{
      const step=tan(view.getEffectiveFOV()*PI/360)*2/max(1,canvas.clientHeight);
      pan(drag.turn+(e.x-drag.x)*step,drag.tilt+(e.y-drag.y)*step);
    }
  };
  surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=e=>{
    if(touches.delete(e.pointerId))begin();
  };
  surface.onwheel=e=>{
    e.preventDefault();
    if(!stopped())setLens(+zoom.value*Math.exp(-e.deltaY*.0018));
  };
  dialog.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const key=e.key.toLowerCase();
    if(key==='c'&&!e.repeat){e.preventDefault();leave();return}
    if(stopped()||e.target===zoom)return;
    if(['arrowleft','arrowright','arrowup','arrowdown'].includes(key)){
      e.preventDefault();
      const x=(key==='arrowleft')-(key==='arrowright'),y=(key==='arrowup')-(key==='arrowdown');
      if(cropping())crop(shiftX-.08*x,shiftY-.08*y);
      else pan(turn+.057*x/zoom.value,tilt+.057*y/zoom.value);
    }
    if(['+','=','-'].includes(key)){e.preventDefault();setLens(+zoom.value+(key==='-'?-.1:.1))}
  };
  zoom.oninput=()=>setLens(+zoom.value);
  $('photo-reset').onclick=clear;
  aerial.onclick=()=>{
    if(stopped()||!canRise())return;
    high=!high;clear();
  };
  $('photo-done').onclick=leave;
  release.onclick=take;
  retake.onclick=()=>{restore();release.focus({preventScroll:true})};
  dialog.oncancel=e=>{e.preventDefault();leave()};
  $('camera').onclick=$('camera-map').onclick=open;
  return {open,draw,leave,get active(){return dialog.open}};
}
