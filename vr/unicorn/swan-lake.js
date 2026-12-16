import * as T from 'three';
import {V,C,Garden,group,add,TAU} from '../cretaceous/field.js';
import {swanPicnic} from './swan-picnic.js?v=forest45';
import {rng,s,lerp} from './upland-plan.js?v=swan13';
import {Creature,tether} from './menagerie.js?v=swan13';
const {sin,cos,abs,PI,max,hypot}=Math;
const water=-.13;
const plumage=(d,pale)=>C(pale?0xa1a1b5:0xd1c6db).lerp(C(pale?0xfff7e4:0xfffffc),d);
function model(chick,low){
 const g=new Creature(),n=low?16:26;
 const down=(a,v)=>plumage(.45+.49*cos(a),chick);
 g.loft(0,[[.337,-1.31,.008,.01],[.286,-.97,.225,.082],[.22,-.64,.403,.211],
   [.176,-.16,.492,.381],[.176,.246,.471,.369],[.235,.586,.346,.293],
   [.265,.739,.186,.192],[.309,.767,.017,.017]],down,0,n,n);
 const sections=chick?
   [[.295,.33,.225,.218],[.466,.478,.192,.184],[.641,.497,.159,.135],[.758,.548,.173,.165],[.857,.648,.171,.145]]:
   [[.308,.36,.234,.23],[.576,.482,.197,.202],[.772,.477,.134,.132],
     [1.04,.374,.099,.096],[1.32,.329,.092,.092],[1.576,.382,.103,.102],
     [1.698,.492,.129,.132],[1.709,.625,.119,.124]];
 const neck=[0];
 for(const [i,[y,z]] of sections.entries())if(i)neck.push(g.bone('Neck '+i,neck[i-1],V(0,y,z)));
 g.loft(0,sections,down,(u,v)=>tether(v,neck),n,n+9);
 const [h,z]=sections.at(-1),head=g.bone('Head',neck.at(-1),V(0,h,z));
 const factor=chick?1.66:1;
 const face=(x,y,d)=>V(x*factor,h+y*factor,z+d*factor);
 const size=(x,y,w)=>V(x*factor,y*factor,w*factor);
 const white=chick?0xfff8ed:0xfffdf4;
 g.oval(face(0,-.007,.072),size(.139,.14,.194),white,head,[.19,0,0],n);
 const bill=(a,v)=>chick?C(0x614d5e):C(0xf97633).lerp(C(0xffc454),.3+.29*cos(a));
 const task=(arr,color)=>g.loft(0,arr.map(([dy,d,w,r])=>[h+dy*factor,z+d*factor,w*factor,r*factor]),color,head,15,12);
 task([[-.03,.18,.091,.062],[-.053,.255,.085,.066],[-.127,.367,.075,.036],
   [-.147,.419,.067,.031],[-.162,.451,.012,.014]],bill);
 task([[-.143,.412,.064,.03],[-.157,.447,.043,.028],[-.164,.455,.013,.01]],0x43253a);
 g.oval(face(0,.002,.218),size(.087,.068,.088),0x221d31,head,[.35,0,0]);
 for(const side of [-1,1]){
   if(!chick)g.oval(face(side*.088,-.016,.175),size(.033,.053,.109),0x241f31,head,[.31,-side*.38,.09*side]);
   g.oval(face(side*.12,.003,.13),size(.029,.041,.042),0x14162e,head);
   g.oval(face(side*.144,.013,.141),size(.008,.013,.013),0xffffff,head,undefined,9);
   g.oval(face(side*.046,-.073,.329),size(.012,.008,.024),0x743635,head,[.51,.13,0],7);
   const wing=g.bone(side===1?'Right wing':'Left wing',0,V(.24*side,.27,.346));
   g.oval(V(.304*side,.352,-.238),V(.203,.253,.768),down,wing,[.264,.045*side,.11*side],n);
   for(let row=0;row<3;row++)for(let j=0;j<9;j++){
     const u=j/8,t=row/2;
     const a=V(side*(.416-.17*u+.06*t),.34-.051*row+.138*u,.347-.626*u-.082*row);
     const len=(.37+.57*u)*(1-.12*t);
     g.grid(5,8,(w,v)=>{
       const width=(w-.5)*.185*(1-.26*t)*sin(v*PI)**.63;
       const lift=(1-t*.71)*(.128+.371*sin(PI*u*.76))*v+.073*sin(v*PI);
       const x=a.x+side*(.102*sin(PI*v)-.103*v*v+width*.57);
       const pos=V(x,a.y+lift+width-.042*abs(2*w-1),a.z-len*v);
       return [pos,plumage(.18+.76*v+.036*cos(w*21),chick)];
     },wing);
   }
 }
 const mesh=g.make();
 mesh.name=chick?'Cygnet':'Mute swan';
 return {mesh,neck:neck.slice(1).map(i=>g.joints[i]),head:g.joints[head],
   wings:[g.joints.at(-2),g.joints.at(-1)]};
}

