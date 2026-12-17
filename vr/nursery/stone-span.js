// Low segmental arch over the stream beyond the estuary. The origin
// is the centre of the opening at park datum. Measurements in metres.
import * as T from 'three';
import {bridgeTop,bridgeX,bridgeZ,threshold} from './road.js?v=coast2';
import {standalone} from './quality.js?v=zoo1';
import {pinnae} from './understory.js?v=coast2';
import {floor} from './riverbed.js?v=coast2';
const {abs,sin,cos,PI,min,max,sqrt}=Math;
const sat=u=>max(0,min(1,u));
const deck=(x,z)=>bridgeTop(bridgeX+x,bridgeZ+z);
const spring=3.57;
const vault=(z,r=0)=>-.89+(1.37+r)*sqrt(max(0,1-(z/(spring+r))**2));

function finish(key,relief){
 const maps=new T.TextureLoader();
 async function load(name,colour){
   const t=await maps.loadAsync('assets/'+name);
   t.wrapS=t.wrapT=T.RepeatWrapping;
   t.anisotropy=standalone?2:6;
   if(colour)t.colorSpace=T.SRGBColorSpace;
   return t;
 }
 // A teleport can put the Jeep here before all three maps decode.
 // Keep a stone base colour until the samplers can be bound together.
 const mat=new T.MeshStandardMaterial({color:0x918273,vertexColors:true,
   normalScale:new T.Vector2(relief,relief),roughness:.88});
 let moss;
 mat.addEventListener('dispose',()=>moss?.dispose());
 mat.ready=Promise.all([load(key+'-color.jpg',true),load(key+'-gl.jpg',false),load('mossy-rock.webp',true)])
   .then(maps=>{
     [mat.map,mat.normalMap,moss]=maps;
     mat.color.set(0xffffff);
     mat.needsUpdate=true;
   }).catch(()=>{ /* The solid material stays visible offline. */ });
 mat.customProgramCacheKey=()=>'stream-crossing-'+(moss?'lichen':'stone');
 mat.onBeforeCompile=shader=>{
   if(!moss)return;
   shader.uniforms.lichen={value:moss};
   shader.vertexShader='attribute float growth; varying float damp;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\ndamp=growth;');
   shader.fragmentShader='uniform sampler2D lichen; varying float damp;\n'+shader.fragmentShader
     .replace('#include <map_fragment>',`#include <map_fragment>
       vec3 plant=texture2D(lichen,vMapUv*1.173+.23).rgb;
       float coverage=smoothstep(.18,.88,damp+.9*(plant.g-plant.b)+.46*(plant.g-.2));
       diffuseColor.rgb=mix(diffuseColor.rgb,plant*vec3(.695,.885,.474),.87*coverage);
     `);
 };
 return mat;
}

// Batch all stones into one surface, with individual UV origins,
// mottling and ambient occlusion at the mortar joints.
function batch(parent,name,material){
 const p=[],uv=[],color=[],damp=[],tris=[];
 function point(x,y,z,u,v,tint,shade,wet){
   p.push(x,y,z);uv.push(u,v);
   color.push(tint[0]*shade,tint[1]*shade,tint[2]*shade);
   damp.push(wet);
   return p.length/3-1;
 }
 function quad(a,b,c,d){tris.push(a,b,d,b,c,d)}
 function face(a,b,c,d,pigment,start,age,side,scale=1.5){
   const base=p.length/3;
   for(const [x,y,z,shade=1] of [a,b,c,d]){
     const u=(side===1?z:x)/scale+start;
     const v=(side===0?-z:y)/scale+start*.37;
     point(x,y,z,u,v,pigment,shade,age+.16*sin(3.6*x+5*z-y*4.83)+.11*sin(13*x-2*z+8*y));
   }
   quad(base,base+1,base+2,base+3);
 }
 function build(){
   const g=new T.BufferGeometry();
   for(const [key,array,size] of [['position',p,3],['color',color,3],['growth',damp,1],['uv',uv,2]])
     g.setAttribute(key,new T.Float32BufferAttribute(array,size));
   g.setIndex(tris);g.computeVertexNormals();g.computeBoundingSphere();
   const mesh=new T.Mesh(g,material);mesh.name=name;
   mesh.receiveShadow=mesh.castShadow=true;parent.add(mesh);return mesh;
 }
 return {point,quad,face,build,triangle:(a,b,c)=>tris.push(a,b,c)};
}

function paving(parent){
 const {point,quad,build}=batch(parent,'Worn cobbles',finish('cobbles',1.04));
 const across=standalone?16:32,along=standalone?64:108;
 for(let i=0;i<=along;i++){
   const z=(2*i/along-1)*(threshold+.62);
   for(let j=0;j<=across;j++){
     const x=4.21*(j/across-.5),edge=T.MathUtils.smoothstep(abs(x),1.23,1.96);
     const age=.05+.61*edge+.084*sin(4.42*x+3.3*z);
     const worn=1.-T.MathUtils.smoothstep(abs(abs(x)-.813),.075,.36);
     const shade=(1.43+.22*worn-.89*edge)*(.94+.081*cos(x*3.2+z*2.04)+.035*sin(z*8.32-x*13.7));
     // Gentle distortion breaks the straight rows between the wheels.
     const u=x*.489+.022*sin(x*3+z*.57),v=z*.485+.017*cos(x*1.9+z*1.58);
     const y=deck(x,z)-worn*.008+.0028*sin(x*8.86+z*7.14);
     const k=point(x,y,z,u,-v,[1.05,1.02,1],shade,age);
     if(i&&j)quad(k-across-2,k-1,k,k-across-1);
   }
 }
 build();
}

