import * as T from 'three';
import {V,TAU,sin,cos,atan2,abs,max,clamp,s,lerp,stop,score} from './coast-jewels.js?v=tide55';
import {tide} from './coast-plan.js?v=tide55';
import {picked} from './little-friends.js?v=pomelo49';
import {dolphin} from './dolphin.js?v=tide55';
import {playLines} from './play-lines.js?v=queen60';

const phrase=k=>playLines['pod-'+k];
const interval=3.138,finish=2*interval+3.912;
const gate=(x,a,b,c,d)=>s(x,a,b)*(1-s(x,c,d));
function wetSkin(){
 const m=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.309,clearcoat:.546,
   clearcoatRoughness:.181,side:T.DoubleSide});
 m.customProgramCacheKey=()=> 'splashback';
 m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 waterLine;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    waterLine=(modelMatrix*vec4(transformed,1.)).xyz;
   `);
   shader.fragmentShader='varying vec3 waterLine;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float wet=1.-smoothstep(-.203,.19,waterLine.y);
    float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    float reflection=pow(max(0.,dot(reflect(-normalize(vViewPosition),normal),normalize(vec3(-.43,.74,.71)))),104.);
    outgoingLight+=vec3(.758,.846,.997)*reflection*.598;
    outgoingLight+=vec3(.093,.143,.281)*edge+wet*diffuseColor.rgb*vec3(.04,.21,.19);
    #include <opaque_fragment>
   `);
 };
 return m;
}
// This is the same long swell that moves the sea between the sandbanks.
function swell(x,z,t){
 return .062*sin(.49*x-1.44*z+t*1.94+.35*sin(.76*x+t*.63))
   +.023*cos(.97*x+.97*z-t*1.26)+.017*sin(z*2.22-t*1.89);
}
function spray(root,low){
 // A ring of foam follows each calf at the surface. Discrete drops
 // continue on ballistic paths after the calf has gone underwater.
 const count=low?48:93;
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,low?6:8,5),new T.MeshPhysicalMaterial({
   color:0xc5fffa,roughness:.162,clearcoat:.876,transparent:true,opacity:.811,depthWrite:false
 }),count*7);
 drops.name='Sea foam';drops.renderOrder=3;drops.frustumCulled=false;root.add(drops);
 const dummy=new T.Object3D();
 let n=0;
 const drop=(x,y,z,r,h)=>{
   dummy.position.set(x,y,z);dummy.scale.set(r,h,r);dummy.updateMatrix();drops.setMatrixAt(n++,dummy.matrix);
 };
 function burst(x,z,dt,size){
   if(dt<0||dt>1.29)return;
   for(let j=0;j<count;j++){
     const age=dt-(j*.817%1)*.186;
     if(age<0)continue;
     const a=j*2.4,w=j*.6391%1,k=.11+j*.241%1;
     const radius=.123+(k*1.334+.26)*age*size;
     const r=size*(.014+.026*w)*(1-s(age,.38,.93));
     const y=.038+size*age*(2.431+w*1.742)-4.905*age*age;
     if(y<-.065||r<.002)continue;
     drop(x+radius*sin(a),y,z+radius*cos(a),r,r*(1+.455*w));
   }
 }
 function wake(x,z,h,i,t){
   if(abs(h)>.57)return;
   const n=low?23:41;
   const y=swell(x+root.position.x,z+root.position.z,t);
   for(let j=0;j<n;j++){
     const a=TAU*j/n+.175*sin(t+j*.612),r=.316+.079*sin(2.631*a+t*2.76+i);
     const w=(.038+.028*sin(14.5*a+t*2.6))*(1-s(abs(h),.34,.568));
     drop(x+sin(a)*r,y+.018+.019*sin(5*a-t),z+cos(a)*r*1.57,w,.021);
   }
 }
 return {burst,wake,begin(){n=0},end(){drops.count=n;drops.instanceMatrix.needsUpdate=true}};
}
const launches=[[-2.685,1],[-1.87,1],[2.685,-1]];
// The second calf lands beyond the resting pair, with a clear tail-length
// between the landing foam and the two floating flukes.
const lane=i=>i===1?-3.247:-2.587;
export function arcAt(i,move,elapsed){
 const [start,heading]=launches[i];
 const duration=[1.387,1.292,1.433][move],h=duration**2*9.81/8;
 const u=(elapsed-1.171)/duration,progress=clamp(u,-.194,1.194);
 const run=3.737;
 const x=start+heading*run*progress,z=lane(i)+progress*.456;
 const y=4*h*progress*(1-progress);
 const spin=TAU*s(u,-.033,1.079);
 return {x,y,z,u,heading,bank:move===1?spin:0,flip:move===2?spin:0,
   pitch:-atan2(4*h*(1-2*progress),Math.hypot(run,.456)),duration};
}
export function dolphinSound(parent,{low,sound}){
 const {root,near}=stop(parent,'dolphins',7.3);
 root.position.y=tide;
 const material=wetSkin(),foam=spray(root,low);
 const pod=[0,1,2].map(i=>dolphin(root,i,low,material));
 const targets=pod.map(()=>[V(),.42]);
 let moves=[],phase='write',speed=1,since=0,elapsed=-8,last=-8,extra=-12,hello=-8;
 let dancing=false,recent=-5;
 const hint=()=>phrase(phase==='play'?'ready':phase==='bow'?'final':['pip','lilac','mint'][moves.length]);
 const answer=(text,hz=0,notes)=>score(root,text,hz,notes);
 function whistle(i){
   sound?.porpoise?.(targets[i][0],i);
 }
 function perform(t){
   elapsed=-.251;last=elapsed;speed=1;since=t;phase='play';extra=-10;dancing=true;
   return answer(hint(),392,[1,1.125,1.33]);
 }
 function choose(i,t){
   if(phase==='write'){
     const index=moves.length;
     moves.push(i);
     if(index===2)return perform(t);
     recent=t;whistle(index);
     return answer(hint());
   }
   if(phase==='play'){
     if(i===0){
       extra=t;
       sound?.bubbles?.(targets[1][0],7);
       return answer(phrase('wet'));
     }
     if(i===1){
       speed=speed===1?.491:1;
       return answer(phrase(speed===1?'fast':'slow'),415);
     }
     hello=t;whistle(1);return answer(phrase('wink'));
   }
   if(i===2){
     moves=[];phase='write';recent=-5;
     return answer(hint(),392);
   }
   if(!i)return perform(t);
   hello=t;whistle(2);return answer(phrase('wink'));
 }
 function greet(t){
   hello=t;whistle(0);
   return {...answer(phrase('welcome')),game:false};
 }
 function tick(t,eye){
   if(!near(eye))return;
   last=elapsed;
   elapsed+=max(0,t-since)*speed;since=t;
   if(elapsed>finish&&dancing){dancing=false;hello=t;if(phase==='play')phase='bow'}
   const wet=gate(t-extra,0,.204,2.68,3.016);
   foam.begin();
   for(const [i,{mesh,stroke}] of pod.entries()){
     const age=elapsed-interval*i,move=moves[i]??0;
     const p=arcAt(i,move,age);
     const at=dancing?gate(age,.109,1.081,1.248+p.duration,2.172+p.duration):0;
     const tuck=gate(age,.08,.637,1.672+p.duration,2.382+p.duration)*+dancing;
     const away=1-at,invite=gate(t-hello-i*.143,0,.34,1.212,1.93);
     const ready=phase==='write'&&i===moves.length;
     const echo=phase==='write'&&i===moves.length-1?gate(t-recent,0,.285,.76,1.212):0;
     const wave=invite+echo;
     const home=(i-1)*1.86+.121*sin(t*.913+i);
     const idleZ=i===1?.303:-.19;
     const bob=swell(root.position.x+home,root.position.z+idleZ,t)+.039*sin(t*3.134+i*1.96);
     const y=.157+bob+.211*wave+(ready?.107:0);
     const yaw=(1-i)*.441+.263*cos(t*.816+i)+.293*sin(1.571*t+i)*echo;
     const upward=-.091+.069*cos(t*2.274+i)-.034*wave;
     const x=lerp(home,p.x,at),z=lerp(idleZ,p.z,at);
     const roll=at*gate(p.u,-.171,.005,.974,1.151);
     mesh.position.set(x,lerp(y-1.237*tuck,p.y,at),z);
     mesh.rotation.set(lerp(upward+tuck*(p.u<0?.573:-.514),p.pitch,at)+p.flip,
       lerp(yaw,p.heading*1.374,at),.117*sin(2*t+i)*away+p.bank,'YXZ');
     mesh.scale.setScalar([1.093,1.074,1.028][i]);
     stroke(t+i,.163+tuck*.731,roll*(move===2?1.195:.688),invite,wave);
     targets[i][0].set(0,.061,.47).multiplyScalar(mesh.scale.x).applyQuaternion(mesh.quaternion)
       .add(mesh.position).add(root.position);
     foam.wake(x,z,mesh.position.y,i,t);
     if(!dancing)continue;
     const passed=event=>age>=event&&last-interval*i<event&&age-event<.174;
     if(passed(.714))whistle(i);
     for(const end of [0,1]){
       const dt=age-1.171-p.duration*end;
       const ax=launches[i][0]+end*p.heading*3.737,az=lane(i)+end*.456;
       const level=(end?.966:.751)+wet*.368;
       foam.burst(ax,az,dt,level);
       if(passed(1.171+p.duration*end)){
         const where=V(ax,0,az).add(root.position);
         sound?.porpoise?.(where,i,level);
         if(end)sound?.bubbles?.(where,5);
       }
     }
   }
   if(wet>0)foam.burst(0,.56,t-extra,1.257);
   foam.end();
 }
 function touch(ray,t){
   if(!root.visible)return;
   const index=picked(ray.ray,targets,17);
   if(index===-1)return;
   if(phase==='play')return choose(0,t);
   if(phase==='bow')return choose(1,t);
   hello=t;whistle(index);
   return answer(hint());
 }
 const gamePlay={
   title:'Dolphin dance',choose,
   get prompt(){return hint()},
   get choices(){
     if(phase==='write')return ['Leap','Twirl','Flip'];
     if(phase==='bow')return ['Encore','Wave','New dance'];
     return ['Splash',speed===1?'Slow down':'Speed up','Wave'];
   },
   framing(t,aspect){
     const follow=dancing?gate(elapsed,.182,.998,finish-1.082,finish-.142):0;
     return {turn:follow*.084,zoom:1-follow*(aspect<.83?.163:.208)};
   }
 };
 return {root,gamePlay,tick,touch,greet,blocked:()=>false};
}