// Copy the exact skin pose into its reflection. Project the mirror image
// onto the lake so the near bank, reeds and lily pads can occlude it.
function reflection(parent,mesh,clock){
 const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.249,
   depthWrite:false,side:T.DoubleSide,color:0x8ecde1});
 material.forceSinglePass=true;
 material.onBeforeCompile=shader=>{
   shader.uniforms.reflectionTime=clock;
   shader.vertexShader='uniform float reflectionTime; varying float depth;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     vec3 q=(modelMatrix*vec4(transformed,1.)).xyz;
     float h=max(0.,q.y+.13);
     q.y=-.13-h;
     q.x+=.034*sin(reflectionTime*2.29+33.*h+q.z*3.)*sin(q.z*7.-h*16.);
     q.z+=.027*sin(47.*h+2.3*reflectionTime+q.x*7.);
     depth=h;
     vec3 p=mix(cameraPosition,q,(cameraPosition.y+.13)/max(.0001,cameraPosition.y-q.y));
     p.y=-.119;
     vec4 mvPosition=viewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*mvPosition;
   `);
   shader.fragmentShader='varying float depth;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     diffuseColor.a*=(1.-smoothstep(.0,1.8,depth))*(.62+.32*sin(22.*depth));
     #include <opaque_fragment>
   `);
 };
 const image=new T.SkinnedMesh(mesh.geometry,material);
 image.bind(mesh.skeleton,new T.Matrix4());image.name='Swan reflection';image.frustumCulled=false;
 parent.add(image);return image;
}

