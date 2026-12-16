// The last few inches of each branch have physical twigs and buds.
// Paint one petal, leaf and flower heart at full size, bend them in 3D.
import * as T from 'three';
import {V,TAU,texture} from '../cretaceous/field.js';
import {seed} from '../nursery/sward.js?v=zoo1';
const {sin,cos,PI,abs,max}=Math;
export function petalSilk(){
 const map=texture(1024,1024,c=>{
   const r=seed(3491);
   for(let i=0;i<4;i++){
     c.save();c.translate(512*(i&1),i>=2?512:0);
     const leaf=i===1,core=i===2;
     const wash=c.createLinearGradient(0,0,0,512);
     const colors=[
       ['#ea3763','#ff96ab','#ffd6df','#ffe6ec','#fffbf9','#ffb8ca'],
       ['#733d35','#966b2b','#adad48','#cbcc60','#b1ab48','#89994d'],
       ['#df5075','#fa839f','#f65f79','#ffd582','#f4a65f','#fc9896'],
       ['#602433','#a33d3d','#b56652','#973949','#d04368','#ff8faa']
     ][i];
     colors.forEach((col,j)=>wash.addColorStop(j/5,col));c.fillStyle=wash;c.fillRect(0,0,512,512);
     for(let k=0;k<108;k++){
       const x=512*r(),a=(x-256)*.005;
       c.beginPath();c.moveTo(256+a*45,0);
       c.bezierCurveTo(x*.6+102,185,x+17*cos(k),242,x,520);
       c.lineWidth=.7+r()*2.6;c.strokeStyle=k%3?'#fff3dd49':'#bd314524';c.stroke();
     }
     for(let k=0;k<1800;k++){
       c.fillStyle=k%2?'#ffefda32':'#8b274515';c.fillRect(r()*512,r()*512,1+r()*2,1+r()*3);
     }
     if(leaf){
       for(let k=0;k<11;k++)for(const d of [-1,1]){
         const y=31*k+44;
         c.beginPath();c.moveTo(256,y);c.quadraticCurveTo(256+d*108,y+30,256+d*255,y+125);
         c.strokeStyle='#ffefb283';c.lineWidth=2.2;c.stroke();
       }
       c.fillStyle='#fff2ad93';c.fillRect(252,0,7,512);
     }else if(core){
       c.translate(256,256);
       for(let k=0;k<17;k++){
         c.rotate(2.4);
         const d=94+140*r();
         c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(12,d*.7,0,d);
         c.strokeStyle='#fff7cf';c.lineWidth=6;c.stroke();
         c.beginPath();c.ellipse(0,d,18,11,.56,0,TAU);
         c.fillStyle='#ffd33d';c.fill();c.strokeStyle='#df7020';c.lineWidth=3;c.stroke();
       }
     }
     c.restore();
   }
 });
 map.anisotropy=8;return map;
}
export function sprigs(tips,g,variant){
 const rnd=seed(70177+variant);
 const ink=new T.Color();
 function vertex(p,u,v,tile,light){
   g.p.push(p.x,p.y,p.z);
   g.uv.push(((tile&1)+.038+.924*u)*.5,1-((tile>>1)+.038+.924*v)*.5);
   g.c.push(ink.r*light,ink.g*light,ink.b*light);
 }
 const up=V(0,1,0);
 function reed(start,end,width,taper=0,bud=false){
   const along=end.clone().sub(start);
   const a=V().crossVectors(along,abs(along.x)>.001?up:V(1,0,0)).normalize();
   const b=V().crossVectors(along,a).normalize();
   const profile=bud?[[0,.47],[.39,1],[.81,.73],[1,.064]]:[[0,1],[1,taper||.72]];
   const sides=bud?6:4;
   for(const [j,[t,r]] of profile.entries()){
     for(let i=0;i<sides;i++){
       const p=start.clone().addScaledVector(along,t)
         .addScaledVector(a,width*r*cos(TAU*i/sides)).addScaledVector(b,width*r*sin(TAU*i/sides));
       const n=g.p.length/3,l=n+(i===sides-1?1-sides:1);
       vertex(p,i/sides,t*(bud?1:.49),3,.68+.35*t);
       if(j)g.i.push(n-sides,l-sides,n,l-sides,l,n);
     }
   }
 }
 function bloom(c,dir,size){
   const east=V().crossVectors(up,dir).normalize(),north=V().crossVectors(dir,east);
   const phase=rnd()*TAU;
   ink.setRGB(1.21,.81+.21*rnd(),.86+.16*rnd());
   for(let k=0;k<5;k++){
     const angle=phase+TAU*k/5+.079*rnd(),radius=size*(.86+.22*rnd());
     const e=east.clone().multiplyScalar(cos(angle)).addScaledVector(north,sin(angle));
     const s=north.clone().multiplyScalar(cos(angle)).addScaledVector(east,-sin(angle));
     const cup=.2+rnd()*.27;
     const base=g.p.length/3;
     // A tiny notch between the two lobes at the end of each petal.
     for(const [i,[t,w]] of [[0,.087],[.45,.326],[.81,.391],[1,.247]].entries()){
       for(let j=0;j<5;j++){
         const v=.5*j-1;
         const u=t-(i===3?(j===2?.072:.073*v*v):0);
         const h=cup*u*u+.097*v*v+.06*v+.04*sin(PI*u)+.03*sin(9*u+angle);
         vertex(c.clone().addScaledVector(e,radius*u).addScaledVector(s,radius*w*v).addScaledVector(dir,radius*h),
           .5+.5*v,t,0,.73+.38*u-.085*v*v);
         if(i&&j){
           const n=base+5*i+j;
           g.i.push(n-6,n-1,n,n-6,n,n-5);
         }
       }
     }
   }
   // A curved eye of gold with pollen filaments visible in silhouette.
   const at=g.p.length/3;
   vertex(c.clone().addScaledVector(dir,.189*size),.5,.5,2,1.14);
   for(let i=0;i<12;i++){
     const u=cos(i*PI/6),v=sin(i*PI/6);
     vertex(c.clone().addScaledVector(east,u*size*.32).addScaledVector(north,v*size*.32)
       .addScaledVector(dir,.092*size),.5+.5*u,.5+.5*v,2,1.05);
     g.i.push(at,at+i+1,at+(i+1)%12+1);
   }
   ink.setHex(0xfff4b0);
   for(let i=0;i<7;i++){
     const angle=TAU*i/7+phase;
     const radial=east.clone().multiplyScalar(cos(angle)).addScaledVector(north,sin(angle));
     const end=c.clone().addScaledVector(dir,(.23+.215*rnd())*size).addScaledVector(radial,.355*size);
     const foot=c.clone().addScaledVector(dir,.16*size),n=g.p.length/3;
     for(const [p,w,h] of [[foot,-.021,0],[foot,.021,0],[end,-.016,0],[end,.016,0],[end,-.064,.03],[end,.064,.03],[end,0,.109]]){
       vertex(p.clone().addScaledVector(radial,w*size).addScaledVector(dir,h*size),.5,.75,2,1.11);
     }
     g.i.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+5,n+4,n+4,n+5,n+6);
   }
 }
 for(const {at,w,group} of tips){
   if(group<6||at.y>.875)continue;
   const az=Math.atan2(at.x,at.z)+rnd()*2-1;
   const dir=V(sin(az),-.24-1.3*rnd(),cos(az)).normalize();
   const side=V(cos(az),0,-sin(az));
   const size=.012+.007*rnd();
   const c=at.clone().addScaledVector(dir,w*.19).addScaledVector(up,-.046-.039*rnd());
   const branch=c.clone().lerp(at,.46).addScaledVector(side,.018);
   ink.setHex(0xffffff);
   reed(at,branch,.00185);reed(branch,c,.00121);
   bloom(c,dir,size);
   const bud=branch.clone().addScaledVector(side,-.025).addScaledVector(dir,.033);
   ink.setHex(0xfff8de);reed(branch,bud,.0012);
   reed(bud,bud.clone().addScaledVector(side,-.008).addScaledVector(dir,.011),.0058,0,true);
   const start=branch.clone().lerp(at,.33);
   ink.setHex(0xdbe291);
   const along=side.clone().multiplyScalar(.045).addScaledVector(dir,.034);
   for(let j=0;j<5;j++){
     const t=j/4;
     for(let k=-1;k<=1;k++){
       const u=k*(.001+.013*sin(t*PI)),n=g.p.length/3;
       vertex(start.clone().addScaledVector(along,t).addScaledVector(up,u-.007*t*t)
         .addScaledVector(dir,-.004*abs(k)),.5+.5*k,t,1,.84+.26*t);
       if(j&&k>-1)g.i.push(n-4,n-1,n,n-4,n,n-3);
     }
   }
 }
 return g.geometry();
}
