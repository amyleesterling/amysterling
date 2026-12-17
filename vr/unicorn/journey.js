import * as T from 'three';
import {V,shadow,group} from '../cretaceous/field.js';
import {pegasus} from './pegasus.js?v=silhouette28';
import {raspberry} from './raspberry.js?v=canter33';
import {highView,highCamera,fogEnd} from './estate-skyline.js?v=silhouette28';
import {airshow,showLength,showLens} from './lookout.js?v=silhouette28';
import {gardenStory} from './garden-story.js?v=rose62';
import {maribelSteps} from './garden-steps.js?v=silhouette28';
import {gardenRoam} from './garden-roam.js?v=rose62';
import {royalSteps} from './royal-steps.js?v=rose62';
import {spell} from './magic.js?v=pearl7';
import {loadScenery,colors,sculpt,horizon,altitude,routeLength} from './horizon.js?v=rose62';
import {procession} from './carriage.js?v=rose62';
import {lines} from './dialogue.js?v=rose62';
import {sightlines} from './sightlines.js?v=rose62';
import {sites,nextSite,atSite,gardenHeight,bridgeAt,hedgerows} from './estate-plan.js?v=vista25';
import {gardenFlight,wingspan,wingStop,calls} from './butterfly-route.js?v=vista25';
import {swallowtail} from './swallowtail.js?v=vista25';
import {orchard} from './gardens.js?v=rose62';
import {satellitePalaces} from './satellite-palaces.js?v=petals36';
import {palace,palaceFloor,gardenPortal} from './palace.js?v=rose62';
import {sections,stations,shortcuts,atPalace,coachAt,framing,dockOrigin,seatedEye,watchingEye,boardWalk,greetingLength} from './processional.js?v=rose62';

const {clamp,smoothstep:s}=T.MathUtils,{sin,cos,abs}=Math;

export function hostess(parent,pony,sound,low){
  const pivot=group(parent);
  pivot.add(pony.root);
  const magic=spell(parent,'maribel',{tint:0xffc649});
  const shade=shadow(parent,0,.01,0,1.54,2.55,.75);
  const feet=pony.meshes[0].skeleton.bones.filter(b=>b.name.endsWith('_Hoof')).map(bone=>({
    bone,patch:shadow(parent,0,.012,0,.39,.46,.58)
  }));
  const steps=royalSteps(pony.height,pivot);
  let cast=-40,wave=-40;
  const mouth=V(),here=V();
  let fit,turn=0,bow=0,settled=false,rest=0;
  const planted=[];
  function footprint(i,phase,contact,leg){
    const down=phase<=contact;
    if(down&&planted[i]===false)sound.hoof?.(i,leg.tipX,leg.tipZ,pivot.position.y,dockOrigin.z);
    planted[i]=down;
  }
  function greet(t,pet=false){
    if(t-wave<.61)return;
    if(pet)cast=t;
    wave=t;
    sound.sing(pivot.position,523,[1,1.25,1.5,2],.104);
  }
  function update(t,dt,phase,age,eye,stroll,guide){
    let state,cut=!settled;
    const previous=pivot.rotation.y;
    if(stroll){
      fit??=maribelSteps(pony,pivot,dockOrigin,low);
      state=fit.apply(guide,dt);
    }else{
      here.copy(pivot.position);
      state=steps(phase,age);
      cut||=here.distanceTo(pivot.position)>.89;
    }
    const p=pivot.position,heading=pivot.rotation.y,walk=state.walk;
    const yaw=Math.atan2(eye.x-p.x,eye.z-p.z)-heading;
    const watch=stroll?guide.watch:0;
    const glance=clamp(Math.atan2(sin(yaw),cos(yaw)),-.51,.51)*s(cos(yaw),-.98,-.64);
    const target=glance*(phase==='welcome'?1:1-walk)*(1-watch)-.41*watch;
    // Ease her gaze away from the viewer as she starts to turn. This
    // also avoids a sudden head flick when the viewer crosses behind her.
    const arc=Math.abs(Math.atan2(sin(heading-previous),cos(heading-previous)));
    const limit=Math.max(.26*dt,1.22*dt-.71*arc);
    turn=cut?target:turn+clamp((target-turn)*(1-Math.exp(-6*dt)),-limit,limit);
    const pat=s(t-cast,0,.42)*(1-s(t-cast,1.11,1.98));
    const nod=Math.max(s(t-wave,0,.62)*(1-s(t-wave,.92,1.83)),phase==='welcome'?.61*s(age,1.25,1.82)*(1-s(age,1.97,2.65)):0);
    bow=cut?nod:bow+clamp(nod-bow,-2.43*dt,2.43*dt);
    settled=true;
    // Continue a listening gesture across the button press. Reset its
    // clock only between full strides or when cutting to a new location.
    rest=stroll?stroll.resting:cut?age:walk>=.99?0:rest+dt;
    pony.update(t,{...state,turn,rest,bow,pet:pat,
      footprint:(stroll?.moving||!stroll&&state.print)&&dt?footprint:null});
    const jaw=pony.meshes[0].morphTargetInfluences;
    jaw[0]=Math.max(jaw[0],sound.jaw());
    pony.mouth.getWorldPosition(mouth);magic(t-cast,mouth);
    const floor=p.y+((stroll?.moving||stroll?.site>0) ? .027 : atPalace(phase) ? .044 : 0);
    shade.position.copy(p);shade.position.y=floor+.003;
    shade.rotation.copy(pivot.rotation);shade.rotateX(-Math.PI/2);
    for(const {bone,patch} of feet){
      bone.getWorldPosition(here);
      const y=stroll?state.terrain(here.x,here.z):p.y;
      patch.position.copy(here);patch.position.y=stroll?y+.029:floor+.006;
      patch.rotation.copy(pivot.rotation);patch.rotateX(-Math.PI/2);
      patch.material.opacity=.54*(1-s(here.y-y,.078,.232));
    }
  }
  return {update,greet,meshes:pony.meshes,pivot};
}

