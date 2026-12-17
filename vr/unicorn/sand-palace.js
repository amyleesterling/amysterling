import * as T from 'three';
import {shadow} from '../cretaceous/field.js';
import {picked} from './little-friends.js?v=pomelo49';
import {V,TAU,PI,sin,cos,atan2,max,min,s,clamp,stop,score} from './coast-jewels.js?v=tide55';
import {coastSites} from './coast-plan.js?v=tide55';
import {keep,pierY} from './sand-moulds.js?v=queen60';
import {keeper} from './sand-keeper.js?v=queen60';
import {allowed,capacity,inlays,loadPalace,savePalace} from './sand-inlays.js?v=queen60';
import {trophies,jewelPrizes} from './echo-score.js?v=harp59';
import {names,cases,prizeOffset} from './shell-sculpt.js?v=queen60';
import {pennant} from './shell-print.js?v=queen60';
import {playLines} from './play-lines.js?v=queen60';

const line=id=>playLines['queenie-'+id];
const tell=id=>playLines['shellroom-'+id];
const prints=['prints','stars','drops'];
const labels=[['Conch spires','Pearl domes','Watchtowers'],['Heart','Sea curl','Star'],
  ['Shells','Starfish','Pearls'],['Open gate','Undo','Start over'],['Wave','Splash','Decorate']];
