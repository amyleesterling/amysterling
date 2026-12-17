// Find the pearl by following the motion of real hinged shells. A
// slower shuffle and a hint from Miso are available on every round.
import {shadow} from '../cretaceous/field.js';
import {coralStone} from './coast-stone.js?v=ripple52';
import {miso} from './miso.js?v=cove50';
import {detailRange} from './fur-light.js?v=cove50';
import {Bed,V,C,PI,TAU,group,cos,sin,atan2,min,max,s,clamp,stop,score,
  gold,butter,cream,lagoon,aqua,navy,coral,ochre,mahogany,inlay,disk,valve} from './coast-jewels.js?v=cove50';

const colors=[C(0xff4d97),C(0x00aace),C(0xffad19)];
const names=['Pink shell','Blue shell','Gold shell'];
const spacing=.711,level=.636;
const count=round=>2+round;
export function turns(round,lap=0){
 return Array.from({length:count(round)},(_,i)=>(i+lap+round)%2);
}
export function places(paths,time){
 const q=[0,1,2].map(i=>V((i-1)*spacing,0,0)),slots=[0,1,2];
 for(const [j,n] of paths.entries()){
   const p=s(time-j,0,1),l=slots[n],r=slots[n+1];
   const x=spacing*(n-.5-.5*cos(PI*p)),z=.389*sin(PI*p);
   q[l].set(x,0,z);q[r].set(spacing*(2*n-1)-x,0,-z);
   if(p<1)break;
   slots[n]=r;slots[n+1]=l;
 }
 return {q,slots};
}
function throne(root,mat,low,scans){
 const bluff=new Bed(),rock=C(0x956968),sand=C(0xffdaa1);
 for(const [x,y,z,w,h,d] of [[0,-.246,-.714,1.011,.773,.773],[-.634,-.186,-.46,.631,.546,.563],
   [.702,-.33,-.432,.554,.679,.601],[-.847,.136,.026,.311,.225,.281],[.879,.121,.102,.347,.227,.302]]){
   bluff.sheet(low?31:52,low?13:21,(u,v)=>{
     const a=TAU*u,f=(v-.5)*PI*.9999,r=cos(f)*(.95+.073*sin(5*a)+.021*sin(9*a+f));
     const stain=.11*sin(5*a+9*v)*cos(38*v+7*sin(a));
     return [V(x+w*r*sin(a),y+h*sin(f),z+d*r*cos(a)),rock.clone().lerp(sand,.92*v+stain)];
   },true,true);
 }
 coralStone(bluff.build(root,'Miso’s rock',mat.wood),scans);
 const b=new Bed(),top=level-.194;
 disk(b,0,top-.12,.246,1.337,.691,.108,mahogany,ochre);
 disk(b,0,top-.039,.246,1.319,.686,.043,navy,lagoon);
 inlay(b,0,top,.246,1.3,.669,.022,gold,butter,75);
 inlay(b,0,top-.113,.246,1.318,.682,.016,gold,butter,75);
 for(let j=0;j<45;j++){
   const a=j*TAU/45;
   b.ellipse(V(1.346*sin(a),top-.068,.699*cos(a)),V(.026,.026,.026),j%2?cream:aqua,8,6);
 }
 for(const k of [-1,1]){
   b.tube(t=>V(k*(.804+.076*sin(PI*t)),-.16+.514*t,.261),.11,mahogany,ochre,13,8);
   disk(b,k*.804,top-.094,.261,.173,.173,.03,ochre,gold,25);
 }
 b.build(root,'Pearl table',mat.wood);
 shadow(root,0,.538,-.617,1.07,.78,.61);
}
function clams(root,low,polish){
 return colors.map((dye,i)=>{
   const holder=group(root),bottom=new Bed(),top=new Bed();
   holder.name=names[i];holder.position.set(spacing*(i-1),level,.249);
   valve(bottom,-1,dye,low,.804);valve(top,1,dye,low,.804);
   const lip=group(holder,0,0,-.174);
   bottom.build(holder,names[i],polish.shell);
   top.build(lip,'Hinged lid',polish.shell).position.z=.174;
   const shade=shadow(holder,0,-.184,0,.787,.53,.622);
   if(i===1)lip.rotation.x=-1.128;
   return {holder,lip,shade};
 });
}
function tiara(otter,mat){
 const rail=new Bed(),rows=[];
 const gem=group(otter.skull,0,.279,.006);
 for(let i=0;i<2;i++){
   const r=.177+i*.018;
   rail.tube(t=>V(r*sin(t*TAU),.015+i*.041,r*cos(t*TAU)),.016,gold,butter,7,35);
 }
 for(let j=0;j<6;j++){
   const a=j*TAU/6-PI/3;
   const h=.12+(j===1?.037:0);
   rail.tube(t=>{
     const b=a+PI/6*(2*t-1),r=.193+.029*sin(PI*t);
     return V(r*sin(b),.056+(h-.056)*sin(PI*t),r*cos(b));
   },.011,gold,butter,7,16);
   const stone=group(gem,.222*sin(a),h,.222*cos(a)),b=new Bed();
   b.ellipse(V(),V(.033,.042,.032),j===1?coral:cream,15,11);
   b.build(stone,'Treasure',mat.shell);
   rows.push(stone);
 }
 rail.build(gem,'Miso’s crown',mat.gold);
 return (found,t)=>{
   gem.visible=found>0;
   gem.position.y=.279+max(0,1-1.31*t)*.19;
   for(const [i,p] of rows.entries())p.visible=[1,0,2,4,3,5].indexOf(i)<2*found;
 };
}
export function pearls(parent,low,mat,source,scans){
 const {root,near,local,blocks}=stop(parent,'pools',4.01,-.309);
 root.position.y=.022;
 throne(root,mat,low,scans);
 const body=group(root,0,.52,-.678),otter=miso(body,source,low),crown=tiara(otter,mat);
 body.scale.setScalar(1.218);
 const shells=clams(root,low,mat),jewel=new Bed();
 jewel.ellipse(V(),V(.111,.111,.111),(u,v)=>C(0xe6c1ff).lerp(C(0xb9fffc),s(v,.02,.47)).lerp(cream,s(v,.42,.62)),32,20);
 jewel.ellipse(V(-.044,.052,.086),V(.019,.014,.015),C(0xffffff).multiplyScalar(2.7),12,9);
 const pearl=jewel.build(root,'Pearl',mat.shell);
 const frame=(text,hz,notes)=>score(root,text,hz,notes);
 const welcome='Follow the pearl. Find three to make Miso a crown.';
 const complete='Three pearls! Miso has a tiny crown.';
 const watch='Watch where the pearl goes. Tap Miso for a clue.';
 const ask='Which shell has the pearl?';
 let phase='show',found=0,lap=0,paths=[],right=1,slot=[0,1,2],stage=-1;
 let action='rest',start=-30,prize=-30,now=-1,glimpse=-30,wrong=-1,speed=1;
 const gesture=(id,t)=>{action=id;start=t};
 const prompt=()=>phase==='win'?complete:phase==='swap'?watch:phase==='find'?ask:
   phase==='again'?'You found it! Miso has another pearl to hide.':welcome;
 const clue=t=>{
   glimpse=t;gesture('wave',t);
   return frame('Look for the little glint inside a shell.',659,[1,1.5,2]);
 };
 function choose(i,t){
   if(phase==='win'){
     if(i===2){found=0;phase='show';lap++;return frame(welcome)}
     gesture(i?'pet':'hop',t);
     return frame(i?'A little chin rub for Miso.':'Miso jumps for joy!',i?440:523,i?[1,1.125,1]:[1,1.25,1.5,2]);
   }
   if(phase==='find'){
     const id=slot[i];
     if(id!==right){
       wrong=id;gesture('dig',t);
       return frame('An empty shell. Try one of the others.',330,[1,.84,1]);
     }
     found++;wrong=-1;prize=t;phase=found===3?'win':'again';gesture('clap',t);
     return frame(prompt(),523,[1,1.25,1.5,2,1.5,2]);
   }
   if(phase==='swap'){
     if(i)return clue(t);
     const elapsed=t-stage-1.933;
     if(elapsed>0)stage+=elapsed*(1-speed/.556);
     speed=.556;return frame('A slower shuffle.',349,[1,1.125]);
   }
   if(i===1){gesture('pet',t);return frame('Miso loves a chin rub.',440,[1,1.125,1])}
   if(i===2){gesture('wave',t);return frame('Hello, Miso!',494,[1,1.25,1.5])}
   // Return to the initial order only by physically swapping the clams.
   paths=turns(found,lap);right=slot[(found*2+lap+1)%3];wrong=-1;
   phase='swap';stage=t;speed=1;glimpse=-30;gesture('dig',t);
   return frame(watch,494,[1,1.125,1.25,1.125,1]);
 }
 const gamePlay={
   title:'Miso’s shells',choose,
   get prompt(){return prompt()},
   get choices(){
     if(phase==='win')return ['Happy leap','Chin rub','Play again'];
     if(phase==='swap')return ['Slow down','Peek'];
     if(phase==='find')return slot.map(i=>names[i]);
     return ['Hide a pearl','Chin rub','Wave'];
   }
 };
 function tick(t,eye){
   if(!near(eye))return;
   detailRange(otter.mesh.geometry,eye.distanceToSquared(root.position)>(low?6.23:9.43)**2);
   const elapsed=t-stage,look=local(eye),dt=clamp(t-now,0,.125);
   now=t;
   const {q,slots}=places(paths,phase==='swap'?max(0,elapsed-1.933)*speed:paths.length);
   // slot records the physical shell at each position before the new run.
   if(phase==='swap'&&elapsed>=1.933+paths.length/speed){
     slot=slots.map(j=>slot[j]);paths=[];phase='find';
   }
   for(const [i,j] of slot.entries()){
     const {holder,lip}=shells[j];
     const p=phase==='swap'?q[i]:V(spacing*(i-1),0,0);
     holder.position.set(p.x,level,.249+p.z);
     const reveal=phase==='swap'&&elapsed<1.236||phase==='win'||phase==='again'||phase==='show';
     const open=j===wrong||j===right&&(reveal||t-glimpse<1.83);
     lip.rotation.x+=((open?-1.128:0)-lip.rotation.x)*(1-Math.exp(-10*dt));
     if(j===right){
       pearl.position.copy(holder.position);pearl.position.y+=-.034+.14*(-lip.rotation.x);
       pearl.visible=lip.rotation.x<-.12;
     }
   }
   const track=phase==='swap'?atan2(pearl.position.x,1.1):atan2(look.x,look.z+.68);
   otter.pose(t,action,t-start,track);crown(found,t-prize);
 }
 function touch(ray,t){
   if(!root.visible)return;
   if(ray.intersectObject(body,true)[0]){
     if(phase==='swap'||phase==='find')return clue(t);
     return choose(1,t);
   }
   const i=slot.findIndex(j=>ray.intersectObject(shells[j].holder,true)[0]);
   if(i<0&&(!pearl.visible||!ray.intersectObject(pearl)[0]))return;
   if(phase==='swap')return clue(t);
   return choose(phase==='find'?(i===-1?slot.indexOf(right):i):0,t);
 }
 return {root,gamePlay,tick,touch,blocked:(x,z,r)=>blocks(x,z,r,1.15,.681,.089)||Math.hypot(x+25.107,z+9.091)<.771+r};
}
