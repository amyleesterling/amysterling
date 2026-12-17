// Mainland beyond the low coastal ranges of Giants' Meadow.
// Warp a drainage divide in 2D. Downhill changes the path of each spur,
// so the skyline, shadowed gullies and foothills have independent profiles.
import * as T from 'three';
import {add,TAU,smooth} from '../cretaceous/field.js';
import {seed,economical} from './landscape.js?v=ginkgo1';

const {floor,sin,cos,abs,hypot}=Math;
const hermite=u=>u*u*(3-2*u);
const lerp=(a,b,u)=>a+(b-a)*u;
function stoneField(){
 const random=seed(537921);
 const a=Float32Array.from({length:256*256},()=>2*random()-1);
 return (x,y)=>{
   const i=floor(x),j=floor(y),u=hermite(x-i),v=hermite(y-j);
   const k=(j&255)<<8,l=(j+1&255)<<8,p=i&255,q=i+1&255;
   return lerp(lerp(a[k+p],a[k+q],u),lerp(a[l+p],a[l+q],u),v);
 };
}

function terrain(k,range,n,m,field){
 const p=new Float32Array((n+1)*(m+1)*3);
 const h=new Float32Array((n+1)*(m+1)*3);
 const idx=[];
 for(let i=0;i<=n;i++){
   const az=(i/n-.5)*TAU,dx=sin(az),dz=-cos(az);
   const x0=range*dx,y0=range*dz;
   const bulk=field(x0*.00232+39*k,y0*.00232-28*k);
   const shoulder=field(x0*.0067+2.34*k,y0*.0067+3.93*k);
   const bend=field(x0*.00305-43*k,y0*.00305+49*k);
   const lift=63+61*k+(45+18*k)*bulk+(27+7*k)*shoulder;
   // A high, broken watershed behind the falls. The main headwall
   // and the two smaller horns are cut through by a low saddle.
   const notch=(centre,span)=>Math.max(0,1-abs(az-centre)/span);
   const crest=notch(.866,.243)*202+notch(.769,.135)*94+
      notch(1.024,.078)*121+notch(.228,.127)*107+notch(-.983,.116)*141;
   for(let j=0;j<=m;j++){
     const u=j/m;
     // A shallow apron of gravel rises to steeply folded upper faces.
     const sweep=(1-u)*(54+108*bend),rad=range-249+u*268+78*bend;
     let x=(x0+dz*sweep)*.0051+32*k+4.8;
     let y=(y0-dx*sweep)*.0051+49*k+7.2;
     const warp=field(x*1.75+1.92*u,y*1.75-u);
     x+=.237*warp+.28*u*dx;y-=.163*warp-.28*u*dz;
     const a=1-abs(field(x,y));
     const b=1-abs(field(x*2.13+u*.8,y*2.13-.66*u));
     const c=1-abs(field(x*4.62-1.17*u,y*4.62+u*1.33));
     const d=field(x*8.71,y*8.71);
     const ledge=(a-.5)*55+(b-.68)*29+(c-.61)*14+5.6*d;
     const trail=field(x*.56+u*.56,y*.63+u*.79);
     const radial=rad+ledge*.65+29*trail;
     const face=(k===2?1:k===1?.67:.15)*u*u*crest;
     const split=field(x*8.93+.8*u,y*9.82-.37*u);
     const alt=-77+u*(77+lift+ledge*(.57+k*.17)+34*trail)+face*(1+.19*split+.28*(b-.52))+
        27*(1-u)*u*(bulk-.3)+u*u*(.17+.198*k)*Math.max(0,ledge);
     const q=j*(n+1)+i,o=q*3;
     p[o]=dx*radial;p[o+1]=alt;p[o+2]=dz*radial*.875;
     h[o]=a*.46+b*.32+c*.22;h[o+1]=trail;h[o+2]=bulk;
     if(i&&j)idx.push(q-n-2,q-n-1,q,q-n-2,q,q-1);
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(p,3));
 g.setAttribute('stone',new T.BufferAttribute(h,3));
 g.setIndex(idx);g.computeVertexNormals();
 // Wrap the normals across the meridian as well as the positions.
 const normal=g.attributes.normal;
 for(let j=0;j<=m;j++){
   const i=j*(n+1),a=new T.Vector3().fromBufferAttribute(normal,i);
   a.add(new T.Vector3().fromBufferAttribute(normal,i+n)).normalize();
   for(const b of [i,i+n])normal.setXYZ(b,a.x,a.y,a.z);
 }
 return g;
}
const vertexShader=`
 attribute vec3 stone;
 varying vec3 local,nrm,rock,dir;
 void main(){
   local=position;rock=stone;
   nrm=normal;
   vec4 world=modelMatrix*vec4(position,1.);
   dir=world.xyz-cameraPosition;
   gl_Position=projectionMatrix*viewMatrix*world;
 }`;
const fragmentShader=`
 uniform float layer;
 uniform sampler2D grain;
 varying vec3 local,nrm,rock,dir;
 float fb(vec2 q){return texture2D(grain,(q+.5)/256.).r;}
 void main(){
   vec3 n=normalize(nrm);
   // Orient toward the valley independently of which side of a fold
   // the camera sees.
   if(dot(n,dir)>0.)n=-n;
   vec3 v=normalize(dir);
   vec3 sun=normalize(vec3(-.53,.32,-1.));
   vec2 q=vec2(dot(local.xz,vec2(.79,.65))+.41*local.y,local.y-.32*local.z+.1*local.x);
   float block=fb(q*.108);
   float cracks=fb(q*.426+block*2.75);
   float scree=fb(q*1.23+rock.yz);
   float detail=(block-.5)*.29+(cracks-.5)*.19+(scree-.5)*.096;
   float light=dot(n,sun);
   float ridge=smoothstep(.36,.88,rock.x+.32*detail);
   float height=local.y;
   float high=smoothstep(44.,217.,height);
   vec3 shadow=mix(vec3(.023,.081,.073),vec3(.074,.099,.15),high);
   vec3 cliff=mix(vec3(.17,.217,.128),vec3(.34,.24,.205),high);
   float ledge=.55*ridge+.55*max(0.,n.y);
   float direct=smoothstep(-.09,.67,light+detail+.25*(ridge-.48)+.07*rock.y);
   vec3 stone=mix(shadow,cliff,direct)*(.59+.47*ledge+detail+.12*rock.y);
   // Pale exposed quartzite on sunward facets, broken by darker strata.
   float pale=smoothstep(186.,376.,height+rock.z*46.+(rock.x-.67)*82.+detail*168.);
   stone=mix(stone,mix(vec3(.205,.236,.276),vec3(.97,.623,.343),direct),
             pale*smoothstep(.27,.88,ledge+detail*.8)*.87);
   float airlight=pow(max(dot(v,sun),0.),6.);
   vec3 mist=mix(vec3(.377,.46,.574),vec3(.937,.616,.452),airlight);
   float haze=.154+.114*layer+.454*(1.-smoothstep(-21.,148.+layer*30.,height));
   vec3 col=mix(stone,mist,clamp(haze+.204*airlight+.044*rock.y,.12,.926));
   col+=vec3(.64,.36,.18)*pow(max(dot(v,sun),0.),51.)*.53;
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;
export function ridges(scene,wide){
 const mountains=[],field=stoneField(),random=seed(14552);
 const grain=new T.DataTexture(Uint8Array.from({length:65536},()=>random()*256),256,256,T.RedFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true;
 for(const [k,r] of [917,1153,1390].entries()){
   const mesh=add(scene,terrain(k,r,economical?(k===2?420:320):908,economical?9:26,field),
      new T.ShaderMaterial({uniforms:{layer:{value:k},grain:{value:grain}},
        vertexShader,fragmentShader,side:T.DoubleSide}));
   mesh.name=['Forested foothills','Copper bluffs','High divide'][k];
   mesh.scale.setScalar(wide?1.43:.13);
   mountains.push(mesh);
 }
 return eye=>{
   if(!wide)return;
   const far=smooth(hypot(eye.x,eye.z+250),400,1070);
   for(const m of mountains){
     m.position.set(eye.x,-644*far,eye.z);
     m.visible=far<1;
   }
 };
}