export function stoneSpan(parent){
 paving(parent);
 const {face,build,point,triangle}=batch(parent,'Arch, quoins and coping stones',finish('ferrystone',.86));
 let seed=359731;
 const roll=()=>((seed=seed*16807%2147483647)/2147483647);
 function pigment(gain=1){
   const k=(.89+.43*roll())*gain,warm=roll();
   return [k*(1.04+warm*.09),k*(1.025-.088*warm),k*(1.01-.177*warm)];
 }
 const dark=[.306,.29,.277];
 // Rounded, broken corners. Slopes are evaluated per vertex so the
 // courses meet on a moving grade without steps through the roadway.
 function block(x,z,width,length,low,high,gain,bevel,age,level=false){
   const w=width/2,l=length/2,start=roll()*6,pig=pigment(gain);
   const tilt=(roll()-.5)*.017;
   const row=[-1,1,1,-1],line=[-1,-1,1,1],corners=row.map(()=>bevel*(.85+1.34*roll()));
   const top=row.map(()=>(roll()-.5)*.012);
   let prev;
   for(const [inset,y,shade] of [[bevel*.76,low,.41],[0,low+bevel,.8],[0,high-bevel*.96,.99],[bevel,high,1.064]]){
     const layer=[];
     for(let n=0;n<8;n++){
       const k=n>>1,cut=corners[k],side=(n+1)%4<2;
       const a=x+row[k]*(w-inset-(side?0:cut)),b=z+line[k]*(l-inset-(side?cut:0));
       const base=level?deck(x,z):deck(a,b);
       layer.push([a,base+y+(b-z)*tilt+top[k],b,shade]);
     }
     if(prev)for(let j=0;j<8;j++){
       const k=(j+1)%8;
       face(prev[j],layer[j],layer[k],prev[k],pig,start,age,j===1||j===5?2:1);
     }
     prev=layer;
   }
   const center=[x,deck(x,z)+high+top.reduce((a,b)=>a+b,0)*.25,z,1.09];
   for(let j=0;j<8;j+=2)face(center,prev[(j+2)%8],prev[j+1],prev[j],pig,start,age+.13,0);
 }

 // A genuine open barrel vault, including the soffit visible from the water.
 const voussoirs=29;
 for(let j=0;j<voussoirs;j++){
   const a=PI*(j/voussoirs-.5),b=PI*((j+1)/voussoirs-.5);
   const p=t=>spring*sin(t);
   const cross=(x,t,outer)=>[x,outer?deck(x,p(t))-.009:vault(p(t)),p(t),outer?.68:.31];
   face(cross(-2.096,a,true),cross(-2.096,b,true),cross(2.096,b,true),cross(2.096,a,true),dark,.01,.28,0);
   face(cross(-2.096,b,false),cross(-2.096,a,false),cross(2.096,a,false),cross(2.096,b,false),dark,.3,.72,0);
   for(const s of [-1,1]){
     const x=2.096*s;
     const A=s<0?b:a,B=s<0?a:b;
     face(cross(x,A,false),cross(x,A,true),cross(x,B,true),cross(x,B,false),dark,.13,.46,1);
     const hue=pigment(j===14?1.35:1.08),o=roll()*6;
     // Individual tapered arch stones, with a deeper central keystone.
     function wedge(t,k){
       const r=k*(j===14?.387:.295);
       return [s*(2.122+(j===14?.041:0)),-.89+(1.37+r)*cos(t),(spring+r)*sin(t),k?.975:.7];
     }
     const t=A+.0015*s,r=B-.0015*s;
     face(wedge(t,0),wedge(t,1),wedge(r,1),wedge(r,0),hue,o,.41,1);
   }
 }
 for(const s of [-1,1]){
   // Rubble abutments sunk into each bank.
   for(const end of [-1,1]){
     for(let j=0;j<4;j++){
       const z=end*(3.824+j*.79);
       block(s*1.056,z,2.106,.81,-1.91,-.052,.68,.013,.61);
     }
   }
   // The recessed core shows only in the mortar joints.
   for(let j=0;j<15;j++)block(s*1.947,(j-7)*.764,.237,.787,-.134,.537,.32,.007,.63);
   for(let course=0;course<3;course++){
     const span=11.26,qty=course===1?17:15,lo=.19*course;
     let v=-span/2;
     for(let j=1;j<=qty;j++){
       const end=j===qty?span/2:-span/2+span*j/qty+(roll()-.5)*.212;
       block(s*(1.942+roll()*.019),(v+end)/2,.377+.019*roll(),end-v-.007,
         lo-(course===0?.194:0),lo+.184,.84+.14*course,.019,course===0?.53:.19);
       v=end;
     }
   }
   for(let j=0;j<16;j++){
     const z=(j-7.5)*.696;
     block(s*1.951,z,.463,.69,.558,.752+roll()*.008,1.23,.032,.24);
   }
   // End posts and capstones. Keep the wall low enough to watch swimmers.
   for(const v of [-1,1]){
     const z=5.89*v;
     block(s*1.964,z,.534,.63,-.31,.12,.79,.039,.39,true);
     block(s*1.964,z,.466,.542,.113,.843,1.03,.033,.23,true);
     block(s*1.964,z,.527,.625,.838,.919,.68,.013,.31,true);
     block(s*1.964,z,.614,.714,.916,1.092,1.29,.036,.24,true);
   }
 }
 // The riprap follows the two banks. Irregular crowns above datum,
 // dark bottoms at the waterline, no separate mesh per boulder.
 const rock=new T.IcosahedronGeometry(1,1);
 const {position,normal}=rock.attributes;
 for(const flank of [-1,1])for(const bank of [-1,1])for(let i=0;i<23;i++){
   const dx=2.18+roll()*3.86,x=dx*flank,z=bank*(2.86+roll()*1.54);
   const r=(.078+roll()**2*.44)*(dx<2.84?1.24:1);
   const y=max(-.38,floor(bridgeX+x,bridgeZ+z)-r*.23);
   const hue=pigment(.71),stretch=1+roll()*.44,phase=roll()*6.28;
   for(let j=0;j<position.count;j++){
     const a=position.getX(j),b=position.getY(j),c=position.getZ(j);
     const radius=r*(1+.093*sin(phase+3.2*b+2.1*c)*cos(5*a-1.7*phase));
     const X=x+radius*(a+.28*c)*stretch,Y=y+b*radius*.74,Z=z+c*radius;
     const nx=abs(normal.getX(j)),ny=abs(normal.getY(j)),nz=abs(normal.getZ(j));
     const k=point(X,Y,Z,nx>nz&&nx>ny?Z:X,ny>nx&&ny>nz?-Z:Y,hue,.64+.31*b,.43+.23*cos(2*x+8*Z));
     if(j%3===2)triangle(k-2,k-1,k);
   }
 }
 rock.dispose();build();
 wallFerns(parent,roll);
}

