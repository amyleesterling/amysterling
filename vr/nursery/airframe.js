// Sprig 01. The stampings, pressed seams and two correctly oriented
// registration marks are part of the skin, including on the tapered boom.
import * as T from 'three';
import {V,add} from '../cretaceous/field.js';
import {asset} from './load-asset.js?v=sprig1';
const {cos,sin,PI}=Math;
const paint=0x17665f,trim=0xffe8b5,orange=0xf7a01c;
export const axis=t=>[0,1.869+.611*t,1.79+4.493*t];
export const bore=t=>.379-.249*t;
export function enamel(model,point){
 const p=[],ix=[],uv=[],colors=[];
 function net(rows,cols,fn,invert){
   for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
     const [v,x,y,base]=fn(i/rows,j/cols),idx=p.length/3;
     p.push(v.x,v.y,v.z);uv.push(x/2048,1-y/2048);colors.push(...new T.Color(base).toArray());
     if(i&&j){
       const a=idx-cols-2,b=idx-1,c=idx,d=idx-cols-1;
       if(invert)ix.push(a,d,c,a,c,b);
       else ix.push(a,b,c,a,c,d);
     }
   }
 }
 const slope=Math.atan2(.611,4.493);
 for(const side of [-1,1]){
   net(27,24,(u,v)=>{
     const a=side*v*2.47;
     return [point(.626+.374*u,a),8+1007*u+(side===1?1024:0),7+1316*v,orange];
   },side<0);
   net(20,18,(u,v)=>{
     const r=bore(u),k=r*cos(v*PI),[x,y,z]=axis(u);
     return [V(side*r*sin(v*PI),y+k*cos(slope),z-k*sin(slope)),5+2038*u,1688+side*(8+343*v),paint];
   },side<0)
 }
 const g=new T.BufferGeometry();
 for(const [key,arr,n] of [['position',p,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n));
 g.setIndex(ix);g.computeVertexNormals();
 // Weld only the surface normals along the dorsal seams. UVs split down
 // the middle so the registration can be read from both sides.
 const bins=new Map(),n=g.attributes.normal;
 for(let i=0;i<n.count;i++){
   if(Math.abs(p[i*3])>.00001)continue;
   const tag=p[i*3+1].toFixed(5)+' '+p[i*3+2].toFixed(5);
   if(!bins.has(tag)){bins.set(tag,i);continue}
   const j=bins.get(tag),v=V().fromBufferAttribute(n,i).add(V().fromBufferAttribute(n,j)).normalize();
   n.setXYZ(i,v.x,v.y,v.z);n.setXYZ(j,v.x,v.y,v.z)
 }
 const skin=new T.MeshStandardMaterial({roughness:.38,metalness:.21,vertexColors:true,side:T.DoubleSide});
 const panel=add(model,g,skin,true);panel.name='Riveted enamel · ZOO 01';
 const loader=new T.TextureLoader();
 let disposed=false;
 skin.addEventListener('dispose',()=>{disposed=true});
 model.userData.ready=Promise.all(['sprig','sprig-normal'].map(id=>asset(loader,'assets/'+id+'.webp').catch(()=>null)))
  .then(([map,normal])=>{
   if(disposed||!map){map?.dispose();normal?.dispose();return}
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   skin.map=map;skin.vertexColors=false;
   if(normal){normal.anisotropy=2;skin.normalMap=normal;skin.normalScale.setScalar(.92)}
   skin.needsUpdate=true;
  });
 return panel;
}
// Reuse the landscape's dawn panorama. All directions are world-space,
// so reflections follow the horizon as the helicopter banks.
export function polish(material,model,glass=false){
 let p=model;
 while(p.parent&&!p.isScene)p=p.parent;
 const sky=p.children.find(x=>x.material?.uniforms?.vista)?.material.uniforms.vista;
 if(!sky)return;
 material.customProgramCacheKey=()=>glass?'sprig-window1':'sprig-lacquer1';
 material.onBeforeCompile=s=>{
  s.uniforms.sprigSky=sky;
  s.fragmentShader='uniform sampler2D sprigSky;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 vEye=normalize(vViewPosition);
   vec3 ref=inverseTransformDirection(reflect(-vEye,normal),viewMatrix);
   float grazing=1.-clamp(abs(dot(vEye,normal)),0.,1.);
   float edge=pow(grazing,3.);
   // A low strip of forest against the dawn and a dark reflection of
   // the land. Use the texture only once, even on a mobile headset.
   vec2 skyUV=vec2(.518+.451*ref.x,.51+.78*max(ref.y,0.));
   vec3 day=texture2D(sprigSky,clamp(skyUV,vec2(.014),vec2(.985)),${glass?'1.2':'3.7'}).rgb;
   day=mix(day,vec3(.19,.42,.68),smoothstep(.24,.65,ref.y));
   float horizon=.032+.03*sin(ref.x*17.+ref.z*7.)+.014*sin(34.*ref.z-42.*ref.x);
   float air=smoothstep(horizon-.027,horizon+.02,ref.y);
   vec3 field=mix(vec3(.081,.128,.064),vec3(.027,.074,.06),smoothstep(-.31,-.02,ref.y));
   vec3 env=mix(field,day,air);
   float hotSpot=clamp(dot(ref,normalize(vec3(-.53,.32,-1.))),0.,1.);
   env+=vec3(1.,.7,.36)*(pow(hotSpot,66.)*.54+pow(hotSpot,970.)*1.23);
   ${glass?`
    outgoingLight=vec3(.022,.083,.098)+env*vec3(.55,.68,.74)*(.39+.42*edge+.17*grazing);
    diffuseColor.a=.46+.31*edge+.116*air;
   `:`
    outgoingLight+=env*(.039+.196*edge+.034*grazing);
   `}
   #include <opaque_fragment>
  `)
 }
}

// Rounded airfoil sections for the tail fin and horizontal stabilizers.
export function surfaces({bake,rod,oval}){
 function wing(rows,vertex,tints){
   const seg=12;
   for(let j=1;j<rows.length;j++){
     const p=[],ix=[];
     for(const r of [rows[j-1],rows[j]])for(let k=0;k<seg;k++)p.push(...vertex(r,2*PI*k/seg));
     for(let k=0;k<seg;k++){
       const v=(k+1)%seg;
       ix.push(k,k+seg,v+seg,k,v+seg,v);
     }
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(p,3));
     g.setIndex(ix);g.computeVertexNormals();bake(g,tints[j-1]);
   }
 }
 const finPoint=([y,z,w,h],a)=>[w*sin(a),y,z+h*cos(a)];
 wing([[1.624,5.86,.004,.006],[1.67,5.894,.049,.207],[1.763,5.923,.066,.238],
    [2.468,6.198,.088,.352],[2.67,6.26,.08,.363],[3.125,6.46,.061,.315],
    [3.178,6.477,.059,.303],[3.222,6.501,.057,.296],[3.326,6.548,.054,.281],
    [3.622,6.682,.043,.233],[3.695,6.722,.032,.199],[3.715,6.726,.002,.004]],
   finPoint,[0x193e3b,0x193e3b,orange,orange,orange,paint,orange,trim,paint,paint,0x163732]);
 rod(0x172b2c,[0,3.66,6.718],[0,3.732,6.718],.097,.085,12);
 oval(0xf43819,0,3.747,6.718,.069,.067,.072);
 rod(0x213335,[0,1.71,5.921],[0,1.198,6.675],.041,.027);
 rod(0x192724,[0,1.198,6.663],[0,1.184,6.943],.035,.023);
 for(const s of [-1,1]){
   wing([[.029,2.378,5.082,.068,.309],[.525,2.404,5.157,.057,.29],
     [.91,2.445,5.25,.043,.242],[.964,2.45,5.262,.043,.232],
     [1.124,2.466,5.297,.042,.194],[1.168,2.474,5.32,.031,.168],
     [1.197,2.49,5.337,.008,.009]],
    ([x,y,z,w,h],a)=>[s*x,y+w*sin(a)*s,z+h*cos(a)],[paint,paint,trim,orange,0x264542,0x223432]);
   oval(s>0?0x61ffd3:0xff4030,s*1.165,2.49,5.252,.047,.04,.061);
 }
}
