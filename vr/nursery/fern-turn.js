// The west turn just before the first giant. All branches, stones and
// flowers have world positions, so the view also works from the other seat,
// the road behind the Jeep and both eyes in a headset.
import * as T from 'three';
import {V,C,TAU,add,group,texture,smooth,mix} from '../cretaceous/field.js';
import {seed,tile,economical} from './landscape.js?v=ginkgo1';
import {ground,nearRoad} from './meadow-path.js?v=roost1';
import {basalt} from './strand-rock.js?v=ginkgo1';
import {openings} from './meadow-airlight.js?v=ginkgo1';

const {sin,cos,pow,min,max,abs,sqrt,PI}=Math;

// An atlas of botanical shapes. The vein and tooth patterns are much
// finer than the geometry. Keep real bends along the spine of each leaf.
function herbarium(){
 const r=seed(70647);
 const map=texture(1024,1024,c=>{
   c.lineJoin=c.lineCap='round';c.fillStyle='#fff';c.fillRect(0,0,16,16);
   function pen(x,y,X,Y,ink,width){
     c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=ink;c.lineWidth=width;c.stroke();
   }
   function taper(x,y,u,v,w,thick,lean=0){
     c.save();c.translate(x,y);c.rotate(Math.atan2(v,u));
     const d=Math.hypot(u,v);
     c.beginPath();c.moveTo(0,0);
     c.bezierCurveTo(.25*d,-w+lean,.78*d,-thick+lean,d,0);
     c.bezierCurveTo(.81*d,w+lean,.32*d,thick+lean,0,0);c.fill();
     c.restore();
   }
   // A fan leaf with a median cleft and forked veins.
   pen(247,498,258,341,'#92876c',13);
   c.save();c.translate(258,375);
   const rim=u=>{
     const a=u*.98,w=314-61*abs(u)**2-105*Math.exp(-85*abs(u))+
       4*sin(u*109)+7*cos(u*57)-24*pow(abs(cos(u*18)),21);
     return [w*sin(a),-w*cos(a)];
   };
   const fan=c.createLinearGradient(0,0,0,-321);
   fan.addColorStop(0,'#766047');fan.addColorStop(.39,'#d7c1a2');fan.addColorStop(1,'#fff4cf');
   c.fillStyle=fan;c.beginPath();c.moveTo(0,0);
   for(let j=-155;j<=155;j++)c.lineTo(...rim(j/155));
   c.closePath();c.fill();c.clip();
   for(let j=-65;j<=65;j++){
     const [x,y]=rim(j/65),w=r();
     pen(0,0,x,y,w>.67?'#5a3f193f':'#ffffef66',.56+2.65*w);
     pen(x*.38,y*.38,x+3,y+2,'#fff7d65c',1.26);
   }
   for(let j=0;j<176;j++){
     c.fillStyle=r()<.65?'#4f2f1638':'#fffcdb51';
     c.beginPath();c.arc(r()*481-240,-r()*303,.8+2.37*r(),0,TAU);c.fill();
   }
   c.restore();
   // Opposite, tapering pinnae with fine second order divisions.
   c.save();c.translate(768,500);
   for(let j=0;j<33;j++)for(const s of [-1,1]){
     const t=(j+.38*r())/33,h=449*t,a=188*pow(sin(.33+2.81*t),.81)*(.91+.12*r());
     const b=(36+47*t+22*sin(t*2.7))*(1.2-.6*t),w=6.93*(1-.39*t);
     const lit=126+Math.floor(91*r());
     c.fillStyle='rgb('+lit+','+(lit+13)+','+(lit-9)+')';
     taper(0,-h,s*a,-b,w*1.77,w*1.19,s*16);
     for(let k=1;k<12;k++){
       const u=k/12,g=sin(u*PI),X=s*a*u,Y=-h-b*u+s*11*g;
       for(let d of [-1,1])taper(X,Y,s*(9+13*g),d*w*(1.1+1.77*g)-4,2.9,4.4);
     }
     pen(0,-h,s*a,-h-b,'#f5ffd39f',1.83);
   }
   pen(-2,7,0,-439,'#b9be83',8);pen(0,0,0,-466,'#faf8c5',3.7);
   c.restore();
   // Curved blades and a few warm seed heads.
   c.save();c.translate(255,1019);
   for(let j=0;j<36;j++){
     const x=(r()-.5)*300,dx=(r()-.5)*(345-abs(x)*1.9),h=186+263*r();
     const light=116+Math.floor(118*r());
     c.fillStyle='rgb('+light+','+(light+7)+','+(light-13)+')';
     taper(x,5,dx,-h,3+r()*7,1.15+r()*2,(r()-.5)*89);
   }
   for(let j=0;j<8;j++){
     const x=(r()-.5)*274,X=x+(r()-.5)*95,Y=-r()*176-234;
     pen(x,1,X,Y,'#cac7a5',2.1);
     c.fillStyle='#fff2c3';
     for(let k=0;k<13;k++)taper(X,Y-k*3,(k%2?1:-1)*(2.4+6*r()),-9-r()*7,1.48,2.28);
   }
   c.restore();
   // Ivory and flame-coloured flowers share the same cutout. They sit on
   // actual stems, with each head tilted differently towards the light.
   c.save();c.translate(767,765);
   for(let j=0;j<9;j++){
     const petal=c.createLinearGradient(0,-13,0,-215);
     petal.addColorStop(0,'#b5a188');petal.addColorStop(.27,'#e6dec0');petal.addColorStop(1,'#fffdf0');
     c.fillStyle=petal;taper(0,0,6,-214-r()*26,72,144,5);
     for(let k=-5;k<6;k++)pen(0,-18,9*k,-134-r()*58,'#c479552d',3);
     c.rotate(TAU/9);
   }
   c.fillStyle='#72502f';c.beginPath();c.arc(0,0,54,0,TAU);c.fill();
   for(let j=0;j<105;j++){
     c.fillStyle=j%3?'#ebbb65':'#fff1a6';
     const a=TAU*r(),w=14+39*r();
     c.fillRect(cos(a)*w,sin(a)*w,4+5*r(),6+4*r());
   }
   c.restore();
 });
 map.anisotropy=economical?2:4;
 return map;
}