function wallFerns(parent,roll){
 const mat=new T.MeshStandardMaterial({map:pinnae((a,b)=>a+roll()*(b-a)),
   vertexColors:true,side:T.DoubleSide,alphaTest:.46,roughness:.82});
 const p=[],uv=[],colors=[],idx=[];
 function clump(x,y,z,side,rad,floor){
   const count=standalone?6:10;
   for(let j=0;j<count;j++){
     const dir=(roll()-.5)*(floor?PI*2:2.79),len=rad*(.43+.63*roll());
     const tilt=.21+roll()*.66,dip=floor?0:.38+.81*roll(),twist=roll()-.45;
     const hue=new T.Color(roll()>.45?0x96ad79:0xa6bf84);
     const steps=standalone?4:7;
     for(let k=0;k<=steps;k++){
       const t=k/steps,r=len*t*(floor?1:.75),arch=.42*sin(t*PI)+t*tilt-t*t*dip;
       for(const s of [-1,1]){
         const w=s*len*(.18+.054*t);
         p.push(x+side*(cos(dir)*r+sin(dir)*w),y+len*arch+w*twist,z+sin(dir)*r-cos(dir)*w);
         const a=.35+.69*t;
         colors.push(hue.r*a,hue.g*a,hue.b*a);
         uv.push((s+1)/2,t);
       }
       if(k){const n=p.length/3-1;idx.push(n-3,n-2,n,n-3,n,n-1)}
     }
   }
 }
 for(const s of [-1,1]){
   for(const z of [-5.26,-3.26,-1.35,.82,2.14,3.92,5.21]){
     const u=z+.31*(roll()-.5);
     clump(s*1.799,deck(s*1.79,u)-.028,u,-s,.21+.17*roll(),true);
     if(roll()<.67)clump(s*1.79,deck(s*1.79,u)+.534,u,-s,.17+.15*roll(),false);
   }
   for(let i=0;i<21;i++){
     const z=roll()*10.82-5.41;
     clump(s*2.116,deck(s*2.116,z)+.181*(1+i%3),z,s,.26+roll()*.48,false);
   }
   for(const bank of [1,-1])for(let j=0;j<12;j++){
     const x=s*(2.39+roll()*3.66),z=bank*(3.43+roll()*2.62),y=floor(bridgeX+x,bridgeZ+z);
     if(y>=-.15)clump(x,y-.047,z,s,.42+.68*roll(),true);
   }
 }
 const geo=new T.BufferGeometry();
 geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const ferns=new T.Mesh(geo,mat);ferns.name='Wall ferns';ferns.receiveShadow=true;parent.add(ferns);
}
