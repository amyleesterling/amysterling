// Raised fronds and low leaves at the water's edge. Each clump bends in
// world space. Only the outer growth moves in a breeze. Contact and cast
// shadows share a single top-down map in the clearing for both eyes.
import * as T from 'three';
import {V,texture,TAU,mix,smooth,batch} from '../cretaceous/field.js';
import {economical,tile,seed} from './landscape.js?v=coast2';
import {nearRoad,ground} from './meadow-path.js?v=roost1';
import {river,width} from './meadow-basin.js?v=roost1';
import {tributary,span,springZ} from './cascade-site.js?v=roost1';
const {sin,cos,abs,max,min}=Math;

export function roots(brush,petals,stones,palms,extras,bend){
 const size=economical?768:1536;
 const m=texture(size,size,c=>{
   c.fillStyle='white';c.fillRect(0,0,size,size);
   c.scale(size/144,size/144);c.translate(88,101);
   const ink=c.createRadialGradient(0,0,0,0,0,1);
   ink.addColorStop(0,'#071c0eee');ink.addColorStop(.33,'#192e1bb6');
   ink.addColorStop(.57,'#1e302177');ink.addColorStop(.82,'#33402224');ink.addColorStop(1,'#35371b00');
   c.fillStyle=ink;
   const dot=(x,z,rx,rz,a)=>{
     c.save();c.globalAlpha=a;c.translate(x,z);c.rotate(1.089);
     c.scale(rx,rz);c.fillRect(-1,-1,2,2);c.restore();
   };
   bend?.paint(dot);
   for(const [list,scale,weight] of [[brush,1.05,.66],[petals,.87,.3],[stones,1.88,.86],[extras,1.03,.54],[palms,2.38,.85]]){
     for(const row of list){
       const x=row[0],z=list===stones?row[2]:row[1];
       if(x< -86||x>54||z< -99||z>39)continue;
       const w=scale*(list===stones?row[3][0]:row[2]);
       dot(x+.044*w,z+.094*w,.946*w,.75*w,weight);
       dot(x+.36*w,z+.73*w,w*1.18,w*.51,weight*.82);
     }
   }
 });
 m.flipY=false;m.colorSpace=T.NoColorSpace;
 return m;
}
function fronds(tuft){
 const vertices=[],uv=[],normal=[],weights=[],index=[];
 const r=seed(tuft?491:322);
 const regions=tuft?[[166,166,585,505,138],[356,356,584,502,98],[354,351,636,591,143]]:
 [[81,90,486,54,81],[199,190,396,9,89],[406,398,463,53,83],[296,297,495,261,71]];
 const leaves=tuft?3:economical?6:10,steps=tuft?1:economical?3:5;
 for(let j=0;j<leaves;j++){
   const [x,xt,y,yt,w]=regions[j%regions.length];
   const angle=j*(tuft?1.0472:2.399),dx=cos(angle),dz=sin(angle);
   const amount=tuft?.097:(.68+.27*r())*(j%2?.79:1);
   const length=tuft?.88:.76+r()*.39,spread=tuft?1.76:.212*length;
   for(let k=0;k<=steps;k++){
     const f=k/steps;
     for(const side of [-1,1]){
       const s=.5*side,u=amount*f*(.47+.53*f);
       const lift=tuft?f:.736*length*sin(f*(1.843+.65*amount));
       vertices.push(dx*u+dz*spread*s,lift,dz*u-dx*spread*s);
       normal.push(dx*.36,1,dz*.36);
       weights.push(f);
       uv.push((mix(x,xt,f)+w*s)/512,1-mix(y,yt,f)/768);
     }
     const i=vertices.length/3-1;
     if(k)index.push(i-3,i-2,i,i-3,i,i-1);
   }
 }
 const geo=new T.BufferGeometry();
 for(const [name,array,n] of [['position',vertices,3],['uv',uv,2],['normal',normal,3],['tip',weights,1]]){
   geo.setAttribute(name,new T.Float32BufferAttribute(array,n));
 }
 geo.setIndex(index);return geo;
}
function leaves(time){
 const map=tile('assets/riverside.webp');
 const mat=new T.MeshBasicMaterial({map,alphaTest:.32,side:T.DoubleSide});
 mat.onBeforeCompile=s=>{
   s.uniforms.clock=time;
   s.vertexShader='uniform float clock; varying float shade; attribute float tip;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 base=instanceMatrix[3].xz;
      float p=dot(base,vec2(.872,.352));
      transformed.x+=tip*tip*(.077*sin(p+clock*1.62)+.021*sin(base.y+clock*3.33));
      vec3 dir=normalize(mat3(instanceMatrix)*normal);
      float glow=dot(dir,vec3(-.76,.21,-.57));
      shade=(.25+tip*(.98+glow*.81))*(1.+.16*sin(.54*p));
   `);
   s.fragmentShader='varying float shade;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     outgoingLight*=shade*1.65;
     outgoingLight+=vec3(.014,.026,.004)*shade;
     #include <opaque_fragment>
   `);
 };
 return mat;
}
export function riverside(scene,time,stones,clearance){
 const r=seed(7769),range=(a,b)=>mix(a,b,r());
 const cover=[],low=[],near=[],far=[];
 const herb=(x,z,h,big=false)=>{
   if(nearRoad(x,z,2.16))return;
   const y=ground(x,z);
   if(y<-.058)return;
   const col=r()<.36?'#fff7d7':r()<.45?'#bfd987':'#ccd8b4';
   const row=[x,y-h*.04,z,[h*range(.85,1.19),h,h],TAU*r(),col];
   // Bank ferns share a separate batch with their own shadows. Keep the
   // random sequence stable along the river when a tuft is omitted.
   if(clearance&&abs(x)<13&&z> -10&&z<6.9&&clearance(x,z)<.97*h+.066)return;
   (big?near:low).push(row);
   cover.push([x,z,h]);
 };
 for(let i=0;i<(economical?482:1045);i++){
   const x=range(-76,38),z=range(-57,-1.37);
   if(abs(x)<4.2&&z> -6.9)continue;
   const flank=range(.18,.53),a=TAU*r();
   const density=.46+.42*cos(.342*x+.646*z)+.18*sin(x*.46-z*.21);
   const size=flank*(.59+density*.66);
   if(i%11===0)herb(x,z,size*1.8,true);
   for(let j=0;j<5;j++){
     herb(x+.86*cos(a+2.4*j)*r(),z+.59*sin(a+2.4*j)*r(),size*range(.58,1.19));
   }
 }
 for(const [x,z,size] of [[-3.12,-3.41,.83],[3.53,-3.68,.75],[-3.87,3.95,.62],[3.31,4.24,.64],
    [-6.84,-1.56,.86],[6.7,-1.59,.65],[-5.1,-5.65,.79],[5.57,-6.2,.67],[-12.2,5.78,.72]]){
   herb(x,z,size,true);
   for(let i=0;i<21;i++)herb(x+range(-.91,.91),z+range(-.66,.66),range(.13,.38));
 }
 // Stone groups sit half buried in the banks. Keep the parade and the
 // approach lanes open. A few blocks break up the splash at the plunge pool.
 for(let i=0;i<23;i++){
   const x=range(-73,34),back=i%3===0,side=i%2?-1:1;
   const z=river(x,back)+side*width(x,back);
   if(back&&x<21&&x> -45)continue;
   const h=range(.31,.86);
   for(let j=0;j<3;j++){
     const X=x+range(-1.8,1.8),Z=z+side*range(-.47,.94),w=h*range(.46,1.06);
     if(ground(X,Z)<-.5)continue;
     stones.push([X,-.16,Z,[w,w*range(.55,1.03),w],TAU*r(),j?'#aeaa89':'#d1c7b1']);
     herb(X+.83*w,Z+.5*w,range(.45,.73),true);
   }
 }
 for(let i=0;i<34;i++){
   const z=springZ+3.72+44*r(),x=tributary(z)+(i%2?-1:1)*(span(z)+r());
   const w=range(.43,1.93);
   far.push([x,-.37,z,[w,w*range(.91,1.97),w],r()*TAU,'#9ea39c']);
   for(let j=0;j<7;j++)herb(x+range(-1.44,1.44),z+range(-2.37,2.37),range(.55,1.42),j%4===0);
 }
 const mat=leaves(time);
 const raised=batch(scene,fronds(false),mat,near),tufts=batch(scene,fronds(true),mat,low);
 raised.name='Arching ferns';tufts.name='Riverside grass';
 const centre=V(-20,0,-40);
 return {cover,far,update(eye){
   const d=eye.distanceToSquared(centre);
   raised.visible=d<176**2;tufts.visible=d<144**2;
 }};
}
