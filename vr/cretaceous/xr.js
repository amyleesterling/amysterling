import * as T from 'three';
import {V,add,texture} from './field.js';
import {$,guide,icon} from './ui.js';

export function headset({renderer,rig,camera,state,select,doAction,play,toggle,pick,resize,pose}){
  const xr=renderer.xr;
  let supported=false;
  const positions=[[0,0,6.22,0],[-1.45,0,1.04,.12],[-1.24,0,3.11,0],[.55,0,3.59,0],[1.86,0,3.54,0]];
  function teleport(){
    const [x,y,z,yaw]=positions[state.view];
    rig.position.set(x,y,z);rig.rotation.set(0,yaw,0)
  }
  // A world-space menu moves to the current gaze direction only when summoned.
  const panelMap=texture(1600,600,()=>{});
  const panel=add(rig,new T.PlaneGeometry(1.68,.63),new T.MeshBasicMaterial({map:panelMap,depthTest:false,depthWrite:false,transparent:true,toneMapped:false}),false,false);
  panel.renderOrder=100;panel.visible=false;
  const rows=[
    ['Riverbank','T. rex','Nest','Babies','Butterfly'],
    ['Hatch egg','Call babies','Take flight','Night','Sound'],
    ['Roam','Rest','Walk','Run','Display','Pause'],
    ['Hide menu','Exit VR']
  ];
  function draw(){
    if(!panel.visible)return;
    const c=panelMap.image.getContext('2d');
    c.fillStyle='#0b251f';c.fillRect(0,0,1600,600);
    c.font='bold 45px Arial';c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#ffdf9d';c.fillText('Trigger to choose   ·   Grip to travel   ·   Stick to turn',800,58);
    rows[1][3]=state.night?'Sunrise':'Night';rows[1][4]=state.sound?'Mute':'Sound';rows[2][5]=state.paused?'Resume':'Pause';
    rows.forEach((row,j)=>row.forEach((s,i)=>{
      const w=1600/row.length,x=w*i,y=116+j*120;
      const selected=j===0&&i===state.view||j===2&&['roam','idle','walk','run','display'][i]===state.mode;
      c.fillStyle=selected?'#ffdb97':'#284a3e';c.fillRect(x+7,y+7,w-14,105);
      c.fillStyle=selected?'#11291d':'#fff8e9';c.fillText(s,x+w/2,y+59)
    }));
    panelMap.needsUpdate=true
  }
  const facing=V(),head=V();
  function show(){
    const viewer=xr.getCamera();
    viewer.getWorldPosition(head);rig.worldToLocal(head);
    viewer.getWorldDirection(facing);facing.transformDirection(new T.Matrix4().copy(rig.matrixWorld).invert());
    facing.y=0;if(facing.length()<.001)facing.set(0,0,-1);facing.normalize();
    panel.position.copy(head).addScaledVector(facing,1.64);panel.position.y-=.23;
    panel.rotation.set(-.14,Math.atan2(-facing.x,-facing.z),0,'YXZ');
    panel.visible=true;draw()
  }
  const ray=new T.Raycaster();
  function trigger(ctrl){
    const m=new T.Matrix4().extractRotation(ctrl.matrixWorld);
    ray.ray.origin.setFromMatrixPosition(ctrl.matrixWorld);
    ray.ray.direction.set(0,0,-1).applyMatrix4(m);
    if(!panel.visible){
      if(!pick(ray))show();return
    }
    const hit=ray.intersectObject(panel,false)[0];
    if(!hit){panel.visible=false;return}
    const j=Math.floor(((1-hit.uv.y)*600-116)/120);
    if(!rows[j])return;
    const i=Math.min(rows[j].length-1,Math.floor(hit.uv.x*rows[j].length));
    if(j===0){select(i);panel.visible=false}
    if(j===1){
      if(i<3){select(i+2);doAction();panel.visible=false}
      else toggle(i===3?'night':'sound')
    }
    if(j===2){
      if(i===5)toggle('pause');else{play(['roam','idle','walk','run','display'][i]);panel.visible=false}
    }
    if(j===3){if(i===1)xr.getSession().end();panel.visible=false}
    draw()
  }
  const ctrls=[];
  for(let i=0;i<2;i++){
    const ctrl=xr.getController(i);rig.add(ctrl);
    const beam=new T.Line(new T.BufferGeometry().setFromPoints([V(),V(0,0,-1)]),new T.LineBasicMaterial({color:'#ffe6ac',transparent:true,opacity:.73,depthTest:false}));
    beam.scale.z=2.8;beam.renderOrder=110;ctrl.add(beam);
    ctrl.addEventListener('selectstart',()=>trigger(ctrl));
    ctrl.addEventListener('squeezestart',()=>{select((state.view+1)%5);panel.visible=false});
    ctrls.push({ctrl,beam})
  }
  let centered=0,neutral=true;
  function update(){
    if(!xr.isPresenting)return;
    if(centered<2&&++centered===2)show();
    let x=0;
    for(const controller of xr.getSession().inputSources){
      const a=controller.gamepad?.axes;
      if(a&&Math.abs(a[2]??a[0])>Math.abs(x))x=a[2]??a[0]
    }
    if(neutral&&Math.abs(x)>.74){rig.rotation.y-=Math.sign(x)*Math.PI/6;neutral=false}
    if(Math.abs(x)<.26)neutral=true;
    for(const {beam} of ctrls){beam.visible=true;beam.material.depthTest=!panel.visible;beam.material.opacity=panel.visible?.77:.46;beam.scale.z=panel.visible?2.4:1.4}
  }
  async function detect(){
    try{supported=!!navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr')}catch{supported=false}
    const label=supported?'Enter VR':'VR guide';
    $('#vr span').textContent=label;icon($('#vr'),'vr',label);
    $('#vrNote').textContent=supported?'This browser reports a headset is available.':'No compatible headset detected in this browser. You can explore all five views on this screen.'
  }
  detect();navigator.xr?.addEventListener('devicechange',detect);
  let starting=false;
  $('#vr').onclick=async()=>{
    if(!supported){guide(true);return}
    // A second press while a session is starting or running would reject and reset the rig.
    if(starting||xr.isPresenting)return;
    starting=true;
    let session;
    try{
      session=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']});
      teleport();camera.position.set(0,1.6,0);camera.rotation.set(0,0,0);
      await xr.setSession(session)
    }catch(e){
      if(session)await session.end().catch(()=>{});
      rig.position.set(0,0,0);rig.rotation.set(0,0,0);pose(true);
      $('#vrNote').textContent='The headset session did not start. Check the site’s VR permission and floor tracking, then try again.';
      guide(true)
    }finally{starting=false}
  };
  xr.addEventListener('sessionstart',()=>{centered=0;xr.setFoveation(.7)});
  xr.addEventListener('sessionend',()=>{
    panel.visible=false;rig.position.set(0,0,0);rig.rotation.set(0,0,0);resize();pose(true);detect()
  });
  return {update,draw,teleport}
}
