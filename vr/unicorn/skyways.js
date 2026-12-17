// Lark is a unicorn who makes her own road of light. The strip under
// her hooves travels along the 3D circuit and dissolves a few strides back.
import {atelier,dock} from './ribbon-balloon.js?v=forest45';
import {regatta} from './ribbon-rings.js?v=forest45';
import {soapCloud,shell} from './ribbon-spa.js?v=forest45';
import * as T from 'three';
import {skyMaps} from './ribbon-strata.js?v=post51';
import {skyPost} from './ribbon-post.js?v=ripple52';
import {menagerie,distanceSets} from './fur-light.js?v=cove50';
import {cherryBark} from './sakura.js?v=rooted57';
import {ribbon} from './ribbon.js?v=rooted57';
import {islesFloor,islesClear,islesSites,islesFlight,trees,bridges,deck,V} from './ribbon-layout.js?v=silk8';
const {sin,cos,atan2,PI,min,max}=Math,{smoothstep:s,clamp,lerp}=T.MathUtils;
const wrap=a=>atan2(sin(a),cos(a));
const length=islesFlight.getLength(),speed=5.16;
const accelerate=4,cruise=length/speed,duration=cruise+accelerate;
const seconds=t=>t<accelerate?.5*t*t/accelerate:t-accelerate*.5;
const along=distance=>islesFlight.getPointAt(clamp(distance/length,0,1));

export function soar(friend,light,sites=islesSites){
 const home=friend.pivot.position.clone().setY(0),heading=friend.yaw;
 const offset=home.clone().sub(along(0));
 const from=wrap(PI-heading);
 const ease=d=>s(min(d,length-d),0,16);
 function ride(age,f){
   const t=clamp(age,0,duration);
   const d=clamp(speed*(t<duration/2?seconds(t):cruise-seconds(duration-t)),0,length);
   const a=s(min(t,duration-t),0,4.61),air=s(min(t,duration-t),.13,2.37);
   const l=along(d-2.1),p=along(d),r=along(d+2.1);
   const tangent=r.clone().sub(l).normalize();
   const turn=wrap(atan2(tangent.x,tangent.z)-PI);
   const nose=atan2(r.x-p.x,r.z-p.z),tail=atan2(p.x-l.x,p.z-l.z);
   const bank=clamp(.85*wrap(tail-nose),-.3,.3);
   f.pivot.position.copy(p).addScaledVector(offset,1-ease(d));
   f.pivot.position.y+=air*(.86+.12*sin(2.51*t)+.064*sin(4.71*t));
   f.yaw=heading+(from+turn)*a;
   f.pivot.rotation.set(-.64*air*tangent.y,f.yaw,bank*a,'YXZ');
   f.pony.update(age,{air,tuck:air,turn:bank*.7,walk:0,cycle:0});
   if(f.shade){
     f.shade.visible=air<1;f.shade.material.opacity=.64*(1-air);
     f.shade.position.set(f.pivot.position.x,.004,f.pivot.position.z);
   }
   ride.distance=d;
   light?.(d,ease(d));
   return age>=duration;
 }
 ride.duration=duration;ride.distance=0;
 // The outbound and returning lanes pass both small pastures.
 // Show each once, at a bend where the island faces both camera sizes.
 ride.stops=[['mill',11.1],['springs',29],['carousel',40.6],['rose',59.1],
   ['kites',77.5],['petal',93.8],['berry',114.27]].map(([id,at])=>({
   site:sites.find(site=>site.id===id),at
 }));
 ride.follow=(camera,angle,pitch,radius,aim)=>{
   // Swing out for a profile view on the long bends. Leave headroom to
   // look behind, and clear the steepest landing even with a phone camera.
   const d=ride.distance,q=min(d,length-d);
   const pan=s(q,8,34)*(.56+.64*sin(d*.024-.81));
   const a=angle+pan,step=radius*(1-.1*cos(d*.034)*s(q,8,22));
   const x=aim.x-step*sin(a),z=aim.z-step*cos(a);
   let h=aim.y+.68+step*(pitch+.13*s(q,14,40));
   h=max((islesFloor(x,z)??-50)+1.32,h);
   camera.position.set(x,h,z);
 };
 ride.stop=()=>light?.(0,0);
 return ride;
}