function sprays(time){
 const positions=[],shades=[],uv=[],wind=[],idx=[];
 const v=V(),w=V(),n=V(),p=V(),q=V(),axis=V();
 // Flexible strips. Place the pivot on the petiole. Heads marked 3
 // instead hinge at the centre of the flower. No camera-facing rotation.
 function card(kind,base,yaw,length,width,rise,bow,col,weight,segments=1,roll=0){
   const x=sin(yaw),z=cos(yaw),reach=sqrt(max(0,1-rise*rise));
   axis.set(reach*x,rise,reach*z);
   w.set(z,0,-x).applyAxisAngle(axis,roll);
   n.crossVectors(axis,w).normalize();
   for(let i=0;i<=segments;i++){
     const f=i/segments,along=kind===3?f-.5:f;
     p.copy(base).addScaledVector(axis,length*along).addScaledVector(n,4*bow*f*(1-f));
     const light=(kind===3?.95:kind===2?.31+.71*f:.58+.46*f);
     for(let s of [-1,1]){
       v.copy(p).addScaledVector(w,.5*s*width);
       positions.push(v.x,v.y,v.z);wind.push(weight*(kind===3?1:f));
       shades.push(col.r*light,col.g*light,col.b*light);
       uv.push(.5*(kind%2)+.25+.233*s,(kind<2?.511:.011)+.478*f);
     }
     const m=positions.length/3-1;
     if(i)idx.push(m-3,m-2,m,m-3,m,m-1);
   }
 }
 function stem(a,b,yaw,col,weight,root=0,width=.0035){
   const k=positions.length/3;
   for(let i=0;i<2;i++)for(let s of [-1,1]){
     q.copy(i?b:a);q.x+=s*cos(yaw)*width;q.z+=s*sin(yaw)*width;
     positions.push(q.x,q.y,q.z);shades.push(col.r,col.g,col.b);
     wind.push(i?weight:root);uv.push(.008,.992);
   }
   idx.push(k,k+1,k+3,k,k+3,k+2);
 }
 function build(parent){
   const g=new T.BufferGeometry();
   for(const [k,v,l] of [['position',positions,3],['uv',uv,2],['wind',wind,1],['color',shades,3]])
     g.setAttribute(k,new T.Float32BufferAttribute(v,l));
   g.setIndex(idx);g.computeBoundingSphere();g.boundingSphere.radius+=.34;
   const mat=new T.ShaderMaterial({
     uniforms:{atlas:{value:herbarium()},clock:time},vertexColors:true,side:T.DoubleSide,
     vertexShader:openings+`
       attribute float wind;uniform float clock;varying vec3 tint,P;varying vec2 tex;
       void main(){
         P=position;tex=uv;
         float gust=sin(.79*clock+P.x*.91+P.z*.93)+.54*sin(1.97*clock+.63*P.x-P.z*1.02);
         float lit=sin(1.28*P.x+.69*P.y+P.z+.19*gust)+.5*cos(P.z*2.7-.84*P.y);
         tint=color*(.97+.46*lit)*mix(.37+.82*canopy(P),1.,smoothstep(.9,3.,P.y));
         P.x+=wind*gust;P.z+=.23*wind*gust;
         gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
       }`,fragmentShader:`
       uniform sampler2D atlas;
       varying vec3 tint,P;varying vec2 tex;
       void main(){
         vec4 leaf=texture2D(atlas,tex);
         vec3 n=normalize(cross(dFdx(P),dFdy(P)));
         if(leaf.a<.34)discard;
         vec3 sun=normalize(vec3(-.53,.47,-1.));
         vec3 ray=normalize(P-cameraPosition);
         float translucency=pow(max(dot(ray,sun),0.),5.);
         float upper=smoothstep(.085,.79,P.y);
         float bright=abs(dot(n,sun));
         vec3 pigment=leaf.rgb*tint;
         vec3 light=mix(vec3(.123,.267,.249),vec3(.52,.69,.85),upper);
         vec3 gold=vec3(1.,.827,.483)*(.26+1.24*bright)*(.52+.75*translucency)*(.28+.72*upper);
         vec3 col=pigment*(light+gold)+.016*upper*translucency;
         col=mix(col,vec3(.41,.48,.505),smoothstep(17.,140.,distance(cameraPosition,P))*.63);
         gl_FragColor=vec4(col,1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
       }`
   });
   const mesh=add(parent,g,mat,false,false);mesh.name='Ginkgo, ferns and wildflowers';
 }
 return {card,stem,build};
}