// Two asynchronous loads after the invitation. A failed later load is
// retryable without replacing the stage in which the guest is standing.
export async function journey(root,{loader,textures,sound,eye,observer,xr,detailCamera=()=>xr()?null:eye,low,reduced,keys,dispose,
    present,choose,guide,showMap,progress,preview,paintSky,makeMusic,onToy,prizes=[],reward=-1}){
  const [pony,assets]=await Promise.all([
    raspberry(loader,'maribel'),loadScenery(loader,textures)
  ]);
  const hostessGroup=group(root),host=hostess(hostessGroup,pony,sound,low);
  const lawn=group(root),meadow=orchard(lawn,assets,low),sky=horizon(root,assets,low);
  const trimOrchard=sightlines(lawn);
  // A short blink hides one change of bearing as the guest sits down.
  // The headset keeps its own orientation for the whole walk.
  const blink=new T.Mesh(new T.SphereGeometry(1.54,16,8),new T.MeshBasicMaterial({
    color:0x211333,transparent:true,depthTest:false,depthWrite:false,side:T.BackSide,toneMapped:false
  }));
  blink.visible=false;blink.renderOrder=997;blink.frustumCulled=false;root.add(blink);
  const realm=group(root,0,altitude,-routeLength),car=group(root),islands=group(root);
  assets.sky.mapping=T.EquirectangularReflectionMapping;
  let running=true,phase='welcome',age=0,t=0,paused=false,outside=false,open=0,wish=-20,lastBell=-20;
  let playingSky=false,duet,crew,castle,companions,crewLoad,castleLoad,request=0,pending='',failure='',lastLine='',free=false;
  const cameraPos=V(),visitor=V(),spot=V(),rayHit=V(),lastEye=V();
  const fog=new T.Fog(0xffe5ee,520,980),day=new T.Color(0xffe5ee),evening=new T.Color(0x957ab1);
  let where=0,moment=null,flight=null,butterfly,frameFamily=false,stroll=null,guidePose;
  let roam;
  let yaw=0,pitch=0,lens=1,shot,cart=coachAt('welcome',0),trailSign=-1;
  function wantCrew(){
    if(!crewLoad)crewLoad=Promise.all([
      pegasus(loader,'dawn'),pegasus(loader,'dusk'),
      loader.loadAsync('assets/coach/seal.glb?v=silk8').catch(()=>null)
    ]).then(([dawn,dusk,seal])=>{
      if(!running){dispose(dawn.root);dispose(dusk.root);if(seal)dispose(seal.scene);return}
      const relief=seal?.scene.getObjectByProperty('isMesh',true)?.geometry;
      crew=procession(car,[dawn,dusk],low,relief);
      if(seal)dispose(seal.scene);
    }).catch(err=>{crewLoad=null;throw err});
    return crewLoad;
  }
  function wantCastle(){
    if(!castleLoad)castleLoad=Promise.all([
      sculpt(loader,'coach/gate'),colors(textures,'court'),colors(textures,'grotto'),textures.loadAsync('../egypt/limestone.jpg'),
      sculpt(loader,'coastal_cliff_02','../nursery/assets/'),
      loader.loadAsync('assets/coach/guardians.glb').catch(()=>null),
      textures.loadAsync('assets/coach/rose-loom.webp').catch(()=>null)
    ]).then(([gate,court,grotto,stone,cliff,pair,loom])=>{
      const guardians=pair?.scene.getObjectByProperty('isMesh',true);
      if(!running){if(pair)dispose(pair.scene);dispose(gate);dispose(cliff);court.dispose();grotto.dispose();stone.dispose();loom?.dispose();return}
      companions=satellitePalaces(islands,{stone},low);
      roam=gardenRoam(realm,{loader,low,dispose,sound});
      castle=palace(realm,{...assets,gate,stone,loom,cliff,guardians,prizes,ponyLane:roam.inLane,views:[assets.day,court,grotto]},low);
    }).catch(err=>{castleLoad=null;throw err});
    return castleLoad;
  }
  function performing(){return !!moment?.duet&&moment.age<showLength}
  function description(){
    const page=storyPage();
    if(!pending&&performing()){
      page.pause=true;page.paused=moment.hold;page.primary='';
      if(!crew&&moment.age>=3.22)page.text='Calling Dawn and Dusk…';
      else if(moment.age>=3.52)page.text=moment.age<7.4?lines.entrance:'';
    }else if(!pending&&moment?.missed)page.text='Dawn and Dusk missed us. Try the rainbow again.';
    return page;
  }
  function storyPage(){
    if(stroll&&!pending)return stroll.page(paused,moment);
    if(flight){
      const i=wingStop(flight.time),stop=calls[i];
      return {phase,title:stop.title,text:lines[stop.line],tour:true,site:stop.site,free:false,
        primary:'Land here',extra:i===calls.length-1?'To the fountain':'Next view',
        skip:'Garden map',pause:!reduced,paused};
    }
    const section=sections[phase],moving=!!section.duration;
    const board=phase==='coach',flying=phase==='flight',garden=phase==='garden',hall=phase==='castle';
    let line=section.line||'';
    if(flying)line=age<5?lines.takeoff:age<13?lines.lake:age<21?lines.crossing:age<30?lines.tower:lines.landing;
    if(garden&&reward>=0&&age<7)line=[lines.rose,lines.snowflake,lines.star][reward];
    if(garden&&t-wish<4.8)line=lines.wish;
    if(hall&&t-wish<4.8)line=lines.bells;
    if(garden&&trailSign>=0)line=[lines.flowers,lines.winter,lines.crystals][trailSign];
    const site=garden&&where>0?sites[where]:null;
    if(site)line=lines[(moment?.site===where&&moment.answered?'answer-':'visit-')+site.id];
    const wandering=garden&&where<0;
    if(wandering)line='Follow a path or pick a spot on the map.';
    const waiting=pending&&!failure;
    const instant=phase==='seated'&&reduced&&!xr();
    const returning=phase==='doors'&&open>.9;
    return {phase,title:site?.title||section.title,site:garden?where:null,
      text:failure?'The path didn’t load. We can try again.':waiting?(pending==='entrance'?'Calling Dawn and Dusk…':'Finding the castle…'):line,
      primary:failure?'Try again':waiting?'':site?site.action:garden&&trailSign>=0?'Take this trail':instant?'Arrive instantly':returning?'Enter the hall':section.action||'',
      extra:pending?'':instant?'Play flight':flying&&!xr()?(outside?'Inside view':'Outside view'):board?'Pet Rose':hall?'Ring the bells':site?(nextSite(where)===0?'To the fountain':'Next stop →'):wandering?'To the fountain':garden?'Make a wish':'',
      skip:waiting?'':garden?'Garden map':moving?(flying?'Skip flight':'Skip ahead'):!atPalace(phase)?'Go to castle':'',
      pause:moving&&!waiting,paused,free};
  }
  function announce(){
    const page=description();lastLine=page.text;
    if(running)present(page,phase==='garden'&&!flight&&!stroll?.moving&&!pending&&!page.pause?castle?.activities?.[where]:null);
  }
  function reset(){
    if(stroll){
      stroll=guidePose=null;paused=false;progress(0);
      sound.lullaby?.();
    }
    if(flight){
      flight=null;paused=false;butterfly.root.visible=false;
      progress(0);
    }
    keys.clear();free=false;frameFamily=false;yaw=pitch=0;lens=1;trailSign=-1;where=0;moment=null;
  }
  function start(key,keepPosition=false){
    pending=failure='';
    if(!keepPosition)reset();
    if(phase==='garden'){reward=-1;moment=null}
    phase=key;age=0;paused=false;outside=false;wish=-20;
    // A direct garden visit doesn't need the flight team. When someone
    // walks back into the hall, prepare it before they reach the dock.
    if(!crew&&keepPosition&&key!=='garden')wantCrew().catch(()=>{});
    if(key==='castle'||key==='garden'||key==='stroll')open=1;
    else if(key!=='enter'&&!keepPosition)open=0;
    cart=coachAt(phase,age);
    if(xr()&&!keepPosition)snapXR();
    announce();progress(0);
    if(phase==='entrance'||phase==='board')sound.sing(visitor,523,[1,1.25,1.5,2]);
    if(phase==='flight')sound.sing(visitor,392,[1,1.25,1.5,2,2.5,3]);
    if(phase==='arrived')sound.sing(visitor,587,[2,1.5,1.25,1],.13);
    if(phase==='enter'||phase==='castle')chord();
  }
  function cancelTravel(){
    if(!pending)return;
    ++request;pending='';announce();
  }
  async function go(key,stop=0){
    if(!running)return;
    // Several map choices can share one asset request. Only the latest
    // destination may change the camera, even when both use the same scene.
    const ticket=++request;
    if(key==='garden'&&phase===key&&stop>0){
      pending=failure='';jumpTo(stop);return;
    }
    if(key==='welcome'){start(key);wantCrew().catch(()=>{});return}
    const needsCastle=atPalace(key)||key==='flight';
    const needsCrew=key!=='garden'&&key!=='stroll';
    if(needsCrew&&!crew||needsCastle&&!castle){
      pending=key;failure='';announce();
      try{
        await Promise.all([needsCrew?wantCrew():null,needsCastle?wantCastle():null]);
      }catch(e){
        if(!running||request!==ticket)return;
        console.error(e);
        failure={key,stop};pending='';announce();return;
      }
    }
    if(!running||request!==ticket)return;
    start(key);
    if(key==='garden'&&stop>0)jumpTo(stop);
    if(key==='garden'&&stop===-2)flyOver();
    if(key==='garden'&&stop?.walk)startWalk(stop.walk);
  }
  function chord(){
    if(phase==='castle'||phase==='enter')lastBell=t;
    const p=visitor.clone();p.y+=1;
    sound.sing(p,392,[1,1.25,1.5,2,2.5,1.5,2],.136);
    sound.sing(p,196,[1.25,1.5,2,1.5],.085);
  }
  function primary(){
    if(failure){go(failure.key,failure.stop);return}
    if(pending)return;
    if(phase==='garden'){
      if(where>0)playGarden();
      else if(trailSign>=0)guide(trailSign);
      else choose();
      return;
    }
    let next=sections[phase].next;
    if(phase==='doors'&&open>.9)next='castle';
    // Climbing aboard and flying are deliberate movement choices. Leave
    // the longer guided palace walks as stationary stops in the headset.
    if(reduced||xr()&&next!=='board'){
      if(next==='flight'&&reduced&&!xr())next='arrived';
      else if(next!=='flight'&&next!=='entrance'&&sections[next].duration)next=sections[next].next;
    }
    go(next);
    if(phase==='entrance'||crew)wantCastle().catch(()=>{});
  }
  function flyOver(time=0){
    if(pending||phase!=='garden'||xr())return;
    if(!butterfly)butterfly=swallowtail(realm);
    reset();wish=-20;reward=-1;
    if(reduced&&time===0)time=1.2;
    flight={time};announce();progress(time/wingspan);
  }
  function walkStop(){
    where=stroll.site;moment=null;wish=-20;
    yaw=pitch=0;lens=1;paused=false;
    if(stroll.finished||stroll.bedtime)sound.lullaby?.('prepare');
    if(stroll.bedtime)moment={site:10,bedtime:true,started:t,age:0,note:0};
    if(xr()){
      const {pos,aim}=stroll.pose(1.6,true);
      if(stroll.bedtime)pos.set(103.15,1.51,-169.08);
      const x=pos.x,z=pos.z,h=palaceFloor(x,z,open);
      const entry=sites[where]?.entry;
      observer.rotation.y=Math.atan2(x-aim.x,z-aim.z);
      if(h===null&&entry)observer.position.set(entry[0],1.51,entry[1]).add(dockOrigin);
      else observer.position.set(x,1.51+(h||0),z).add(dockOrigin);
    }
    progress(stroll.progress);
    announce();
  }
  function startWalk(marker='start'){
    if(phase!=='garden'||pending)return;
    reset();reward=-1;
    stroll=gardenStory(marker,reduced||!!xr());
    walkStop();
  }
  function finishWalk(){
    if(!stroll.moving||xr()){jumpTo(where);return}
    const {x,z}=visitor;
    reset();
    if(!moveTo(x,z))jumpTo(0);
  }
  function guideCommand(which){
    if(which==='pause'&&(stroll.moving||stroll.playing)){paused=!paused;announce();return}
    if(which==='reset'){finishWalk();return}
    if(which==='skip'){
      if(stroll.moving||stroll.bedtime)showMap();
      else finishWalk();
      return;
    }
    if(stroll.moving){
      if(which==='primary'){stroll.arrive();walkStop()}
      else if(which==='extra')finishWalk();
      return;
    }
    if(which==='extra'&&stroll.bedtime){jumpTo(0);return}
    if(which==='primary'&&(stroll.finished||stroll.bedtime)){
      stroll.sleep();walkStop();return;
    }
    if(which==='extra'&&(stroll.finished||stroll.welcome)){chord();wish=t;return}
    if(which==='extra'||which==='primary'&&stroll.welcome){
      stroll.advance(reduced||!!xr(),guidePose?.watch);walkStop();return;
    }
    if(which==='primary')playGarden();
  }
  function command(which){
    if(which==='show'&&where===9){playGarden(true);return}
    if(which==='tour'){flyOver();return}
    if(which==='stroll'){startWalk();return}
    if(which==='pause'&&performing()&&!pending){
      moment.hold=!moment.hold;announce();return;
    }
    if(stroll&&!pending){guideCommand(which);return}
    if(flight){
      const i=wingStop(flight.time);
      if(which==='pause'&&!reduced){paused=!paused;announce()}
      if(which==='primary')jumpTo(calls[i].site);
      if(which==='extra'){
        if(i===calls.length-1)jumpTo(0);
        else flyOver(calls[i+1].arrive);
      }
      if(which==='skip')showMap();
      if(which==='reset'){jumpTo(0);return}
      return;
    }
    if(which==='primary')primary();
    if(which==='pause'&&sections[phase].duration){paused=!paused;announce()}
    if(which==='skip'&&!pending){
      if(phase==='garden')showMap();
      else go(sections[phase].duration?sections[phase].next:'dock');
    }
    if(which==='extra'&&!pending){
      if(phase==='seated'&&reduced&&!xr()){go('flight');return}
      if(phase==='flight'){outside=!outside;reset();announce()}
      if(phase==='coach')host.greet(t,true);
      if(phase==='garden'&&where!==0){jumpTo(where<0?0:nextSite(where));return}
      if(phase==='garden'||phase==='castle'){chord();wish=t;announce()}
    }
    if(which==='reset'){
      reset();if(xr())snapXR();announce();
    }
  }

  const scale=[0,2,4,5,7,9,11],waltz=[0,7,12,16,14,12,2,9,14,17,16,14,4,11,16,19,17,16,7,14,17,16,14,12];
  function playGarden(show=false){
    if(where<1||moment&&moment.age<.47||performing())return;
    if(where===9&&!show&&paintSky){paintSky();return}
    moment={site:where,started:t,age:0,note:0,answered:moment?.site===where&&moment.answered};
    if(where===9){
      // A direct map visit skips the carriage assets. Ask for them
      // only when the guest actually calls the rainbow.
      const event=moment;
      event.duet=true;event.hold=false;
      if(!crew)wantCrew().catch(()=>{
        event.duet=false;event.missed=true;
        if(moment===event)announce();
      });
      announce();
    }
    if(where===3)sound.sing(visitor,782,[1,1.25,1.5,1.25],.077);
    else if(where!==5&&where!==7&&where!==10)chord();
  }
  const birdCalls=[.52,1.61,6.4],sleepyCalls=[.8,1.44,2.16,2.54,12.1];
  function gardenMusic(){
    if(!moment)return;
    if(!moment.duet)moment.age=t-moment.started;
    if(moment.bedtime){
      moment.age=stroll.playing?stroll.resting:0;
      while(sleepyCalls[moment.note]<=moment.age){
        const i=moment.note++;
        const perch=V(103+(i%2?.36:-.35),.35,-172.2);
        if(moment.age-sleepyCalls[i]<.2)sound.chirp?.(perch.add(dockOrigin),i===4?2:0);
      }
      return;
    }
    // Wait for the last bell. Let the two chicks call before Rose
    // comments on their father's fan. Stay on this line until departure.
    const delay=moment.site===5?2.48:moment.site===10?2.03:moment.site===3?1.51:moment.site===9?2.21:.79;
    // Leave the rainbow reply until after both horses have flown. The full
    // recording needs three seconds and the entrance call starts at 3.52.
    if(!flight&&!performing()&&moment.age>=delay)moment.answered=true;
    if(moment.site===10){
      // Ignore past calls after a jump between viewpoints.
      while(moment.note<birdCalls.length&&moment.age>=birdCalls[moment.note]){
        const n=moment.note++;
        if(moment.age-birdCalls[n]<.35){
          const perch=n?V(102.5,1.3,-173):V(104.7,.36,-171.5);
          sound.chirp?.(perch.add(dockOrigin),n);
        }
      }
      return;
    }
    if(moment.site!==5&&moment.site!==7)return;
    const bells=moment.site===5,notes=bells?scale:waltz;
    if(moment.note<notes.length&&moment.age>=moment.note*(bells?.26:.31)){
      const n=moment.note++;
      sound.sing(visitor,(bells?523.25:261.63)*2**(notes[n]/12),[1],bells?.164:n%3===0?.144:.099);
      if(!bells&&n%3===0)sound.sing(visitor,130.81*2**([0,2,4,7][Math.floor(n/6)]/12),[1,1.5],.088);
    }
  }
  function jumpTo(index){
    if(phase!=='garden'||!sites[index])return false;
    reset();wish=-20;reward=-1;
    if(index===0){if(xr())snapXR();announce();return true}
    const [x,z]=sites[index].entry;
    const focus=sites[index].aim;
    const face=focus?Math.atan2(x-focus[0],z-focus[1]):0;
    if(xr())observer.rotation.y=face;
    if(!moveTo(x,z-routeLength))return false;
    yaw=face;
    pitch=[0,.076,.104,-.398,.062,.012,.051,.005,-.081,.133,-.088][index];
    frameFamily=index===10;
    return true;
  }
  // At a stable stop, walking or teleporting through an open threshold
  // changes the guide's next instruction without moving the visitor.
  function moveTo(x,z){
    if(!stations.includes(phase))return false;
    const localZ=z+routeLength;
    const y=palaceFloor(x,localZ,open);
    if(y===null)return false;
    // The landing ray may not jump a closed door.
    if(open<.87&&localZ< -17.36)return false;
    const first=!free;
    if(xr()){
      xr().getWorldPosition(lastEye);
      observer.position.x+=x-lastEye.x;observer.position.z+=z-lastEye.z;observer.position.y=altitude+1.51+y;
    }else{
      if(first){
        const e=new T.Euler().setFromQuaternion(eye.quaternion,'YXZ');
        yaw=e.y;pitch=e.x;
      }
      spot.set(x,altitude+1.55+y,z);
    }
    free=true;
    const before=trailSign,previous=where;trailSign=gardenPortal(x,localZ);
    where=localZ< -36.6?atSite(x,localZ):0;
    if(where!==previous)moment=null;
    if(localZ< -36.6&&phase!=='garden')start('garden',true);
    else if(localZ<=-17.36&&localZ> -35.85&&phase!=='castle')start('castle',true);
    else if(localZ> -17.36&&localZ< -10.8&&phase!=='doors')start('doors',true);
    else if(localZ> -9.14&&phase!=='dock')start('dock',true);
    else if(first||before!==trailSign||where!==previous)announce();
    return true;
  }
  function walk(dt){
    if(!stations.includes(phase)||!keys.size)return;
    const key=(a,b)=>Number(keys.has(a)||keys.has(b));
    const x=key('d','arrowright')-key('a','arrowleft'),z=key('w','arrowup')-key('s','arrowdown');
    const length=Math.hypot(x,z);
    if(!length)return;
    const start=free?spot:cameraPos;
    const angle=free?yaw:new T.Euler().setFromQuaternion(eye.quaternion,'YXZ').y;
    const pace=(phase==='garden'?(keys.has('shift')?7.1:4.05):2.77)*dt/length;
    const dx=(cos(angle)*x-sin(angle)*z)*pace,dz=(-sin(angle)*x-cos(angle)*z)*pace;
    if(!moveTo(start.x+dx,start.z+dz)&&!moveTo(start.x+dx,start.z))moveTo(start.x,start.z+dz);
  }
  function ground(ray){
    if(stroll||flight||!stations.includes(phase)||ray.direction.y>=-.002)return null;
    // Solve against the same height field used for walking. Bracket the
    // first crossing so a ray cannot land on a slope behind a nearer hill.
    const surface=d=>{
      ray.at(d,rayHit);
      const z=rayHit.z+routeLength;
      return rayHit.y-altitude-(bridgeAt(rayHit.x,z)?.082:gardenHeight(rayHit.x,z));
    };
    let d=(altitude-ray.origin.y)/ray.direction.y;
    if(phase==='garden'&&ray.origin.z+routeLength< -42){
      let lo=.35,hi=.35;
      if(surface(lo)<0)return null;
      do{lo=hi;hi=Math.min(24,hi+.45)}while(hi<24&&surface(hi)>0);
      if(surface(hi)>0)return null;
      for(let j=0;j<12;j++){
        const mid=(hi+lo)/2;
        if(surface(mid)>0)lo=mid;else hi=mid;
      }
      d=(lo+hi)/2;
    }
    if(d<.36||d>24)return null;
    ray.at(d,rayHit);
    const z=rayHit.z+routeLength,y=palaceFloor(rayHit.x,z,open);
    if(open<.87&&z< -17.36||y===null)return null;
    // A landing point behind the next maze wall isn't visible from here.
    if(phase==='garden'&&Math.abs(z+249)<42&&Math.abs(rayHit.x+86)<42){
      const a=ray.origin.x,b=ray.origin.z+routeLength;
      const dx=rayHit.x-a,dz=z-b;
      for(const [cx,cz,w,h] of hedgerows){
        // Intersect the X and Z travel intervals in wall-local space.
        const q=(Math.abs(dx)<1e-6?1e-6:dx),r=(Math.abs(dz)<1e-6?1e-6:dz);
        const u=(cx-a)/q,v=(cz-b)/r,du=w*.5/abs(q),dv=h*.5/abs(r);
        if(Math.max(0,u-du,v-dv)<Math.min(1,u+du,v+dv))return null;
      }
    }
    rayHit.y=altitude+y;
    return rayHit;
  }
  // A controller resting over a post should meet the same surface as a
  // tap. Distant activities and the portals can be visible through gaps.
  function gardenTarget(ray,signOnly=false){
    if(phase!=='garden'||flight||pending||stroll?.moving||stroll?.bedtime)return null;
    const post=stroll?null:castle.postHit(ray);
    if(!post&&signOnly)return null;
    let detail;
    if(where===0)detail=ray.intersectObjects(castle.targets,false)[0];
    else if(where>0){
      const visible=node=>{
        for(let n=node;n;n=n.parent)if(!n.visible)return false;
        return true;
      };
      const nearby=castle.features.filter(o=>o.userData.estate===where&&visible(o));
      detail=ray.intersectObjects(nearby,false)[0];
    }
    const near=post&&(!detail||post.distance<detail.distance)?post:detail;
    if(!near||near.distance>=(where===0?20:25)||signOnly&&near!==post)return null;
    if(where!==0||near===post){
      const path=ground(ray.ray);
      if(path&&near.distance>path.distanceTo(ray.ray.origin)-.05)return null;
    }
    return near;
  }
  function signTarget(ray){return gardenTarget(ray,true)}
  function select(ray){
    if(pending||flight)return;
    if(hostessGroup.visible&&ray.intersectObjects(host.meshes,false).length){
      host.greet(t,true);return;
    }
    if(stroll&&(stroll.bedtime||stroll.moving))return;
    if(phase==='coach'&&ray.intersectObject(car,true).length){primary();return}
    if(phase==='doors'&&open<.12&&ray.intersectObjects(castle.doors,true).length){primary();return}
    if(phase==='garden'){
      const hit=gardenTarget(ray);
      if(roam?.touch(ray,t,hit?.distance))return;
      if(hit){
        if(hit.stop!==undefined){jumpTo(hit.stop);return}
        if(hit.object.userData.playToy&&onToy){
          const event=hit.object.userData.playToy(t,hit,ray);
          if(event)onToy(event);return;
        }
        if(where===5&&hit.object.userData.ringBell){
          sound.instrument('bells',hit.object.userData.ringBell(t));return;
        }
        if(where===7&&hit.object.userData.music&&makeMusic){makeMusic();return}
        if(where>0){playGarden();return}
        const route=hit.object.userData.route;
        if(route===undefined)command('extra');else guide(route);
        return;
      }
    }
    if(phase==='castle'&&ray.ray.direction.y>.18){command('extra');return}
    const g=ground(ray.ray);if(g)moveTo(g.x,g.z);
  }
  function snapXR(){
    const p=observer.position;
    observer.rotation.y=0;
    if(['seated','flight','arrived'].includes(phase))p.copy(seatedEye).add(V(0,cart.y,cart.z));
    else if(phase==='welcome')p.set(2.79,1.51,.21);
    else if(!atPalace(phase)){
      // Change the origin once on accepting the invitation, leaving the
      // head free to look from Rose to the approaching team.
      p.copy(watchingEye);observer.rotation.y=2.34;
    }
    else{
      const ends={step:'dock',walk:'doors',enter:'castle',stroll:'garden'};
      p.copy(framing(ends[phase]||phase,0,1.6,cart,false).pos);p.y=altitude+1.51;
    }
  }
  function directCamera(dt){
    if(stroll)guidePose=stroll.pose(xr()?1.6:eye.aspect,reduced||!!xr(),moment);
    blink.visible=false;
    if(xr()){
      if(phase==='board'){
        observer.position.copy(boardWalk(age));
        observer.rotation.y=age<10.34?2.34:0;
        blink.material.opacity=s(age,10.04,10.26)*(1-s(age,10.43,10.76));
        blink.visible=blink.material.opacity>0;
        if(blink.visible)xr().getWorldPosition(blink.position);
      }
      if(phase==='flight')observer.position.copy(seatedEye).add(V(0,cart.y,cart.z));
      xr().getWorldPosition(visitor);return;
    }
    if(flight){
      const f=gardenFlight(flight.time,eye.aspect);
      const pos=V(f.x,f.y,f.z).add(dockOrigin);
      shot={pos,aim:pos.clone().add(V(f.dx,f.dy,f.dz)),fov:f.fov};
      butterfly.update(flight.time,f);
    }else if(stroll){
      const {pos,aim,fov}=guidePose;
      shot={pos:pos.add(dockOrigin),aim:aim.add(dockOrigin),fov};
    }else shot=framing(phase,age,eye.aspect,cart,outside);
    if(reduced&&phase==='entrance')shot=framing('coach',0,eye.aspect,cart,false);
    cameraPos.copy(shot.pos);
    if(!flight&&!stroll)walk(dt);
    if(free){
      eye.position.copy(spot);eye.rotation.set(pitch,yaw,0,'YXZ');
    }else{
      eye.position.copy(shot.pos);eye.lookAt(shot.aim);
      eye.rotation.reorder('YXZ');eye.rotation.y+=yaw;eye.rotation.x+=pitch;
    }
    let fov=free?64:shot.fov;
    if(free&&where===7){
      const [x,z]=sites[7].entry,d=Math.hypot(spot.x-x,spot.z+routeLength-z);
      const narrow=(1-s(eye.aspect,.47,1))*(1-s(d,.11,3.32));
      eye.rotation.y+=.153*narrow;
      fov+=6*narrow;
    }
    if(free&&frameFamily){
      // On narrow displays frame the hen as well as the open train. As
      // the visitor sets off again, ease back to their walking lens.
      const [x,z]=sites[10].entry,d=Math.hypot(spot.x-x,spot.z+routeLength-z);
      const zoom=clamp(eye.aspect*1.19,.51,1.72);
      fov+=(360/Math.PI*Math.atan(Math.tan(32*Math.PI/180)/zoom)-fov)*(1-s(d,.12,3.5));
      if(d>=3.5)frameFamily=false;
    }
    if(performing()&&!reduced)fov=showLens(eye,fov,moment.age,!!stroll,yaw,pitch);
    if(abs(eye.fov-fov)>.001||eye.zoom!==lens){eye.fov=fov;eye.zoom=lens;eye.updateProjectionMatrix()}
    eye.updateWorldMatrix(true,false);
    visitor.copy(eye.position);
  }
  // Flora uses per-camera visibility lists. A paused photo may face
  // away from the path. Refresh those lists without advancing any cues.
  let lookingDown=false;
  function frameDetails(camera){
    if(lookingDown)frame(0);
    if(lawn.visible){meadow(t,visitor,camera);trimOrchard(camera)}
    if(realm.visible&&castle){
      castle.update(t,open,s(t-wish,0,.8)*(1-s(t-wish,2.7,4.8)),lastEye,camera,moment,t-lastBell);
      if(open>.015&&lastEye.z< -17)roam.update(t,lastEye,stroll?.leg?.from===1,moment);
      else roam.hide();
    }
  }
  function overhead(view,turn,tilt){
    if(phase!=='garden'||!castle)return;
    const local=highCamera(view,dockOrigin,turn,tilt);
    if(!lookingDown){
      islands.visible=hostessGroup.visible=car.visible=false;
      if(butterfly)butterfly.root.visible=false;
      duet?.reset();
      lookingDown=true;
    }
    fog.near=245;fog.far=817;fog.color.copy(day);
    sky(t,view.position,routeLength,false,0,false,true);
    roam.hide();castle.update(t,open,0,local,view,null);
  }
  function frame(delta){
    lookingDown=false;
    const dt=paused||pending||stroll&&moment?.hold?0:delta;
    t+=dt;age+=dt;
    if(stroll){
      if(stroll.update(dt))walkStop();
      if(stroll.moving||stroll.playing)progress(stroll.progress);
      if(stroll.playing)sound.lullaby?.(stroll.resting,dt>0);
    }
    if(flight){
      if(!reduced)flight.time+=dt;
      if(flight.time>=wingspan)jumpTo(0);
      else{
        progress(flight.time/wingspan);
        const cue=calls[wingStop(flight.time)],age=flight.time-cue.arrive;
        const id=cue.site;
        if(id&&age>=-1.8&&moment?.site!==id){
          // The lantern lifts in front of the visitor. The lake and the
          // harps come alive as the butterfly reaches their stopping points.
          moment={site:id,started:t-age-1.8,age:age+1.8,note:0};
        }
      }
    }
    const {duration,next}=sections[phase];
    if(duration){
      if(age>=duration)start(next);
      else progress(age/duration);
    }
    if(phase==='enter')open=s(age,.29,2.47);
    if(moment?.duet&&!moment.hold){
      moment.age+=dt;
      if(!crew)moment.age=Math.min(moment.age,3.23);
      moment.started=t-moment.age;
      if(moment.age<=showLength)progress(moment.age/showLength);
    }
    cart=coachAt(phase,age);
    directCamera(dt);
    const d=cart.d;
    lawn.visible=d<61;
    if(performing()){
      const at=moment.age-3.6;
      sound.rainbow?.(at>=0?at:'prepare',dt>0&&!moment.hold&&at>=0);
      playingSky=true;
    }else if(playingSky){
      sound.rainbow?.();playingSky=false;
    }
    if(performing()&&crew){
      duet??=airshow(realm,crew);
      duet.update(moment.age);
    }else duet?.reset();
    car.visible=!!crew&&phase!=='welcome'&&visitor.z> -routeLength-20;
    if(car.visible)crew.pose(t,cart);
    const far=Math.hypot(visitor.x,visitor.z+routeLength+51);
    islands.visible=d>41&&visitor.z> -routeLength-64;
    const garden=visitor.z< -routeLength-22;
    const lift=garden?highView(visitor.y-altitude):0;
    fog.near=garden?(low?28:39)-lift*6:520;
    fog.far=garden?fogEnd(low,lift):980;
    if(islands.visible){islands.position.y=.56*sin(t*.51);companions?.(t,visitor,d)}
    realm.visible=!!castle&&d>66;
    if(realm.visible){
      lastEye.copy(visitor).sub(dockOrigin);
      gardenMusic();
    }
    frameDetails(detailCamera());
    hostessGroup.visible=stroll?!stroll.bedtime:(phase!=='garden'||far<27)&&phase!=='flight'&&phase!=='seated'&&phase!=='arrived'&&(phase!=='step'||age>1.3);
    if(hostessGroup.visible)host.update(t,dt,phase,reduced&&phase==='welcome'?greetingLength:age,visitor,stroll,guidePose);
    const pool=sites[8],twilight=stroll?.bedtime?1:garden?1-s(Math.hypot(visitor.x-pool.x,visitor.z+routeLength-pool.z),24,55):0;
    if(performing()){
      fog.near=43;fog.far=125;
    }
    if(stroll?.bedtime){
      // A twilight haze behind the family keeps the detail of the
      // little faces legible against distant blossoms and branches.
      fog.near=xr()?4.8:2.6;fog.far=fog.near+6.4;
      fog.color.setHex(0x45376f);
    }else fog.color.copy(day).lerp(evening,twilight);
    sky(t,visitor,d,outside&&!xr(),twilight,!!stroll?.bedtime);
    if(flight&&!reduced)sound.journey('butterfly',flight.time,dt>0?cart:null);
    else sound.journey(phase,age,dt>0?cart:null,t);
    if(!pending&&description().text!==lastLine)announce();
    if(preview&&phase==='welcome'&&age>3.26&&crew)start('entrance');
  }
  return {
    environment:assets.sky,fog,jumpTo,startWalk,
    get location(){
      if(phase!=='garden')return null;
      const at={x:visitor.x,z:visitor.z+routeLength,where:flight?calls[wingStop(flight.time)].site:where};
      if(stroll?.leg)at.leg=stroll.leg;
      return at;
    },
    frame,frameDetails,overhead,command,select,signTarget,ground,go,cancelTravel,
    get phase(){return phase},
    get time(){return t},
    playNote(n){castle?.activities?.[where]?.playNote?.(t,n)},
    playToy(action){
      if(action?.hz)sound.sing(visitor,action.hz,action.notes,.187);
    },
    get interactive(){return !flight&&!stroll&&stations.includes(phase)},
    get canTurn(){return !sections[phase].duration||phase==='flight'},
    get view(){return {yaw,pitch,lens}},
    look(h,v,k=lens){
      yaw=h;pitch=clamp(v,-1.01,1.01);lens=clamp(k,.8,2.87);
    },
    onXR(){
      if(phase==='welcome'&&xr())age=0;
      if(stroll){
        if(stroll.moving)stroll.arrive();
        if(!xr())observer.rotation.y=0;
        walkStop();return;
      }
      const id=flight?calls[wingStop(flight.time)].site:where;
      reset();outside=false;if(xr())snapXR();
      if(phase==='garden'&&id>0)jumpTo(id);else announce();
    },
    async launch(key){
      if(!shortcuts.includes(key))key='welcome';
      if(key!=='welcome')await Promise.all([key==='garden'?null:wantCrew(),atPalace(key)?wantCastle():null]);
      start(key);
      if(key==='welcome')wantCrew().catch(()=>{});
      else wantCastle().catch(()=>{});
    },
    stop(){running=false;roam?.stop();keys.clear();sound.journey();sound.rainbow?.();sound.lullaby?.()}
  };
}