function road(parent,low){
 const geometry=new T.BufferGeometry(),vertices=[],uv=[],index=[];
 const steps=low?790:1320;
 for(let i=0;i<=steps;i++){
   const u=i/steps,p=islesFlight.getPointAt(u),dir=islesFlight.getTangentAt(u);
   const n=V(-dir.z,.14*sin(90*u),dir.x).normalize();
   p.y+=.76+.07*sin(201*u);
   for(const side of [-1,1]){
     vertices.push(...p.clone().addScaledVector(n,side*1.28).toArray());
     uv.push(u*length,(side+1)*.5);
   }
   const j=2*i;
   if(i)index.push(j-2,j-1,j,j-1,j+1,j);
 }
 geometry.setIndex(index);
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const at={value:0},show={value:0};
 const material=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
   uniforms:{at,show},vertexShader:`
   varying vec2 ribbon;
   void main(){
     ribbon=uv;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:`
   varying vec2 ribbon;
   uniform float at,show;
   void main(){
     float u=at-ribbon.x;
     float v=ribbon.y;
     float x=v+.016*sin(u*1.4);
     float trim=smoothstep(.00,.21,min(x,1.-x));
     float plume=smoothstep(-3.25,-.29,u)*(1.-smoothstep(3.,21.,u));
     vec3 color=.52+.485*cos(5.6*x-vec3(.19,2.29,4.28));
     float hem=exp(-2600.*pow(abs(abs(x-.5)-.382),2.));
     float shimmer=.5+.5*sin((18.*v+u)*2.5+at*1.9);
     gl_FragColor=vec4(color+.45*shimmer*hem+.08,show*plume*trim*(.74+hem*.26));
     #include <colorspace_fragment>
   }`});
 material.forceSinglePass=true;
 const path=new T.Mesh(geometry,material);
 path.visible=false;path.name='Lark’s ribbon';parent.add(path);
 // Dots are distributed by path distance just like the ribbon. The
 // shader releases them from the edges as Lark goes by. Each has an
 // independent flutter, so the wake never reads like a solid ramp.
 const drift=new T.BufferGeometry(),points=[],cycles=[];
 const count=low?2200:6200;
 for(let i=0;i<count;i++){
   const u=(i+.5)/count,p=islesFlight.getPointAt(u),v=islesFlight.getTangentAt(u);
   p.addScaledVector(V(v.z,0,-v.x),(.33+.68*(((i*127)%257)/257))*(i%2?1:-1));
   points.push(...p.toArray());cycles.push(u*length,489.76*sin(i*.875));
 }
 drift.setAttribute('position',new T.Float32BufferAttribute(points,3));
 drift.setAttribute('seed',new T.Float32BufferAttribute(cycles,2));
 const motes=new T.Points(drift,new T.ShaderMaterial({transparent:true,depthWrite:false,
   blending:T.AdditiveBlending,uniforms:{at,show},
   vertexShader:`
    attribute vec2 seed;
    uniform float at,show;
    varying vec3 fire;
    void main(){
      float d=at-seed.x;
      float u=seed.y+at;
      float lit=show*smoothstep(-.9,.4,d)*(1.-smoothstep(1.,13.,d));
      vec3 p=position;
      p.y+=.88+d*(.10+.11*cos(seed.y))+.124*sin(1.9*u);
      p.xz+=vec2(cos(.52*u),sin(.83*u))*(.09+d*.023);
      vec4 v=modelViewMatrix*vec4(p,1.);
      float pulse=.5+.5*sin(3.*u);
      fire=mix(vec3(.86,.37,.19),vec3(.46,.85,1.),.5+.5*cos(seed.y))*lit;
      gl_PointSize=clamp((48.+68.*pulse)*lit/max(1.,-v.z),1.,38.);
      gl_Position=lit>.002?projectionMatrix*v:vec4(2.,2.,2.,1.);
    }`,fragmentShader:`
    varying vec3 fire;
    void main(){
      vec2 v=abs(2.*gl_PointCoord-1.);
      float d=length(v);
      float star=(1.-smoothstep(.0,.081,v.x*v.y))*(1.-smoothstep(0.,1.,d));
      gl_FragColor=vec4(fire,star+(1.-smoothstep(.06,.30,d))*.65);
      #include <colorspace_fragment>
    }`
 }));
 motes.name='Sun glints';parent.add(motes);
 return (x,mix)=>{
   at.value=x;show.value=mix;path.visible=motes.visible=mix>.01;
 };
}

const songs={
 berry:[523,1,1.25,1.125,1.5],petal:[587,2,1.5,1.25,1],
 mill:[349,1,1.25,1.5,2,2.5],springs:[392,1,1.25,2,1.5,2.5],
 carousel:[523,1,1.25,1.5,1.25,1.125,1],rose:[349,1,1.5,1.88,2],kites:[440,1,1.5,2,2.5,1.5]
};
export async function prepareSky(loader,textures){
 const [fauna,bark,riverArt,batch]=await Promise.all([
   menagerie(loader,'postbird'),cherryBark(textures).catch(()=>null),skyMaps(textures),
   new T.FileLoader().setResponseType('arraybuffer').loadAsync('assets/post-distance.bin?v=d6020a65').catch(()=>null)
 ]);
 distanceSets(fauna,batch,['postbird']);
 const {postbird}=fauna;
 return (parent,options)=>skyways(parent,{...options,bark,postbird,riverArt});
}

export function skyways(parent,options){
 const wind=ribbon(parent,options),light=road(parent,options.low);
 const games={carousel:atelier(parent,options),kites:regatta(parent,options),springs:soapCloud(parent,options)};
 const post=options.postbird?skyPost(parent,options):null;
 if(post)games.mill=post;
 const activities=Object.fromEntries(Object.entries(games).map(([id,m])=>[id,m.gamePlay]));
 const scenes=Object.values(games);
 function tick(t,eye,camera,night){
   wind(t,eye,camera,night);
   for(const scene of scenes)scene.tick(t,eye);
 }
 function touch(ray,t){
   for(const scene of scenes){
     const event=scene.touch(ray,t);
     if(event)return {...event,game:true};
   }
 }
 function clear(x,z,r=.38){
   return islesClear(x,z,r)&&(!post||post.clear(x,z,r))&&(x-dock.x)**2+(z-dock.z)**2>(r+1.41)**2&&(x-shell.x)**2+(z-shell.z)**2>(r+1.61)**2;
 }
 const views={
   carousel:{aim:[.616,42.312],pitch:-.136,lens:.584,portraitLens:.413},
   kites:{aim:[57.239,-36.896],pitch:-.434,lens:.721,portraitLens:.483},
   springs:{aim:[-48.51,12.432],pitch:-.076,lens:.783,portraitLens:.576}
 };
 if(post){
   views.mill={aim:[-49.14,-34.15],pitch:-.08,lens:.728,portraitLens:.538,playZoom:[1.451,1.142]};
   views.berry={pitch:-.083};views.petal={pitch:-.083};
 }
 const sites=islesSites.map(q=>views[q.id]?{...q,...views[q.id]}:q);
 function perform(id,t){
   wind.play(id,t);
   const [x,z]=islesSites.find(site=>site.id===id).aim,[hz,...notes]=songs[id];
   return {at:V(x,(islesFloor(x,z)??0)+2,z),hz,notes};
 }
 function ride(f,t){
   wind.play('lark',t);
   return soar(f,light,sites);
 }
 return {tick,touch,perform,ride,activities,floor:islesFloor,clear,sites,
   bounds:[-78,-62,89,74],colors:['#664693','#f6cbde','#a9edab'],
   trees:trees.map(([x,z,h,k])=>[x,z,h*1.28,['#76ae53','#ff85aa','#dab6f6'][k]]),
   routes:bridges.map(q=>Array.from({length:37},(_,i)=>{
     const {x,z}=deck(q,i/36);return [x,z];
   }))};
}