// Parallel frames preserve the bark grain around each bend. Merge the wood
// into one object and elide the smallest twigs on standalone headsets.
function timber(rand,shadows){
 const xyz=[],uv=[],col=[],index=[];
 const UP=V(0,1,0),u=V(),v=V(),p=V(),n=V(),a=V();
 function bole(points,before,after,steps,lobes,young=false){
   const line=new T.CatmullRomCurve3(points);
   const size=line.getLength(),phase=TAU*rand();
   let last;
   for(let j=0;j<=steps;j++){
     const f=j/steps,width=mix(before,after,f),R=width*(1+.18*(1-smooth(f,0,.32)));
     line.getPoint(f,p);line.getTangent(f,n);
     if(j===0)u.crossVectors(abs(n.y)>.96?a.set(1,0,0):UP,n).normalize();
     v.crossVectors(n,u).normalize();u.crossVectors(v,n).normalize();
     const start=xyz.length/3;
     for(let i=0;i<=lobes;i++){
       const h=i/lobes,t=TAU*h,b=sin(4*t+phase+.43*f)+.52*cos(7*t+phase-f*.72);
       const radius=R*(1+b*(.064+.076*pow(1-f,5)));
       a.copy(p).addScaledVector(u,cos(t)*radius).addScaledVector(v,sin(t)*radius);
       xyz.push(a.x,a.y,a.z);uv.push(h*max(1,Math.round(TAU*before*.71)),f*size*.42);
       const d=(.71+.23*b+.18*rand())*(.31+.69*smooth(a.y,-.12,.87));
       col.push(d*(young?.82:.65),d*(young?.66:.67),d*(young?.55:.69));
       if(i&&j)index.push(last+i-1,last+i,start+i,start+i,start+i-1,last+i-1);
     }
     last=start;
     if(j>0&&!young)shadows.push([p.x,p.z,R,1.64*R,.81,p.y]);
   }
   return line;
 }
 function build(parent){
   const geo=new T.BufferGeometry();
   for(const [k,data,l] of [['position',xyz,3],['uv',uv,2],['color',col,3]])
     geo.setAttribute(k,new T.Float32BufferAttribute(data,l));
   geo.setIndex(index);geo.computeVertexNormals();
   const mat=new T.MeshStandardMaterial({
     vertexColors:true,roughness:.93,map:tile('../cretaceous/assets/bark_brown_02.jpg')
   });
   mat.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 grainPosition;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       grainPosition=position;
     `);
     s.fragmentShader='varying vec3 grainPosition;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       float moss=(.56+.31*sin(grainPosition.x*3.27+grainPosition.z*7.3)+.26*cos(grainPosition.z*13.7+grainPosition.y*2.1));
       diffuseColor.rgb*=mix(vec3(1.),vec3(.94,1.52,.71),moss*(1.-smoothstep(.2,1.53,grainPosition.y+2.*diffuseColor.r)));
     `);
   };
   add(parent,geo,mat,true).name='Old ginkgo trunks';
 }
 return {bole,build};
}

