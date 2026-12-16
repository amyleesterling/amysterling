import * as T from 'three';
import {musicStage} from './lawn-instruments.js?v=octave38';
import {songbook} from './garden-score.js?v=octave38';

const instruments={harp:'Harp',bells:'Bells',drums:'Drums'};
export function playMusic({scene,sound,head,low,xr,changed,notify}){
 const here=document.querySelector('#band');
 const message=here.querySelector('output');
 const stages={},active=new Map(),picker=new T.Raycaster();
 const group=new T.Group(),forward=new T.Vector3();
 group.name='The travelling orchestra';group.visible=false;scene.add(group);
 let t=0,site=0,kind='',stage=null,lastRefresh=-1,pending=false;
 const score=songbook(hit,sync,()=>localStorage);

 // In XR, stay put in the garden as the guest leans around the instruments.
 // On a screen, leave the whole lower ribbon of controls clear of the keys.
 function place(){
   const pose=head();
   pose.getWorldPosition(group.position);
   if(xr()){
     forward.set(0,0,-1).transformDirection(pose.matrixWorld);
     group.rotation.set(0,Math.atan2(-forward.x,-forward.z),0);
     group.position.addScaledVector(forward.set(0,0,-1).applyQuaternion(group.quaternion),2.54);
     group.position.y+=.013;
     group.scale.setScalar(1);
   }else{
     const span=2.64*Math.tan(pose.fov*Math.PI/360)/pose.zoom;
     const reserve=Math.min(.55,(here.offsetHeight+32)/innerHeight);
     pose.getWorldQuaternion(group.quaternion);
     group.position.add(forward.set(0,span*(reserve-.079),-2.64).applyQuaternion(group.quaternion));
     group.scale.setScalar(Math.min(1.08,span*pose.aspect/1.63,span*(1-reserve)/1.245));
   }
   group.updateMatrixWorld(true);
 }
 function hit(n,level){
   stage.hit(n,t);sound.instrument(kind,n,level);notify?.(n);
 }
 function tab(action){
   if(instruments[action])return instruments[action];
   if(action==='record')return score.mode==='record'?'Finish':'Record';
   if(action==='echo')return ['demo','echo'].includes(score.mode)?'End echo':'Play echo';
   if(action==='mute')return sound.enabled?'Mute':'Sound on';
   return score.mode==='listen'?'Stop':'Play back';
 }
 function description(vr){
   if(!sound.enabled)return 'Tap Sound on to hear the notes.';
   return score.line()||(vr?'Pinch or hold the trigger and sweep across the notes.':'Tap, sweep, or use keys 1–8 to play.');
 }
 function sync(){
   message.textContent=description(false);
   for(const b of here.querySelectorAll('[data-band]')){
     const action=b.dataset.band;
     if(action==='close')continue;
     b.textContent=tab(action);
     if(instruments[action])b.setAttribute('aria-pressed',String(action===kind));
     if(action==='again')b.disabled=!score.size&&score.mode!=='record';
     if(action==='mute')b.hidden=sound.enabled;
   }
   // Sweeping across eight strings in one tracking frame still needs
   // only one new texture for the sign. Keep the music on the input beat.
   pending=score.mode==='record'&&t-lastRefresh<.145;
   if(!pending){lastRefresh=t;changed()}
 }
 function choose(action){
   if(action==='close'){stop();return}
   if(action==='mute'){
     document.querySelector('#audio').click();
   }else if(instruments[action]){
     if(stage)stage.root.visible=false;
     kind=action;
     stage=stages[kind]??=musicStage(group,kind,low);
     stage.root.visible=true;
     group.updateMatrixWorld(true);active.clear();
   }else{score.play(action);return}
   sync();
 }
 function open(id){
   if(site)return;
   sound.unlock();site=id;
   group.visible=true;here.hidden=false;
   document.body.classList.add('composing');
   choose(site===5?'bells':'harp');place();
 }
 function stop(){
   if(!site)return;
   site=0;score.finish();sound.instrument();
   active.clear();here.hidden=true;group.visible=false;
   document.body.classList.remove('composing');
   changed();
 }
 function sign(){
   const command=(action,mode='',size=36)=>[tab(action),()=>choose(action),mode,size];
   return [
    [.21,['Orchestra',null,'heading',38],command('mute'),['Close',stop]],
    [.25,[description(true),null,'',34]],
    [.27,...Object.keys(instruments).map(k=>command(k,kind===k?'gold':''))],
    [.27,command('record'),score.size||score.mode==='record'?command('again'):['Play back',null,'',34],command('echo')]
   ];
 }
 function cast(ray){
   if(!site)return;
   picker.ray.copy(ray);
   return picker.intersectObjects(stage.hits,false)[0];
 }
 function move(id,ray){
   if(!site)return;
   const result=cast(ray),hand=active.get(id);
   if(hand){
     const n=result?.object.userData.note;
     if(n!==undefined&&n!==hand.note){
       // A quick glissando can cross several strings between display frames.
       const from=hand.note??n,dir=Math.sign(n-from);
       if(dir)for(let i=from+dir;i!==n;i+=dir)score.press(i);
       score.press(n);
     }
     hand.note=n;
   }
   return result?.distance;
 }
 function down(id,mode,ray){
   if(!site)return false;
   active.set(id,{mode});move(id,ray);return true;
 }
 function up(id,mode){
   if(!active.has(id)||mode&&active.get(id).mode!==mode)return false;
   active.delete(id);return true;
 }
 function keys(e){
   if(!site)return false;
   if(e.ctrlKey||e.altKey||e.metaKey)return true;
   if(e.key==='Escape'){stop();return true}
   if(/^[1-8]$/.test(e.key)){
     e.preventDefault();if(!e.repeat)score.press(+e.key-1);
   }
   return true;
 }
 function tick(dt,id){
   if(!site)return;
   if(site!==id){stop();return}
   if(!xr())place();
   t+=dt;score.frame(dt);stage.tick(t,score.hint);
   if(pending&&t-lastRefresh>=.145)sync();
 }
 for(const b of here.querySelectorAll('[data-band]'))b.onclick=()=>choose(b.dataset.band);
 return {open,stop,sign,move,up,down,keys,tick,get active(){return !!site},get site(){return site}};
}