// Thin, translucent films. Lighting is evaluated separately for each
// eye. The highlights follow the sun as you walk around the drawbridge.
function seaFoam(){
 const film=new T.MeshStandardMaterial({transparent:true,depthWrite:false});
 film.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 eye=normalize(vViewPosition);
     vec3 n=inverseTransformDirection(normal,viewMatrix);
     vec3 q=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
     float side=clamp(dot(eye,normal),0.,1.);
     float edge=pow(1.-side,1.45);
     float disk=1.-smoothstep(.12,.47,length(q-vec3(-.54,.707,.451)));
     float line=1.-smoothstep(.038,.201,abs(q.y+.24));
     vec3 tint=.5+.5*cos(vec3(4.17,2.09,0.)+7.6*n.y+11.*side);
     float spark=1.-smoothstep(.016,.194,length(q-vec3(.275,.889,-.366)));
     outgoingLight=vec3(.111,.576,.914)+tint*vec3(1.16,.595,.221)+.54*edge;
     outgoingLight+=vec3(3.57)*(disk+spark)+vec3(.744,.594,.447)*line;
     diffuseColor.a=min(.949,.081+.858*edge+.43*line+spark+disk+.119*side);
     #include <opaque_fragment>`);
 };
 return film;
}
function scatter(root,low,spray){
 const count=low?73:144;
 const g=new T.SphereGeometry(1,spray?low?12:18:5,spray?low?9:12:4);
 const mat=spray?seaFoam():new T.MeshStandardMaterial({color:0xfdb75e,roughness:.739});
 const dust=new T.InstancedMesh(g,mat,count);
 dust.name=spray?'Tide bubbles':'Falling sand';dust.frustumCulled=false;root.add(dust);
 const pose=new T.Object3D();
 return dt=>{
   dust.visible=dt>=0&&dt<1.263;
   if(!dust.visible)return;
   let n=0;
   for(let i=0;i<count;i++){
     const h=(i*.7622)%1,u=dt-.523*h;
     if(u<0||u>.735)continue;
     const a=i*2.39996,v=u/.735,w=sin(PI*v);
     if(spray){
       // Break away from the two sides of the bridge. The space over
       // its centre stays clear so Queenie's expression is always visible.
       const dx=.485+.414*v+.179*cos(a)*w;
       pose.position.set(i%2?dx:-dx,.31+w*(.43+.91*h),1.097+.099*cos(a)+.312*v*sin(a));
     }else{
       const r=.491+.637*(1-h)+.739*u;
       pose.position.set(cos(a)*r,1.053+1.616*h+.637*w-u*u*3.174,sin(a)*r*.76);
     }
     pose.scale.setScalar(.001+w*(.008+(i*.532%1)*(spray?.05:.018)));
     pose.updateMatrix();dust.setMatrixAt(n++,pose.matrix);
   }
   dust.count=n;dust.instanceMatrix.needsUpdate=true;
 };
}
export function sandPalace(parent,options,mat){
 const {low,sound}=options;
 const {entry,aim}=coastSites.find(v=>v.id==='sails');
 const {root,local,near,blocks,yAt}=stop(parent,'sails',Math.hypot(entry[0]-aim[0],entry[1]-aim[1]));
 const castle=keep(root,options,mat,yAt),flag=pennant(root,mat);
 const state=loadPalace(options.palaceStorage);
 const queen=keeper(root,mat,low),gems=inlays(root,low,state.pieces);
 const grains=scatter(root,low,false),foam=scatter(root,low,true);
 shadow(root,0,.435,0,4.143,2.219,.649);
 let {stage,type,banner,stamp}=state;
 let page=min(3,Math.floor(stamp/5)),confirm=false,locked=-1;
 let pour=-10,raise=-10,gate=-10,wave=-10,splash=-10,resumed=stage===3;
 let stored=true;
 const book=options.echoes||trophies;
 function save(){
   resumed=false;
   stored=savePalace({type,banner,stage,stamp,pieces:gems.pieces},options.palaceStorage);
 }
 function prompt(){
   if(stage<3)return line(['towers','flag','shell'][stage]);
   if(stage===4)return tell('ready');
   if(confirm)return tell('clear');
   if(gems.selected)return tell('edit');
   if(resumed)return tell('return');
   if(locked>=0)return tell('locked');
   return tell('paint');
 }
 const answer=(message,hz=494,notes)=>score(root,message,hz,notes);
 const notify=()=>answer(prompt(),392+stage*47,[1,1.25,1.5,2]);
 const no=id=>answer(tell(id),311,[1,1.122]);
 function surface(ray,hit){
   // Turn the double-sided arches towards the pointer and work entirely
   // in palace space so even a stamp on the far side survives a reload.
   const n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
   if(n.dot(ray.ray.direction)>0)n.negate();
   n.applyQuaternion(root.getWorldQuaternion(new T.Quaternion()).invert());
   const p=root.worldToLocal(hit.point.clone());
   return {p:p.toArray(),n:n.toArray()};
 }
 function dress(id){
   const six=[];
   root.updateWorldMatrix(true,true);
   const front=V(0,0,-1).transformDirection(root.matrixWorld);
   for(const side of [-1,1]){
     for(const [x,y,size] of [[1.013,.707,2],[.625,.71,0],[1.207,1.137,0]]){
       const ray=new T.Raycaster(root.localToWorld(V(x*side,y,3)),front);
       const hit=ray.intersectObject(castle.walls,false)[0];
       if(hit)six.push({id,size,spin:0,...surface(ray,hit)});
     }
   }
   gems.reset(six);
 }
 function ids(){
   return page===3?jewelPrizes.map(([,i])=>i+prizeOffset):Array.from({length:5},(_,i)=>page*5+i);
 }
 function tray(id){
   if(stage!==3||confirm)return;
   const open=allowed(book);
   if(id==='next'||id==='prev'){
     page=(page+cases.length+(id==='next'?1:-1))%cases.length;
     id=ids()[0];
   }
   if(!ids().includes(id))return;
   gems.select();resumed=false;
   if(!open.has(id)){locked=id;return no('locked')}
   locked=-1;stamp=id;save();
   return answer(tell(page===3?'gems':'pick'),392+id*12,[1,1.25]);
 }
 function readout(){
   if(stage!==3||confirm)return;
   const selected=gems.selected;
   const suffix=stored?'':' · This visit only';
   if(selected)return {line:'Editing '+names[selected.id]+' · Size '+(selected.size+1)+'/5 · '+(selected.spin*15)+'°'+suffix,editing:true};
   const open=allowed(book);
   const items=ids().map((id,index)=>({
     id,label:names[id],locked:!open.has(id),cost:page===3?jewelPrizes[index][0]:0
   }));
   const count=gems.length+'/'+capacity;
   const needed=items.find(c=>c.id===locked);
   const label=needed?needed.label+' · '+book.bank+'/'+needed.cost+' gems':names[stamp]+' · '+count;
   return {line:cases[page]+' · '+label+suffix,tray:{items,stamp:locked>=0?-1:stamp}};
 }
 function edit(i){
   if(i===4){gems.select();return notify()}
   const result=i===3?gems.erase():i===2?gems.turn():gems.resize(i===0?1:-1);
   if(result!==true)return no(result);
   save();
   return answer(tell(i===3?'erase':'edit'),[622,415,523,392][i],[1,1.333]);
 }
 function choose(i,t){
   if(!Number.isInteger(i)||i<0||i>=gamePlay.choices.length)return;
   if(stage<3){
     if(stage===0){type=i;pour=t}
     else if(stage===1){banner=i;raise=t}
     else{stamp=i;dress(i)}
     stage++;save();
     return stage===3?answer(line(prints[i]),440,[1,1.33,1.5,2]):notify();
   }
   if(stage===3){
     if(confirm){
       confirm=false;
       if(i===1){
         gems.reset();type=banner=page=stage=stamp=0;save();
       }
       return notify();
     }
     if(gems.selected)return edit(i);
     locked=-1;resumed=false;
     if(i===2){confirm=true;return notify()}
     if(i===1){
       if(!gems.back())return no('first');
       save();return answer(tell('undo'),523,[1,.833,.667]);
     }
     stage=4;gate=t;wave=t+2.06;save();
     return answer(line('gate'),330,[1,1.25,1.5,1.75,2]);
   }
   if(i===2){
     stage=3;splash=wave=-10;save();return notify();
   }
   if(!i){wave=max(t,gate+1.88);return answer(line('hello'),494,[1,1.5,1.33,1.5])}
   splash=max(t,gate+1.96);
   sound?.bubbles?.(root.localToWorld(V(0,.421,1.16)),8);
   return answer(line('splash'),392,[1,1.125,1.25,1.5,2]);
 }
 const gamePlay={
   title:'Sand palace',choose,tray,
   get prompt(){return prompt()},
   get readout(){return readout()},
   get choices(){
     if(confirm)return ['Keep palace','Clear all'];
     if(gems.selected)return ['Bigger','Smaller','Turn','Remove','Done'];
     return labels[stage];
   },
   focus(active,t){
     if(active&&stage===4&&t-gate>6)wave=t;
     if(!active){
       confirm=false;locked=-1;
       if(gems.selected)gems.select();
     }
   },
   framing(t,aspect){
     const reveal=stage===4?s(t-gate,.42,2.34):0;
     const wide=aspect>.84;
     const short=1-s(globalThis.innerHeight||780,340,647);
     const lift=stage===3?(wide?.047+.068*short:.104):0;
     // Make room for the flag and the tray, especially in landscape.
     const wideView=stage===3&&wide?.925-.177*short:1;
     const hop=wide?s(t-splash,-.061,.292)*(1-s(t-splash,.518,.955)):0;
     return {turn:-lift-((wide?.244:.221)-.054*hop)*reveal,
       zoom:wideView+reveal*((wide?1.69:1.17)-.156*hop)};
   }
 };
 function tick(t,eye){
   if(!near(eye))return;
   const enter=stage===4?t-gate:-1,open=s(enter,0,1.12);
   const look=local(eye);
   castle.draw(open);
   castle.update(t,type,1.207+2.062*s(t-pour,0,.914));
   queen.pose(t,enter,t-wave,t-splash,clamp(atan2(look.x,look.z-1.22),-1.3,1.3));
   flag(banner,t,s(t-raise,0,.76));grains(t-pour);foam(t-splash);gems.frame(t);
 }
 function place(ray,hit){
   const moved=gems.selected;
   if(!moved&&(locked>=0||!allowed(book).has(stamp)))return no('locked');
   const {p,n}=surface(ray,hit);
   // Leave the inside of the moving drawbridge and the lanterns clear.
   const x=Math.abs(p[0]),y=p[1],z=p[2];
   if(y<.51||n[1]<-.68||x<.478&&y<1.444||
     z>.35&&x<.8&&y>.875&&y<1.19||x<.215&&z>.578&&y<1.713)return no('spot');
   const design=moved||{id:stamp,size:2,spin:0};
   const result=gems.put({...design,p,n});
   if(result!==true)return no(result);
   if(moved)gems.select();
   locked=-1;save();
   const voice=moved?'moved':stamp>=prizeOffset?'prize':stamp===13?'wings':stamp===10?'blossom':
     stamp===6?'fish':stamp>=5&&stamp<10?'reef':'place';
   return answer(tell(voice),[440,494,587,659,740][stamp%5],[1,1.5]);
 }
 function touch(ray,t){
   if(!root.visible||local(ray.ray.origin).length()>16)return;
   const fromFront=local(ray.ray.origin).z>.553;
   const close=queen.stage.visible&&picked(ray.ray,[[queen.stage.localToWorld(V(0,.289,0)),.441]])===0;
   const gateHit=fromFront&&picked(ray.ray,[[root.localToWorld(V(0,pierY+.406,.613)),.425]])===0;
   const top=castle.tops[type];
   const hit=ray.intersectObjects([castle.walls,top.mesh,top.trim],false)[0];
   if(stage===4&&close&&fromFront)return choose(t-wave<1.6?1:0,t);
   if(stage===3&&!confirm){
     const item=gems.hit(ray,hit?.distance??16);
     if(item>=0){
       gems.select(item);locked=-1;resumed=false;
       return answer(prompt(),659,[1,1.25]);
     }
     if(gateHit&&(!hit||root.worldToLocal(hit.point.clone()).z<.553)&&!gems.selected)return choose(0,t);
   }
   if(!hit&&!gateHit)return;
   if(confirm||stage<3)return answer(prompt());
   if(stage===4)return choose(hit&&!gateHit?2:0,t);
   if(!hit||t-pour<.887)return no('spot');
   return place(ray,hit);
 }
 return {root,gamePlay,tick,touch,blocked:(x,z,r)=>blocks(x,z,r,1.68,1.42,.031)};
}