function ginkgo(x,z,scale,warm,wood,sprigs,shadows,r){
 const place=(a,b,c)=>V(x+a*scale,b*scale,z+c*scale);
 const {bole}=wood;
 const trunk=bole([place(0,-.46,0),place(-.18,1.45,-.06),place(.21,3.03,-.28),
    place(-.18,4.9,-.13),place(-.71,7.73,1.31),place(.31,10.44,1.88)],.58*scale,.035,22,14);
 for(let j=0;j<8;j++){
   const a=TAU*j/8+.13,u=cos(a),v=.61*sin(a);
   bole([place(-.08,.72+r()*.47,0),place(.56*u,.31,.61*v),place(1.04*u,.15,v),
     place(1.72*u,-.23,1.28*v)],.278*scale,.025,6,7);
 }
 const m=scale>.8?12:6;
 for(let j=0;j<m;j++){
   const high=j/(m-1);
   const angle=j===0?-.21:j*2.39+.43;
   const span=scale*(j===0?4.06:(2.21+2.8*r())*(1-.49*high));
   const rise=scale*(j===0?1.05:1.14+r()*1.79);
   const a=trunk.getPoint(.382+.57*high);
   const x=cos(angle),z=sin(angle);
   const P=(u,lift,twist)=>V(a.x+x*span*u-z*twist,a.y+rise*lift,a.z+z*span*u+x*twist);
   const arm=bole([a,P(.33,.49,-.24),P(.61,.46,.06),P(.77,.82,.14),P(1.,.96,0)],
       .171*scale*(1-.44*high),.024*scale,9,7);
   for(let k=0;k<7;k++){
     const start=arm.getPoint(.25+.108*k);
     const direction=angle+(k%2?1:-1)*(.36+1.33*r());
     const len=(.68+1.28*r())*scale;
     const tip=start.clone().add(V(cos(direction)*len,(r()-.25)*1.27*scale,sin(direction)*len));
     const elbow=start.clone().lerp(tip,.54).add(V(.066,.31*scale,.077));
     bole([start,elbow,tip],.043*scale,.006,4,4,true);
     const hue=warm?C(0x482722).lerp(C(0xde601f),r()*.91):C(0x2c553a).lerp(C(0x97a94b),r()*.88);
     const light=.33+.73*high+.39*r();
     const radius=(.62+.42*r())*scale;
     shadows.push([tip.x,tip.z,radius*1.41,radius,.51,tip.y]);
     const stems=economical?5:8;
     for(let f=0;f<stems;f++){
       const A=f*2.4,B=.84*radius*sqrt(r()),pt=tip.clone().lerp(elbow,.68*r());
       const fork=tip.clone().lerp(elbow,.75);
       pt.x+=B*cos(A);pt.z+=B*sin(A);pt.y+=radius*(.66*r()-.36);
       const axil=fork.clone().lerp(pt,.53);
       axil.y+=.085*cos(A);
       const twig=C(0x372519);
       sprigs.stem(fork,axil,A+1.57,twig,.007,0,.009);
       sprigs.stem(axil,pt,A+1.52,twig,.011,.007,.006);
       for(let h=0;h<(economical?4:8);h++){
         const side=A+2.4*h,leaf=(.151+.20*r())*scale*(economical?1.44:1);
         const tint=hue.clone().multiplyScalar(light*(.45+.96*r()));
         sprigs.card(0,pt,side,leaf,leaf*1.03,r()*1.58-.64,0,tint,.034,1,(r()-.5)*2.35);
       }
     }
   }
 }
}

