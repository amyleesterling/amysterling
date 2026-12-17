import * as T from 'three';
import {calf} from './ripple.js?v=ripple52';
import {picked} from './little-friends.js?v=forest45';
import {V,C,sin,cos,TAU} from './reef-surfaces.js?v=ripple52';
import {Inlay,gold,pearl} from './ornaments.js?v=opal5';

const {max,min,abs,hypot,atan2}=Math;
const {smoothstep:s,clamp,lerp}=T.MathUtils;
const station=V(-26,1.22,8),heading=atan2(4,-11);
const colors=[0xff659a,0xf6b82f,0x56cee4];
const buttons=['Left up','Both up','Right up'];
const prompts=[
  'Spread your arms. Lift one hand or both, or tap the shells.',
  'Ripple knows all three! Give her a twirl or a nose boop.'
];
const praise=['Left fin up!','Up go both fins!','Right fin up!'];
const lesson=['Try your left hand.','Try both hands together.','Try your right hand.'];
const up=V(0,1,0);
const {PI}=Math;

// Three shell buttons on the water. In the centre of each shell, the
// gilt wings of a miniature ray show which way to lift your hands.
function shells(parent,low){
 return colors.map((shade,i)=>{
   const b=new Inlay(low);
   const col=C(shade),milk=C(pearl);
   b.cloth('nacre',(u,v)=>col.clone().lerp(milk,.127+.7*u*u+.16*cos(v*TAU*6)),(u,v)=>{
     const a=(v-.5)*2.471,r=u*(.499+.014*cos(6*TAU*v));
     return V(r*sin(a),r*cos(a)-.247,(-.052-.013*cos(6*TAU*v))*sin(PI*u)+.021*u*u);
   },low?5:10,low?24:54);
   const rim=v=>{
     const a=(v-.5)*2.471,r=.499+.014*cos(6*TAU*v);
     return V(r*sin(a),r*cos(a)-.247,.021);
   };
   b.strand('gilt',gold,.014,rim,low?27:57,6);
   const motif=new Inlay(low);
   b.bead('enamel',shade,0,-.061,.014,.241,.184,.057,null,18);
   for(const side of [-1,1]){
     b.strand('gilt',gold,.011,t=>V(.463*t*side,-.247+.161*t,-.042*sin(PI*t)),10,5);
     const lift=i===1||i===1+side;
     motif.cloth('nacre',pearl,(u,v)=>{
       const y=(lift?.162:-.081)*v*v-.01+(.5-u)*.16*(1-v);
       return V(side*.318*v,y,.118+.057*cos(PI*(u-.5))*(1-v));
     },6,12);
   }
   motif.bead('nacre',pearl,0,-.022,.142,.09,.084,.063,null,12);
   for(const d of [-1,1])motif.bead('enamel',0x24114a,d*.046,-.018,.195,.013,.016,.01,null,8);
   motif.strand('nacre',pearl,.012,v=>V(.062*sin(v*5)*v,-.059-.129*v,.151),10,6);
   const key=b.finish(parent,false);
   key.name='Practice shell '+i;
   const wings=motif.finish(key,false);
   const prize=new Inlay(low);
   if(i===0){
     prize.strand('nacre',pearl,.018,v=>{
       const a=2.17*TAU*v,r=.018+.152*v;
       return V(r*sin(a),r*cos(a)-.016,.093);
     },48,8);
   }else if(i===1){
     prize.cloth('nacre',pearl,(u,v)=>{
       const a=u*TAU;
       const y=13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a);
       return V(.168*v*sin(a)**3,.0097*v*y+.014,.126-.042*v*v);
     },32,5,true);
   }else{
     prize.strand('nacre',pearl,.019,v=>V(.147*sin(v*5.17),.147*cos(v*5.17)-.008,.132),28,8);
     prize.rod('nacre',pearl,V(-.164,.031,.132),V(-.104,.096,.132),.05,0);
   }
   const badge=prize.finish(key,false);
   const light=new T.Mesh(new T.SphereGeometry(.063,12,9),new T.MeshStandardMaterial({color:0xffedbd,emissive:0xe5ba67,roughness:.23}));
   light.position.set(0,.193,.041);key.add(light);
   return {key,light,wings,badge};
 });
}
function wake(parent,low){
 const n=low?43:72;
 const geo=new T.SphereGeometry(1,low?7:12,low?6:9);
 const film=new T.MeshStandardMaterial({roughness:.174,transparent:true,opacity:.75,depthWrite:false});
 film.onBeforeCompile=q=>{
   q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
     float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     outgoingLight+=vec3(.58,.85,.92)*rim;
     diffuseColor.a*=.193+pow(rim,.72);
     #include <opaque_fragment>`);
 };
 const dots=new T.InstancedMesh(geo,film,n);
 dots.instanceMatrix.setUsage(T.DynamicDrawUsage);dots.name='Ripple’s bubbles';dots.frustumCulled=false;
 parent.add(dots);
 const mat=new T.Matrix4();
 for(let i=0;i<n;i++)dots.setColorAt(i,C(colors[i%3]).lerp(C(0xfffcff),.418));
 return (t,age,where,special)=>{
   dots.visible=age>=0&&age<=2.83;
   if(!dots.visible)return;
   const f=min(1,age/1.24);
   const u=s(f,0,1);
   dots.count=special?n:Math.floor(n*.42);
   for(let j=0;j<dots.count;j++){
     const a=TAU*j/dots.count;
     const wave=.043*sin(t*3.79+j*2.227);
     const r=(.036+.044*cos(j*2.864)**2)*s(age,.013,.34)*(1-s(age,1.74+wave*5,2.83));
     const x=special?1.637*sin(a)**3:.572*sin(4*a);
     const y=special?1.114*cos(a)-.423*cos(2*a)-.14*cos(3*a)-.098*cos(4*a):.739*cos(a)+.871;
     mat.makeScale(r,r,r);
     mat.setPosition(lerp(where,x,u)+wave,lerp(-.25,y,u)+wave+max(0,age-1.5)*.826,
       -.69+.19*cos(j+.79*t)+1.02*(1-u));
     dots.setMatrixAt(j,mat);
   }
   dots.instanceMatrix.needsUpdate=true;
 };
}
export function mirror(parent,{tide,low,sound}){
 const stage=new T.Group();stage.name='Manta school';parent.add(stage);
 stage.rotation.y=heading;
 stage.position.copy(station).add(V(0,.236,-4.17).applyAxisAngle(up,heading));
 const baby=calf(stage,low,tide),{mesh}=baby;
 const lessonBoard=new T.Group();stage.add(lessonBoard);
 const pads=shells(lessonBoard,low);
 const fizz=wake(stage,low);
 const spot=stage.position.clone(),pulse=V();
 const taught=new Set();
 let playing=false,jump=-100,toss=-100,pat=-100,last=-100,started=-100,splash=-100;
 let leftLift=0,rightLift=0,which=1,goal=false,power=0,neutral=0,lastGesture=-1,still=0,held=-1;
 const done=()=>taught.size===3;
 function where(){return mesh.getWorldPosition(pulse).clone()}
 function praiseTouch(t){
   if(t-pat>2.086){pat=t;splash=t;goal=true;sound?.bubbles?.(where(),5)}
   return {text:'A little kiss for Ripple!',at:where(),hz:492,notes:[1,1.5,2]};
 }
 function press(i,t){
   const at=where();
   if(done()){
     if(i===1)return praiseTouch(t);
     if(i===0){
       if(t-toss>2.521&&t-pat>2.062){toss=t;splash=t;goal=true;sound?.bubbles?.(at,10)}
       return {text:'One turn in a heart of bubbles!',at,hz:392,notes:[1,1.5,2,2.5,2,1.5]};
     }
     taught.clear();started=t;held=-1;lastGesture=-1;
     return {text:prompts[0],at,hz:330,notes:[1,1.25,1.5]};
   }
   which=i;jump=t;splash=t;
   taught.add(i);
   goal=done();
   sound?.bubbles?.(at,goal?9:3);
   const hz=[392,493.88,587.33][i];
   return {text:goal?'Three moves! Ripple made a heart for you.':praise[i],at,
     hz,notes:goal?[1,1.125,1.25,1.5,2]:[1,1.5]};
 }
 // A resting pair below the chin is neutral. Wait for a stable gesture
 // and require a release or a new pose before teaching the next move.
 function hands(left,right,dt,t){
   if(!playing)return;
   const visible=left!==null&&right!==null;
   const delta=visible?left-right:0;
   const high=visible?max(left,right):-1;
   const pose=high<-.208?-1:abs(delta)>.163?(delta>0?0:2):min(left,right)>-.17?1:-1;
   if(pose!==lastGesture){lastGesture=pose;still=0}
   still+=dt;
   if(pose<0){
     if(still>.133)held=-1;
     return;
   }
   if(held===pose||still<.193||t-started<.37||t-jump<.54)return;
   held=pose;
   if(done()){which=pose;jump=t;return}
   return press(pose,t);
 }
 function tick(t,eye,swimming){
   stage.visible=spot.distanceToSquared(eye)<(low?21:33)**2;
   if(!stage.visible){last=-100;return}
   const dt=t-last;last=t;
   const d=eye.distanceTo(spot);
   // Give Ondine the whole centre lane, and rise out of the way when
   // the visitor walks under a pectoral fin.
   const retreat=swimming?1:1-s(d,1.8,3.46);
   neutral=dt<0||dt>.65?retreat:lerp(neutral,retreat,1-Math.exp(-dt*6.14));
   power=dt<0||dt>.65?Number(playing):lerp(power,Number(playing),1-Math.exp(-dt*5.72));
   const a=t-jump;
   const pose=s(a,0,.34)*(1-s(a,.843,1.621));
   const age=t-pat;
   const kiss=s(age,0,.961)*(1-s(age,1.193,2.086))*(1-neutral);
   const spin=s(t-toss,0,2.51);
   const focus=.102*(1-power)+.029;
   const sway=.069*sin(t*1.69)+focus*cos(t*.935);
   const blend=dt<0?1:1-Math.exp(-14*dt);
   leftLift=lerp(leftLift,which===2?0:pose,blend);
   rightLift=lerp(rightLift,which===0?0:pose,blend);
   const tilt=rightLift-leftLift;
   const glide=power*.479+.098*sin(t*2.387);
   mesh.position.set(sway+.286*tilt+(swimming?5.131*neutral:0),
     .05+.101*sin(t*2.1)+.079*max(leftLift,rightLift)+.248*sin(spin*PI)+neutral*2.33-.175*kiss,
     glide+kiss*1.722*(1-power*.142));
   mesh.rotation.set(.083*cos(t*2.691)+.213+kiss*.116,
     .19*sin(t*.943)-.117*tilt,TAU*spin+.044*cos(t*2.4)+.221*tilt,'YXZ');
   const win=done()?1-s(t-splash,.26,1.771):0;
   baby.pose(t,leftLift,rightLift,win,kiss**3);
   lessonBoard.visible=power>.01&&!swimming;
   if(lessonBoard.visible){
     for(const [i,{key,light,wings,badge}] of pads.entries()){
       const joy=i===which?pose:0;
       key.position.set((i-1)*.866,-.682+.043*cos(t*2.118-i*1.25)+.131*joy,.038+.12*joy);
       key.rotation.set(-.19,(1-i)*.192,.082*sin(t*1.711+i));
       key.scale.setScalar(power*(.745+.115*joy));
       light.visible=taught.has(i);
       wings.visible=!done();badge.visible=done();
     }
   }
   fizz(t,t-splash,(which-1)*.96,goal);
 }
 function touch({ray},t){
   if(!stage.visible)return;
   if(lessonBoard.visible){
     const n=picked(ray,pads.map(q=>[q.key.getWorldPosition(V()),.38]));
     if(n>=0)return press(n,t);
   }
   const head=mesh.localToWorld(V(0,0,.329));
   if(picked(ray,[[head,.526]])>=0)return praiseTouch(t);
   if(!done())for(const side of [-1,1]){
     const fin=mesh.skeleton.getBoneByName('Fin '+(side<0?0:1)+' 4').getWorldPosition(V());
     if(picked(ray,[[fin,.446]])>=0)return press(side+1,t);
   }
 }
 const gamePlay={
   title:'Manta mirror',choose:press,hands,
   focus(active,t){playing=active;held=-1;lastGesture=-1;started=t},
   get choices(){return done()?['Twirl','Nose boop','Play again']:buttons},
   get prompt(){
     if(done())return prompts[1];
     if(!taught.size)return prompts[0];
     return lesson[[0,1,2].find(i=>!taught.has(i))];
   }
 };
 return {tick,touch,gamePlay};
}
