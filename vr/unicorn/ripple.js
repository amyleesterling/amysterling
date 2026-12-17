// Ripple is built around the broad, rounded disc of a manta calf. Two
// independent six-joint fins meet along the same continuous skin. The
// spots and gill arches use exactly the weights of the flesh below them.
import * as T from 'three';
import {Surface,V,C,TAU,PI,sin,cos,sunlit} from './reef-surfaces.js?v=ripple52';
import {stream} from './reef-layout.js?v=pearl7';
const {min,max,abs,sqrt}=Math;
const {smoothstep:s,lerp}=T.MathUtils;
const white=C(0xfffcf6),rose=C(0xff7087),aqua=C(0x28cfe4),sky=C(0x208be4),
      cobalt=C(0x244fbe),ink=C(0x100c31),plum=C(0x792a73),lilac=C(0x9d68ea);
const span=1.434;
function profile(f){
 const y=-.086*f*f-.048*sin(PI*f*1.54);
 const front=.62-1.05*f**1.743+.036*sin(2*PI*f);
 const rear=-.92+.551*s(f,-.07,.732)-.061*s(f,.61,1);
 const thick=(.257*(1-s(f,.015,.472))+.069*max(0,1-f)**.46);
 return [y,front,rear,thick];
}
function skin(x,a){
 const [y,front,back,h]=profile(min(1,abs(x)/span));
 return V(x,y+h*sin(a),lerp(back,front,.5+.5*cos(a)));
}
function paint(f,a){
 const top=s(sin(a),-.421,-.113);
 const body=cobalt.clone().lerp(sky,.52+.435*cos(a-.861)).lerp(aqua,.266+.16*cos(11*f+1.8*cos(a)));
 const trim=s(f,.714,.974);
 const band=s(f-.066*cos(a),.37,.617)*(1-s(f+.049*cos(a),.641,.818));
 body.lerp(cobalt,.823*band).lerp(lilac,.84*trim);
 const ribbon=1-s(abs(f-.706-.059*sin(a+.6)),.019,.056);
 body.lerp(aqua,ribbon*.871).lerp(white,.81*s(f,.893,1));
 const blush=white.clone().lerp(C(0x87e7f6),.05+.45*f).lerp(lilac,.431*band);
 return blush.lerp(body,top);
}
function gloss(tide){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.409,side:T.DoubleSide});
 mat.onBeforeCompile=q=>{
   q.vertexShader='varying vec4 layer;attribute float flow;\n'+q.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\nlayer=vec4(position,flow);');
   q.fragmentShader='varying vec4 layer;\n'+q.fragmentShader.replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     vec3 grains=layer.xyz*413.;
     vec3 p=fract(floor(grains)*vec3(.1391,.1273,.1541));
     p+=dot(p,p.yzx+31.39);
     float grain=(fract((p.x+p.y)*p.z)-.5)*(1.-smoothstep(.37,1.76,length(fwidth(grains))));
     roughnessFactor=mix(.389+.145*grain,.167,layer.w);
     diffuseColor.rgb*=1.+.201*grain*(1.-layer.w);
   `).replace('#include <opaque_fragment>',`
     float incidence=abs(dot(normal,normalize(vViewPosition)));
     float sheen=pow(max(0.,1.-incidence),2.63);
     outgoingLight=mix(outgoingLight,diffuseColor.rgb,.21+.34*layer.w);
     outgoingLight+=sheen*mix(vec3(.268,.691,.914),vec3(.087,.132,.167),layer.w);
     outgoingLight+=diffuseColor.rgb*.092*sin(7.81*layer.x+4.8*incidence)*vec3(.1,.65,1.);
     #include <opaque_fragment>
   `);
 };
 return sunlit(mat,tide,'manta calf');
}
const one=(j)=>[[j,1]];
function bonesAt(list,t){
 // Cubic B-spline span across the four neighbouring pivots. Collapse
 // repeated end knots, so the head remains perfectly rigid.
 const k=Math.floor(t),v=t-k;
 const a=(1-v)**3/6,b=v**3/6;
 const weights=[a,(4-6*v*v+3*v**3)/6,(1+3*v+3*v*v-3*v**3)/6,b];
 const pairs=[];
 for(let j=0;j<4;j++){
   const joint=list[min(list.length-1,max(0,k+j-1))];
   if(pairs.at(-1)?.[0]===joint)pairs.at(-1)[1]+=weights[j];
   else pairs.push([joint,weights[j]]);
 }
 return pairs;
}
export function calf(parent,low,tide){
 const joints=[],g=new Surface(),index=[],weights=[],rand=stream(1658);
 function bone(name,base,x=0,y=0,z=0){
   const b=new T.Bone();b.name=name;b.position.set(x,y,z);
   base?.add(b);joints.push(b);return b;
 }
 const lids=[];
 const core=bone('Ripple'),wings=[],eyes=[],lobes=[],tail=[core];
 for(const k of [0,1]){
   const side=k?1:-1,arm=[core];
   let last=0;
   for(let i=1;i<=6;i++){
     const y=profile((.451+(i-1)*.17)/span)[0];
     arm.push(bone('Fin '+k+' '+i,arm.at(-1),side*(i===1?.451:.17),y-last));
     last=y;
   }
   wings.push(arm);
 }
 for(let i=0;i<7;i++)tail.push(bone('Tail '+i,tail.at(-1),0,0,i?-.213:-.871));
 function weight(resolve){
   for(let j=index.length/4;j<g.f.length;j++){
     const at=resolve(g.p[3*j],g.p[3*j+1],g.p[3*j+2]);
     for(let l=0;l<4;l++){
       index.push(at[l]?joints.indexOf(at[l][0]):0);
       weights.push(at[l]?.[1]??0);
     }
   }
 }
 function fins(x){
   return bonesAt(wings[+(x>=0)],max(-1,(abs(x)-.366)/.17));
 }
 g.grid(low?62:102,low?32:58,(u,v)=>{
   const x=(u*2-1)*span,a=v*TAU;
   return [skin(x,a),paint(abs(x)/span,a)];
 });
 // Average normals across the leading edge.
 const cols=low?63:103;
 for(let i=0;i<cols;i++)g.seams.push([i,g.f.length-cols+i]);
 // Narrow turquoise edging with cream and salmon spots across the fins.
 for(const k of [-1,1]){
   for(let j=0;j<(low?30:49);j++){
     const a=j<=14?.386:rand(.7,2.551);
     const x=k*(j<=14?lerp(.42,1.32,j/14):rand(.141,1.275));
     const r=j<=14?.023*(.86+.22*cos(j*PI)):rand(.006,.033);
     const tone=j%3?white:aqua;
     g.grid(low?7:10,1,(u,v)=>{
       const b=TAU*u;
       const p=skin(x+r*v*cos(b),a+v*sin(b)*r*(2.4+1.35*abs(x)));
       p.y+=.004;p.z+=.0035*cos(a);
       return [p,tone];
     },true);
   }
   for(let j=0;j<5;j++){
      g.grid(10,3,(u,v)=>{
        const x=k*(.092+.31*u+.018*j),a=PI*1.415+.139*j+.08*sin(PI*u)+.051*sin(PI*u)*v;
        const p=skin(x,a);p.y-=.005;
        return [p,cobalt.clone().lerp(white,.19+.611*v)];
      });
   }
 }
 weight(fins);
 // The rounded mouth and the pearl-blue lower lip sit on the same arc.
 const smile=(u,v)=>{
   const x=.159*u,[y,front,rear,r]=profile(abs(x)/span);
   const h=-.128+.104*u*u+.071*v*sqrt(max(0,1-u*u));
   const z=lerp(rear,front,.5+.5*sqrt(1-((h-y)/r)**2));
   return V(x,h,z+.01);
 };
 g.grid(32,9,(a,b)=>{
   const u=a*2-1;
   return [smile(u,b),rose.clone().lerp(ink,s(b+.26*u*u,.123,.546))];
 });
 const line=Array.from({length:33},(_,j)=>smile(j/16-1,1));
 g.tube(line,line.map((_,j)=>.004+.004*abs(j/16-1)),ink,plum,8);
 weight(()=>one(core));
 for(const [k,side] of [-1,1].entries()){
   const orb=V(side*.249,.093,.551);
   g.bead(orb,V(.139,.148,.088),sky,20,16);
   g.bead(V(side*.276,-.084,.579),V(.075,.027,.028),rose,17,9);
   weight(()=>one(core));
   const lid=bone('Eyelid '+k,core,orb.x,orb.y,orb.z);lids.push(lid);
   const arc=Array.from({length:19},(_,j)=>{
     const f=j/9-1;
     return orb.clone().add(V(.106*f,.013-.034*f*f,.093-.023*f*f));
   });
   g.tube(arc,arc.map((_,j)=>.005+.008*sin(j/18*PI)),ink,cobalt,7);
   weight(()=>one(lid));
   const eye=bone('Eye '+k,core,orb.x,orb.y,orb.z);
   eyes.push(eye);
   const layer=(z,r,h,col,dx=0,dy=0)=>{
     g.bead(orb.clone().add(V(dx,dy,z)),V(r,h,r*.517),col,low?16:24,low?11:16,1);
   };
   layer(.036,.128,.136,ink);
   layer(.063,.112,.117,(a,v)=>C(0x52f6f5).lerp(cobalt,s(v,.116,.67)).lerp(plum,s(v,.67,1)).multiplyScalar(.81+.19*cos(TAU*a*21)));
   layer(.092,.087,.094,ink,-side*.009,.012);
   layer(.137,.029,.033,white,-.039,.056);
   layer(.128,.014,.016,white,.052,-.015);
   weight(()=>one(eye));
   // Two rolled cephalic fins curl back toward the corners of her mouth.
   const base=bone('Lobe '+k,core,side*.43,-.027,.409);
   lobes.push(base);
   const horn=(a,v)=>{
     const r=.091+.026*sin(PI*v)-.038*v,angle=(a-.42)*4.926;
     return V(side*(.443+.039*v-.043*v*v+r*sin(angle)),-.048-.099*v+.029*v*v+r*cos(angle),.355+v*(.369+.034*cos(angle)));
   };
   g.grid(21,low?11:17,(u,v)=>{
     const c=sky.clone().lerp(white,.22+.61*s(u,.061,.673)).lerp(lilac,.43*s(v,.47,.99));
     return [horn(u,v),c];
   });
   for(const a of [0,1]){
     const line=Array.from({length:13},(_,j)=>horn(a,j/12));
     g.tube(line,line.map((_,j)=>.016-.009*j/12),sky,aqua,7);
   }
   const turn=Array.from({length:22},(_,j)=>horn(j/21,1));
   g.tube(turn,turn.map(()=>.009),aqua,white,6);
   weight((x,y,z)=>[[core,1-s(z,.467,.69)],[base,s(z,.467,.69)]]);
 }
 const ribbon=Array.from({length:40},(_,j)=>V(0,.012+.086*sin(PI*j/43),-.75-1.537*j/39));
 g.tube(ribbon,ribbon.map((_,i)=>.051-.042*i/39),cobalt,aqua,10);
 for(const side of [-1,1])g.grid(16,5,(u,v)=>{
   const r=sin(PI*u);
   return [V(side*.048*r*(1-v),.033+.263*r*v,-.451-.512*u-.181*v),sky.clone().lerp(aqua,v)];
 });
 weight((x,y,z)=>bonesAt(tail,max(-1,(-z-.8)/.213)));
 const geo=g.geometry();
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(index,4));
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 const mesh=new T.SkinnedMesh(geo,gloss(tide));
 mesh.name='Ripple';mesh.add(core);mesh.bind(new T.Skeleton(joints));mesh.frustumCulled=false;
 parent.add(mesh);
 function pose(t,left,right,joy,close){
   const beat=t*2.916+.157*sin(t*.891);
   const blink=min(1,Math.max(close,1-s(abs((t+1.438)%4.377-.123),.023,.117)));
   for(let k=0;k<2;k++){
     const side=k?1:-1,amount=k?right:left;
     const arm=wings[k];
     for(let j=1;j<=6;j++){
       const down=beat-.419*j;
       const lift=(j===1?.109:.167+.019*cos(j*.49))*(1+.5*joy)*sin(down);
       const raise=j===1?.223:.412-.029*j;
       arm[j].rotation.set(.046*sin(down-.6),.014*side*cos(down),side*lerp(lift,raise+.034*sin(down),amount));
     }
     eyes[k].scale.y=1-.954*blink;
     eyes[k].position.z=.551-.173*blink**4;
     lids[k].position.z=.489+.065*s(blink,.74,.938);
     lobes[k].rotation.set(.084*sin(t*3.7+k)-.062*joy,.067*side*cos(t*4+k),-.081*side*joy);
   }
   for(let j=1;j<tail.length;j++)tail[j].rotation.set(.081*sin(beat-.486*j),.123*cos(beat-.511*j),0);
 }
 return {mesh,pose};
}