export function fernTurn(scene,time){
 const frame=group(scene);frame.name='The ginkgo bend';
 const rand=seed(54121),r=(lo,hi)=>mix(lo,hi,rand()),shadows=[];
 const wood=timber(rand,shadows),sprigs=sprays(time);
 ginkgo(-67.42,-4.73,1,true,wood,sprigs,shadows,rand);
 ginkgo(-72.81,-4.29,.71,false,wood,sprigs,shadows,rand);
 wood.build(frame);
 const slabs=[
   [-64.74,-3.93,1.16,.88,.92,.42,.32],
   [-63.29,-5.14,1.24,1.06,.85,.38,.34],
   [-62,-5.49,.61,.49,.43,.19,.31],
   [-55.84,-4.82,1.38,.92,.97,.46,.31],
   [-57.12,-4.73,.75,.73,.61,.23,.33],
   [-54.73,-3.94,.76,.84,.63,.4,.4],
   [-53.41,-4.26,.88,.8,.34,.39,-.38],
   [-45.01,-4.19,.71,.73,.48,.26,.3],
   [-44.18,-4.48,.75,.54,.33,.42,.12],
   [-40.27,-2.98,.61,.59,.4,.3,.31]
 ];
 for(const [x,z,w,d] of slabs)shadows.push([x,z,1.41*w,1.56*d,.84,0]);
 basalt(frame,slabs,'Mossy outcrops beside the trail',33155,tile);
 function fern(x,z,s,n){
   const y=ground(x,z)-.034;
   const angle=rand()*TAU;
   for(let j=0;j<n;j++){
     const a=angle+j*2.4,b=j/n,h=(.86+.23*rand())*s*(1-.31*b);
     const tint=C(0x244e32).lerp(C(0x90b448),.27+.61*b).multiplyScalar(r(.48,1.2));
     sprigs.card(1,V(x,y,z),a,h,h*(.48+.31*rand()),.19+.79*b,h*.39,tint,.046*h,economical?3:6,rand()-.5);
   }
   shadows.push([x,z,s*.87,s*.74,.7,0]);
 }
 for(const [x,z,s] of [[-65.2,-3.58,1.28],[-62.59,-3.36,1.29],[-62.29,-4.69,1.27],
     [-57.21,-4.82,1.53],[-55.53,-5.63,1.83],[-54.13,-3.67,1.08],
     [-53.24,-3.3,1.23],[-45.06,-4.94,.92],[-44.28,-3.94,.69],[-40.6,-3.68,.94]])fern(x,z,s,18);
 const grass=C(0x474f33);
 for(let j=0;j<435;j++){
   const x=r(-69.8,-34.1),z=r(-6.04,-1.8);
   if(nearRoad(x,z,2.54))continue;
   const d=abs(x+59.75);
   const field=sin(x*.82+z*.9)+.54*cos(x*2.16-z*1.2)+.41*cos(4.81*z);
   const h=(.116+.136*field+.113*rand())*(.55+.61*smooth(d,1.2,3.71));
   if(h<.084)continue;
   const a=rand()*TAU;
   const base=V(x,ground(x,z)-.025,z);
   const hue=C(0x4d732d).lerp(C(0xc5a450),.81*rand());
   for(let k=0;k<4;k++)sprigs.card(2,base,a+k*1.35,h*1.44,h*2.44,.94,h*.04,hue,.065*h,2);
   shadows.push([x,z,1.04*h,.89*h,.68,0]);
   if(h>.227&&rand()<.17){fern(x+.1,z-.02,h*1.81,9);continue}
   if(h<.17||rand()>.41)continue;
   const petals=[0xffefe1,0xf76830,0xebb448,0xfff1c1][Math.floor(rand()*4)];
   for(let k=0;k<(economical?3:6);k++){
     const top=base.clone().add(V(r(-.26,.26),h*r(1.19,1.94),r(-.28,.28)));
     const s=r(.066,.149),y=rand()*TAU;
     sprigs.stem(base,top,y,grass,.019);
     sprigs.card(3,top,y,s,s,rand()*.64,.012,C(petals),.019,2,(rand()-.5)*.91);
   }
 }
 // Flame and pale gold punctuate the two rocky banks and leave the
 // centre low for the eye line of a seated visitor.
 for(const [x,z,tall,pigment] of [
     [-64.22,-4.96,1.29,0xfff4de],[-63.02,-4.17,1.08,0xf54515],
     [-61.69,-4.24,.94,0xfff3ce],[-61.2,-5.28,.98,0xfabb53],
     [-58.38,-5.1,.83,0xfdf1ca],[-57.06,-5.34,1.15,0xef481c],
     [-56.84,-4.61,1.25,0xfff1cb],[-46.14,-3.66,.87,0xf65b1a]]){
   const base=V(x,ground(x,z)-.02,z);
   for(let k=0;k<(economical?8:15);k++){
     const h=tall*r(.68,1.09),a=r(0,TAU),w=r(.11,.59);
     const middle=base.clone().add(V(.76*w*cos(a),h*.57,.76*w*sin(a)));
     const head=base.clone().add(V(w*cos(a),h,w*sin(a)));
     sprigs.stem(base,middle,a,grass,.012);
     sprigs.stem(middle,head,a,grass,.019,.012);
     const s=r(.063,.139);
     sprigs.card(3,head,a,s,s,r(.02,.81),.012,C(pigment).multiplyScalar(r(.8,1.73)),.019,2,r(-.61,.61));
     sprigs.card(2,base,a,.93*h,.56,.93,.027,C(0xb9c768),.027,2);
   }
   shadows.push([x,z,.59,.66,.61,0]);
 }
 sprigs.build(frame);
 return {
   paint(dot){
     for(const [x,z,w,h,ink,y] of shadows){
       dot(x+.94*y,z+1.96*y,w*1.37,h,ink);
       if(y<.8)dot(x,z,w*.79,h*.69,.7*ink);
     }
   },
   update(eye){frame.visible=(eye.x+57)**2+(eye.z+4)**2+eye.y**2<(economical?65:158)**2}
 };
}