function fleet(parent,clock,chick,i,low){
 const root=group(parent),{mesh,neck,head,wings}=model(chick,low);root.add(mesh);
 const mirror=reflection(root,mesh,clock);mesh.userData.adult=!chick;
 const size=chick?.398:.983;
 root.scale.setScalar(size);
 const wake=group(parent),circles=[];
 for(let j=0;j<3;j++){
   const o=add(wake,new T.RingGeometry(.961,1,54),new T.MeshBasicMaterial({
     color:0xdaf6fb,transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide}));
   o.rotation.x=-PI/2;circles.push(o);
 }
 function pose(t,age,near,picnic){
   const side=i%2?1:-1,a=t*.24+i*2.4,k=chick?i-2:0;
   const f=s(age,.72,4.99)*(1-s(age,12,17.5));
   const bob=sin(2.36*t+i*3.85),p=s(age,4.6,7.46)*(1-s(age,10,12));
   const fan=s(age,1,3.1)*(1-s(age,3.1,4));
   const x=2+(chick?1.11*(k-2)+.261*sin(.68*t+k):side*(3.62+.45*sin(.44*t+side)));
   const z=chick?52.35+.63*cos(a):51.37+.79*cos(t*.36+side);
   const c=chick?2+(k-2)*1.035+.12*cos(t*.58+i):2+side*1.244;
   const d=chick?47.69+.32*cos(2.8*k+.47*t):49.25;
   const q=chick?s(age,.113*k,3.46+.121*k)*(1-s(age,14.2,19.7)):f;
   const dir=chick?.74*sin(a):side*(.91+.37*sin(.437*t+i));
   const yaw=PI+lerp(dir,side*(chick?.25:1.36+.211*p),q);
   const kiss=chick?0:p;
   const lift=lerp(bob,sin(2.36*t),kiss);
   root.position.set(lerp(x,c,q),water+.019*size*lift,lerp(z,d,q));
   root.rotation.set(.024*lift,yaw,.032*cos(t*1.64+i)*(1-kiss),'YXZ');
   neck.forEach((bone,j)=>{
     const reach=(j+1)/neck.length;
     bone.rotation.x=lerp((.021+.026*reach)*sin(t*1.64+i+reach*2),.041*(reach-.26),kiss);
     bone.rotation.z=.067*cos(i+t*1.14+j*.53)*(1-kiss);
   });
   head.rotation.set(lerp(.11*bow(t+i),.049,kiss),.32*cos(.93*t+2*i)*(1-kiss),side*.076*sin(t+i)*(1-kiss));
   if(kiss>0){
     const tip=head.localToWorld(V(0,-.164,.455));
     root.position.x+=kiss*(2+side*.007-tip.x);
   }
   wings.forEach((b,j)=>b.rotation.z=(j?1:-1)*(.078+.12*fan*(1+sin(17*t+i))+.038*sin(2*t+i)));
   picnic.approach(t,i,root,neck,head,wings);
   wake.position.copy(root.position);wake.position.y=water+.014;
   wake.rotation.y=yaw;
   for(let j=0;j<3;j++){
     const u=(t*.54+j/3+i*.093)%1;
     const r=size*(.43+u*.92);
     circles[j].position.z=-u*.73;
     circles[j].scale.set(r,r*1.57,1);
     circles[j].material.opacity=sin(u*PI)*.34;
   }
   mirror.visible=near;
 }
 return {mesh,pose};
}
const bow=t=>sin(.98*t)*sin(1.67*t);
function fringe(parent,low){
 const g=new Garden(),r=rng(371);
 for(let i=0;i<(low?88:163);i++){
   const a=i*2.4,d=r(.772,1.016);
   if(cos(a)<-.3&&abs(sin(a))<.36)continue;
   const x=2+19.6*d*sin(a),z=58+13.8*d*cos(a);
   const radius=r(.2,.52);
   g.grid(19,3,(u,v)=>{
     const b=u*5.987,y=.022*v*v+.012*sin(3*b)*v;
     return [V(x+radius*v*sin(b),water+.012+y,z+radius*v*cos(b)),C(0x207761).lerp(C(0x97ce48),v)];
   });
   if(i%4===0)for(let j=0;j<15;j++){
     const b=2.4*j,l=radius*(.646-j*.019),h=radius*(.13+j*.037);
     g.grid(3,4,(u,v)=>{
       const w=(u-.5)*.42*radius*sin(v*PI)**.7;
       return [V(x+l*v*sin(b)+w*cos(b),water+.03+h*v*v+.064*sin(PI*v),z+l*v*cos(b)-w*sin(b)),
         C(0xd63f70).lerp(C(0xfff3df),v)];
     });
   }
 }
 g.build(parent);
}
export function swans(parent,low){
 const root=group(parent),clock={value:0};root.name='Swan family';
 const actors=Array.from({length:7},(_,i)=>fleet(root,clock,i>1,i,low)),birds=actors.map(a=>a.mesh);
 fringe(root,low);
 let start=-100;
 function play(t){
   start=t;return {at:V(2,1,48),hz:523.25,notes:[1,1.25,1.5,1.25,1.5,2]};
 }
 const picnic=swanPicnic(root,low,water,play);
 return {play,gamePlay:picnic.gamePlay,touch(ray,t){
   if(!root.visible)return;
   const feed=picnic.touch(ray,t);
   if(feed)return feed;
   if(ray.intersectObjects(birds,false)[0]?.distance<16)return play(t);
 },tick(t,eye){
   const d=hypot(eye.x-2,eye.z-53);
   root.visible=d<(low?49:63);if(!root.visible)return;
   clock.value=t;
   picnic.tick(t,eye);
   for(const f of actors)f.pose(t,t-start,d<34,picnic);
 }};
}
